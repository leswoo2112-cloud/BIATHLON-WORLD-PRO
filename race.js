
/* =========================================================
   BIATHLON WORLD PRO
   FILE 16 / 37 - race/race.js

   ADVANCED 3D RACE ENGINE

   RACE ASSEMBLY
   STARTING CEREMONY
   INDIVIDUAL START
   MASS START
   PURSUIT
   TEAM RELAY
   REALTIME RANKING
   TIME GAPS
   OVERTAKING
   CHECKPOINTS
   NON-WEAPON COLOR RHYTHM CHALLENGE
   GAME TIME PENALTIES
   RACE RESULTS
   REPLAY SYSTEM
   BROADCAST EVENTS
   SPONSOR BONUS CONNECTION

   VERSION: 0.5.0
========================================================= */

import * as THREE from 'three';
import { createAIPlayer } from '../world/player.js';

/* =========================================================
   01. CONFIGURATION
========================================================= */

export const RACE_CONFIG = Object.freeze({
  version: '0.5.0',

  fixedStep: 1 / 60,
  maxDelta: 0.1,

  assemblyDuration: 4,
  countdownDuration: 5,

  maxCompetitors: 48,
  defaultCompetitors: 12,

  individualInterval: 15,
  maxPursuitGap: 120,

  checkpointInterval: 100,

  maxRaceTime: 7200,

  hudInterval: 0.12,
  broadcastInterval: 1,

  replayInterval: 0.15,
  maxReplayFrames: 5000,

  rhythmDuration: 8,
  rhythmSequenceLength: 3,
  rhythmPenalty: 3,

  laneChangeSpeed: 2.2,
  laneClearance: 0.85,

  defaultSpeed: 7.5
});


/* =========================================================
   02. GAME RACE FORMATS

   Fictional game formats.
   Not official competition regulations.
========================================================= */

export const RACE_FORMATS = Object.freeze({

  sprint: {
    name: '스프린트',
    startType: 'individual',
    laps: 2,
    legs: 1,
    interval: 15
  },

  individual: {
    name: '개인 경기',
    startType: 'individual',
    laps: 3,
    legs: 1,
    interval: 20
  },

  pursuit: {
    name: '추적 경기',
    startType: 'pursuit',
    laps: 3,
    legs: 1
  },

  massStart: {
    name: '동시 출발',
    startType: 'mass',
    laps: 3,
    legs: 1
  },

  relay: {
    name: '팀 계주',
    startType: 'mass',
    laps: 2,
    legs: 4
  },

  mixedRelay: {
    name: '혼성 계주',
    startType: 'mass',
    laps: 2,
    legs: 4
  },

  singleMixedRelay: {
    name: '2인 팀 계주',
    startType: 'mass',
    laps: 2,
    legs: 2
  },

  training: {
    name: '자유 훈련',
    startType: 'mass',
    laps: 2,
    legs: 1
  }

});


export const RACE_PHASES = Object.freeze({
  IDLE: 'idle',
  ASSEMBLY: 'assembly',
  COUNTDOWN: 'countdown',
  RACING: 'racing',
  FINISHED: 'finished',
  REPLAY: 'replay',
  CANCELLED: 'cancelled'
});


/* =========================================================
   03. GAME MOVEMENT PARAMETERS
========================================================= */

const TECHNIQUES = Object.freeze({

  'v1-left': {
    speed: 8.1,
    acceleration: 2.8,
    energy: 0.8
  },

  'v1-right': {
    speed: 8.1,
    acceleration: 2.8,
    energy: 0.8
  },

  v2: {
    speed: 10.4,
    acceleration: 3.2,
    energy: 1.1
  },

  'v2-alt': {
    speed: 9.5,
    acceleration: 2.9,
    energy: 0.9
  },

  free: {
    speed: 8.8,
    acceleration: 2.4,
    energy: 0.7
  },

  dp: {
    speed: 8.3,
    acceleration: 2.1,
    energy: 0.65
  },

  tuck: {
    speed: 11.5,
    acceleration: 0.5,
    energy: 0.15
  },

  glide: {
    speed: 0,
    acceleration: 0,
    energy: 0
  }
});


/* =========================================================
   04. FICTIONAL AI ROSTER
========================================================= */

const DEFAULT_ROSTER = [
  ['NOR', 'Emil Berg', 88],
  ['FRA', 'Lucas Morel', 86],
  ['SWE', 'Oscar Lind', 84],
  ['GER', 'Lukas Winter', 82],
  ['ITA', 'Marco Riva', 80],
  ['FIN', 'Elias Laine', 78],
  ['AUT', 'Leon Gruber', 77],
  ['SUI', 'Noah Frei', 76],
  ['CZE', 'Adam Novak', 75],
  ['JPN', 'Haruto Mori', 74],
  ['USA', 'Ryan Miller', 73],
  ['CAN', 'Owen Brooks', 72],
  ['KOR', '김하준', 71],
  ['POL', 'Alex Kowal', 70],
  ['EST', 'Martin Vale', 69],
  ['SLO', 'Luka Zima', 68]
];


/* =========================================================
   05. UTILITIES
========================================================= */

const clamp = (value, min, max) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? Math.max(min, Math.min(max, number))
    : min;
};

const integer = (value, min, max) =>
  Math.round(clamp(value, min, max));

const safeText = (value, max = 100) =>
  String(value ?? '').trim().slice(0, max);

const copy = value =>
  JSON.parse(JSON.stringify(value));

const lerp = (a, b, t) =>
  a + (b - a) * t;

const damp = (a, b, strength, dt) =>
  lerp(a, b, 1 - Math.exp(-strength * dt));

const plain = position => ({
  x: position.x,
  y: position.y,
  z: position.z
});

function seededRandom(seed) {
  let state = seed >>> 0;

  return () => {
    state = (
      Math.imul(state, 1664525) + 1013904223
    ) >>> 0;

    return state / 4294967296;
  };
}

function validPosition(p) {
  return Boolean(
    p &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    Number.isFinite(p.z)
  );
}

export function formatRaceTime(seconds) {

  if (!Number.isFinite(seconds)) return '--:--.--';

  const centiseconds = Math.floor(
    Math.max(0, seconds) * 100
  );

  const minutes = Math.floor(
    centiseconds / 6000
  );

  const sec = Math.floor(
    centiseconds / 100
  ) % 60;

  const fraction = centiseconds % 100;

  return (
    `${String(minutes).padStart(2, '0')}:` +
    `${String(sec).padStart(2, '0')}.` +
    `${String(fraction).padStart(2, '0')}`
  );
}

function safeCall(callback, ...args) {

  if (typeof callback !== 'function') return undefined;

  try {
    return callback(...args);
  } catch (error) {
    console.warn('[BWP RACE]', error);
    return undefined;
  }
}

function normalizeFormat(format) {

  const aliases = {
    'mass-start': 'massStart',
    'mixed-relay': 'mixedRelay',
    'single-mixed-relay': 'singleMixedRelay'
  };

  const id = aliases[format] || format;

  return Object.hasOwn(RACE_FORMATS, id)
    ? id
    : 'sprint';
}


/* =========================================================
   06. COMPETITOR DATA
========================================================= */

export class RaceCompetitor {

  constructor(engine, options = {}) {

    this.engine = engine;

    this.id = String(options.id);
    this.name = safeText(options.name || 'Athlete', 80);
    this.country = safeText(options.country || 'KOR', 3);

    this.player = Boolean(options.player);

    this.bib = integer(options.bib ?? 1, 1, 999);

    this.rating = clamp(
      options.rating ?? 75, 0, 100
    );

    this.members = Array.isArray(options.members)
      ? copy(options.members)
      : [];

    this.actor = options.actor;
    this.ownedActor = Boolean(options.ownedActor);

    this.status = 'waiting';

    this.startDelay = 0;
    this.startTime = null;

    this.finishAt = null;
    this.finishTime = null;

    this.distance = 0;
    this.speed = 0;

    this.lane = 0;
    this.targetLane = 0;

    this.heading = 0;
    this.slope = 0;

    this.energy = 100;

    this.technique = 'glide';

    this.leg = 1;
    this.lap = 1;

    this.penaltySeconds = 0;

    this.checkpoints = [];
    this.lapTimes = [];
    this.legTimes = [];

    this.rhythmResults = [];

    this.rhythmCompleted = false;
    this.rhythmActive = false;
    this.rhythmEndsAt = 0;

    this.nextCheckpoint = engine.checkpointDistance;

    this.lastLapTime = 0;
    this.lastLegTime = 0;

    this.rank = this.bib;
    this.previousRank = this.bib;
    this.gap = null;

    this.passes = 0;
    this.maxSpeed = 0;

    this.seedOffset = engine.random() * 1000;

    this.lastLaneDecision = 0;

    this.ghost = false;

    this.profile = {
      ...(options.profile || {}),
      id: this.id,
      name: this.name,
      country: this.country,
      bib: this.bib
    };
  }

  getTotalDistance() {
    return this.engine.totalDistance;
  }

  getProgress() {
    return clamp(
      this.distance / this.getTotalDistance(),
      0, 1
    );
  }

  getElapsed() {

    if (this.startTime === null) return 0;

    if (this.finishTime !== null) {
      return this.finishTime;
    }

    return Math.max(
      0,
      this.engine.elapsed - this.startTime
    );
  }

  getAdjustedTime() {
    return this.getElapsed() + this.penaltySeconds;
  }

  getRaceState() {

    const finished = this.status === 'finished';

    return {
      id: this.id,
      name: this.name,
      country: this.country,

      player: this.player,
      bib: this.bib,

      rank: this.rank,
      gap: this.gap,

      distance: this.distance,
      progress: this.getProgress(),

      speed: this.speed,
      stamina: this.energy,

      technique: this.technique,
      lane: this.lane,

      lap: this.lap,
      leg: this.leg,

      penaltySeconds: this.penaltySeconds,

      elapsed: this.getElapsed(),

      finishTime: finished
        ? this.finishTime
        : null,

      adjustedTime: finished
        ? this.getAdjustedTime()
        : null,

      status: this.status
    };
  }

  getResult() {

    return {
      ...this.getRaceState(),

      maxSpeed: this.maxSpeed,
      maxSpeedKmh: this.maxSpeed * 3.6,

      averageSpeed: this.finishTime > 0
        ? this.distance / this.finishTime
        : null,

      startDelay: this.startDelay,

      checkpoints: copy(this.checkpoints),
      lapTimes: copy(this.lapTimes),
      legTimes: copy(this.legTimes),

      rhythmResults: copy(this.rhythmResults),

      passes: this.passes,
      members: copy(this.members)
    };
  }

  dispose() {

    if (this.ownedActor) {
      this.actor?.dispose?.();
    }

    this.actor = null;
  }
}


/* =========================================================
   07. NON-WEAPON COLOR RHYTHM CHALLENGE

   Abstract color-memory game.
   No targeting or weapon-related behavior.
========================================================= */

export class RaceRhythmChallenge {

  constructor(engine) {

    this.engine = engine;

    this.active = false;

    this.competitor = null;

    this.sequence = [];
    this.inputs = [];

    this.elapsed = 0;
    this.previewRemaining = 0;

    this.element = null;
    this.display = null;
    this.status = null;
    this.buttons = [];
  }

  createUI() {

    if (
      this.element ||
      typeof document === 'undefined'
    ) return;

    const root = document.createElement('section');

    root.id = 'bwp-color-challenge';

    Object.assign(root.style, {
      position: 'absolute',
      left: '50%',
      bottom: '30px',
      transform: 'translateX(-50%)',
      width: 'min(90%, 440px)',
      boxSizing: 'border-box',
      padding: '16px',
      background: 'rgba(15, 30, 49, .96)',
      border: '1px solid #8bb8dd',
      borderRadius: '14px',
      color: '#ffffff',
      zIndex: '90',
      textAlign: 'center'
    });

    root.hidden = true;

    const title = document.createElement('h3');

    title.textContent = 'COLOR MEMORY CHALLENGE';

    const display = document.createElement('p');

    display.style.fontSize = '22px';
    display.style.fontWeight = 'bold';

    const status = document.createElement('p');

    status.setAttribute('aria-live', 'polite');

    const grid = document.createElement('div');

    Object.assign(grid.style, {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '8px'
    });

    const colors = [
      ['blue', '파랑', '#397fca'],
      ['green', '초록', '#398963'],
      ['yellow', '노랑', '#987820'],
      ['purple', '보라', '#8056a8']
    ];

    for (const [id, label, color] of colors) {

      const button = document.createElement('button');

      button.type = 'button';
      button.textContent = label;

      Object.assign(button.style, {
        background: color,
        color: '#fff',
        border: '1px solid #c6d8e9',
        borderRadius: '8px',
        padding: '12px 5px',
        cursor: 'pointer'
      });

      button.addEventListener('click', event => {
        event.stopPropagation();
        this.submit(id);
      });

      grid.append(button);
      this.buttons.push(button);
    }

    root.append(title, display, status, grid);

    const parent =
      this.engine.api?.dom?.viewport ||
      document.getElementById('viewport') ||
      document.body;

    parent.append(root);

    this.element = root;
    this.display = display;
    this.status = status;
  }

  start(competitor) {

    if (this.active) return false;

    this.competitor = competitor;

    this.active = true;
    this.elapsed = 0;
    this.previewRemaining = 2;

    this.sequence = [];
    this.inputs = [];

    const colors = [
      'blue', 'green', 'yellow', 'purple'
    ];

    for (
      let i = 0;
      i < RACE_CONFIG.rhythmSequenceLength;
      i++
    ) {

      const color = colors[
        Math.floor(
          this.engine.random() * colors.length
        )
      ];

      this.sequence.push(color);
    }

    competitor.rhythmActive = true;
    competitor.speed = 0;

    this.createUI();

    if (this.element) {
      this.element.hidden = false;
    }

    this.engine.inputController?.reset?.();

    this.render();

    this.engine.emit('rhythm-start', {
      competitorId: competitor.id
    });

    return true;
  }

  submit(color) {

    if (
      !this.active ||
      this.previewRemaining > 0 ||
      !['blue', 'green', 'yellow', 'purple'].includes(color)
    ) return false;

    this.inputs.push(color);

    if (
      this.inputs.length >= this.sequence.length
    ) {
      this.finish();
    } else {
      this.render();
    }

    return true;
  }

  update(dt) {

    if (!this.active) return;

    if (this.previewRemaining > 0) {

      this.previewRemaining = Math.max(
        0,
        this.previewRemaining - dt
      );

      this.render();
      return;
    }

    this.elapsed += dt;

    if (this.elapsed >= RACE_CONFIG.rhythmDuration) {

      this.finish();

    } else {

      this.render();
    }
  }

  render() {

    if (!this.element) return;

    const labels = {
      blue: '파랑',
      green: '초록',
      yellow: '노랑',
      purple: '보라'
    };

    const preview = this.previewRemaining > 0;

    this.display.textContent = preview
      ? this.sequence.map(id => labels[id]).join(' · ')
      : this.inputs.length
        ? this.inputs.map(id => labels[id]).join(' · ')
        : '색상 순서를 입력하세요';

    this.status.textContent = preview
      ? '색상 순서를 기억하세요'
      : (
          `${this.inputs.length}/${this.sequence.length} · ` +
          `${Math.ceil(
            Math.max(
              0,
              RACE_CONFIG.rhythmDuration - this.elapsed
            )
          )}초`
        );

    for (const button of this.buttons) {
      button.disabled = preview;
    }
  }

  finish() {

    if (!this.active || !this.competitor) return;

    let correct = 0;

    for (let i = 0; i < this.sequence.length; i++) {

      if (this.inputs[i] === this.sequence[i]) {
        correct++;
      }
    }

    const result = {
      correct,
      total: this.sequence.length,
      penalty:
        (this.sequence.length - correct) *
        RACE_CONFIG.rhythmPenalty
    };

    const competitor = this.competitor;

    this.reset();

    this.engine.completeRhythm(
      competitor, result
    );
  }

  reset() {

    if (this.competitor) {
      this.competitor.rhythmActive = false;
    }

    this.active = false;
    this.competitor = null;

    if (this.element) {
      this.element.hidden = true;
    }

    this.engine.inputController?.reset?.();
  }

  dispose() {

    this.reset();

    this.element?.remove();

    this.element = null;
    this.buttons = [];
  }
}


/* =========================================================
   08. RACE REPLAY ENGINE
========================================================= */

export class RaceReplay {

  constructor(engine) {

    this.engine = engine;

    this.frames = [];

    this.recording = false;
    this.playing = false;
    this.paused = false;

    this.cursor = 0;
    this.speed = 1;

    this.timer = 0;

    this.useRecordedCamera = true;

    this.previousCameraState = null;
    this.previousCameraMode = null;
  }

  clear() {

    this.frames = [];

    this.recording = false;
    this.playing = false;
    this.paused = false;

    this.cursor = 0;
    this.timer = 0;
  }

  startRecording() {

    this.clear();

    this.recording = true;

    this.capture(0, true);
  }

  capture(dt, force = false) {

    if (!this.recording && !force) return;

    this.timer += dt;

    if (
      !force &&
      this.timer < RACE_CONFIG.replayInterval
    ) return;

    this.timer = 0;

    const camera =
      this.engine.cameraController?.camera;

    const frame = {

      time: this.engine.elapsed,

      athletes: this.engine.competitors.map(row => ({
        id: row.id,

        distance: row.distance,
        lane: row.lane,

        speed: row.speed,

        technique: row.technique,

        energy: row.energy,

        status: row.status,
        leg: row.leg
      })),

      camera: camera
        ? {
            position: plain(camera.position),

            quaternion: {
              x: camera.quaternion.x,
              y: camera.quaternion.y,
              z: camera.quaternion.z,
              w: camera.quaternion.w
            },

            fov: camera.fov
          }
        : null
    };

    const last = this.frames.at(-1);

    if (last && last.time === frame.time) {
      this.frames[this.frames.length - 1] = frame;
    } else {
      this.frames.push(frame);
    }

    if (
      this.frames.length > RACE_CONFIG.maxReplayFrames
    ) {

      this.frames.splice(
        0,
        this.frames.length - RACE_CONFIG.maxReplayFrames
      );
    }
  }

  stopRecording() {

    if (this.recording) {
      this.capture(0, true);
    }

    this.recording = false;
  }

  getStartTime() {
    return this.frames[0]?.time || 0;
  }

  getDuration() {

    return Math.max(
      0,
      (this.frames.at(-1)?.time || 0) -
      this.getStartTime()
    );
  }

  play(options = {}) {

    if (this.frames.length < 2) return false;

    this.recording = false;
    this.playing = true;
    this.paused = false;

    this.speed = clamp(options.speed ?? 1, 0.25, 3);

    this.useRecordedCamera =
      options.recordedCamera !== false;

    this.previousCameraState =
      this.engine.cameraController?.getState?.() || null;

    this.cursor = this.getStartTime() +
      clamp(
        options.startTime ?? 0,
        0,
        this.getDuration()
      );

    this.apply(this.cursor, 0);

    return true;
  }

  setSpeed(speed) {
    this.speed = clamp(speed, 0.25, 3);
  }

  seek(seconds) {

    this.cursor = this.getStartTime() +
      clamp(seconds, 0, this.getDuration());

    this.apply(this.cursor, 0);
  }

  sample(time) {

    if (!this.frames.length) return null;

    let low = 0;
    let high = this.frames.length - 1;

    while (low + 1 < high) {

      const mid = Math.floor((low + high) / 2);

      if (this.frames[mid].time <= time) {
        low = mid;
      } else {
        high = mid;
      }
    }

    const a = this.frames[low];
    const b = this.frames[high];

    const t = clamp(
      (time - a.time) /
      Math.max(0.0001, b.time - a.time),
      0, 1
    );

    return { a, b, t };
  }

  apply(time, dt) {

    const sample = this.sample(time);

    if (!sample) return;

    const { a, b, t } = sample;

    const next = new Map(
      b.athletes.map(row => [row.id, row])
    );

    for (const old of a.athletes) {

      const competitor =
        this.engine.getCompetitor(old.id);

      if (!competitor?.actor) continue;

      const newer = next.get(old.id) || old;

      const state = t < 0.5 ? old : newer;

      const distance = lerp(
        old.distance, newer.distance, t
      );

      const lane = lerp(old.lane, newer.lane, t);

      const sampleDistance =
        state.status === 'waiting'
          ? this.engine.getStagingDistance(competitor)
          : distance;

      competitor.actor.setVisible?.(true);

      competitor.actor.updateRace({
        distance: sampleDistance,
        lane,
        speed: lerp(old.speed, newer.speed, t),
        stamina: lerp(old.energy, newer.energy, t),
        technique: state.technique
      }, dt);
    }

    const camera =
      this.engine.cameraController?.camera;

    if (
      camera &&
      this.useRecordedCamera &&
      a.camera &&
      b.camera
    ) {

      const start = new THREE.Vector3(
        a.camera.position.x,
        a.camera.position.y,
        a.camera.position.z
      );

      const end = new THREE.Vector3(
        b.camera.position.x,
        b.camera.position.y,
        b.camera.position.z
      );

      camera.position.copy(start.lerp(end, t));

      const qa = new THREE.Quaternion(
        a.camera.quaternion.x,
        a.camera.quaternion.y,
        a.camera.quaternion.z,
        a.camera.quaternion.w
      );

      const qb = new THREE.Quaternion(
        b.camera.quaternion.x,
        b.camera.quaternion.y,
        b.camera.quaternion.z,
        b.camera.quaternion.w
      );

      camera.quaternion.copy(qa.slerp(qb, t));

      camera.fov = lerp(
        a.camera.fov,
        b.camera.fov,
        t
      );

      camera.updateProjectionMatrix();

    } else {

      this.engine.cameraController?.update?.(
        dt,
        {}
      );
    }
  }

  update(dt) {

    if (!this.playing || this.paused) return;

    this.cursor += dt * this.speed;

    const end = this.frames.at(-1)?.time || 0;

    if (this.cursor >= end) {

      this.cursor = end;
      this.paused = true;
    }

    this.apply(this.cursor, dt);
  }

  stop() {

    this.playing = false;
    this.paused = false;

    if (this.previousCameraState) {

      this.engine.cameraController?.restoreState?.(
        this.previousCameraState
      );
    }

    this.previousCameraState = null;
  }

  export() {

    return copy({
      format: 'BWP_RACE_REPLAY',
      version: 1,
      raceId: this.engine.id,
      duration: this.getDuration(),
      startTime: this.getStartTime(),
      frames: this.frames
    });
  }

  getState() {

    return {
      available: this.frames.length >= 2,
      recording: this.recording,
      playing: this.playing,
      paused: this.paused,
      speed: this.speed,

      cursor:
        Math.max(0, this.cursor - this.getStartTime()),

      duration: this.getDuration(),
      frameCount: this.frames.length
    };
  }
}


/* =========================================================
   09. MAIN RACE CONTROLLER
========================================================= */

export class BWPRace {

  constructor(options = {}) {

    this.api = options.api || null;

    this.world = options.world;

    this.player = options.player;

    if (!this.world?.sampleCourse || !this.player) {

      throw new Error(
        'race.js에는 world와 player가 필요합니다.'
      );
    }

    this.scene =
      options.scene || this.world.scene;

    this.cameraController =
      options.cameraController || null;

    this.inputController =
      options.inputController || null;

    this.npcManager =
      options.npcManager || null;

    this.life =
      options.life || null;

    this.audio =
      options.audio || null;

    this.broadcast =
      options.broadcast || null;

    this.timing =
      options.timing || null;

    this.skiing =
      options.skiing || null;

    this.raceAI =
      options.raceAI || null;

    this.onResult =
      options.onResult || null;

    this.onEvent =
      options.onEvent || null;

    this.settings = {
      ...(this.api?.getSettings?.() || {}),
      ...(options.settings || {})
    };

    this.seed = options.seed ?? 2027;

    this.random = seededRandom(this.seed);

    this.phase = RACE_PHASES.IDLE;

    this.id = null;

    this.formatId = 'sprint';

    this.format = RACE_FORMATS.sprint;

    this.competitors = [];
    this.playerCompetitor = null;

    this.elapsed = 0;

    this.phaseElapsed = 0;
    this.countdown = 0;

    this.paused = false;
    this.disposed = false;

    this.accumulator = 0;
    this.hudTimer = 0;
    this.broadcastTimer = 0;

    this.courseLength = 0;
    this.trackWidth = 10;

    this.laps = 2;
    this.legs = 1;

    this.legDistance = 0;
    this.totalDistance = 0;

    this.checkpointDistance =
      RACE_CONFIG.checkpointInterval;

    this.rhythmDistance = 0;

    this.rhythmEnabled = true;

    this.results = null;
    this.finalized = false;

    this.rewardGranted = false;

    this.raceNumber = 0;

    this.originalPlayerState = null;

    this.maxRaceTime = RACE_CONFIG.maxRaceTime;

    this.rhythm = new RaceRhythmChallenge(this);

    this.replay = new RaceReplay(this);

    this.aborter = new AbortController();

    this.bindEvents();
  }


  /* =======================================================
     10. EVENT CONNECTION
  ======================================================= */

  bindEvents() {

    if (typeof document === 'undefined') return;

    const signal = this.aborter.signal;

    document.addEventListener(
      'bwp:settingschange',
      event => this.applySettings(event.detail || {}),
      { signal }
    );

    document.addEventListener(
      'visibilitychange',
      () => {

        if (document.hidden) {
          this.inputController?.reset?.();
        }
      },
      { signal }
    );
  }

  emit(type, detail = {}) {

    const event = {
      raceId: this.id,
      type,
      elapsed: this.elapsed,
      ...detail
    };

    if (typeof document !== 'undefined') {

      document.dispatchEvent(
        new CustomEvent(
          `bwp:race:${type}`,
          { detail: event }
        )
      );
    }

    safeCall(this.onEvent, event);

    safeCall(
      this.broadcast?.onRaceEvent?.bind(this.broadcast),
      event
    );

    return event;
  }

  setPhase(phase) {

    if (this.phase === phase) return;

    const previous = this.phase;

    this.phase = phase;
    this.phaseElapsed = 0;

    this.api?.setPhase?.(phase);

    this.emit('phase-change', {
      previous,
      phase
    });
  }


  /* =======================================================
     11. COURSE CONFIGURATION
  ======================================================= */

  configureCourse(options = {}) {

    const info =
      this.world.getCourseInfo?.() || {};

    const course = this.world.course || {};

    const length = Number(
      course.length ?? info.length
    );

    if (!Number.isFinite(length) || length <= 10) {

      throw new Error(
        '유효한 경기 코스 길이를 가져오지 못했습니다.'
      );
    }

    this.courseLength = length;

    this.trackWidth = clamp(
      course.width ?? info.width ?? 10,
      2, 30
    );

    this.laps = integer(
      options.laps ?? this.format.laps,
      1, 20
    );

    this.legs = this.format.legs;

    this.legDistance =
      this.courseLength * this.laps;

    this.totalDistance =
      this.legDistance * this.legs;

    this.checkpointDistance = clamp(
      options.checkpointInterval ??
      RACE_CONFIG.checkpointInterval,
      10, this.courseLength
    );

    this.rhythmEnabled =
      options.rhythmEnabled !== false &&
      this.formatId !== 'training';

    /*
       One optional abstract game activity
       during the entire race.
    */

    this.rhythmDistance =
      this.totalDistance * 0.45;

    this.maxRaceTime = clamp(
      options.maxRaceTime ?? RACE_CONFIG.maxRaceTime,
      60, 86400
    );

    this.courseId =
      course.id || info.id || 'bwp-course';

    this.courseName =
      course.name || info.name || 'BWP SNOW ARENA';
  }


  /* =======================================================
     12. RACE ROSTER
  ======================================================= */

  createRoster(options = {}) {

    const profile = this.player.profile || {};

    const playerId =
      String(profile.id || 'player');

    const playerName = safeText(
      options.playerName ||
      profile.name ||
      'PLAYER'
    );

    const playerCountry = safeText(
      profile.country || 'KOR',
      3
    );

    const playerEntry = {

      id: playerId,
      name: playerName,
      country: playerCountry,

      player: true,

      bib: 1,

      rating: clamp(
        options.playerRating ?? 75, 0, 100
      ),

      profile,

      members: options.playerMembers || [],

      actor: this.player,
      ownedActor: false
    };

    const desiredCount = this.formatId === 'training'
      ? 1
      : integer(
          options.competitorCount ??
          RACE_CONFIG.defaultCompetitors,
          1,
          RACE_CONFIG.maxCompetitors
        );

    let supplied = Array.isArray(options.roster)
      ? options.roster.filter(row => row && !row.player)
      : null;

    if (!supplied) {

      supplied = Array.from(
        { length: Math.max(0, desiredCount - 1) },
        (_, index) => {

          const [country, name, rating] =
            DEFAULT_ROSTER[index % DEFAULT_ROSTER.length];

          return {

            id: `race-ai-${index + 1}`,

            name:
              index < DEFAULT_ROSTER.length
                ? name
                : `${name} ${index + 1}`,

            country,
            rating,

            bib: index + 2,

            gender: index % 3 === 2
              ? 'female' : 'male'
          };
        }
      );
    }

    if (this.formatId === 'training') supplied = [];

    const maximumAI =
      RACE_CONFIG.maxCompetitors - 1;

    const usedIds = new Set([playerId]);

    const entries = [playerEntry];

    for (const row of supplied.slice(0, maximumAI)) {

      let id = String(
        row.id || `race-ai-${entries.length}`
      );

      while (usedIds.has(id)) {
        id += '-ai';
      }

      usedIds.add(id);

      entries.push({
        ...row,
        id,
        player: false,
        bib: entries.length + 1
      });
    }

    const usedBibs = new Set();

    for (let index = 0; index < entries.length; index++) {

      const entry = entries[index];

      let bib = integer(
        entry.bib ?? index + 1,
        1, 999
      );

      while (usedBibs.has(bib)) {
        bib++;
      }

      usedBibs.add(bib);

      const actor = entry.player
        ? this.player
        : createAIPlayer({

            api: this.api,
            world: this.world,
            scene: this.scene,

            settings: this.settings,

            mode: 'race',

            loadAssets: false,

            profile: {
              ...(entry.profile || {}),
              id: entry.id,
              name: entry.name || `Athlete ${bib}`,
              country: entry.country || 'KOR',
              gender: entry.gender || 'male',
              bib
            },

            equipment: entry.equipment || {}
          });

      const competitor = new RaceCompetitor(
        this,
        {
          ...entry,
          bib,
          actor,
          ownedActor: !entry.player
        }
      );

      this.competitors.push(competitor);

      if (entry.player) {

        this.playerCompetitor = competitor;
      }
    }

    this.configureRelayMembers();
  }


  /* =======================================================
     13. RELAY TEAM DATA

     One active 3D actor per team.
     Player controls each successive team leg.
========================================================= */

  configureRelayMembers() {

    if (this.legs <= 1) return;

    for (const competitor of this.competitors) {

      const provided = competitor.members;

      competitor.members = Array.from(
        { length: this.legs },
        (_, index) => {

          const member = provided[index] || {};

          return {

            id: String(
              member.id ||
              `${competitor.id}-leg-${index + 1}`
            ),

            name: safeText(
              member.name ||
              (
                index === 0
                  ? competitor.name
                  : `${competitor.country} 선수 ${index + 1}`
              )
            ),

            country:
              member.country || competitor.country,

            rating: clamp(
              member.rating ?? competitor.rating,
              0, 100
            )
          };
        }
      );
    }
  }


  /* =======================================================
     14. START ORDER
  ======================================================= */

  configureStartingOrder(options = {}) {

    const type = this.format.startType;

    const interval = clamp(
      options.startInterval ??
      this.format.interval ??
      RACE_CONFIG.individualInterval,
      0, 120
    );

    const pursuitGaps = options.pursuitGaps || {};

    let order = [...this.competitors];

    if (Array.isArray(options.startOrder)) {

      const ranks = new Map(
        options.startOrder.map(
          (id, index) => [String(id), index]
        )
      );

      order.sort((a, b) =>

        (ranks.get(a.id) ?? 999) -
        (ranks.get(b.id) ?? 999)
      );
    }

    const rawGaps = order.map((row, index) => {

      if (type !== 'pursuit') return 0;

      const gap = pursuitGaps instanceof Map
        ? pursuitGaps.get(row.id)
        : pursuitGaps[row.id];

      return clamp(
        gap ?? index * 3,
        0, RACE_CONFIG.maxPursuitGap
      );
    });

    const earliest = Math.min(...rawGaps);

    const lanes = Math.max(
      1,
      Math.floor((this.trackWidth - 0.7) / 1.25)
    );

    order.forEach((row, index) => {

      row.startDelay = type === 'individual'

        ? index * interval

        : type === 'pursuit'

          ? rawGaps[index] - earliest

          : 0;

      row.startIndex = index;

      const laneIndex = index % lanes;

      row.lane = clamp(
        (laneIndex - (lanes - 1) / 2) * 1.25,
        -this.trackWidth / 2 + 0.5,
        this.trackWidth / 2 - 0.5
      );

      row.targetLane = row.lane;

      row.rank = index + 1;
    });
  }

  getStagingDistance(competitor) {

    const lanes = Math.max(
      1,
      Math.floor((this.trackWidth - 0.7) / 1.25)
    );

    const row = Math.floor(
      competitor.startIndex / lanes
    );

    return -1.5 - row * 2.5;
  }


  /* =======================================================
     15. PREPARE 3D RACE
  ======================================================= */

  prepare(options = {}) {

    if (this.disposed) return false;

    if (this.life?.interior) {

      this.life.exitFacility?.();
    }

    this.life?.ui?.close?.();

    this.life?.endEquipmentTrial?.();

    this.npcManager?.endConversation?.();

    this.clearRace();

    this.originalPlayerState = {

      position: validPosition(this.player.position)
        ? plain(this.player.position)
        : null,

      mode: this.player.mode,

      heading: this.player.heading || 0
    };

    this.random = seededRandom(
      options.seed ?? this.seed
    );

    this.formatId = normalizeFormat(
      options.format || 'sprint'
    );

    this.format = RACE_FORMATS[this.formatId];

    this.id = String(
      options.id ||
      `bwp-race-${Date.now()}-${++this.raceNumber}`
    );

    this.eventName = safeText(
      options.eventName || this.format.name,
      120
    );

    this.season = safeText(
      options.season || '2026-2027',
      30
    );

    this.rewardEnabled =
      options.rewardEnabled !== false &&
      this.formatId !== 'training';

    this.configureCourse(options);

    this.elapsed = 0;
    this.phaseElapsed = 0;

    this.accumulator = 0;
    this.hudTimer = 0;
    this.broadcastTimer = 0;

    this.results = null;
    this.finalized = false;
    this.rewardGranted = false;

    this.paused = false;

    this.assemblyDuration = clamp(
      options.assemblyDuration ??
      RACE_CONFIG.assemblyDuration,
      0, 30
    );

    this.countdownDuration = clamp(
      options.countdownDuration ??
      RACE_CONFIG.countdownDuration,
      0, 30
    );

    this.countdown = this.countdownDuration;

    try {

      this.player.setWorld?.(this.world);

      this.player.setMode?.(
        this.formatId === 'training'
          ? 'training'
          : 'race'
      );

      this.createRoster(options);

      this.configureStartingOrder(options);

      this.placeCompetitors();

      this.cameraController?.setWorld?.(this.world);

      this.cameraController?.setTarget?.(
        this.player,
        { snap: false }
      );

      this.cameraController?.setMode?.(
        'tv',
        { snap: true }
      );

      this.inputController?.reset?.();

      this.setPhase(RACE_PHASES.ASSEMBLY);

      this.api?.showScreen?.('world');

      this.updateHUD();

      this.emit('assembly', {
        eventName: this.eventName,

        format: this.formatId,

        competitors: this.competitors.length,

        totalDistance: this.totalDistance,

        startOrder: this.getStartList()
      });

      return true;

    } catch (error) {

      this.clearRace();

      this.restorePlayer();

      throw error;
    }
  }

  start(options = {}) {
    return this.prepare(options);
  }

  startRace(options = {}) {
    return this.prepare(options);
  }


  /* =======================================================
     16. ATHLETE ASSEMBLY
  ======================================================= */

  placeCompetitors() {

    for (const row of this.competitors) {

      row.actor.setMode?.(
        this.formatId === 'training'
          ? 'training'
          : 'race'
      );

      row.actor.setBib?.(row.bib);

      row.actor.setVisible?.(true);

      row.actor.updateRace({

        distance: this.getStagingDistance(row),

        lane: row.lane,

        speed: 0,

        stamina: 100,

        technique: 'glide'
      }, 0);
    }
  }

  beginCountdown() {

    this.setPhase(RACE_PHASES.COUNTDOWN);

    this.countdown = this.countdownDuration;

    this.cameraController?.setMode?.(
      'third',
      { snap: false }
    );

    this.emit('countdown-start', {
      seconds: this.countdown
    });
  }

  beginRace() {

    this.elapsed = 0;

    this.setPhase(RACE_PHASES.RACING);

    this.countdown = 0;

    for (const row of this.competitors) {

      if (row.startDelay <= 0) {

        this.releaseCompetitor(row);
      }
    }

    this.replay.startRecording();

    this.emit('race-start', {
      eventName: this.eventName,
      format: this.formatId
    });
  }

  releaseCompetitor(competitor) {

    if (competitor.status !== 'waiting') return;

    competitor.status = 'racing';

    competitor.startTime = competitor.startDelay;

    competitor.distance = 0;
    competitor.speed = 0;

    competitor.lastLapTime = competitor.startTime;
    competitor.lastLegTime = competitor.startTime;

    this.emit('athlete-start', {

      competitorId: competitor.id,

      name: competitor.name,

      bib: competitor.bib,

      player: competitor.player,

      startDelay: competitor.startDelay
    });
  }


  /* =======================================================
     17. PLAYER MOVEMENT CONTROLLER
  ======================================================= */

  getPlayerCommand(input = {}) {

    let technique = input.technique;

    if (!Object.hasOwn(TECHNIQUES, technique)) {

      technique = Number(input.forward) > 0.05
        ? 'free'
        : 'glide';
    }

    return {

      technique,

      steer: clamp(
        input.steer ?? 0, -1, 1
      ),

      sprint: Boolean(input.sprint),

      brake: Boolean(input.brake)
    };
  }


  /* =======================================================
     18. AI MOVEMENT CONTROLLER
========================================================= */

  getAICommand(competitor) {

    const external = safeCall(
      this.raceAI?.getCommand?.bind(this.raceAI),
      competitor.getRaceState(),
      this.getSnapshot()
    );

    if (
      external &&
      Object.hasOwn(TECHNIQUES, external.technique)
    ) {

      return {
        technique: external.technique,

        steer: clamp(external.steer ?? 0, -1, 1),

        sprint: Boolean(external.sprint),

        brake: Boolean(external.brake)
      };
    }

    /*
       Fictional game animation selection.
    */

    const phase =
      Math.floor(
        (this.elapsed + competitor.seedOffset) / 4
      ) % 5;

    const techniques = [
      'v2',
      'v2-alt',
      'free',
      'v1-left',
      'v1-right'
    ];

    let technique = techniques[phase];

    if (competitor.energy < 25) {
      technique = 'free';
    }

    return {
      technique,
      steer: 0,
      sprint: false,
      brake: false
    };
  }


  /* =======================================================
     19. AUTOMATIC OVERTAKING
  ======================================================= */

  updateAILane(competitor) {

    if (
      this.elapsed <
      competitor.lastLaneDecision + 0.65
    ) return;

    competitor.lastLaneDecision = this.elapsed;

    const ahead = this.competitors

      .filter(other =>
        other.id !== competitor.id &&
        other.status === 'racing' &&
        other.distance > competitor.distance &&
        other.distance - competitor.distance < 5 &&
        Math.abs(other.lane - competitor.lane) <
          RACE_CONFIG.laneClearance
      )

      .sort(
        (a, b) => a.distance - b.distance
      )[0];

    const maxLane = this.trackWidth / 2 - 0.5;

    if (ahead && ahead.speed < competitor.speed + 0.5) {

      const candidates = [

        clamp(
          competitor.lane - 1.3,
          -maxLane, maxLane
        ),

        clamp(
          competitor.lane + 1.3,
          -maxLane, maxLane
        )
      ];

      const free = candidates.find(lane =>

        Math.abs(lane - competitor.lane) > 0.3 &&

        !this.competitors.some(other =>
          other.id !== competitor.id &&
          other.status === 'racing' &&
          Math.abs(
            other.distance - competitor.distance
          ) < 4 &&
          Math.abs(other.lane - lane) < 1
        )
      );

      if (Number.isFinite(free)) {

        competitor.targetLane = free;
      }

    } else {

      competitor.targetLane *= 0.85;
    }
  }


  /* =======================================================
     20. GAME MOVEMENT PHYSICS
  ======================================================= */

  updateMovement(competitor, command, dt) {

    const technique =
      TECHNIQUES[command.technique] || TECHNIQUES.glide;

    const sample = this.world.sampleCourse(
      competitor.distance,
      competitor.lane
    );

    competitor.slope = Number(
      sample?.slopePercent
    ) || 0;

    const ratingFactor = competitor.player
      ? 1
      : 0.77 + competitor.rating / 350;

    const energyFactor =
      0.75 + competitor.energy * 0.0025;

    let targetSpeed =
      technique.speed *
      ratingFactor *
      energyFactor;

    if (command.sprint) {
      targetSpeed *= 1.12;
    }

    if (command.brake) {
      targetSpeed *= 0.15;
    }

    const external = safeCall(
      this.skiing?.calculateGameMovement?.bind(this.skiing),
      {
        ...competitor.getRaceState(),
        command,
        slope: competitor.slope
      },
      dt
    );

    if (
      external &&
      Number.isFinite(external.speed)
    ) {

      competitor.speed = clamp(
        external.speed, 0, 18
      );

      competitor.energy = clamp(
        external.energy ?? competitor.energy,
        0, 100
      );

    } else {

      if (command.technique === 'glide') {

        competitor.speed = Math.max(
          0,
          competitor.speed - dt * 0.6
        );

      } else {

        const difference =
          targetSpeed - competitor.speed;

        const acceleration =
          difference >= 0
            ? technique.acceleration
            : command.brake ? 6 : 2.5;

        competitor.speed += clamp(
          difference,
          -acceleration * dt,
          acceleration * dt
        );
      }

      const consumption =
        technique.energy *
        (command.sprint ? 1.8 : 1);

      competitor.energy = clamp(

        competitor.energy -
        consumption * dt * 0.12 +

        (
          command.technique === 'glide'
            ? dt * 0.18
            : 0
        ),

        0, 100
      );
    }

    competitor.speed = clamp(
      competitor.speed,
      0, 18
    );

    competitor.technique =
      command.technique;

    competitor.maxSpeed = Math.max(
      competitor.maxSpeed,
      competitor.speed
    );

    const maxLane = this.trackWidth / 2 - 0.5;

    if (competitor.player) {

      competitor.targetLane = clamp(

        competitor.targetLane +
        command.steer *
        RACE_CONFIG.laneChangeSpeed *
        dt,

        -maxLane, maxLane
      );

    } else {

      this.updateAILane(competitor);
    }

    competitor.lane = damp(
      competitor.lane,
      competitor.targetLane,
      5,
      dt
    );
  }


  /* =======================================================
     21. CHECKPOINT TIMING
  ======================================================= */

  crossingTime(oldDistance, newDistance, marker, dt) {

    const fraction = clamp(

      (marker - oldDistance) /
      Math.max(
        0.00001,
        newDistance - oldDistance
      ),

      0, 1
    );

    return this.elapsed - dt + dt * fraction;
  }

  updateCheckpoints(
    competitor,
    oldDistance,
    newDistance,
    dt
  ) {

    while (

      competitor.nextCheckpoint <= newDistance &&

      competitor.nextCheckpoint <= this.totalDistance

    ) {

      const marker = competitor.nextCheckpoint;

      const clock = this.crossingTime(
        oldDistance,
        newDistance,
        marker,
        dt
      );

      const entry = {

        index: competitor.checkpoints.length + 1,

        distance: marker,

        clock,

        elapsed: Math.max(
          0,
          clock - competitor.startTime
        ),

        penaltySeconds: competitor.penaltySeconds
      };

      competitor.checkpoints.push(entry);

      competitor.nextCheckpoint +=
        this.checkpointDistance;

      safeCall(
        this.timing?.recordCheckpoint?.bind(this.timing),

        competitor.id,
        copy(entry)
      );

      this.emit('checkpoint', {

        competitorId: competitor.id,

        player: competitor.player,

        checkpoint: copy(entry)
      });
    }
  }


  /* =======================================================
     22. LAP COUNTING
  ======================================================= */

  updateLaps(
    competitor,
    oldDistance,
    newDistance,
    dt
  ) {

    const oldLap = Math.floor(
      oldDistance / this.courseLength
    );

    const newLap = Math.floor(
      newDistance / this.courseLength
    );

    for (
      let lap = oldLap + 1;
      lap <= Math.min(newLap, this.laps * this.legs);
      lap++
    ) {

      const marker = lap * this.courseLength;

      const clock = this.crossingTime(
        oldDistance,
        newDistance,
        marker,
        dt
      );

      const entry = {

        totalLap: lap,

        leg: Math.min(
          this.legs,
          Math.floor((lap - 1) / this.laps) + 1
        ),

        lap: ((lap - 1) % this.laps) + 1,

        time: Math.max(
          0,
          clock - competitor.lastLapTime
        ),

        elapsed: Math.max(
          0,
          clock - competitor.startTime
        )
      };

      competitor.lastLapTime = clock;

      competitor.lapTimes.push(entry);

      this.emit('lap-completed', {

        competitorId: competitor.id,

        player: competitor.player,

        ...entry
      });
    }

    const completedLaps = Math.floor(
      newDistance / this.courseLength
    );

    competitor.lap = newDistance >= this.totalDistance
      ? this.laps
      : (completedLaps % this.laps) + 1;
  }


  /* =======================================================
     23. RELAY LEG TRANSITION
  ======================================================= */

  updateRelay(
    competitor,
    oldDistance,
    newDistance,
    dt
  ) {

    if (this.legs <= 1) return;

    const oldLeg = Math.floor(
      oldDistance / this.legDistance
    );

    const newLeg = Math.floor(
      newDistance / this.legDistance
    );

    for (

      let leg = oldLeg + 1;

      leg <= Math.min(newLeg, this.legs);

      leg++

    ) {

      const clock = this.crossingTime(
        oldDistance,
        newDistance,
        leg * this.legDistance,
        dt
      );

      const member =
        competitor.members[leg - 1];

      const entry = {

        leg,

        memberId: member?.id || competitor.id,

        name: member?.name || competitor.name,

        time: Math.max(
          0,
          clock - competitor.lastLegTime
        ),

        elapsed: Math.max(
          0,
          clock - competitor.startTime
        )
      };

      competitor.legTimes.push(entry);

      competitor.lastLegTime = clock;

      if (leg < this.legs) {

        competitor.leg = leg + 1;

        competitor.energy = 100;

        const next =
          competitor.members[leg];

        this.emit('relay-exchange', {

          competitorId: competitor.id,

          player: competitor.player,

          completedLeg: leg,

          nextLeg: leg + 1,

          outgoing: entry.name,

          incoming:
            next?.name || competitor.name,

          teamCountry: competitor.country
        });

      } else {

        competitor.leg = this.legs;
      }
    }
  }


  /* =======================================================
     24. OPTIONAL RHYTHM EVENT
  ======================================================= */

  startRhythm(competitor) {

    if (
      !this.rhythmEnabled ||
      competitor.rhythmCompleted ||
      competitor.rhythmActive
    ) return;

    competitor.speed = 0;

    if (competitor.player) {

      this.rhythm.start(competitor);

    } else {

      competitor.rhythmActive = true;

      competitor.rhythmEndsAt =
        this.elapsed +
        2.5 +
        this.random() * 4;
    }
  }

  updateAIRhythm(competitor) {

    if (
      !competitor.rhythmActive ||
      this.elapsed < competitor.rhythmEndsAt
    ) return;

    let correct = 0;

    const total = RACE_CONFIG.rhythmSequenceLength;

    for (let i = 0; i < total; i++) {

      if (this.random() < 0.78) {
        correct++;
      }
    }

    this.completeRhythm(
      competitor,
      {
        correct,
        total,
        penalty:
          (total - correct) *
          RACE_CONFIG.rhythmPenalty
      }
    );
  }

  completeRhythm(competitor, result) {

    competitor.rhythmActive = false;
    competitor.rhythmCompleted = true;

    competitor.penaltySeconds += result.penalty;

    competitor.rhythmResults.push({

      ...result,

      time: competitor.getElapsed()
    });

    this.emit('rhythm-completed', {

      competitorId: competitor.id,

      player: competitor.player,

      ...result,

      totalPenalty: competitor.penaltySeconds
    });
  }


  /* =======================================================
     25. GAME PENALTY MANAGEMENT
  ======================================================= */

  addPenalty(competitorId, seconds, reason = 'game-event') {

    if (this.phase !== RACE_PHASES.RACING) {
      return false;
    }

    const competitor =
      this.getCompetitor(competitorId);

    if (
      !competitor ||
      competitor.status === 'finished' ||
      competitor.status === 'dnf'
    ) return false;

    const penalty = clamp(seconds, 0, 300);

    competitor.penaltySeconds += penalty;

    this.emit('penalty', {

      competitorId,

      seconds: penalty,

      reason: safeText(reason, 80),

      total: competitor.penaltySeconds
    });

    return true;
  }


  /* =======================================================
     26. COMPETITOR SIMULATION
  ======================================================= */

  simulateCompetitor(competitor, dt, input) {

    let activeDelta = dt;

    if (competitor.status === 'waiting') {

      if (this.elapsed < competitor.startDelay) return;

      this.releaseCompetitor(competitor);

      activeDelta = Math.min(

        dt,

        Math.max(
          0,
          this.elapsed - competitor.startDelay
        )
      );
    }

    if (competitor.status !== 'racing') return;

    if (competitor.rhythmActive) {

      if (!competitor.player) {

        this.updateAIRhythm(competitor);
      }

      return;
    }

    if (activeDelta <= 0) return;

    const command = competitor.player

      ? this.getPlayerCommand(input)

      : this.getAICommand(competitor);

    this.updateMovement(
      competitor,
      command,
      activeDelta
    );

    const oldDistance = competitor.distance;

    let newDistance = Math.min(

      this.totalDistance,

      oldDistance + competitor.speed * activeDelta
    );

    const enterRhythm =

      this.rhythmEnabled &&
      !competitor.rhythmCompleted &&
      oldDistance < this.rhythmDistance &&
      newDistance >= this.rhythmDistance;

    let movementDelta = activeDelta;

    if (enterRhythm) {

      movementDelta *= clamp(

        (this.rhythmDistance - oldDistance) /

        Math.max(
          0.00001,
          newDistance - oldDistance
        ),

        0, 1
      );

      newDistance = this.rhythmDistance;
    }

    /*
       Distance updates are monotonic.
       Checkpoint clocks use the movement interval.
    */

    competitor.distance = newDistance;

    const timingDelta = movementDelta;

    /*
       Crossing-time correction when a movement step
       stops at an event or finish line.
    */

    const originalElapsed = this.elapsed;

    this.elapsed -= Math.max(
      0,
      activeDelta - timingDelta
    );

    try {

      this.updateCheckpoints(

        competitor,
        oldDistance,
        newDistance,
        timingDelta
      );

      this.updateLaps(

        competitor,
        oldDistance,
        newDistance,
        timingDelta
      );

      this.updateRelay(

        competitor,
        oldDistance,
        newDistance,
        timingDelta
      );

    } finally {

      this.elapsed = originalElapsed;
    }

    if (enterRhythm) {

      this.startRhythm(competitor);

      return;
    }

    if (newDistance >= this.totalDistance) {

      const remaining =
        this.totalDistance - oldDistance;

      const travelTime = competitor.speed > 0
        ? remaining / competitor.speed
        : activeDelta;

      const finishAt =
        this.elapsed - activeDelta +
        clamp(travelTime, 0, activeDelta);

      this.finishCompetitor(
        competitor, finishAt
      );
    }
  }


  /* =======================================================
     27. FINISH LINE
  ======================================================= */

  finishCompetitor(competitor, finishAt) {

    if (competitor.status === 'finished') return;

    competitor.status = 'finished';

    competitor.distance = this.totalDistance;

    competitor.finishAt = finishAt;

    competitor.finishTime = Math.max(
      0,
      finishAt - competitor.startTime
    );

    competitor.speed = 0;

    competitor.technique = 'glide';

    competitor.rhythmActive = false;

    this.emit('athlete-finished', {

      competitorId: competitor.id,

      name: competitor.name,

      country: competitor.country,

      player: competitor.player,

      finishTime: competitor.finishTime,

      penaltySeconds: competitor.penaltySeconds,

      adjustedTime: competitor.getAdjustedTime()
    });

    if (competitor.player) {

      this.inputController?.reset?.();

      this.cameraController?.setMode?.(
        'tv',
        { snap: false }
      );
    }
  }

  retireCompetitor(id, reason = 'retired') {

    const competitor = this.getCompetitor(id);

    if (
      !competitor ||
      !['waiting', 'racing'].includes(competitor.status)
    ) return false;

    if (competitor.player) {
      this.rhythm.reset();
    }

    competitor.status = 'dnf';

    competitor.speed = 0;

    competitor.rhythmActive = false;

    competitor.retireReason = safeText(reason, 80);

    this.emit('athlete-retired', {
      competitorId: id,
      reason
    });

    return true;
  }


  /* =======================================================
     28. LIVE RANKING
  ======================================================= */

  getOfficialTime(competitor) {

    if (competitor.status !== 'finished') {
      return Infinity;
    }

    /*
       Pursuit uses common-clock finishing order.
       Individual starts use each athlete's net time.
       Other game formats share a common start.
    */

    if (this.format.startType === 'pursuit') {

      return competitor.finishAt +
        competitor.penaltySeconds;
    }

    return competitor.finishTime +
      competitor.penaltySeconds;
  }

  getRankedCompetitors(final = false) {

    return [...this.competitors].sort((a, b) => {

      if (a.status === 'dnf' && b.status !== 'dnf') {
        return 1;
      }

      if (b.status === 'dnf' && a.status !== 'dnf') {
        return -1;
      }

      if (
        a.status === 'finished' &&
        b.status === 'finished'
      ) {

        return this.getOfficialTime(a) -
          this.getOfficialTime(b) ||
          a.bib - b.bib;
      }

      if (a.status === 'finished') return -1;
      if (b.status === 'finished') return 1;

      if (final) return b.distance - a.distance;

      if (
        a.status === 'waiting' &&
        b.status === 'waiting'
      ) {

        return a.startDelay - b.startDelay ||
          a.bib - b.bib;
      }

      return b.distance - a.distance ||
        a.startDelay - b.startDelay ||
        a.bib - b.bib;
    });
  }

  getSplitGap(competitor, leader) {

    if (competitor.id === leader.id) return 0;

    if (
      competitor.status === 'finished' &&
      leader.status === 'finished'
    ) {

      return this.getOfficialTime(competitor) -
        this.getOfficialTime(leader);
    }

    const commonIndex = Math.min(

      competitor.checkpoints.length,

      leader.checkpoints.length

    ) - 1;

    if (commonIndex < 0) return null;

    const a = competitor.checkpoints[commonIndex];
    const b = leader.checkpoints[commonIndex];

    const individual =
      this.format.startType === 'individual';

    return individual

      ? a.elapsed + a.penaltySeconds -
        b.elapsed - b.penaltySeconds

      : a.clock + a.penaltySeconds -
        b.clock - b.penaltySeconds;
  }

  updateRanking() {

    const ranked = this.getRankedCompetitors();

    const leader = ranked.find(
      row => row.status !== 'dnf'
    );

    ranked.forEach((competitor, index) => {

      const previous = competitor.rank;

      competitor.previousRank = previous;

      competitor.rank = competitor.status === 'dnf'
        ? null
        : index + 1;

      competitor.gap = leader
        ? this.getSplitGap(competitor, leader)
        : null;

      if (

        competitor.status === 'racing' &&

        Number.isInteger(previous) &&

        Number.isInteger(competitor.rank) &&

        competitor.rank < previous

      ) {

        const gained = previous - competitor.rank;

        competitor.passes += gained;

        this.emit('position-gained', {

          competitorId: competitor.id,

          player: competitor.player,

          previousRank: previous,

          rank: competitor.rank,

          gained
        });
      }
    });

    return ranked;
  }


  /* =======================================================
     29. 3D ACTOR SYNCHRONIZATION
  ======================================================= */

  syncActors(dt) {

    for (const competitor of this.competitors) {

      const actor = competitor.actor;

      if (!actor) continue;

      const distance = competitor.status === 'waiting'

        ? this.getStagingDistance(competitor)

        : competitor.distance;

      actor.setVisible?.(true);

      actor.updateRace({

        distance,

        lane: competitor.lane,

        speed: competitor.speed,

        stamina: competitor.energy,

        technique: competitor.technique,

        sprint: false,

        brake: false

      }, dt);
    }
  }


  /* =======================================================
     30. BROADCAST AND AUDIO
  ======================================================= */

  updateBroadcast(dt) {

    this.broadcastTimer += dt;

    if (
      this.broadcastTimer <
      RACE_CONFIG.broadcastInterval
    ) return;

    this.broadcastTimer = 0;

    const snapshot = this.getSnapshot();

    safeCall(
      this.broadcast?.update?.bind(this.broadcast),
      snapshot
    );

    this.emit('broadcast-update', {

      phase: snapshot.phase,

      leader: snapshot.leader,

      player: snapshot.player,

      leaderboard: snapshot.leaderboard.slice(0, 10)
    });
  }

  updateAudio(dt) {

    const row = this.playerCompetitor;

    if (!row) return;

    const listener =
      this.cameraController?.getListenerState?.() || {};

    const snapshot = {

      phase: this.phase,

      countdown: this.countdown,

      elapsed: this.elapsed,

      speed: row.speed,

      technique: row.technique,

      rank: row.rank,

      gap: row.gap,

      lap: row.lap,

      laps: this.laps,

      name: row.name,

      position: validPosition(row.actor?.position)

        ? plain(row.actor.position)

        : null,

      ...listener
    };

    safeCall(
      this.audio?.updateRace?.bind(this.audio),
      snapshot
    );
  }


  /* =======================================================
     31. LIVE SCOREBOARD
  ======================================================= */

  updateScoreboard() {

    const rows = this.getRankedCompetitors()

      .filter(row => row.status !== 'dnf')

      .slice(0, 10)

      .map(row => ({

        name: row.name,

        rank: row.rank,

        gap: row.gap,

        player: row.player,

        finishTime:
          row.status === 'finished'
            ? this.getOfficialTime(row)
            : null
      }));

    this.world.updateScoreboard?.({

      title: this.eventName,

      phase: this.phase,

      elapsed: this.elapsed,

      rows
    });
  }


  /* =======================================================
     32. GAME HUD
  ======================================================= */

  updateHUD() {

    if (typeof document === 'undefined') return;

    const get = id => document.getElementById(id);

    const set = (id, value) => {

      const element = get(id);

      if (element) {
        element.textContent = String(value);
      }
    };

    const row = this.playerCompetitor;

    if (!row) return;

    set(
      'hud-location',
      this.courseName
    );

    set(
      'hud-rank',
      row.rank === null ? 'DNF' : `P${row.rank}`
    );

    set(
      'hud-time',
      formatRaceTime(row.getElapsed())
    );

    set(
      'hud-speed',
      `${(row.speed * 3.6).toFixed(1)} km/h`
    );

    set(
      'hud-lap',
      this.legs > 1
        ? `LEG ${row.leg}/${this.legs} · ${row.lap}/${this.laps}`
        : `${row.lap}/${this.laps}`
    );

    set(
      'hud-technique',
      row.technique.toUpperCase()
    );

    set(
      'hud-gap',
      row.gap === null
        ? '--'
        : `${row.gap >= 0 ? '+' : ''}${row.gap.toFixed(1)}s`
    );

    set(
      'hud-distance',
      `${(row.distance / 1000).toFixed(2)} / ` +
      `${(this.totalDistance / 1000).toFixed(2)} km`
    );

    const energy = get('hud-stamina');

    if (energy) {
      energy.value = row.energy;
    }

    const heartRate = get('hud-heart-rate');

    if (heartRate) {

      /*
         This module does not simulate or assess
         the player's actual physiological state.
      */

      heartRate.textContent = '--';
    }

    const countdown = get('countdown');

    if (countdown) {

      countdown.hidden = ![
        RACE_PHASES.ASSEMBLY,
        RACE_PHASES.COUNTDOWN
      ].includes(this.phase);

      countdown.textContent =

        this.phase === RACE_PHASES.ASSEMBLY

          ? 'ATHLETES READY'

          : String(Math.ceil(this.countdown));
    }

    const body = get('leaderboard-body');

    if (body) {

      const fragment = document.createDocumentFragment();

      for (const competitor of
        this.getRankedCompetitors().slice(0, 12)
      ) {

        const tr = document.createElement('tr');

        if (competitor.player) {
          tr.classList.add('is-player');
        }

        const values = [

          competitor.rank ?? 'DNF',

          `${competitor.country} · ${competitor.name}`,

          competitor.status === 'waiting'

            ? `출발 +${competitor.startDelay}s`

            : competitor.gap === null

              ? '--'

              : `${competitor.gap >= 0 ? '+' : ''}` +
                competitor.gap.toFixed(1)
        ];

        for (const value of values) {

          const td = document.createElement('td');

          td.textContent = String(value);

          tr.append(td);
        }

        fragment.append(tr);
      }

      body.replaceChildren(fragment);
    }

    const skiButtons = get('ski-buttons');

    if (skiButtons) {

      skiButtons.hidden =

        this.phase !== RACE_PHASES.RACING ||

        row.status !== 'racing' ||

        row.rhythmActive;
    }

    this.updateScoreboard();
  }


  /* =======================================================
     33. RACE RESULTS
  ======================================================= */

  buildResults() {

    const ranked = this.getRankedCompetitors(true);

    const winner = ranked.find(
      row => row.status === 'finished'
    );

    let rank = 0;

    const rows = ranked.map(competitor => {

      if (competitor.status === 'finished') {

        competitor.rank = ++rank;

      } else {

        competitor.rank = null;
      }

      const officialTime =
        competitor.status === 'finished'

          ? this.getOfficialTime(competitor)

          : null;

      competitor.gap =

        winner && officialTime !== null

          ? officialTime - this.getOfficialTime(winner)

          : null;

      return {

        ...competitor.getResult(),

        officialTime
      };
    });

    const player = rows.find(
      row => row.player
    ) || null;

    return {

      id: this.id,

      raceId: this.id,

      format: this.formatId,

      eventName: this.eventName,

      season: this.season,

      courseId: this.courseId,

      courseName: this.courseName,

      distance: this.totalDistance,

      laps: this.laps,

      legs: this.legs,

      rank: player?.rank ?? null,

      finishTime: player?.finishTime ?? null,

      adjustedTime:
        player?.adjustedTime ?? null,

      officialTime:
        player?.officialTime ?? null,

      penaltySeconds:
        player?.penaltySeconds || 0,

      player,

      winner: winner
        ? {
            id: winner.id,
            name: winner.name,
            country: winner.country,
            time: this.getOfficialTime(winner)
          }
        : null,

      rows,

      completedAt: new Date().toISOString(),

      gameRules: true
    };
  }


  /* =======================================================
     34. BRAND CONTRACT PERFORMANCE BONUS
========================================================= */

  deliverCareerResult() {

    if (

      this.rewardGranted ||

      !this.rewardEnabled ||

      !this.results ||

      !this.results.player ||

      this.results.player.status !== 'finished' ||

      !Number.isInteger(this.results.player.rank)

    ) return false;

    if (
      typeof this.life?.notifyCareerEvent !== 'function'
    ) return false;

    const player = this.results.player;

    const type =

      player.rank === 1

        ? 'raceWin'

        : player.rank <= 3

          ? 'medal'

          : 'raceCompleted';

    const result = {

      id: this.id,

      raceId: this.id,

      rank: player.rank,

      format: this.formatId,

      eventName: this.eventName,

      finishTime: player.finishTime,

      officialTime: player.officialTime,

      courseId: this.courseId,

      distance: this.totalDistance,

      title: `${this.eventName} 경기 종료`,

      text:
        `${player.name} 선수가 ${player.rank}위로 완주했습니다.`
    };

    try {

      const success =
        this.life.notifyCareerEvent(type, result);

      if (success === false) return false;

      this.rewardGranted = true;

      this.life.markDirty?.();

      this.emit('career-result-delivered', result);

      return true;

    } catch (error) {

      console.warn(
        '[BWP RACE] Career result delivery failed',
        error
      );

      return false;
    }
  }


  /* =======================================================
     35. FINALIZE RACE
  ======================================================= */

  finalize() {

    if (this.finalized) return this.results;

    this.finalized = true;

    this.rhythm.reset();

    this.syncActors(0);

    this.replay.stopRecording();

    this.results = this.buildResults();

    this.setPhase(RACE_PHASES.FINISHED);

    this.deliverCareerResult();

    safeCall(
      this.timing?.finalize?.bind(this.timing),
      copy(this.results)
    );

    safeCall(
      this.onResult,
      copy(this.results)
    );

    this.emit('race-finished', {
      results: copy(this.results)
    });

    this.updateHUD();

    return this.results;
  }


  /* =======================================================
     36. FIXED STEP SIMULATION
  ======================================================= */

  fixedUpdate(dt, input) {

    this.phaseElapsed += dt;

    if (this.phase === RACE_PHASES.ASSEMBLY) {

      if (
        this.phaseElapsed >= this.assemblyDuration
      ) {

        this.beginCountdown();
      }

      return;
    }

    if (this.phase === RACE_PHASES.COUNTDOWN) {

      const previous =
        Math.ceil(this.countdown);

      this.countdown = Math.max(
        0,
        this.countdownDuration - this.phaseElapsed
      );

      const current =
        Math.ceil(this.countdown);

      if (previous !== current && current > 0) {

        this.emit('countdown-tick', {
          seconds: current
        });
      }

      if (this.countdown <= 0) {

        this.beginRace();
      }

      return;
    }

    if (this.phase !== RACE_PHASES.RACING) return;

    this.elapsed += dt;

    this.rhythm.update(dt);

    for (const competitor of this.competitors) {

      this.simulateCompetitor(
        competitor,
        dt,
        input
      );
    }

    const allFinished =
      this.competitors.every(row =>

        ['finished', 'dnf'].includes(row.status)
      );

    if (allFinished) {

      this.finalize();

      return;
    }

    if (this.elapsed >= this.maxRaceTime) {

      for (const competitor of this.competitors) {

        if (
          !['finished', 'dnf'].includes(competitor.status)
        ) {

          this.retireCompetitor(
            competitor.id,
            'game-time-limit'
          );
        }
      }

      this.finalize();
    }
  }


  /* =======================================================
     37. MAIN RACE UPDATE LOOP
  ======================================================= */

  update(dt, frame = {}) {

    if (
      this.disposed ||
      this.paused ||
      frame.paused
    ) return;

    dt = clamp(
      dt,
      0,
      RACE_CONFIG.maxDelta
    );

    if (this.phase === RACE_PHASES.REPLAY) {

      this.replay.update(dt);

      return;
    }

    if (this.phase === RACE_PHASES.FINISHED) {

      if (frame.driveCamera !== false) {

        this.cameraController?.update?.(
          dt,
          { input: frame.input || {} }
        );
      }

      return;
    }

    if (

      this.phase === RACE_PHASES.IDLE ||

      this.phase === RACE_PHASES.CANCELLED

    ) return;

    const input =

      frame.input ||

      this.inputController?.sample?.() ||

      {};

    this.accumulator += dt;

    let steps = 0;

    while (

      this.accumulator >= RACE_CONFIG.fixedStep &&

      steps < 8

    ) {

      this.fixedUpdate(
        RACE_CONFIG.fixedStep,
        input
      );

      this.accumulator -= RACE_CONFIG.fixedStep;

      steps++;

      if (this.phase === RACE_PHASES.FINISHED) {

        this.accumulator = 0;

        break;
      }
    }

    this.syncActors(dt);

    if (frame.driveCamera !== false) {

      this.cameraController?.update?.(
        dt,
        {
          input
        }
      );
    }

    if (frame.driveWorld === true) {

      this.world.update?.(
        dt,
        {
          playerPosition: this.player.position
        }
      );
    }

    this.hudTimer += dt;

    if (this.hudTimer >= RACE_CONFIG.hudInterval) {

      this.hudTimer = 0;

      this.updateRanking();

      this.updateHUD();
    }

    if (this.phase === RACE_PHASES.RACING) {

      this.replay.capture(dt);
    }

    this.updateBroadcast(dt);

    this.updateAudio(dt);
  }


  /* =======================================================
     38. REPLAY PUBLIC API
  ======================================================= */

  playReplay(options = {}) {

    if (this.phase !== RACE_PHASES.FINISHED) {
      return false;
    }

    if (!this.replay.play(options)) return false;

    this.setPhase(RACE_PHASES.REPLAY);

    this.emit('replay-start', {
      duration: this.replay.getDuration()
    });

    return true;
  }

  pauseReplay() {

    if (!this.replay.playing) return false;

    this.replay.paused = true;

    return true;
  }

  resumeReplay() {

    if (!this.replay.playing) return false;

    this.replay.paused = false;

    return true;
  }

  seekReplay(seconds) {

    if (!this.replay.playing) return false;

    this.replay.seek(seconds);

    return true;
  }

  setReplaySpeed(speed) {

    this.replay.setSpeed(speed);
  }

  stopReplay() {

    if (this.phase !== RACE_PHASES.REPLAY) {
      return false;
    }

    this.replay.stop();

    this.setPhase(RACE_PHASES.FINISHED);

    this.syncActors(0);

    this.updateHUD();

    this.emit('replay-end');

    return true;
  }

  getReplayData() {

    return this.replay.export();
  }


  /* =======================================================
     39. PUBLIC RACE DATA
  ======================================================= */

  getCompetitor(id) {

    return this.competitors.find(

      row => row.id === String(id)

    ) || null;
  }

  getCompetitors() {

    return this.competitors.map(

      row => row.getRaceState()
    );
  }

  getStartList() {

    return [...this.competitors]

      .sort((a, b) =>
        a.startDelay - b.startDelay ||
        a.startIndex - b.startIndex
      )

      .map(row => ({

        id: row.id,

        bib: row.bib,

        name: row.name,

        country: row.country,

        startDelay: row.startDelay,

        player: row.player,

        members: copy(row.members)
      }));
  }

  getLeaderboard() {

    return this.getRankedCompetitors()

      .map(row => row.getRaceState());
  }

  getResults() {

    return this.results
      ? copy(this.results)
      : null;
  }

  getSnapshot() {

    const leaderboard =
      this.getLeaderboard();

    return {

      id: this.id,

      eventName: this.eventName,

      phase: this.phase,

      format: this.formatId,

      elapsed: this.elapsed,

      countdown: this.countdown,

      courseId: this.courseId,

      courseName: this.courseName,

      distance: this.totalDistance,

      laps: this.laps,

      legs: this.legs,

      player: this.playerCompetitor
        ?.getRaceState() || null,

      leader: leaderboard.find(
        row => row.status !== 'dnf'
      ) || null,

      leaderboard,

      rankingProvisional:
        this.phase !== RACE_PHASES.FINISHED &&
        this.phase !== RACE_PHASES.REPLAY,

      gapType: 'latest-common-checkpoint',

      replay: this.replay.getState()
    };
  }


  /* =======================================================
     40. PAUSE & RESUME
  ======================================================= */

  setPaused(paused) {

    this.paused = Boolean(paused);

    this.inputController?.reset?.();

    safeCall(
      this.audio?.setPaused?.bind(this.audio),
      this.paused
    );

    this.emit(
      this.paused ? 'paused' : 'resumed'
    );
  }

  pause() {
    this.setPaused(true);
  }

  resume() {
    this.setPaused(false);
  }

  isActive() {

    return [

      RACE_PHASES.ASSEMBLY,

      RACE_PHASES.COUNTDOWN,

      RACE_PHASES.RACING,

      RACE_PHASES.REPLAY

    ].includes(this.phase);
  }

  isFinished() {

    return this.phase === RACE_PHASES.FINISHED;
  }


  /* =======================================================
     41. SETTINGS
  ======================================================= */

  applySettings(settings = {}) {

    this.settings = {

      ...this.settings,

      ...settings
    };

    for (const competitor of this.competitors) {

      competitor.actor?.applySettings?.(
        this.settings
      );
    }
  }


  /* =======================================================
     42. ACTION ROUTER
  ======================================================= */

  handleAction(action, context = {}) {

    switch (action) {

      case 'race-pause':

        this.pause();

        return true;

      case 'race-resume':

        this.resume();

        return true;

      case 'camera':

        this.cameraController?.cycleMode?.();

        return true;

      case 'replay':

        return this.playReplay();

      case 'replay-pause':

        return this.pauseReplay();

      case 'replay-resume':

        return this.resumeReplay();

      case 'replay-stop':

        return this.stopReplay();

      case 'replay-speed':

        this.setReplaySpeed(
          Number(context.dataset?.speed) || 1
        );

        return true;

      case 'replay-seek':

        return this.seekReplay(
          Number(context.dataset?.time) || 0
        );

      case 'rhythm-color':

        return this.rhythm.submit(
          context.dataset?.color
        );

      case 'race-retire':

        return this.playerCompetitor

          ? this.retireCompetitor(
              this.playerCompetitor.id,
              'player-request'
            )

          : false;

      case 'race-results':

        if (!this.results) return false;

        this.emit('show-results', {
          results: this.getResults()
        });

        return true;

      case 'race-cancel':

        this.cancel();

        return true;

      default:

        return false;
    }
  }


  /* =======================================================
     43. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    return {

      version: RACE_CONFIG.version,

      phase: this.phase,

      raceId: this.id,

      format: this.formatId,

      competitors: this.competitors.length,

      finished:
        this.competitors.filter(
          row => row.status === 'finished'
        ).length,

      waiting:
        this.competitors.filter(
          row => row.status === 'waiting'
        ).length,

      retired:
        this.competitors.filter(
          row => row.status === 'dnf'
        ).length,

      elapsed: this.elapsed,

      courseLength: this.courseLength,

      totalDistance: this.totalDistance,

      laps: this.laps,

      legs: this.legs,

      rhythmActive: this.rhythm.active,

      player: this.playerCompetitor
        ?.getRaceState() || null,

      replay: this.replay.getState(),

      integrations: {

        world: Boolean(this.world),

        player: Boolean(this.player),

        camera: Boolean(this.cameraController),

        npc: Boolean(this.npcManager),

        life: Boolean(this.life),

        audio: Boolean(this.audio),

        timing: Boolean(this.timing),

        skiing: Boolean(this.skiing),

        ai: Boolean(this.raceAI),

        broadcast: Boolean(this.broadcast)
      },

      careerResultDelivered: this.rewardGranted,

      finalized: this.finalized,

      paused: this.paused,

      disposed: this.disposed
    };
  }


  /* =======================================================
     44. RESTORE FREE LIFE PLAYER
  ======================================================= */

  restorePlayer() {

    const state = this.originalPlayerState;

    if (!state) return;

    this.player.setWorld?.(this.world);

    this.player.setMode?.(

      state.mode === 'walk'

        ? 'walk'

        : 'free-life'
    );

    if (validPosition(state.position)) {

      this.player.teleport?.(

        new THREE.Vector3(

          state.position.x,

          state.position.y,

          state.position.z
        )
      );
    }

    this.player.heading = state.heading;

    if (this.player.model) {

      this.player.model.rotation.y =
        state.heading;
    }

    this.cameraController?.setTarget?.(
      this.player,
      { snap: false }
    );

    this.cameraController?.setMode?.(
      'third',
      { snap: true }
    );

    this.originalPlayerState = null;
  }


  /* =======================================================
     45. CLEAR RACE
  ======================================================= */

  clearRace() {

    this.rhythm.reset();

    this.replay.stop();
    this.replay.clear();

    for (const competitor of this.competitors) {

      competitor.dispose();
    }

    this.competitors = [];

    this.playerCompetitor = null;

    this.accumulator = 0;

    this.inputController?.reset?.();

    this.restorePlayer();

    this.phase = RACE_PHASES.IDLE;
  }

  cancel() {

    this.clearRace();

    this.setPhase(RACE_PHASES.CANCELLED);

    this.emit('race-cancelled');
  }

  leaveRace() {

    if (this.phase === RACE_PHASES.REPLAY) {

      this.stopReplay();
    }

    this.clearRace();

    this.api?.setPhase?.('free-life');

    this.emit('return-to-world');

    return true;
  }


  /* =======================================================
     46. RESOURCE CLEANUP
  ======================================================= */

  dispose() {

    if (this.disposed) return;

    this.clearRace();

    this.rhythm.dispose();

    this.aborter.abort();

    this.disposed = true;

    this.world = null;
    this.player = null;
    this.scene = null;

    this.cameraController = null;
    this.inputController = null;

    this.life = null;
    this.audio = null;
    this.broadcast = null;

    this.skiing = null;
    this.raceAI = null;
    this.timing = null;
  }
}


/* =========================================================
   47. PUBLIC FACTORIES
========================================================= */

export function createRace(options = {}) {

  return new BWPRace(options);
}

export function createRaceEngine(options = {}) {

  return createRace(options);
}

export function getRaceFormats() {

  return Object.entries(RACE_FORMATS).map(

    ([id, definition]) => ({

      id,

      ...definition
    })
  );
}


/* =========================================================
   BIATHLON WORLD PRO

   YOUR TEAM.
   YOUR RACE.
   YOUR LEGACY.

   END OF FILE 16 / 37
========================================================= */
