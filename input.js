
/* =========================================================
   BIATHLON WORLD PRO
   FILE 08 / 37 - core/input.js

   ADVANCED UNIVERSAL INPUT SYSTEM

   KEYBOARD
   MOBILE MULTI-TOUCH
   360 DEGREE JOYSTICK
   GAMEPAD
   INPUT TEST CENTER

   VERSION: 0.1.0
   EDITION: TEAM BETA
========================================================= */

'use strict';

/* =========================================================
   01. INPUT CONFIGURATION
========================================================= */

export const INPUT_CONFIG = Object.freeze({

  version: '0.1.0',

  joystickDeadzone: 0.12,

  gamepadDeadzone: 0.18,

  triggerThreshold: 0.35,

  reverseThreshold: 0.35,

  defaultSensitivity: 60,

  diagnosticInterval: 100,

  testKey: 'F2'

});


/* =========================================================
   02. SKI TECHNIQUES
========================================================= */

export const SKI_TECHNIQUES = Object.freeze({

  'v1-left': 'V1 LEFT',

  'v1-right': 'V1 RIGHT',

  'v2': 'V2',

  'v2-alt': 'V2 ALTERNATE',

  'free': 'FREE SKATE',

  'dp': 'DOUBLE POLING',

  'tuck': 'TUCK'

});


const TECHNIQUE_SET = new Set(

  Object.keys(SKI_TECHNIQUES)

);


/* =========================================================
   03. KEYBOARD MAPPING
========================================================= */

export const DEFAULT_KEYMAP = Object.freeze({

  ArrowUp: 'forward',

  ArrowDown: 'back',

  ArrowLeft: 'left',

  ArrowRight: 'right',

  KeyA: 'v1-left',

  KeyD: 'v1-right',

  KeyS: 'v2',

  KeyW: 'v2-alt',

  KeyQ: 'free',

  KeyE: 'dp',

  Space: 'tuck',

  ShiftLeft: 'boost',

  ShiftRight: 'boost',

  ControlLeft: 'brake',

  ControlRight: 'brake',

  KeyF: 'interact'

});


/* =========================================================
   04. STANDARD GAMEPAD MAPPING

   Xbox / PlayStation compatible standard mapping
========================================================= */

export const GAMEPAD_MAPPING = Object.freeze({

  0: 'v2',

  1: 'v1-right',

  2: 'v1-left',

  3: 'v2-alt',

  4: 'free',

  5: 'dp',

  6: 'brake',

  7: 'boost',

  9: 'interact',

  10: 'tuck',

  12: 'forward',

  13: 'back',

  14: 'left',

  15: 'right'

});


/* =========================================================
   05. UTILITIES
========================================================= */

const clamp = (value, min, max) => {

  const number = Number(value);

  return Number.isFinite(number)

    ? Math.max(min, Math.min(max, number))

    : min;

};


const now = () => performance.now();


function createElement(

  tag,

  text = '',

  className = ''

) {

  const node = document.createElement(tag);

  node.textContent = String(text);

  if (className) {

    node.className = className;

  }

  return node;

}


function isEditable(target) {

  return target instanceof Element &&

    Boolean(target.closest(

      'input, textarea, select, ' +

      '[contenteditable]:not([contenteditable="false"])'

    ));

}


function safeCapture(element, pointerId) {

  try {

    element.setPointerCapture(pointerId);

  } catch {

    // Global pointer release remains available.

  }

}


function safeRelease(element, pointerId) {

  try {

    if (element.hasPointerCapture(pointerId)) {

      element.releasePointerCapture(pointerId);

    }

  } catch {

    // Pointer may already have been released.

  }

}


/* =========================================================
   06. NEUTRAL INPUT STATE
========================================================= */

function neutralInput() {

  return {

    steer: 0,

    forward: 0,

    backward: 0,

    technique: null,

    sprint: false,

    brake: false,

    interact: false,

    source: 'none',

    cameraX: 0,

    cameraY: 0

  };

}


/* =========================================================
   07. ANALOG RESPONSE PROCESSING
========================================================= */

function normalizeStick(

  x,

  y,

  deadzone,

  sensitivity

) {

  x = clamp(x, -1, 1);

  y = clamp(y, -1, 1);

  const magnitude = Math.hypot(x, y);

  if (magnitude <= deadzone) {

    return { x: 0, y: 0 };

  }


  const normalizedMagnitude = clamp(

    (Math.min(magnitude, 1) - deadzone) /

    (1 - deadzone),

    0,

    1

  );


  const exponent =

    1.8 - clamp(sensitivity, 1, 100) * 0.013;


  const adjustedMagnitude = Math.pow(

    normalizedMagnitude,

    exponent

  );


  return {

    x: x / magnitude * adjustedMagnitude,

    y: y / magnitude * adjustedMagnitude

  };

}


/* =========================================================
   08. INPUT CONTROLLER
========================================================= */

export class BWPInputController {

  constructor(api) {

    this.api = api;

    this.dom = api.dom;

    this.settings = {

      ...api.getSettings()

    };

    this.keymap = {

      ...DEFAULT_KEYMAP

    };

    this.keys = new Map();

    this.pointers = new Map();

    this.joysticks = new Map();

    this.padActions = new Map();

    this.padIndex = null;

    this.padName = '';

    this.padReady = false;

    this.padStatus = '미연결';

    this.padAxes = {

      x: 0,

      y: 0,

      cameraX: 0,

      cameraY: 0

    };

    this.order = 0;

    this.lastSource = 'none';

    this.lastInputTime = 0;

    this.inputCount = 0;

    this.disposed = false;

    this.lastSample = neutralInput();

    this.testPanel = null;

    this.testAborter = null;

    this.testFrame = null;

    this.testLastUpdate = 0;

    this.observer = null;

    this.aborter = new AbortController();

    this.signal = this.aborter.signal;

  }


  /* =======================================================
     09. INITIALIZATION
  ======================================================= */

  initialize() {

    this.bindKeyboard();

    this.bindTouchControls();

    this.bindLifecycle();

    this.bindTestCenter();

    this.applySettings(this.settings);

    console.info(

      '[BWP INPUT] Universal input system ready.'

    );

    return this;

  }


  /* =======================================================
     10. INPUT AVAILABILITY
  ======================================================= */

  isTestActive() {

    return Boolean(

      this.testPanel?.isConnected &&

      this.dom.dialog.open

    );

  }


  isEnabled() {

    if (

      this.disposed ||

      document.hidden ||

      this.api.getScreen() !== 'world'

    ) {

      return false;

    }


    if (this.isTestActive()) {

      return true;

    }


    return (

      !this.dom.dialog.open &&

      this.dom.arcadePanel.hidden &&

      [

        'racing',

        'countdown',

        'world',

        'free-life',

        'training'

      ].includes(this.api.getPhase())

    );

  }


  /* =======================================================
     11. INPUT EVENT TRACKING
  ======================================================= */

  registerInput(source) {

    this.order++;

    this.inputCount++;

    this.lastSource = source;

    this.lastInputTime = now();

    return this.order;

  }


  /* =======================================================
     12. KEYBOARD EVENTS
  ======================================================= */

  bindKeyboard() {

    window.addEventListener(

      'keydown',

      event => {

        if (

          event.code === INPUT_CONFIG.testKey &&

          !event.repeat &&

          !event.altKey &&

          !event.metaKey &&

          !isEditable(event.target) &&

          this.api.getScreen() === 'world'

        ) {

          event.preventDefault();

          if (this.isTestActive()) {

            this.api.closeDialog();

          } else if (!this.dom.dialog.open) {

            this.openTestCenter();

          }

          return;

        }


        if (

          !this.isEnabled() ||

          isEditable(event.target) ||

          event.metaKey ||

          event.altKey

        ) {

          return;

        }


        const action = this.keymap[event.code];

        if (!action) {

          return;

        }


        event.preventDefault();


        if (

          event.repeat ||

          this.keys.has(event.code)

        ) {

          return;

        }


        this.keys.set(event.code, {

          action,

          order: this.registerInput('keyboard')

        });

      },

      { signal: this.signal }

    );


    window.addEventListener(

      'keyup',

      event => {

        this.keys.delete(event.code);

      },

      { signal: this.signal }

    );

  }


  /* =======================================================
     13. JOYSTICK BINDING
  ======================================================= */

  bindJoystick(joystick, signal = this.signal) {

    if (!joystick) {

      return;

    }


    const state = {

      element: joystick,

      pointerId: null,

      x: 0,

      y: 0,

      visualX: 0,

      visualY: 0

    };

    this.joysticks.set(joystick, state);


    joystick.style.touchAction = 'none';


    const update = event => {

      if (state.pointerId !== event.pointerId) {

        return;

      }


      const rect =

        joystick.getBoundingClientRect();


      const radius = Math.max(

        1,

        rect.width * 0.34

      );


      let x = (

        event.clientX -

        rect.left -

        rect.width / 2

      ) / radius;


      let y = (

        event.clientY -

        rect.top -

        rect.height / 2

      ) / radius;


      const magnitude = Math.hypot(x, y);


      if (magnitude > 1) {

        x /= magnitude;

        y /= magnitude;

      }


      state.visualX = x;

      state.visualY = y;


      const adjusted = normalizeStick(

        x,

        y,

        INPUT_CONFIG.joystickDeadzone,

        this.settings.joystickSensitivity ??

          INPUT_CONFIG.defaultSensitivity

      );


      state.x = adjusted.x;

      state.y = adjusted.y;


      joystick.style.setProperty(

        '--joy-x',

        `${x * radius}px`

      );


      joystick.style.setProperty(

        '--joy-y',

        `${y * radius}px`

      );


      this.lastSource = 'touch';

      this.lastInputTime = now();

    };


    joystick.addEventListener(

      'pointerdown',

      event => {

        if (

          !this.isEnabled() ||

          state.pointerId !== null ||

          event.button !== 0

        ) {

          return;

        }


        event.preventDefault();

        state.pointerId = event.pointerId;

        this.registerInput('touch');


        safeCapture(

          joystick,

          event.pointerId

        );


        update(event);

      },

      { signal, passive: false }

    );


    joystick.addEventListener(

      'pointermove',

      event => {

        if (state.pointerId !== event.pointerId) {

          return;

        }

        event.preventDefault();

        update(event);

      },

      { signal, passive: false }

    );


    for (const eventName of [

      'pointerup',

      'pointercancel',

      'lostpointercapture'

    ]) {

      joystick.addEventListener(

        eventName,

        event => {

          if (

            state.pointerId === event.pointerId

          ) {

            this.resetJoystick(state);

          }

        },

        { signal }

      );

    }

  }


  /* =======================================================
     14. JOYSTICK RESET
  ======================================================= */

  resetJoystick(state) {

    const pointerId = state.pointerId;

    state.pointerId = null;

    state.x = 0;

    state.y = 0;

    state.visualX = 0;

    state.visualY = 0;


    state.element.style.setProperty(

      '--joy-x',

      '0px'

    );


    state.element.style.setProperty(

      '--joy-y',

      '0px'

    );


    if (pointerId !== null) {

      safeRelease(

        state.element,

        pointerId

      );

    }

  }


  /* =======================================================
     15. MULTI-TOUCH BUTTON SYSTEM
  ======================================================= */

  bindTouchButton(button, signal = this.signal) {

    if (!button?.dataset.input) {

      return;

    }


    const action = button.dataset.input;


    button.style.touchAction = 'none';


    button.addEventListener(

      'pointerdown',

      event => {

        if (

          !this.isEnabled() ||

          event.button !== 0 ||

          this.pointers.has(event.pointerId)

        ) {

          return;

        }


        event.preventDefault();


        this.pointers.set(

          event.pointerId,

          {

            button,

            action,

            order: this.registerInput('touch')

          }

        );


        safeCapture(

          button,

          event.pointerId

        );


        this.updateButtonState(button);

      },

      { signal, passive: false }

    );


    for (const eventName of [

      'pointerup',

      'pointercancel',

      'lostpointercapture'

    ]) {

      button.addEventListener(

        eventName,

        event => {

          this.releasePointer(event.pointerId);

        },

        { signal }

      );

    }


    button.addEventListener(

      'contextmenu',

      event => {

        event.preventDefault();

      },

      { signal }

    );

  }


  /* =======================================================
     16. TOUCH BUTTON FEEDBACK
  ======================================================= */

  updateButtonState(button) {

    const pressed =

      [...this.pointers.values()].some(

        item => item.button === button

      );


    button.dataset.pressed = String(pressed);


    button.setAttribute(

      'aria-pressed',

      String(pressed)

    );

  }


  releasePointer(pointerId) {

    const item = this.pointers.get(pointerId);

    if (!item) {

      return;

    }


    this.pointers.delete(pointerId);


    safeRelease(

      item.button,

      pointerId

    );


    this.updateButtonState(item.button);

  }


  /* =======================================================
     17. MOBILE CONTROL INITIALIZATION
  ======================================================= */

  bindTouchControls() {

    const touchRoot = this.dom.touchControls;

    if (!touchRoot) {

      return;

    }


    const joystick = touchRoot.querySelector(

      '#move-joystick'

    );


    this.bindJoystick(joystick);


    const buttons = touchRoot.querySelectorAll(

      '[data-input]'

    );


    for (const button of buttons) {

      if (joystick?.contains(button)) {

        continue;

      }

      this.bindTouchButton(button);

    }


    touchRoot.addEventListener(

      'contextmenu',

      event => event.preventDefault(),

      { signal: this.signal }

    );

  }


  /* =======================================================
     18. GAMEPAD DETECTION
  ======================================================= */

  getGamepads() {

    if (

      typeof navigator.getGamepads !== 'function'

    ) {

      this.padStatus = '브라우저 미지원';

      return [];

    }


    try {

      return Array.from(

        navigator.getGamepads() || []

      ).filter(Boolean);

    } catch {

      this.padStatus = '게임패드 접근 불가';

      return [];

    }

  }


  getActiveGamepad() {

    const pads = this.getGamepads();


    const connected = pads.filter(

      pad => pad.connected !== false

    );


    const supported = connected.filter(

      pad => pad.mapping === 'standard'

    );


    const current = supported.find(

      pad => pad.index === this.padIndex

    );


    const pad = current || supported[0] || null;


    if (!pad) {

      this.padIndex = null;

      this.padName = '';

      this.padReady = false;

      this.padActions.clear();


      this.padStatus = connected.length

        ? '비표준 게임패드 · 매핑 필요'

        : typeof navigator.getGamepads === 'function'

          ? '미연결 또는 접근 불가'

          : '브라우저 미지원';


      return null;

    }


    if (pad.index !== this.padIndex) {

      this.padActions.clear();

      this.padReady = false;

      this.padIndex = pad.index;

      this.padName = pad.id || 'GAMEPAD';

    }


    return pad;

  }


  /* =======================================================
     19. GAMEPAD BUTTON STATE
  ======================================================= */

  isPadButtonPressed(pad, index) {

    const button = pad.buttons[index];


    return Boolean(

      button &&

      (

        button.pressed ||

        button.value >=

          INPUT_CONFIG.triggerThreshold

      )

    );

  }


  /* =======================================================
     20. GAMEPAD POLLING
  ======================================================= */

  pollGamepad() {

    this.padAxes = {

      x: 0,

      y: 0,

      cameraX: 0,

      cameraY: 0

    };


    const pad = this.getActiveGamepad();


    if (!pad) {

      return;

    }


    const rawX = pad.axes[0] || 0;

    const rawY = pad.axes[1] || 0;


    const activeButtons = new Set();


    for (const index of Object.keys(

      GAMEPAD_MAPPING

    )) {

      if (

        this.isPadButtonPressed(

          pad,

          Number(index)

        )

      ) {

        activeButtons.add(index);

      }

    }


    /* Require neutral input after focus loss. */

    if (!this.padReady) {

      const neutral =

        activeButtons.size === 0 &&

        Math.hypot(rawX, rawY) <=

          INPUT_CONFIG.gamepadDeadzone &&

        Math.hypot(

          pad.axes[2] || 0,

          pad.axes[3] || 0

        ) <= INPUT_CONFIG.gamepadDeadzone;


      this.padStatus = neutral

        ? '연결 완료'

        : '버튼과 스틱을 놓아 주세요';


      if (neutral) {

        this.padReady = true;

      }

      return;

    }


    this.padStatus = '연결 완료';


    /* Left analog stick */

    const movement = normalizeStick(

      rawX,

      rawY,

      INPUT_CONFIG.gamepadDeadzone,

      this.settings.joystickSensitivity ??

        INPUT_CONFIG.defaultSensitivity

    );


    this.padAxes.x = movement.x;

    this.padAxes.y = movement.y;


    /* Right analog stick - camera API */

    const camera = normalizeStick(

      pad.axes[2] || 0,

      pad.axes[3] || 0,

      INPUT_CONFIG.gamepadDeadzone,

      this.settings.cameraSensitivity ?? 50

    );


    this.padAxes.cameraX = camera.x;

    this.padAxes.cameraY = camera.y;


    if (

      Math.abs(movement.x) > 0.01 ||

      Math.abs(movement.y) > 0.01 ||

      Math.abs(camera.x) > 0.01 ||

      Math.abs(camera.y) > 0.01

    ) {

      this.lastSource = 'gamepad';

      this.lastInputTime = now();

    }


    /* Remove released buttons */

    for (const index of this.padActions.keys()) {

      if (!activeButtons.has(index)) {

        this.padActions.delete(index);

      }

    }


    /* Register newly pressed buttons */

    for (const index of activeButtons) {

      if (this.padActions.has(index)) {

        continue;

      }


      this.padActions.set(index, {

        action: GAMEPAD_MAPPING[index],

        order: this.registerInput('gamepad')

      });

    }

  }


  /* =======================================================
     21. COLLECT ALL ACTIVE INPUTS
  ======================================================= */

  getActiveActions() {

    return [

      ...this.keys.values(),

      ...this.pointers.values(),

      ...this.padActions.values()

    ];

  }


  hasAction(actions, action) {

    return actions.some(

      item => item.action === action

    );

  }


  /* =======================================================
     22. SKI TECHNIQUE PRIORITY

     The most recently pressed technique wins.
     Releasing it restores an older held technique.
  ======================================================= */

  resolveTechnique(actions) {

    let selected = null;

    let highestOrder = -1;


    for (const item of actions) {

      if (

        TECHNIQUE_SET.has(item.action) &&

        item.order > highestOrder

      ) {

        selected = item.action;

        highestOrder = item.order;

      }

    }


    return selected;

  }


  /* =======================================================
     23. MOVEMENT AXIS RESOLUTION
  ======================================================= */

  resolveMovement(actions) {

    let x =

      Number(this.hasAction(actions, 'right')) -

      Number(this.hasAction(actions, 'left'));


    let y =

      Number(this.hasAction(actions, 'back')) -

      Number(this.hasAction(actions, 'forward'));


    for (const joystick of this.joysticks.values()) {

      x += joystick.x;

      y += joystick.y;

    }


    x += this.padAxes.x;

    y += this.padAxes.y;


    return {

      x: clamp(x, -1, 1),

      y: clamp(y, -1, 1)

    };

  }


  /* =======================================================
     24. MAIN INPUT SAMPLE

     Compatible with core/game.js
  ======================================================= */

  sample() {

    if (!this.isEnabled()) {

      this.reset();

      return neutralInput();

    }


    this.pollGamepad();


    const actions = this.getActiveActions();


    const movement = this.resolveMovement(

      actions

    );


    const technique = this.resolveTechnique(

      actions

    );


    const brake =

      this.hasAction(actions, 'brake') ||

      this.hasAction(actions, 'back') ||

      movement.y >

        INPUT_CONFIG.reverseThreshold;


    const sprint =

      !brake &&

      this.hasAction(actions, 'boost');


    const input = {

      /* Existing core/game.js interface */

      steer: movement.x,

      forward: Math.max(0, -movement.y),

      technique,

      sprint,

      brake,


      /* Extended interface for future modules */

      backward: Math.max(0, movement.y),

      interact: this.hasAction(

        actions,

        'interact'

      ),

      source: this.lastSource,

      cameraX: this.padAxes.cameraX,

      cameraY: this.padAxes.cameraY

    };


    if (brake) {

      input.forward = 0;

    }


    this.lastSample = {

      ...input

    };


    return input;

  }


  /* =======================================================
     25. GLOBAL LIFECYCLE EVENTS
  ======================================================= */

  bindLifecycle() {

    const reset = () => this.reset();


    window.addEventListener(

      'blur',

      reset,

      { signal: this.signal }

    );


    window.addEventListener(

      'pagehide',

      reset,

      { signal: this.signal }

    );


    window.addEventListener(

      'orientationchange',

      reset,

      { signal: this.signal }

    );


    document.addEventListener(

      'visibilitychange',

      reset,

      { signal: this.signal }

    );


    document.addEventListener(

      'bwp:screenchange',

      reset,

      { signal: this.signal }

    );


    document.addEventListener(

      'bwp:devicechange',

      reset,

      { signal: this.signal }

    );


    document.addEventListener(

      'bwp:settingschange',

      event => {

        this.applySettings(event.detail);

      },

      { signal: this.signal }

    );


    this.dom.dialog.addEventListener(

      'close',

      () => {

        this.closeTestCenter();

        this.reset();

      },

      { signal: this.signal }

    );


    /* Fallback pointer release */

    for (const eventName of [

      'pointerup',

      'pointercancel'

    ]) {

      window.addEventListener(

        eventName,

        event => {

          this.releasePointer(

            event.pointerId

          );


          for (

            const joystick of

              this.joysticks.values()

          ) {

            if (

              joystick.pointerId ===

              event.pointerId

            ) {

              this.resetJoystick(joystick);

            }

          }

        },

        { signal: this.signal }

      );

    }


    window.addEventListener(

      'gamepadconnected',

      () => {

        this.padReady = false;

        this.padActions.clear();

      },

      { signal: this.signal }

    );


    window.addEventListener(

      'gamepaddisconnected',

      event => {

        if (

          event.gamepad.index === this.padIndex

        ) {

          this.padIndex = null;

          this.padReady = false;

          this.padName = '';

          this.padActions.clear();

          this.padStatus = '연결 해제';

        }

      },

      { signal: this.signal }

    );

  }


  /* =======================================================
     26. SETTINGS SYNCHRONIZATION
  ======================================================= */

  applySettings(settings = {}) {

    if (!settings || this.disposed) {

      return;

    }


    this.settings = {

      ...this.settings,

      ...settings

    };


    this.settings.joystickSensitivity = clamp(

      this.settings.joystickSensitivity ?? 60,

      1,

      100

    );


    this.settings.cameraSensitivity = clamp(

      this.settings.cameraSensitivity ?? 50,

      1,

      100

    );


    /* Steering sensitivity is handled by game.js.
       Do not multiply it twice. */


    for (const joystick of this.joysticks.values()) {

      const adjusted = normalizeStick(

        joystick.visualX,

        joystick.visualY,

        INPUT_CONFIG.joystickDeadzone,

        this.settings.joystickSensitivity

      );


      joystick.x = adjusted.x;

      joystick.y = adjusted.y;

    }

  }


  /* =======================================================
     27. KEYBOARD CUSTOMIZATION API
  ======================================================= */

  setKeymap(mapping = {}) {

    const allowed = new Set([

      ...Object.values(DEFAULT_KEYMAP)

    ]);


    const next = {

      ...DEFAULT_KEYMAP

    };


    for (const [code, action] of Object.entries(

      mapping

    )) {

      if (

        typeof code === 'string' &&

        allowed.has(action) &&

        code !== INPUT_CONFIG.testKey

      ) {

        next[code] = action;

      }

    }


    this.reset();

    this.keymap = next;

  }


  getKeymap() {

    return { ...this.keymap };

  }


  restoreDefaultKeymap() {

    this.reset();

    this.keymap = { ...DEFAULT_KEYMAP };

  }


  /* =======================================================
     28. INPUT DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    return {

      version: INPUT_CONFIG.version,

      enabled: this.isEnabled(),

      source: this.lastSource,

      keyboard: {

        pressed: [...this.keys.keys()],

        count: this.keys.size

      },

      touch: {

        activePointers: this.pointers.size +

          [...this.joysticks.values()].filter(

            joystick => joystick.pointerId !== null

          ).length,

        buttons: [...this.pointers.values()].map(

          item => item.action

        ),

        joystick: [...this.joysticks.values()]

          .filter(item => item.pointerId !== null)

          .map(item => ({

            x: item.x,

            y: item.y

          }))

      },

      gamepad: {

        index: this.padIndex,

        name: this.padName,

        status: this.padStatus,

        ready: this.padReady,

        activeButtons: [

          ...this.padActions.values()

        ].map(item => item.action)

      },

      input: {

        ...this.lastSample

      },

      inputCount: this.inputCount,

      lastInputAge:

        this.lastInputTime > 0

          ? Math.round(

              now() - this.lastInputTime

            )

          : null

    };

  }


  /* =======================================================
     29. TEST CENTER MENU INTEGRATION

     Adds a button to the existing pause menu.
     No index.html or game.js modifications required.
  ======================================================= */

  bindTestCenter() {

    this.observer = new MutationObserver(() => {

      if (

        this.testPanel &&

        !this.testPanel.isConnected

      ) {

        this.closeTestCenter();

      }


      const restart =

        this.dom.dialogContent.querySelector(

          '[data-action="restart-race"]'

        );


      if (!restart) {

        return;

      }


      const parent = restart.parentElement;


      if (

        parent.querySelector(

          '[data-bwp-input-test]'

        )

      ) {

        return;

      }


      const button = createElement(

        'button',

        '조작 테스트 센터'

      );


      button.type = 'button';

      button.dataset.bwpInputTest = 'true';


      button.addEventListener(

        'click',

        () => this.openTestCenter(),

        { signal: this.signal }

      );


      parent.append(button);

    });


    this.observer.observe(

      this.dom.dialogContent,

      { childList: true }

    );

  }


  /* =======================================================
     30. DIAGNOSTIC CARD FACTORY
  ======================================================= */

  createDiagnosticCard(title) {

    const card = createElement(

      'article',

      '',

      'stat-card'

    );


    const label = createElement(

      'p',

      title,

      'muted'

    );


    const value = createElement(

      'strong',

      '—',

      'stat-value'

    );


    value.style.fontSize = '1rem';

    value.style.overflowWrap = 'anywhere';


    card.append(label, value);


    return { card, value };

  }


  /* =======================================================
     31. DIAGNOSTIC AXIS DISPLAY
  ======================================================= */

  createAxisDisplay(title) {

    const wrapper = createElement(

      'div',

      '',

      'setting-card'

    );


    const label = createElement(

      'p',

      title

    );


    const value = createElement(

      'output',

      '0.00'

    );


    const track = createElement('div');


    Object.assign(track.style, {

      position: 'relative',

      height: '12px',

      borderRadius: '8px',

      marginTop: '8px',

      background: '#293e55',

      overflow: 'hidden'

    });


    const center = createElement('span');


    Object.assign(center.style, {

      position: 'absolute',

      left: '50%',

      width: '1px',

      height: '100%',

      background: '#ffffff80'

    });


    const marker = createElement('span');


    Object.assign(marker.style, {

      position: 'absolute',

      top: '0',

      bottom: '0',

      width: '8px',

      left: '50%',

      transform: 'translateX(-50%)',

      borderRadius: '5px',

      background: '#65ceff'

    });


    track.append(center, marker);

    wrapper.append(label, value, track);


    return {

      wrapper,

      update(number) {

        number = clamp(number, -1, 1);

        value.textContent = number.toFixed(2);

        marker.style.left =

          `${50 + number * 50}%`;

      }

    };

  }


  /* =======================================================
     32. TEST CENTER TOUCH CONTROLS
  ======================================================= */

  createTestControls(signal) {

    const wrapper = createElement('div');


    Object.assign(wrapper.style, {

      display: 'flex',

      flexWrap: 'wrap',

      justifyContent: 'space-around',

      alignItems: 'center',

      gap: '20px',

      padding: '12px',

      background: '#0b1727',

      borderRadius: '12px'

    });


    /* Test joystick */

    const originalJoystick =

      this.dom.touchControls.querySelector(

        '#move-joystick'

      );


    if (originalJoystick) {

      const joystick =

        originalJoystick.cloneNode(true);


      joystick.removeAttribute('id');

      joystick.hidden = false;


      joystick.querySelectorAll('[id]').forEach(

        node => node.removeAttribute('id')

      );


      Object.assign(joystick.style, {

        position: 'relative',

        inset: 'auto',

        width: '116px',

        flex: 'none'

      });


      joystick.setAttribute(

        'aria-label',

        '조이스틱 입력 테스트'

      );


      this.bindJoystick(

        joystick,

        signal

      );


      wrapper.append(joystick);

    }


    /* Test ski technique buttons */

    const grid = createElement('div');


    Object.assign(grid.style, {

      display: 'grid',

      gridTemplateColumns: 'repeat(3, 52px)',

      gap: '5px'

    });


    const buttons = [

      ['v1-left', 'V1 L'],

      ['dp', 'DP'],

      ['v1-right', 'V1 R'],

      ['free', 'FREE'],

      ['v2', 'V2'],

      ['v2-alt', 'V2 ALT'],

      ['tuck', 'TUCK'],

      ['boost', 'SPRINT'],

      ['brake', 'BRAKE']

    ];


    for (const [action, label] of buttons) {

      const button = createElement(

        'button',

        label,

        'round-button'

      );


      button.type = 'button';

      button.dataset.input = action;


      Object.assign(button.style, {

        width: '52px',

        height: '52px',

        fontSize: '10px',

        gridColumn: 'auto',

        gridRow: 'auto'

      });


      this.bindTouchButton(

        button,

        signal

      );


      grid.append(button);

    }


    wrapper.append(grid);


    return wrapper;

  }


  /* =======================================================
     33. OPEN INPUT TEST CENTER
  ======================================================= */

  openTestCenter() {

    if (

      this.disposed ||

      this.api.getScreen() !== 'world'

    ) {

      return;

    }


    this.closeTestCenter();

    this.reset();


    this.testAborter = new AbortController();

    const signal = this.testAborter.signal;


    const panel = createElement(

      'div',

      '',

      'input-test-center'

    );


    panel.tabIndex = 0;


    Object.assign(panel.style, {

      display: 'grid',

      gap: '14px'

    });


    this.testPanel = panel;


    const intro = createElement(

      'p',

      '키보드, 터치 버튼, 조이스틱 또는 게임패드를 ' +

      '조작하여 실시간 입력값을 확인하세요. ' +

      '테스트 중에는 경기가 일시정지됩니다.',

      'muted'

    );


    /* Status cards */

    const stats = createElement(

      'div',

      '',

      'stat-grid'

    );


    const source =

      this.createDiagnosticCard('입력 장치');

    const technique =

      this.createDiagnosticCard('스키 기술');

    const sprint =

      this.createDiagnosticCard('SPRINT');

    const brake =

      this.createDiagnosticCard('BRAKE');

    const keyboard =

      this.createDiagnosticCard('키보드 입력');

    const touch =

      this.createDiagnosticCard('멀티터치');

    const gamepad =

      this.createDiagnosticCard('게임패드');

    const count =

      this.createDiagnosticCard('누적 입력 이벤트');


    const cards = [

      source,

      technique,

      sprint,

      brake,

      keyboard,

      touch,

      gamepad,

      count

    ];


    for (const item of cards) {

      stats.append(item.card);

    }


    /* Movement axis monitors */

    const axes = createElement(

      'div',

      '',

      'settings-grid'

    );


    const horizontal =

      this.createAxisDisplay('좌우 이동');

    const vertical =

      this.createAxisDisplay('전후 이동');

    const cameraX =

      this.createAxisDisplay('카메라 X');

    const cameraY =

      this.createAxisDisplay('카메라 Y');


    axes.append(

      horizontal.wrapper,

      vertical.wrapper,

      cameraX.wrapper,

      cameraY.wrapper

    );


    /* Test controls */

    const controls = this.createTestControls(

      signal

    );


    /* Active action display */

    const activeActions = createElement(

      'p',

      '활성 입력: 없음',

      'stat-card'

    );


    /* Bottom action buttons */

    const actions = createElement(

      'div',

      '',

      'action-row'

    );


    const clearButton = createElement(

      'button',

      '입력 초기화'

    );


    clearButton.type = 'button';


    clearButton.addEventListener(

      'click',

      () => {

        this.reset();

        this.inputCount = 0;

        this.lastInputTime = 0;

        panel.focus({

          preventScroll: true

        });

      },

      { signal }

    );


    const closeButton = createElement(

      'button',

      '경기로 돌아가기'

    );


    closeButton.type = 'button';


    closeButton.addEventListener(

      'click',

      () => this.api.closeDialog(),

      { signal }

    );


    actions.append(clearButton, closeButton);


    panel.append(

      intro,

      stats,

      axes,

      controls,

      activeActions,

      actions

    );


    this.api.openDialog(

      'BWP INPUT TEST CENTER',

      panel

    );


    panel.focus({

      preventScroll: true

    });


    this.testLastUpdate = 0;


    /* Live diagnostic refresh loop */

    const refresh = timestamp => {

      if (!this.isTestActive()) {

        this.closeTestCenter();

        return;

      }


      const input = this.sample();


      if (

        timestamp - this.testLastUpdate >=

        INPUT_CONFIG.diagnosticInterval

      ) {

        this.testLastUpdate = timestamp;


        const diagnostics =

          this.getDiagnostics();


        const sourceNames = {

          keyboard: '키보드',

          touch: '터치',

          gamepad: '게임패드',

          none: '대기 중'

        };


        source.value.textContent =

          sourceNames[input.source] ||

          input.source;


        technique.value.textContent =

          SKI_TECHNIQUES[input.technique] ||

          'GLIDE';


        sprint.value.textContent =

          input.sprint ? 'ON' : 'OFF';


        brake.value.textContent =

          input.brake ? 'ON' : 'OFF';


        sprint.value.style.color =

          input.sprint

            ? '#69e2ad'

            : '#b3c5d8';


        brake.value.style.color =

          input.brake

            ? '#ff777f'

            : '#b3c5d8';


        keyboard.value.textContent =

          diagnostics.keyboard.pressed.join(' + ') ||

          '입력 없음';


        touch.value.textContent =

          `${diagnostics.touch.activePointers}개`;


        gamepad.value.textContent =

          diagnostics.gamepad.status;


        count.value.textContent =

          String(diagnostics.inputCount);


        horizontal.update(input.steer);


        vertical.update(

          input.forward - input.backward

        );


        cameraX.update(input.cameraX);

        cameraY.update(input.cameraY);


        const active = this.getActiveActions()

          .map(item => item.action);


        activeActions.textContent =

          '활성 입력: ' +

          (

            [...new Set(active)].join(' + ') ||

            '없음'

          );

      }


      this.testFrame = requestAnimationFrame(

        refresh

      );

    };


    this.testFrame = requestAnimationFrame(

      refresh

    );

  }


  /* =======================================================
     34. CLOSE INPUT TEST CENTER
  ======================================================= */

  closeTestCenter() {

    if (this.testFrame !== null) {

      cancelAnimationFrame(this.testFrame);

      this.testFrame = null;

    }


    const panel = this.testPanel;


    if (panel) {

      for (const [id, item] of this.pointers) {

        if (panel.contains(item.button)) {

          this.releasePointer(id);

        }

      }


      for (const [node, state] of this.joysticks) {

        if (panel.contains(node)) {

          this.resetJoystick(state);

          this.joysticks.delete(node);

        }

      }

    }


    this.testAborter?.abort();

    this.testAborter = null;

    this.testPanel = null;

    this.testLastUpdate = 0;


    this.reset();

  }


  /* =======================================================
     35. COMPLETE INPUT RESET
  ======================================================= */

  reset() {

    this.keys.clear();


    for (const pointerId of [

      ...this.pointers.keys()

    ]) {

      this.releasePointer(pointerId);

    }


    for (const joystick of this.joysticks.values()) {

      this.resetJoystick(joystick);

    }


    this.padActions.clear();

    this.padReady = false;


    this.padAxes = {

      x: 0,

      y: 0,

      cameraX: 0,

      cameraY: 0

    };


    this.lastSource = 'none';

    this.lastSample = neutralInput();

  }


  /* =======================================================
     36. INPUT CONTROLLER DISPOSAL
  ======================================================= */

  dispose() {

    if (this.disposed) {

      return;

    }


    this.disposed = true;


    this.closeTestCenter();

    this.reset();


    this.observer?.disconnect();

    this.observer = null;


    this.dom.dialogContent

      .querySelectorAll('[data-bwp-input-test]')

      .forEach(button => button.remove());


    this.aborter.abort();


    this.joysticks.clear();

    this.pointers.clear();

    this.keys.clear();

    this.padActions.clear();


    console.info(

      '[BWP INPUT] Input system disposed.'

    );

  }

}


/* =========================================================
   37. PUBLIC INPUT FACTORY

   Automatically imported by core/game.js
========================================================= */

export function createInput(api) {

  if (

    !api ||

    !api.dom?.touchControls ||

    !api.dom?.dialog ||

    !api.dom?.dialogContent ||

    !api.dom?.arcadePanel ||

    typeof api.getSettings !== 'function' ||

    typeof api.getScreen !== 'function' ||

    typeof api.getPhase !== 'function' ||

    typeof api.openDialog !== 'function' ||

    typeof api.closeDialog !== 'function'

  ) {

    throw new Error(

      'BWP INPUT: Invalid application interface.'

    );

  }


  const controller =

    new BWPInputController(api);


  try {

    controller.initialize();

  } catch (error) {

    controller.dispose();

    throw error;

  }


  return {

    /* Required by game.js */

    sample:

      () => controller.sample(),

    reset:

      () => controller.reset(),

    dispose:

      () => controller.dispose(),


    /* Optional advanced APIs */

    applySettings:

      settings => controller.applySettings(

        settings

      ),

    getDiagnostics:

      () => controller.getDiagnostics(),

    openTestCenter:

      () => controller.openTestCenter(),

    getKeymap:

      () => controller.getKeymap(),

    setKeymap:

      mapping => controller.setKeymap(mapping),

    restoreDefaultKeymap:

      () => controller.restoreDefaultKeymap()

  };

}


/* =========================================================
   BIATHLON WORLD PRO

   PRO CONTROL SYSTEM

   BECOME A LEGEND.
   LIVE YOUR STORY.

   END OF FILE 08 / 37
========================================================= */
