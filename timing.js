
/* =========================================================
   BIATHLON WORLD PRO
   FILE 19 / 37 - race/timing.js

   PRECISION RACE TIMING PRO

   ELECTRONIC TIMING
   INDIVIDUAL START CLOCK
   MASS START TIMING
   PURSUIT TIMING
   CHECKPOINT & SPLIT TIMES
   LAP & RELAY TIMES
   LIVE TIME GAPS
   POSITION HISTORY
   VIRTUAL PHOTO FINISH
   PERSONAL BESTS
   COURSE RECORDS
   SECTOR RECORDS
   MOVEMENT ANALYTICS
   AI ANALYTICS
   CSV EXPORT
   SAVE & RESTORE

   VERSION: 0.6.0

   All timing data is based on the game simulation.
   This is not a real-world electronic timing device.
========================================================= */


/* =========================================================
   01. CONFIGURATION
========================================================= */

export const TIMING_CONFIG = Object.freeze({
  version: '0.6.0',

  precision: 3,
  displayPrecision: 2,

  ticksPerSecond: 1000,

  photoFinishThresholdMs: 100,
  tieThresholdMs: 0,

  rankingInterval: 0.5,

  maxCompetitors: 48,
  maxCheckpoints: 10000,

  maxRankingSamples: 15000,
  maxRankingHistory: 2000,

  maxRaceHistory: 300,

  maxPersonalRecords: 20000,
  maxCourseRecords: 10000,
  maxSectorRecords: 20000,

  maxProcessedRaces: 20000,

  storageKey: 'bwp.timing.v1',

  defaultCategory: 'open',

  maxRaceSeconds: 86400
});


export const TIMING_STATUS = Object.freeze({
  WAITING: 'waiting',
  RACING: 'racing',
  FINISHED: 'finished',
  DNF: 'dnf',
  DNS: 'dns',
  DSQ: 'dsq'
});


export const TIMING_START_TYPES = Object.freeze({
  individual: 'individual',
  mass: 'mass',
  pursuit: 'pursuit'
});


/* =========================================================
   02. UTILITIES
========================================================= */

const clamp = (value, min, max) => {
  const n = Number(value);

  return Number.isFinite(n)
    ? Math.max(min, Math.min(max, n))
    : min;
};

const finite = (value, fallback = 0) => {

  if (value === null || value === undefined) {
    return fallback;
  }

  const n = Number(value);

  return Number.isFinite(n)
    ? n
    : fallback;
};

const copy = value =>
  JSON.parse(JSON.stringify(value));

const text = (value, limit = 150) =>
  String(value ?? '').trim().slice(0, limit);

const round = (value, digits = 3) => {

  const multiplier = 10 ** digits;

  return Math.round(
    value * multiplier
  ) / multiplier;
};

const mean = values =>
  values.length
    ? values.reduce((sum, n) => sum + n, 0) /
      values.length
    : 0;

function boundedPush(array, item, max) {

  array.push(item);

  if (array.length > max) {
    array.splice(0, array.length - max);
  }

  return item;
}

function boundedSet(map, key, value, max) {

  if (!map.has(key) && map.size >= max) {

    const oldest = map.keys().next().value;

    map.delete(oldest);
  }

  map.set(key, value);
}

function safeCall(callback, ...args) {

  if (typeof callback !== 'function') {
    return undefined;
  }

  try {
    return callback(...args);
  } catch (error) {
    console.warn('[BWP TIMING]', error);
    return undefined;
  }
}

function normalizeStartType(value) {

  return Object.hasOwn(TIMING_START_TYPES, value)
    ? value
    : 'mass';
}

function normalizeCategory(value) {

  const key = String(value || '').toLowerCase();

  if (['female', 'women', 'f'].includes(key)) {
    return 'female';
  }

  if (['male', 'men', 'm'].includes(key)) {
    return 'male';
  }

  if (key === 'mixed') {
    return 'mixed';
  }

  return 'open';
}


/* =========================================================
   03. INTEGER MILLISECOND CLOCK
========================================================= */

export function secondsToTicks(seconds) {

  if (
    seconds === null ||
    seconds === undefined ||
    !Number.isFinite(Number(seconds))
  ) return null;

  return Math.round(

    clamp(
      Number(seconds),
      -TIMING_CONFIG.maxRaceSeconds,
      TIMING_CONFIG.maxRaceSeconds
    ) *

    TIMING_CONFIG.ticksPerSecond
  );
}

export function ticksToSeconds(ticks) {

  return Number.isFinite(ticks)

    ? ticks / TIMING_CONFIG.ticksPerSecond

    : null;
}

export function formatTimingTime(
  seconds,
  precision = TIMING_CONFIG.displayPrecision
) {

  if (!Number.isFinite(seconds)) {
    return '--:--.--';
  }

  precision = Math.round(clamp(precision, 0, 3));

  const multiplier = 10 ** precision;

  const units = Math.round(
    Math.max(0, seconds) * multiplier
  );

  const totalSeconds = Math.floor(
    units / multiplier
  );

  const hours = Math.floor(totalSeconds / 3600);

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60
  );

  const sec = totalSeconds % 60;

  const fraction = units % multiplier;

  const prefix = hours > 0

    ? `${String(hours).padStart(2, '0')}:`

    : '';

  const body =
    `${String(minutes).padStart(2, '0')}:` +
    `${String(sec).padStart(2, '0')}`;

  return prefix + body + (

    precision > 0

      ? `.${String(fraction).padStart(precision, '0')}`

      : ''
  );
}

export function formatTimingGap(
  seconds,
  precision = 2
) {

  if (!Number.isFinite(seconds)) return '--';

  precision = Math.round(clamp(precision, 0, 3));

  const absolute = Math.abs(seconds);

  const rounded = Number(
    absolute.toFixed(precision)
  );

  const sign = seconds < 0 && rounded !== 0
    ? '-'
    : '+';

  return `${sign}${absolute.toFixed(precision)}s`;
}


/* =========================================================
   04. VIRTUAL RACE CLOCK
========================================================= */

export class RaceTimingClock {

  constructor() {

    this.elapsedTicks = 0;

    this.paused = false;

    this.running = false;
  }

  start(seconds = 0) {

    this.elapsedTicks = Math.max(
      0,
      secondsToTicks(seconds) ?? 0
    );

    this.running = true;
    this.paused = false;
  }

  synchronize(seconds) {

    if (this.paused || !this.running) {
      return this.elapsedTicks;
    }

    const next = secondsToTicks(seconds);

    if (next !== null) {

      this.elapsedTicks = Math.max(
        this.elapsedTicks,
        next
      );
    }

    return this.elapsedTicks;
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  stop() {
    this.running = false;
  }

  reset() {

    this.elapsedTicks = 0;
    this.running = false;
    this.paused = false;
  }

  getSeconds() {

    return ticksToSeconds(this.elapsedTicks);
  }

  getState() {

    return {
      elapsedTicks: this.elapsedTicks,
      elapsed: this.getSeconds(),
      running: this.running,
      paused: this.paused
    };
  }

}


/* =========================================================
   05. ATHLETE TIMING DATA
========================================================= */

export class AthleteTiming {

  constructor(options = {}) {

    this.id = String(options.id || 'athlete');

    this.name = text(options.name || 'Athlete');

    this.country = text(options.country || 'KOR', 3);

    this.gender = normalizeCategory(options.gender);

    this.bib = Math.round(
      clamp(options.bib ?? 1, 1, 999)
    );

    this.player = Boolean(options.player);

    this.status = TIMING_STATUS.WAITING;

    this.startDelayTicks = Math.max(
      0,
      secondsToTicks(options.startDelay ?? 0) ?? 0
    );

    this.startTicks = null;

    this.finishTicks = null;

    this.netTicks = null;

    this.officialTicks = null;

    this.penaltyTicks = 0;

    this.checkpoints = new Map();

    this.laps = new Map();

    this.legs = new Map();

    this.penalties = [];

    this.rankHistory = [];

    this.rank = null;

    this.finishPosition = null;

    this.previousRank = null;

    this.bestRank = null;

    this.gap = null;

    this.positionsGained = 0;

    this.positionsLost = 0;

    this.distance = 0;

    this.speed = 0;

    this.energy = 100;

    this.members = Array.isArray(options.members)
      ? copy(options.members)
      : [];

    this.finishReason = null;
  }

  start(clockSeconds) {

    if (this.startTicks !== null) return false;

    const ticks = secondsToTicks(clockSeconds);

    if (ticks === null || ticks < 0) {
      return false;
    }

    this.startTicks = ticks;

    this.status = TIMING_STATUS.RACING;

    return true;
  }

  getElapsedTicks(nowTicks) {

    if (this.startTicks === null) return 0;

    if (this.netTicks !== null) {
      return this.netTicks;
    }

    return Math.max(
      0,
      nowTicks - this.startTicks
    );
  }

  getElapsed(nowTicks) {

    return ticksToSeconds(
      this.getElapsedTicks(nowTicks)
    );
  }

  recordCheckpoint(data = {}) {

    const index = Math.floor(
      finite(data.index, 0)
    );

    if (
      index < 1 ||
      index > TIMING_CONFIG.maxCheckpoints
    ) return false;

    if (this.checkpoints.has(index)) {
      return false;
    }

    const clockTicks = secondsToTicks(data.clock);

    const elapsedTicks = secondsToTicks(data.elapsed);

    const distance = finite(data.distance, -1);

    if (
      clockTicks === null ||
      elapsedTicks === null ||
      clockTicks < 0 ||
      elapsedTicks < 0 ||
      distance <= 0
    ) return false;

    const previous = this.checkpoints.get(index - 1);

    if (
      previous &&
      (
        clockTicks < previous.clockTicks ||
        distance <= previous.distance
      )
    ) return false;

    const penaltyTicks = Math.max(
      0,
      secondsToTicks(data.penaltySeconds ?? 0) ?? 0
    );

    const entry = {

      index,

      distance,

      clockTicks,

      elapsedTicks,

      penaltyTicks,

      sectorTicks: previous

        ? elapsedTicks - previous.elapsedTicks

        : index === 1

          ? elapsedTicks

          : null
    };

    this.checkpoints.set(index, entry);

    return true;
  }

  recordLap(data = {}) {

    const number = Math.floor(
      finite(data.totalLap, data.lap)
    );

    const timeTicks = secondsToTicks(data.time);

    const elapsedTicks = secondsToTicks(data.elapsed);

    if (
      !Number.isFinite(number) ||
      number < 1 ||
      number > 100 ||
      timeTicks === null ||
      timeTicks < 0
    ) return false;

    this.laps.set(number, {

      totalLap: number,

      lap: Math.max(
        1,
        Math.floor(finite(data.lap, number))
      ),

      leg: Math.max(
        1,
        Math.floor(finite(data.leg, 1))
      ),

      timeTicks,

      elapsedTicks
    });

    return true;
  }

  recordLeg(data = {}) {

    const leg = Math.floor(finite(data.leg));

    const timeTicks = secondsToTicks(data.time);

    if (
      leg < 1 ||
      leg > 20 ||
      timeTicks === null ||
      timeTicks < 0
    ) return false;

    this.legs.set(leg, {

      leg,

      memberId: text(data.memberId, 100),

      name: text(data.name),

      timeTicks,

      elapsedTicks:
        secondsToTicks(data.elapsed)
    });

    return true;
  }

  setPenalty(seconds, reason = 'game-penalty', at = null) {

    const ticks = Math.max(
      0,
      secondsToTicks(seconds) ?? 0
    );

    if (ticks === this.penaltyTicks) {
      return false;
    }

    const previous = this.penaltyTicks;

    this.penaltyTicks = ticks;

    boundedPush(

      this.penalties,

      {
        previousTicks: previous,
        totalTicks: ticks,
        differenceTicks: ticks - previous,
        reason: text(reason),
        clockTicks: secondsToTicks(at)
      },

      100
    );

    return true;
  }

  finish(data = {}, startType = 'mass') {

    const finish = secondsToTicks(data.finishAt);

    const net = secondsToTicks(data.finishTime);

    if (net === null || net < 0) {
      return false;
    }

    if (this.startTicks === null) {

      this.startTicks = finish !== null

        ? Math.max(0, finish - net)

        : this.startDelayTicks;
    }

    this.finishTicks = finish !== null

      ? finish

      : this.startTicks + net;

    this.netTicks = net;

    this.penaltyTicks = Math.max(

      0,

      secondsToTicks(
        data.penaltySeconds ?? 0
      ) ?? 0
    );

    this.officialTicks = (

      startType === 'pursuit'

        ? this.finishTicks

        : this.netTicks

    ) + this.penaltyTicks;

    this.status = TIMING_STATUS.FINISHED;

    return true;
  }

  retire(reason = 'retired', status = 'dnf') {

    this.status = [

      'dnf',
      'dns',
      'dsq'

    ].includes(status)
      ? status
      : 'dnf';

    this.finishReason = text(reason);

    this.rank = null;

    this.officialTicks = null;
  }

  updateRank(rank, clockTicks, gap = null) {

    if (!Number.isInteger(rank) || rank < 1) {

      this.rank = null;

      return;
    }

    const previous = this.rank;

    this.previousRank = previous;

    if (previous !== null) {

      if (rank < previous) {

        this.positionsGained += previous - rank;

      } else if (rank > previous) {

        this.positionsLost += rank - previous;
      }
    }

    this.rank = rank;

    this.bestRank = this.bestRank === null

      ? rank

      : Math.min(rank, this.bestRank);

    this.gap = gap;

    if (

      previous !== rank ||

      !this.rankHistory.length

    ) {

      boundedPush(

        this.rankHistory,

        {

          time: ticksToSeconds(clockTicks),

          rank,

          gap,

          distance: this.distance
        },

        TIMING_CONFIG.maxRankingHistory
      );
    }
  }

  getCheckpoints() {

    return [...this.checkpoints.values()]

      .sort((a, b) => a.index - b.index)

      .map(row => ({

        ...row,

        clock: ticksToSeconds(row.clockTicks),

        elapsed: ticksToSeconds(row.elapsedTicks),

        sectorTime: ticksToSeconds(row.sectorTicks),

        penaltySeconds:
          ticksToSeconds(row.penaltyTicks)
      }));
  }

  getLapTimes() {

    return [...this.laps.values()]

      .sort((a, b) => a.totalLap - b.totalLap)

      .map(row => ({

        ...row,

        time: ticksToSeconds(row.timeTicks),

        elapsed: ticksToSeconds(row.elapsedTicks)
      }));
  }

  getRelayTimes() {

    return [...this.legs.values()]

      .sort((a, b) => a.leg - b.leg)

      .map(row => ({

        ...row,

        time: ticksToSeconds(row.timeTicks),

        elapsed: ticksToSeconds(row.elapsedTicks)
      }));
  }

  getState(nowTicks = 0) {

    return {

      id: this.id,

      name: this.name,

      country: this.country,

      gender: this.gender,

      bib: this.bib,

      player: this.player,

      status: this.status,

      rank: this.rank,

      previousRank: this.previousRank,

      bestRank: this.bestRank,

      finishPosition: this.finishPosition,

      startDelay:
        ticksToSeconds(this.startDelayTicks),

      startTime:
        ticksToSeconds(this.startTicks),

      finishAt:
        ticksToSeconds(this.finishTicks),

      elapsed:
        this.getElapsed(nowTicks),

      finishTime:
        ticksToSeconds(this.netTicks),

      adjustedTime:

        this.netTicks === null

          ? null

          : ticksToSeconds(
              this.netTicks + this.penaltyTicks
            ),

      officialTime:
        ticksToSeconds(this.officialTicks),

      penaltySeconds:
        ticksToSeconds(this.penaltyTicks),

      gap: this.gap,

      distance: this.distance,

      speed: this.speed,

      energy: this.energy,

      positionsGained: this.positionsGained,

      positionsLost: this.positionsLost,

      members: copy(this.members),

      finishReason: this.finishReason
    };
  }

}


/* =========================================================
   06. SPLIT TIMING ENGINE
========================================================= */

export class SplitTimingEngine {

  constructor(manager) {
    this.manager = manager;
  }

  getCheckpointIndices() {

    const indices = new Set();

    for (const athlete of this.manager.athletes.values()) {

      for (const index of athlete.checkpoints.keys()) {
        indices.add(index);
      }
    }

    return [...indices].sort((a, b) => a - b);
  }

  getComparisonTicks(checkpoint, startType) {

    if (!checkpoint) return null;

    const base = startType === 'individual'

      ? checkpoint.elapsedTicks

      : checkpoint.clockTicks;

    return base + checkpoint.penaltyTicks;
  }

  getLeaderboard(index) {

    index = Math.floor(finite(index));

    const rows = [];

    for (const athlete of this.manager.athletes.values()) {

      if (athlete.status === 'dsq') continue;

      const checkpoint =
        athlete.checkpoints.get(index);

      if (!checkpoint) continue;

      rows.push({

        id: athlete.id,

        name: athlete.name,

        country: athlete.country,

        bib: athlete.bib,

        player: athlete.player,

        checkpoint: index,

        distance: checkpoint.distance,

        clock:
          ticksToSeconds(checkpoint.clockTicks),

        elapsed:
          ticksToSeconds(checkpoint.elapsedTicks),

        sectorTime:
          ticksToSeconds(checkpoint.sectorTicks),

        penaltySeconds:
          ticksToSeconds(checkpoint.penaltyTicks),

        comparisonTicks:
          this.getComparisonTicks(

            checkpoint,

            this.manager.startType
          )
      });
    }

    rows.sort((a, b) =>

      a.comparisonTicks - b.comparisonTicks ||

      a.bib - b.bib
    );

    const best = rows[0]?.comparisonTicks;

    let previousTicks = null;

    let previousRank = null;

    return rows.map((row, index) => {

      const tied = previousTicks !== null &&

        row.comparisonTicks === previousTicks;

      const rank = tied

        ? previousRank

        : index + 1;

      previousTicks = row.comparisonTicks;

      previousRank = rank;

      return {

        ...row,

        rank,

        tied,

        gap:
          ticksToSeconds(row.comparisonTicks - best),

        time:
          ticksToSeconds(row.comparisonTicks),

        provisional: true
      };
    });
  }

  getLatestCheckpoint(athleteId) {

    const athlete = this.manager.getAthlete(athleteId);

    if (!athlete) return null;

    const indices = [...athlete.checkpoints.keys()];

    return indices.length
      ? Math.max(...indices)
      : null;
  }

  compareAthletes(aId, bId, index = null) {

    const a = this.manager.getAthlete(aId);

    const b = this.manager.getAthlete(bId);

    if (!a || !b) return null;

    if (index === null) {

      const common = [...a.checkpoints.keys()]

        .filter(key => b.checkpoints.has(key));

      if (!common.length) return null;

      index = Math.max(...common);
    }

    const first = a.checkpoints.get(index);

    const second = b.checkpoints.get(index);

    if (!first || !second) return null;

    if (
      Math.abs(first.distance - second.distance) > 0.01
    ) return null;

    const type = this.manager.startType;

    const aTicks = this.getComparisonTicks(first, type);

    const bTicks = this.getComparisonTicks(second, type);

    return {

      athleteA: aId,

      athleteB: bId,

      checkpoint: index,

      distance: first.distance,

      timeA: ticksToSeconds(aTicks),

      timeB: ticksToSeconds(bTicks),

      gap: ticksToSeconds(aTicks - bTicks),

      comparisonType:

        type === 'individual'

          ? 'net-time'

          : 'common-clock',

      provisional: true
    };
  }

  getSectorLeaderboard(index) {

    const rows = [];

    for (const athlete of this.manager.athletes.values()) {

      const checkpoint =
        athlete.checkpoints.get(index);

      if (

        athlete.status === 'dsq' ||

        !checkpoint ||

        !Number.isFinite(checkpoint.sectorTicks)

      ) continue;

      rows.push({

        id: athlete.id,

        name: athlete.name,

        country: athlete.country,

        index,

        distance: checkpoint.distance,

        time:
          ticksToSeconds(checkpoint.sectorTicks)
      });
    }

    rows.sort((a, b) => a.time - b.time);

    const best = rows[0]?.time;

    return rows.map((row, index) => ({

      ...row,

      rank: index + 1,

      gap: round(row.time - best)
    }));
  }

}


/* =========================================================
   07. VIRTUAL PHOTO FINISH
========================================================= */

export class PhotoFinishEngine {

  constructor(options = {}) {

    this.thresholdTicks = Math.round(

      clamp(

        options.thresholdMs ??
        TIMING_CONFIG.photoFinishThresholdMs,

        0,

        1000
      )
    );
  }

  compare(a, b, startType = 'mass') {

    if (

      a.status !== 'finished' ||

      b.status !== 'finished' ||

      a.finishTicks === null ||

      b.finishTicks === null

    ) return null;

    /*
       Physical line crossing can be compared directly
       only in common-clock race formats.

       Individual-start classifications instead compare
       net times plus fictional game penalties.
    */

    const physicalComparable =
      startType !== 'individual';

    const physicalDifference =

      physicalComparable

        ? a.finishTicks - b.finishTicks

        : null;

    const officialDifference =

      a.officialTicks - b.officialTicks;

    return {

      athleteA: a.id,

      athleteB: b.id,

      nameA: a.name,

      nameB: b.name,

      physicalComparable,

      crossingDifferenceMs:

        physicalDifference === null

          ? null

          : Math.abs(physicalDifference),

      officialDifferenceMs:

        Math.abs(officialDifference),

      closeFinish:

        physicalDifference !== null &&

        Math.abs(physicalDifference) <=
          this.thresholdTicks,

      closeOfficialResult:

        Math.abs(officialDifference) <=
          this.thresholdTicks,

      firstAcrossLine:

        physicalDifference === null

          ? null

          : physicalDifference === 0

            ? null

            : physicalDifference < 0

              ? a.id

              : b.id,

      officialWinner:

        officialDifference === 0

          ? null

          : officialDifference < 0

            ? a.id

            : b.id,

      officialTie:
        officialDifference === 0,

      gameSimulation: true,

      method: 'interpolated-simulation-clock'
    };
  }

  analyze(athletes, startType) {

    const finished = athletes.filter(row =>

      row.status === 'finished' &&

      Number.isFinite(row.officialTicks)
    );

    const events = [];

    for (let i = 0; i < finished.length; i++) {

      for (let j = i + 1; j < finished.length; j++) {

        const event = this.compare(

          finished[i],

          finished[j],

          startType
        );

        if (

          event &&

          (

            event.closeFinish ||

            event.closeOfficialResult ||

            event.officialTie

          )

        ) {

          events.push(event);
        }
      }
    }

    return events.sort(

      (a, b) =>

        a.officialDifferenceMs -
        b.officialDifferenceMs
    );
  }

}


/* =========================================================
   08. RECORD DATABASE
========================================================= */

export class TimingRecordBook {

  constructor(manager) {

    this.manager = manager;

    this.personalRecords = new Map();

    this.courseRecords = new Map();

    this.sectorRecords = new Map();

    this.history = [];

    this.processed = new Set();
  }

  createCourseKey(metadata = {}) {

    /*
       Keep different race formats, courses,
       categories and rule variants separate.
    */

    return JSON.stringify([

      text(metadata.courseId || 'course'),

      text(metadata.courseVersion || '1'),

      text(metadata.format || 'sprint'),

      normalizeCategory(metadata.category),

      round(finite(metadata.distance), 3),

      Math.round(finite(metadata.laps, 1)),

      Math.round(finite(metadata.legs, 1)),

      text(metadata.ruleKey || 'bwp-default')
    ]);
  }

  createPersonalKey(metadata, athleteId) {

    return JSON.stringify([

      this.createCourseKey(metadata),

      String(athleteId)
    ]);
  }

  updateBest(map, key, candidate, limit) {

    if (

      !Number.isFinite(candidate.timeTicks) ||

      candidate.timeTicks <= 0

    ) return false;

    const previous = map.get(key);

    if (

      previous &&

      previous.timeTicks <= candidate.timeTicks

    ) return false;

    const record = {

      ...candidate,

      previousTime:

        previous

          ? ticksToSeconds(previous.timeTicks)

          : null,

      improvement:

        previous

          ? ticksToSeconds(

              previous.timeTicks -
              candidate.timeTicks
            )

          : null
    };

    boundedSet(map, key, record, limit);

    return copy(record);
  }

  processRace(report) {

    const raceId = String(report.raceId || '');

    if (

      !raceId ||

      this.processed.has(raceId)

    ) return [];

    this.processed.add(raceId);

    while (

      this.processed.size >
      TIMING_CONFIG.maxProcessedRaces

    ) {

      this.processed.delete(

        this.processed.values().next().value
      );
    }

    const metadata = report.metadata;

    const courseKey = this.createCourseKey(metadata);

    const changes = [];

    const competitive =

      metadata.format !== 'training' &&

      metadata.recordsEnabled !== false;

    const ranked = report.classification || [];

    if (competitive) {

      for (const row of ranked) {

        if (

          row.status !== 'finished' ||

          !Number.isFinite(row.officialTime) ||

          row.officialTime <= 0

        ) continue;

        /*
           Pursuit starting gaps affect official place.
           Best performance records use each entrant's
           net time plus game penalties instead.
        */

        const recordTime = row.adjustedTime;

        const ticks = secondsToTicks(recordTime);

        const candidate = {

          athleteId: row.id,

          name: row.name,

          country: row.country,

          player: row.player,

          category: metadata.category,

          raceId,

          courseId: metadata.courseId,

          courseName: metadata.courseName,

          format: metadata.format,

          distance: metadata.distance,

          season: metadata.season,

          time: ticksToSeconds(ticks),

          timeTicks: ticks,

          rank: row.rank,

          recordedAt: report.completedAt,

          teamRecord: metadata.legs > 1,

          members: copy(row.members || [])
        };

        const personalKey = this.createPersonalKey(

          metadata,

          row.id
        );

        const pb = this.updateBest(

          this.personalRecords,

          personalKey,

          candidate,

          TIMING_CONFIG.maxPersonalRecords
        );

        if (pb) {

          changes.push({

            type: 'personal-best',

            ...pb
          });
        }

        const courseRecord = this.updateBest(

          this.courseRecords,

          courseKey,

          candidate,

          TIMING_CONFIG.maxCourseRecords
        );

        if (courseRecord) {

          changes.push({

            type: 'course-record',

            ...courseRecord
          });
        }

        const athlete =
          this.manager.getAthlete(row.id);

        if (!athlete) continue;

        for (const checkpoint of athlete.getCheckpoints()) {

          if (

            !Number.isFinite(checkpoint.sectorTicks) ||

            checkpoint.sectorTicks <= 0

          ) continue;

          const previous =
            athlete.checkpoints.get(
              checkpoint.index - 1
            );

          const sectorKey = JSON.stringify([

            courseKey,

            checkpoint.index,

            previous?.distance || 0,

            checkpoint.distance
          ]);

          const sector = this.updateBest(

            this.sectorRecords,

            sectorKey,

            {

              ...candidate,

              checkpoint: checkpoint.index,

              startDistance: previous?.distance || 0,

              endDistance: checkpoint.distance,

              timeTicks: checkpoint.sectorTicks,

              time: checkpoint.sectorTime
            },

            TIMING_CONFIG.maxSectorRecords
          );

          if (sector) {

            changes.push({

              type: 'sector-record',

              ...sector
            });
          }
        }
      }
    }

    boundedPush(

      this.history,

      {

        raceId,

        metadata: copy(metadata),

        completedAt: report.completedAt,

        winner: copy(report.winner || null),

        player: copy(report.player || null),

        finishers: ranked.filter(

          row => row.status === 'finished'

        ).length,

        records: changes.length
      },

      TIMING_CONFIG.maxRaceHistory
    );

    return changes;
  }

  getPersonalBest(athleteId, metadata = null) {

    if (metadata) {

      const record = this.personalRecords.get(

        this.createPersonalKey(metadata, athleteId)
      );

      return record ? copy(record) : null;
    }

    return [...this.personalRecords.values()]

      .filter(row => row.athleteId === String(athleteId))

      .map(copy);
  }

  getCourseRecord(metadata) {

    const record = this.courseRecords.get(

      this.createCourseKey(metadata)
    );

    return record ? copy(record) : null;
  }

  getRecords(filters = {}) {

    const source = filters.type === 'sector'

      ? this.sectorRecords

      : filters.type === 'course'

        ? this.courseRecords

        : this.personalRecords;

    return [...source.values()]

      .filter(row => {

        if (

          filters.athleteId &&

          row.athleteId !== filters.athleteId

        ) return false;

        if (

          filters.courseId &&

          row.courseId !== filters.courseId

        ) return false;

        if (

          filters.format &&

          row.format !== filters.format

        ) return false;

        if (

          filters.category &&

          row.category !== filters.category

        ) return false;

        return true;
      })

      .map(copy);
  }

  getState() {

    return {

      personalRecords:

        copy([...this.personalRecords.entries()]),

      courseRecords:

        copy([...this.courseRecords.entries()]),

      sectorRecords:

        copy([...this.sectorRecords.entries()]),

      history: copy(this.history),

      processed: [...this.processed]
    };
  }

  restoreState(state = {}) {

    const restoreMap = (rows, max) => {

      const map = new Map();

      if (!Array.isArray(rows)) return map;

      for (const entry of rows.slice(-max)) {

        if (

          !Array.isArray(entry) ||

          entry.length !== 2 ||

          typeof entry[0] !== 'string' ||

          !entry[1] ||

          !Number.isFinite(entry[1].timeTicks) ||

          entry[1].timeTicks <= 0

        ) continue;

        map.set(entry[0], copy(entry[1]));
      }

      return map;
    };

    this.personalRecords = restoreMap(

      state.personalRecords,

      TIMING_CONFIG.maxPersonalRecords
    );

    this.courseRecords = restoreMap(

      state.courseRecords,

      TIMING_CONFIG.maxCourseRecords
    );

    this.sectorRecords = restoreMap(

      state.sectorRecords,

      TIMING_CONFIG.maxSectorRecords
    );

    this.history = Array.isArray(state.history)

      ? copy(

          state.history.slice(
            -TIMING_CONFIG.maxRaceHistory
          )
        )

      : [];

    this.processed = new Set(

      Array.isArray(state.processed)

        ? state.processed

            .slice(-TIMING_CONFIG.maxProcessedRaces)

            .map(String)

        : []
    );

    return true;
  }

}


/* =========================================================
   09. MAIN TIMING CONTROLLER
========================================================= */

export class BWPTiming {

  constructor(options = {}) {

    this.api = options.api || null;

    this.world = options.world ||
      options.race?.world ||
      null;

    this.race = null;

    this.skiing = options.skiing || null;

    this.raceAI = options.raceAI || null;

    this.life = options.life || null;

    this.saveManager = options.saveManager || null;

    this.slotId = options.slotId || null;

    this.saveAdapter =

      typeof options.saveAdapter === 'function'

        ? options.saveAdapter

        : null;

    this.settings = {

      ...(this.api?.getSettings?.() || {}),

      ...(options.settings || {})
    };

    this.precision = Math.round(

      clamp(

        options.precision ??
        TIMING_CONFIG.displayPrecision,

        0,

        3
      )
    );

    this.applyJointRanks =
      options.applyJointRanks !== false;

    this.autoSave =
      options.autoSave !== false;

    this.clock = new RaceTimingClock();

    this.athletes = new Map();

    this.splits = new SplitTimingEngine(this);

    this.photoFinish = new PhotoFinishEngine(options);

    this.records = new TimingRecordBook(this);

    this.raceId = null;

    this.startType = 'mass';

    this.metadata = {};

    this.phase = 'idle';

    this.rankingSamples = [];

    this.rankingChanges = [];

    this.lastRankingAt = -Infinity;

    this.lastReport = null;

    this.finalized = false;

    this.initialized = false;

    this.disposed = false;

    this.originalRaceMethods = null;

    this.saveRevision = 0;

    this.savedRevision = 0;

    this.savePromise = null;

    this.lastSaveError = null;

    this.abortController = new AbortController();

    if (options.race) {
      this.attachRace(options.race);
    }
  }


  /* =======================================================
     10. INITIALIZATION
  ======================================================= */

  initialize() {

    if (

      this.initialized ||

      this.disposed

    ) return this;

    if (typeof document !== 'undefined') {

      document.addEventListener(

        'bwp:settingschange',

        event => this.applySettings(event.detail || {}),

        {

          signal: this.abortController.signal
        }
      );
    }

    this.initialized = true;

    return this;
  }


  /* =======================================================
     11. AUTOMATIC RACE CONNECTION

     Compatible with:
       race.js
       skiing.js
       race-ai.js

     Existing callbacks and method adapters are preserved.
  ======================================================= */

  attachRace(race) {

    if (!race || this.disposed) return false;

    if (this.race === race) return true;

    this.detachRace();

    this.race = race;

    this.world = race.world || this.world;

    this.skiing = race.skiing || this.skiing;

    this.raceAI = race.raceAI || this.raceAI;

    this.life = race.life || this.life;

    const manager = this;

    const original = {

      timing: race.timing,

      emit: race.emit,

      buildResults: race.buildResults,

      updateRanking: race.updateRanking
    };

    const wrapped = {};

    race.timing = this;

    if (typeof original.emit === 'function') {

      wrapped.emit = function (type, detail = {}) {

        /*
           Capture the same simulation events used
           by the existing race engine.
        */

        safeCall(

          manager.handleRaceEvent.bind(manager),

          type,

          detail
        );

        return original.emit.call(race, type, detail);
      };

      race.emit = wrapped.emit;
    }

    if (typeof original.buildResults === 'function') {

      wrapped.buildResults = function (...args) {

        const result = original.buildResults.apply(

          race,

          args
        );

        /*
           Apply millisecond classification before
           sponsor bonuses and final result callbacks.
        */

        if (manager.applyJointRanks) {

          manager.applyFinalClassification(result);
        }

        return result;
      };

      race.buildResults = wrapped.buildResults;
    }

    if (typeof original.updateRanking === 'function') {

      wrapped.updateRanking = function (...args) {

        const ranked = original.updateRanking.apply(

          race,

          args
        );

        if (

          race.phase === 'finished' &&

          manager.applyJointRanks &&

          race.results

        ) {

          const resultMap = new Map(

            race.results.rows.map(row => [row.id, row])
          );

          for (const competitor of race.competitors) {

            const row = resultMap.get(competitor.id);

            if (!row) continue;

            competitor.rank = row.rank;

            competitor.gap = row.gap;
          }
        }

        safeCall(

          manager.updateFromRace.bind(manager)
        );

        return ranked;
      };

      race.updateRanking = wrapped.updateRanking;
    }

    this.originalRaceMethods = {

      original,

      wrapped
    };

    if (

      race.id &&

      ['assembly', 'countdown'].includes(race.phase)

    ) {

      this.beginSessionFromRace();
    }

    return true;
  }

  detachRace() {

    if (!this.race) return;

    const race = this.race;

    const methods = this.originalRaceMethods;

    if (methods) {

      const { original, wrapped } = methods;

      for (const name of [

        'emit',

        'buildResults',

        'updateRanking'

      ]) {

        if (

          wrapped[name] &&

          race[name] === wrapped[name]

        ) {

          race[name] = original[name];
        }
      }

      if (race.timing === this) {

        race.timing = original.timing || null;
      }
    }

    this.originalRaceMethods = null;

    this.race = null;
  }


  /* =======================================================
     12. RACE SESSION SETUP
  ======================================================= */

  beginSession(options = {}) {

    this.resetSession();

    this.raceId = String(

      options.raceId ||

      options.id ||

      `timing-${Date.now()}`
    );

    this.startType = normalizeStartType(

      options.startType
    );

    this.metadata = {

      courseId:
        text(options.courseId || 'bwp-course'),

      courseName:
        text(options.courseName || 'BWP SNOW ARENA'),

      courseVersion:
        text(options.courseVersion || '1'),

      eventName:
        text(options.eventName || 'BWP RACE'),

      format:
        text(options.format || 'sprint'),

      season:
        text(options.season || '2027'),

      distance:
        Math.max(0, finite(options.distance)),

      laps:
        Math.max(1, Math.floor(finite(options.laps, 1))),

      legs:
        Math.max(1, Math.floor(finite(options.legs, 1))),

      category:
        normalizeCategory(options.category),

      ruleKey:
        text(options.ruleKey || 'bwp-default'),

      recordsEnabled:
        options.recordsEnabled !== false,

      startType:
        this.startType
    };

    const competitors = Array.isArray(options.competitors)

      ? options.competitors

      : [];

    for (const row of competitors.slice(

      0,

      TIMING_CONFIG.maxCompetitors

    )) {

      this.registerAthlete(row);
    }

    this.phase = 'assembly';

    this.emit('session-created', {

      raceId: this.raceId,

      metadata: copy(this.metadata),

      competitors: this.athletes.size
    });

    return true;
  }

  beginSessionFromRace() {

    if (!this.race) return false;

    const race = this.race;

    const mixed = [

      'mixedRelay',

      'singleMixedRelay'

    ].includes(race.formatId);

    const category = mixed

      ? 'mixed'

      : race.player?.profile?.gender || 'open';

    return this.beginSession({

      raceId: race.id,

      courseId: race.courseId,

      courseName: race.courseName,

      courseVersion:
        race.world?.course?.version || '1',

      eventName: race.eventName,

      format: race.formatId,

      season: race.season,

      distance: race.totalDistance,

      laps: race.laps,

      legs: race.legs,

      category,

      startType: race.format?.startType,

      ruleKey: JSON.stringify([

        'bwp-v0.5',

        race.rhythmEnabled,

        race.checkpointDistance,

        race.skiing?.difficulty || 'default',

        race.raceAI?.difficulty || 'default',

        race.skiing?.energy?.enabled ?? true
      ]),

      recordsEnabled:

        race.formatId !== 'training',

      competitors:

        race.competitors.map(row => ({

          id: row.id,

          name: row.name,

          country: row.country,

          gender: row.actor?.profile?.gender,

          bib: row.bib,

          player: row.player,

          startDelay: row.startDelay,

          members: row.members
        }))
    });
  }

  registerAthlete(options = {}) {

    if (!options.id) return null;

    const id = String(options.id);

    if (this.athletes.has(id)) {

      return this.athletes.get(id);
    }

    if (

      this.athletes.size >=
      TIMING_CONFIG.maxCompetitors

    ) return null;

    const athlete = new AthleteTiming(options);

    this.athletes.set(id, athlete);

    return athlete;
  }

  getAthlete(id) {

    return this.athletes.get(String(id)) || null;
  }


  /* =======================================================
     13. RACE EVENT RECEIVER
  ======================================================= */

  handleRaceEvent(type, detail = {}) {

    if (this.disposed) return;

    switch (type) {

      case 'assembly':

        this.beginSessionFromRace();

        break;

      case 'countdown-start':

        this.phase = 'countdown';

        break;

      case 'race-start':

        this.phase = 'racing';

        this.clock.start(0);

        break;

      case 'athlete-start':

        this.recordStart(

          detail.competitorId,

          detail.startDelay ?? this.race?.elapsed ?? 0
        );

        break;

      case 'checkpoint':

        this.recordCheckpoint(

          detail.competitorId,

          detail.checkpoint
        );

        break;

      case 'lap-completed':

        this.recordLap(

          detail.competitorId,

          detail
        );

        break;

      case 'relay-exchange':

        this.captureRelayLegs(

          detail.competitorId
        );

        break;

      case 'penalty':

        this.recordPenalty(

          detail.competitorId,

          detail.total,

          detail.reason
        );

        break;

      case 'rhythm-completed':

        this.recordPenalty(

          detail.competitorId,

          detail.totalPenalty,

          'color-memory-game'
        );

        break;

      case 'athlete-finished':

        this.captureFinish(

          detail.competitorId,

          detail
        );

        break;

      case 'athlete-retired':

        this.recordRetirement(

          detail.competitorId,

          detail.reason
        );

        break;

      case 'broadcast-update':

        this.updateFromRace();

        break;

      case 'paused':

        this.clock.pause();

        break;

      case 'resumed':

        this.clock.resume();

        break;

      case 'race-cancelled':

        this.phase = 'cancelled';

        this.clock.stop();

        break;

      case 'return-to-world':

        this.clock.stop();

        this.phase = 'idle';

        break;

      case 'race-finished':

        if (

          detail.results &&

          !this.finalized

        ) {

          this.finalize(detail.results);
        }

        break;
    }
  }


  /* =======================================================
     14. START & CHECKPOINT TIMING
  ======================================================= */

  recordStart(athleteId, clockSeconds) {

    const athlete = this.getAthlete(athleteId);

    if (!athlete) return false;

    if (!athlete.start(clockSeconds)) return false;

    this.emit('start-recorded', {

      athleteId,

      startTime:
        ticksToSeconds(athlete.startTicks)
    });

    return true;
  }

  recordCheckpoint(athleteId, checkpoint = {}) {

    const athlete = this.getAthlete(athleteId);

    if (!athlete || !checkpoint) return false;

    if (!athlete.recordCheckpoint(checkpoint)) {

      return false;
    }

    const leaderboard = this.splits.getLeaderboard(

      checkpoint.index
    );

    const position = leaderboard.find(

      row => row.id === athlete.id
    );

    this.emit('split-recorded', {

      athleteId,

      checkpoint: copy(checkpoint),

      splitRank: position?.rank ?? null,

      splitGap: position?.gap ?? null
    });

    return true;
  }

  recordLap(athleteId, data = {}) {

    const athlete = this.getAthlete(athleteId);

    if (!athlete) return false;

    return athlete.recordLap(data);
  }

  recordRelayLeg(athleteId, data = {}) {

    const athlete = this.getAthlete(athleteId);

    if (!athlete) return false;

    return athlete.recordLeg(data);
  }

  captureRelayLegs(athleteId) {

    const competitor = this.race?.getCompetitor?.(

      athleteId
    );

    for (const leg of competitor?.legTimes || []) {

      this.recordRelayLeg(athleteId, leg);
    }
  }

  recordPenalty(athleteId, totalSeconds, reason) {

    const athlete = this.getAthlete(athleteId);

    if (!athlete) return false;

    return athlete.setPenalty(

      totalSeconds,

      reason,

      this.race?.elapsed ?? this.clock.getSeconds()
    );
  }

  recordRetirement(athleteId, reason) {

    const athlete = this.getAthlete(athleteId);

    if (!athlete) return false;

    athlete.retire(reason);

    return true;
  }

  captureFinish(athleteId, detail = {}) {

    const athlete = this.getAthlete(athleteId);

    if (!athlete) return false;

    const competitor = this.race?.getCompetitor?.(

      athleteId
    );

    this.captureRelayLegs(athleteId);

    return athlete.finish({

      finishAt:

        competitor?.finishAt ??

        detail.finishAt,

      finishTime:

        competitor?.finishTime ??

        detail.finishTime,

      penaltySeconds:

        competitor?.penaltySeconds ??

        detail.penaltySeconds

    }, this.startType);
  }


  /* =======================================================
     15. LIVE LEADERBOARD & GAP ENGINE
  ======================================================= */

  synchronizeAthletes() {

    if (!this.race) return;

    for (const competitor of this.race.competitors || []) {

      const athlete = this.getAthlete(competitor.id) ||

        this.registerAthlete(competitor);

      if (!athlete) continue;

      athlete.distance = Math.max(

        0,

        finite(competitor.distance)
      );

      athlete.speed = Math.max(

        0,

        finite(competitor.speed)
      );

      athlete.energy = clamp(

        finite(competitor.energy, 100),

        0,

        100
      );

      athlete.status = competitor.status;

      if (Number.isFinite(competitor.startTime)) {

        athlete.startTicks = secondsToTicks(

          competitor.startTime
        );
      }

      athlete.penaltyTicks = Math.max(

        0,

        secondsToTicks(

          competitor.penaltySeconds || 0

        ) ?? 0
      );

      if (competitor.status === 'finished') {

        this.captureFinish(competitor.id);
      }
    }
  }

  getLiveLeaderboard() {

    const now = this.clock.elapsedTicks;

    const rows = [...this.athletes.values()];

    rows.sort((a, b) => {

      const invalid = row =>

        ['dnf', 'dns', 'dsq'].includes(row.status);

      if (invalid(a) !== invalid(b)) {

        return invalid(a) ? 1 : -1;
      }

      if (

        a.status === 'finished' &&

        b.status === 'finished'

      ) {

        return a.officialTicks - b.officialTicks ||

          a.bib - b.bib;
      }

      if (a.status === 'finished') return -1;

      if (b.status === 'finished') return 1;

      return b.distance - a.distance ||

        a.startDelayTicks - b.startDelayTicks ||

        a.bib - b.bib;
    });

    let activeRank = 0;

    let previous = null;

    let previousRank = null;

    return rows.map(athlete => {

      const invalid = [

        'dnf',

        'dns',

        'dsq'

      ].includes(athlete.status);

      let rank = null;

      if (!invalid) {

        activeRank++;

        const tied =

          this.applyJointRanks &&

          previous?.status === 'finished' &&

          athlete.status === 'finished' &&

          athlete.officialTicks === previous.officialTicks;

        rank = tied

          ? previousRank

          : activeRank;

        previous = athlete;

        previousRank = rank;
      }

      const checkpoint =
        this.splits.getLatestCheckpoint(athlete.id);

      const split = checkpoint !== null

        ? this.splits.getLeaderboard(checkpoint)

            .find(row => row.id === athlete.id)

        : null;

      return {

        ...athlete.getState(now),

        rank,

        onCourseRank: rank,

        splitRank: split?.rank ?? null,

        splitGap: split?.gap ?? null,

        splitCheckpoint: checkpoint,

        gapType:

          this.startType === 'individual'

            ? 'same-checkpoint-net-time'

            : 'same-checkpoint-common-clock',

        provisional: !this.finalized
      };
    });
  }

  getTimeGap(athleteId, referenceId, checkpoint = null) {

    const athlete = this.getAthlete(athleteId);

    const reference = this.getAthlete(referenceId);

    if (!athlete || !reference) return null;

    if (

      athlete.status === 'finished' &&

      reference.status === 'finished'

    ) {

      return {

        athleteId,

        referenceId,

        gap: ticksToSeconds(

          athlete.officialTicks -
          reference.officialTicks
        ),

        type: 'official-time',

        provisional: !this.finalized
      };
    }

    return this.splits.compareAthletes(

      athleteId,

      referenceId,

      checkpoint
    );
  }


  /* =======================================================
     16. RANKING HISTORY
========================================================= */

  recordRankingSample(force = false) {

    const now = this.clock.getSeconds();

    if (

      !force &&

      now < this.lastRankingAt +
        TIMING_CONFIG.rankingInterval

    ) return false;

    this.lastRankingAt = now;

    const leaderboard = this.getLiveLeaderboard();

    const leader = leaderboard.find(

      row => row.rank === 1
    );

    const sample = {

      time: now,

      athletes: []
    };

    for (const row of leaderboard) {

      const athlete = this.getAthlete(row.id);

      if (!athlete) continue;

      const previousRank = athlete.rank;

      let gap = null;

      if (leader) {

        if (row.id === leader.id) {

          gap = 0;

        } else {

          const comparison = this.getTimeGap(

            row.id,

            leader.id
          );

          gap = comparison?.gap ?? null;
        }
      }

      athlete.updateRank(

        row.rank,

        this.clock.elapsedTicks,

        gap
      );

      if (

        Number.isInteger(previousRank) &&

        Number.isInteger(row.rank) &&

        previousRank !== row.rank

      ) {

        boundedPush(

          this.rankingChanges,

          {

            time: now,

            athleteId: row.id,

            name: row.name,

            previousRank,

            rank: row.rank,

            change: previousRank - row.rank,

            distance: row.distance
          },

          TIMING_CONFIG.maxRankingHistory
        );
      }

      sample.athletes.push({

        id: row.id,

        rank: row.rank,

        gap,

        splitRank: row.splitRank,

        splitGap: row.splitGap,

        distance: row.distance,

        speed: round(row.speed),

        status: row.status
      });
    }

    boundedPush(

      this.rankingSamples,

      sample,

      TIMING_CONFIG.maxRankingSamples
    );

    return true;
  }

  getPositionHistory(athleteId) {

    const athlete = this.getAthlete(athleteId);

    return athlete

      ? copy(athlete.rankHistory)

      : [];
  }

  getRankingChart(athleteIds = null) {

    const allowed = Array.isArray(athleteIds)

      ? new Set(athleteIds.map(String))

      : null;

    const series = new Map();

    for (const sample of this.rankingSamples) {

      for (const row of sample.athletes) {

        if (allowed && !allowed.has(row.id)) {

          continue;
        }

        if (!series.has(row.id)) {

          series.set(row.id, {

            id: row.id,

            name:

              this.getAthlete(row.id)?.name ||

              row.id,

            points: []
          });
        }

        series.get(row.id).points.push({

          time: sample.time,

          rank: row.rank,

          gap: row.gap,

          distance: row.distance
        });
      }
    }

    return [...series.values()];
  }


  /* =======================================================
     17. FINAL CLASSIFICATION

     Integer milliseconds prevent floating-point
     rounding inconsistencies.

     Exact millisecond equality creates joint ranks:
       1, 2, 2, 4
  ======================================================= */

  calculateOfficialTicks(row) {

    if (row.status !== 'finished') return null;

    const supplied = secondsToTicks(row.officialTime);

    if (supplied !== null) return supplied;

    const net = secondsToTicks(row.finishTime);

    if (net === null) return null;

    const penalty = Math.max(

      0,

      secondsToTicks(row.penaltySeconds || 0) ?? 0
    );

    const delay = Math.max(

      0,

      secondsToTicks(row.startDelay || 0) ?? 0
    );

    return net + penalty + (

      this.startType === 'pursuit' ? delay : 0
    );
  }

  applyFinalClassification(results) {

    if (!Array.isArray(results?.rows)) {

      return results;
    }

    const ranked = results.rows.filter(row =>

      row.status === 'finished' &&

      this.calculateOfficialTicks(row) !== null
    );

    const unfinished = results.rows.filter(

      row => !ranked.includes(row)
    );

    ranked.sort((a, b) =>

      this.calculateOfficialTicks(a) -

      this.calculateOfficialTicks(b) ||

      finite(a.bib, 999) -

      finite(b.bib, 999)
    );

    const bestTicks = ranked.length

      ? this.calculateOfficialTicks(ranked[0])

      : null;

    let previousTicks = null;

    let previousRank = null;

    ranked.forEach((row, index) => {

      const ticks = this.calculateOfficialTicks(row);

      const tied =

        previousTicks !== null &&

        ticks === previousTicks;

      row.rank = tied

        ? previousRank

        : index + 1;

      row.officialTime = ticksToSeconds(ticks);

      row.gap = ticksToSeconds(ticks - bestTicks);

      row.jointRank =

        (

          index > 0 &&

          this.calculateOfficialTicks(

            ranked[index - 1]

          ) === ticks

        ) ||

        (

          index + 1 < ranked.length &&

          this.calculateOfficialTicks(

            ranked[index + 1]

          ) === ticks

        );

      row.timingPrecision = 3;

      previousTicks = ticks;

      previousRank = row.rank;

      const competitor = this.race?.getCompetitor?.(

        row.id
      );

      if (competitor) {

        competitor.rank = row.rank;

        competitor.gap = row.gap;
      }
    });

    for (const row of unfinished) {

      row.rank = null;

      row.gap = null;

      row.jointRank = false;
    }

    results.rows = [

      ...ranked,

      ...unfinished
    ];

    results.player = results.rows.find(

      row => row.player

    ) || null;

    results.rank = results.player?.rank ?? null;

    results.officialTime =

      results.player?.officialTime ?? null;

    results.winner = ranked.length

      ? {

          id: ranked[0].id,

          name: ranked[0].name,

          country: ranked[0].country,

          time: ranked[0].officialTime
        }

      : null;

    results.jointWinners = ranked

      .filter(row => row.rank === 1)

      .map(row => ({

        id: row.id,

        name: row.name,

        country: row.country,

        time: row.officialTime
      }));

    return results;
  }


  /* =======================================================
     18. FINAL RESULT IMPORT
  ======================================================= */

  importResultRows(results = {}) {

    for (const row of results.rows || []) {

      const athlete =

        this.getAthlete(row.id) ||

        this.registerAthlete(row);

      if (!athlete) continue;

      athlete.distance = Math.max(

        0,

        finite(row.distance)
      );

      athlete.speed = Math.max(

        0,

        finite(row.speed)
      );

      athlete.energy = clamp(

        finite(row.stamina, 100),

        0,

        100
      );

      for (const checkpoint of row.checkpoints || []) {

        athlete.recordCheckpoint(checkpoint);
      }

      for (const lap of row.lapTimes || []) {

        athlete.recordLap(lap);
      }

      for (const leg of row.legTimes || []) {

        athlete.recordLeg(leg);
      }

      if (row.status === 'finished') {

        athlete.finish({

          finishAt:

            this.race?.getCompetitor?.(row.id)
              ?.finishAt ??

            finite(row.startDelay) +
            finite(row.finishTime),

          finishTime: row.finishTime,

          penaltySeconds: row.penaltySeconds

        }, this.startType);

        const officialTicks =
          this.calculateOfficialTicks(row);

        if (officialTicks !== null) {

          athlete.officialTicks = officialTicks;
        }

      } else {

        athlete.retire(

          row.retireReason || 'not-finished',

          row.status
        );
      }

      athlete.rank = row.rank ?? null;

      athlete.gap = row.gap ?? null;
    }

    /*
       Physical finish positions are available for
       common-clock races only.
    */

    if (this.startType !== 'individual') {

      const finished = [...this.athletes.values()]

        .filter(row => row.status === 'finished')

        .sort(

          (a, b) =>

            a.finishTicks - b.finishTicks ||

            a.bib - b.bib
        );

      let previousTicks = null;

      let previousPosition = null;

      finished.forEach((row, index) => {

        row.finishPosition =

          previousTicks === row.finishTicks

            ? previousPosition

            : index + 1;

        previousTicks = row.finishTicks;

        previousPosition = row.finishPosition;
      });
    }
  }


  /* =======================================================
     19. ATHLETE PERFORMANCE ANALYSIS
========================================================= */

  analyzeAthlete(athleteId) {

    const athlete = this.getAthlete(athleteId);

    if (!athlete) return null;

    const checkpoints = athlete.getCheckpoints();

    const laps = athlete.getLapTimes();

    const legs = athlete.getRelayTimes();

    const validLaps = laps.filter(

      row => Number.isFinite(row.time) && row.time > 0
    );

    const lapAverage = mean(

      validLaps.map(row => row.time)
    );

    const lapVariance = mean(

      validLaps.map(

        row => (row.time - lapAverage) ** 2
      )
    );

    const lapDeviation = Math.sqrt(lapVariance);

    const bestLap = [...validLaps]

      .sort((a, b) => a.time - b.time)[0] || null;

    const slowestLap = [...validLaps]

      .sort((a, b) => b.time - a.time)[0] || null;

    const validSectors = checkpoints.filter(

      row => Number.isFinite(row.sectorTime)
    );

    const bestSector = [...validSectors]

      .filter(row => row.index === 1 ||

        athlete.checkpoints.has(row.index - 1))

      .sort((a, b) => {

        const previousA = athlete.checkpoints.get(a.index - 1);

        const previousB = athlete.checkpoints.get(b.index - 1);

        const lengthA = a.distance -

          (previousA?.distance || 0);

        const lengthB = b.distance -

          (previousB?.distance || 0);

        const speedA = lengthA /

          Math.max(0.001, a.sectorTime);

        const speedB = lengthB /

          Math.max(0.001, b.sectorTime);

        return speedB - speedA;

      })[0] || null;

    const skiing = this.race?.skiing || this.skiing;

    const raceAI = this.race?.raceAI || this.raceAI;

    const movementReport = safeCall(

      skiing?.getMovementReport?.bind(skiing),

      athlete.id
    ) || null;

    const aiReport = safeCall(

      raceAI?.getSessionState?.bind(raceAI),

      athlete.id
    ) || null;

    const elapsed = athlete.getElapsed(

      this.clock.elapsedTicks
    );

    const averageSpeed = elapsed > 0

      ? athlete.distance / elapsed

      : 0;

    const consistency = lapAverage > 0

      ? clamp(

          100 - lapDeviation / lapAverage * 100,

          0,

          100
        )

      : null;

    return {

      athlete:

        athlete.getState(this.clock.elapsedTicks),

      summary: {

        averageSpeed:

          round(averageSpeed),

        averageSpeedKmh:

          round(averageSpeed * 3.6),

        lapAverage:

          validLaps.length

            ? round(lapAverage)

            : null,

        lapStandardDeviation:

          validLaps.length >= 2

            ? round(lapDeviation)

            : null,

        lapConsistencyIndex:

          consistency !== null && validLaps.length >= 2

            ? round(consistency)

            : null,

        bestLap,

        slowestLap,

        fastestAverageSpeedSector: bestSector,

        penaltySeconds:

          ticksToSeconds(athlete.penaltyTicks),

        highestRank: athlete.bestRank,

        positionsGained: athlete.positionsGained,

        positionsLost: athlete.positionsLost,

        checkpointCount: checkpoints.length,

        completedLaps: laps.length,

        completedRelayLegs: legs.length
      },

      checkpoints,

      lapTimes: laps,

      relayTimes: legs,

      penalties: copy(athlete.penalties),

      positionHistory: copy(athlete.rankHistory),

      movement: movementReport,

      artificialIntelligence: aiReport,

      gameSimulation: true
    };
  }


  /* =======================================================
     20. CHECKPOINT COMPARISON
========================================================= */

  comparePerformance(aId, bId) {

    const first = this.analyzeAthlete(aId);

    const second = this.analyzeAthlete(bId);

    if (!first || !second) return null;

    const common = first.checkpoints

      .filter(row =>

        second.checkpoints.some(other =>

          other.index === row.index &&

          Math.abs(other.distance - row.distance) < 0.01
        )
      )

      .map(row =>

        this.splits.compareAthletes(

          aId,

          bId,

          row.index
        )
      )

      .filter(Boolean);

    const lapComparison = first.lapTimes

      .map(a => {

        const b = second.lapTimes.find(

          row => row.totalLap === a.totalLap
        );

        if (!b) return null;

        return {

          lap: a.totalLap,

          leg: a.leg,

          timeA: a.time,

          timeB: b.time,

          difference: round(a.time - b.time)
        };
      })

      .filter(Boolean);

    return {

      athleteA: first.athlete,

      athleteB: second.athlete,

      summaryA: first.summary,

      summaryB: second.summary,

      checkpointComparison: common,

      lapComparison,

      movementA: first.movement,

      movementB: second.movement
    };
  }


  /* =======================================================
     21. RELAY TEAM ANALYSIS
========================================================= */

  getRelayLeaderboard(leg = null) {

    const rows = [];

    for (const athlete of this.athletes.values()) {

      const legs = athlete.getRelayTimes();

      if (!legs.length || athlete.status === 'dsq') {

        continue;
      }

      const selected = leg === null

        ? legs

        : legs.filter(row => row.leg === leg);

      if (!selected.length) continue;

      const timeTicks = selected.reduce(

        (sum, row) => sum + row.timeTicks,

        0
      );

      rows.push({

        id: athlete.id,

        name: athlete.name,

        country: athlete.country,

        player: athlete.player,

        completedLegs: legs.length,

        selectedLeg: leg,

        time: ticksToSeconds(timeTicks),

        timeTicks,

        members: selected
      });
    }

    if (leg === null) {

      /*
         Only compare team totals among entrants
         with the same number of completed legs.
      */

      rows.sort((a, b) =>

        b.completedLegs - a.completedLegs ||

        a.timeTicks - b.timeTicks
      );

    } else {

      rows.sort((a, b) =>

        a.timeTicks - b.timeTicks
      );
    }

    const leaders = new Map();

    const counters = new Map();

    return rows.map(row => {

      const group = leg === null

        ? row.completedLegs

        : leg;

      if (!leaders.has(group)) {

        leaders.set(group, row.timeTicks);
      }

      const rank = (counters.get(group) || 0) + 1;

      counters.set(group, rank);

      return {

        ...row,

        rank,

        gap: ticksToSeconds(

          row.timeTicks - leaders.get(group)
        ),

        comparisonGroup: group,

        includesAddedPenalties: false
      };
    });
  }


  /* =======================================================
     22. FINAL RACE REPORT
========================================================= */

  finalize(results = {}) {

    if (this.finalized && this.lastReport) {

      return this.getLastReport();
    }

    if (!Array.isArray(results.rows)) {

      return null;
    }

    if (!this.raceId) {

      this.beginSession({

        raceId: results.raceId || results.id,

        courseId: results.courseId,

        courseName: results.courseName,

        format: results.format,

        season: results.season,

        eventName: results.eventName,

        distance: results.distance,

        laps: results.laps,

        legs: results.legs,

        startType:

          results.format === 'pursuit'

            ? 'pursuit'

            : ['sprint', 'individual'].includes(results.format)

              ? 'individual'

              : 'mass',

        competitors: results.rows
      });
    }

    if (

      String(results.raceId || results.id) !==

      this.raceId

    ) return null;

    const classification = copy(results);

    if (this.applyJointRanks) {

      this.applyFinalClassification(classification);
    }

    this.importResultRows(classification);

    const finishClocks = [...this.athletes.values()]

      .map(row => row.finishTicks)

      .filter(Number.isFinite);

    this.clock.elapsedTicks = Math.max(

      this.clock.elapsedTicks,

      secondsToTicks(this.race?.elapsed) ?? 0,

      ...finishClocks
    );

    this.finalized = true;

    this.phase = 'finished';

    this.recordRankingSample(true);

    this.clock.stop();

    const finished = [...this.athletes.values()]

      .filter(row => row.status === 'finished');

    const photoFinishEvents = this.photoFinish.analyze(

      finished,

      this.startType
    );

    const rows = classification.rows.map(row => {

      const athlete = this.getAthlete(row.id);

      return {

        ...row,

        physicalFinishPosition:

          athlete?.finishPosition ?? null,

        adjustedTime:

          athlete?.getState(
            this.clock.elapsedTicks
          ).adjustedTime ?? null,

        jointRank: Boolean(row.jointRank),

        officialTime: row.officialTime ?? null
      };
    });

    const report = {

      format: 'BWP_PRECISION_TIMING_REPORT',

      version: 1,

      raceId: this.raceId,

      metadata: copy(this.metadata),

      completedAt:

        results.completedAt ||

        new Date().toISOString(),

      simulationTime:

        this.clock.getSeconds(),

      classification: rows,

      winner:

        classification.winner || null,

      jointWinners:

        classification.jointWinners || [],

      player:

        rows.find(row => row.player) || null,

      competitors: rows.length,

      finished: finished.length,

      dnf: rows.filter(row => row.status === 'dnf').length,

      checkpointIndices:

        this.splits.getCheckpointIndices(),

      photoFinishEvents,

      rankingChanges: copy(this.rankingChanges),

      relayLeaderboard:

        this.metadata.legs > 1

          ? this.getRelayLeaderboard()

          : [],

      records: [],

      gameSimulation: true
    };

    report.records = this.records.processRace(report);

    this.lastReport = report;

    for (const record of report.records) {

      this.emit('record-achieved', record);
    }

    this.emit('timing-finalized', {

      raceId: this.raceId,

      finishers: report.finished,

      photoFinishes: photoFinishEvents.length,

      newRecords: report.records.length
    });

    this.markDirty();

    if (this.autoSave) {

      void this.flushSave();
    }

    return this.getLastReport();
  }


  /* =======================================================
     23. MAIN UPDATE CONNECTION
========================================================= */

  updateFromRace() {

    if (

      !this.race ||

      this.disposed ||

      this.finalized ||

      this.race.phase !== 'racing' ||

      this.race.paused

    ) return false;

    this.phase = this.race.phase;

    if (!this.clock.running) {

      this.clock.start(this.race.elapsed);
    }

    this.clock.synchronize(this.race.elapsed);

    this.synchronizeAthletes();

    return this.recordRankingSample();
  }

  update(dt, frame = {}) {

    if (

      this.disposed ||

      frame.paused

    ) return;

    if (this.race) {

      this.updateFromRace();

    } else if (

      Number.isFinite(frame.elapsed) &&

      !this.finalized

    ) {

      if (!this.clock.running) {

        this.clock.start(frame.elapsed);
      }

      this.clock.synchronize(frame.elapsed);

      this.recordRankingSample();
    }
  }


  /* =======================================================
     24. PUBLIC TIMING API
========================================================= */

  getStartList() {

    return [...this.athletes.values()]

      .sort((a, b) =>

        a.startDelayTicks - b.startDelayTicks ||

        a.bib - b.bib
      )

      .map(row => ({

        id: row.id,

        name: row.name,

        country: row.country,

        bib: row.bib,

        player: row.player,

        scheduledStart:

          ticksToSeconds(row.startDelayTicks),

        actualStart:

          ticksToSeconds(row.startTicks),

        status: row.status
      }));
  }

  getAthleteTiming(athleteId) {

    return this.getAthlete(athleteId)

      ?.getState(this.clock.elapsedTicks) || null;
  }

  getCheckpointLeaderboard(index) {

    return this.splits.getLeaderboard(index);
  }

  getSectorLeaderboard(index) {

    return this.splits.getSectorLeaderboard(index);
  }

  getCheckpointTimes(athleteId) {

    return this.getAthlete(athleteId)

      ?.getCheckpoints() || [];
  }

  getLapTimes(athleteId) {

    return this.getAthlete(athleteId)

      ?.getLapTimes() || [];
  }

  getRelayTimes(athleteId) {

    return this.getAthlete(athleteId)

      ?.getRelayTimes() || [];
  }

  getPhotoFinishResults() {

    return copy(

      this.lastReport?.photoFinishEvents || []
    );
  }

  getPersonalBest(athleteId, metadata = null) {

    return this.records.getPersonalBest(

      athleteId,

      metadata
    );
  }

  getCourseRecord(metadata = this.metadata) {

    return this.records.getCourseRecord(metadata);
  }

  getRecords(filters = {}) {

    return this.records.getRecords(filters);
  }

  getRaceHistory() {

    return copy(this.records.history);
  }

  getLastReport() {

    return this.lastReport

      ? copy(this.lastReport)

      : null;
  }

  getSnapshot() {

    return {

      raceId: this.raceId,

      phase: this.phase,

      startType: this.startType,

      metadata: copy(this.metadata),

      clock: this.clock.getState(),

      leaderboard: this.getLiveLeaderboard(),

      rankingSamples: this.rankingSamples.length,

      finalized: this.finalized
    };
  }


  /* =======================================================
     25. TIMING DISPLAY
========================================================= */

  formatTime(seconds, precision = this.precision) {

    return formatTimingTime(seconds, precision);
  }

  formatGap(seconds, precision = this.precision) {

    return formatTimingGap(seconds, precision);
  }

  updateHUD(athleteId = null) {

    if (typeof document === 'undefined') {

      return false;
    }

    const id = athleteId ||

      this.race?.playerCompetitor?.id ||

      [...this.athletes.values()].find(

        row => row.player

      )?.id;

    const athlete = this.getAthlete(id);

    if (!athlete) return false;

    const data = athlete.getState(

      this.clock.elapsedTicks
    );

    const set = (id, value) => {

      const element = document.getElementById(id);

      if (element) {

        element.textContent = String(value);
      }
    };

    set(

      'hud-time',

      this.formatTime(data.elapsed)
    );

    set(

      'hud-rank',

      data.rank === null

        ? '--'

        : `P${data.rank}`
    );

    set(

      'hud-gap',

      this.formatGap(data.gap)
    );

    set(

      'hud-penalty',

      this.formatGap(data.penaltySeconds)
    );

    const checkpoint = athlete.getCheckpoints().at(-1);

    set(

      'hud-checkpoint',

      checkpoint

        ? this.formatTime(checkpoint.elapsed)

        : '--'
    );

    return true;
  }


  /* =======================================================
     26. CSV EXPORT
========================================================= */

  escapeCSV(value) {

    let output = String(value ?? '');

    /*
       Prevent spreadsheet formula interpretation
       when exporting names or custom text.
    */

    if (/^\s*[=+\-@]/.test(output)) {

      output = "'" + output;
    }

    return `"${output.replace(/"/g, '""')}"`;
  }

  exportResultsCSV() {

    const report = this.lastReport;

    if (!report) return null;

    const header = [

      '순위',

      '선수 ID',

      '배번',

      '선수명',

      '국가',

      '상태',

      '개인 출발 시간',

      '경기 소요 시간',

      '페널티',

      '최종 기록',

      '시간차',

      '실제 통과 순서',

      '공동 순위'
    ];

    const rows = report.classification.map(row => [

      row.rank ?? '',

      row.id,

      row.bib,

      row.name,

      row.country,

      row.status,

      row.startDelay ?? '',

      row.finishTime ?? '',

      row.penaltySeconds ?? 0,

      row.officialTime ?? '',

      row.gap ?? '',

      row.physicalFinishPosition ?? '',

      row.jointRank ? 'YES' : 'NO'
    ]);

    return '\uFEFF' +

      [header, ...rows]

        .map(row =>

          row.map(value =>

            typeof value === 'number' &&

            Number.isFinite(value)

              ? String(value)

              : this.escapeCSV(value)

          ).join(',')
        )

        .join('\r\n');
  }

  exportCheckpointsCSV(athleteId) {

    const athlete = this.getAthlete(athleteId);

    if (!athlete) return null;

    const header = [

      '선수명',

      '체크포인트',

      '거리(m)',

      '공통 시계(초)',

      '개인 경과 시간(초)',

      '구간 기록(초)',

      '누적 페널티(초)'
    ];

    const rows = athlete.getCheckpoints().map(row => [

      athlete.name,

      row.index,

      row.distance,

      row.clock,

      row.elapsed,

      row.sectorTime ?? '',

      row.penaltySeconds
    ]);

    return '\uFEFF' +

      [header, ...rows]

        .map(row =>

          row.map(value =>

            typeof value === 'number' &&

            Number.isFinite(value)

              ? String(value)

              : this.escapeCSV(value)

          ).join(',')
        )

        .join('\r\n');
  }

  downloadCSV(content, filename = 'bwp-timing.csv') {

    if (

      !content ||

      typeof document === 'undefined' ||

      typeof URL === 'undefined'

    ) return false;

    const blob = new Blob(

      [content],

      {

        type: 'text/csv;charset=utf-8'
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;

    link.download = filename.replace(

      /[\\/:*?"<>|]/g,

      '_'
    );

    document.body.append(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    return true;
  }

  downloadResults() {

    return this.downloadCSV(

      this.exportResultsCSV(),

      `${this.raceId || 'bwp-race'}-results.csv`
    );
  }

  downloadCheckpoints(athleteId) {

    return this.downloadCSV(

      this.exportCheckpointsCSV(athleteId),

      `${athleteId}-checkpoints.csv`
    );
  }


  /* =======================================================
     27. SAVE STATE
========================================================= */

  getState() {

    return {

      format: 'BWP_TIMING_DATABASE',

      version: 1,

      precision: this.precision,

      applyJointRanks: this.applyJointRanks,

      records: this.records.getState()
    };
  }

  restoreState(state = {}) {

    if (

      state.format !== 'BWP_TIMING_DATABASE' ||

      state.version !== 1 ||

      this.race?.isActive?.()

    ) return false;

    this.precision = Math.round(

      clamp(

        state.precision ??
        TIMING_CONFIG.displayPrecision,

        0,

        3
      )
    );

    this.applyJointRanks =

      state.applyJointRanks !== false;

    this.records.restoreState(state.records || {});

    this.savedRevision = this.saveRevision;

    return true;
  }

  setSaveSlot(slotId, manager = this.saveManager) {

    this.slotId = slotId;

    this.saveManager = manager;
  }

  markDirty() {

    this.saveRevision++;

    this.life?.markDirty?.();
  }


  /* =======================================================
     28. OPTIONAL CAREER AUTOSAVE

     Uses the existing save.js updateSlot interface.

     A configured save adapter or slot is required.
  ======================================================= */

  async flushSave() {

    if (

      this.savedRevision === this.saveRevision

    ) return true;

    if (this.savePromise) {

      return this.savePromise;
    }

    const adapter = this.saveAdapter;

    const saveManager = this.saveManager;

    const slotId = this.slotId;

    if (

      !adapter &&

      (

        !slotId ||

        typeof saveManager?.updateSlot !== 'function'

      )

    ) return false;

    const task = Promise.resolve().then(async () => {

      try {

        while (this.savedRevision !== this.saveRevision) {

          const revision = this.saveRevision;

          const snapshot = this.getState();

          if (adapter) {

            const result = await adapter(snapshot);

            if (result === false) {

              throw new Error('Timing save failed');
            }

          } else {

            if (slotId !== this.slotId) {

              return false;
            }

            await saveManager.updateSlot(

              slotId,

              data => ({

                ...data,

                extensions: {

                  ...(data.extensions || {}),

                  timing: snapshot
                }
              })
            );
          }

          this.savedRevision = revision;
        }

        this.lastSaveError = null;

        this.emit('save-completed');

        return true;

      } catch (error) {

        this.lastSaveError = String(

          error.message || error
        );

        this.emit('save-failed', {

          message: this.lastSaveError
        });

        return false;
      }
    });

    this.savePromise = task;

    try {

      return await task;

    } finally {

      if (this.savePromise === task) {

        this.savePromise = null;
      }
    }
  }


  /* =======================================================
     29. OPTIONAL LOCAL BACKUP
========================================================= */

  saveLocal(key = TIMING_CONFIG.storageKey) {

    if (typeof localStorage === 'undefined') {

      return false;
    }

    try {

      localStorage.setItem(

        String(key),

        JSON.stringify(this.getState())
      );

      return true;

    } catch (error) {

      this.lastSaveError = String(error.message || error);

      return false;
    }
  }

  loadLocal(key = TIMING_CONFIG.storageKey) {

    if (typeof localStorage === 'undefined') {

      return false;
    }

    try {

      const value = localStorage.getItem(String(key));

      if (!value) return false;

      return this.restoreState(JSON.parse(value));

    } catch {

      return false;
    }
  }


  /* =======================================================
     30. SETTINGS
========================================================= */

  setPrecision(precision) {

    this.precision = Math.round(

      clamp(precision, 0, 3)
    );

    return this.precision;
  }

  setWorld(world) {

    this.world = world;
  }

  setSkiing(skiing) {

    this.skiing = skiing;
  }

  setRaceAI(raceAI) {

    this.raceAI = raceAI;
  }

  setLife(life) {

    this.life = life;
  }

  applySettings(settings = {}) {

    this.settings = {

      ...this.settings,

      ...settings
    };

    if (settings.timingPrecision !== undefined) {

      this.setPrecision(

        settings.timingPrecision
      );
    }
  }


  /* =======================================================
     31. ACTION ROUTER
========================================================= */

  handleAction(action, context = {}) {

    switch (action) {

      case 'timing-results':

        this.emit('show-results', {

          report: this.getLastReport()
        });

        return true;

      case 'timing-splits':

        this.emit('show-splits', {

          checkpoint:

            Math.floor(

              finite(context.dataset?.checkpoint, 1)
            ),

          rows: this.getCheckpointLeaderboard(

            Math.floor(

              finite(context.dataset?.checkpoint, 1)
            )
          )
        });

        return true;

      case 'timing-photo-finish':

        this.emit('show-photo-finish', {

          results: this.getPhotoFinishResults()
        });

        return true;

      case 'timing-records':

        this.emit('show-records', {

          records: this.getRecords({

            type: context.dataset?.recordType
          })
        });

        return true;

      case 'timing-export':

        return this.downloadResults();

      case 'timing-export-checkpoints':

        return this.downloadCheckpoints(

          context.dataset?.athleteId
        );

      case 'timing-precision':

        this.setPrecision(

          Number(context.dataset?.precision)
        );

        return true;

      case 'timing-save':

        void this.flushSave();

        return true;

      default:

        return false;
    }
  }


  /* =======================================================
     32. EVENT ENGINE
========================================================= */

  emit(type, detail = {}) {

    if (typeof document === 'undefined') {

      return;
    }

    document.dispatchEvent(

      new CustomEvent(

        `bwp:timing:${type}`,

        {

          detail: {

            raceId: this.raceId,

            ...detail
          }
        }
      )
    );
  }


  /* =======================================================
     33. DIAGNOSTICS
========================================================= */

  getDiagnostics() {

    return {

      version: TIMING_CONFIG.version,

      initialized: this.initialized,

      disposed: this.disposed,

      raceId: this.raceId,

      phase: this.phase,

      startType: this.startType,

      precision: this.precision,

      internalPrecisionMs: 1,

      competitors: this.athletes.size,

      elapsed: this.clock.getSeconds(),

      checkpoints:

        [...this.athletes.values()]

          .reduce(

            (sum, row) =>

              sum + row.checkpoints.size,

            0
          ),

      lapRecords:

        [...this.athletes.values()]

          .reduce(

            (sum, row) =>

              sum + row.laps.size,

            0
          ),

      relayRecords:

        [...this.athletes.values()]

          .reduce(

            (sum, row) =>

              sum + row.legs.size,

            0
          ),

      rankingSamples: this.rankingSamples.length,

      rankingChanges: this.rankingChanges.length,

      personalRecords:

        this.records.personalRecords.size,

      courseRecords:

        this.records.courseRecords.size,

      sectorRecords:

        this.records.sectorRecords.size,

      savedRaces:

        this.records.history.length,

      photoFinishEvents:

        this.lastReport?.photoFinishEvents?.length || 0,

      finalized: this.finalized,

      savePending:

        this.savedRevision !== this.saveRevision,

      saveConfigured:

        Boolean(

          this.saveAdapter ||

          (

            this.slotId &&

            this.saveManager

          )
        ),

      lastSaveError: this.lastSaveError,

      integrations: {

        race: Boolean(this.race),

        world: Boolean(this.world),

        skiing: Boolean(this.race?.skiing || this.skiing),

        raceAI: Boolean(this.race?.raceAI || this.raceAI),

        life: Boolean(this.life)
      }
    };
  }


  /* =======================================================
     34. SESSION RESET
========================================================= */

  resetSession() {

    this.clock.reset();

    this.athletes.clear();

    this.raceId = null;

    this.phase = 'idle';

    this.metadata = {};

    this.rankingSamples = [];

    this.rankingChanges = [];

    this.lastRankingAt = -Infinity;

    this.lastReport = null;

    this.finalized = false;
  }


  /* =======================================================
     35. RESOURCE CLEANUP
========================================================= */

  dispose() {

    if (this.disposed) return;

    this.abortController.abort();

    this.detachRace();

    this.resetSession();

    this.world = null;

    this.skiing = null;

    this.raceAI = null;

    this.life = null;

    this.initialized = false;

    this.disposed = true;
  }

}


/* =========================================================
   36. PUBLIC FACTORIES
========================================================= */

export function createTiming(options = {}) {

  const timing = new BWPTiming(options);

  try {

    return timing.initialize();

  } catch (error) {

    timing.dispose();

    throw error;
  }
}

export function createTimingEngine(options = {}) {

  return createTiming(options);
}

export function createRaceTiming(options = {}) {

  return createTiming(options);
}


/* =========================================================
   37. PUBLIC CONFIGURATION
========================================================= */

export function getTimingConfig() {

  return {

    ...TIMING_CONFIG
  };
}

export function getTimingStatuses() {

  return {

    ...TIMING_STATUS
  };
}

export function getTimingStartTypes() {

  return {

    ...TIMING_START_TYPES
  };
}


/* =========================================================
   38. DEFAULT EXPORT
========================================================= */

export default createTiming;


/* =========================================================
   BIATHLON WORLD PRO

   EVERY MILLISECOND COUNTS.

   YOUR RACE.
   YOUR RECORD.
   YOUR LEGACY.

   END OF FILE 19 / 37
========================================================= */
