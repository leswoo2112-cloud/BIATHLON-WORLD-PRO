
/* =========================================================
   BIATHLON WORLD PRO
   FILE 06 / 37 - core/main.js

   MAIN APPLICATION BOOTSTRAP
   GAME VERSION: 0.1.0
   EDITION: TEAM BETA
========================================================= */

'use strict';

/* =========================================================
   01. APPLICATION CONFIGURATION
========================================================= */

const CONFIG = Object.freeze({

  name: 'BIATHLON WORLD PRO',

  version: '0.1.0',

  edition: 'TEAM BETA',

  language: 'ko',

  modeCount: 28,

  storageKey: 'bwp.settings.v1',

  categories: Object.freeze({

    all: '전체',
    career: '커리어',
    competition: '대회',
    profession: '직업',
    online: '온라인',
    sandbox: '자유생활'

  }),

  screens: Object.freeze([

    'menu',
    'setup',
    'world',
    'hub',
    'results'

  ])

});


/* =========================================================
   02. DEFAULT SETTINGS
========================================================= */

const DEFAULT_SETTINGS = Object.freeze({

  language: 'ko',

  graphics: 'AUTO',

  frameLimit: 60,

  resolutionScale: 1,

  shadows: true,

  snowEffects: true,

  crowdEffects: true,

  cameraDistance: 7,

  cameraHeight: 3,

  cameraSensitivity: 50,

  steeringSensitivity: 65,

  cameraShake: 20,

  touchMode: 'auto',

  touchButtonSize: 100,

  touchOpacity: 85,

  joystickSensitivity: 60,

  vibration: true,

  masterVolume: 100,

  musicVolume: 35,

  crowdVolume: 95,

  hornVolume: 85,

  skiVolume: 90,

  heartbeatVolume: 60,

  coachVolume: 90,

  commentaryVolume: 80,

  dialogueVolume: 85,

  spatialAudio: true,

  subtitles: true,

  reducedMotion: false

});


/* =========================================================
   03. GENERAL UTILITIES
========================================================= */

const $ = (selector, root = document) => {

  return root.querySelector(selector);

};

const $$ = (selector, root = document) => {

  return Array.from(
    root.querySelectorAll(selector)
  );

};

const clamp = (value, min, max) => {

  const number = Number(value);

  return Number.isFinite(number)
    ? Math.min(max, Math.max(min, number))
    : min;

};

function createElement(
  tag,
  className = '',
  text = ''
) {

  const element = document.createElement(tag);

  if (className) {

    element.className = className;

  }

  if (text !== '') {

    element.textContent = String(text);

  }

  return element;

}

function requireElement(id) {

  const element = document.getElementById(id);

  if (!element) {

    throw new Error(
      `필수 HTML 요소가 없습니다: ${id}`
    );

  }

  return element;

}


/* =========================================================
   04. DEVICE DETECTION
========================================================= */

function detectDevice() {

  const width = window.innerWidth;

  const height = window.innerHeight;

  const touchPoints =
    navigator.maxTouchPoints || 0;

  const coarsePointer =
    window.matchMedia('(pointer: coarse)').matches;

  const finePointer =
    window.matchMedia('(pointer: fine)').matches;

  const touchSupported =
    touchPoints > 0 || coarsePointer;

  const mobileLayout =
    coarsePointer && Math.min(width, height) < 600;

  const tabletLayout =
    touchSupported && !mobileLayout && coarsePointer;

  let type = 'desktop';

  if (mobileLayout) {

    type = 'mobile';

  } else if (tabletLayout) {

    type = 'tablet';

  }

  return {

    type,

    width,

    height,

    touchPoints,

    touchSupported,

    coarsePointer,

    finePointer,

    landscape: width >= height,

    pixelRatio:
      Math.min(window.devicePixelRatio || 1, 3),

    online: navigator.onLine,

    hardwareConcurrency:
      navigator.hardwareConcurrency || null,

    memory:
      navigator.deviceMemory || null,

    gamepadSupported:
      typeof navigator.getGamepads === 'function',

    vibrationSupported:
      typeof navigator.vibrate === 'function'

  };

}


/* =========================================================
   05. SETTINGS VALIDATION
========================================================= */

function normalizeSettings(raw = {}) {

  if (!raw || typeof raw !== 'object') {

    raw = {};

  }

  const result = {

    ...DEFAULT_SETTINGS

  };

  const numericRanges = {

    resolutionScale: [0.5, 1.5],

    cameraDistance: [3, 15],

    cameraHeight: [1, 8],

    cameraSensitivity: [1, 100],

    steeringSensitivity: [1, 100],

    cameraShake: [0, 100],

    touchButtonSize: [70, 150],

    touchOpacity: [20, 100],

    joystickSensitivity: [1, 100],

    masterVolume: [0, 100],

    musicVolume: [0, 100],

    crowdVolume: [0, 100],

    hornVolume: [0, 100],

    skiVolume: [0, 100],

    heartbeatVolume: [0, 100],

    coachVolume: [0, 100],

    commentaryVolume: [0, 100],

    dialogueVolume: [0, 100]

  };

  for (const [key, range] of Object.entries(
    numericRanges
  )) {

    if (
      typeof raw[key] === 'number' &&
      Number.isFinite(raw[key])
    ) {

      result[key] = clamp(

        raw[key],

        range[0],

        range[1]

      );

    }

  }

  const booleanKeys = [

    'shadows',

    'snowEffects',

    'crowdEffects',

    'vibration',

    'spatialAudio',

    'subtitles',

    'reducedMotion'

  ];

  for (const key of booleanKeys) {

    if (typeof raw[key] === 'boolean') {

      result[key] = raw[key];

    }

  }

  if ([

    'AUTO',
    'LOW',
    'MEDIUM',
    'HIGH',
    'ULTRA',
    'CUSTOM'

  ].includes(raw.graphics)) {

    result.graphics = raw.graphics;

  }

  if ([30, 60, 120].includes(raw.frameLimit)) {

    result.frameLimit = raw.frameLimit;

  }

  if ([

    'auto',
    'always',
    'never'

  ].includes(raw.touchMode)) {

    result.touchMode = raw.touchMode;

  }

  return result;

}


/* =========================================================
   06. LOCAL SETTINGS STORAGE
========================================================= */

function loadSettings() {

  try {

    const raw = localStorage.getItem(
      CONFIG.storageKey
    );

    if (!raw) {

      return { ...DEFAULT_SETTINGS };

    }

    return normalizeSettings(
      JSON.parse(raw)
    );

  } catch (error) {

    console.warn(
      '[BWP] 설정 불러오기 실패',
      error
    );

    return { ...DEFAULT_SETTINGS };

  }

}

function persistSettings(settings) {

  try {

    localStorage.setItem(

      CONFIG.storageKey,

      JSON.stringify(settings)

    );

    return true;

  } catch (error) {

    console.warn(
      '[BWP] 설정 저장 실패',
      error
    );

    return false;

  }

}


/* =========================================================
   07. APPLICATION STATE
========================================================= */

const state = {

  initialized: false,

  booting: false,

  launching: false,

  screen: 'menu',

  phase: 'idle',

  category: 'all',

  selectedMode: null,

  device: detectDevice(),

  settings: loadSettings(),

  catalog: [],

  connection: {

    online: false,

    latency: null

  },

  game: null,

  lastError: null

};


/* =========================================================
   08. DOM REGISTRY
========================================================= */

const DOM = {};

function registerDOM() {

  const elements = {

    app: 'app',

    main: 'main-content',

    modeGrid: 'mode-grid',

    modeTemplate: 'mode-card-template',

    modeCatalog: 'mode-catalog',

    bootStatus: 'boot-status',

    canvas: 'game-canvas',

    viewport: 'viewport',

    connectionStatus: 'connection-status',

    loadingOverlay: 'loading-overlay',

    loadingProgress: 'loading-progress',

    loadingMessage: 'loading-message',

    toastRegion: 'toast-region',

    dialog: 'game-dialog',

    dialogTitle: 'dialog-title',

    dialogContent: 'dialog-content',

    touchControls: 'touch-controls',

    skiButtons: 'ski-buttons',

    leaderboard: 'leaderboard',

    leaderboardBody: 'leaderboard-body',

    raceHUD: 'race-hud',

    minimap: 'minimap',

    arcadePanel: 'arcade-panel',

    setupContent: 'setup-content',

    hubContent: 'hub-content',

    resultsContent: 'results-content'

  };

  for (const [key, id] of Object.entries(
    elements
  )) {

    DOM[key] = requireElement(id);

  }

  DOM.screens = {};

  for (const screen of CONFIG.screens) {

    DOM.screens[screen] =
      requireElement(`screen-${screen}`);

  }

}


/* =========================================================
   09. NOTIFICATION SYSTEM
========================================================= */

function toast(

  message,

  type = 'info',

  duration = 3500

) {

  if (!DOM.toastRegion) {

    return;

  }

  const supportedTypes = [

    'info',

    'success',

    'warning',

    'error'

  ];

  const safeType = supportedTypes.includes(type)
    ? type
    : 'info';

  const notification = createElement(

    'div',

    'toast-message',

    message

  );

  notification.dataset.type = safeType;

  notification.setAttribute(

    'role',

    safeType === 'error'
      ? 'alert'
      : 'status'

  );

  while (DOM.toastRegion.children.length >= 4) {

    DOM.toastRegion.firstElementChild?.remove();

  }

  DOM.toastRegion.append(notification);

  window.setTimeout(() => {

    notification.remove();

  }, clamp(duration, 1000, 10000));

}


/* =========================================================
   10. LOADING SCREEN
========================================================= */

function setLoading(

  visible,

  progress = 0,

  message = '게임을 준비하고 있습니다.'

) {

  DOM.loadingOverlay.hidden = !visible;

  DOM.loadingProgress.value = clamp(

    progress,

    0,

    100

  );

  DOM.loadingMessage.textContent = message;

  DOM.app.setAttribute(

    'aria-busy',

    String(Boolean(visible))

  );

}

function setBootStatus(message) {

  DOM.bootStatus.textContent = String(message);

}


/* =========================================================
   11. SCREEN MANAGEMENT
========================================================= */

function showScreen(screen) {

  if (!CONFIG.screens.includes(screen)) {

    throw new Error(

      `지원하지 않는 화면입니다: ${screen}`

    );

  }

  const previousScreen = state.screen;

  for (const [name, element] of Object.entries(
    DOM.screens
  )) {

    element.hidden = name !== screen;

  }

  state.screen = screen;

  DOM.app.dataset.screen = screen;

  if (screen === 'menu') {

    setPhase('idle');

  }

  syncTouchControls();

  if (previousScreen !== screen) {

    if (
      screen === 'world' &&
      !state.device.coarsePointer
    ) {

      DOM.canvas.focus({

        preventScroll: true

      });

    } else if (screen !== 'world') {

      DOM.main.focus({

        preventScroll: true

      });

      window.scrollTo(0, 0);

    }

  }

  document.dispatchEvent(

    new CustomEvent('bwp:screenchange', {

      detail: {

        previous: previousScreen,

        current: screen

      }

    })

  );

}

function setPhase(phase) {

  state.phase = String(phase);

  DOM.app.dataset.phase = state.phase;

}


/* =========================================================
   12. DEVICE AND TOUCH CONTROL SETTINGS
========================================================= */

function syncTouchControls() {

  if (!DOM.touchControls) {

    return;

  }

  const settings = state.settings;

  const automatic =
    state.device.coarsePointer;

  const useTouch =

    settings.touchMode === 'always' ||

    (
      settings.touchMode === 'auto' &&
      automatic
    );

  DOM.touchControls.hidden =

    state.screen !== 'world' ||

    !useTouch;

}

function updateDevice() {

  state.device = detectDevice();

  DOM.app.dataset.device =
    state.device.type;

  DOM.app.dataset.orientation =
    state.device.landscape
      ? 'landscape'
      : 'portrait';

  syncTouchControls();

  document.dispatchEvent(

    new CustomEvent('bwp:devicechange', {

      detail: { ...state.device }

    })

  );

}


/* =========================================================
   13. APPLY SETTINGS
========================================================= */

function applySettings() {

  const root = document.documentElement;

  const settings = state.settings;

  root.style.setProperty(

    '--control-opacity',

    String(settings.touchOpacity / 100)

  );

  const scale =
    settings.touchButtonSize / 100;

  root.style.setProperty(

    '--control-size',

    `clamp(${Math.max(44, 46 * scale)}px,
    ${6.2 * scale}vw,
    ${72 * scale}px)`

  );

  root.dataset.graphics =
    settings.graphics.toLowerCase();

  root.dataset.reducedMotion =
    String(settings.reducedMotion);

  syncTouchControls();

  document.dispatchEvent(

    new CustomEvent('bwp:settingschange', {

      detail: { ...settings }

    })

  );

  if (
    state.game &&
    typeof state.game.applySettings === 'function'
  ) {

    Promise.resolve()

      .then(() => {

        return state.game.applySettings({

          ...settings

        });

      })

      .catch(error => {

        reportError(
          error,
          '게임 설정 적용'
        );

      });

  }

}

function updateSettings(patch) {

  state.settings = normalizeSettings({

    ...state.settings,

    ...patch

  });

  const saved = persistSettings(
    state.settings
  );

  applySettings();

  return saved;

}


/* =========================================================
   14. GAME MODE CATALOG
========================================================= */

function loadModeCatalog() {

  const parsed = JSON.parse(

    DOM.modeCatalog.textContent

  );

  if (!Array.isArray(parsed)) {

    throw new Error(

      '게임 모드 데이터 형식이 올바르지 않습니다.'

    );

  }

  const seen = new Set();

  state.catalog = parsed.map(mode => {

    if (

      typeof mode.id !== 'string' ||

      typeof mode.name !== 'string' ||

      typeof mode.description !== 'string' ||

      !Object.hasOwn(
        CONFIG.categories,
        mode.category
      ) ||

      mode.category === 'all' ||

      seen.has(mode.id)

    ) {

      throw new Error(

        '잘못되거나 중복된 게임 모드가 있습니다.'

      );

    }

    seen.add(mode.id);

    return Object.freeze({

      id: mode.id,

      name: mode.name,

      category: mode.category,

      description: mode.description

    });

  });

  if (state.catalog.length !== CONFIG.modeCount) {

    console.warn(

      '[BWP] 게임 모드 개수 확인 필요:',

      state.catalog.length

    );

  }

}


/* =========================================================
   15. GAME MODE AVAILABILITY
========================================================= */

function isModeAvailable(modeId) {

  if (!state.game) {

    return false;

  }

  if (
    typeof state.game.supportsMode !== 'function'
  ) {

    return false;

  }

  try {

    return state.game.supportsMode(
      modeId
    ) === true;

  } catch (error) {

    console.warn(

      '[BWP] 게임 모드 상태 확인 실패',

      modeId,

      error

    );

    return false;

  }

}

function hasSaveData() {

  try {

    return (

      state.game?.hasSave?.() === true

    );

  } catch {

    return false;

  }

}


/* =========================================================
   16. RENDER GAME MODE CARDS
========================================================= */

function renderModeCards() {

  const fragment =
    document.createDocumentFragment();

  const modes = state.catalog.filter(mode => {

    return (

      state.category === 'all' ||

      mode.category === state.category

    );

  });

  for (const mode of modes) {

    const clone =

      DOM.modeTemplate.content.cloneNode(true);

    const card = $('.mode-card', clone);

    const button = $(

      '[data-action="select-mode"]',

      clone

    );

    const available =
      isModeAvailable(mode.id);

    card.dataset.mode = mode.id;

    card.dataset.category =
      mode.category;

    card.dataset.availability =
      available ? 'ready' : 'planned';

    button.dataset.mode = mode.id;

    button.disabled =
      !available || state.launching;

    $('.mode-category', clone).textContent =

      CONFIG.categories[mode.category];

    $('.mode-name', clone).textContent =
      mode.name;

    $('.mode-description', clone).textContent =
      mode.description;

    $('.mode-availability', clone).textContent =

      available

        ? '플레이 가능'

        : '개발 준비 중';

    fragment.append(clone);

  }

  if (modes.length === 0) {

    fragment.append(

      createElement(

        'p',

        'muted',

        '해당 분류의 게임 모드가 없습니다.'

      )

    );

  }

  DOM.modeGrid.replaceChildren(fragment);

  updateMenuButtons();

}


/* =========================================================
   17. MENU FILTER
========================================================= */

function selectCategory(category) {

  if (!Object.hasOwn(
    CONFIG.categories,
    category
  )) {

    return;

  }

  state.category = category;

  $$('.mode-nav [data-category]').forEach(button => {

    const active =
      button.dataset.category === category;

    button.setAttribute(

      'aria-pressed',

      String(active)

    );

  });

  renderModeCards();

}

function updateMenuButtons() {

  const newCareer =

    $('[data-action="new-career"]');

  const quickRace =

    $('[data-action="quick-race"]');

  const continueGame =

    $('[data-action="continue"]');

  const settingsButton =

    $('[data-action="settings"]');

  if (newCareer) {

    newCareer.disabled =

      state.launching ||

      !isModeAvailable('my-career');

  }

  if (quickRace) {

    quickRace.disabled =

      state.launching ||

      !isModeAvailable('play-now');

  }

  if (continueGame) {

    continueGame.disabled =

      state.launching ||

      !hasSaveData();

  }

  if (settingsButton) {

    settingsButton.disabled = false;

  }

  $$('.mode-nav [data-category]').forEach(button => {

    button.disabled = false;

  });

}


/* =========================================================
   18. DIALOG SYSTEM
========================================================= */

function openDialog(title, content) {

  DOM.dialogTitle.textContent =
    String(title);

  DOM.dialogContent.replaceChildren();

  if (content instanceof Node) {

    DOM.dialogContent.append(content);

  } else {

    DOM.dialogContent.textContent =
      String(content ?? '');

  }

  if (!DOM.dialog.open) {

    DOM.dialog.showModal();

  }

}

function closeDialog() {

  if (DOM.dialog.open) {

    DOM.dialog.close();

  }

}


/* =========================================================
   19. SETTINGS UI UTILITIES
========================================================= */

function createRangeField(

  title,

  key,

  min,

  max,

  step,

  suffix = ''

) {

  const field =
    createElement('label', 'setting-card');

  const heading =
    createElement('span', '', title);

  const output =

    createElement(

      'output',

      'stat-value',

      `${state.settings[key]}${suffix}`

    );

  const input =
    document.createElement('input');

  input.type = 'range';

  input.name = key;

  input.min = String(min);

  input.max = String(max);

  input.step = String(step);

  input.value = String(state.settings[key]);

  input.addEventListener('input', () => {

    output.textContent =

      `${input.value}${suffix}`;

  });

  field.append(

    heading,

    output,

    input

  );

  return field;

}

function createSelectField(

  title,

  key,

  options

) {

  const field =
    createElement('label', 'setting-card');

  const heading =
    createElement('span', '', title);

  const select =
    document.createElement('select');

  select.name = key;

  for (const [value, label] of options) {

    const option =
      document.createElement('option');

    option.value = String(value);

    option.textContent = label;

    select.append(option);

  }

  select.value = String(state.settings[key]);

  field.append(heading, select);

  return field;

}

function createToggleField(title, key) {

  const label =
    createElement('label', 'setting-card');

  const input =
    document.createElement('input');

  input.type = 'checkbox';

  input.name = key;

  input.checked =
    Boolean(state.settings[key]);

  label.append(

    input,

    document.createTextNode(` ${title}`)

  );

  return label;

}


/* =========================================================
   20. SETTINGS SCREEN
========================================================= */

function openSettings() {

  const form =
    createElement('form');

  const tabs =
    createElement('div', 'action-row');

  const content =
    createElement('div');

  const actions =
    createElement('div', 'action-row');

  const draft = {

    ...state.settings

  };

  const sections = [

    ['graphics', '그래픽'],

    ['controls', '조작'],

    ['audio', '사운드'],

    ['accessibility', '편의 설정']

  ];

  function captureFields() {

    $$('input, select', content).forEach(input => {

      if (input.type === 'checkbox') {

        draft[input.name] = input.checked;

      } else if (input.type === 'range') {

        draft[input.name] = Number(input.value);

      } else if (input.name === 'frameLimit') {

        draft[input.name] = Number(input.value);

      } else {

        draft[input.name] = input.value;

      }

    });

  }

  function renderSettingsSection(section) {

    captureFields();

    content.replaceChildren();

    const grid =
      createElement('div', 'settings-grid');

    if (section === 'graphics') {

      grid.append(

        createSelectField(
          '그래픽 품질',
          'graphics',
          [
            ['AUTO', '자동 설정'],
            ['LOW', 'LOW'],
            ['MEDIUM', 'MEDIUM'],
            ['HIGH', 'HIGH'],
            ['ULTRA', 'ULTRA'],
            ['CUSTOM', 'CUSTOM']
          ]
        ),

        createSelectField(
          '최대 프레임',
          'frameLimit',
          [
            [30, '30 FPS'],
            [60, '60 FPS'],
            [120, '120 FPS']
          ]
        ),

        createRangeField(
          '렌더링 해상도',
          'resolutionScale',
          0.5,
          1.5,
          0.1,
          '×'
        ),

        createToggleField(
          '그림자 효과',
          'shadows'
        ),

        createToggleField(
          '눈 입자 효과',
          'snowEffects'
        ),

        createToggleField(
          '관중 효과',
          'crowdEffects'
        )

      );

    }

    if (section === 'controls') {

      grid.append(

        createRangeField(
          '방향 전환 민감도',
          'steeringSensitivity',
          1, 100, 1, '%'
        ),

        createRangeField(
          '카메라 민감도',
          'cameraSensitivity',
          1, 100, 1, '%'
        ),

        createRangeField(
          '카메라 거리',
          'cameraDistance',
          3, 15, 1
        ),

        createRangeField(
          '카메라 높이',
          'cameraHeight',
          1, 8, 0.5
        ),

        createRangeField(
          '카메라 흔들림',
          'cameraShake',
          0, 100, 1, '%'
        ),

        createRangeField(
          '터치 버튼 크기',
          'touchButtonSize',
          70, 150, 5, '%'
        ),

        createRangeField(
          '터치 버튼 불투명도',
          'touchOpacity',
          20, 100, 5, '%'
        ),

        createRangeField(
          '조이스틱 민감도',
          'joystickSensitivity',
          1, 100, 1, '%'
        ),

        createSelectField(
          '터치 조작 표시',
          'touchMode',
          [
            ['auto', '기기 자동 감지'],
            ['always', '항상 표시'],
            ['never', '표시하지 않기']
          ]
        ),

        createToggleField(
          '진동 피드백',
          'vibration'
        )

      );

    }

    if (section === 'audio') {

      const channels = [

        ['전체 음량', 'masterVolume'],

        ['배경 음악', 'musicVolume'],

        ['관중 함성', 'crowdVolume'],

        ['나팔 및 카우벨', 'hornVolume'],

        ['스키 및 폴', 'skiVolume'],

        ['가상 심장 박동음', 'heartbeatVolume'],

        ['코치 음성', 'coachVolume'],

        ['방송 해설', 'commentaryVolume'],

        ['NPC 대화', 'dialogueVolume']

      ];

      for (const [title, key] of channels) {

        grid.append(

          createRangeField(

            title,

            key,

            0,

            100,

            5,

            '%'

          )

        );

      }

      grid.append(

        createToggleField(
          '3D 입체 음향',
          'spatialAudio'
        )

      );

    }

    if (section === 'accessibility') {

      grid.append(

        createToggleField(

          '자막 표시',

          'subtitles'

        ),

        createToggleField(

          '화면 움직임 감소',

          'reducedMotion'

        )

      );

      grid.append(

        createElement(

          'p',

          'muted',

          `감지된 기기: ${state.device.type}
          / ${state.device.width} ×
          ${state.device.height}`

        )

      );

    }

    content.append(grid);

    $$('input, select', content).forEach(input => {

      if (input.type === 'checkbox') {

        input.checked = Boolean(

          draft[input.name]

        );

      } else {

        input.value = String(

          draft[input.name]

        );

      }

      if (input.type === 'range') {

        const output =

          $('output', input.parentElement);

        if (output) {

          const suffix =

            input.name === 'resolutionScale'

              ? '×'

              : [

                'cameraDistance',

                'cameraHeight'

              ].includes(input.name)

                ? ''

                : '%';

          output.textContent =

            `${input.value}${suffix}`;

        }

      }

    });

    $$('button', tabs).forEach(button => {

      button.setAttribute(

        'aria-pressed',

        String(button.dataset.tab === section)

      );

    });

  }

  for (const [key, name] of sections) {

    const button =
      createElement('button', '', name);

    button.type = 'button';

    button.dataset.tab = key;

    button.addEventListener('click', () => {

      renderSettingsSection(key);

    });

    tabs.append(button);

  }

  const save =
    createElement('button', '', '설정 저장');

  save.type = 'submit';

  const reset =
    createElement('button', '', '기본값 복원');

  reset.type = 'button';

  reset.addEventListener('click', () => {

    Object.assign(draft, DEFAULT_SETTINGS);

    content.replaceChildren();

    renderSettingsSection('graphics');

    toast('기본값을 불러왔습니다.');

  });

  const cancel =
    createElement('button', '', '취소');

  cancel.type = 'button';

  cancel.addEventListener(

    'click',

    closeDialog

  );

  actions.append(save, reset, cancel);

  form.append(

    createElement(

      'p',

      'muted',

      '그래픽 및 사운드 설정은 해당 게임 모듈이 연결된 후 적용됩니다.'

    ),

    tabs,

    content,

    actions

  );

  form.addEventListener('submit', event => {

    event.preventDefault();

    captureFields();

    const saved = updateSettings(draft);

    closeDialog();

    if (saved) {

      toast(

        '게임 설정을 저장했습니다.',

        'success'

      );

    } else {

      toast(

        '설정을 적용했지만 기기에 저장하지 못했습니다.',

        'warning'

      );

    }

  });

  renderSettingsSection('graphics');

  openDialog(

    'BWP CONTROL & SETTINGS',

    form

  );

}


/* =========================================================
   21. CONNECTION STATUS
========================================================= */

function setConnection(

  online,

  latency = null

) {

  state.connection.online =
    Boolean(online);

  state.connection.latency =

    typeof latency === 'number' &&

    Number.isFinite(latency) &&

    latency >= 0

      ? Math.round(latency)

      : null;

  DOM.connectionStatus.dataset.online =

    String(state.connection.online);

  if (!navigator.onLine) {

    DOM.connectionStatus.textContent =
      '오프라인';

    DOM.connectionStatus.dataset.online =
      'false';

    return;

  }

  if (!state.connection.online) {

    DOM.connectionStatus.textContent =
      '서버 미연결';

    return;

  }

  DOM.connectionStatus.textContent =

    state.connection.latency === null

      ? '온라인'

      : `온라인 · ${state.connection.latency}ms`;

}


/* =========================================================
   22. GAME MODULE API
========================================================= */

const gameAPI = Object.freeze({

  config: CONFIG,

  getSettings: () => ({

    ...state.settings

  }),

  getDevice: () => ({

    ...state.device

  }),

  getCatalog: () => (

    state.catalog.map(mode => ({

      ...mode

    }))

  ),

  getScreen: () => state.screen,

  getPhase: () => state.phase,

  getSelectedMode: () => state.selectedMode,

  updateSettings,

  showScreen,

  setPhase,

  setLoading,

  setConnection,

  openDialog,

  closeDialog,

  toast,

  refreshMenu: renderModeCards,

  reportError,

  dom: DOM

});


/* =========================================================
   23. LOAD GAME ENGINE

   game.js will export:

   createGame(api)

   Required game interface:

   supportsMode(modeId)
   startMode(modeId)

   Optional game interface:

   initialize()
   resume()
   hasSave()
   applySettings(settings)
   handleAction(action, context)
   onDeviceChange(device)
   onVisibilityChange(hidden)
========================================================= */

async function loadGameEngine() {

  /*
     Vite automatically discovers the module
     when core/game.js is added.

     The menu can still initialize before
     that file exists.
  */

  const modules = import.meta.glob(

    './game.js'

  );

  const loader = modules['./game.js'];

  if (!loader) {

    setBootStatus(

      '메인 메뉴 준비 완료 · 게임 엔진 연결 대기 중'

    );

    return false;

  }

  setLoading(

    true,

    65,

    '게임 핵심 엔진을 불러오는 중'

  );

  const module = await loader();

  if (typeof module.createGame !== 'function') {

    throw new Error(

      'game.js의 createGame 함수가 없습니다.'

    );

  }

  const game = await module.createGame(

    gameAPI

  );

  if (

    !game ||

    typeof game.supportsMode !== 'function' ||

    typeof game.startMode !== 'function'

  ) {

    throw new Error(

      '게임 엔진 인터페이스가 올바르지 않습니다.'

    );

  }

  if (typeof game.initialize === 'function') {

    await game.initialize();

  }

  state.game = game;

  if (typeof game.applySettings === 'function') {

    await game.applySettings({

      ...state.settings

    });

  }

  return true;

}


/* =========================================================
   24. GAME MODE LAUNCH
========================================================= */

async function launchMode(modeId) {

  if (state.launching) {

    return;

  }

  const mode = state.catalog.find(item => {

    return item.id === modeId;

  });

  if (!mode) {

    toast(

      '게임 모드를 찾을 수 없습니다.',

      'error'

    );

    return;

  }

  if (!isModeAvailable(modeId)) {

    toast(

      `${mode.name} 모드는 아직 개발 중입니다.`,

      'warning'

    );

    return;

  }

  state.launching = true;

  state.selectedMode = modeId;

  renderModeCards();

  closeDialog();

  setLoading(

    true,

    10,

    `${mode.name} 준비 중`

  );

  try {

    await state.game.startMode(modeId);

  } catch (error) {

    reportError(

      error,

      `${mode.name} 실행`

    );

    state.selectedMode = null;

    showScreen('menu');

  } finally {

    state.launching = false;

    setLoading(false);

    renderModeCards();

  }

}


/* =========================================================
   25. RESUME GAME
========================================================= */

async function resumeGame() {

  if (state.launching) {

    return;

  }

  if (

    !state.game ||

    !hasSaveData() ||

    typeof state.game.resume !== 'function'

  ) {

    toast(

      '불러올 커리어 데이터가 없습니다.',

      'warning'

    );

    return;

  }

  state.launching = true;

  renderModeCards();

  setLoading(

    true,

    20,

    '저장된 선수 인생을 불러오는 중'

  );

  try {

    await state.game.resume();

  } catch (error) {

    reportError(

      error,

      '저장 게임 불러오기'

    );

    showScreen('menu');

  } finally {

    state.launching = false;

    setLoading(false);

    renderModeCards();

  }

}


/* =========================================================
   26. GAME ACTION ROUTER
========================================================= */

async function forwardGameAction(

  action,

  button

) {

  if (

    !state.game ||

    typeof state.game.handleAction !== 'function'

  ) {

    toast(

      '해당 기능은 아직 연결되지 않았습니다.',

      'warning'

    );

    return false;

  }

  const handled = await state.game.handleAction(

    action,

    {

      mode: state.selectedMode,

      screen: state.screen,

      phase: state.phase,

      dataset: { ...button.dataset },

      source: button

    }

  );

  if (handled === false) {

    toast(

      '해당 기능은 아직 준비 중입니다.',

      'warning'

    );

  }

  return handled !== false;

}

async function handleAction(action, button) {

  switch (action) {

    case 'settings':

      openSettings();

      return;

    case 'close-dialog':

      closeDialog();

      return;

    case 'select-mode':

      await launchMode(

        button.dataset.mode

      );

      return;

    case 'new-career':

      await launchMode('my-career');

      return;

    case 'quick-race':

      await launchMode('play-now');

      return;

    case 'continue':

      await resumeGame();

      return;

    case 'menu':

      if (state.game?.handleAction) {

        const allowed =

          await state.game.handleAction(

            'menu',

            {

              screen: state.screen,

              phase: state.phase

            }

          );

        if (allowed === false) {

          return;

        }

      }

      closeDialog();

      showScreen('menu');

      renderModeCards();

      return;

    default:

      await forwardGameAction(

        action,

        button

      );

  }

}


/* =========================================================
   27. EVENT BINDINGS
========================================================= */

function bindEvents() {

  document.addEventListener(

    'click',

    async event => {

      if (!(event.target instanceof Element)) {

        return;

      }

      const button =

        event.target.closest(

          'button[data-action], ' +

          'button[data-category], ' +

          'button[data-hub]'

        );

      if (!button || button.disabled) {

        return;

      }

      try {

        if (button.dataset.category) {

          selectCategory(

            button.dataset.category

          );

          return;

        }

        if (button.dataset.hub) {

          await forwardGameAction(

            'hub',

            button

          );

          return;

        }

        if (button.dataset.action) {

          await handleAction(

            button.dataset.action,

            button

          );

        }

      } catch (error) {

        reportError(

          error,

          button.dataset.action || '메뉴 조작'

        );

      }

    }

  );

  let resizeTimer = null;

  window.addEventListener(

    'resize',

    () => {

      window.clearTimeout(resizeTimer);

      resizeTimer = window.setTimeout(

        updateDevice,

        120

      );

    },

    { passive: true }

  );

  window.addEventListener('online', () => {

    state.device.online = true;

    setConnection(false);

    toast('인터넷 연결이 복구되었습니다.');

  });

  window.addEventListener('offline', () => {

    state.device.online = false;

    setConnection(false);

    toast(

      '인터넷 연결이 끊겼습니다.',

      'warning'

    );

  });

  document.addEventListener(

    'bwp:devicechange',

    event => {

      if (state.game?.onDeviceChange) {

        Promise.resolve()

          .then(() => {

            return state.game.onDeviceChange(

              event.detail

            );

          })

          .catch(error => {

            reportError(

              error,

              '기기 설정 변경'

            );

          });

      }

    }

  );

  document.addEventListener(

    'visibilitychange',

    () => {

      if (state.game?.onVisibilityChange) {

        Promise.resolve()

          .then(() => {

            return state.game.onVisibilityChange(

              document.hidden

            );

          })

          .catch(error => {

            reportError(

              error,

              '게임 활성 상태 변경'

            );

          });

      }

    }

  );

}


/* =========================================================
   28. ERROR HANDLING
========================================================= */

function reportError(

  error,

  context = '게임'

) {

  const normalized =

    error instanceof Error

      ? error

      : new Error(String(error));

  state.lastError = {

    context,

    message: normalized.message,

    timestamp: new Date().toISOString()

  };

  console.error(

    `[BWP] ${context}`,

    normalized

  );

  toast(

    `${context} 중 오류가 발생했습니다. 개발자 콘솔을 확인해 주세요.`,

    'error',

    5000

  );

}

function bindGlobalErrors() {

  window.addEventListener(

    'error',

    event => {

      console.error(

        '[BWP] Runtime error',

        event.error || event.message

      );

    }

  );

  window.addEventListener(

    'unhandledrejection',

    event => {

      reportError(

        event.reason,

        '비동기 작업'

      );

    }

  );

}


/* =========================================================
   29. DEBUG INFORMATION
========================================================= */

function logSystemInformation() {

  console.groupCollapsed(

    'BIATHLON WORLD PRO'

  );

  console.log(

    'Version:',

    CONFIG.version

  );

  console.log(

    'Edition:',

    CONFIG.edition

  );

  console.log(

    'Device:',

    state.device.type

  );

  console.log(

    'Resolution:',

    `${state.device.width} × ${state.device.height}`

  );

  console.log(

    'Touch support:',

    state.device.touchSupported

  );

  console.log(

    'Gamepad support:',

    state.device.gamepadSupported

  );

  console.log(

    'Game modes:',

    state.catalog.length

  );

  console.log(

    'Game engine:',

    state.game ? 'CONNECTED' : 'PENDING'

  );

  console.groupEnd();

}


/* =========================================================
   30. APPLICATION BOOTSTRAP
========================================================= */

async function bootstrap() {

  if (

    state.initialized ||

    state.booting

  ) {

    return;

  }

  state.booting = true;

  try {

    registerDOM();

    bindGlobalErrors();

    setLoading(

      true,

      5,

      'BIATHLON WORLD PRO 초기화'

    );

    setBootStatus(

      '게임 시스템을 초기화하는 중'

    );

    /* STEP 01 - DEVICE */

    updateDevice();

    /* STEP 02 - SETTINGS */

    setLoading(

      true,

      20,

      '기기 및 사용자 설정 확인'

    );

    applySettings();

    /* STEP 03 - MODE DATA */

    setLoading(

      true,

      35,

      '28개 게임 모드 데이터 불러오기'

    );

    loadModeCatalog();

    /* STEP 04 - USER INTERFACE */

    bindEvents();

    showScreen('menu');

    renderModeCards();

    setConnection(false);

    /* STEP 05 - GAME ENGINE */

    let engineLoaded = false;

    try {

      engineLoaded =

        await loadGameEngine();

    } catch (error) {

      state.game = null;

      reportError(

        error,

        '게임 엔진 초기화'

      );

    }

    /* STEP 06 - FINAL UI */

    setLoading(

      true,

      95,

      '게임 인터페이스 준비 중'

    );

    renderModeCards();

    if (engineLoaded) {

      setBootStatus(

        '게임 준비 완료'

      );

    } else if (!state.lastError) {

      setBootStatus(

        '메인 메뉴 준비 완료 · 게임 엔진 연결 대기 중'

      );

    } else {

      setBootStatus(

        '메인 메뉴 준비 완료 · 게임 엔진 오류 확인 필요'

      );

    }

    state.initialized = true;

    logSystemInformation();

    document.dispatchEvent(

      new CustomEvent('bwp:ready', {

        detail: {

          version: CONFIG.version,

          gameModes: state.catalog.length,

          engineLoaded

        }

      })

    );

  } catch (error) {

    state.lastError = {

      context: '초기화',

      message: String(

        error?.message || error

      )

    };

    console.error(

      '[BWP] 초기화 실패',

      error

    );

    if (DOM.bootStatus) {

      setBootStatus(

        '초기화 오류 · HTML 요소와 게임 파일을 확인하세요.'

      );

    } else {

      const notice = createElement(

        'p',

        'error',

        '게임 초기화에 실패했습니다.'

      );

      document.body.prepend(notice);

    }

  } finally {

    state.booting = false;

    if (DOM.loadingOverlay) {

      setLoading(false);

    }

  }

}


/* =========================================================
   31. PUBLIC APPLICATION EXPORTS
========================================================= */

export {

  CONFIG,

  DEFAULT_SETTINGS,

  detectDevice,

  normalizeSettings,

  updateSettings,

  showScreen,

  setPhase,

  setLoading,

  setConnection,

  openDialog,

  closeDialog,

  toast,

  launchMode,

  bootstrap

};


/* =========================================================
   32. START APPLICATION
========================================================= */

if (document.readyState === 'loading') {

  document.addEventListener(

    'DOMContentLoaded',

    bootstrap,

    { once: true }

  );

} else {

  bootstrap();

}


/* =========================================================
   BIATHLON WORLD PRO

   BECOME A LEGEND.
   LIVE YOUR STORY.

   END OF FILE 06 / 37
========================================================= */
