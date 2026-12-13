
/* =========================================================
   BIATHLON WORLD PRO
   FILE 36 / 37 — server/persistence.js
   VERSION: 0.8.0

   ONLINE DATA PERSISTENCE PRO

   AUTHORITATIVE RACE STORAGE
   PLAYER CAREER STATISTICS
   FRIEND HEAD-TO-HEAD RECORDS
   ONLINE LEAGUE RANKINGS
   SEASON HISTORY
   PERSONAL BESTS
   COURSE RECORDS
   REPORT MANAGEMENT
   DUPLICATE PROTECTION
   ATOMIC FILE WRITING
   AUTOMATIC ROTATING BACKUPS
   CHECKSUM VALIDATION
   DATA RECOVERY

   Private, fictional game records only.
========================================================= */

import fs from 'node:fs/promises';
import path from 'node:path';

import {
  createHash,
  randomUUID
} from 'node:crypto';


/* =========================================================
   01. PERSISTENCE CONFIGURATION
========================================================= */

export const PERSISTENCE_CONFIG = Object.freeze({
  version: '0.8.0',

  schemaVersion: 1,

  maxBytes: 64 * 1024 * 1024,

  maxRaces: 20000,

  maxReports: 10000,

  backups: 3,

  maxPlayers: 48
});

const C = PERSISTENCE_CONFIG;

const FORMATS = new Set([
  'sprint',
  'individual',
  'pursuit',
  'massStart',
  'relay',
  'mixedRelay',
  'singleMixedRelay'
]);

const REASONS = new Set([
  'unsporting',
  'suspectedCheating',
  'disruptive',
  'other'
]);

const TEAM_SIZE = {
  relay: 4,
  mixedRelay: 4,
  singleMixedRelay: 2
};

const POINTS = [
  100, 75, 60, 50, 45,
  40, 36, 32, 29, 26,
  24, 22, 20, 18, 16,
  15, 14, 13, 12, 11
];


/* =========================================================
   02. UTILITY FUNCTIONS
========================================================= */

const list = x =>
  Array.isArray(x) ? x : [];

const copy = x =>
  structuredClone(x);

const hash = x =>
  createHash('sha256')
    .update(x)
    .digest('hex');

const text = (x, n = 120) =>
  String(x ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, n);

const num = (x, min = 0, max = 1e9) =>
  typeof x === 'number' &&
  Number.isFinite(x) &&
  x >= min &&
  x <= max
    ? x
    : null;

const id = x =>
  typeof x === 'string' &&
  /^[a-zA-Z0-9:_-]{1,100}$/.test(x)
    ? x
    : null;

const int = (x, min, max) =>
  Number.isInteger(x) &&
  x >= min &&
  x <= max
    ? x
    : null;

const country = x =>
  typeof x === 'string' &&
  /^[A-Z]{3}$/.test(x)
    ? x
    : 'UNK';

const avg = a =>
  a.length
    ? a.reduce((s, x) => s + x, 0) / a.length
    : null;

const date = x =>
  typeof x === 'string' &&
  Number.isFinite(Date.parse(x))
    ? new Date(x).toISOString()
    : null;

function requireValue(ok, message) {
  if (!ok) {
    throw new Error(message);
  }
}


/* =========================================================
   03. CHECKPOINT AND LAP NORMALIZATION
========================================================= */

function checkpoints(x) {
  return list(x)
    .slice(0, 100)
    .map(r => ({
      id: text(r?.id, 100),

      distance: num(r?.distance),

      time: num(r?.time),

      leg: int(r?.leg, 1, 4)
    }))
    .filter(r =>
      r.time !== null &&
      r.distance !== null
    );
}

function laps(x) {
  return list(x)
    .slice(0, 32)
    .map(r => ({
      lap: int(r?.lap, 1, 16),

      leg: int(r?.leg, 1, 4),

      time: num(r?.time)
    }))
    .filter(r =>
      r.lap !== null &&
      r.leg !== null &&
      r.time !== null
    );
}


/* =========================================================
   04. ABSTRACT RHYTHM RECORDS
========================================================= */

function rhythm(x) {
  return list(x)
    .slice(0, 20)
    .flatMap(r => {
      if (
        r?.challengeType !== 'abstract-rhythm'
      ) {
        return [];
      }

      const p = int(r.perfect, 0, 5);
      const g = int(r.good, 0, 5);
      const m = int(r.miss, 0, 5);

      if (
        [p, g, m].includes(null) ||
        p + g + m !== 5
      ) {
        return [];
      }

      return [{
        id: id(r.id),

        challengeType: 'abstract-rhythm',

        perfect: p,

        good: g,

        miss: m,

        score: 2 * p + g,

        maxScore: 10,

        penaltySeconds: num(r.penaltySeconds),

        fictional: true
      }];
    });
}


/* =========================================================
   05. AUTHORITATIVE RACE RESULT VALIDATION
========================================================= */

export function normalizeRaceResult(raw) {
  requireValue(
    raw?.authoritative === true &&
    raw.online === true,

    'Authoritative online result required'
  );

  const raceId = id(raw.raceId);

  const roomId = id(raw.roomId);

  const completedAt = date(raw.completedAt);

  requireValue(
    raceId &&
    roomId &&
    completedAt &&
    FORMATS.has(raw.format),

    'Invalid race metadata'
  );

  const size = TEAM_SIZE[raw.format] || 1;

  requireValue(
    Array.isArray(raw.rows) &&
    raw.rows.length >= 2 &&
    raw.rows.length * size <= C.maxPlayers,

    'Invalid race roster'
  );

  const rowIds = new Set();

  const memberIds = new Set();

  const ranks = new Set();

  const rows = raw.rows.map(r => {

    const rowId = id(r?.id);

    const status = r?.status;

    requireValue(
      rowId &&
      !rowIds.has(rowId) &&
      ['finished', 'dnf'].includes(status),

      'Invalid race entry'
    );

    rowIds.add(rowId);

    const rank = int(
      r.rank,
      1,
      raw.rows.length
    );

    const officialTime = num(
      r.officialTime
    );

    if (status === 'finished') {
      requireValue(
        rank !== null &&
        !ranks.has(rank) &&
        officialTime !== null &&
        officialTime > 0,

        'Invalid finish'
      );

      ranks.add(rank);

    } else {
      requireValue(
        r.rank == null &&
        r.officialTime == null,

        'Invalid DNF'
      );
    }

    requireValue(
      Array.isArray(r.members) &&
      r.members.length === size,

      'Invalid team size'
    );


    /* -----------------------------------------------------
       Individual athlete / relay member validation
    ----------------------------------------------------- */

    const members = r.members.map(m => {

      const memberId = id(m?.id);

      requireValue(
        memberId &&
        !memberIds.has(memberId) &&
        typeof m.isAI === 'boolean' &&
        ['finished', 'dnf'].includes(m.status),

        'Invalid member'
      );

      memberIds.add(memberId);

      if (status === 'finished') {
        requireValue(
          m.status === 'finished',

          'Incomplete finished team'
        );
      }

      return {
        id: memberId,

        name: text(m.name, 80),

        country: country(m.country),

        isAI: m.isAI,

        status: m.status,

        relayOrder: int(
          m.relayOrder,
          1,
          size
        ),

        legTime: num(m.legTime),

        penaltySeconds: num(
          m.penaltySeconds
        ),

        maxSpeed: num(m.maxSpeed),

        rhythmResults: rhythm(
          m.rhythmResults
        )
      };
    });

    if (size === 1) {
      requireValue(
        members[0].id === rowId,

        'Invalid individual identity'
      );
    }

    return {
      id: rowId,

      name: text(r.name, 80),

      country: country(r.country),

      rank:
        status === 'finished'
          ? rank
          : null,

      status,

      officialTime:
        status === 'finished'
          ? officialTime
          : null,

      finishTime: num(r.finishTime),

      adjustedTime:
        status === 'finished'
          ? officialTime
          : null,

      penaltySeconds: num(
        r.penaltySeconds
      ),

      distance: num(r.distance),

      isAI: members.every(
        m => m.isAI
      ),

      humanCount: members.filter(
        m => !m.isAI
      ).length,

      checkpoints: checkpoints(
        r.checkpoints
      ),

      lapTimes: laps(
        r.lapTimes
      ),

      rhythmResults: rhythm(
        r.rhythmResults
      ),

      members,

      dnfReason: text(
        r.dnfReason,
        80
      )
    };

  }).sort((a, b) =>
    (a.rank ?? 999) -
    (b.rank ?? 999) ||

    a.id.localeCompare(b.id)
  );


  /* -------------------------------------------------------
     Final classification verification
  ------------------------------------------------------- */

  const finished = rows.filter(
    r => r.status === 'finished'
  );

  requireValue(
    finished.every((r, i) =>
      r.rank === i + 1 &&

      (
        i === 0 ||
        r.officialTime >=
          finished[i - 1].officialTime
      )
    ),

    'Invalid final classification'
  );

  const humanCount = rows.reduce(
    (s, r) => s + r.humanCount,
    0
  );

  requireValue(
    humanCount >= 2,

    'At least two human entries required'
  );

  const winner = finished[0];

  const season =
    int(raw.season, 1900, 9999) ??
    new Date(completedAt).getUTCFullYear();

  return {
    id: raceId,

    raceId,

    roomId,

    eventName: text(
      raw.eventName
    ),

    format: raw.format,

    formatName: text(
      raw.formatName
    ),

    venueId: text(
      raw.venueId
    ),

    venueName: text(
      raw.venueName
    ),

    courseId: text(
      raw.courseId
    ),

    courseName: text(
      raw.courseName
    ),

    courseRevision: text(
      raw.courseRevision,
      40
    ),

    weather: text(
      raw.weather,
      20
    ),

    distance: num(
      raw.distance
    ),

    laps: int(
      raw.laps,
      1,
      16
    ),

    legs: size,

    season,

    seasonSource:
      raw.seasonSource === 'calendar-year' ||
      int(raw.season, 1900, 9999) === null
        ? 'calendar-year'
        : 'game-season',

    leagueId: id(
      raw.leagueId
    ),

    completedAt,

    humanCount,

    participantCount:
      memberIds.size,

    winner: winner
      ? {
          id: winner.id,

          name: winner.name,

          country: winner.country,

          time: winner.officialTime
        }
      : null,

    rows,

    authoritative: true,

    online: true,

    simulated: false,

    gameRules: true,

    fictional: true
  };
}


/* =========================================================
   06. PLAYER REPORT NORMALIZATION
========================================================= */

export function normalizeReport(raw) {

  const report = {
    id: id(raw?.id),

    roomId: id(raw?.roomId),

    reporterId: id(raw?.reporterId),

    targetId: id(raw?.targetId),

    reason: raw?.reason,

    createdAt: int(
      raw?.createdAt,

      0,

      Number.MAX_SAFE_INTEGER
    ),

    status: 'pending'
  };

  requireValue(
    report.id &&
    report.roomId &&
    report.reporterId &&
    report.targetId &&
    report.reporterId !== report.targetId &&
    REASONS.has(report.reason) &&
    report.createdAt !== null,

    'Invalid report'
  );

  return report;
}


/* =========================================================
   07. DATABASE FORMAT
========================================================= */

function emptyState() {
  return {
    schemaVersion: C.schemaVersion,

    revision: 0,

    races: [],

    reports: []
  };
}


/* =========================================================
   08. CHECKSUM ENCODING
========================================================= */

function encode(state) {
  const payload = JSON.stringify(state);

  const out = JSON.stringify({
    format: 'BWP_ONLINE_STORE',

    checksum: hash(payload),

    payload
  });

  requireValue(
    Buffer.byteLength(out) <= C.maxBytes,

    'Storage capacity exceeded'
  );

  return out;
}


/* =========================================================
   09. CHECKSUM AND DATA VALIDATION
========================================================= */

function decode(raw) {

  const e = JSON.parse(raw);

  requireValue(
    e?.format === 'BWP_ONLINE_STORE' &&

    typeof e.payload === 'string' &&

    hash(e.payload) === e.checksum,

    'Invalid storage checksum'
  );

  const s = JSON.parse(e.payload);

  requireValue(
    s.schemaVersion === C.schemaVersion &&

    int(
      s.revision,
      0,
      Number.MAX_SAFE_INTEGER
    ) !== null &&

    Array.isArray(s.races) &&

    s.races.length <= C.maxRaces &&

    Array.isArray(s.reports) &&

    s.reports.length <= C.maxReports,

    'Unsupported or corrupt storage'
  );

  const races = s.races.map(
    normalizeRaceResult
  );

  const reports = s.reports.map(
    normalizeReport
  );

  requireValue(
    new Set(
      races.map(r => r.raceId)
    ).size === races.length &&

    new Set(
      reports.map(r => r.id)
    ).size === reports.length,

    'Duplicate stored IDs'
  );

  return {
    schemaVersion: C.schemaVersion,

    revision: s.revision,

    races,

    reports
  };
}


/* =========================================================
   10. SEARCH AND FILTER ENGINE
========================================================= */

function matching(r, f = {}) {
  return (
    (!f.season ||
      r.season === Number(f.season)) &&

    (!f.roomId ||
      r.roomId === f.roomId) &&

    (!f.leagueId ||
      r.leagueId === f.leagueId) &&

    (!f.format ||
      r.format === f.format) &&

    (!f.venueId ||
      r.venueId === f.venueId) &&

    (
      !f.scope ||

      f.scope === 'all' ||

      (
        f.scope === 'individual' &&
        r.legs === 1
      ) ||

      (
        f.scope === 'team' &&
        r.legs > 1
      )
    )
  );
}

function findMember(r, playerId) {
  for (const row of r.rows) {

    const member = row.members.find(
      m =>
        m.id === playerId &&
        !m.isAI
    );

    if (member) {
      return {
        row,
        member
      };
    }
  }

  return null;
}

function gamePoints(rank) {
  return rank == null
    ? 0
    : (
        POINTS[rank - 1] ??
        Math.max(1, 31 - rank)
      );
}

function boundedPage(rows, f = {}) {
  const offset =
    int(f.offset, 0, 1e9) ?? 0;

  const limit =
    int(f.limit, 1, 1000) ?? 100;

  return rows.slice(
    offset,
    offset + limit
  );
}


/* =========================================================
   11. MAIN PERSISTENCE ENGINE
========================================================= */

export class BWPPersistence {

  constructor(options = {}) {

    this.directory = path.resolve(
      options.directory || './data'
    );

    this.primary = path.join(
      this.directory,
      'online-store.json'
    );

    this.lock = path.join(
      this.directory,
      '.bwp-writer.lock'
    );

    this.logger =
      typeof options.logger === 'function'
        ? options.logger
        : () => {};

    this.state = emptyState();

    this.tail = Promise.resolve();

    this.ready = false;

    this.closing = false;

    this.lockHandle = null;

    this.initPromise = null;

    this.closePromise = null;

    this.lastBackupError = null;

    this.recoveredFrom = null;

    this.raceIndex = new Map();

    this.reportIndex = new Map();
  }


  /* =======================================================
     12. LOGGING
  ======================================================= */

  log(level, message, detail = {}) {
    try {
      this.logger(
        level,
        message,
        detail
      );

    } catch {
      // Logger failures must not interrupt storage.
    }
  }


  /* =======================================================
     13. BACKUP PATHS
  ======================================================= */

  backupPath(i) {
    return path.join(
      this.directory,
      `online-backup-${i}.json`
    );
  }


  /* =======================================================
     14. INDEX REBUILDING
  ======================================================= */

  rebuild() {
    this.raceIndex = new Map(
      this.state.races.map(
        r => [r.raceId, r]
      )
    );

    this.reportIndex = new Map(
      this.state.reports.map(
        r => [r.id, r]
      )
    );
  }


  /* =======================================================
     15. ATOMIC FILE WRITING

     Writes to a temporary file first.
     Synchronizes file contents before replacement.
  ======================================================= */

  async atomicWrite(file, content) {

    const temp = path.join(
      this.directory,

      `.write-${randomUUID()}.tmp`
    );

    let h;

    try {
      h = await fs.open(
        temp,
        'wx',
        0o600
      );

      await h.writeFile(
        content,
        'utf8'
      );

      await h.sync();

      await h.close();

      h = null;

      await fs.rename(
        temp,
        file
      );

    } finally {
      if (h) {
        await h.close()
          .catch(() => {});
      }

      await fs.unlink(temp)
        .catch(() => {});
    }

    // Directory synchronization is best-effort
    // on platforms that do not support it.

    let d;

    try {
      d = await fs.open(
        this.directory,
        'r'
      );

      await d.sync();

    } catch (e) {
      this.log(
        'warn',

        'Directory sync unavailable',

        {
          code: e.code
        }
      );

    } finally {
      if (d) {
        await d.close()
          .catch(() => {});
      }
    }
  }


  /* =======================================================
     16. SINGLE-WRITER PROTECTION

     Prevents two server processes from simultaneously
     modifying the same database directory.
  ======================================================= */

  async acquireLock() {

    this.lockHandle = await fs.open(
      this.lock,

      'wx',

      0o600
    );

    try {
      await this.lockHandle.writeFile(
        JSON.stringify({
          pid: process.pid,

          startedAt: Date.now()
        })
      );

      await this.lockHandle.sync();

    } catch (e) {
      await this.releaseLock();

      throw e;
    }
  }

  async releaseLock() {
    if (!this.lockHandle) return;

    const h = this.lockHandle;

    this.lockHandle = null;

    await h.close();

    await fs.unlink(this.lock);
  }


  /* =======================================================
     17. VALIDATED FILE READING
  ======================================================= */

  async readCandidate(file) {

    const stat = await fs.lstat(file);

    requireValue(
      stat.isFile() &&

      !stat.isSymbolicLink() &&

      stat.size <= C.maxBytes,

      'Invalid storage file'
    );

    return decode(
      await fs.readFile(
        file,
        'utf8'
      )
    );
  }


  /* =======================================================
     18. INITIALIZATION

     Required by server/index.js.
  ======================================================= */

  initialize() {
    if (this.closing) {
      return Promise.reject(
        new Error('Store closed')
      );
    }

    if (this.ready) {
      return Promise.resolve(true);
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this.load();

    return this.initPromise;
  }


  /* =======================================================
     19. STARTUP AND AUTOMATIC RECOVERY
  ======================================================= */

  async load() {

    try {
      await fs.mkdir(
        this.directory,
        {
          recursive: true,

          mode: 0o700
        }
      );

      await this.acquireLock();

      const files = [
        this.primary,

        ...Array.from(
          {
            length: C.backups
          },

          (_, i) => this.backupPath(i)
        )
      ];

      const valid = [];

      let found = 0;

      for (const file of files) {

        try {
          const state =
            await this.readCandidate(file);

          found++;

          valid.push({
            file,
            state
          });

        } catch (e) {
          if (e.code !== 'ENOENT') {

            found++;

            this.log(
              'warn',

              'Invalid storage candidate',

              {
                file: path.basename(file),

                error: String(e.message)
              }
            );
          }
        }
      }

      // Do not silently create an empty database
      // when existing files are corrupted.

      requireValue(
        !found || valid.length,

        'No valid storage copy; refusing to overwrite records'
      );

      valid.sort(
        (a, b) =>
          b.state.revision -
          a.state.revision
      );

      const best = valid[0];

      this.state =
        best?.state ??
        emptyState();

      if (
        !best ||
        best.file !== this.primary
      ) {

        await this.atomicWrite(
          this.primary,

          encode(this.state)
        );

        if (best) {
          this.recoveredFrom =
            path.basename(best.file);

          this.log(
            'warn',

            'Storage recovered',

            {
              source:
                this.recoveredFrom,

              revision:
                this.state.revision
            }
          );
        }
      }

      this.rebuild();

      this.ready = true;

      return true;

    } catch (e) {

      await this.releaseLock()
        .catch(() => {});

      throw e;
    }
  }


  /* =======================================================
     20. SERIALIZED WRITE QUEUE

     All writes are processed sequentially.
  ======================================================= */

  enqueue(job) {

    if (
      !this.ready ||
      this.closing
    ) {
      return Promise.reject(
        new Error('Store unavailable')
      );
    }

    const task = this.tail.then(job);

    this.tail = task.catch(
      () => {}
    );

    return task;
  }


  /* =======================================================
     21. ROTATING BACKUP ENGINE
========================================================= */

  async writeBackup(state) {

    try {
      await this.atomicWrite(
        this.backupPath(
          state.revision % C.backups
        ),

        encode(state)
      );

      this.lastBackupError = null;

      return true;

    } catch (e) {

      this.lastBackupError =
        String(e.message);

      this.log(
        'error',

        'Backup failed',

        {
          error:
            this.lastBackupError
        }
      );

      return false;
    }
  }


  /* =======================================================
     22. DATABASE COMMIT
========================================================= */

  async commit(changes) {

    const next = {
      ...this.state,

      ...changes,

      revision:
        this.state.revision + 1
    };

    await this.atomicWrite(
      this.primary,

      encode(next)
    );

    this.state = next;

    this.rebuild();

    await this.writeBackup(next);

    return true;
  }


  /* =======================================================
     23. SAVE OFFICIAL ONLINE RACE

     Required by server/index.js.
     Receives authoritative results from sync.js.
  ======================================================= */

  saveRace(raw) {

    return this.enqueue(async () => {

      const race =
        normalizeRaceResult(raw);

      const old =
        this.raceIndex.get(race.raceId);

      // Identical retries are successful without
      // generating duplicate records.
      // Conflicting results with the same ID are rejected.

      if (old) {
        return (
          JSON.stringify(old) ===
          JSON.stringify(race)
        );
      }

      requireValue(
        this.state.races.length <
          C.maxRaces,

        'Race storage limit reached'
      );

      return this.commit({
        races: [
          ...this.state.races,

          race
        ]
      });
    });
  }


  /* =======================================================
     24. PLAYER REPORT STORAGE

     Required by server/index.js.
  ======================================================= */

  saveReport(raw) {

    return this.enqueue(async () => {

      const report =
        normalizeReport(raw);

      const old =
        this.reportIndex.get(report.id);

      if (old) {
        return (
          JSON.stringify(old) ===
          JSON.stringify(report)
        );
      }

      if (
        this.state.reports.some(r =>
          r.roomId === report.roomId &&

          r.reporterId === report.reporterId &&

          r.targetId === report.targetId &&

          r.reason === report.reason
        )
      ) {
        return false;
      }

      requireValue(
        this.state.reports.length <
          C.maxReports,

        'Report storage limit reached'
      );

      return this.commit({
        reports: [
          ...this.state.reports,

          report
        ]
      });
    });
  }


  /* =======================================================
     25. RACE DATABASE API
========================================================= */

  getRace(raceId) {
    return copy(
      this.raceIndex.get(raceId) ??
      null
    );
  }

  selectRaces(filters = {}) {
    return this.state.races.filter(
      r => matching(r, filters)
    );
  }

  getRaceHistory(filters = {}) {

    return copy(
      boundedPage(
        this.selectRaces(filters)
          .slice()
          .sort((a, b) =>
            b.completedAt.localeCompare(
              a.completedAt
            )
          ),

        filters
      )
    );
  }


  /* =======================================================
     26. PLAYER CAREER HISTORY
========================================================= */

  getPlayerResults(
    playerId,

    filters = {}
  ) {

    return this.selectRaces(filters)
      .flatMap(r => {

        const hit =
          findMember(r, playerId);

        if (!hit) return [];

        const {
          row,
          member
        } = hit;

        return [{
          raceId: r.raceId,

          roomId: r.roomId,

          season: r.season,

          format: r.format,

          venueName: r.venueName,

          completedAt:
            r.completedAt,

          scope:
            r.legs > 1
              ? 'team'
              : 'individual',

          entryId: row.id,

          rank: row.rank,

          status: row.status,

          memberStatus:
            member.status,

          officialTime:
            row.officialTime,

          legTime:
            member.legTime,

          points:
            gamePoints(row.rank),

          name:
            member.name,

          country:
            member.country
        }];
      });
  }


  /* =======================================================
     27. PLAYER CAREER STATISTICS
========================================================= */

  getPlayerStats(
    playerId,

    filters = {}
  ) {

    const rows =
      this.getPlayerResults(
        playerId,

        filters
      );

    const finished =
      rows.filter(
        r => r.status === 'finished'
      );

    const wins =
      finished.filter(
        r => r.rank === 1
      ).length;

    const podiums =
      finished.filter(
        r => r.rank <= 3
      ).length;

    return {
      playerId,

      scope:
        filters.scope || 'all',

      entries:
        rows.length,

      // The current sync result does not establish
      // whether every DNF athlete actually started.
      starts: null,

      completedLegs:
        rows.filter(
          r => r.legTime !== null
        ).length,

      finishes:
        finished.length,

      wins,

      podiums,

      teamEntries:
        rows.filter(
          r => r.scope === 'team'
        ).length,

      individualEntries:
        rows.filter(
          r => r.scope === 'individual'
        ).length,

      dnf:
        rows.length -
        finished.length,

      points:
        rows.reduce(
          (s, r) => s + r.points,
          0
        ),

      winRate:
        rows.length
          ? 100 * wins / rows.length
          : null,

      averageRank:
        avg(
          finished.map(
            r => r.rank
          )
        ),

      bestRank:
        finished.length
          ? Math.min(
              ...finished.map(
                r => r.rank
              )
            )
          : null,

      fictional: true
    };
  }


  /* =======================================================
     28. PERSONAL BESTS

     Compares individual results under matching
     fictional game conditions.
  ======================================================= */

  getPersonalRecords(
    playerId,

    filters = {}
  ) {

    const map = new Map();

    for (
      const race of
      this.selectRaces(filters)
    ) {

      const hit =
        findMember(
          race,
          playerId
        );

      if (
        !hit ||

        hit.row.status !== 'finished' ||

        race.legs !== 1 ||

        !race.courseId ||

        !race.courseRevision ||

        !race.distance
      ) continue;

      const key = JSON.stringify([
        race.venueId,

        race.courseId,

        race.courseRevision,

        race.format,

        race.distance,

        race.weather
      ]);

      const time =
        hit.row.officialTime;

      if (
        !map.has(key) ||

        time < map.get(key).time
      ) {
        map.set(key, {
          raceId:
            race.raceId,

          courseId:
            race.courseId,

          venueId:
            race.venueId,

          venueName:
            race.venueName,

          format:
            race.format,

          distance:
            race.distance,

          weather:
            race.weather,

          time
        });
      }
    }

    return [...map.values()];
  }


  /* =======================================================
     29. ONLINE COURSE RECORDS
========================================================= */

  getCourseRecords(filters = {}) {

    const map = new Map();

    for (
      const race of
      this.selectRaces(filters)
    ) {

      if (
        !race.courseId ||

        !race.courseRevision ||

        !race.distance
      ) continue;

      const key = JSON.stringify([
        race.venueId,

        race.courseId,

        race.courseRevision,

        race.format,

        race.distance,

        race.weather
      ]);

      for (const row of race.rows) {

        if (
          row.status !== 'finished'
        ) continue;

        if (
          !map.has(key) ||

          row.officialTime <
            map.get(key).time
        ) {

          map.set(key, {
            raceId:
              race.raceId,

            courseId:
              race.courseId,

            courseRevision:
              race.courseRevision,

            venueId:
              race.venueId,

            venueName:
              race.venueName,

            format:
              race.format,

            distance:
              race.distance,

            weather:
              race.weather,

            entryId:
              row.id,

            name:
              row.name,

            country:
              row.country,

            time:
              row.officialTime,

            season:
              race.season,

            scope:
              race.legs === 1
                ? 'individual'
                : 'team'
          });
        }
      }
    }

    return [...map.values()];
  }


  /* =======================================================
     30. FRIEND HEAD-TO-HEAD STATISTICS
========================================================= */

  getHeadToHead(
    firstId,

    secondId,

    filters = {}
  ) {

    requireValue(
      id(firstId) &&

      id(secondId) &&

      firstId !== secondId,

      'Two distinct players required'
    );

    const rows = [];

    let winsA = 0;

    let winsB = 0;

    let ties = 0;

    for (
      const r of
      this.selectRaces(filters)
    ) {

      const a =
        findMember(r, firstId);

      const b =
        findMember(r, secondId);

      if (
        !a ||

        !b ||

        a.row.id === b.row.id ||

        a.row.status !== 'finished' ||

        b.row.status !== 'finished'
      ) continue;

      if (a.row.rank < b.row.rank) {
        winsA++;

      } else if (
        a.row.rank > b.row.rank
      ) {
        winsB++;

      } else {
        ties++;
      }

      rows.push({
        raceId:
          r.raceId,

        season:
          r.season,

        format:
          r.format,

        scope:
          r.legs === 1
            ? 'individual'
            : 'team',

        firstRank:
          a.row.rank,

        secondRank:
          b.row.rank,

        firstTime:
          a.row.officialTime,

        secondTime:
          b.row.officialTime,

        difference:
          a.row.officialTime -
          b.row.officialTime
      });
    }

    return {
      firstId,

      secondId,

      meetings:
        rows.length,

      winsA,

      winsB,

      ties,

      averageRankA:
        avg(
          rows.map(
            r => r.firstRank
          )
        ),

      averageRankB:
        avg(
          rows.map(
            r => r.secondRank
          )
        ),

      averageTimeDifference:
        avg(
          rows
            .filter(
              r => r.scope === 'individual'
            )
            .map(
              r => r.difference
            )
        ),

      averageTeamTimeDifference:
        avg(
          rows
            .filter(
              r => r.scope === 'team'
            )
            .map(
              r => r.difference
            )
        ),

      races: rows,

      fictional: true
    };
  }


  /* =======================================================
     31. ONLINE LEAGUE RANKING ENGINE

     Ranking is calculated from stored race results.
     No duplicate point transactions are required.
     AI competitors are excluded from player rankings.
  ======================================================= */

  getLeagueRanking(filters = {}) {

    const map = new Map();

    for (
      const r of
      this.selectRaces(filters)
    ) {

      for (const row of r.rows) {

        for (const m of row.members) {

          if (m.isAI) continue;

          const item =
            map.get(m.id) || {
              id: m.id,

              name: m.name,

              country: m.country,

              entries: 0,

              wins: 0,

              podiums: 0,

              finishes: 0,

              points: 0
            };

          item.entries++;

          if (
            row.status === 'finished'
          ) {

            item.finishes++;

            item.points +=
              gamePoints(row.rank);

            if (row.rank === 1) {
              item.wins++;
            }

            if (row.rank <= 3) {
              item.podiums++;
            }
          }

          map.set(
            m.id,
            item
          );
        }
      }
    }

    return [...map.values()]

      .sort((a, b) =>
        b.points - a.points ||

        b.wins - a.wins ||

        b.podiums - a.podiums ||

        a.id.localeCompare(b.id)
      )

      .map((r, i) => ({
        ...r,

        rank: i + 1,

        rankingType:
          'bwp-private-archive-points'
      }));
  }


  /* =======================================================
     32. SEASON RANKINGS
========================================================= */

  getSeasonRanking(
    season,

    filters = {}
  ) {

    return this.getLeagueRanking({
      ...filters,

      season
    });
  }

  getOnlineLeagueRanking(
    filters = {}
  ) {

    return this.getLeagueRanking(
      filters
    );
  }


  /* =======================================================
     33. PLAYER SEASON HISTORY
========================================================= */

  getSeasonHistory(
    playerId,

    filters = {}
  ) {

    return [
      ...new Set(
        this.selectRaces(filters)
          .map(r => r.season)
      )
    ]

      .sort((a, b) =>
        b - a
      )

      .map(season => ({
        season,

        ...this.getPlayerStats(
          playerId,

          {
            ...filters,

            season
          }
        )
      }))

      .filter(
        r => r.entries > 0
      );
  }


  /* =======================================================
     34. SERVER-ONLY REPORT QUERY

     This method is not exposed to public clients.
  ======================================================= */

  getReports(filters = {}) {

    return copy(
      boundedPage(
        this.state.reports

          .filter(r =>
            (
              !filters.roomId ||

              r.roomId ===
                filters.roomId
            ) &&

            (
              !filters.status ||

              r.status ===
                filters.status
            ) &&

            (
              !filters.targetId ||

              r.targetId ===
                filters.targetId
            )
          )

          .slice()

          .reverse(),

        filters
      )
    );
  }


  /* =======================================================
     35. MANUAL BACKUP
========================================================= */

  backupNow() {

    return this.enqueue(
      () =>
        this.writeBackup(
          this.state
        )
    );
  }


  /* =======================================================
     36. FLUSH PENDING WRITES

     Required by server/index.js.
  ======================================================= */

  async flush() {

    await this.tail;

    return true;
  }


  /* =======================================================
     37. GRACEFUL DATABASE SHUTDOWN

     Required by server/index.js.
  ======================================================= */

  close() {

    if (this.closePromise) {
      return this.closePromise;
    }

    this.closing = true;

    this.closePromise = (async () => {

      if (this.initPromise) {

        await this.initPromise
          .catch(() => {});
      }

      await this.tail;

      try {

        if (this.ready) {

          await this.writeBackup(
            this.state
          );
        }

      } finally {

        this.ready = false;

        await this.releaseLock();
      }

      return true;

    })();

    return this.closePromise;
  }


  /* =======================================================
     38. DATABASE DIAGNOSTICS
========================================================= */

  getDiagnostics() {

    return {
      version:
        C.version,

      ready:
        this.ready,

      revision:
        this.state.revision,

      races:
        this.state.races.length,

      reports:
        this.state.reports.length,

      backupError:
        this.lastBackupError,

      recoveredFrom:
        this.recoveredFrom,

      maximumBytes:
        C.maxBytes,

      fictional: true
    };
  }
}


/* =========================================================
   39. PUBLIC FACTORIES

   Required export for server/index.js.
========================================================= */

export function createPersistence(
  options = {}
) {

  return new BWPPersistence(options);
}

export function createStorage(
  options = {}
) {

  return createPersistence(options);
}

export default createPersistence;


/* =========================================================

   BIATHLON WORLD PRO

   EVERY PLAYER.
   EVERY RACE.
   EVERY RECORD.
   EVERY SEASON.

   SAVE YOUR PROGRESS.
   CREATE YOUR LEGACY.

   END OF FILE 36 / 37

========================================================= */
