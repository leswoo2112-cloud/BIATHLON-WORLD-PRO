
/* =========================================================
   BIATHLON WORLD PRO
   FILE 27 / 37 — presentation/ui.js
   PROFESSIONAL GAME UI SYSTEM PRO
   VERSION: 0.8.0

   28 GAME MODES
   ATHLETE CREATION
   LIVE RACE HUD
   GLOBAL ATHLETE DATABASE
   OVR / POT / ATHLETE COMPARISON
   NATIONAL TEAMS / SCOUTING / TRANSFERS
   FICTIONAL BRANDS / PROFESSIONS
   35 VENUES / MINIMAP / ELEVATION
   ABSTRACT RHYTHM GAME
   RACE RESULTS / STATISTICS / CSV
   RESPONSIVE PC / TABLET / MOBILE UI

   All ratings, salaries, athletes and competitions
   are fictional game data.
========================================================= */


/* =========================================================
   01. CONFIGURATION
========================================================= */

export const UI_CONFIG = Object.freeze({
  version: '0.8.0',
  title: 'BIATHLON WORLD PRO',
  defaultPage: 'dashboard',
  searchPageSize: 30,
  hudInterval: 100,
  leaderboardInterval: 300,
  minimapInterval: 150,
  searchDelay: 220,
  maximumComparisonAthletes: 2,
  maximumCalendarRows: 50,
  maximumResultRows: 100,
  currency: 'BWP'
});


/* =========================================================
   02. GAME MODE DATABASE — 28 MODES
========================================================= */

const MODE = (id, name, category, description, icon) => ({
  id, name, category, description, icon
});

export const UI_GAME_MODES = Object.freeze([

  MODE('my-career', '나의 선수 커리어',
    'career', '신인 선수부터 세계 정상까지', '★'),

  MODE('pro-career', '프로 선수 커리어',
    'career', '프로 선수의 시즌과 계약 관리', '◆'),

  MODE('world-cup', '월드컵',
    'competition', '세계 정상급 가상 선수들과 경쟁', '🏆'),

  MODE('ibu-cup', '국제컵',
    'competition', '국제 무대에서 성장하는 커리어', '🌐'),

  MODE('junior-cup', '주니어컵',
    'competition', '주니어 선수들의 국제대회', '🥇'),

  MODE('domestic', '국내대회',
    'competition', '국가별 가상 국내 리그', '🏁'),

  MODE('olympics', '동계 종합대회',
    'competition', '가상 세계 종합 스포츠 대회', '❄'),

  MODE('world-championship', '세계선수권',
    'competition', '시즌 최고의 선수를 결정하는 대회', '🏆'),

  MODE('summer-biathlon', '하계 스포츠 시즌',
    'competition', '여름 시즌 가상 스포츠 경쟁', '☀'),

  MODE('legends', '레전드 모드',
    'career', '창작 레전드 선수들의 경쟁', '♛'),

  MODE('era', '시대별 커리어',
    'career', '서로 다른 가상 시대의 선수층', '◷'),

  MODE('my-team', '나의 팀',
    'management', '선수 영입과 팀 운영', '👥'),

  MODE('my-nation', '나의 국가대표팀',
    'management', '국가대표팀 관리와 시즌 운영', '⚑'),

  MODE('my-coach', '나의 코치 커리어',
    'management', '선수 성장 데이터 관리', '📋'),

  MODE('my-service', '스키 서비스 전문가',
    'management', '가상 스키 장비 관리', '⚙'),

  MODE('my-analyst', '전력분석관',
    'management', '선수 및 경기 기록 분석', '▥'),

  MODE('my-academy', '나의 아카데미',
    'management', '신인 발굴 및 가상 육성센터 운영', '🎓'),

  MODE('my-media', '스포츠 해설위원',
    'management', '게임 경기 분석과 중계 활동', '🎙'),

  MODE('my-event', '대회 운영자',
    'management', '대회 일정 및 경기장 운영', '▣'),

  MODE('online-career', '온라인 커리어',
    'online', '온라인 선수 커리어', '🌐'),

  MODE('online-league', '온라인 리그',
    'online', '온라인 가상 리그 경쟁', '◎'),

  MODE('play-now', '빠른 경기',
    'free', '원하는 가상 경기 시작', '▶'),

  MODE('free-life', '자유생활',
    'free', '선수촌과 경기장 탐방', '⌂'),

  MODE('course-maker', '코스 제작',
    'free', '창작 스키 코스 관리', '◇'),

  MODE('custom', '사용자 지정 경기',
    'free', '게임 경기 조건 설정', '⚙'),

  MODE('training', '게임 연습 모드',
    'free', '스키 게임 조작 연습', '▷'),

  MODE('broadcast', '중계 모드',
    'free', '가상 경기 관전 및 중계', '▣'),

  MODE('my-legacy', '나의 레거시',
    'career', '선수 경력과 명예의 전당', '♜')

]);

export const UI_MODE_CATEGORIES = Object.freeze({
  all: '전체 모드',
  career: '선수 커리어',
  competition: '대회',
  management: '팀·직업 운영',
  online: '온라인',
  free: '자유 플레이'
});


/* =========================================================
   03. COUNTRY DATABASE
========================================================= */

export const UI_COUNTRIES = Object.freeze({
  KOR: '대한민국',
  NOR: '노르웨이',
  FRA: '프랑스',
  SWE: '스웨덴',
  GER: '독일',
  ITA: '이탈리아',
  FIN: '핀란드',
  AUT: '오스트리아',
  SUI: '스위스',
  CZE: '체코',
  JPN: '일본',
  USA: '미국',
  CAN: '캐나다',
  POL: '폴란드',
  EST: '에스토니아',
  LAT: '라트비아',
  LTU: '리투아니아',
  UKR: '우크라이나',
  SLO: '슬로베니아',
  SVK: '슬로바키아',
  BEL: '벨기에',
  ROU: '루마니아',
  KAZ: '카자흐스탄',
  AUS: '호주',
  CHN: '중국'
});

export const UI_FLAGS = Object.freeze({
  KOR: '🇰🇷', NOR: '🇳🇴', FRA: '🇫🇷',
  SWE: '🇸🇪', GER: '🇩🇪', ITA: '🇮🇹',
  FIN: '🇫🇮', AUT: '🇦🇹', SUI: '🇨🇭',
  CZE: '🇨🇿', JPN: '🇯🇵', USA: '🇺🇸',
  CAN: '🇨🇦', POL: '🇵🇱', EST: '🇪🇪',
  LAT: '🇱🇻', LTU: '🇱🇹', UKR: '🇺🇦',
  SLO: '🇸🇮', SVK: '🇸🇰', BEL: '🇧🇪',
  ROU: '🇷🇴', KAZ: '🇰🇿', AUS: '🇦🇺',
  CHN: '🇨🇳'
});

export const UI_BRANDS = Object.freeze([
  'NORDVEX',
  'ALPENIX',
  'VELTRION',
  'FROSTERRA',
  'SILVER PEAK',
  'GLACIOR',
  'ARCTELIS',
  'POLARIX'
]);

export const UI_FORMATS = Object.freeze({
  sprint: '스프린트',
  individual: '개인 경기',
  pursuit: '추적 경기',
  massStart: '동시 출발',
  relay: '계주',
  mixedRelay: '혼성 계주',
  singleMixedRelay: '싱글 혼성 계주',
  training: '게임 연습'
});

export const UI_ATTRIBUTES = Object.freeze({
  speed: '스피드',
  acceleration: '가속력',
  endurance: '지구력',
  technique: '스키 기술',
  uphill: '오르막',
  downhill: '내리막',
  cornering: '코너링',
  consistency: '안정성',
  raceIntelligence: '경기 운영',
  finishing: '후반 경기력',
  teamwork: '팀워크',
  adaptability: '환경 적응',
  rhythm: '리듬게임'
});

export const UI_PROFESSIONS = Object.freeze({
  athlete: '운동선수',
  headCoach: '감독',
  coach: '코치',
  analyst: '전력분석관',
  service: '스키 서비스 전문가',
  teamManager: '팀 매니저',
  academyDirector: '아카데미 운영자',
  commentator: '해설위원',
  eventDirector: '대회 운영자',
  brandAmbassador: '브랜드 홍보대사'
});


/* =========================================================
   04. NAVIGATION DATABASE
========================================================= */

export const UI_NAVIGATION = Object.freeze([
  ['dashboard', '홈', '⌂'],
  ['career', '선수 커리어', '★'],
  ['calendar', '시즌 일정', '▦'],
  ['athletes', '세계 선수', '◎'],
  ['comparison', '선수 비교', '▥'],
  ['national', '국가대표팀', '⚑'],
  ['scouting', '스카우팅', '◇'],
  ['transfers', '이적시장', '⇄'],
  ['brands', '브랜드', '◆'],
  ['professions', '직업 커리어', '▣'],
  ['venues', '세계 경기장', '❄'],
  ['records', '기록실', '🏆'],
  ['settings', '설정', '⚙']
]);


/* =========================================================
   05. SAFE UI UTILITIES
========================================================= */

const own = (object, key) =>
  Object.hasOwn(object, key);

const $ = (selector, root = document) =>
  root.querySelector(selector);

const $$ = (selector, root = document) =>
  [...root.querySelectorAll(selector)];

const byId = id =>
  document.getElementById(id);

const number = (value, fallback = 0) => {
  if (value == null || value === '') return fallback;

  const result = Number(value);

  return Number.isFinite(result)
    ? result
    : fallback;
};

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, number(value, min)));

const arr = value =>
  Array.isArray(value) ? value : [];

const rowsOf = value =>
  Array.isArray(value)
    ? value
    : arr(value?.rows);

const esc = value =>
  String(value ?? '').replace(
    /[&<>"']/g,
    character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]
  );

const integerText = value =>
  Number.isFinite(Number(value)) &&
  value !== null &&
  value !== ''
    ? Math.round(Number(value)).toLocaleString('ko-KR')
    : '—';

const decimalText = (value, digits = 1) =>
  value == null || !Number.isFinite(Number(value))
    ? '—'
    : Number(value).toFixed(digits);

const money = value =>
  `${integerText(value)} BWP`;

const countryText = code =>
  `${UI_FLAGS[code] || '🌐'} ${UI_COUNTRIES[code] || code || '미정'}`;

const ageGroupText = group => ({
  youth: '유소년',
  junior: '주니어',
  senior: '성인'
})[group] || group || '미정';

const genderText = gender =>
  gender === 'female' ? '여자' :
  gender === 'male' ? '남자' : '전체';

const gradeText = value => {
  value = number(value);

  if (value >= 97) return 'LEGEND';
  if (value >= 93) return 'WORLD CLASS';
  if (value >= 89) return 'WORLD ELITE';
  if (value >= 80) return 'NATIONAL';
  if (value >= 72) return 'DEVELOPMENT';
  if (value >= 60) return 'JUNIOR ELITE';

  return 'PROSPECT';
};

function formatTime(seconds) {
  if (seconds == null ||
      !Number.isFinite(Number(seconds))) {
    return '--:--.-';
  }

  const tenths = Math.max(
    0,
    Math.round(Number(seconds) * 10)
  );

  const hours = Math.floor(tenths / 36000);

  const minutes = Math.floor(
    tenths % 36000 / 600
  );

  const secs = Math.floor(tenths % 600 / 10);

  const fraction = tenths % 10;

  return (
    hours > 0
      ? `${hours}:${String(minutes).padStart(2, '0')}`
      : String(minutes).padStart(2, '0')
  ) + `:${String(secs).padStart(2, '0')}.${fraction}`;
}

function formatGap(value) {
  if (value == null ||
      !Number.isFinite(Number(value))) {
    return '—';
  }

  return Number(value) <= 0
    ? 'LEADER'
    : `+${formatTime(value)}`;
}

function formatDate(value) {
  if (!value) return '미정';

  const date = new Date(value);

  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString('ko-KR')
    : String(value);
}

function call(target, method, ...args) {
  if (typeof target?.[method] !== 'function') {
    return undefined;
  }

  try {
    return target[method](...args);

  } catch (error) {
    console.warn(`[BWP UI] ${method}`, error);
    return undefined;
  }
}

function setText(id, value) {
  const element = byId(id);

  if (!element) return;

  const text = String(value ?? '');

  if (element.textContent !== text) {
    element.textContent = text;
  }
}

function optionsHTML(options, selected) {
  return options.map(option => `
    <option
      value="${esc(option.value)}"
      ${String(option.value) === String(selected)
        ? 'selected' : ''}
    >${esc(option.label)}</option>
  `).join('');
}

function countryOptions(selected, includeAll = true, codes = null) {
  const countries = codes || Object.keys(UI_COUNTRIES);

  return optionsHTML([
    ...(includeAll
      ? [{ value: '', label: '전체 국가' }]
      : []),

    ...countries.map(code => ({
      value: code,
      label: countryText(code)
    }))
  ], selected);
}

function button(label, action, data = {}, variant = '') {
  const attributes = Object.entries(data)
    .filter(([key]) => /^[a-z][a-z0-9-]*$/.test(key))
    .map(([key, value]) =>
      `data-${key}="${esc(value)}"`
    ).join(' ');

  return `
    <button
      type="button"
      class="bwp-btn ${esc(variant)}"
      data-ui-action="${esc(action)}"
      ${attributes}
    >${esc(label)}</button>
  `;
}

function stat(label, value, suffix = '') {
  return `
    <div class="bwp-stat stat-card">
      <span class="bwp-muted">${esc(label)}</span>
      <strong>${esc(value)}
        <small>${esc(suffix)}</small>
      </strong>
    </div>
  `;
}

function panel(title, content, subtitle = '') {
  return `
    <section class="bwp-panel">
      <header class="bwp-panel-header">
        <div>
          <h3>${esc(title)}</h3>
          ${subtitle
            ? `<p>${esc(subtitle)}</p>` : ''}
        </div>
      </header>
      ${content}
    </section>
  `;
}

function empty(message = '표시할 데이터가 없습니다.') {
  return `
    <div class="bwp-empty">
      <strong>BIATHLON WORLD PRO</strong>
      <p>${esc(message)}</p>
    </div>
  `;
}

function table(headers, rows) {
  if (!rows.length) return empty();

  return `
    <div class="bwp-table-scroll">
      <table class="bwp-table">
        <thead>
          <tr>
            ${headers.map(header =>
              `<th scope="col">${esc(header)}</th>`
            ).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map(row => `
            <tr>
              ${row.map(cell =>
                `<td>${cell}</td>`
              ).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function bar(label, value, maximum = 99, color = 'blue') {
  const amount = clamp(
    number(value) / Math.max(1, maximum) * 100,
    0,
    100
  );

  return `
    <div class="bwp-bar-row">
      <div>
        <span>${esc(label)}</span>
        <strong>${esc(integerText(value))}</strong>
      </div>
      <div class="bwp-bar">
        <i class="${esc(color)}"
          style="width:${amount}%"></i>
      </div>
    </div>
  `;
}

function field(label, content) {
  return `
    <label class="bwp-field">
      <span>${esc(label)}</span>
      ${content}
    </label>
  `;
}


/* =========================================================
   06. RESPONSIVE DESIGN EXTENSIONS

   Scoped styles preserve the existing global style.css.
========================================================= */

const UI_STYLES = `
.bwp-ui {
  --bwp-bg: var(--bg, #081321);
  --bwp-panel: var(--panel, #102239);
  --bwp-panel2: var(--panel-2, #182e48);
  --bwp-text: var(--text, #eff5ff);
  --bwp-muted: var(--muted, #a6b7cc);
  --bwp-accent: var(--accent, #429be3);
  color: var(--bwp-text);
  font-family: inherit;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.bwp-ui *,
.bwp-ui *::before,
.bwp-ui *::after {
  box-sizing: border-box;
}

.bwp-ui h2,
.bwp-ui h3,
.bwp-ui h4,
.bwp-ui p {
  margin: 0;
}

.bwp-ui h2 {
  font-size: clamp(20px, 3vw, 34px);
}

.bwp-ui h3 {
  font-size: 17px;
  font-weight: 750;
}

.bwp-ui p {
  line-height: 1.55;
}

.bwp-hero {
  padding: clamp(18px, 3vw, 34px);
  border: 1px solid rgba(150,190,230,.18);
  border-radius: 18px;
  background:
    linear-gradient(115deg,
      rgba(25,66,108,.92),
      rgba(8,20,36,.95));
  margin-bottom: 16px;
}

.bwp-hero h2 {
  letter-spacing: .03em;
  font-weight: 850;
}

.bwp-hero p {
  margin-top: 9px;
  color: #c0d4e8;
}

.bwp-overline {
  display: block;
  color: #83bdf0;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: .15em;
  margin-bottom: 8px;
}

.bwp-layout {
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.bwp-sidebar {
  display: grid;
  gap: 5px;
  padding: 9px;
  border: 1px solid rgba(150,190,230,.13);
  border-radius: 14px;
  background: var(--bwp-panel);
}

.bwp-nav {
  min-height: 40px;
  padding: 10px 12px;
  border: 0;
  border-radius: 8px;
  text-align: left;
  background: transparent;
  color: var(--bwp-muted);
  cursor: pointer;
  font: inherit;
  white-space: nowrap;
}

.bwp-nav:hover,
.bwp-nav.active {
  background: rgba(66,155,227,.15);
  color: var(--bwp-text);
}

.bwp-content {
  display: grid;
  gap: 14px;
  min-width: 0;
}

.bwp-panel {
  padding: 17px;
  border-radius: 14px;
  border: 1px solid rgba(150,190,230,.14);
  background: var(--bwp-panel);
  min-width: 0;
}

.bwp-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.bwp-panel-header p {
  color: var(--bwp-muted);
  font-size: 12px;
  margin-top: 5px;
}

.bwp-grid {
  display: grid;
  grid-template-columns:
    repeat(auto-fit,minmax(min(100%,155px),1fr));
  gap: 12px;
}

.bwp-grid.two {
  grid-template-columns:
    repeat(2,minmax(0,1fr));
}

.bwp-stat {
  padding: 14px;
  min-width: 0;
  background: var(--bwp-panel2);
  border-radius: 10px;
}

.bwp-stat strong {
  display: block;
  font-size: clamp(20px,3vw,30px);
  margin-top: 9px;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}

.bwp-stat small {
  font-size: 12px;
  font-weight: 500;
}

.bwp-muted {
  color: var(--bwp-muted);
  font-size: 12px;
}

.bwp-btn {
  border: 1px solid rgba(165,201,235,.20);
  background: var(--bwp-panel2);
  color: var(--bwp-text);
  font: inherit;
  font-size: 13px;
  min-height: 39px;
  padding: 9px 14px;
  border-radius: 9px;
  cursor: pointer;
  transition: background .15s ease;
}

.bwp-btn:hover {
  background: rgba(66,155,227,.24);
}

.bwp-btn.primary {
  background: #236ba7;
  color: white;
  border-color: #4d9ddd;
}

.bwp-btn.danger {
  color: #ffc3c3;
  border-color: #825154;
}

.bwp-btn:disabled {
  opacity: .4;
  cursor: not-allowed;
}

.bwp-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.bwp-mode-grid {
  display: grid;
  grid-template-columns:
    repeat(auto-fit,minmax(min(100%,220px),1fr));
  gap: 12px;
}

.bwp-mode {
  display: grid;
  text-align: left;
  align-content: start;
  gap: 9px;
  min-height: 145px;
  padding: 17px;
  border: 1px solid rgba(140,185,230,.2);
  border-radius: 13px;
  color: var(--bwp-text);
  background:
    linear-gradient(140deg,
      var(--bwp-panel2),
      var(--bwp-panel));
  cursor: pointer;
  font: inherit;
}

.bwp-mode:hover {
  border-color: var(--bwp-accent);
}

.bwp-mode-icon {
  font-size: 25px;
  color: #80c3ff;
}

.bwp-mode strong {
  font-size: 16px;
}

.bwp-form {
  display: grid;
  grid-template-columns:
    repeat(auto-fit,minmax(min(100%,160px),1fr));
  gap: 12px;
  align-items: end;
  margin-bottom: 15px;
}

.bwp-field {
  min-width: 0;
  display: grid;
  gap: 6px;
}

.bwp-field span {
  font-size: 12px;
  color: var(--bwp-muted);
}

.bwp-ui input,
.bwp-ui select,
.bwp-ui textarea {
  width: 100%;
  min-width: 0;
  min-height: 42px;
  padding: 10px;
  border: 1px solid rgba(150,190,230,.24);
  border-radius: 8px;
  background: var(--bwp-bg);
  color: var(--bwp-text);
  font: inherit;
}

.bwp-ui textarea {
  min-height: 90px;
  resize: vertical;
}

.bwp-ui :focus-visible {
  outline: 2px solid #81bfff;
  outline-offset: 3px;
}

.bwp-table-scroll {
  width: 100%;
  overflow-x: auto;
  overscroll-behavior-inline: contain;
}

.bwp-table {
  border-collapse: collapse;
  width: 100%;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.bwp-table th,
.bwp-table td {
  padding: 11px 10px;
  text-align: left;
  border-bottom: 1px solid rgba(150,190,230,.11);
  white-space: nowrap;
}

.bwp-table th {
  color: var(--bwp-muted);
  font-size: 11px;
  font-weight: 650;
  background: var(--bwp-panel2);
}

.bwp-table tbody tr:hover {
  background: rgba(90,145,200,.07);
}

.bwp-tag {
  padding: 4px 8px;
  border-radius: 6px;
  background: rgba(85,155,220,.13);
  color: #94ceff;
  font-size: 11px;
  font-weight: 700;
}

.bwp-rating {
  color: #b5e1ff;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.bwp-bar-row {
  margin: 11px 0;
}

.bwp-bar-row > div:first-child {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin-bottom: 5px;
  gap: 10px;
}

.bwp-bar {
  height: 7px;
  border-radius: 8px;
  background: rgba(160,190,230,.12);
  overflow: hidden;
}

.bwp-bar i {
  display: block;
  height: 100%;
  background: #4f9ce0;
  border-radius: inherit;
}

.bwp-bar i.green { background: #61b29a; }
.bwp-bar i.gold { background: #d9ac61; }

.bwp-empty {
  text-align: center;
  padding: 28px 12px;
  color: var(--bwp-muted);
}

.bwp-empty strong {
  font-size: 11px;
  letter-spacing: .12em;
}

.bwp-empty p {
  font-size: 13px;
  margin-top: 8px;
}

.bwp-card {
  display: grid;
  gap: 9px;
  padding: 16px;
  border-radius: 11px;
  background: var(--bwp-panel2);
  min-width: 0;
}

.bwp-card h4 {
  overflow-wrap: anywhere;
}

.bwp-pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 13px;
  font-size: 12px;
  color: var(--bwp-muted);
}

.bwp-chart {
  display: block;
  width: 100%;
  height: auto;
  min-height: 145px;
  max-height: 320px;
}

.bwp-chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--bwp-muted);
  font-size: 12px;
}

.bwp-chart-legend i {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  margin-right: 5px;
}

.bwp-dialog {
  max-width: min(740px,94vw);
  max-height: 88dvh;
  overflow: auto;
  border-radius: 15px;
  border: 1px solid #36536f;
  background: #102239;
  color: #eff5ff;
  padding: 20px;
}

.bwp-dialog::backdrop {
  background: rgba(0,8,20,.75);
}

.bwp-dialog:focus {
  outline: none;
}

.bwp-toast {
  position: fixed;
  bottom: max(20px,env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  padding: 12px 18px;
  max-width: 90vw;
  background: #132e48;
  border: 1px solid #527da3;
  border-radius: 10px;
  color: #fff;
  box-shadow: 0 6px 24px #0005;
  font-size: 13px;
}

@media(max-width:900px) {
  .bwp-layout {
    grid-template-columns: minmax(0,1fr);
  }

  .bwp-sidebar {
    display: flex;
    overflow-x: auto;
    scrollbar-width: thin;
  }

  .bwp-nav {
    flex-shrink: 0;
  }
}

@media(max-width:560px) {
  .bwp-panel {
    padding: 12px;
  }

  .bwp-grid.two {
    grid-template-columns: minmax(0,1fr);
  }

  .bwp-mode-grid {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }

  .bwp-mode {
    min-height: 135px;
    padding: 12px;
  }

  .bwp-mode strong {
    font-size: 14px;
  }

  .bwp-ui input,
  .bwp-ui select,
  .bwp-ui textarea {
    font-size: 16px;
  }

  .bwp-btn {
    min-height: 44px;
    padding: 10px 12px;
  }

  .bwp-stat strong {
    font-size: 22px;
  }
}

@media(prefers-reduced-motion:reduce) {
  .bwp-ui * {
    animation-duration: 0s !important;
    transition-duration: 0s !important;
  }
}

@media print {
  .bwp-sidebar,
  .bwp-actions,
  .bwp-btn,
  .bwp-form,
  .bwp-pager {
    display: none !important;
  }

  .bwp-layout {
    display: block;
  }

  .bwp-ui,
  .bwp-panel,
  .bwp-card,
  .bwp-stat {
    color: #111 !important;
    background: white !important;
    box-shadow: none !important;
  }

  .bwp-muted,
  .bwp-table th {
    color: #555 !important;
  }
}
`;


/* =========================================================
   07. SVG CHART ENGINE
========================================================= */

export class UIChartEngine {

  line(data, series, options = {}) {
    data = arr(data);

    if (!data.length) {
      return empty('그래프를 표시할 기록이 부족합니다.');
    }

    const width = 640;
    const height = 230;

    const padding = {
      left: 48,
      right: 22,
      top: 20,
      bottom: 32
    };

    const chartWidth =
      width - padding.left - padding.right;

    const chartHeight =
      height - padding.top - padding.bottom;

    const colors = [
      '#68b7ff',
      '#6bceb0',
      '#e5bb73',
      '#b9a0f0'
    ];

    const values = data.flatMap(row =>
      series
        .map(item => row[item.key])
        .filter(value =>
          value != null &&
          Number.isFinite(Number(value))
        )
        .map(Number)
    );

    if (!values.length) return empty();

    const min = options.min ??
      Math.min(0, ...values);

    const max = Math.max(
      min + 1,
      options.max ?? Math.max(...values)
    );

    const x = index =>
      padding.left +
      index / Math.max(1, data.length - 1) *
      chartWidth;

    const y = value =>
      padding.top +
      chartHeight -
      (number(value) - min) /
      (max - min) * chartHeight;

    const grid = Array.from(
      { length: 5 },
      (_, index) => {
        const value =
          min + (max - min) * index / 4;

        const py = y(value);

        return `
          <line
            x1="${padding.left}" y1="${py}"
            x2="${width-padding.right}" y2="${py}"
            stroke="currentColor"
            opacity=".12"
          />
          <text x="${padding.left-8}" y="${py+4}"
            text-anchor="end" fill="currentColor"
            font-size="10" opacity=".72"
          >${esc(decimalText(value, 0))}</text>
        `;
      }
    ).join('');

    const lines = series.map((item, index) => {
      const color = colors[index % colors.length];

      let path = '';
      let started = false;

      data.forEach((row, i) => {
        const value = row[item.key];

        if (value == null ||
            !Number.isFinite(Number(value))) {
          started = false;
          return;
        }

        path += `${started ? 'L' : 'M'}
          ${x(i)} ${y(value)} `;

        started = true;
      });

      return `
        <path d="${path}"
          fill="none" stroke="${color}"
          stroke-width="2.6"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
      `;
    }).join('');

    const step = Math.max(
      1,
      Math.ceil(data.length / 6)
    );

    const labels = data.map((row, index) => {
      if (index % step !== 0 &&
          index !== data.length - 1) {
        return '';
      }

      return `
        <text
          x="${x(index)}"
          y="${height-8}"
          text-anchor="middle"
          font-size="10"
          fill="currentColor"
          opacity=".72"
        >${esc(row[options.xKey || 'year'] ?? index+1)}</text>
      `;
    }).join('');

    return `
      <svg class="bwp-chart"
        viewBox="0 0 ${width} ${height}"
        role="img"
        aria-label="${esc(options.title || '게임 통계 그래프')}"
      >
        ${grid}
        ${lines}
        ${labels}
      </svg>
      <div class="bwp-chart-legend">
        ${series.map((item, index) => `
          <span>
            <i style="background:${colors[index % colors.length]}"></i>
            ${esc(item.label || item.key)}
          </span>
        `).join('')}
      </div>
    `;
  }

  radar(series, labels) {
    labels = arr(labels);

    if (labels.length < 3 ||
        !series.length) return empty();

    const cx = 180;
    const cy = 155;
    const radius = 105;

    const colors = [
      '#68b7ff',
      '#e5bb73',
      '#6bceb0'
    ];

    const point = (index, value) => {
      const angle =
        index / labels.length * Math.PI * 2 -
        Math.PI / 2;

      const scale =
        clamp(value, 0, 99) / 99;

      return [
        cx + Math.cos(angle) * radius * scale,
        cy + Math.sin(angle) * radius * scale
      ];
    };

    const polygon = value =>
      labels.map((_, index) =>
        point(index, value).join(',')
      ).join(' ');

    const grids = [20, 40, 60, 80, 99]
      .map(value => `
        <polygon
          points="${polygon(value)}"
          fill="none"
          stroke="currentColor"
          opacity=".16"
        />
      `).join('');

    const axes = labels.map((label, index) => {
      const end = point(index, 99);

      const angle =
        index / labels.length * Math.PI * 2 -
        Math.PI / 2;

      const tx =
        cx + Math.cos(angle) * (radius + 24);

      const ty =
        cy + Math.sin(angle) * (radius + 18);

      return `
        <line x1="${cx}" y1="${cy}"
          x2="${end[0]}" y2="${end[1]}"
          stroke="currentColor" opacity=".15"
        />
        <text
          x="${tx}" y="${ty+4}"
          fill="currentColor"
          text-anchor="middle"
          font-size="11"
        >${esc(label)}</text>
      `;
    }).join('');

    const polygons = series.map((item, index) => {
      const color = colors[index % colors.length];

      const points = labels.map((_, i) =>
        point(i, number(item.values?.[i])).join(',')
      ).join(' ');

      return `
        <polygon points="${points}"
          fill="${color}"
          fill-opacity=".12"
          stroke="${color}"
          stroke-width="2.5"
          stroke-linejoin="round"
        />
      `;
    }).join('');

    return `
      <svg class="bwp-chart"
        viewBox="0 0 360 310"
        role="img"
        aria-label="가상 선수 능력치 비교"
      >
        ${grids}
        ${axes}
        ${polygons}
      </svg>
      <div class="bwp-chart-legend">
        ${series.map((item, i) => `
          <span>
            <i style="background:${colors[i % colors.length]}"></i>
            ${esc(item.label)}
          </span>
        `).join('')}
      </div>
    `;
  }
}


/* =========================================================
   08. MINIMAP ENGINE
========================================================= */

export class UIMinimap {

  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas?.getContext('2d') || null;

    this.points = [];
    this.bounds = null;
    this.courseKey = null;

    this.width = 220;
    this.height = 160;
  }

  setCourse(points, key = '') {
    const source = arr(points).map(point => {
      const position = point.position || point;

      return {
        x: number(position.x),
        y: number(position.y),
        z: number(position.z),
        distance: number(point.distance),
        tunnel: Boolean(point.tunnel),
        bridge: Boolean(point.bridge)
      };
    });

    if (source.length < 2) {
      this.points = [];
      this.bounds = null;
      this.courseKey = null;
      return false;
    }

    this.points = source;

    this.courseKey = key;

    this.bounds = {
      minX: Math.min(...source.map(p => p.x)),
      maxX: Math.max(...source.map(p => p.x)),
      minZ: Math.min(...source.map(p => p.z)),
      maxZ: Math.max(...source.map(p => p.z))
    };

    return true;
  }

  resize() {
    if (!this.canvas) return;

    const rect =
      this.canvas.getBoundingClientRect();

    const ratio = Math.min(
      globalThis.devicePixelRatio || 1,
      2
    );

    const width =
      Math.round(rect.width || 220);

    const height =
      Math.round(rect.height || 160);

    if (
      this.canvas.width !== width * ratio ||
      this.canvas.height !== height * ratio
    ) {
      this.canvas.width = width * ratio;
      this.canvas.height = height * ratio;
    }

    this.width = width;
    this.height = height;

    this.context?.setTransform(
      ratio, 0, 0, ratio, 0, 0
    );
  }

  project(point) {
    if (!this.bounds) return null;

    const bounds = this.bounds;

    const padding = 14;

    const spanX = Math.max(
      1,
      bounds.maxX - bounds.minX
    );

    const spanZ = Math.max(
      1,
      bounds.maxZ - bounds.minZ
    );

    const scale = Math.min(
      (this.width - padding * 2) / spanX,
      (this.height - padding * 2) / spanZ
    );

    return {
      x: this.width / 2 +
        (point.x -
          (bounds.maxX + bounds.minX) / 2) * scale,

      y: this.height / 2 +
        (point.z -
          (bounds.maxZ + bounds.minZ) / 2) * scale
    };
  }

  pointAt(distance) {
    if (!this.points.length) return null;

    const length =
      this.points.at(-1).distance;

    if (!(length > 0)) {
      return this.points[0];
    }

    const d =
      ((number(distance) % length) + length) % length;

    let low = 0;
    let high = this.points.length - 1;

    while (high - low > 1) {
      const middle =
        Math.floor((low + high) / 2);

      if (this.points[middle].distance <= d) {
        low = middle;
      } else {
        high = middle;
      }
    }

    const a = this.points[low];
    const b = this.points[high];

    const ratio = clamp(
      (d - a.distance) /
      Math.max(0.001, b.distance - a.distance),
      0,
      1
    );

    return {
      x: a.x + (b.x - a.x) * ratio,
      z: a.z + (b.z - a.z) * ratio
    };
  }

  draw(competitors = []) {
    if (!this.context || !this.canvas) return;

    this.resize();

    const ctx = this.context;

    ctx.clearRect(
      0, 0, this.width, this.height
    );

    ctx.fillStyle = 'rgba(8,20,35,.84)';

    ctx.fillRect(
      0, 0, this.width, this.height
    );

    if (!this.points.length) return;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();

    this.points.forEach((point, index) => {
      const p = this.project(point);

      if (index === 0) {
        ctx.moveTo(p.x, p.y);
      } else {
        ctx.lineTo(p.x, p.y);
      }
    });

    ctx.closePath();

    ctx.strokeStyle = '#7695b2';
    ctx.lineWidth = 5.5;
    ctx.stroke();

    ctx.strokeStyle = '#e2f1ff';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const start = this.project(this.points[0]);

    ctx.fillStyle = '#6bd0a5';

    ctx.fillRect(
      start.x - 4,
      start.y - 4,
      8,
      8
    );

    const runners = [
      ...competitors.filter(row => !row.player),
      ...competitors.filter(row => row.player)
    ];

    for (const row of runners.slice(0, 49)) {
      if (row.status === 'waiting') continue;

      const position = this.pointAt(row.distance);

      if (!position) continue;

      const p = this.project(position);

      ctx.beginPath();

      ctx.arc(
        p.x,
        p.y,
        row.player ? 4.5 : 2.4,
        0,
        Math.PI * 2
      );

      ctx.fillStyle =
        row.player ? '#ffd477' : '#559fe2';

      ctx.fill();

      if (row.player) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  }

  dispose() {
    this.points = [];
    this.bounds = null;
    this.context = null;
    this.canvas = null;
  }
}


/* =========================================================
   09. LIVE RACE HUD
========================================================= */

export class UIRaceHUD {

  constructor(manager) {
    this.manager = manager;

    this.lastHUD = -Infinity;
    this.lastLeaderboard = -Infinity;
    this.lastMap = -Infinity;

    this.lastSnapshot = null;

    this.createdCanvas = null;

    let canvas = byId('minimap');

    if (canvas && canvas.tagName !== 'CANVAS') {
      let child = canvas.querySelector('canvas');

      if (!child) {
        child = document.createElement('canvas');

        child.style.width = '100%';
        child.style.height = '160px';

        canvas.append(child);

        this.createdCanvas = child;
      }

      canvas = child;
    }

    this.minimap = new UIMinimap(canvas);
  }

  refreshCourse() {
    const venues = this.manager.venues;
    const world = this.manager.world;

    const info =
      call(venues, 'getCourseInfo') ||
      call(world, 'getCourseInfo') ||
      world?.course;

    if (!info) return false;

    const key = String(info.id || info.name || 'course');

    if (key === this.minimap.courseKey) {
      return true;
    }

    const points =
      call(venues, 'getCourseMap', 240) ||
      info.samples ||
      [];

    return this.minimap.setCourse(points, key);
  }

  update(snapshot, now = performance.now()) {
    if (!snapshot) return;

    this.lastSnapshot = snapshot;

    const player = snapshot.player ||
      arr(snapshot.leaderboard).find(row => row.player);

    if (now - this.lastHUD >= UI_CONFIG.hudInterval) {
      this.lastHUD = now;

      if (player) {
        setText('hud-rank',
          player.rank ? `#${player.rank}` : '—');

        setText('hud-time',
          formatTime(player.elapsed ?? snapshot.elapsed));

        setText('hud-speed',
          `${decimalText(
            player.speedKmh ??
            number(player.speed) * 3.6
          )} km/h`);

        setText('hud-lap',
          `${player.lap || 1}/${snapshot.laps || 1}`);

        setText('hud-gap',
          formatGap(player.gap));

        setText('hud-distance',
          `${decimalText(number(player.distance)/1000,2)} km`);

        setText('hud-technique',
          this.techniqueName(player.technique));

        const stamina = byId('hud-stamina');

        if (stamina) {
          const value = number(
            player.stamina ?? player.energy
          );

          const percent = clamp(
            value <= 1 ? value * 100 : value,
            0, 100
          );

          if ('value' in stamina) {
            stamina.value =
              percent / 100 * number(stamina.max, 100);
          }

          stamina.setAttribute(
            'aria-valuenow',
            String(Math.round(percent))
          );

          stamina.style.setProperty(
            '--progress',
            `${percent}%`
          );
        }

        if (player.heartRate != null) {
          setText('hud-heart-rate',
            `${integerText(player.heartRate)} BPM`);

          byId('hud-heart-rate')?.setAttribute(
            'title',
            '게임 내 가상 심박수'
          );
        }
      }

      const countdown = byId('countdown');

      if (countdown) {
        const active =
          snapshot.phase === 'countdown';

        countdown.hidden = !active;

        if (active) {
          countdown.textContent = String(
            Math.max(
              0,
              Math.ceil(number(snapshot.countdown))
            )
          );
        }
      }
    }

    if (now - this.lastLeaderboard >=
        UI_CONFIG.leaderboardInterval) {

      this.lastLeaderboard = now;

      this.renderLeaderboard(
        snapshot.leaderboard || snapshot.rows || []
      );
    }

    if (now - this.lastMap >= UI_CONFIG.minimapInterval) {
      this.lastMap = now;

      this.refreshCourse();

      this.minimap.draw(
        snapshot.leaderboard || []
      );
    }

    this.updateArcade();
  }

  techniqueName(value) {
    return ({
      'v1-left': 'V1 LEFT',
      'v1-right': 'V1 RIGHT',
      v2: 'V2',
      'v2-alt': 'V2 ALTERNATE',
      free: 'FREE',
      dp: 'DOUBLE POLE',
      tuck: 'TUCK',
      brake: 'BRAKE',
      glide: 'GLIDE'
    })[value] || value || '—';
  }

  renderLeaderboard(rows) {
    const element = byId('leaderboard-body');

    if (!element) return;

    element.innerHTML = arr(rows)
      .slice(0, 12)
      .map((row, index) => `
        <tr class="${row.player ? 'is-player' : ''}">
          <td>${esc(row.rank ?? index+1)}</td>
          <td>
            ${esc(UI_FLAGS[row.country] || '')}
            ${esc(row.name || 'Athlete')}
          </td>
          <td>${esc(
            row.finishTime != null &&
            row.rank === 1
              ? formatTime(row.finishTime)
              : formatGap(row.gap)
          )}</td>
        </tr>
      `).join('');
  }

  updateArcade() {
    const arcade = this.manager.arcade;

    const state = call(arcade, 'getHUDState');

    if (!state) return;

    // The arcade engine owns timing, input and scoring.
    // This renderer only displays abstract rhythm data.

    const root = byId('arcade-panel');

    if (!root) return;

    if (typeof state.active === 'boolean') {
      root.hidden = !state.active;
    }

    setText(
      'arcade-title',
      'RHYTHM CHALLENGE'
    );

    const marker = byId('rhythm-marker');

    const position =
      state.markerPosition ??
      state.position ??
      state.progress;

    if (marker && position != null) {
      const value = number(position);

      const percent = clamp(
        value <= 1 ? value * 100 : value,
        0, 100
      );

      marker.style.left = `${percent}%`;
    }

    const results = arr(
      state.results ||
      state.attempts
    );

    for (let round = 1; round <= 5; round++) {
      const element = root.querySelector(
        `[data-round="${round}"]`
      );

      if (!element) continue;

      const row = results[round-1];

      const grade = String(
        typeof row === 'string'
          ? row
          : row?.grade || row?.result || ''
      ).toUpperCase();

      const valid = [
        'PERFECT', 'GOOD', 'MISS'
      ].includes(grade);

      element.textContent =
        valid ? grade : String(round);

      element.dataset.result =
        valid ? grade.toLowerCase() : 'pending';
    }

    const status =
      state.statusText ||
      state.message ||
      '';

    if (status) {
      setText('arcade-status', status);
    }
  }

  dispose() {
    this.minimap.dispose();
    this.createdCanvas?.remove();
  }
}


/* =========================================================
   10. MAIN UI CONTROLLER
========================================================= */

export class BWPUI {

  constructor(options = {}) {
    this.api = options.api || null;
    this.game = options.game || null;

    this.world = options.world || null;
    this.race = options.race || null;
    this.career = options.career || null;
    this.season = options.season || null;
    this.rules = options.rules || null;
    this.roster = options.roster || null;
    this.raceAI = options.raceAI || null;
    this.life = options.life || null;
    this.timing = options.timing || null;
    this.arcade = options.arcade || null;
    this.input = options.input || options.inputController || null;
    this.audio = options.audio || null;

    this.venues =
      options.venues ||
      options.venueManager ||
      null;

    this.professions =
      options.professions ||
      options.professionManager ||
      null;

    this.saveManager = options.saveManager || null;

    this.onStartMode = options.onStartMode || null;
    this.onResume = options.onResume || null;
    this.onAction = options.onAction || null;

    this.mounts = options.mounts || {};

    this.page = UI_CONFIG.defaultPage;
    this.modeCategory = 'all';
    this.selectedMode = 'my-career';

    this.filters = {
      query: '',
      country: '',
      gender: '',
      ageGroup: '',
      minimumOverall: '',
      minimumPotential: '',
      status: 'active',
      sort: 'overall',
      order: 'desc',
      page: 1,
      pageSize: UI_CONFIG.searchPageSize
    };

    this.comparisonIds = [];

    this.nationalFilters = {
      country: 'KOR',
      gender: 'male',
      ageGroup: 'senior'
    };

    this.venueCountry = '';

    this.selectedBrand = UI_BRANDS[0];

    this.setup = {
      name: '',
      country: 'KOR',
      gender: 'male',
      age: 16,
      appearanceSeed: 1,
      profession: 'athlete',
      year: 2027
    };

    this.lastResult = null;

    this.chart = new UIChartEngine();

    this.hud = null;

    this.abortController = new AbortController();

    this.renderTimer = null;
    this.searchTimer = null;
    this.toastTimer = null;

    this.dialog = null;
    this.style = null;

    this.ownedMounts = new Set();

    this.pending = false;
    this.initialized = false;
    this.disposed = false;
    this.lastError = null;

    this.handleClick = this.handleClick.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  initialize() {
    if (this.initialized || this.disposed) {
      return this;
    }

    if (typeof document === 'undefined') {
      throw new Error('BWP UI requires a browser DOM.');
    }

    this.installStyles();

    this.createMounts();

    this.hud = new UIRaceHUD(this);

    this.bindEvents();

    this.renderMenu();
    this.renderSetup();
    this.renderHub();

    this.initialized = true;

    return this;
  }

  installStyles() {
    const existing = byId('bwp-ui-style-v27');

    if (existing) return;

    this.style = document.createElement('style');

    this.style.id = 'bwp-ui-style-v27';

    this.style.textContent = UI_STYLES;

    document.head.append(this.style);
  }

  resolveMount(name, candidates) {
    const explicit = this.mounts[name];

    if (explicit?.nodeType === 1) {
      return explicit;
    }

    if (typeof explicit === 'string') {
      const element = $(explicit);
      if (element) return element;
    }

    for (const selector of candidates) {
      const element = $(selector);

      if (element) return element;
    }

    return null;
  }

  createOwnedMount(host, name) {
    if (!host) return null;

    const old = host.querySelector(
      `[data-bwp-mount="${name}"]`
    );

    if (old) return old;

    const element = document.createElement('div');

    element.className = 'bwp-ui';

    element.dataset.bwpMount = name;

    host.append(element);

    this.ownedMounts.add(element);

    return element;
  }

  createMounts() {
    const menu = this.resolveMount('menu', [
      '#menu-content',
      '#screen-menu',
      '#menu-screen',
      '.screen[data-screen="menu"]',
      '[data-screen-panel="menu"]'
    ]);

    const setup = this.resolveMount('setup', [
      '#setup-content',
      '#screen-setup',
      '#setup-screen',
      '.screen[data-screen="setup"]',
      '[data-screen-panel="setup"]'
    ]);

    const hub = this.resolveMount('hub', [
      '#hub-content'
    ]);

    const results = this.resolveMount('results', [
      '#results-content'
    ]);

    this.menuRoot = this.createOwnedMount(menu, 'menu');

    this.setupRoot = this.createOwnedMount(setup, 'setup');

    this.hubRoot = this.createOwnedMount(hub, 'hub');

    this.resultsRoot =
      this.createOwnedMount(results, 'results');
  }

  setModules(options = {}) {
    for (const key of [
      'api', 'game', 'world', 'race',
      'career', 'season', 'rules', 'roster',
      'raceAI', 'life', 'timing', 'arcade',
      'input', 'audio', 'venues',
      'professions', 'saveManager'
    ]) {
      if (own(options, key)) {
        this[key] = options[key];
      }
    }

    this.hud?.refreshCourse();

    this.scheduleRender();

    return true;
  }


  /* =======================================================
     11. EVENT CONNECTIONS
  ======================================================= */

  bindEvents() {
    const signal = this.abortController.signal;

    document.addEventListener(
      'click',
      this.handleClick,
      { signal }
    );

    document.addEventListener(
      'submit',
      this.handleSubmit,
      { signal }
    );

    document.addEventListener(
      'bwp:screenchange',
      event => {
        const screen =
          event.detail?.screen ||
          call(this.api, 'getScreen');

        if (screen === 'hub') {
          this.renderHub();
        }

        if (screen === 'menu') {
          this.renderMenu();
        }

        if (screen === 'setup') {
          this.renderSetup();
        }

        if (screen === 'results' && this.lastResult) {
          this.renderResults(this.lastResult);
        }
      },
      { signal }
    );

    document.addEventListener(
      'bwp:race:race-finished',
      event => {
        const result =
          event.detail?.result ||
          call(this.race, 'getResults');

        if (result) {
          this.lastResult = result;
          this.renderResults(result);
        }
      },
      { signal }
    );

    for (const event of [
      'bwp:career:career-created',
      'bwp:career:career-restored',
      'bwp:season:season-started',
      'bwp:roster:roster-year-advanced',
      'bwp:roster:athlete-edited',
      'bwp:roster:athlete-transfer',
      'bwp:roster:national-teams-selected',
      'bwp:profession:profession-task-completed',
      'bwp:profession:profession-promoted',
      'bwp:profession:profession-changed',
      'bwp:profession:profession-contract-signed',
      'bwp:venue:venue-loaded',
      'bwp:venue:weather-changed'
    ]) {
      document.addEventListener(
        event,
        () => this.scheduleRender(),
        { signal }
      );
    }

    document.addEventListener(
      'bwp:venue:venue-loaded',
      () => {
        if (this.hud) {
          this.hud.minimap.courseKey = null;
          this.hud.refreshCourse();
        }
      },
      { signal }
    );

    document.addEventListener(
      'input',
      event => {
        if (event.target.id !== 'bwp-athlete-query') {
          return;
        }

        clearTimeout(this.searchTimer);

        this.filters.query =
          event.target.value.trim();

        this.filters.page = 1;

        this.searchTimer = setTimeout(
          () => this.renderAthleteRows(),
          UI_CONFIG.searchDelay
        );
      },
      { signal }
    );
  }

  scheduleRender() {
    if (this.disposed || this.renderTimer) return;

    this.renderTimer = setTimeout(() => {
      this.renderTimer = null;

      const screen =
        call(this.api, 'getScreen');

      if (!screen || screen === 'hub') {
        this.renderHub();
      }
    }, 50);
  }

  notify(message, type = 'info') {
    if (typeof this.api?.toast === 'function') {
      this.api.toast(message, type);
      return;
    }

    byId('bwp-ui-toast')?.remove();

    const element = document.createElement('div');

    element.id = 'bwp-ui-toast';

    element.className = 'bwp-toast';

    element.setAttribute('role', 'status');

    element.textContent = message;

    document.body.append(element);

    clearTimeout(this.toastTimer);

    this.toastTimer = setTimeout(
      () => element.remove(),
      3000
    );
  }

  getProfile() {
    return call(this.career, 'getProfile') ||
      this.career?.profile ||
      null;
  }

  showScreen(screen) {
    if (typeof this.api?.showScreen === 'function') {
      this.api.showScreen(screen);
      return true;
    }

    if (screen === 'menu') this.renderMenu();
    if (screen === 'setup') this.renderSetup();
    if (screen === 'hub') this.renderHub();

    return false;
  }


  /* =======================================================
     12. MAIN MENU
  ======================================================= */

  renderMenu() {
    if (!this.menuRoot) return false;

    const modes = UI_GAME_MODES.filter(mode =>
      this.modeCategory === 'all' ||
      mode.category === this.modeCategory
    );

    this.menuRoot.innerHTML = `
      <div class="bwp-hero">
        <span class="bwp-overline">
          GLOBAL WINTER SPORTS SIMULATION
        </span>
        <h2>BIATHLON WORLD PRO</h2>
        <p>CREATE YOUR LEGACY</p>
        <div class="bwp-actions">
          ${button('저장 불러오기','show-saves',{},'primary')}
          ${button('커리어 센터','open-hub')}
          ${button('설정','page',{page:'settings'})}
        </div>
      </div>

      <div class="bwp-actions">
        ${Object.entries(UI_MODE_CATEGORIES)
          .map(([id, label]) =>
            button(
              label,
              'mode-category',
              {category:id},
              id === this.modeCategory ? 'primary' : ''
            )
          ).join('')}
      </div>

      <div class="bwp-mode-grid" style="margin-top:14px">
        ${modes.map(mode => `
          <button type="button"
            class="bwp-mode"
            data-ui-action="select-mode"
            data-mode="${esc(mode.id)}"
          >
            <span class="bwp-mode-icon">
              ${esc(mode.icon)}
            </span>
            <strong>${esc(mode.name)}</strong>
            <span class="bwp-muted">
              ${esc(mode.description)}
            </span>
          </button>
        `).join('')}
      </div>

      <p class="bwp-muted" style="margin-top:14px">
        창작 선수와 경기장으로 구성된 독립적인 게임입니다.
        실제 단체 및 브랜드와의 공식 제휴를 의미하지 않습니다.
      </p>
    `;

    return true;
  }


  /* =======================================================
     13. ATHLETE CREATION
  ======================================================= */

  getSupportedCountries() {
    const stats =
      call(this.roster, 'getPopulationStatistics');

    const codes = arr(
      stats?.nationalPopulations
    ).map(row => row.country);

    if (codes.length) return codes;

    // Without the updated roster, China is not assumed
    // to be supported by the career engine.

    return Object.keys(UI_COUNTRIES)
      .filter(code => code !== 'CHN');
  }

  renderSetup() {
    if (!this.setupRoot) return false;

    const mode = UI_GAME_MODES.find(
      item => item.id === this.selectedMode
    ) || UI_GAME_MODES[0];

    const countries = this.getSupportedCountries();

    if (!countries.includes(this.setup.country)) {
      this.setup.country = countries[0] || 'KOR';
    }

    this.setupRoot.innerHTML = `
      <div class="bwp-hero">
        <span class="bwp-overline">NEW CAREER</span>
        <h2>${esc(mode.name)}</h2>
        <p>새로운 가상 캐릭터를 생성하세요.</p>
      </div>

      ${panel('선수 및 캐릭터 설정', `
        <form data-ui-form="setup" class="bwp-form">

          ${field('선수 이름', `
            <input name="name"
              maxlength="40"
              placeholder="창작 선수 이름"
              value="${esc(this.setup.name)}"
              required
            />
          `)}

          ${field('국가', `
            <select name="country">
              ${countryOptions(
                this.setup.country,false,countries
              )}
            </select>
          `)}

          ${field('성별', `
            <select name="gender">
              ${optionsHTML([
                {value:'male',label:'남자'},
                {value:'female',label:'여자'}
              ],this.setup.gender)}
            </select>
          `)}

          ${field('게임 시작 나이', `
            <input type="number"
              name="age"
              min="13"
              max="45"
              value="${this.setup.age}"
              required
            />
          `)}

          ${field('시작 시즌', `
            <input type="number"
              name="year"
              min="2027"
              max="2100"
              value="${this.setup.year}"
            />
          `)}

          ${field('캐릭터 외형 프리셋', `
            <select name="appearanceSeed">
              ${optionsHTML(
                Array.from({length:12},(_,i)=>({
                  value:i+1,
                  label:`캐릭터 ${String(i+1).padStart(2,'0')}`
                })),
                this.setup.appearanceSeed
              )}
            </select>
          `)}

          <button type="submit" class="bwp-btn primary">
            게임 시작
          </button>

          ${button('뒤로','main-menu')}

        </form>
      `)}

      <p class="bwp-muted">
        캐릭터 외형은 가상 프리셋입니다.
        실제 3D 외형 반영은 player.js 연결에 따라 달라집니다.
      </p>
    `;

    return true;
  }

  async startMode(formData) {
    if (this.pending) return false;

    const name = String(formData.name || '').trim();

    if (!name) {
      this.notify('선수 이름을 입력해주세요.');
      return false;
    }

    const country = String(formData.country || 'KOR');

    if (!this.getSupportedCountries().includes(country)) {
      this.notify('현재 커리어 엔진에서 지원하지 않는 국가입니다.');
      return false;
    }

    const profession = ({
      'my-coach': 'coach',
      'my-nation': 'headCoach',
      'my-team': 'teamManager',
      'my-service': 'service',
      'my-analyst': 'analyst',
      'my-academy': 'academyDirector',
      'my-media': 'commentator',
      'my-event': 'eventDirector'
    })[this.selectedMode] || 'athlete';

    this.setup = {
      name: name.slice(0,40),
      country,
      gender: formData.gender === 'female'
        ? 'female' : 'male',
      age: Math.round(clamp(formData.age,13,45)),
      year: Math.round(clamp(formData.year,2027,2100)),
      appearanceSeed: Math.round(
        clamp(formData.appearanceSeed,1,12)
      ),
      mode: this.selectedMode,
      profession
    };

    return this.runAsync(async () => {
      let result;

      if (typeof this.onStartMode === 'function') {
        result = await this.onStartMode(
          this.selectedMode,
          {...this.setup}
        );

      } else if (
        typeof this.game?.startMode === 'function'
      ) {
        if (
          typeof this.game.supportsMode === 'function' &&
          !this.game.supportsMode(this.selectedMode)
        ) {
          throw new Error(
            '이 게임 모드는 아직 실행 엔진에 연결되지 않았습니다.'
          );
        }

        result = await this.game.startMode(
          this.selectedMode,
          {...this.setup}
        );

      } else {
        throw new Error(
          'core/game.js의 게임 시작 기능이 연결되지 않았습니다.'
        );
      }

      if (result === false) {
        throw new Error('게임을 시작하지 못했습니다.');
      }

      this.notify('게임 시작 요청을 처리했습니다.');

      return result ?? true;
    });
  }


  /* =======================================================
     14. CAREER HUB
  ======================================================= */

  openPage(page) {
    if (!UI_NAVIGATION.some(row => row[0] === page)) {
      return false;
    }

    this.page = page;

    this.showScreen('hub');

    this.renderHub();

    return true;
  }

  renderHub() {
    if (!this.hubRoot) return false;

    const profile = this.getProfile();

    const current = UI_NAVIGATION.find(
      row => row[0] === this.page
    );

    this.hubRoot.innerHTML = `
      <div class="bwp-hero">
        <span class="bwp-overline">
          CAREER MANAGEMENT CENTER
        </span>
        <h2>${esc(current?.[1] || '커리어 센터')}</h2>
        <p>
          ${esc(profile?.name || 'BWP PLAYER')}
          · ${esc(countryText(profile?.country))}
          · ${esc(profile?.currentYear || '2027')} 시즌
        </p>
        <div class="bwp-actions">
          ${button('메인 메뉴','main-menu')}
          ${button('저장','save-all',{},'primary')}
        </div>
      </div>

      <div class="bwp-layout">

        <nav class="bwp-sidebar"
          aria-label="커리어 메뉴">

          ${UI_NAVIGATION.map(([id,name,icon]) => `
            <button type="button"
              class="bwp-nav ${id===this.page?'active':''}"
              data-ui-action="page"
              data-page="${id}"
              ${id===this.page
                ? 'aria-current="page"' : ''}
            >${esc(icon)} ${esc(name)}</button>
          `).join('')}

        </nav>

        <main class="bwp-content">
          ${this.renderPage()}
        </main>

      </div>
    `;

    return true;
  }

  renderPage() {
    switch (this.page) {

      case 'dashboard':
        return this.renderDashboard();

      case 'career':
        return this.renderCareer();

      case 'calendar':
        return this.renderCalendar();

      case 'athletes':
        return this.renderAthletes();

      case 'comparison':
        return this.renderComparison();

      case 'national':
        return this.renderNationalTeam();

      case 'scouting':
        return this.renderScouting();

      case 'transfers':
        return this.renderTransfers();

      case 'brands':
        return this.renderBrands();

      case 'professions':
        return this.renderProfessions();

      case 'venues':
        return this.renderVenues();

      case 'records':
        return this.renderRecords();

      case 'settings':
        return this.renderSettings();

      default:
        return empty();
    }
  }


  /* =======================================================
     15. MAIN DASHBOARD
  ======================================================= */

  renderDashboard() {
    const profile = this.getProfile();

    const career =
      call(this.career,'getDashboard') || {};

    const stats =
      call(this.career,'getStatistics') ||
      career.statistics ||
      {};

    const population =
      call(this.roster,'getPopulationStatistics') || {};

    const venue =
      call(this.venues,'getCurrentVenue');

    const next =
      call(this.season,'getNextCompetition');

    const economy =
      this.professions?.economy?.getSummary?.();

    return `
      <div class="bwp-grid">
        ${stat('선수 OVR',profile?.overall ?? '—')}
        ${stat('커리어 레벨',profile?.level ?? '—')}
        ${stat('통산 우승',integerText(stats.wins))}
        ${stat('세계 등록 선수',integerText(population.active),'명')}
        ${stat('가상 직업 잔액',money(economy?.balance))}
      </div>

      <div class="bwp-grid two">
        ${panel('다음 경기', next ? `
          <div class="bwp-card">
            <h3>${esc(next.name || next.eventName)}</h3>
            <p>${esc(formatDate(next.date))}</p>
            <p class="bwp-muted">
              ${esc(next.venueName || '개최지 미정')}
            </p>
            ${button('시즌 일정 보기','page',{page:'calendar'},'primary')}
          </div>
        ` : empty('예정된 경기가 없습니다.'))}

        ${panel('현재 경기장', venue ? `
          <div class="bwp-card">
            <h3>${esc(venue.name)}</h3>
            <p>${esc(countryText(venue.country))}</p>
            <span class="bwp-tag">
              ${esc(venue.grade)} CLASS
            </span>
            ${button('경기장 센터','page',{page:'venues'})}
          </div>
        ` : empty('경기장 엔진이 연결되지 않았습니다.'))}
      </div>

      ${panel('빠른 메뉴', `
        <div class="bwp-grid">
          ${button('세계 선수 검색','page',{page:'athletes'})}
          ${button('국가대표팀','page',{page:'national'})}
          ${button('스카우팅','page',{page:'scouting'})}
          ${button('직업 커리어','page',{page:'professions'})}
          ${button('시즌 기록실','page',{page:'records'})}
        </div>
      `)}

      ${panel('최근 소식',
        arr(career.news).length
          ? arr(career.news).slice(-5).reverse()
            .map(news => `
              <div class="bwp-card" style="margin-bottom:8px">
                <h4>${esc(news.title)}</h4>
                <p class="bwp-muted">
                  ${esc(news.description || news.message)}
                </p>
              </div>
            `).join('')
          : empty('새로운 커리어 소식이 없습니다.')
      )}
    `;
  }


  /* =======================================================
     16. ATHLETE CAREER SCREEN
  ======================================================= */

  renderCareer() {
    const profile = this.getProfile();

    if (!profile) {
      return empty('선수 커리어를 먼저 생성해주세요.');
    }

    const stats =
      call(this.career,'getStatistics') || {};

    const radar =
      rowsOf(call(this.career,'getAttributeRadar'));

    const attributes = profile.attributes?.values ||
      profile.attributes ||
      this.career?.attributes?.values ||
      {};

    const keys = Object.keys(UI_ATTRIBUTES);

    const selected = [
      'speed','endurance','technique',
      'consistency','raceIntelligence','adaptability'
    ];

    return `
      ${panel('선수 프로필', `
        <div class="bwp-card">
          <span class="bwp-overline">
            ${esc(gradeText(profile.overall))}
          </span>
          <h2>${esc(profile.name)}</h2>
          <p>${esc(countryText(profile.country))}
            · ${esc(genderText(profile.gender))}
            · 게임 나이 ${esc(profile.age)}
          </p>
          <p>${esc(profile.team || '미소속')}</p>
          <p class="bwp-muted">
            ${esc(profile.tier || '')}
            · ${profile.retired?'은퇴':'활동 중'}
          </p>
        </div>
      `)}

      <div class="bwp-grid">
        ${stat('OVR',profile.overall)}
        ${stat('레벨',profile.level)}
        ${stat('스킬 포인트',profile.skillPoints)}
        ${stat('우승',integerText(stats.wins))}
        ${stat('시상대',integerText(stats.podiums))}
        ${stat('출전',integerText(stats.starts))}
      </div>

      <div class="bwp-grid two">

        ${panel('선수 능력치',
          keys.map(key =>
            bar(UI_ATTRIBUTES[key],attributes[key])
          ).join('')
        )}

        ${panel('종합 능력치',
          radar.length >= 3
            ? this.chart.radar([{
                label:profile.name,
                values:radar.map(row=>row.value)
              }],
              radar.map(row=>row.name || row.key))
            : this.chart.radar([{
                label:profile.name,
                values:selected.map(key=>attributes[key])
              }],
              selected.map(key=>UI_ATTRIBUTES[key]))
        )}

      </div>

      ${panel('시즌별 성장',
        this.chart.line(
          rowsOf(call(this.career,'getSeasonGrowthChart')),
          [{key:'overall',label:'OVR'}],
          {xKey:'year',min:0,max:99}
        )
      )}

      ${panel('커리어 관리', `
        <div class="bwp-actions">
          ${button('경기 일정','page',{page:'calendar'})}
          ${button('선수 기록','page',{page:'records'})}
          ${button('은퇴 후 직업','page',{page:'professions'})}
        </div>
      `)}
    `;
  }


  /* =======================================================
     17. SEASON CALENDAR
  ======================================================= */

  renderCalendar() {
    const source =
      call(this.season,'getPlayerCalendar') ||
      call(this.career,'getCompetitionCalendar') ||
      [];

    const events = rowsOf(source)
      .slice(0,UI_CONFIG.maximumCalendarRows);

    return panel('시즌 대회 일정', `
      <div class="bwp-actions">
        ${button('다음 경기까지 진행','next-competition',{},'primary')}
        ${button('다음 시즌','next-season')}
      </div>

      ${table(
        ['일정','대회','경기장','종목','상태','참가'],
        events.map(event=>[
          esc(formatDate(event.date)),
          esc(event.name || event.eventName),
          esc(event.venueName || '미정'),
          esc(UI_FORMATS[event.format] || event.format),
          esc(event.completed?'완료':'예정'),
          event.completed ? '—' :
            button('참가','start-competition',{
              'event-id':event.id
            })
        ])
      )}
    `);
  }


  /* =======================================================
     18. WORLD ATHLETE SEARCH
  ======================================================= */

  renderAthletes() {
    const filters = this.filters;

    return panel('세계 선수 데이터베이스', `

      <form class="bwp-form"
        data-ui-form="athlete-search">

        ${field('선수 검색',`
          <input
            id="bwp-athlete-query"
            name="query"
            value="${esc(filters.query)}"
            placeholder="선수 이름, 국가, 팀"
            autocomplete="off"
          />
        `)}

        ${field('국가',`
          <select name="country">
            ${countryOptions(filters.country)}
          </select>
        `)}

        ${field('성별',`
          <select name="gender">
            ${optionsHTML([
              {value:'',label:'전체'},
              {value:'male',label:'남자'},
              {value:'female',label:'여자'}
            ],filters.gender)}
          </select>
        `)}

        ${field('연령 구분',`
          <select name="ageGroup">
            ${optionsHTML([
              {value:'',label:'전체'},
              {value:'youth',label:'유소년'},
              {value:'junior',label:'주니어'},
              {value:'senior',label:'성인'}
            ],filters.ageGroup)}
          </select>
        `)}

        ${field('최소 OVR',`
          <input type="number"
            name="minimumOverall"
            min="30" max="99"
            value="${esc(filters.minimumOverall)}"
            placeholder="전체"
          />
        `)}

        ${field('최소 POT',`
          <input type="number"
            name="minimumPotential"
            min="30" max="99"
            value="${esc(filters.minimumPotential)}"
            placeholder="전체"
          />
        `)}

        ${field('선수 상태',`
          <select name="status">
            ${optionsHTML([
              {value:'active',label:'활동 선수'},
              {value:'retired',label:'은퇴 선수'},
              {value:'all',label:'전체'}
            ],filters.status)}
          </select>
        `)}

        ${field('정렬 기준',`
          <select name="sort">
            ${optionsHTML([
              {value:'overall',label:'OVR'},
              {value:'potential',label:'POT'},
              {value:'age',label:'나이'},
              {value:'name',label:'이름'},
              {value:'form',label:'컨디션'}
            ],filters.sort)}
          </select>
        `)}

        ${field('정렬 방향',`
          <select name="order">
            ${optionsHTML([
              {value:'desc',label:'높은 순'},
              {value:'asc',label:'낮은 순'}
            ],filters.order)}
          </select>
        `)}

        <button class="bwp-btn primary"
          type="submit">검색</button>

        ${button('초기화','reset-search')}

      </form>

      <div id="bwp-athlete-results">
        ${this.buildAthleteRows()}
      </div>

    `, '모든 선수와 능력치는 가상 게임 데이터입니다.');
  }

  getSearchResult() {
    const filters = Object.fromEntries(
      Object.entries(this.filters).filter(
        ([,value])=>value!=='' && value!=null
      )
    );

    return call(
      this.roster,
      'searchAthletes',
      filters
    ) || {
      total:0,
      page:1,
      pageCount:1,
      rows:[]
    };
  }

  buildAthleteRows() {
    const result = this.getSearchResult();

    return `
      <div class="bwp-actions">
        <span class="bwp-muted">
          비교 선택 ${this.comparisonIds.length}/2
        </span>
        ${button('선수 비교','page',{page:'comparison'})}
        ${button('비교 초기화','clear-comparison')}
      </div>

      ${table(
        ['선수','국가','구분','나이','OVR','POT','상세','비교'],
        arr(result.rows).map(row=>[
          `<strong>${esc(row.name)}</strong>`,
          esc(countryText(row.country)),
          esc(ageGroupText(row.ageGroup)),
          esc(row.age),
          `<span class="bwp-rating">${esc(row.overall)}</span>`,
          `<span class="bwp-rating">${esc(row.potential)}</span>`,
          button('상세','athlete-detail',{'athlete-id':row.id}),
          button(
            this.comparisonIds.includes(row.id)?'해제':'선택',
            'compare-toggle',
            {'athlete-id':row.id},
            this.comparisonIds.includes(row.id)?'primary':''
          )
        ])
      )}

      <div class="bwp-pager">
        <span>
          검색 결과 ${integerText(result.total)}명
        </span>
        <div class="bwp-actions">
          ${button('이전','search-page',{
            page:Math.max(1,number(result.page,1)-1)
          })}
          <span>
            ${integerText(result.page)} /
            ${integerText(result.pageCount)}
          </span>
          ${button('다음','search-page',{
            page:Math.min(
              number(result.pageCount,1),
              number(result.page,1)+1
            )
          })}
        </div>
      </div>
    `;
  }

  renderAthleteRows() {
    const root = byId('bwp-athlete-results');

    if (!root) return;

    root.innerHTML = this.buildAthleteRows();
  }


  /* =======================================================
     19. ATHLETE PROFILE DIALOG
  ======================================================= */

  openAthlete(id) {
    const athlete =
      call(this.roster,'getAthlete',id);

    if (!athlete) {
      this.notify('선수 정보를 찾을 수 없습니다.');
      return false;
    }

    const attributes = athlete.attributes || {};

    this.openDialog(athlete.name,`
      <div class="bwp-grid">
        ${stat('OVR',athlete.overall)}
        ${stat('POT',athlete.potential)}
        ${stat('최고 OVR',athlete.peakOverall)}
        ${stat('가상 컨디션',athlete.form)}
      </div>

      <div class="bwp-card" style="margin-top:12px">
        <h3>${esc(countryText(athlete.country))}</h3>
        <p>${esc(genderText(athlete.gender))}
          · ${esc(ageGroupText(athlete.ageGroup))}
          · 게임 나이 ${esc(athlete.age)}
        </p>
        <p>${esc(athlete.team || '미소속')}</p>
        <p class="bwp-muted">
          ${esc(athlete.styleName || athlete.style)}
        </p>
      </div>

      ${Object.keys(UI_ATTRIBUTES).map(key =>
        bar(UI_ATTRIBUTES[key],attributes[key])
      ).join('')}

      <div class="bwp-grid">
        ${stat('우승',integerText(athlete.statistics?.wins))}
        ${stat('시상대',integerText(athlete.statistics?.podiums))}
        ${stat('출전',integerText(athlete.statistics?.starts))}
      </div>

      <div class="bwp-actions">
        ${button('비교 선택','compare-toggle',{
          'athlete-id':id
        })}
        ${athlete.retired ? '' :
          button('관찰 명단 추가','scout-add',{
            'athlete-id':id
          },'primary')
        }
      </div>
    `);

    return true;
  }


  /* =======================================================
     20. ATHLETE COMPARISON
  ======================================================= */

  toggleComparison(id) {
    if (this.comparisonIds.includes(id)) {
      this.comparisonIds = this.comparisonIds
        .filter(value=>value!==id);

    } else {
      if (this.comparisonIds.length >= 2) {
        this.notify('비교 선수는 두 명까지 선택할 수 있습니다.');
        return false;
      }

      this.comparisonIds.push(id);
    }

    this.renderAthleteRows();

    if (this.page === 'comparison') {
      this.renderHub();
    }

    this.notify(
      `비교 선수 ${this.comparisonIds.length}/2명`
    );

    return true;
  }

  renderComparison() {
    if (this.comparisonIds.length !== 2) {
      return panel('선수 비교',`
        ${empty('세계 선수 화면에서 가상 선수 두 명을 선택해주세요.')}
        ${button('선수 검색','page',{page:'athletes'},'primary')}
      `);
    }

    const comparison = call(
      this.roster,
      'compareAthletes',
      ...this.comparisonIds
    );

    if (!comparison) return empty();

    const a = comparison.athleteA;
    const b = comparison.athleteB;

    const keys = [
      'speed','endurance','technique',
      'consistency','finishing','adaptability'
    ];

    return `
      <div class="bwp-grid two">
        ${[a,b].map(athlete=>panel(
          athlete.name,
          `
            <p>${esc(countryText(athlete.country))}</p>
            <div class="bwp-grid" style="margin-top:12px">
              ${stat('OVR',athlete.overall)}
              ${stat('POT',athlete.potential)}
            </div>
          `
        )).join('')}
      </div>

      ${panel('종합 비교',this.chart.radar([
        {
          label:a.name,
          values:keys.map(key=>a.attributes?.[key])
        },
        {
          label:b.name,
          values:keys.map(key=>b.attributes?.[key])
        }
      ],keys.map(key=>UI_ATTRIBUTES[key])))}

      ${panel('세부 능력치 비교',
        table(
          ['능력치',a.name,b.name,'차이'],
          arr(comparison.attributes).map(row=>[
            esc(row.name),
            esc(row.athleteA),
            esc(row.athleteB),
            esc(number(row.difference)>0
              ? `+${row.difference}`
              : row.difference)
          ])
        )
      )}

      <div class="bwp-actions">
        ${button('비교 초기화','clear-comparison')}
        ${button('선수 검색','page',{page:'athletes'})}
      </div>
    `;
  }


  /* =======================================================
     21. NATIONAL TEAM SCREEN
  ======================================================= */

  renderNationalTeam() {
    const filters = this.nationalFilters;

    const result = call(
      this.roster,
      'getNationalTeam',
      filters.country,
      filters
    );

    const teamTable = rows=>table(
      ['선수','나이','OVR','POT','상세'],
      arr(rows).map(row=>[
        esc(row.name),
        esc(row.age),
        esc(row.overall),
        esc(row.potential),
        button('보기','athlete-detail',{
          'athlete-id':row.id
        })
      ])
    );

    return `
      ${panel('국가대표팀 조회',`
        <form class="bwp-form" data-ui-form="national">

          ${field('국가',`
            <select name="country">
              ${countryOptions(filters.country,false)}
            </select>
          `)}

          ${field('성별',`
            <select name="gender">
              ${optionsHTML([
                {value:'male',label:'남자'},
                {value:'female',label:'여자'}
              ],filters.gender)}
            </select>
          `)}

          ${field('대표팀 구분',`
            <select name="ageGroup">
              ${optionsHTML([
                {value:'youth',label:'유소년'},
                {value:'junior',label:'청소년·주니어'},
                {value:'senior',label:'성인'}
              ],filters.ageGroup)}
            </select>
          `)}

          <button class="bwp-btn primary"
            type="submit">조회</button>

        </form>
      `)}

      ${panel(
        '국가대표 명단',
        result
          ? `<p class="bwp-muted">
              ${result.provisional?'잠정 명단':'확정 명단'}
             </p>
             ${teamTable(result.nationalTeam)}`
          : empty()
      )}

      ${panel(
        '대표 후보 및 육성팀',
        teamTable(result?.developmentTeam)
      )}
    `;
  }


  /* =======================================================
     22. SCOUTING SYSTEM
  ======================================================= */

  renderScouting() {
    const result = call(
      this.roster,
      'findProspects',
      {
        maximumAge:20,
        minimumPotential:85,
        pageSize:30
      }
    );

    const shortlist = arr(
      call(this.roster,'getScoutingList')
    );

    return `
      ${panel('세계 유망주 TOP 30',
        table(
          ['선수','국가','나이','OVR','POT','관찰'],
          rowsOf(result).map(row=>[
            esc(row.name),
            esc(countryText(row.country)),
            esc(row.age),
            esc(row.overall),
            `<span class="bwp-rating">${esc(row.potential)}</span>`,
            button('추가','scout-add',{
              'athlete-id':row.id
            })
          ])
        )
      )}

      ${panel('나의 스카우팅 명단',
        table(
          ['선수','국가','POT','보고서','관리'],
          shortlist.filter(row=>row.athlete)
            .map(row=>[
              esc(row.athlete.name),
              esc(countryText(row.athlete.country)),
              esc(row.athlete.potential),
              button('분석','scout-report',{
                'athlete-id':row.athleteId
              }),
              button('삭제','scout-remove',{
                'athlete-id':row.athleteId
              })
            ])
        )
      )}
    `;
  }

  openScoutingReport(id) {
    const report = call(
      this.roster,'getScoutingReport',id
    );

    if (!report) return false;

    this.openDialog('스카우팅 보고서',`
      <h3>${esc(report.athlete?.name)}</h3>

      <div class="bwp-grid" style="margin-top:12px">
        ${stat('스카우팅 점수',report.scoutScore)}
        ${stat('성장 가능 수치',report.growthRoom)}
        ${stat('가상 잠재력',report.athlete?.potential)}
      </div>

      <p style="margin-top:12px">
        ${esc(report.recommendation)}
      </p>

      ${panel('게임 능력치 강점',
        arr(report.strengths).map(row=>
          bar(row.name,row.value)
        ).join('')
      )}

      ${panel('성장 가능 능력치',
        arr(report.developmentAreas).map(row=>
          bar(row.name,row.value)
        ).join('')
      )}
    `);

    return true;
  }


  /* =======================================================
     23. TRANSFER MARKET
  ======================================================= */

  renderTransfers() {
    const history = arr(
      call(this.roster,'getTransferHistory')
    ).slice(-50).reverse();

    const open = call(
      this.roster,'isTransferWindowOpen'
    );

    const managerRole =
      this.professions?.currentRole;

    const country =
      this.getProfile()?.country || 'KOR';

    const candidates = call(
      this.roster,'searchAthletes',{
        country,
        ageGroup:'senior',
        pageSize:20
      }
    );

    return `
      ${panel('이적시장 현황',`
        <span class="bwp-tag">
          ${open?'이적시장 OPEN':'이적시장 CLOSED'}
        </span>
        <p class="bwp-muted" style="margin-top:10px">
          실제 화폐가 사용되지 않는 가상 이적 시스템입니다.
        </p>
      `)}

      ${panel('최근 이적 기록',
        table(
          ['시즌','선수','구분','이전 소속','새 소속'],
          history.map(row=>[
            esc(row.year),
            esc(row.athleteName),
            esc(row.type==='team-transfer'?'팀 이적':'브랜드'),
            esc(row.from || '미계약'),
            esc(row.to || '미계약')
          ])
        )
      )}

      ${panel('선수 영입 후보',
        table(
          ['선수','소속팀','OVR','POT','관리'],
          rowsOf(candidates).map(row=>[
            esc(row.name),
            esc(row.team),
            esc(row.overall),
            esc(row.potential),
            open && managerRole==='teamManager'
              ? button('이적 검토','transfer-dialog',{
                  'athlete-id':row.id
                })
              : button('정보','athlete-detail',{
                  'athlete-id':row.id
                })
          ])
        )
      )}
    `;
  }

  openTransferDialog(id) {
    const athlete =
      call(this.roster,'getAthlete',id);

    if (!athlete) return false;

    const clubs = arr(call(
      this.roster,'getNationalClubs',athlete.country
    ));

    this.openDialog('가상 선수 이적',`
      <h3>${esc(athlete.name)}</h3>
      <p>${esc(athlete.team)}</p>

      <form class="bwp-form"
        data-ui-form="transfer"
        style="margin-top:15px">

        <input type="hidden"
          name="athleteId"
          value="${esc(id)}"
        />

        ${field('이적할 팀',`
          <select name="team" required>
            ${optionsHTML(
              clubs.map(row=>({
                value:row.id,
                label:row.name
              }))
            )}
          </select>
        `)}

        <button type="submit" class="bwp-btn primary">
          이적 확정
        </button>

      </form>
    `);

    return true;
  }


  /* =======================================================
     24. FICTIONAL BRAND CENTER
  ======================================================= */

  renderBrands() {
    const athletes = arr(
      call(this.roster,'getBrandRoster',this.selectedBrand)
    );

    const careerContracts =
      call(this.career,'getBrandContracts');

    const activeContracts =
      Array.isArray(careerContracts)
        ? careerContracts
        : rowsOf(careerContracts);

    return `
      ${panel('창작 브랜드 센터',`
        <div class="bwp-grid">
          ${UI_BRANDS.map((brand,index)=>`
            <button type="button"
              class="bwp-mode"
              data-ui-action="select-brand"
              data-brand="${esc(brand)}">

              <span class="bwp-mode-icon">
                ${['◆','▲','◇','◈'][index%4]}
              </span>

              <strong>${esc(brand)}</strong>

              <span class="bwp-muted">
                창작 게임 브랜드
              </span>

            </button>
          `).join('')}
        </div>
      `)}

      ${panel(`${this.selectedBrand} 소속 선수`,
        table(
          ['선수','국가','OVR','POT','프로필'],
          athletes.slice(0,50).map(row=>[
            esc(row.name),
            esc(countryText(row.country)),
            esc(row.overall),
            esc(row.potential),
            button('상세','athlete-detail',{
              'athlete-id':row.id
            })
          ])
        )
      )}

      ${panel('나의 가상 브랜드 계약',
        activeContracts.filter(
          row=>UI_BRANDS.includes(row.brand)
        ).map(row=>`
          <div class="bwp-card">
            <h3>${esc(row.brand)}</h3>
            <p>${esc(row.tier || 'CONTRACT')}</p>
            <p class="bwp-muted">
              ${esc(row.startYear || '')}
              ~ ${esc(row.endYear || '')}
            </p>
          </div>
        `).join('') ||
        empty('연결된 창작 브랜드 계약이 없습니다.')
      )}

      <div class="bwp-actions">
        ${button('브랜드 계약 센터 열기','brand-center')}
      </div>
    `;
  }


  /* =======================================================
     25. PROFESSIONAL CAREER DASHBOARD
  ======================================================= */

  renderProfessions() {
    const dashboard =
      call(this.professions,'getDashboard');

    if (!dashboard) {
      return empty('직업 커리어 엔진이 연결되지 않았습니다.');
    }

    const profile = dashboard.profile || {};

    const contract = dashboard.contract;

    const tasks = arr(dashboard.tasks);

    return `
      ${panel('현재 직업',`
        <span class="bwp-overline">
          PROFESSIONAL CAREER
        </span>
        <h2>${esc(profile.title || profile.name)}</h2>
        <p class="bwp-muted">${esc(profile.rankName)}</p>

        ${bar('다음 레벨 진행률',profile.levelProgress,100)}

        <div class="bwp-grid">
          ${stat('직업 레벨',profile.level)}
          ${stat('명성',profile.reputation)}
          ${stat('활동 횟수',profile.activities)}
          ${stat('스킬 포인트',profile.skillPoints)}
          ${stat('가상 잔액',money(dashboard.economy?.balance))}
          ${stat('조직 예산',money(dashboard.organizationBudget))}
        </div>
      `)}

      ${panel('전문 능력치',
        Object.entries(profile.skills || {})
          .map(([key,value])=>`
            ${bar(({
              knowledge:'전문 지식',
              analysis:'데이터 분석',
              leadership:'리더십',
              communication:'의사소통',
              planning:'기획 능력',
              management:'운영 능력',
              technology:'기술 활용',
              evaluation:'평가 능력',
              negotiation:'계약 협상',
              creativity:'창의성'
            })[key] || key,value)}

            ${profile.skillPoints>0 && value<99
              ? button('+1 포인트','profession-skill',{
                  skill:key
                })
              : ''}
          `).join('')
      )}

      ${panel('직업 활동',`
        <p class="bwp-muted">
          이번 게임 주간 활동
          ${esc(dashboard.weeklyActivities?.completed ?? 0)}
          /
          ${esc(dashboard.weeklyActivities?.maximum ?? 5)}
        </p>

        <div class="bwp-grid" style="margin-top:12px">
          ${tasks.map(task=>`
            <div class="bwp-card">
              <h4>${esc(task.name)}</h4>
              <p class="bwp-muted">
                ${esc(task.description)}
              </p>
              <p>기본 EXP ${esc(task.experience)}</p>
              ${task.completed
                ? '<span class="bwp-tag">완료</span>'
                : task.available
                  ? button('활동 시작','profession-task',{
                      'task-id':task.id
                    },'primary')
                  : '<span class="bwp-muted">사용 불가</span>'
              }
            </div>
          `).join('')}
        </div>
      `)}

      ${panel('가상 직업 계약',
        contract ? `
          <div class="bwp-card">
            <h3>${esc(contract.employer)}</h3>
            <p>가상 연봉 ${esc(money(contract.annualSalary))}</p>
            <p>${esc(contract.startYear)}
              ~ ${esc(contract.endYear)} 시즌</p>

            ${button('계약 종료','profession-resign',{},'danger')}
          </div>
        ` :
        arr(dashboard.contractOffers).map(offer=>`
          <div class="bwp-card" style="margin-bottom:8px">
            <h4>${esc(offer.employer)}</h4>
            <p>가상 연봉 ${esc(money(offer.annualSalary))}</p>
            <p class="bwp-muted">
              계약 기간 ${esc(offer.duration)}시즌
            </p>
            ${offer.eligible
              ? button('계약 체결','profession-contract',{
                  'offer-id':offer.id
                },'primary')
              : '<span class="bwp-muted">직급 조건 미충족</span>'
            }
          </div>
        `).join('') || empty()
      )}

      ${panel('직업별 조직 프로젝트',`
        <div class="bwp-grid">
          ${arr(dashboard.organizationProjects).map(project=>`
            <div class="bwp-card">
              <h4>${esc(project.name)}</h4>
              <p>${esc(money(project.cost))}</p>
              ${project.completed
                ? '<span class="bwp-tag">완료</span>'
                : project.affordable
                  ? button('진행','profession-project',{
                      'project-id':project.id
                    })
                  : '<span class="bwp-muted">예산 부족</span>'
              }
            </div>
          `).join('') || empty()}
        </div>
      `)}

      ${panel('새로운 직업 선택',`
        <div class="bwp-grid">
          ${arr(dashboard.professions).map(role=>`
            <div class="bwp-card">
              <h4>${esc(role.name)}</h4>
              <p class="bwp-muted">${esc(role.description)}</p>
              ${
                role.current
                  ? '<span class="bwp-tag">현재 직업</span>'
                  : role.unlocked && !role.requiresRetirement
                    ? button('전직','profession-switch',{
                        role:role.id
                      })
                    : '<span class="bwp-muted">전직 조건 미충족</span>'
              }
            </div>
          `).join('')}
        </div>
      `)}

      ${panel('직업 성장 기록',
        this.chart.line(
          rowsOf(call(this.professions,'getGrowthChart')),
          [
            {key:'level',label:'레벨'},
            {key:'reputation',label:'명성'}
          ],
          {xKey:'year',min:0,max:100}
        )
      )}

      ${panel('가상 재정 기록',
        this.chart.line(
          rowsOf(call(this.professions,'getFinancialChart')),
          [
            {key:'salary',label:'연봉'},
            {key:'bonus',label:'성과급'},
            {key:'balance',label:'잔액'}
          ],
          {xKey:'year'}
        )
      )}
    `;
  }

  openProfessionTask(taskId) {
    const task = arr(
      this.professions?.tasks?.getTasks?.()
    ).find(row=>row.id===taskId);

    if (!task) return false;

    this.openDialog(task.name,`
      <p>${esc(task.description)}</p>

      <form data-ui-form="profession-task"
        class="bwp-form" style="margin-top:15px">

        <input type="hidden"
          name="taskId"
          value="${esc(taskId)}"
        />

        ${field('활동 메모',`
          <textarea name="note"
            maxlength="500"
            placeholder="가상 게임 활동 메모"
          ></textarea>
        `)}

        ${taskId==='analyst-comparison' ? `
          <input type="hidden"
            name="firstId"
            value="${esc(this.comparisonIds[0] || '')}"
          />
          <input type="hidden"
            name="secondId"
            value="${esc(this.comparisonIds[1] || '')}"
          />
          <p class="bwp-muted">
            선수 비교 메뉴에서 선택한 두 선수를 사용합니다.
          </p>
        ` : ''}

        <button type="submit" class="bwp-btn primary">
          활동 완료
        </button>

      </form>
    `);

    return true;
  }


  /* =======================================================
     26. GLOBAL VENUE SELECTION
  ======================================================= */

  renderVenues() {
    const allVenues = arr(
      call(this.venues,'getVenues')
    );

    const venues = allVenues.filter(row=>
      !this.venueCountry ||
      row.country===this.venueCountry
    );

    const active =
      call(this.venues,'getCurrentVenue');

    const environment =
      call(this.venues,'getDashboard')?.environment;

    const course =
      call(this.venues,'getCourseInfo');

    const profile = arr(
      call(this.venues,'getElevationProfile',120)
    ).map(row=>({
      ...row,
      distanceLabel:
        `${decimalText(number(row.distance)/1000,1)} km`
    }));

    return `
      ${panel('세계 경기장',`
        <div class="bwp-grid">
          ${stat('등록 경기장',allVenues.length,'개')}
          ${stat('개최 국가',new Set(allVenues.map(row=>row.country)).size,'개국')}
        </div>

        <form class="bwp-form"
          data-ui-form="venue-filter"
          style="margin-top:14px">

          ${field('국가 선택',`
            <select name="country">
              ${countryOptions(this.venueCountry)}
            </select>
          `)}

          <button class="bwp-btn primary"
            type="submit">조회</button>
        </form>

        <div class="bwp-grid">
          ${venues.map(venue=>`
            <div class="bwp-card">
              <span class="bwp-overline">
                ${esc(countryText(venue.country))}
              </span>

              <h4>${esc(venue.name)}</h4>

              <span class="bwp-tag">
                ${esc(venue.grade)} CLASS
              </span>

              <p class="bwp-muted">
                창작 스키 코스 · 약
                ${integerText(venue.courseLength)}m
              </p>

              <p class="bwp-muted">
                관중석 설정
                ${integerText(venue.capacity)}명
              </p>

              ${active?.id===venue.id
                ? '<span class="bwp-tag">현재 경기장</span>'
                : button('이동','venue-travel',{
                    'venue-id':venue.id
                  })
              }
            </div>
          `).join('') || empty()}
        </div>
      `)}

      ${panel('현재 경기장 정보',
        active ? `
          <h3>${esc(active.name)}</h3>
          <div class="bwp-grid" style="margin-top:12px">
            ${stat('코스 길이',
              integerText(course?.length),'m')}
            ${stat('누적 상승고도',
              integerText(course?.elevationGain),'m')}
            ${stat('터널',arr(course?.tunnels).length,'개')}
            ${stat('육교',arr(course?.bridges).length,'개')}
            ${stat('가상 기온',
              environment?.temperature ?? '—','°C')}
          </div>
          <div class="bwp-actions">
            ${button('주간','venue-hour',{hour:12})}
            ${button('야간','venue-hour',{hour:21})}
            ${button('맑음','venue-weather',{weather:'clear'})}
            ${button('눈','venue-weather',{weather:'snow'})}
            ${button('안개','venue-weather',{weather:'fog'})}
          </div>
        ` : empty()
      )}

      ${panel('가상 코스 고도 그래프',
        this.chart.line(
          profile,
          [{key:'elevation',label:'상대 고도 (m)'}],
          {xKey:'distanceLabel',min:0}
        )
      )}

      ${panel('경기장 기록',
        table(
          ['선수','경기','기록','시즌'],
          arr(call(this.venues,'getVenueRecords'))
            .slice(0,30).map(row=>[
              esc(row.athleteName),
              esc(UI_FORMATS[row.format] || row.format),
              esc(formatTime(row.time)),
              esc(row.season)
            ])
        )
      )}
    `;
  }


  /* =======================================================
     27. RECORDS AND HALL OF FAME
  ======================================================= */

  renderRecords() {
    const history = rowsOf(
      call(this.career,'getRaceHistory')
    ).slice(-50).reverse();

    const hall = arr(
      call(this.roster,'getHallOfFame',{limit:30})
    );

    return `
      ${panel('나의 경기 기록',
        table(
          ['대회','종목','순위','기록'],
          history.map(row=>[
            esc(row.eventName || row.name),
            esc(UI_FORMATS[row.format] || row.format),
            esc(row.rank ?? '—'),
            esc(formatTime(
              row.officialTime ??
              row.adjustedTime ??
              row.finishTime
            ))
          ])
        )
      )}

      ${panel('세계 명예의 전당',
        table(
          ['순위','선수','국가','최고 OVR','레거시 점수'],
          hall.map(row=>[
            esc(row.hallOfFameRank),
            esc(row.name),
            esc(countryText(row.country)),
            esc(row.peakOverall),
            esc(integerText(row.legacyScore))
          ])
        )
      )}

      <div class="bwp-actions">
        ${button('선수 DB 백업','roster-backup')}
        ${button('인쇄','print')}
      </div>
    `;
  }


  /* =======================================================
     28. RACE RESULTS
  ======================================================= */

  renderResults(result) {
    if (!result || !this.resultsRoot) {
      return false;
    }

    this.lastResult = result;

    const rows = arr(result.rows)
      .slice(0,UI_CONFIG.maximumResultRows);

    const player = rows.find(row=>row.player) ||
      (
        typeof result.player==='object'
          ? result.player
          : {}
      );

    this.resultsRoot.innerHTML = `
      <div class="bwp-hero">
        <span class="bwp-overline">OFFICIAL GAME RESULTS</span>
        <h2>${esc(result.eventName || '경기 결과')}</h2>
        <p>${esc(UI_FORMATS[result.format] || result.format)}
          · ${esc(result.courseName || '')}
        </p>
      </div>

      <div class="bwp-grid">
        ${stat('최종 순위',player.rank ?? result.rank ?? '—')}
        ${stat('공식 기록',formatTime(
          player.officialTime ??
          result.officialTime ??
          player.finishTime
        ))}
        ${stat('우승자',result.winner?.name || '—')}
        ${stat('게임 최고속도',
          decimalText(player.maxSpeedKmh),'km/h')}
        ${stat('가상 리듬게임 페널티',
          decimalText(player.penaltySeconds ?? result.penaltySeconds),'초')}
      </div>

      ${panel('최종 순위표',
        table(
          ['순위','선수','국가','공식 기록','상태'],
          rows.map(row=>[
            esc(row.rank ?? '—'),
            `${row.player?'★ ':''}${esc(row.name)}`,
            esc(countryText(row.country)),
            esc(formatTime(
              row.officialTime ??
              row.adjustedTime ??
              row.finishTime
            )),
            esc(({
              finished:'완주',
              dnf:'중도 종료',
              dns:'미출전',
              dsq:'실격'
            })[row.status] || row.status || '')
          ])
        )
      )}

      ${panel('랩별 기록',
        this.chart.line(
          arr(player.lapTimes).map((row,index)=>({
            lap:`LAP ${index+1}`,
            time:typeof row==='number'
              ? row : row.time ?? row.duration
          })),
          [{key:'time',label:'랩 기록 (초)'}],
          {xKey:'lap'}
        )
      )}

      ${panel('리듬 챌린지 기록',
        table(
          ['챌린지','PERFECT','GOOD','MISS','게임 점수'],
          arr(player.rhythmResults).map((row,index)=>[
            esc(index+1),
            esc(row.perfect ?? '—'),
            esc(row.good ?? '—'),
            esc(row.miss ?? '—'),
            esc(row.score ?? '—')
          ])
        )
      )}

      <div class="bwp-actions">
        ${button('커리어 센터','open-hub',{},'primary')}
        ${button('CSV 기록 내보내기','export-results')}
        ${button('결과 인쇄','print')}
        ${button('메인 메뉴','main-menu')}
      </div>
    `;

    return true;
  }


  /* =======================================================
     29. GRAPHICS / AUDIO / CONTROLS SETTINGS
  ======================================================= */

  renderSettings() {
    const settings =
      call(this.api,'getSettings') || {};

    const quality =
      this.venues?.quality ||
      settings.venueQuality ||
      settings.graphicsQuality ||
      'high';

    return `
      ${panel('그래픽 및 게임 설정',`
        <form class="bwp-form"
          data-ui-form="settings">

          ${field('그래픽 품질',`
            <select name="venueQuality">
              ${optionsHTML([
                {value:'low',label:'LOW'},
                {value:'medium',label:'MEDIUM'},
                {value:'high',label:'HIGH'},
                {value:'ultra',label:'ULTRA'},
                {value:'cinematic',label:'CINEMATIC'}
              ],quality)}
            </select>
          `)}

          ${field('카메라 모드',`
            <select name="cameraMode">
              ${optionsHTML([
                {value:'first',label:'1인칭'},
                {value:'third',label:'3인칭'},
                {value:'close',label:'근접'},
                {value:'far',label:'원거리'},
                {value:'tv',label:'TV 중계'},
                {value:'drone',label:'드론'}
              ],settings.cameraMode || 'third')}
            </select>
          `)}

          ${field('전체 음량 (0~100)',`
            <input type="number"
              name="masterVolume"
              min="0"
              max="100"
              value="${Math.round(clamp(
                number(settings.masterVolume,0.8)*100,
                0,100
              ))}"
            />
          `)}

          ${field('게임 난이도',`
            <select name="difficulty">
              ${optionsHTML([
                {value:'rookie',label:'ROOKIE'},
                {value:'normal',label:'NORMAL'},
                {value:'professional',label:'PROFESSIONAL'},
                {value:'elite',label:'ELITE'},
                {value:'legend',label:'LEGEND'}
              ],settings.difficulty || 'normal')}
            </select>
          `)}

          <button type="submit" class="bwp-btn primary">
            설정 저장
          </button>

        </form>
      `)}

      ${panel('조작 테스트',`
        <p class="bwp-muted">
          키보드·게임패드·모바일 터치 조작은
          기존 input.js와 터치 컨트롤을 사용합니다.
        </p>

        <div class="bwp-actions">
          ${button('조작 테스트 센터','input-test')}
          ${button('사운드 테스트','audio-test')}
        </div>
      `)}

      ${panel('저장 데이터',`
        <div class="bwp-actions">
          ${button('모든 기록 저장','save-all',{},'primary')}
          ${button('선수 DB 백업','roster-backup')}
          ${button('직업 DB 백업','profession-backup')}
          ${button('저장 슬롯','show-saves')}
        </div>
      `)}
    `;
  }

  async applySettings(data) {
    const settings = {
      venueQuality: String(data.venueQuality),
      graphicsQuality: String(data.venueQuality),
      cameraMode: String(data.cameraMode),
      masterVolume: clamp(
        number(data.masterVolume,80)/100,
        0,1
      ),
      difficulty: String(data.difficulty)
    };

    return this.runAsync(async()=>{
      let connected = false;

      if (typeof this.api?.updateSettings==='function') {
        const result = await this.api.updateSettings(settings);

        if (result===false) {
          throw new Error('설정 저장이 거절되었습니다.');
        }

        connected = true;
      }

      if (typeof this.venues?.setQuality==='function') {
        const changed = this.venues.setQuality(
          settings.venueQuality
        );

        if (changed===false) {
          throw new Error('현재 경기장 품질을 변경할 수 없습니다.');
        }

        connected = true;
      }

      if (typeof this.game?.applySettings==='function') {
        await this.game.applySettings(settings);

        connected = true;
      }

      if (typeof this.audio?.applySettings==='function') {
        this.audio.applySettings(settings);

        connected = true;
      }

      if (!connected) {
        throw new Error('설정 엔진이 연결되지 않았습니다.');
      }

      this.notify('게임 설정을 적용했습니다.');

      this.renderHub();

      return true;
    });
  }


  /* =======================================================
     30. SAVE SLOT SCREEN
  ======================================================= */

  async openSaveSlots() {
    return this.runAsync(async()=>{
      if (typeof this.saveManager?.listSlots!=='function') {
        throw new Error('저장 엔진이 연결되지 않았습니다.');
      }

      const result = await this.saveManager.listSlots();

      const slots = rowsOf(result);

      this.openDialog('저장된 커리어',
        slots.length
          ? slots.map(slot=>`
            <div class="bwp-card" style="margin-bottom:10px">
              <h3>${esc(slot.name || slot.title || slot.id)}</h3>
              <p class="bwp-muted">
                ${esc(formatDate(slot.updatedAt || slot.createdAt))}
              </p>
              ${button('불러오기','resume-slot',{
                'slot-id':slot.id || slot.slotId
              },'primary')}
            </div>
          `).join('')
          : empty('저장된 커리어가 없습니다.')
      );

      return true;
    });
  }

  async resumeSlot(id) {
    return this.runAsync(async()=>{
      if (!id) throw new Error('저장 슬롯 ID가 없습니다.');

      let result;

      if (typeof this.onResume==='function') {
        result = await this.onResume(id);

      } else if (typeof this.game?.resume==='function') {
        result = await this.game.resume(id);

      } else {
        throw new Error(
          '저장 데이터 복원 기능이 게임 엔진에 연결되지 않았습니다.'
        );
      }

      if (result===false || result==null) {
        throw new Error('커리어를 복원하지 못했습니다.');
      }

      this.closeDialog();

      this.notify('커리어 불러오기가 완료되었습니다.');

      return true;
    });
  }

  async saveAll() {
    return this.runAsync(async()=>{
      const modules = [
        this.career,
        this.season,
        this.rules,
        this.roster,
        this.venues,
        this.professions,
        this.timing,
        this.life
      ];

      let attempted = 0;
      let failures = 0;

      for (const module of modules) {
        if (typeof module?.flushSave==='function') {
          attempted++;

          try {
            const result = await module.flushSave();
            if (result===false) failures++;
          } catch {
            failures++;
          }

        } else if (
          typeof module?.flushAutosave==='function'
        ) {
          attempted++;

          try {
            const result = await module.flushAutosave();
            if (result===false) failures++;
          } catch {
            failures++;
          }
        }
      }

      if (!attempted) {
        throw new Error('저장 가능한 모듈이 연결되지 않았습니다.');
      }

      if (failures) {
        throw new Error(
          `${failures}개 모듈의 저장에 실패했습니다.`
        );
      }

      this.notify(
        `${attempted}개 연결 모듈의 저장 처리가 완료되었습니다.`
      );

      return true;
    });
  }


  /* =======================================================
     31. DIALOG SYSTEM
========================================================= */

  openDialog(title, content) {
    this.closeDialog();

    const dialog = document.createElement('dialog');

    dialog.className = 'bwp-ui bwp-dialog';

    dialog.setAttribute(
      'aria-label',
      String(title || '게임 정보')
    );

    dialog.innerHTML = `
      <div class="bwp-panel-header">
        <h3>${esc(title)}</h3>
        ${button('닫기','close-dialog')}
      </div>
      ${content}
    `;

    document.body.append(dialog);

    this.dialog = dialog;

    dialog.addEventListener('close',()=>{
      if (this.dialog===dialog) {
        this.dialog=null;
      }

      dialog.remove();
    },{once:true});

    if (typeof dialog.showModal==='function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open','');
    }

    return true;
  }

  closeDialog() {
    const dialog = this.dialog;

    if (!dialog) return;

    this.dialog = null;

    if (dialog.open &&
        typeof dialog.close==='function') {
      dialog.close();
    }

    dialog.remove();
  }

  confirm(message) {
    return new Promise(resolve=>{
      this.openDialog('확인',`
        <p>${esc(message)}</p>
        <div class="bwp-actions">
          <button type="button"
            class="bwp-btn primary"
            data-confirm="yes">확인</button>
          <button type="button"
            class="bwp-btn"
            data-confirm="no">취소</button>
        </div>
      `);

      const dialog = this.dialog;

      let completed=false;

      const finish=value=>{
        if (completed) return;

        completed=true;

        this.closeDialog();

        resolve(value);
      };

      dialog.addEventListener('click',event=>{
        const target =
          event.target.closest('[data-confirm]');

        if (target) {
          finish(target.dataset.confirm==='yes');
        }
      });

      dialog.addEventListener(
        'close',
        ()=>finish(false),
        {once:true}
      );
    });
  }


  /* =======================================================
     32. CSV EXPORT
  ======================================================= */

  exportResults() {
    const result = this.lastResult;

    if (!result) return false;

    const csvCell = value => {
      let text = String(value ?? '');

      // Prevent spreadsheet formula interpretation.
      if (/^[\s]*[=+\-@]/.test(text)) {
        text = `'${text}`;
      }

      return `"${text.replace(/"/g,'""')}"`;
    };

    const data = [
      ['순위','선수','국가','공식 기록(초)','상태'],

      ...arr(result.rows).map(row=>[
        row.rank,
        row.name,
        row.country,
        row.officialTime ??
          row.adjustedTime ??
          row.finishTime,
        row.status
      ])
    ].map(row=>
      row.map(csvCell).join(',')
    ).join('\r\n');

    const blob = new Blob(
      ['\uFEFF',data],
      {type:'text/csv;charset=utf-8'}
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;

    link.download = 'BWP-RACE-RESULTS.csv';

    document.body.append(link);

    link.click();
    link.remove();

    setTimeout(
      ()=>URL.revokeObjectURL(url),
      1000
    );

    return true;
  }


  /* =======================================================
     33. ASYNC ACTION CONTROL
  ======================================================= */

  async runAsync(callback) {
    if (this.pending || this.disposed) {
      return false;
    }

    this.pending = true;

    try {
      const result = await callback();

      this.lastError = null;

      return result;

    } catch (error) {
      this.lastError = String(
        error.message || error
      );

      this.notify(this.lastError,'error');

      return false;

    } finally {
      this.pending = false;
    }
  }

  async execute(target,method,args=[],message='') {
    if (typeof target?.[method]!=='function') {
      this.notify(
        '해당 기능의 게임 엔진이 연결되지 않았습니다.'
      );

      return false;
    }

    return this.runAsync(async()=>{
      const result = await target[method](...args);

      if (result===false || result==null) {
        throw new Error(
          target.lastError ||
          '요청을 처리하지 못했습니다.'
        );
      }

      if (message) this.notify(message);

      this.scheduleRender();

      return result;
    });
  }


  /* =======================================================
     34. FORM ROUTER
  ======================================================= */

  async handleSubmit(event) {
    const form = event.target.closest(
      'form[data-ui-form]'
    );

    if (!form || !form.closest('.bwp-ui')) return;

    event.preventDefault();

    if (this.pending) return;

    const data = Object.fromEntries(
      new FormData(form).entries()
    );

    switch (form.dataset.uiForm) {

      case 'setup':
        return this.startMode(data);

      case 'athlete-search':
        clearTimeout(this.searchTimer);

        this.filters = {
          ...this.filters,
          ...data,
          page:1
        };

        this.renderAthleteRows();

        return true;

      case 'national':
        this.nationalFilters = data;
        this.renderHub();
        return true;

      case 'venue-filter':
        this.venueCountry = data.country;
        this.renderHub();
        return true;

      case 'settings':
        return this.applySettings(data);

      case 'transfer': {
        const approved = await this.confirm(
          '선택한 가상 선수의 팀 이적을 확정할까요?'
        );

        if (!approved) return false;

        return this.execute(
          this.professions,
          'requestTeamTransfer',
          [
            data.athleteId,
            data.team,
            {confirmed:true}
          ],
          '가상 선수 이적이 완료되었습니다.'
        );
      }

      case 'profession-task': {
        const result = await this.execute(
          this.professions?.tasks,
          'completeTask',
          [data.taskId,data],
          '직업 활동을 완료했습니다.'
        );

        if (result) this.closeDialog();

        return result;
      }

      default:
        return false;
    }
  }


  /* =======================================================
     35. CLICK ROUTER
  ======================================================= */

  async handleClick(event) {
    const element = event.target.closest(
      '[data-ui-action]'
    );

    if (!element ||
        !element.closest('.bwp-ui')) return;

    event.preventDefault();

    event.stopPropagation();

    const action = element.dataset.uiAction;

    if (this.pending &&
        action!=='close-dialog') return;

    try {
      await this.handleAction(
        action,
        {
          dataset:{...element.dataset},
          element
        }
      );

    } catch (error) {
      this.notify(
        String(error.message || error),
        'error'
      );
    }
  }

  async handleAction(action,context={}) {
    const data = context.dataset || context.data || {};

    switch (action) {

      case 'main-menu':
        this.closeDialog();
        this.showScreen('menu');
        return true;

      case 'open-hub':
        return this.openPage('dashboard');

      case 'page':
        this.closeDialog();
        return this.openPage(data.page);

      case 'mode-category':
        if (own(UI_MODE_CATEGORIES,data.category)) {
          this.modeCategory=data.category;
          this.renderMenu();
        }
        return true;

      case 'select-mode':
        if (!UI_GAME_MODES.some(
          row=>row.id===data.mode
        )) return false;

        this.selectedMode=data.mode;

        this.showScreen('setup');

        this.renderSetup();

        return true;

      case 'show-saves':
        return this.openSaveSlots();

      case 'resume-slot':
        return this.resumeSlot(data.slotId);

      case 'save-all':
        return this.saveAll();

      case 'close-dialog':
        this.closeDialog();
        return true;

      case 'reset-search':
        this.filters={
          query:'',
          country:'',
          gender:'',
          ageGroup:'',
          minimumOverall:'',
          minimumPotential:'',
          status:'active',
          sort:'overall',
          order:'desc',
          page:1,
          pageSize:UI_CONFIG.searchPageSize
        };

        this.renderHub();

        return true;

      case 'search-page':
        this.filters.page=Math.max(
          1,Math.round(number(data.page,1))
        );

        this.renderAthleteRows();

        return true;

      case 'athlete-detail':
        return this.openAthlete(data.athleteId);

      case 'compare-toggle':
        return this.toggleComparison(data.athleteId);

      case 'clear-comparison':
        this.comparisonIds=[];
        this.renderHub();
        return true;

      case 'scout-add':
        return this.execute(
          this.roster,
          'addScoutTarget',
          [data.athleteId,''],
          '관찰 명단에 추가했습니다.'
        );

      case 'scout-remove':
        return this.execute(
          this.roster,
          'removeScoutTarget',
          [data.athleteId],
          '관찰 명단에서 삭제했습니다.'
        );

      case 'scout-report':
        return this.openScoutingReport(data.athleteId);

      case 'transfer-dialog':
        return this.openTransferDialog(data.athleteId);

      case 'select-brand':
        if (!UI_BRANDS.includes(data.brand)) return false;

        this.selectedBrand=data.brand;

        this.renderHub();

        return true;

      case 'brand-center':
        if (typeof this.career?.openBrandCenter==='function') {
          this.career.openBrandCenter();
          return true;
        }

        if (typeof this.life?.openContracts==='function') {
          this.life.openContracts();
          return true;
        }

        this.notify('브랜드 계약 화면이 연결되지 않았습니다.');

        return false;

      case 'next-competition':
        return this.execute(
          this.season,
          'advanceToNextCompetition',
          [],
          '게임 일정 진행을 처리했습니다.'
        );

      case 'start-competition':
        return this.execute(
          this.career,
          'startCompetition',
          [data.eventId]
        );

      case 'next-season':
        if (!await this.confirm(
          '현재 시즌을 마감하고 다음 가상 시즌으로 진행할까요?'
        )) return false;

        return this.execute(
          this.season || this.career,
          'advanceSeason',
          [{confirmed:true}],
          '시즌 전환을 처리했습니다.'
        );

      case 'venue-travel':
        return this.execute(
          this.venues,
          'travelToVenue',
          [data.venueId,{teleport:true}],
          '경기장 이동이 완료되었습니다.'
        );

      case 'venue-hour':
        if (
          typeof this.venues?.setHour!=='function'
        ) return false;

        this.venues.setHour(number(data.hour,12));

        this.renderHub();

        return true;

      case 'venue-weather':
        return this.execute(
          this.venues,
          'setWeather',
          [data.weather],
          '게임 날씨를 변경했습니다.'
        );

      case 'profession-task':
        return this.openProfessionTask(data.taskId);

      case 'profession-skill':
        return this.execute(
          this.professions,
          'upgradeSkill',
          [data.skill,1],
          '직업 능력치가 증가했습니다.'
        );

      case 'profession-switch':
        if (!await this.confirm(
          '선택한 직업으로 가상 커리어를 전환할까요?'
        )) return false;

        return this.execute(
          this.professions,
          'switchProfession',
          [data.role,{confirmed:true}],
          '직업 전환이 완료되었습니다.'
        );

      case 'profession-contract':
        if (!await this.confirm(
          '선택한 가상 직업 계약을 체결할까요?'
        )) return false;

        return this.execute(
          this.professions?.contracts,
          'acceptOffer',
          [data.offerId,{confirmed:true}],
          '가상 계약이 체결되었습니다.'
        );

      case 'profession-resign':
        if (!await this.confirm(
          '현재 가상 직업 계약을 종료할까요?'
        )) return false;

        return this.execute(
          this.professions?.contracts,
          'resign',
          [{confirmed:true}],
          '가상 계약이 종료되었습니다.'
        );

      case 'profession-project':
        if (!await this.confirm(
          '가상 조직 예산으로 프로젝트를 진행할까요?'
        )) return false;

        return this.execute(
          this.professions,
          'completeOrganizationProject',
          [data.projectId,{confirmed:true}],
          '조직 프로젝트를 완료했습니다.'
        );

      case 'export-results':
        return this.exportResults();

      case 'roster-backup':
        return this.execute(
          this.roster,
          'downloadBackup'
        );

      case 'profession-backup':
        return this.execute(
          this.professions,
          'downloadBackup'
        );

      case 'input-test':
        if (typeof this.input?.openTestCenter==='function') {
          this.input.openTestCenter();
          return true;
        }

        return false;

      case 'audio-test':
        if (typeof this.audio?.testSound==='function') {
          await this.audio.testSound('ui');
          return true;
        }

        return false;

      case 'print':
        window.print();
        return true;

      default:
        if (typeof this.onAction==='function') {
          return this.onAction(action,context);
        }

        return false;
    }
  }


  /* =======================================================
     36. GAME UPDATE LOOP
  ======================================================= */

  update(dt, frame={}) {
    if (this.disposed || frame.paused) return;

    const screen =
      call(this.api,'getScreen');

    if (
      screen &&
      screen!=='world' &&
      screen!=='race'
    ) return;

    const snapshot =
      frame.raceSnapshot ||
      frame.snapshot ||
      call(this.race,'getSnapshot');

    if (snapshot) {
      this.hud?.update(
        snapshot,
        performance.now()
      );
    } else {
      this.hud?.updateArcade();
    }
  }

  updateHUD(snapshot) {
    this.hud?.update(snapshot,performance.now());
  }

  showResults(result) {
    this.lastResult=result;

    this.renderResults(result);

    this.showScreen('results');

    return true;
  }

  refresh() {
    this.renderMenu();
    this.renderSetup();
    this.renderHub();

    if (this.lastResult) {
      this.renderResults(this.lastResult);
    }
  }


  /* =======================================================
     37. UI STATE
  ======================================================= */

  getState() {
    return {
      format:'BWP_UI',
      version:1,
      page:this.page,
      modeCategory:this.modeCategory,
      selectedMode:this.selectedMode,
      filters:{...this.filters},
      comparisonIds:[...this.comparisonIds],
      nationalFilters:{...this.nationalFilters},
      venueCountry:this.venueCountry,
      selectedBrand:this.selectedBrand
    };
  }

  restoreState(state={}) {
    if (
      state.format!=='BWP_UI' ||
      state.version!==1
    ) return false;

    if (UI_NAVIGATION.some(
      row=>row[0]===state.page
    )) {
      this.page=state.page;
    }

    if (own(UI_MODE_CATEGORIES,state.modeCategory)) {
      this.modeCategory=state.modeCategory;
    }

    if (UI_GAME_MODES.some(
      row=>row.id===state.selectedMode
    )) {
      this.selectedMode=state.selectedMode;
    }

    const savedFilters=state.filters || {};

    for (const key of Object.keys(this.filters)) {
      if (own(savedFilters,key)) {
        this.filters[key]=savedFilters[key];
      }
    }

    this.filters.page=Math.max(
      1,Math.round(number(this.filters.page,1))
    );

    this.filters.pageSize=UI_CONFIG.searchPageSize;

    this.comparisonIds=[
      ...new Set(
        arr(state.comparisonIds)
          .filter(id=>typeof id==='string')
      )
    ].slice(0,2);

    this.nationalFilters={
      ...this.nationalFilters,
      ...(state.nationalFilters || {})
    };

    this.venueCountry=own(
      UI_COUNTRIES,state.venueCountry
    ) ? state.venueCountry : '';

    this.selectedBrand=UI_BRANDS.includes(
      state.selectedBrand
    ) ? state.selectedBrand : UI_BRANDS[0];

    this.refresh();

    return true;
  }


  /* =======================================================
     38. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    return {
      version:UI_CONFIG.version,

      initialized:this.initialized,
      disposed:this.disposed,
      pending:this.pending,

      currentPage:this.page,
      selectedMode:this.selectedMode,

      gameModes:UI_GAME_MODES.length,

      uiCountries:Object.keys(UI_COUNTRIES).length,

      actualSupportedCountries:
        this.getSupportedCountries().length,

      navigationPages:UI_NAVIGATION.length,

      comparisonCount:this.comparisonIds.length,

      mountedScreens:{
        menu:Boolean(this.menuRoot),
        setup:Boolean(this.setupRoot),
        hub:Boolean(this.hubRoot),
        results:Boolean(this.resultsRoot)
      },

      integrations:{
        game:Boolean(this.game || this.onStartMode),
        career:Boolean(this.career),
        season:Boolean(this.season),
        roster:Boolean(this.roster),
        race:Boolean(this.race),
        venues:Boolean(this.venues),
        professions:Boolean(this.professions),
        timing:Boolean(this.timing),
        arcade:Boolean(this.arcade),
        life:Boolean(this.life),
        input:Boolean(this.input),
        audio:Boolean(this.audio),
        save:Boolean(this.saveManager)
      },

      lastError:this.lastError
    };
  }


  /* =======================================================
     39. RESOURCE CLEANUP
  ======================================================= */

  dispose() {
    if (this.disposed) return;

    this.disposed=true;

    clearTimeout(this.renderTimer);
    clearTimeout(this.searchTimer);
    clearTimeout(this.toastTimer);

    this.abortController.abort();

    this.hud?.dispose();

    this.closeDialog();

    byId('bwp-ui-toast')?.remove();

    for (const root of this.ownedMounts) {
      root.remove();
    }

    this.ownedMounts.clear();

    this.style?.remove();

    this.initialized=false;

    this.api=null;
    this.game=null;
    this.race=null;
    this.career=null;
    this.season=null;
    this.roster=null;
    this.venues=null;
    this.professions=null;
  }
}


/* =========================================================
   40. PUBLIC FACTORIES
========================================================= */

export function createUI(options={}) {
  const ui=new BWPUI(options);

  try {
    return ui.initialize();

  } catch (error) {
    ui.dispose();

    throw error;
  }
}

export function createUIManager(options={}) {
  return createUI(options);
}

export function createGameUI(options={}) {
  return createUI(options);
}

export function createPresentationUI(options={}) {
  return createUI(options);
}

export function getUIGameModes() {
  return UI_GAME_MODES.map(mode=>({...mode}));
}

export function getUIConfig() {
  return {...UI_CONFIG};
}

export default createUI;


/* =========================================================
   BIATHLON WORLD PRO

   28 GAME MODES
   ONE PROFESSIONAL INTERFACE
   GLOBAL WINTER SPORTS SIMULATION

   CREATE YOUR LEGACY.

   END OF FILE 27 / 37
========================================================= */
