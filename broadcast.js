
/* =========================================================
   BIATHLON WORLD PRO
   FILE 28 / 37 — presentation/broadcast.js

   PROFESSIONAL SPORTS BROADCAST SYSTEM PRO
   VERSION: 0.8.0

   BWP SPORTS LIVE
   REAL-TIME LEADERBOARD
   INTERMEDIATE TIMING
   ATHLETE INTRODUCTION
   AUTOMATIC TV CAMERA DIRECTOR
   DRONE / SPECTATOR CAMERA
   RECORDED DATA REPLAY
   RACE HIGHLIGHTS
   ELEVATION GRAPH
   ABSTRACT RHYTHM CHALLENGE
   KOREAN COMMENTARY
   OPTIONAL SPEECH SYNTHESIS
   RESPONSIVE BROADCAST GRAPHICS

   All athletes, competitions and performances
   are fictional game data.
========================================================= */


/* =========================================================
   01. CONFIGURATION
========================================================= */

export const BROADCAST_CONFIG = Object.freeze({
  version: '0.8.0',
  channelName: 'BWP SPORTS',
  defaultLanguage: 'ko-KR',
  refreshInterval: 0.2,
  recordingInterval: 1,
  cameraInterval: 9,
  commentaryInterval: 5,
  maximumFrames: 3600,
  maximumHighlights: 200,
  maximumCommentary: 300,
  maximumTimingRows: 1000,
  maximumProcessedEvents: 20000,
  maximumCompetitors: 48,
  highlightBefore: 10,
  highlightAfter: 6,
  defaultReplaySpeed: 1,
  replaySpeeds: [0.25, 0.5, 1, 2, 4]
});

export const BROADCAST_LAYOUTS = Object.freeze({
  full: '전체 중계',
  compact: '간소화 중계',
  cinematic: '시네마틱',
  hidden: '중계 그래픽 숨기기'
});

export const BROADCAST_CAMERAS = Object.freeze({
  auto: '자동 중계',
  tv: 'TV 중계',
  drone: '드론',
  aerial: '항공',
  close: '선수 근접',
  third: '선수 추적',
  far: '원거리',
  orbit: '회전 카메라',
  first: '1인칭 게임 카메라'
});

export const BROADCAST_FORMATS = Object.freeze({
  sprint: '스프린트',
  individual: '개인 경기',
  pursuit: '추적 경기',
  massStart: '동시 출발',
  relay: '계주',
  mixedRelay: '혼성 계주',
  singleMixedRelay: '싱글 혼성 계주',
  training: '게임 연습'
});

export const BROADCAST_FLAGS = Object.freeze({
  KOR: '🇰🇷',
  CHN: '🇨🇳',
  JPN: '🇯🇵',
  KAZ: '🇰🇿',
  NOR: '🇳🇴',
  SWE: '🇸🇪',
  FIN: '🇫🇮',
  FRA: '🇫🇷',
  GER: '🇩🇪',
  ITA: '🇮🇹',
  AUT: '🇦🇹',
  SUI: '🇨🇭',
  BEL: '🇧🇪',
  CZE: '🇨🇿',
  POL: '🇵🇱',
  UKR: '🇺🇦',
  SLO: '🇸🇮',
  SVK: '🇸🇰',
  ROU: '🇷🇴',
  EST: '🇪🇪',
  LAT: '🇱🇻',
  LTU: '🇱🇹',
  USA: '🇺🇸',
  CAN: '🇨🇦',
  AUS: '🇦🇺'
});

export const BROADCAST_EVENT_LABELS = Object.freeze({
  assembly: '경기 준비',
  'race-start': '경기 시작',
  'athlete-start': '선수 출발',
  checkpoint: '중간 기록',
  'lap-completed': '랩 완료',
  'relay-exchange': '계주 교대',
  'leader-change': '선두 교체',
  'rank-gain': '순위 상승',
  'rhythm-completed': '리듬 챌린지',
  'arcade-completed': '리듬 챌린지',
  'athlete-finished': '선수 완주',
  'athlete-retired': '중도 종료',
  'race-finished': '최종 결과'
});

const RACE_EVENTS = [
  'assembly',
  'athlete-start',
  'race-start',
  'checkpoint',
  'lap-completed',
  'relay-exchange',
  'rhythm-completed',
  'arcade-completed',
  'athlete-finished',
  'athlete-retired',
  'race-finished'
];


/* =========================================================
   02. UTILITIES
========================================================= */

const own = (object, key) =>
  Object.hasOwn(object, key);

const arr = value =>
  Array.isArray(value) ? value : [];

const clone = value =>
  value == null
    ? value
    : JSON.parse(JSON.stringify(value));

function number(value, fallback = 0) {
  if (value == null || value === '') return fallback;

  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : fallback;
}

function optionalNumber(value) {
  if (value == null || value === '') return null;

  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : null;
}

function clamp(value, minimum, maximum) {
  return Math.max(
    minimum,
    Math.min(maximum, number(value, minimum))
  );
}

function text(value, maximum = 160) {
  return String(value ?? '')
    .trim()
    .slice(0, maximum);
}

function esc(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]
  );
}

function call(target, method, ...args) {
  if (typeof target?.[method] !== 'function') {
    return undefined;
  }

  try {
    return target[method](...args);

  } catch (error) {
    console.warn(
      `[BWP BROADCAST] ${method}`,
      error
    );

    return undefined;
  }
}

function pushLimited(array, value, maximum) {
  array.push(value);

  if (array.length > maximum) {
    array.splice(0, array.length - maximum);
  }
}

function makeId(prefix = 'broadcast') {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`}`;
}

export function formatBroadcastTime(seconds) {
  if (
    seconds == null ||
    !Number.isFinite(Number(seconds))
  ) return '--:--.-';

  const tenths = Math.max(
    0,
    Math.round(Number(seconds) * 10)
  );

  const hours = Math.floor(tenths / 36000);

  const minutes = Math.floor(
    tenths % 36000 / 600
  );

  const remaining = Math.floor(
    tenths % 600 / 10
  );

  return (
    hours > 0
      ? `${hours}:${String(minutes).padStart(2, '0')}`
      : String(minutes).padStart(2, '0')
  ) + `:${String(remaining).padStart(2, '0')}.${tenths % 10}`;
}

export function formatBroadcastGap(gap, rank) {
  if (rank === 1) return 'LEADER';

  if (
    gap == null ||
    !Number.isFinite(Number(gap))
  ) return '—';

  return `+${Math.max(0, Number(gap)).toFixed(1)}`;
}

function broadcastButton(label, action, data = {}) {
  const attributes = Object.entries(data)
    .filter(([key]) => /^[a-z][a-z0-9-]*$/.test(key))
    .map(([key, value]) =>
      `data-${key}="${esc(value)}"`
    ).join(' ');

  return `
    <button
      type="button"
      data-broadcast-action="${esc(action)}"
      ${attributes}
    >${esc(label)}</button>
  `;
}


/* =========================================================
   03. BROADCAST DESIGN SYSTEM
========================================================= */

const BROADCAST_STYLES = `
.bwp-broadcast {
  --bc-bg: rgba(7,19,34,.94);
  --bc-panel: rgba(18,39,63,.95);
  --bc-blue: #267cc2;
  --bc-silver: #dcecff;
  --bc-muted: #a3bad1;

  position: absolute;
  inset: 0;
  z-index: 25;
  color: var(--bc-silver);
  font-family: inherit;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
  overflow: hidden;
}

.bwp-broadcast[hidden],
.bwp-broadcast [hidden] {
  display: none !important;
}

.bwp-broadcast * {
  box-sizing: border-box;
}

.bwp-broadcast button,
.bwp-broadcast select,
.bwp-broadcast input {
  pointer-events: auto;
  font: inherit;
}

.bwp-broadcast button {
  color: #e9f4ff;
  background: #183a59;
  border: 1px solid #426481;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
}

.bwp-broadcast button:hover {
  background: #24689e;
}

.bwp-broadcast button:focus-visible,
.bwp-broadcast select:focus-visible,
.bwp-broadcast input:focus-visible {
  outline: 2px solid #a9d8ff;
  outline-offset: 2px;
}

.bc-top {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.bc-event {
  min-width: 0;
  max-width: 70%;
  background: var(--bc-bg);
  border-left: 4px solid #4b9fdf;
  padding: 12px 16px;
  border-radius: 4px 10px 10px 4px;
  box-shadow: 0 5px 20px #0004;
}

.bc-event strong {
  display: block;
  font-size: clamp(13px,1.7vw,20px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bc-event small {
  display: block;
  color: var(--bc-muted);
  margin-top: 5px;
}

.bc-channel {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bc-bg);
  padding: 10px 13px;
  border-radius: 9px;
  white-space: nowrap;
}

.bc-channel-name {
  font-size: 15px;
  font-weight: 900;
  font-style: italic;
  letter-spacing: .035em;
}

.bc-status {
  display: inline-block;
  padding: 4px 7px;
  background: #34618a;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 850;
  letter-spacing: .08em;
}

.bc-status.live {
  background: #b92f41;
  color: white;
}

.bc-status.replay {
  background: #b17b27;
  color: white;
}

.bc-timing {
  position: absolute;
  top: 90px;
  left: 14px;
  width: min(340px,37vw);
  background: var(--bc-bg);
  border-radius: 9px;
  overflow: hidden;
  box-shadow: 0 6px 22px #0004;
}

.bc-title {
  padding: 10px 12px;
  background: linear-gradient(90deg,#164e82,#286da5);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: .07em;
}

.bc-raceclock {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 11px 12px;
}

.bc-raceclock strong {
  font-size: 22px;
}

.bc-muted {
  color: var(--bc-muted);
  font-size: 11px;
}

.bc-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.bc-table th,
.bc-table td {
  padding: 8px 7px;
  font-size: 12px;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bc-table th {
  color: var(--bc-muted);
  font-size: 10px;
  background: #203851;
}

.bc-table th:first-child,
.bc-table td:first-child {
  width: 36px;
  text-align: center;
}

.bc-table th:last-child,
.bc-table td:last-child {
  width: 85px;
  text-align: right;
}

.bc-table tbody tr:nth-child(even) {
  background: rgba(116,160,205,.07);
}

.bc-table tbody tr.player {
  background: #205681;
}

.bc-table tbody tr.focused {
  box-shadow: inset 3px 0 #f2ca7b;
}

.bc-rank-up {
  color: #83d9ad;
}

.bc-rank-down {
  color: #f1a2a2;
}

.bc-profile {
  position: absolute;
  bottom: 106px;
  left: 14px;
  width: min(360px,42vw);
  background: var(--bc-bg);
  border-radius: 10px;
  overflow: hidden;
}

.bc-profile-body {
  padding: 14px;
}

.bc-profile-name {
  font-size: 21px;
  font-weight: 850;
  overflow-wrap: anywhere;
}

.bc-profile-grid {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 6px;
  margin-top: 12px;
}

.bc-profile-grid div {
  background: var(--bc-panel);
  padding: 8px;
  border-radius: 6px;
}

.bc-profile-grid strong {
  display: block;
  margin-top: 4px;
  font-size: 18px;
}

.bc-course {
  position: absolute;
  right: 14px;
  top: 90px;
  width: min(310px,32vw);
  background: var(--bc-bg);
  border-radius: 9px;
  overflow: hidden;
}

.bc-course svg {
  width: 100%;
  display: block;
}

.bc-split {
  position: absolute;
  top: 290px;
  right: 14px;
  width: min(310px,32vw);
  background: var(--bc-bg);
  border-radius: 9px;
  overflow: hidden;
}

.bc-rhythm {
  position: absolute;
  bottom: 106px;
  right: 14px;
  width: min(290px,32vw);
  background: var(--bc-bg);
  border-radius: 9px;
  overflow: hidden;
}

.bc-rhythm-content {
  padding: 12px;
}

.bc-rhythm-results {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 5px;
  margin: 9px 0;
}

.bc-rhythm-results div {
  text-align: center;
  background: #183650;
  padding: 8px 4px;
  border-radius: 6px;
  font-size: 10px;
}

.bc-rhythm-results strong {
  display: block;
  margin-top: 5px;
  font-size: 20px;
}

.bc-commentary {
  position: absolute;
  bottom: 49px;
  left: 50%;
  transform: translateX(-50%);
  width: min(780px,85%);
  padding: 11px 16px;
  text-align: center;
  background: var(--bc-bg);
  border-top: 2px solid #4d9cdb;
  border-radius: 9px;
  line-height: 1.5;
}

.bc-controls {
  position: absolute;
  bottom: 7px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 5px;
  width: max-content;
  max-width: 96%;
  pointer-events: auto;
}

.bc-control-panel {
  position: absolute;
  top: 76px;
  right: 14px;
  width: min(380px,92%);
  max-height: calc(100% - 160px);
  padding: 14px;
  background: #10233a;
  border: 1px solid #426481;
  border-radius: 10px;
  overflow: auto;
  pointer-events: auto;
  z-index: 4;
}

.bc-control-panel h3 {
  font-size: 16px;
  margin: 0 0 12px;
}

.bc-control-panel label {
  display: grid;
  gap: 5px;
  margin: 11px 0;
}

.bc-control-panel select {
  width: 100%;
  padding: 9px;
  color: white;
  background: #08182b;
  border: 1px solid #426481;
  border-radius: 6px;
}

.bc-highlight {
  padding: 10px;
  background: #1a344e;
  border-radius: 7px;
  margin-bottom: 7px;
}

.bc-highlight p {
  margin: 6px 0;
  line-height: 1.5;
}

.bc-replay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%,-50%);
  width: min(540px,90%);
  max-height: 75%;
  overflow: auto;
  padding: 16px;
  border: 1px solid #647e95;
  border-radius: 13px;
  background: #0c2035;
  pointer-events: auto;
  z-index: 5;
}

.bc-replay h3 {
  margin: 0 0 8px;
  color: #f2ca7b;
}

.bc-replay input {
  width: 100%;
  margin: 12px 0;
  accent-color: #e3b65e;
}

.bc-replay-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.bwp-broadcast[data-layout="compact"] .bc-course,
.bwp-broadcast[data-layout="compact"] .bc-profile,
.bwp-broadcast[data-layout="compact"] .bc-split {
  display: none;
}

.bwp-broadcast[data-layout="cinematic"] .bc-timing,
.bwp-broadcast[data-layout="cinematic"] .bc-course,
.bwp-broadcast[data-layout="cinematic"] .bc-profile,
.bwp-broadcast[data-layout="cinematic"] .bc-split,
.bwp-broadcast[data-layout="cinematic"] .bc-rhythm {
  display: none;
}

.bwp-broadcast[data-layout="hidden"] .bc-top,
.bwp-broadcast[data-layout="hidden"] .bc-timing,
.bwp-broadcast[data-layout="hidden"] .bc-course,
.bwp-broadcast[data-layout="hidden"] .bc-profile,
.bwp-broadcast[data-layout="hidden"] .bc-split,
.bwp-broadcast[data-layout="hidden"] .bc-rhythm,
.bwp-broadcast[data-layout="hidden"] .bc-commentary {
  display: none;
}

@media(max-width:850px) {
  .bc-course,
  .bc-split {
    display: none;
  }

  .bc-timing {
    width: min(280px,43vw);
    top: 82px;
  }

  .bc-profile {
    width: min(290px,44vw);
  }

  .bc-profile-name {
    font-size: 16px;
  }

  .bc-table th,
  .bc-table td {
    font-size: 10px;
    padding: 6px 5px;
  }
}

@media(max-width:560px) {
  .bc-top {
    top: 6px;
    left: 6px;
    right: 6px;
  }

  .bc-event {
    padding: 8px;
    max-width: 65%;
  }

  .bc-channel {
    padding: 7px;
  }

  .bc-channel-name {
    font-size: 10px;
  }

  .bc-timing {
    top: 64px;
    left: 6px;
    width: min(230px,65vw);
  }

  .bc-table tbody tr:nth-child(n+6) {
    display: none;
  }

  .bc-raceclock strong {
    font-size: 17px;
  }

  .bc-profile {
    display: none;
  }

  .bc-rhythm {
    right: 6px;
    width: 155px;
    bottom: 105px;
  }

  .bc-commentary {
    bottom: 58px;
    width: 94%;
    font-size: 11px;
    padding: 7px 10px;
  }

  .bc-controls button {
    min-height: 36px;
    padding: 5px 8px;
    font-size: 11px;
  }
}
`;


/* =========================================================
   04. COMPACT BROADCAST SNAPSHOT
========================================================= */

export function normalizeBroadcastAthlete(row = {}) {
  const finishTime = optionalNumber(
    row.officialTime ??
    row.adjustedTime ??
    row.finishTime
  );

  return {
    id: text(row.id || row.athleteId, 150),
    name: text(row.name || 'BWP Athlete', 80),
    country: text(row.country, 3),
    player: Boolean(row.player),
    rank: optionalNumber(row.rank),
    gap: optionalNumber(row.gap),
    distance: Math.max(0, number(row.distance)),
    speed: Math.max(
      0,
      number(row.speedKmh, number(row.speed) * 3.6)
    ),
    stamina: optionalNumber(row.stamina),
    lap: Math.max(1, number(row.lap, 1)),
    leg: Math.max(1, number(row.leg, 1)),
    status: text(row.status || 'racing', 30),
    finishTime,
    rating: optionalNumber(row.rating ?? row.overall)
  };
}

export function normalizeBroadcastSnapshot(snapshot = {}) {
  const source = arr(
    snapshot.leaderboard || snapshot.rows
  );

  const rows = source
    .slice(0, BROADCAST_CONFIG.maximumCompetitors)
    .map(normalizeBroadcastAthlete);

  const rawPlayer = snapshot.player;

  if (
    rawPlayer &&
    typeof rawPlayer === 'object' &&
    !rows.some(row => row.player)
  ) {
    const player = normalizeBroadcastAthlete({
      ...rawPlayer,
      player: true
    });

    const index = rows.findIndex(
      row => row.id && row.id === player.id
    );

    if (index >= 0) {
      rows[index] = {
        ...rows[index],
        ...player,
        player: true
      };

    } else {
      rows.push(player);
    }
  }

  rows.sort((a, b) =>
    number(a.rank, 999) -
    number(b.rank, 999)
  );

  return {
    id: text(snapshot.id || snapshot.raceId, 180),
    eventName: text(
      snapshot.eventName || 'BWP WINTER SPORTS',
      120
    ),
    format: text(snapshot.format, 40),
    phase: text(snapshot.phase || 'racing', 40),
    elapsed: Math.max(0, number(snapshot.elapsed)),
    countdown: optionalNumber(snapshot.countdown),
    courseId: text(snapshot.courseId, 150),
    courseName: text(snapshot.courseName, 100),
    distance: number(snapshot.distance),
    laps: number(snapshot.laps, 1),
    legs: number(snapshot.legs, 1),
    gapType: text(snapshot.gapType || 'time', 30),
    rankingProvisional:
      Boolean(snapshot.rankingProvisional),
    rows,
    player: rows.find(row => row.player) || null,
    leader: rows.find(row => row.rank === 1) || null,
    fictional: true
  };
}


/* =========================================================
   05. RECORDED DATA REPLAY ENGINE

   Lightweight, bounded snapshot recording.
   Optional replayAdapter provides native 3D replay.
   Without an adapter, replay displays recorded graphics.
========================================================= */

export class BroadcastReplayEngine {

  constructor(manager) {
    this.manager = manager;

    this.frames = [];

    this.lastRecorded = -Infinity;

    this.active = false;
    this.paused = false;

    this.speed = 1;

    this.cursor = 0;
    this.startTime = 0;
    this.endTime = 0;

    this.highlightId = null;
    this.nativeActive = false;
  }

  record(snapshot, force = false) {
    if (!snapshot) return false;

    if (
      !force &&
      snapshot.elapsed - this.lastRecorded <
        BROADCAST_CONFIG.recordingInterval
    ) return false;

    if (
      this.frames.length &&
      snapshot.elapsed < this.frames.at(-1).elapsed
    ) return false;

    const frame = {
      ...snapshot,
      rows: snapshot.rows.map(row => ({...row})),
      player: snapshot.player
        ? {...snapshot.player}
        : null,
      leader: snapshot.leader
        ? {...snapshot.leader}
        : null
    };

    if (
      this.frames.length &&
      this.frames.at(-1).elapsed === frame.elapsed
    ) {
      this.frames[this.frames.length - 1] = frame;
    } else {
      pushLimited(
        this.frames,
        frame,
        BROADCAST_CONFIG.maximumFrames
      );
    }

    this.lastRecorded = snapshot.elapsed;

    return true;
  }

  getRange() {
    if (!this.frames.length) return null;

    return {
      start: this.frames[0].elapsed,
      end: this.frames.at(-1).elapsed
    };
  }

  getFrameAt(time) {
    if (!this.frames.length) return null;

    let low = 0;
    let high = this.frames.length - 1;

    while (low < high) {
      const middle = Math.ceil((low + high) / 2);

      if (this.frames[middle].elapsed <= time) {
        low = middle;
      } else {
        high = middle - 1;
      }
    }

    return this.frames[low];
  }

  start(options = {}) {
    const range = this.getRange();

    if (!range || range.end <= range.start) {
      return false;
    }

    this.stop();

    this.startTime = clamp(
      options.start ?? range.start,
      range.start,
      range.end
    );

    this.endTime = clamp(
      options.end ?? range.end,
      this.startTime,
      range.end
    );

    if (this.endTime <= this.startTime) {
      return false;
    }

    this.cursor = this.startTime;
    this.highlightId = options.highlightId || null;

    this.speed = BROADCAST_CONFIG.replaySpeeds.includes(
      Number(options.speed)
    ) ? Number(options.speed) : 1;

    this.active = true;
    this.paused = false;

    // Native 3D replay is opt-in and allowed only
    // when the live race is not active.

    const adapter = this.manager.replayAdapter;

    if (
      adapter &&
      !this.manager.isRaceActive() &&
      typeof adapter.start === 'function'
    ) {
      try {
        this.nativeActive = adapter.start({
          start: this.startTime,
          end: this.endTime,
          speed: this.speed
        }) === true;

      } catch {
        this.nativeActive = false;
      }
    }

    this.manager.emit('replay-started', {
      start: this.startTime,
      end: this.endTime,
      native: this.nativeActive
    });

    return true;
  }

  startHighlight(highlight) {
    if (!highlight) return false;

    return this.start({
      start: highlight.start,
      end: highlight.end,
      highlightId: highlight.id
    });
  }

  seek(time) {
    if (!this.active) return false;

    this.cursor = clamp(
      time,
      this.startTime,
      this.endTime
    );

    if (this.nativeActive) {
      call(
        this.manager.replayAdapter,
        'seek',
        this.cursor
      );
    }

    return true;
  }

  setSpeed(speed) {
    speed = Number(speed);

    if (
      !BROADCAST_CONFIG.replaySpeeds.includes(speed)
    ) return false;

    this.speed = speed;

    if (this.nativeActive) {
      call(
        this.manager.replayAdapter,
        'setSpeed',
        speed
      );
    }

    return true;
  }

  setPaused(paused) {
    this.paused = Boolean(paused);

    if (this.nativeActive) {
      call(
        this.manager.replayAdapter,
        'setPaused',
        this.paused
      );
    }

    return this.paused;
  }

  update(dt) {
    if (!this.active || this.paused) return;

    if (
      this.nativeActive &&
      this.manager.isRaceActive()
    ) {
      call(this.manager.replayAdapter, 'stop');
      this.nativeActive = false;
    }

    this.seek(
      this.cursor + number(dt) * this.speed
    );

    if (this.cursor >= this.endTime) {
      this.setPaused(true);
    }
  }

  getState() {
    return {
      active: this.active,
      paused: this.paused,
      cursor: this.cursor,
      start: this.startTime,
      end: this.endTime,
      speed: this.speed,
      highlightId: this.highlightId,
      native: this.nativeActive,
      recordedFrames: this.frames.length,
      frame: this.active
        ? this.getFrameAt(this.cursor)
        : null
    };
  }

  stop() {
    if (this.nativeActive) {
      call(this.manager.replayAdapter, 'stop');
    }

    const previous = this.active;

    this.active = false;
    this.nativeActive = false;
    this.paused = false;
    this.highlightId = null;

    if (previous) {
      this.manager.emit('replay-stopped');
    }

    return true;
  }

  reset() {
    this.stop();

    this.frames = [];
    this.lastRecorded = -Infinity;
    this.cursor = 0;
  }
}


/* =========================================================
   06. HIGHLIGHT ENGINE
========================================================= */

export class BroadcastHighlightEngine {

  constructor(manager) {
    this.manager = manager;
    this.highlights = [];
    this.keys = new Set();
  }

  add(type, detail = {}) {
    const elapsed = Math.max(
      0,
      number(
        detail.elapsed,
        this.manager.snapshot?.elapsed
      )
    );

    const athleteId =
      detail.athleteId || detail.id || '';

    const key = [
      type,
      athleteId,
      Math.round(elapsed * 2) / 2,
      detail.lap ?? '',
      detail.rank ?? ''
    ].join(':');

    if (this.keys.has(key)) return false;

    this.keys.add(key);

    const highlight = {
      id: makeId('bwp-highlight'),
      key,
      type,
      label: BROADCAST_EVENT_LABELS[type] || type,
      athleteId,
      athleteName: text(detail.name, 80),
      elapsed,
      start: Math.max(
        0,
        elapsed - BROADCAST_CONFIG.highlightBefore
      ),
      end: elapsed + BROADCAST_CONFIG.highlightAfter,
      description: text(
        detail.description ||
        BROADCAST_EVENT_LABELS[type] ||
        type,
        220
      ),
      importance: clamp(detail.importance ?? 1, 1, 5),
      fictional: true
    };

    this.highlights.push(highlight);

    if (
      this.highlights.length >
      BROADCAST_CONFIG.maximumHighlights
    ) {
      const removed = this.highlights.shift();
      this.keys.delete(removed.key);
    }

    this.manager.emit('highlight-added', {
      highlight: clone(highlight)
    });

    return clone(highlight);
  }

  getHighlights(options = {}) {
    const minimum = number(options.minimumImportance, 1);

    return this.highlights
      .filter(row => row.importance >= minimum)
      .slice()
      .sort((a, b) => {
        if (options.sort === 'importance') {
          return b.importance - a.importance ||
            a.elapsed - b.elapsed;
        }

        return a.elapsed - b.elapsed;
      })
      .map(clone);
  }

  getHighlight(id) {
    return this.highlights.find(row => row.id === id) || null;
  }

  reset() {
    this.highlights = [];
    this.keys.clear();
  }
}


/* =========================================================
   07. INTERMEDIATE TIMING ENGINE
========================================================= */

export class BroadcastTimingEngine {

  constructor(manager) {
    this.manager = manager;

    this.checkpoints = new Map();
    this.latestCheckpoint = null;
    this.lapRecords = [];
  }

  recordCheckpoint(detail = {}) {
    const athlete = this.manager.resolveAthlete(detail);

    const distance = optionalNumber(
      detail.checkpointDistance ??
      detail.distance ??
      detail.checkpoint?.distance
    );

    const time = optionalNumber(
      detail.splitTime ??
      detail.checkpointTime ??
      detail.time ??
      detail.checkpoint?.time
    );

    if (!athlete.id || distance == null || time == null) {
      return false;
    }

    const lap = number(detail.lap, athlete.lap || 1);

    const leg = number(detail.leg, athlete.leg || 1);

    const checkpointId = text(
      detail.checkpointId ||
      `${leg}:${lap}:${Math.round(distance)}`,
      100
    );

    if (!this.checkpoints.has(checkpointId)) {
      this.checkpoints.set(checkpointId, {
        id: checkpointId,
        distance,
        lap,
        leg,
        rows: new Map()
      });
    }

    const checkpoint =
      this.checkpoints.get(checkpointId);

    if (checkpoint.rows.has(athlete.id)) {
      return false;
    }

    checkpoint.rows.set(athlete.id, {
      id: athlete.id,
      name: athlete.name,
      country: athlete.country,
      time,
      player: athlete.player
    });

    this.latestCheckpoint = checkpointId;

    if (
      this.checkpoints.size >
      BROADCAST_CONFIG.maximumTimingRows
    ) {
      this.checkpoints.delete(
        this.checkpoints.keys().next().value
      );
    }

    return true;
  }

  getCheckpoint(id = this.latestCheckpoint) {
    const checkpoint = this.checkpoints.get(id);

    if (!checkpoint) return null;

    const rows = [...checkpoint.rows.values()]
      .sort((a, b) => a.time - b.time);

    const best = rows[0]?.time;

    return {
      id: checkpoint.id,
      distance: checkpoint.distance,
      lap: checkpoint.lap,
      leg: checkpoint.leg,
      provisional: true,
      rows: rows.map((row, index) => ({
        ...row,
        rank: index + 1,
        gap: row.time - best
      }))
    };
  }

  recordLap(detail = {}) {
    const athlete = this.manager.resolveAthlete(detail);

    const lap = number(detail.lap, athlete.lap);

    const time = optionalNumber(
      detail.lapTime ?? detail.duration
    );

    if (!athlete.id || !lap) return false;

    const key = `${athlete.id}:${detail.leg || 1}:${lap}`;

    if (this.lapRecords.some(row => row.key === key)) {
      return false;
    }

    pushLimited(
      this.lapRecords,
      {
        key,
        athleteId: athlete.id,
        name: athlete.name,
        country: athlete.country,
        lap,
        leg: detail.leg || 1,
        time
      },
      BROADCAST_CONFIG.maximumTimingRows
    );

    return true;
  }

  getLapRecords(athleteId) {
    return this.lapRecords
      .filter(row =>
        !athleteId || row.athleteId === athleteId
      )
      .map(clone);
  }

  reset() {
    this.checkpoints.clear();
    this.latestCheckpoint = null;
    this.lapRecords = [];
  }
}


/* =========================================================
   08. KOREAN AUTOMATIC COMMENTARY

   Template-based game commentary.
   Does not require external AI or API keys.
========================================================= */

export class BroadcastCommentaryEngine {

  constructor(manager) {
    this.manager = manager;

    this.enabled = true;
    this.voiceEnabled = false;

    this.volume = 0.65;

    this.history = [];

    this.current = null;

    this.lastElapsed = -Infinity;

    this.utterance = null;
  }

  createMessage(type, detail = {}) {
    const athlete =
      this.manager.resolveAthlete(detail);

    const name =
      athlete.name || '선수';

    const rank =
      detail.rank ?? athlete.rank;

    switch (type) {

      case 'assembly':
        return '선수들이 출발을 준비하고 있습니다. 오늘의 가상 경기가 곧 시작됩니다.';

      case 'race-start':
        return '경기가 시작되었습니다! 선수들의 순위 경쟁을 함께 확인하겠습니다.';

      case 'athlete-start':
        return `${name} 선수가 출발했습니다.`;

      case 'leader-change':
        return `${name} 선수가 현재 잠정 선두로 올라섰습니다!`;

      case 'rank-gain':
        return `${name} 선수의 순위가 상승했습니다. 현재 ${rank}위입니다.`;

      case 'checkpoint':
        return `${name} 선수가 중간 기록 지점을 통과했습니다.`;

      case 'lap-completed':
        return `${name} 선수가 ${detail.lap || athlete.lap || 1}번째 랩을 마쳤습니다.`;

      case 'relay-exchange':
        return '계주 구간이 교대되었습니다. 팀별 기록을 확인하겠습니다.';

      case 'rhythm-completed':
      case 'arcade-completed':
        return `${name} 선수의 가상 리듬 챌린지가 완료되었습니다.`;

      case 'athlete-finished': {
        const time =
          detail.officialTime ??
          detail.finishTime ??
          athlete.finishTime;

        return time != null
          ? `${name} 선수 완주! 현재 기록은 ${formatBroadcastTime(time)}입니다.`
          : `${name} 선수가 결승선을 통과했습니다.`;
      }

      case 'athlete-retired':
        return `${name} 선수는 이번 게임 경기를 중도 종료했습니다.`;

      case 'race-finished': {
        const winner =
          detail.result?.winner?.name ||
          detail.winner?.name;

        return winner
          ? `경기가 종료되었습니다. 이번 경기의 우승자는 ${winner} 선수입니다!`
          : '경기가 종료되었습니다. 최종 경기 결과를 확인하겠습니다.';
      }

      case 'athlete-intro':
        return `현재 중계 카메라는 ${name} 선수를 보여주고 있습니다.`;

      case 'close-race':
        return `${name} 선수가 선두권에서 경쟁하고 있습니다. 순위 변화가 이어집니다.`;

      default:
        return text(detail.message || '', 220);
    }
  }

  publish(type, detail = {}, options = {}) {
    if (!this.enabled) return false;

    const elapsed = Math.max(
      0,
      number(
        detail.elapsed,
        this.manager.snapshot?.elapsed
      )
    );

    if (
      !options.force &&
      elapsed - this.lastElapsed <
        BROADCAST_CONFIG.commentaryInterval
    ) return false;

    const message = this.createMessage(type, detail);

    if (!message) return false;

    const entry = {
      id: makeId('bwp-commentary'),
      type,
      elapsed,
      message,
      fictional: true
    };

    this.current = entry;
    this.lastElapsed = elapsed;

    pushLimited(
      this.history,
      entry,
      BROADCAST_CONFIG.maximumCommentary
    );

    this.speak(message);

    this.manager.emit('commentary', {
      commentary: clone(entry)
    });

    return clone(entry);
  }

  speak(message) {
    if (
      !this.voiceEnabled ||
      this.manager.replay.active ||
      typeof globalThis.speechSynthesis === 'undefined' ||
      typeof globalThis.SpeechSynthesisUtterance === 'undefined'
    ) return false;

    const speech = globalThis.speechSynthesis;

    // Do not interrupt audio from other game modules.

    if (speech.speaking || speech.pending) {
      return false;
    }

    try {
      const utterance =
        new SpeechSynthesisUtterance(message);

      utterance.lang = 'ko-KR';
      utterance.rate = 1.03;
      utterance.pitch = 1;
      utterance.volume = this.volume;

      const voice = speech.getVoices()
        .find(item =>
          String(item.lang).toLowerCase().startsWith('ko')
        );

      if (voice) utterance.voice = voice;

      this.utterance = utterance;

      utterance.onend = () => {
        if (this.utterance === utterance) {
          this.utterance = null;
        }
      };

      utterance.onerror = utterance.onend;

      speech.speak(utterance);

      return true;

    } catch {
      this.utterance = null;
      return false;
    }
  }

  setVoiceEnabled(enabled) {
    this.voiceEnabled = Boolean(enabled);

    return this.voiceEnabled;
  }

  setVolume(volume) {
    this.volume = clamp(volume, 0, 1);

    return this.volume;
  }

  getHistory() {
    return clone(this.history);
  }

  reset() {
    this.history = [];
    this.current = null;
    this.lastElapsed = -Infinity;
  }
}


/* =========================================================
   09. AUTOMATIC CAMERA DIRECTOR

   Camera control activates only in spectator mode.
   Normal player camera remains under player control.
========================================================= */

export class BroadcastCameraDirector {

  constructor(manager) {
    this.manager = manager;

    this.controller = manager.cameraController;

    this.enabled = false;

    this.mode = 'auto';

    this.focusId = null;
    this.followLeader = false;

    this.elapsed = 0;
    this.sequence = 0;

    this.previousMode = null;
    this.previousTarget = null;

    this.targetChanged = false;
  }

  setController(controller) {
    if (this.enabled) this.stop();

    this.controller = controller;
  }

  getActor(id) {
    if (!id) return null;

    const race = this.manager.getRace();

    const competitor = call(
      race,
      'getCompetitor',
      id
    );

    if (competitor?.actor) {
      return competitor.actor;
    }

    const player = this.manager.player;

    if (
      this.manager.snapshot?.player?.id === id &&
      player
    ) {
      return player;
    }

    return null;
  }

  start(options = {}) {
    if (
      !this.controller ||
      typeof this.controller.setMode !== 'function'
    ) return false;

    if (!this.enabled) {
      this.previousMode =
        call(this.controller, 'getMode') ||
        this.controller.mode ||
        'third';

      this.previousTarget =
        this.controller.target ||
        this.manager.player ||
        null;
    }

    this.enabled = true;

    this.mode = own(
      BROADCAST_CAMERAS,
      options.mode
    ) ? options.mode : 'auto';

    this.followLeader =
      Boolean(options.followLeader);

    this.focusId =
      options.athleteId ||
      this.manager.snapshot?.leader?.id ||
      this.manager.snapshot?.player?.id ||
      null;

    this.elapsed = 0;

    if (this.focusId) {
      this.applyTarget(this.focusId);
    }

    this.applyCamera(
      this.mode === 'auto' ? 'tv' : this.mode
    );

    return true;
  }

  applyTarget(id) {
    const actor = this.getActor(id);

    if (!actor) return false;

    if (
      typeof this.controller?.setTarget !== 'function'
    ) return false;

    const result = call(
      this.controller,
      'setTarget',
      actor
    );

    if (result === false) return false;

    this.targetChanged = true;

    this.focusId = id;

    return true;
  }

  applyCamera(mode) {
    if (!this.enabled) return false;

    if (
      mode === 'auto' ||
      !own(BROADCAST_CAMERAS, mode)
    ) return false;

    const result = call(
      this.controller,
      'setMode',
      mode
    );

    if (result === false) return false;

    this.manager.emit('camera-changed', {
      mode,
      focusId: this.focusId
    });

    return true;
  }

  setMode(mode) {
    if (!own(BROADCAST_CAMERAS, mode)) {
      return false;
    }

    this.mode = mode;

    if (this.enabled && mode !== 'auto') {
      return this.applyCamera(mode);
    }

    this.elapsed = BROADCAST_CONFIG.cameraInterval;

    return true;
  }

  focusAthlete(id) {
    if (!this.enabled) return false;

    this.followLeader = false;

    const focused = this.applyTarget(id);

    if (focused) {
      this.manager.commentary.publish(
        'athlete-intro',
        {athleteId: id},
        {force: true}
      );
    }

    return focused;
  }

  setFollowLeader(enabled) {
    this.followLeader = Boolean(enabled);

    if (
      this.enabled &&
      this.followLeader &&
      this.manager.snapshot?.leader?.id
    ) {
      this.applyTarget(
        this.manager.snapshot.leader.id
      );
    }

    return true;
  }

  update(dt, snapshot) {
    if (
      !this.enabled ||
      !snapshot ||
      this.manager.replay.active
    ) return;

    if (
      this.followLeader &&
      snapshot.leader?.id &&
      snapshot.leader.id !== this.focusId
    ) {
      this.applyTarget(snapshot.leader.id);
    }

    if (this.mode !== 'auto') return;

    this.elapsed += dt;

    if (
      this.elapsed <
      BROADCAST_CONFIG.cameraInterval
    ) return;

    this.elapsed = 0;

    const sequence = [
      'tv',
      'far',
      'drone',
      'third',
      'close',
      'aerial'
    ];

    const camera =
      sequence[this.sequence % sequence.length];

    this.sequence++;

    this.applyCamera(camera);
  }

  stop() {
    if (!this.enabled) return true;

    if (
      this.targetChanged &&
      this.previousTarget
    ) {
      call(
        this.controller,
        'setTarget',
        this.previousTarget
      );
    }

    if (this.previousMode) {
      call(
        this.controller,
        'setMode',
        this.previousMode
      );
    }

    this.enabled = false;
    this.targetChanged = false;
    this.followLeader = false;
    this.focusId = null;

    return true;
  }

  getState() {
    return {
      enabled: this.enabled,
      mode: this.mode,
      focusId: this.focusId,
      followLeader: this.followLeader,
      activeCamera:
        call(this.controller, 'getMode') ||
        this.controller?.mode ||
        null
    };
  }
}


/* =========================================================
   10. MAIN BROADCAST MANAGER
========================================================= */

export class BWPBroadcast {

  constructor(options = {}) {
    this.api = options.api || null;
    this.race = options.race || null;
    this.world = options.world || null;
    this.player = options.player || null;
    this.timing = options.timing || null;
    this.roster = options.roster || null;
    this.raceAI = options.raceAI || null;
    this.career = options.career || null;
    this.audio = options.audio || null;
    this.arcade = options.arcade || null;
    this.ui = options.ui || null;

    this.venues =
      options.venues ||
      options.venueManager ||
      null;

    this.cameraController =
      options.cameraController ||
      options.camera ||
      null;

    this.replayAdapter =
      options.replayAdapter || null;

    this.mount = options.mount || null;

    this.channelName = text(
      options.channelName ||
      BROADCAST_CONFIG.channelName,
      30
    );

    this.enabled = options.enabled !== false;

    this.layout = own(
      BROADCAST_LAYOUTS,
      options.layout
    ) ? options.layout : 'full';

    this.snapshot = null;
    this.raceId = null;

    this.previousRanks = new Map();
    this.rankChanges = new Map();

    this.previousLeader = null;

    this.processedEvents = new Set();

    this.finishResult = null;
    this.latestRhythm = null;
    this.latestRhythmUntil = 0;

    this.focusProfileId = null;

    this.profileCache = new Map();

    this.elevationCache = null;
    this.elevationCourseId = null;

    this.renderElapsed = 0;

    this.panel = null;

    this.replay = new BroadcastReplayEngine(this);

    this.highlights =
      new BroadcastHighlightEngine(this);

    this.intermediate =
      new BroadcastTimingEngine(this);

    this.commentary =
      new BroadcastCommentaryEngine(this);

    this.cameraDirector =
      new BroadcastCameraDirector(this);

    this.abortController = new AbortController();

    this.style = null;
    this.root = null;
    this.host = null;

    this.previousHostPosition = null;

    this.initialized = false;
    this.disposed = false;

    this.lastError = null;
  }

  initialize() {
    if (this.initialized || this.disposed) {
      return this;
    }

    if (typeof document !== 'undefined') {
      this.installStyles();
      this.createOverlay();
      this.bindEvents();
    }

    this.initialized = true;

    return this;
  }

  getRace() {
    return this.race || this.career?.race || null;
  }

  isRaceActive() {
    return Boolean(
      call(this.getRace(), 'isActive')
    );
  }

  setModules(options = {}) {
    for (const key of [
      'api',
      'race',
      'world',
      'player',
      'timing',
      'roster',
      'raceAI',
      'career',
      'venues',
      'audio',
      'arcade',
      'ui',
      'replayAdapter'
    ]) {
      if (own(options, key)) {
        this[key] = options[key];
      }
    }

    if (own(options, 'cameraController')) {
      this.cameraController = options.cameraController;

      this.cameraDirector.setController(
        options.cameraController
      );
    }

    this.profileCache.clear();

    this.elevationCache = null;

    return true;
  }


  /* =======================================================
     11. DOM OVERLAY
  ======================================================= */

  installStyles() {
    if (document.getElementById('bwp-broadcast-style')) {
      return;
    }

    this.style = document.createElement('style');

    this.style.id = 'bwp-broadcast-style';

    this.style.textContent = BROADCAST_STYLES;

    document.head.append(this.style);
  }

  createOverlay() {
    let host =
      typeof this.mount === 'string'
        ? document.querySelector(this.mount)
        : this.mount;

    host ||= document.getElementById('viewport');

    host ||= document.getElementById('game-canvas')
      ?.parentElement;

    if (host?.tagName === 'CANVAS') {
      host = host.parentElement;
    }

    if (!host) return false;

    this.host = host;

    if (getComputedStyle(host).position === 'static') {
      this.previousHostPosition = host.style.position;
      host.style.position = 'relative';
    }

    const root = document.createElement('section');

    root.className = 'bwp-broadcast';
    root.dataset.layout = this.layout;
    root.hidden = true;

    root.setAttribute(
      'aria-label',
      'BWP SPORTS 게임 중계'
    );

    root.innerHTML = `
      <div class="bc-top">
        <div class="bc-event">
          <strong data-bc="event-name">BWP SPORTS</strong>
          <small data-bc="event-location"></small>
        </div>

        <div class="bc-channel">
          <span class="bc-channel-name">
            ${esc(this.channelName)}
          </span>
          <span class="bc-status" data-bc="status">
            READY
          </span>
        </div>
      </div>

      <section class="bc-timing">
        <div class="bc-title" data-bc="timing-title">
          LIVE TIMING
        </div>

        <div class="bc-raceclock">
          <div>
            <span class="bc-muted">RACE TIME</span>
            <strong data-bc="clock">00:00.0</strong>
          </div>

          <span data-bc="lap">LAP 1</span>
        </div>

        <table class="bc-table">
          <thead>
            <tr>
              <th>RANK</th>
              <th>ATHLETE</th>
              <th>TIME</th>
            </tr>
          </thead>
          <tbody data-bc="leaderboard"></tbody>
        </table>
      </section>

      <section class="bc-course">
        <div class="bc-title">
          COURSE ELEVATION
        </div>
        <div data-bc="elevation"></div>
      </section>

      <section class="bc-split" data-bc="split" hidden>
        <div class="bc-title" data-bc="split-title">
          INTERMEDIATE
        </div>
        <table class="bc-table">
          <tbody data-bc="split-rows"></tbody>
        </table>
      </section>

      <section class="bc-profile" data-bc="profile" hidden>
        <div class="bc-title">ATHLETE PROFILE</div>
        <div class="bc-profile-body"
          data-bc="profile-body"></div>
      </section>

      <section class="bc-rhythm" data-bc="rhythm" hidden>
        <div class="bc-title">
          RHYTHM CHALLENGE
        </div>
        <div class="bc-rhythm-content"
          data-bc="rhythm-body"></div>
      </section>

      <div class="bc-commentary"
        data-bc="commentary"
        aria-live="off"
        hidden></div>

      <div class="bc-controls">
        ${broadcastButton('중계 설정','settings')}
        ${broadcastButton('선수 소개','profile')}
        ${broadcastButton('관전','spectator')}
        ${broadcastButton('하이라이트','highlights')}
        ${broadcastButton('리플레이','replay')}
      </div>

      <div class="bc-control-panel"
        data-bc="panel"
        hidden></div>

      <div class="bc-replay"
        data-bc="replay"
        hidden></div>
    `;

    host.append(root);

    this.root = root;

    return true;
  }

  find(name) {
    return this.root?.querySelector(
      `[data-bc="${name}"]`
    ) || null;
  }

  setText(name, value) {
    const element = this.find(name);

    if (!element) return;

    const result = String(value ?? '');

    if (element.textContent !== result) {
      element.textContent = result;
    }
  }

  setHTML(name, html) {
    const element = this.find(name);

    if (!element) return;

    // Avoid unnecessary DOM replacement.

    if (element.__bwpHTML === html) return;

    element.__bwpHTML = html;
    element.innerHTML = html;
  }

  setHidden(name, hidden) {
    const element = this.find(name);

    if (element) element.hidden = Boolean(hidden);
  }


  /* =======================================================
     12. EVENT CONNECTIONS
  ======================================================= */

  bindEvents() {
    const signal = this.abortController.signal;

    for (const type of RACE_EVENTS) {
      document.addEventListener(
        `bwp:race:${type}`,
        event => this.onRaceEvent(
          type,
          event.detail || {}
        ),
        {signal}
      );
    }

    document.addEventListener(
      'bwp:arcade:challenge-completed',
      event => {
        const detail = event.detail || {};

        this.recordRhythm(
          detail.result || detail
        );
      },
      {signal}
    );

    document.addEventListener(
      'bwp:venue:venue-loaded',
      () => {
        this.elevationCache = null;
        this.elevationCourseId = null;
        this.profileCache.clear();
      },
      {signal}
    );

    document.addEventListener(
      'bwp:screenchange',
      event => {
        const screen =
          event.detail?.screen ||
          call(this.api, 'getScreen');

        if (
          screen &&
          !['world', 'race'].includes(screen)
        ) {
          this.cameraDirector.stop();
          this.replay.stop();

          if (this.root) this.root.hidden = true;
        }
      },
      {signal}
    );

    this.root?.addEventListener(
      'click',
      event => {
        const button = event.target.closest(
          '[data-broadcast-action]'
        );

        if (!button) return;

        event.preventDefault();
        event.stopPropagation();

        this.handleAction(
          button.dataset.broadcastAction,
          button.dataset
        );
      },
      {signal}
    );

    this.root?.addEventListener(
      'change',
      event => {
        const target = event.target;

        const key = target.dataset.broadcastSetting;

        if (!key) return;

        const value = target.value;

        switch (key) {

          case 'layout':
            this.setLayout(value);
            break;

          case 'camera':
            this.cameraDirector.setMode(value);
            break;

          case 'focus':
            this.setFocusAthlete(value);
            break;

          case 'voice':
            this.commentary.setVoiceEnabled(
              value === 'on'
            );
            break;

          case 'commentary':
            this.commentary.enabled =
              value === 'on';
            break;

          case 'replaySpeed':
            this.replay.setSpeed(Number(value));
            break;
        }

        this.render();
      },
      {signal}
    );

    this.root?.addEventListener(
      'input',
      event => {
        const target = event.target;

        if (target.dataset.broadcastSeek !== undefined) {
          this.replay.seek(
            Number(target.value)
          );

          this.renderReplay();
        }
      },
      {signal}
    );
  }


  /* =======================================================
     13. RACE SESSION MANAGEMENT
  ======================================================= */

  beginRace(info = {}) {
    const id = text(
      info.raceId ||
      info.id ||
      this.getRace()?.id ||
      makeId('bwp-race'),
      180
    );

    if (id === this.raceId) return false;

    this.resetSession();

    this.raceId = id;

    this.snapshot = normalizeBroadcastSnapshot({
      ...info,
      id
    });

    this.emit('broadcast-started', {
      raceId: id,
      eventName: this.snapshot.eventName
    });

    return true;
  }

  resetSession() {
    this.replay.reset();

    this.highlights.reset();

    this.intermediate.reset();

    this.commentary.reset();

    this.previousRanks.clear();

    this.rankChanges.clear();

    this.previousLeader = null;

    this.processedEvents.clear();

    this.profileCache.clear();

    this.finishResult = null;
    this.latestRhythm = null;
    this.latestRhythmUntil = 0;

    this.focusProfileId = null;

    this.snapshot = null;
    this.raceId = null;

    this.panel = null;

    return true;
  }

  acceptSnapshot(raw) {
    if (!raw || typeof raw !== 'object') {
      return false;
    }

    const next = normalizeBroadcastSnapshot(raw);

    if (next.id && next.id !== this.raceId) {
      this.beginRace(next);
    }

    this.snapshot = next;

    if (
      ['racing', 'finished'].includes(next.phase) ||
      this.isRaceActive()
    ) {
      this.replay.record(next);
      this.detectRankChanges(next);
    }

    return true;
  }


  /* =======================================================
     14. ATHLETE RESOLUTION
  ======================================================= */

  resolveAthlete(detail = {}) {
    const source =
      detail.athlete ||
      detail.competitor ||
      detail.playerState ||
      detail;

    const id = text(
      detail.athleteId ||
      detail.competitorId ||
      source.id,
      150
    );

    const row =
      this.snapshot?.rows.find(
        entry => entry.id === id
      ) || {};

    return normalizeBroadcastAthlete({
      ...row,
      ...source,
      id,
      name:
        source.name ||
        detail.athleteName ||
        row.name ||
        'BWP Athlete',
      country:
        source.country ||
        row.country ||
        ''
    });
  }

  getAthleteProfile(id) {
    if (!id) return null;

    if (this.profileCache.has(id)) {
      return this.profileCache.get(id);
    }

    const row = this.snapshot?.rows.find(
      entry => entry.id === id
    );

    let athlete = call(
      this.roster,
      'getAthlete',
      id,
      {includeContracts: false}
    );

    if (!athlete && row?.player) {
      athlete = call(this.career, 'getProfile');
    }

    if (!athlete) {
      athlete = call(
        this.raceAI,
        'getAthlete',
        id
      );
    }

    if (!athlete && !row) return null;

    const profile = {
      id,
      name: text(athlete?.name || row?.name, 80),
      country: athlete?.country || row?.country,
      age: athlete?.age ?? null,
      team: text(athlete?.team || '미소속', 100),
      overall:
        athlete?.overall ??
        athlete?.attributes?.overall ??
        row?.rating ??
        null,
      potential:
        athlete?.potential ??
        athlete?.attributes?.potential ??
        null,
      style: text(
        athlete?.styleName ||
        athlete?.style ||
        '미정',
        80
      ),
      wins:
        athlete?.statistics?.wins ??
        athlete?.stats?.wins ??
        null,
      fictional: true
    };

    this.profileCache.set(id, profile);

    return profile;
  }


  /* =======================================================
     15. LIVE RANK CHANGE DETECTION
  ======================================================= */

  detectRankChanges(snapshot) {
    const elapsed = snapshot.elapsed;

    const leader = snapshot.leader;

    if (
      leader &&
      this.previousLeader &&
      leader.id !== this.previousLeader
    ) {
      this.highlights.add('leader-change', {
        athleteId: leader.id,
        name: leader.name,
        elapsed,
        rank: 1,
        importance: 4,
        description:
          `${leader.name} 선수 잠정 선두 교체`
      });

      this.commentary.publish(
        'leader-change',
        {
          athleteId: leader.id,
          elapsed
        }
      );
    }

    if (leader?.id) {
      this.previousLeader = leader.id;
    }

    for (const row of snapshot.rows) {
      if (
        row.rank == null ||
        row.status === 'waiting'
      ) continue;

      const previous =
        this.previousRanks.get(row.id);

      if (
        previous != null &&
        previous !== row.rank
      ) {
        const difference = previous - row.rank;

        this.rankChanges.set(row.id, {
          difference,
          until: elapsed + 5
        });

        if (difference >= 3 || (
          row.player && difference >= 1
        )) {
          this.highlights.add('rank-gain', {
            athleteId: row.id,
            name: row.name,
            elapsed,
            rank: row.rank,
            importance: row.player ? 3 : 2,
            description:
              `${row.name} 선수 ${previous}위 → ${row.rank}위`
          });

          this.commentary.publish(
            'rank-gain',
            {
              athleteId: row.id,
              elapsed,
              rank: row.rank
            }
          );
        }
      }

      this.previousRanks.set(
        row.id,
        row.rank
      );
    }

    for (const [id, change] of this.rankChanges) {
      if (change.until < elapsed) {
        this.rankChanges.delete(id);
      }
    }
  }


  /* =======================================================
     16. RACE EVENT HANDLER
  ======================================================= */

  onRaceEvent(type, detail = {}) {
    if (
      typeof type === 'object' &&
      type !== null
    ) {
      detail = type;
      type = detail.type;
    }

    if (!type) return false;

    const raceId =
      detail.raceId ||
      this.getRace()?.id ||
      this.raceId;

    if (
      raceId &&
      this.raceId &&
      raceId !== this.raceId &&
      type !== 'assembly' &&
      type !== 'race-start'
    ) return false;

    if (
      !this.raceId ||
      (
        raceId &&
        raceId !== this.raceId
      )
    ) {
      this.beginRace({
        ...detail,
        raceId
      });
    }

    const athlete = this.resolveAthlete(detail);

    const elapsed = number(
      detail.elapsed,
      this.snapshot?.elapsed
    );

    const eventKey = [
      type,
      raceId,
      athlete.id,
      Math.round(elapsed * 10),
      detail.lap ?? '',
      detail.leg ?? '',
      detail.checkpointId ??
        detail.checkpointDistance ??
        detail.distance ??
        '',
      detail.result?.challengeId ?? ''
    ].join(':');

    if (this.processedEvents.has(eventKey)) {
      return false;
    }

    this.processedEvents.add(eventKey);

    if (
      this.processedEvents.size >
      BROADCAST_CONFIG.maximumProcessedEvents
    ) {
      this.processedEvents.delete(
        this.processedEvents.values().next().value
      );
    }

    switch (type) {

      case 'assembly':
        this.commentary.publish(
          type,
          {...detail, elapsed},
          {force: true}
        );
        break;

      case 'race-start':
        this.commentary.publish(
          type,
          {...detail, elapsed},
          {force: true}
        );

        this.highlights.add(type, {
          elapsed,
          importance: 2
        });

        break;

      case 'athlete-start':
        if (athlete.player) {
          this.commentary.publish(
            type,
            {...detail, elapsed}
          );
        }
        break;

      case 'checkpoint':
        this.intermediate.recordCheckpoint(detail);

        if (athlete.player) {
          this.commentary.publish(
            type,
            {...detail, elapsed}
          );
        }
        break;

      case 'lap-completed':
        this.intermediate.recordLap(detail);

        if (athlete.player || athlete.rank === 1) {
          this.highlights.add(type, {
            athleteId: athlete.id,
            name: athlete.name,
            elapsed,
            lap: detail.lap,
            importance: 2
          });

          this.commentary.publish(
            type,
            {...detail, elapsed}
          );
        }
        break;

      case 'relay-exchange':
        this.highlights.add(type, {
          athleteId: athlete.id,
          name: athlete.name,
          elapsed,
          importance: 3
        });

        this.commentary.publish(
          type,
          {...detail, elapsed}
        );
        break;

      case 'rhythm-completed':
      case 'arcade-completed':
        this.recordRhythm(
          detail.result || detail
        );
        break;

      case 'athlete-finished':
        if (
          athlete.player ||
          athlete.rank === 1 ||
          detail.rank === 1
        ) {
          this.highlights.add(type, {
            athleteId: athlete.id,
            name: athlete.name,
            elapsed,
            importance: 4,
            description:
              `${athlete.name} 선수 결승선 통과`
          });
        }

        this.commentary.publish(
          type,
          {...detail, elapsed},
          {force: athlete.player}
        );
        break;

      case 'athlete-retired':
        if (athlete.player) {
          this.commentary.publish(
            type,
            {...detail, elapsed},
            {force: true}
          );
        }
        break;

      case 'race-finished':
        return this.finishRace(
          detail.result ||
          call(this.getRace(), 'getResults') ||
          detail
        );
    }

    return true;
  }


  /* =======================================================
     17. ABSTRACT RHYTHM CHALLENGE GRAPHICS
  ======================================================= */

  recordRhythm(result = {}) {
    if (
      result.challengeType &&
      result.challengeType !== 'abstract-rhythm'
    ) return false;

    if (
      result.raceId &&
      this.raceId &&
      result.raceId !== this.raceId
    ) return false;

    if (
      result.perfect == null &&
      result.good == null &&
      result.miss == null
    ) return false;

    const athlete = this.resolveAthlete(result);

    const perfect = Math.round(
      clamp(result.perfect, 0, 5)
    );

    const good = Math.round(
      clamp(result.good, 0, 5)
    );

    const miss = Math.round(
      clamp(result.miss, 0, 5)
    );

    const elapsed = number(
      this.snapshot?.elapsed
    );

    const entry = {
      athleteId: athlete.id,
      athleteName: athlete.name,
      perfect,
      good,
      miss,
      score: optionalNumber(result.score),
      elapsed,
      fictional: true
    };

    const previous = this.latestRhythm;

    if (
      previous &&
      previous.athleteId === entry.athleteId &&
      previous.perfect === perfect &&
      previous.good === good &&
      previous.miss === miss &&
      previous.score === entry.score &&
      Math.abs(previous.elapsed - elapsed) < 2
    ) return false;

    this.latestRhythm = entry;

    this.latestRhythmUntil = elapsed + 9;

    if (
      athlete.player ||
      perfect >= 4
    ) {
      this.highlights.add('rhythm-completed', {
        athleteId: athlete.id,
        name: athlete.name,
        elapsed,
        importance: 2,
        description:
          `가상 리듬게임 P ${perfect} / G ${good} / M ${miss}`
      });
    }

    this.commentary.publish(
      'rhythm-completed',
      {
        athleteId: athlete.id,
        elapsed
      }
    );

    return true;
  }


  /* =======================================================
     18. FINISH / FINAL CLASSIFICATION
  ======================================================= */

  finishRace(result = {}) {
    const id = text(
      result.raceId ||
      result.id ||
      this.raceId,
      180
    );

    if (
      this.finishResult &&
      this.finishResult.id === id
    ) return false;

    const elapsed = number(
      this.snapshot?.elapsed
    );

    this.finishResult = {
      id,
      eventName:
        result.eventName ||
        this.snapshot?.eventName ||
        'BWP',
      winner: clone(result.winner || null),
      rows: arr(result.rows)
        .map(normalizeBroadcastAthlete),
      elapsed,
      fictional: true
    };

    const finalSnapshot =
      call(this.getRace(), 'getSnapshot');

    if (finalSnapshot) {
      this.acceptSnapshot(finalSnapshot);
    }

    if (
      this.snapshot &&
      this.finishResult.rows.length
    ) {
      const final = normalizeBroadcastSnapshot({
        ...this.snapshot,
        leaderboard: this.finishResult.rows.map(row => ({
          ...row,
          speedKmh: row.speed
        })),
        phase: 'finished'
      });

      this.snapshot = final;

      this.replay.record(final, true);
    }

    this.highlights.add('race-finished', {
      elapsed,
      importance: 5,
      description: result.winner?.name
        ? `최종 우승: ${result.winner.name}`
        : '공식 게임 경기 종료'
    });

    this.commentary.publish(
      'race-finished',
      {
        elapsed,
        result
      },
      {force: true}
    );

    this.cameraDirector.stop();

    this.emit('broadcast-finished', {
      report: this.getBroadcastReport()
    });

    this.render();

    return true;
  }


  /* =======================================================
     19. SPECTATOR MODE
  ======================================================= */

  startSpectatorMode(options = {}) {
    if (!this.snapshot) return false;

    // Active player control is not silently replaced.
    // The game core must explicitly authorize spectators
    // when a playable race is still running.

    const activePlayer =
      this.snapshot.player &&
      this.snapshot.player.status === 'racing';

    if (
      activePlayer &&
      this.isRaceActive() &&
      options.allowActivePlayer !== true
    ) {
      this.lastError =
        '직접 플레이 중에는 관전 카메라로 변경할 수 없습니다.';

      return false;
    }

    const started = this.cameraDirector.start({
      mode: options.mode || 'auto',
      athleteId: options.athleteId,
      followLeader: options.followLeader !== false
    });

    if (!started) {
      this.lastError =
        '카메라 엔진이 연결되지 않았습니다.';

      return false;
    }

    this.lastError = null;

    this.render();

    return true;
  }

  stopSpectatorMode() {
    this.cameraDirector.stop();

    this.render();

    return true;
  }

  setFocusAthlete(id) {
    if (!this.getAthleteProfile(id)) {
      return false;
    }

    this.focusProfileId = id;

    if (this.cameraDirector.enabled) {
      this.cameraDirector.focusAthlete(id);
    }

    this.renderProfile();

    return true;
  }

  setCameraMode(mode) {
    return this.cameraDirector.setMode(mode);
  }


  /* =======================================================
     20. ELEVATION GRAPH ENGINE
  ======================================================= */

  getElevationData() {
    const info =
      call(this.venues, 'getCourseInfo') ||
      call(this.world, 'getCourseInfo') ||
      this.world?.course;

    const key =
      info?.id ||
      this.snapshot?.courseId ||
      '';

    if (
      this.elevationCache &&
      this.elevationCourseId === key
    ) return this.elevationCache;

    const data =
      call(this.venues, 'getElevationProfile', 100) ||
      call(this.world, 'getElevationProfile', 100) ||
      [];

    const points = arr(data)
      .slice(0, 500)
      .map((row, index) => ({
        distance: number(row.distance, index),
        elevation: number(
          row.elevation ??
          row.height ??
          row.position?.y
        )
      }));

    this.elevationCache = points;
    this.elevationCourseId = key;

    return points;
  }

  buildElevationSVG(snapshot) {
    const points = this.getElevationData();

    if (points.length < 2) {
      return `
        <p class="bc-muted" style="padding:12px">
          가상 코스 고도 데이터 없음
        </p>
      `;
    }

    const width = 300;
    const height = 140;

    const left = 31;
    const right = 12;
    const top = 16;
    const bottom = 26;

    const minimum = Math.min(
      ...points.map(row => row.elevation)
    );

    const maximum = Math.max(
      minimum + 1,
      ...points.map(row => row.elevation)
    );

    const courseLength = Math.max(
      1,
      points.at(-1).distance
    );

    const x = distance =>
      left +
      distance / courseLength *
      (width - left - right);

    const y = elevation =>
      top +
      (1 - (elevation - minimum) /
        (maximum - minimum)) *
      (height - top - bottom);

    const line = points.map((row, index) =>
      `${index === 0 ? 'M' : 'L'} ` +
      `${x(row.distance)} ${y(row.elevation)}`
    ).join(' ');

    const floor = height - bottom;

    const area =
      `${line} L ${x(courseLength)} ${floor} ` +
      `L ${left} ${floor} Z`;

    const athlete =
      snapshot.rows.find(row =>
        row.id === this.cameraDirector.focusId
      ) ||
      snapshot.player ||
      snapshot.leader;

    const position = athlete
      ? (
          athlete.distance % courseLength +
          courseLength
        ) % courseLength
      : 0;

    const nearest = points.reduce(
      (best, row) =>
        Math.abs(row.distance - position) <
        Math.abs(best.distance - position)
          ? row : best,
      points[0]
    );

    const markerX = x(nearest.distance);
    const markerY = y(nearest.elevation);

    const labels = [0, 0.5, 1]
      .map(fraction => {
        const distance = courseLength * fraction;

        return `
          <text
            x="${x(distance)}"
            y="${height - 7}"
            font-size="9"
            fill="#a3bad1"
            text-anchor="${fraction === 0
              ? 'start'
              : fraction === 1
                ? 'end'
                : 'middle'}"
          >${(distance / 1000).toFixed(1)} km</text>
        `;
      }).join('');

    return `
      <svg
        viewBox="0 0 ${width} ${height}"
        role="img"
        aria-label="창작 스키 코스 고도 그래프"
      >
        <line x1="${left}" y1="${floor}"
          x2="${width-right}" y2="${floor}"
          stroke="#526b82"/>

        <path d="${area}" fill="#347bb7"
          fill-opacity=".24"/>

        <path d="${line}" fill="none"
          stroke="#80caff"
          stroke-width="2.2"/>

        <line
          x1="${markerX}" y1="${top}"
          x2="${markerX}" y2="${floor}"
          stroke="#ffd07a"
          stroke-dasharray="3 3"
        />

        <circle cx="${markerX}" cy="${markerY}"
          r="4" fill="#ffd07a"/>

        <text x="3" y="${top + 4}"
          font-size="9" fill="#a3bad1">
          ${Math.round(maximum)}m
        </text>

        <text x="3" y="${floor}"
          font-size="9" fill="#a3bad1">
          ${Math.round(minimum)}m
        </text>

        ${labels}
      </svg>
    `;
  }


  /* =======================================================
     21. LEADERBOARD GRAPHICS
  ======================================================= */

  buildLeaderboard(rows, replay = false) {
    const focus =
      this.cameraDirector.focusId;

    return arr(rows)
      .slice(0, 10)
      .map((row, index) => {

        const change = !replay
          ? this.rankChanges.get(row.id)
          : null;

        const changeHTML = change
          ? `
            <small class="${change.difference > 0
              ? 'bc-rank-up'
              : 'bc-rank-down'}">
              ${change.difference > 0 ? '▲' : '▼'}
              ${Math.abs(change.difference)}
            </small>
          `
          : '';

        let time;

        if (row.status === 'finished') {
          time = formatBroadcastTime(
            row.finishTime
          );

        } else if (
          ['dnf', 'dns', 'dsq'].includes(row.status)
        ) {
          time = row.status.toUpperCase();

        } else {
          time = formatBroadcastGap(
            row.gap,
            row.rank
          );
        }

        return `
          <tr class="${row.player ? 'player' : ''}
            ${focus === row.id ? 'focused' : ''}">
            <td>
              ${esc(row.rank ?? '—')}
              ${changeHTML}
            </td>

            <td title="${esc(row.name)}">
              ${esc(BROADCAST_FLAGS[row.country] || '')}
              ${esc(row.name)}
            </td>

            <td>${esc(time)}</td>
          </tr>
        `;
      }).join('');
  }

  renderTiming(snapshot) {
    this.setText(
      'clock',
      formatBroadcastTime(snapshot.elapsed)
    );

    const focus =
      snapshot.rows.find(row =>
        row.id === this.cameraDirector.focusId
      ) ||
      snapshot.player ||
      snapshot.leader;

    this.setText(
      'lap',
      `LAP ${focus?.lap || 1}/${snapshot.laps || 1}`
    );

    this.setText(
      'timing-title',
      snapshot.phase === 'finished'
        ? 'FINAL RESULTS'
        : snapshot.rankingProvisional
          ? 'PROVISIONAL TIMING'
          : 'LIVE TIMING'
    );

    this.setHTML(
      'leaderboard',
      this.buildLeaderboard(snapshot.rows)
    );
  }


  /* =======================================================
     22. INTERMEDIATE GRAPHICS
  ======================================================= */

  renderIntermediate() {
    const checkpoint =
      this.intermediate.getCheckpoint();

    this.setHidden('split', !checkpoint);

    if (!checkpoint) return;

    this.setText(
      'split-title',
      `SPLIT · ${(checkpoint.distance / 1000).toFixed(2)} km`
    );

    this.setHTML(
      'split-rows',
      checkpoint.rows.slice(0, 5)
        .map(row => `
          <tr>
            <td>${esc(row.rank)}</td>
            <td>${esc(BROADCAST_FLAGS[row.country] || '')}
              ${esc(row.name)}</td>
            <td>${esc(
              row.rank === 1
                ? formatBroadcastTime(row.time)
                : formatBroadcastGap(row.gap,row.rank)
            )}</td>
          </tr>
        `).join('')
    );
  }


  /* =======================================================
     23. ATHLETE INTRODUCTION GRAPHICS
  ======================================================= */

  renderProfile() {
    const id =
      this.focusProfileId ||
      this.cameraDirector.focusId;

    const profile =
      this.getAthleteProfile(id);

    this.setHidden('profile', !profile);

    if (!profile) return;

    const row = this.snapshot?.rows.find(
      athlete => athlete.id === id
    );

    this.setHTML('profile-body', `
      <div class="bc-muted">
        ${esc(BROADCAST_FLAGS[profile.country] || '')}
        ${esc(profile.country || '')}
      </div>

      <div class="bc-profile-name">
        ${esc(profile.name)}
      </div>

      <div class="bc-muted">
        ${esc(profile.team)}
        · ${esc(profile.style)}
      </div>

      <div class="bc-profile-grid">
        <div>
          <span class="bc-muted">OVR</span>
          <strong>${esc(profile.overall ?? '—')}</strong>
        </div>

        <div>
          <span class="bc-muted">POT</span>
          <strong>${esc(profile.potential ?? '—')}</strong>
        </div>

        <div>
          <span class="bc-muted">RANK</span>
          <strong>${esc(row?.rank ?? '—')}</strong>
        </div>
      </div>

      ${broadcastButton('닫기','close-profile')}
    `);
  }


  /* =======================================================
     24. RHYTHM GRAPHICS
  ======================================================= */

  renderRhythm() {
    const result = this.latestRhythm;

    const elapsed =
      this.snapshot?.elapsed || 0;

    const visible = Boolean(
      result &&
      elapsed <= this.latestRhythmUntil
    );

    this.setHidden('rhythm', !visible);

    if (!visible) return;

    this.setHTML('rhythm-body', `
      <strong>${esc(result.athleteName)}</strong>

      <div class="bc-rhythm-results">
        <div>
          PERFECT
          <strong style="color:#88d6b2">
            ${result.perfect}
          </strong>
        </div>
        <div>
          GOOD
          <strong style="color:#8dc6fa">
            ${result.good}
          </strong>
        </div>
        <div>
          MISS
          <strong style="color:#e2a0a0">
            ${result.miss}
          </strong>
        </div>
      </div>

      <div class="bc-muted">
        게임 점수 ${esc(result.score ?? '—')}
      </div>
    `);
  }


  /* =======================================================
     25. COMMENTARY GRAPHICS
  ======================================================= */

  renderCommentary() {
    const current =
      this.commentary.current;

    const visible = Boolean(
      this.commentary.enabled &&
      current &&
      !this.replay.active
    );

    this.setHidden('commentary', !visible);

    if (!visible) return;

    this.setText(
      'commentary',
      `BWP 해설 | ${current.message}`
    );
  }


  /* =======================================================
     26. BROADCAST SETTINGS PANEL
  ======================================================= */

  showPanel(name) {
    this.panel =
      this.panel === name ? null : name;

    this.renderPanel();
  }

  renderPanel() {
    this.setHidden('panel', !this.panel);

    if (!this.panel) return;

    const options = (source, selected) =>
      Object.entries(source)
        .map(([id, name]) => `
          <option value="${esc(id)}"
            ${id === selected ? 'selected' : ''}>
            ${esc(name)}
          </option>
        `).join('');

    if (this.panel === 'settings') {
      this.setHTML('panel', `
        <h3>중계 설정</h3>

        <label>
          방송 그래픽

          <select data-broadcast-setting="layout">
            ${options(BROADCAST_LAYOUTS,this.layout)}
          </select>
        </label>

        <label>
          카메라 모드

          <select data-broadcast-setting="camera">
            ${options(
              BROADCAST_CAMERAS,
              this.cameraDirector.mode
            )}
          </select>
        </label>

        <label>
          한국어 해설

          <select data-broadcast-setting="commentary">
            ${options(
              {on:'사용',off:'사용 안 함'},
              this.commentary.enabled?'on':'off'
            )}
          </select>
        </label>

        <label>
          한국어 음성 해설

          <select data-broadcast-setting="voice">
            ${options(
              {on:'사용',off:'사용 안 함'},
              this.commentary.voiceEnabled?'on':'off'
            )}
          </select>
        </label>

        <p class="bc-muted">
          카메라 자동 전환은 관전 모드에서만 적용됩니다.
          음성 출력은 기기의 한국어 음성 지원에 따라 달라집니다.
        </p>

        ${broadcastButton('닫기','close-panel')}
      `);

      return;
    }

    if (this.panel === 'spectator') {
      const rows = this.snapshot?.rows || [];

      this.setHTML('panel', `
        <h3>관전 모드</h3>

        <p class="bc-muted">
          ${this.cameraDirector.enabled
            ? '관전 중'
            : '관전 카메라 비활성화'}
        </p>

        <label>
          선수 선택

          <select data-broadcast-setting="focus">
            <option value="">선수 선택</option>

            ${rows.map(row => `
              <option value="${esc(row.id)}"
                ${row.id === (
                  this.cameraDirector.focusId ||
                  this.focusProfileId
                ) ? 'selected' : ''}>
                ${esc(row.rank ?? '—')}위
                ${esc(row.name)}
              </option>
            `).join('')}
          </select>
        </label>

        ${broadcastButton(
          '자동 관전 시작',
          'spectator-start'
        )}

        ${broadcastButton(
          '선두 추적',
          'follow-leader'
        )}

        ${broadcastButton(
          '관전 종료',
          'spectator-stop'
        )}

        ${broadcastButton('닫기','close-panel')}

        ${this.lastError
          ? `<p class="bc-muted">${esc(this.lastError)}</p>`
          : ''}
      `);

      return;
    }

    if (this.panel === 'highlights') {
      const highlights =
        this.highlights.getHighlights()
          .slice(-30)
          .reverse();

      this.setHTML('panel', `
        <h3>경기 하이라이트</h3>

        ${highlights.length
          ? highlights.map(row => `
            <div class="bc-highlight">
              <strong>
                ${esc(row.label)}
              </strong>

              <small class="bc-muted">
                ${esc(formatBroadcastTime(row.elapsed))}
              </small>

              <p>${esc(row.description)}</p>

              ${broadcastButton(
                '기록 리플레이',
                'highlight-replay',
                {'highlight-id':row.id}
              )}
            </div>
          `).join('')
          : '<p class="bc-muted">하이라이트가 없습니다.</p>'}

        ${broadcastButton('닫기','close-panel')}
      `);
    }
  }


  /* =======================================================
     27. REPLAY GRAPHICS
  ======================================================= */

  renderReplay() {
    const replay = this.replay.getState();

    this.setHidden('replay', !replay.active);

    if (!replay.active) return;

    const root = this.find('replay');

    if (!root) return;

    // Keep the range input mounted while replay runs.

    if (!root.querySelector('[data-replay-time]')) {
      root.innerHTML = `
        <h3>REPLAY</h3>

        <p class="bc-muted"
          data-replay-description></p>

        <strong data-replay-time></strong>

        <input type="range"
          data-broadcast-seek
          aria-label="리플레이 재생 위치"
          step="0.1"
        />

        <table class="bc-table">
          <thead>
            <tr>
              <th>RANK</th>
              <th>ATHLETE</th>
              <th>TIME</th>
            </tr>
          </thead>
          <tbody data-replay-rows></tbody>
        </table>

        <div class="bc-replay-actions">
          ${broadcastButton('재생/정지','replay-pause')}
          ${broadcastButton('-5초','replay-back')}
          ${broadcastButton('+5초','replay-forward')}
          ${broadcastButton('LIVE 복귀','replay-stop')}

          <select
            data-broadcast-setting="replaySpeed"
            aria-label="리플레이 재생 속도"
          >
            ${BROADCAST_CONFIG.replaySpeeds.map(speed => `
              <option value="${speed}">
                ${speed}×
              </option>
            `).join('')}
          </select>
        </div>
      `;
    }

    root.querySelector(
      '[data-replay-description]'
    ).textContent = replay.native
      ? '연결된 3D 리플레이'
      : '저장된 게임 경기 데이터 재생';

    root.querySelector(
      '[data-replay-time]'
    ).textContent =
      `${formatBroadcastTime(replay.cursor)} / ` +
      `${formatBroadcastTime(replay.end)}`;

    const slider = root.querySelector(
      '[data-broadcast-seek]'
    );

    slider.min = replay.start;
    slider.max = replay.end;
    slider.value = replay.cursor;

    root.querySelector(
      '[data-broadcast-setting="replaySpeed"]'
    ).value = String(replay.speed);

    root.querySelector(
      '[data-replay-rows]'
    ).innerHTML = this.buildLeaderboard(
      replay.frame?.rows || [],
      true
    );
  }


  /* =======================================================
     28. BROADCAST RENDER LOOP
  ======================================================= */

  render() {
    if (!this.root || this.disposed) return;

    const screen = call(this.api, 'getScreen');

    const supportedScreen =
      !screen ||
      screen === 'world' ||
      screen === 'race';

    const visible =
      this.enabled &&
      supportedScreen &&
      Boolean(this.snapshot);

    this.root.hidden = !visible;

    if (!visible) return;

    this.root.dataset.layout = this.layout;

    const snapshot = this.snapshot;

    const venue = call(
      this.venues,
      'getCurrentVenue'
    );

    this.setText(
      'event-name',
      snapshot.eventName
    );

    this.setText(
      'event-location',
      [
        BROADCAST_FLAGS[venue?.country] || '',
        venue?.name || snapshot.courseName,
        BROADCAST_FORMATS[snapshot.format] ||
          snapshot.format
      ].filter(Boolean).join(' · ')
    );

    const status = this.find('status');

    const replay = this.replay.active;

    const live =
      !replay &&
      ['racing','countdown','assembly']
        .includes(snapshot.phase);

    if (status) {
      status.textContent = replay
        ? 'REPLAY'
        : live
          ? 'LIVE'
          : snapshot.phase === 'finished'
            ? 'FINAL'
            : 'READY';

      status.className =
        'bc-status' +
        (replay ? ' replay' : live ? ' live' : '');
    }

    this.renderTiming(snapshot);

    this.setHTML(
      'elevation',
      this.buildElevationSVG(snapshot)
    );

    this.renderIntermediate();

    this.renderProfile();

    this.renderRhythm();

    this.renderCommentary();

    this.renderPanel();

    this.renderReplay();
  }


  /* =======================================================
     29. MAIN UPDATE LOOP
  ======================================================= */

  update(dt, frame = {}) {
    if (this.disposed) return;

    if (typeof dt === 'object') {
      frame = dt;
      dt = number(frame.dt, 1 / 60);
    }

    dt = clamp(
      number(dt, 1 / 60),
      0,
      0.25
    );

    const raw =
      frame.raceSnapshot ||
      frame.snapshot ||
      (
        frame.leaderboard
          ? frame
          : call(this.getRace(), 'getSnapshot')
      );

    if (raw) {
      this.acceptSnapshot(raw);
    }

    if (!frame.paused) {
      this.cameraDirector.update(
        dt,
        this.snapshot
      );
    }

    // Data replay remains independent of the live race.

    this.replay.update(dt);

    this.renderElapsed += dt;

    if (
      this.renderElapsed >=
      BROADCAST_CONFIG.refreshInterval
    ) {
      this.renderElapsed = 0;

      this.render();
    }
  }

  updateRace(snapshot, dt = 1 / 60) {
    return this.update(
      dt,
      {raceSnapshot:snapshot}
    );
  }

  updateFromRace(dt = 1 / 60) {
    return this.update(dt);
  }


  /* =======================================================
     30. ACTION ROUTER
  ======================================================= */

  handleAction(action, context = {}) {
    const data =
      context.dataset ||
      context.data ||
      context;

    action = String(action)
      .replace(/^broadcast-/, '');

    switch (action) {

      case 'settings':
        this.showPanel('settings');
        return true;

      case 'spectator':
        this.showPanel('spectator');
        return true;

      case 'highlights':
        this.showPanel('highlights');
        return true;

      case 'close-panel':
        this.panel = null;
        this.renderPanel();
        return true;

      case 'profile': {
        const id =
          this.focusProfileId ||
          this.cameraDirector.focusId ||
          this.snapshot?.player?.id ||
          this.snapshot?.leader?.id;

        return this.setFocusAthlete(id);
      }

      case 'close-profile':
        this.focusProfileId = null;
        this.setHidden('profile', true);
        return true;

      case 'spectator-start': {
        const success = this.startSpectatorMode({
          athleteId:
            this.focusProfileId ||
            this.snapshot?.leader?.id,
          followLeader: true
        });

        this.renderPanel();

        return success;
      }

      case 'spectator-stop':
        return this.stopSpectatorMode();

      case 'follow-leader':
        return this.cameraDirector.setFollowLeader(true);

      case 'camera':
        return this.setCameraMode(data.mode);

      case 'focus':
        return this.setFocusAthlete(data.athleteId);

      case 'layout':
        return this.setLayout(data.layout);

      case 'replay': {
        const range = this.replay.getRange();

        if (!range) return false;

        const success = this.replay.start({
          start: Math.max(
            range.start,
            range.end - 30
          ),
          end: range.end
        });

        this.render();

        return success;
      }

      case 'highlight-replay': {
        const highlight = this.highlights.getHighlight(
          data.highlightId
        );

        const success =
          this.replay.startHighlight(highlight);

        if (success) this.panel = null;

        this.render();

        return success;
      }

      case 'replay-pause':
        this.replay.setPaused(
          !this.replay.paused
        );

        return true;

      case 'replay-back':
        return this.replay.seek(
          this.replay.cursor - 5
        );

      case 'replay-forward':
        return this.replay.seek(
          this.replay.cursor + 5
        );

      case 'replay-stop':
        this.replay.stop();
        this.render();
        return true;

      case 'replay-speed':
        return this.replay.setSpeed(
          Number(data.speed)
        );

      case 'toggle':
        return this.setEnabled(!this.enabled);

      default:
        return false;
    }
  }


  /* =======================================================
     31. PUBLIC BROADCAST CONTROLS
  ======================================================= */

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);

    if (!this.enabled) {
      this.cameraDirector.stop();
      this.replay.stop();
    }

    this.render();

    return true;
  }

  setLayout(layout) {
    if (!own(BROADCAST_LAYOUTS, layout)) {
      return false;
    }

    this.layout = layout;

    this.render();

    return true;
  }

  setChannelName(name) {
    this.channelName =
      text(name, 30) ||
      BROADCAST_CONFIG.channelName;

    const element = this.root?.querySelector(
      '.bc-channel-name'
    );

    if (element) {
      element.textContent = this.channelName;
    }

    return true;
  }

  applySettings(settings = {}) {
    if (settings.broadcastEnabled != null) {
      this.setEnabled(settings.broadcastEnabled);
    }

    if (settings.broadcastLayout) {
      this.setLayout(settings.broadcastLayout);
    }

    if (settings.broadcastVoice != null) {
      this.commentary.setVoiceEnabled(
        settings.broadcastVoice
      );
    }

    if (settings.broadcastCommentary != null) {
      this.commentary.enabled = Boolean(
        settings.broadcastCommentary
      );
    }

    if (settings.commentaryVolume != null) {
      this.commentary.setVolume(
        settings.commentaryVolume
      );
    }

    if (settings.broadcastCamera) {
      this.setCameraMode(
        settings.broadcastCamera
      );
    }

    return true;
  }

  getLeaderboard() {
    return clone(
      this.snapshot?.rows || []
    );
  }

  getHighlights(options = {}) {
    return this.highlights.getHighlights(options);
  }

  getCommentaryHistory() {
    return this.commentary.getHistory();
  }

  getReplayState() {
    return this.replay.getState();
  }

  getCameraState() {
    return this.cameraDirector.getState();
  }

  getIntermediateTimes() {
    return this.intermediate.getCheckpoint();
  }


  /* =======================================================
     32. BROADCAST REPORT
  ======================================================= */

  getBroadcastReport() {
    return {
      raceId: this.raceId,
      eventName: this.snapshot?.eventName || '',
      format: this.snapshot?.format || '',
      elapsed: this.snapshot?.elapsed || 0,

      venue: clone(
        call(this.venues, 'getCurrentVenue') || null
      ),

      finalResult: clone(this.finishResult),

      leaderboard: this.getLeaderboard(),

      highlights: this.getHighlights({
        sort: 'importance'
      }),

      commentary:
        this.getCommentaryHistory(),

      lapRecords:
        this.intermediate.getLapRecords(),

      intermediate:
        this.getIntermediateTimes(),

      elevation:
        clone(this.getElevationData()),

      replay: {
        frameCount: this.replay.frames.length,
        range: this.replay.getRange()
      },

      fictional: true
    };
  }

  exportJSON() {
    return JSON.stringify(
      this.getBroadcastReport(),
      null,
      2
    );
  }

  downloadBroadcastReport() {
    if (typeof document === 'undefined') {
      return false;
    }

    const blob = new Blob(
      [this.exportJSON()],
      {type:'application/json'}
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;

    link.download = 'BWP-BROADCAST-REPORT.json';

    document.body.append(link);

    link.click();
    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );

    return true;
  }


  /* =======================================================
     33. SETTINGS SERIALIZATION

     Preferences only.
     Large replay frames are session-local.
========================================================= */

  getState() {
    return {
      format: 'BWP_BROADCAST',
      version: 1,
      enabled: this.enabled,
      layout: this.layout,
      channelName: this.channelName,

      commentary: {
        enabled: this.commentary.enabled,
        voiceEnabled: this.commentary.voiceEnabled,
        volume: this.commentary.volume
      },

      cameraMode: this.cameraDirector.mode
    };
  }

  restoreState(state = {}) {
    if (
      state.format !== 'BWP_BROADCAST' ||
      state.version !== 1
    ) return false;

    this.setEnabled(state.enabled !== false);

    this.setLayout(
      own(BROADCAST_LAYOUTS,state.layout)
        ? state.layout
        : 'full'
    );

    this.setChannelName(
      state.channelName ||
      BROADCAST_CONFIG.channelName
    );

    this.commentary.enabled =
      state.commentary?.enabled !== false;

    // Require explicit activation for spoken audio.
    this.commentary.setVoiceEnabled(false);

    this.commentary.setVolume(
      state.commentary?.volume ?? 0.65
    );

    this.setCameraMode(
      state.cameraMode || 'auto'
    );

    return true;
  }


  /* =======================================================
     34. EVENT DISPATCHER
  ======================================================= */

  emit(type, detail = {}) {
    if (typeof document === 'undefined') return;

    document.dispatchEvent(
      new CustomEvent(
        `bwp:broadcast:${type}`,
        {
          detail: {
            raceId: this.raceId,
            elapsed: this.snapshot?.elapsed || 0,
            ...detail
          }
        }
      )
    );
  }


  /* =======================================================
     35. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    return {
      version: BROADCAST_CONFIG.version,

      initialized: this.initialized,

      disposed: this.disposed,

      enabled: this.enabled,

      overlayMounted: Boolean(this.root),

      layout: this.layout,

      channel: this.channelName,

      raceId: this.raceId,

      athletes:
        this.snapshot?.rows.length || 0,

      recordedFrames:
        this.replay.frames.length,

      highlights:
        this.highlights.highlights.length,

      commentaryCount:
        this.commentary.history.length,

      checkpoints:
        this.intermediate.checkpoints.size,

      camera:
        this.cameraDirector.getState(),

      replayActive:
        this.replay.active,

      nativeReplayConnected:
        Boolean(this.replayAdapter),

      speechSupported:
        typeof globalThis.speechSynthesis !==
        'undefined',

      lastError: this.lastError,

      integrations: {
        race: Boolean(this.getRace()),
        world: Boolean(this.world),
        player: Boolean(this.player),
        timing: Boolean(this.timing),
        roster: Boolean(this.roster),
        career: Boolean(this.career),
        raceAI: Boolean(this.raceAI),
        venues: Boolean(this.venues),
        arcade: Boolean(this.arcade),
        camera: Boolean(this.cameraController),
        ui: Boolean(this.ui),
        audio: Boolean(this.audio)
      }
    };
  }


  /* =======================================================
     36. RESOURCE CLEANUP
  ======================================================= */

  dispose() {
    if (this.disposed) return;

    this.cameraDirector.stop();

    this.replay.stop();

    this.abortController.abort();

    this.root?.remove();

    this.style?.remove();

    if (
      this.host &&
      this.previousHostPosition !== null
    ) {
      this.host.style.position =
        this.previousHostPosition;
    }

    this.resetSession();

    this.disposed = true;
    this.initialized = false;

    this.root = null;
    this.style = null;
    this.host = null;

    this.race = null;
    this.world = null;
    this.player = null;
    this.timing = null;
    this.roster = null;
    this.career = null;
    this.venues = null;
    this.cameraController = null;
  }
}


/* =========================================================
   37. PUBLIC FACTORIES
========================================================= */

export function createBroadcast(options = {}) {
  const manager = new BWPBroadcast(options);

  try {
    return manager.initialize();

  } catch (error) {
    manager.dispose();

    throw error;
  }
}

export function createBroadcastEngine(options = {}) {
  return createBroadcast(options);
}

export function createBroadcastManager(options = {}) {
  return createBroadcast(options);
}

export function createSportsBroadcast(options = {}) {
  return createBroadcast(options);
}

export function getBroadcastConfig() {
  return clone(BROADCAST_CONFIG);
}

export function getBroadcastLayouts() {
  return {...BROADCAST_LAYOUTS};
}

export function getBroadcastCameras() {
  return {...BROADCAST_CAMERAS};
}

export default createBroadcast;


/* =========================================================
   BIATHLON WORLD PRO

   BWP SPORTS
   EVERY RACE.
   EVERY ATHLETE.
   EVERY MOMENT.

   CREATE YOUR LEGACY.

   END OF FILE 28 / 37
========================================================= */
