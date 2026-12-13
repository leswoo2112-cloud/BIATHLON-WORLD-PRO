
/* =========================================================
   BIATHLON WORLD PRO
   FILE 13 / 37 - world/camera.js

   REALISTIC 3D CAMERA ENGINE

   FIRST PERSON SKI VIEW
   THIRD PERSON CLOSE / STANDARD / FAR
   TV BROADCAST CAMERA
   DRONE CAMERA
   FREE CAMERA
   ATHLETE TRACKING
   TOUCH & MOUSE CONTROL
   PINCH ZOOM
   TERRAIN COLLISION
   CAMERA PATH RECORDING
   REPLAY CAMERA PLAYBACK

   VERSION: 0.2.0
   EDITION: REALISTIC 3D
========================================================= */

import * as THREE from 'three';

/* =========================================================
   01. CONFIGURATION
========================================================= */

export const CAMERA_CONFIG = Object.freeze({
  version: '0.2.0',

  defaultMode: 'third',

  near: 0.05,
  far: 2200,

  defaultFov: 65,

  minFov: 25,
  maxFov: 95,

  minZoom: 0.55,
  maxZoom: 2.6,

  defaultDistance: 7,
  defaultHeight: 3,

  minGroundClearance: 0.45,

  collisionPadding: 0.35,

  positionSmoothing: 7,
  rotationSmoothing: 10,

  transitionSmoothing: 4,

  freeMoveSpeed: 15,
  freeFastSpeed: 38,

  broadcastHoldTime: 6,

  recordingRate: 12,

  maxReplaySeconds: 600,

  maxDelta: 0.1
});


/* =========================================================
   02. CAMERA MODE DATABASE
========================================================= */

export const CAMERA_MODES = Object.freeze({

  first: {
    name: 'FIRST PERSON',
    label: '1인칭 스키 시점',
    fov: 76,
    distance: 0,
    height: 0
  },

  close: {
    name: 'THIRD PERSON CLOSE',
    label: '3인칭 근거리',
    fov: 65,
    distance: 4.5,
    height: 2.1
  },

  third: {
    name: 'THIRD PERSON',
    label: '3인칭 기본',
    fov: 68,
    distance: 7,
    height: 3
  },

  far: {
    name: 'THIRD PERSON FAR',
    label: '3인칭 원거리',
    fov: 72,
    distance: 12,
    height: 5
  },

  tv: {
    name: 'TV BROADCAST',
    label: 'TV 중계',
    fov: 42,
    distance: 24,
    height: 5
  },

  drone: {
    name: 'DRONE CAMERA',
    label: '드론 시점',
    fov: 62,
    distance: 18,
    height: 23
  },

  aerial: {
    name: 'AERIAL OVERVIEW',
    label: '경기장 상공',
    fov: 58,
    distance: 18,
    height: 85
  },

  orbit: {
    name: 'ATHLETE ORBIT',
    label: '선수 360도 관찰',
    fov: 55,
    distance: 6.5,
    height: 2.8
  },

  free: {
    name: 'FREE CAMERA',
    label: '자유 카메라',
    fov: 65,
    distance: 8,
    height: 4
  }

});


const MODE_ORDER = Object.freeze([
  'third',
  'close',
  'far',
  'first',
  'tv',
  'drone',
  'aerial',
  'orbit',
  'free'
]);


const MODE_ALIASES = Object.freeze({
  'first-person': 'first',
  'third-person': 'third',
  'third-close': 'close',
  'third-far': 'far',
  'broadcast': 'tv',
  'overview': 'aerial',
  'spectator': 'orbit'
});


/* =========================================================
   03. DEFAULT SETTINGS

   Compatible with core/main.js
========================================================= */

const DEFAULT_SETTINGS = Object.freeze({
  cameraDistance: 7,
  cameraHeight: 3,
  cameraSensitivity: 50,
  cameraShake: 20,
  steeringSensitivity: 65,
  reducedMotion: false
});


/* =========================================================
   04. UTILITIES
========================================================= */

const UP = new THREE.Vector3(0, 1, 0);

const clamp = (value, min, max) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? Math.max(min, Math.min(max, number))
    : min;
};


const lerp = (a, b, t) =>
  a + (b - a) * t;


const smoothing = (strength, dt) =>
  1 - Math.exp(-strength * dt);


const wrapAngle = value =>
  Math.atan2(
    Math.sin(value),
    Math.cos(value)
  );


function isPosition(value) {

  return Boolean(
    value &&
    Number.isFinite(value.x) &&
    Number.isFinite(value.y) &&
    Number.isFinite(value.z)
  );
}


function toVector(value, fallback = null) {

  if (!isPosition(value)) {
    return fallback;
  }

  return new THREE.Vector3(
    value.x,
    value.y,
    value.z
  );
}


function plainVector(value) {

  return {
    x: value.x,
    y: value.y,
    z: value.z
  };
}


function plainQuaternion(value) {

  return {
    x: value.x,
    y: value.y,
    z: value.z,
    w: value.w
  };
}


function normalizeMode(mode) {

  const value = MODE_ALIASES[mode] || mode;

  return Object.hasOwn(CAMERA_MODES, value)
    ? value
    : null;
}


function isEditable(element) {

  return element instanceof Element &&
    Boolean(element.closest(
      'input,textarea,select,button,' +
      '[contenteditable="true"]'
    ));
}


function validQuaternion(value) {

  return Boolean(
    value &&
    Number.isFinite(value.x) &&
    Number.isFinite(value.y) &&
    Number.isFinite(value.z) &&
    Number.isFinite(value.w) &&
    Math.hypot(
      value.x, value.y, value.z, value.w
    ) > 0.0001
  );
}


/* =========================================================
   05. CAMERA PATH RECORDING ENGINE

   Stores camera transforms, not athlete replay states.
========================================================= */

export class CameraReplay {

  constructor(options = {}) {

    this.rate = clamp(
      options.rate ?? CAMERA_CONFIG.recordingRate,
      1,
      30
    );

    this.maxSeconds = clamp(
      options.maxSeconds ??
        CAMERA_CONFIG.maxReplaySeconds,
      10,
      1800
    );

    this.maxFrames =
      Math.ceil(this.rate * this.maxSeconds) + 2;

    this.frames = [];

    this.recording = false;
    this.playing = false;

    this.elapsed = 0;
    this.sampleTimer = 0;

    this.playhead = 0;
    this.playbackRate = 1;

    this.loop = false;
  }


  startRecording() {

    this.frames.length = 0;

    this.elapsed = 0;
    this.sampleTimer = 0;

    this.playhead = 0;

    this.recording = true;
    this.playing = false;
  }


  capture(camera, mode, dt) {

    if (!this.recording) return;

    this.elapsed += dt;
    this.sampleTimer += dt;

    if (
      this.frames.length > 0 &&
      this.sampleTimer < 1 / this.rate
    ) {
      return;
    }

    this.sampleTimer = 0;

    this.frames.push({

      time: this.elapsed,

      mode,

      position: plainVector(
        camera.position
      ),

      quaternion: plainQuaternion(
        camera.quaternion
      ),

      fov: camera.fov

    });

    if (this.frames.length > this.maxFrames) {

      this.frames.splice(
        0,
        this.frames.length - this.maxFrames
      );
    }
  }


  stopRecording() {

    this.recording = false;

    return this.export();
  }


  export() {

    const first = this.frames[0]?.time || 0;

    return {

      format: 'BWP_CAMERA_REPLAY',

      version: 1,

      sampleRate: this.rate,

      duration: this.getDuration(),

      frames: this.frames.map(frame => ({

        ...frame,

        time: frame.time - first,

        position: {
          ...frame.position
        },

        quaternion: {
          ...frame.quaternion
        }

      }))
    };
  }


  load(data) {

    if (
      data?.format !== 'BWP_CAMERA_REPLAY' ||
      data.version !== 1 ||
      !Array.isArray(data.frames) ||
      data.frames.length < 2 ||
      data.frames.length > this.maxFrames
    ) {

      throw new Error(
        '잘못된 카메라 리플레이 데이터입니다.'
      );
    }

    let previous = -Infinity;

    const firstTime = data.frames[0].time;

    const nextFrames = data.frames.map(frame => {

      if (
        !Number.isFinite(frame.time) ||
        frame.time < previous ||
        !isPosition(frame.position) ||
        !validQuaternion(frame.quaternion) ||
        !Number.isFinite(frame.fov)
      ) {

        throw new Error(
          '리플레이 프레임이 손상되었습니다.'
        );
      }

      previous = frame.time;

      const q = new THREE.Quaternion(
        frame.quaternion.x,
        frame.quaternion.y,
        frame.quaternion.z,
        frame.quaternion.w
      ).normalize();

      return {

        time: frame.time - firstTime,

        mode: normalizeMode(frame.mode) || 'third',

        position: {
          ...frame.position
        },

        quaternion: plainQuaternion(q),

        fov: clamp(
          frame.fov,
          CAMERA_CONFIG.minFov,
          CAMERA_CONFIG.maxFov
        )
      };
    });

    const duration =
      nextFrames.at(-1).time;

    if (
      duration <= 0 ||
      duration > this.maxSeconds + 1
    ) {

      throw new Error(
        '리플레이 시간이 올바르지 않습니다.'
      );
    }

    this.frames = nextFrames;

    this.recording = false;
    this.playing = false;

    this.playhead = 0;

    return true;
  }


  getDuration() {

    if (this.frames.length < 2) return 0;

    return (
      this.frames.at(-1).time -
      this.frames[0].time
    );
  }


  play(options = {}) {

    if (this.frames.length < 2) {

      return false;
    }

    this.recording = false;

    this.playing = true;

    this.loop = Boolean(options.loop);

    this.playbackRate = clamp(
      options.speed ?? 1,
      0.1,
      4
    );

    this.seek(options.startTime ?? 0);

    return true;
  }


  pause() {

    this.playing = false;
  }


  resume() {

    if (this.frames.length < 2) {

      return false;
    }

    this.playing = true;

    return true;
  }


  seek(seconds) {

    this.playhead = clamp(
      seconds,
      0,
      this.getDuration()
    );
  }


  update(dt) {

    if (!this.playing) return;

    this.playhead +=
      dt * this.playbackRate;

    const duration = this.getDuration();

    if (this.playhead >= duration) {

      if (this.loop && duration > 0) {

        this.playhead %= duration;

      } else {

        this.playhead = duration;

        this.playing = false;
      }
    }
  }


  sample() {

    if (this.frames.length === 0) {

      return null;
    }

    const time =
      this.playhead + this.frames[0].time;

    let low = 0;
    let high = this.frames.length - 1;

    /* Binary search */

    while (low < high) {

      const middle =
        Math.floor((low + high) / 2);

      if (this.frames[middle].time < time) {

        low = middle + 1;

      } else {

        high = middle;
      }
    }

    const b = this.frames[low];

    const a =
      this.frames[Math.max(0, low - 1)];

    const alpha = clamp(
      (time - a.time) /
      Math.max(0.0001, b.time - a.time),
      0,
      1
    );

    const position = toVector(
      a.position
    ).lerp(
      toVector(b.position),
      alpha
    );

    const qa = new THREE.Quaternion(
      a.quaternion.x,
      a.quaternion.y,
      a.quaternion.z,
      a.quaternion.w
    );

    const qb = new THREE.Quaternion(
      b.quaternion.x,
      b.quaternion.y,
      b.quaternion.z,
      b.quaternion.w
    );

    qa.slerp(qb, alpha);

    return {

      position,

      quaternion: qa,

      fov: lerp(a.fov, b.fov, alpha),

      mode: alpha < 0.5 ? a.mode : b.mode
    };
  }
}


/* =========================================================
   06. MAIN CAMERA CONTROLLER
========================================================= */

export class BWPCamera {

  constructor(options = {}) {

    this.api = options.api || null;

    this.world = options.world || null;

    this.scene =
      options.scene ||
      this.world?.scene ||
      null;

    this.renderer = options.renderer || null;

    this.canvas =
      options.canvas ||
      this.renderer?.domElement ||
      this.api?.dom?.canvas ||
      null;

    this.settings = {

      ...DEFAULT_SETTINGS,

      ...(this.api?.getSettings?.() || {}),

      ...(options.settings || {})
    };

    this.camera =
      options.camera ||
      new THREE.PerspectiveCamera(

        CAMERA_CONFIG.defaultFov,

        1,

        CAMERA_CONFIG.near,

        CAMERA_CONFIG.far
      );

    if (!this.camera.isPerspectiveCamera) {

      throw new Error(
        'PerspectiveCamera가 필요합니다.'
      );
    }

    this.mode =
      normalizeMode(options.mode) ||
      CAMERA_CONFIG.defaultMode;

    this.target = options.target || null;

    this.zoom = 1;

    this.orbitYaw = 0;
    this.orbitPitch = 0;

    this.freeYaw = 0;
    this.freePitch = 0;

    this.elapsed = 0;

    this.initialized = false;

    this.disposed = false;

    this.transitioning = false;

    this.targetPosition = new THREE.Vector3();

    this.desiredPosition = new THREE.Vector3();

    this.desiredLookAt = new THREE.Vector3();

    this.desiredQuaternion =
      new THREE.Quaternion();

    this.forward = new THREE.Vector3(
      0, 0, 1
    );

    this.side = new THREE.Vector3(
      1, 0, 0
    );

    this.scratch = new THREE.Vector3();

    this.lookMatrix = new THREE.Matrix4();

    this.raycaster = new THREE.Raycaster();

    this.collisionObjects = Array.isArray(
      options.collisionObjects
    )
      ? [...options.collisionObjects]
      : [];

    this.freePosition = new THREE.Vector3();

    this.freeKeys = new Set();

    this.pointers = new Map();

    this.pinchDistance = null;

    this.tvPosition = null;

    this.tvTimer = 0;

    this.tvShotIndex = 0;

    this.previousTargetPosition = null;

    this.collisionActive = false;

    this.replay = new CameraReplay(
      options.replay || {}
    );

    this.replayActive = false;

    this.hiddenModel = null;
    this.hiddenModelPreviousVisibility = true;

    this.hideFirstPersonModel =
      options.hideFirstPersonModel !== false;

    this.aborter = new AbortController();

    this.signal = this.aborter.signal;

    this.originalTouchAction =
      this.canvas?.style.touchAction || '';

    this.originalCursor =
      this.canvas?.style.cursor || '';
  }


  /* =======================================================
     07. INITIALIZATION
  ======================================================= */

  initialize() {

    if (this.initialized) {

      return this;
    }

    if (this.disposed) {

      throw new Error(
        '종료된 카메라입니다.'
      );
    }

    this.bindEvents();

    this.resize();

    this.applySettings(this.settings);

    this.initialized = true;

    if (this.target) {

      this.snapToTarget();
    }

    console.info(
      '[BWP CAMERA] Camera engine initialized.'
    );

    return this;
  }


  /* =======================================================
     08. CAMERA TARGET CONNECTION
  ======================================================= */

  setTarget(target, options = {}) {

    if (this.disposed) return false;

    this.restoreTargetVisibility();

    this.target = target || null;

    this.tvPosition = null;
    this.tvTimer = 0;

    this.previousTargetPosition = null;

    if (options.snap !== false && this.target) {

      this.snapToTarget();

    } else {

      this.transitioning = true;
    }

    this.updateTargetVisibility();

    this.emit('targetchange', {
      name: this.target?.profile?.name || null
    });

    return Boolean(this.target);
  }


  getTargetModel() {

    return (
      this.target?.model ||
      this.target?.root ||
      this.target?.mesh ||
      (this.target?.isObject3D
        ? this.target
        : null)
    );
  }


  getTargetPosition() {

    const supplied =
      this.target?.getCameraTarget?.();

    if (isPosition(supplied)) {

      return toVector(supplied);
    }

    const model = this.getTargetModel();

    if (model?.getWorldPosition) {

      return model.getWorldPosition(
        new THREE.Vector3()
      ).add(
        new THREE.Vector3(0, 1.25, 0)
      );
    }

    if (isPosition(this.target?.position)) {

      return toVector(this.target.position)
        .add(
          new THREE.Vector3(0, 1.25, 0)
        );
    }

    return null;
  }


  getHeadPosition() {

    const supplied =
      this.target?.getHeadPosition?.();

    if (isPosition(supplied)) {

      return toVector(supplied);
    }

    const position =
      this.getTargetPosition();

    return position?.add(
      new THREE.Vector3(0, 0.40, 0)
    ) || null;
  }


  getTargetHeading() {

    const supplied =
      this.target?.getForwardVector?.();

    if (isPosition(supplied)) {

      return Math.atan2(
        supplied.x,
        supplied.z
      );
    }

    if (Number.isFinite(this.target?.heading)) {

      return this.target.heading;
    }

    const model = this.getTargetModel();

    if (model?.getWorldDirection) {

      const forward = model.getWorldDirection(
        new THREE.Vector3()
      );

      return Math.atan2(
        forward.x,
        forward.z
      );
    }

    return 0;
  }


  getTargetSpeed() {

    return Math.max(
      0,
      Number(this.target?.speed) || 0
    );
  }


  /* =======================================================
     09. FIRST PERSON MODEL VISIBILITY

     Prevents the camera from rendering inside the head.
  ======================================================= */

  updateTargetVisibility() {

    if (
      this.mode !== 'first' ||
      this.replayActive ||
      !this.hideFirstPersonModel
    ) {

      this.restoreTargetVisibility();

      return;
    }

    const model = this.getTargetModel();

    if (!model) return;

    if (this.hiddenModel === model) {

      return;
    }

    this.restoreTargetVisibility();

    this.hiddenModel = model;

    this.hiddenModelPreviousVisibility =
      model.visible;

    model.visible = false;
  }


  restoreTargetVisibility() {

    if (!this.hiddenModel) return;

    this.hiddenModel.visible =
      this.hiddenModelPreviousVisibility;

    this.hiddenModel = null;
  }


  /* =======================================================
     10. MODE SELECTION
  ======================================================= */

  setMode(mode, options = {}) {

    if (this.disposed) return false;

    const next = normalizeMode(mode);

    if (!next) return false;

    if (this.replayActive) {

      this.stopReplay();
    }

    const previous = this.mode;

    this.mode = next;

    this.orbitYaw = 0;
    this.orbitPitch = 0;

    this.tvPosition = null;
    this.tvTimer = 0;

    this.resetInput();

    if (next === 'free') {

      this.freePosition.copy(
        this.camera.position
      );

      const direction =
        this.camera.getWorldDirection(
          new THREE.Vector3()
        );

      this.freeYaw = Math.atan2(
        direction.x,
        direction.z
      );

      this.freePitch = Math.asin(
        clamp(direction.y, -1, 1)
      );
    }

    this.transitioning = true;

    this.updateTargetVisibility();

    if (options.snap === true) {

      this.snapToTarget();
    }

    this.emit('modechange', {

      previous,

      mode: this.mode,

      label: CAMERA_MODES[this.mode].label

    });

    return true;
  }


  cycleMode() {

    const current = MODE_ORDER.indexOf(
      this.mode
    );

    const next = MODE_ORDER[
      (current + 1) % MODE_ORDER.length
    ];

    this.setMode(next);

    return this.mode;
  }


  getMode() {

    return this.mode;
  }


  getModes() {

    return MODE_ORDER.map(id => ({

      id,

      ...CAMERA_MODES[id]

    }));
  }


  /* =======================================================
     11. CAMERA CONTROL AVAILABILITY
  ======================================================= */

  canControl() {

    if (
      this.disposed ||
      document.hidden ||
      this.replayActive ||
      this.api?.dom?.dialog?.open
    ) {

      return false;
    }

    if (
      this.api?.getScreen &&
      this.api.getScreen() !== 'world'
    ) {

      return false;
    }

    return true;
  }


  /* =======================================================
     12. ZOOM CONTROL
  ======================================================= */

  setZoom(value) {

    this.zoom = clamp(
      value,
      CAMERA_CONFIG.minZoom,
      CAMERA_CONFIG.maxZoom
    );

    return this.zoom;
  }


  zoomIn(amount = 0.12) {

    return this.setZoom(
      this.zoom - amount
    );
  }


  zoomOut(amount = 0.12) {

    return this.setZoom(
      this.zoom + amount
    );
  }


  resetView() {

    this.zoom = 1;

    this.orbitYaw = 0;

    this.orbitPitch = 0;

    this.tvPosition = null;

    this.transitioning = true;
  }


  /* =======================================================
     13. CAMERA ROTATION INPUT
  ======================================================= */

  rotateView(deltaX, deltaY) {

    const sensitivity = clamp(
      this.settings.cameraSensitivity,
      1,
      100
    ) / 50;

    const scale = 0.0035 * sensitivity;

    if (this.mode === 'free') {

      this.freeYaw = wrapAngle(
        this.freeYaw + deltaX * scale
      );

      this.freePitch = clamp(
        this.freePitch - deltaY * scale,
        -1.40,
        1.40
      );

      return;
    }

    this.orbitYaw = wrapAngle(
      this.orbitYaw + deltaX * scale
    );

    this.orbitPitch = clamp(
      this.orbitPitch - deltaY * scale,
      -0.55,
      0.95
    );
  }


  applyGamepadInput(input, dt) {

    if (!this.canControl()) return;

    const x = clamp(
      input?.cameraX ?? 0,
      -1, 1
    );

    const y = clamp(
      input?.cameraY ?? 0,
      -1, 1
    );

    const sensitivity = 420;

    this.rotateView(
      x * sensitivity * dt,
      y * sensitivity * dt
    );
  }


  /* =======================================================
     14. POINTER EVENTS

     Canvas-only input to avoid mobile control conflicts.
  ======================================================= */

  bindPointerEvents() {

    const canvas = this.canvas;

    if (!canvas) return;

    canvas.style.touchAction = 'none';

    const options = {
      signal: this.signal,
      passive: false
    };

    canvas.addEventListener(
      'pointerdown',
      event => {

        if (!this.canControl()) return;

        if (
          event.pointerType === 'mouse' &&
          event.button !== 0 &&
          event.button !== 2
        ) {

          return;
        }

        event.preventDefault();

        this.pointers.set(event.pointerId, {

          x: event.clientX,

          y: event.clientY

        });

        try {

          canvas.setPointerCapture(
            event.pointerId
          );

        } catch {}

        this.pinchDistance =
          this.getPinchDistance();

        canvas.style.cursor = 'grabbing';
      },
      options
    );


    canvas.addEventListener(
      'pointermove',
      event => {

        const previous = this.pointers.get(
          event.pointerId
        );

        if (
          !previous ||
          !this.canControl()
        ) return;

        event.preventDefault();

        const dx =
          event.clientX - previous.x;

        const dy =
          event.clientY - previous.y;

        this.pointers.set(event.pointerId, {

          x: event.clientX,

          y: event.clientY

        });

        if (this.pointers.size >= 2) {

          const distance =
            this.getPinchDistance();

          if (
            distance > 0 &&
            this.pinchDistance > 0
          ) {

            this.setZoom(

              this.zoom *
              this.pinchDistance /
              distance

            );
          }

          this.pinchDistance = distance;

          return;
        }

        this.rotateView(dx, dy);
      },
      options
    );


    const release = event => {

      this.pointers.delete(
        event.pointerId
      );

      this.pinchDistance =
        this.getPinchDistance();

      if (this.pointers.size === 0) {

        canvas.style.cursor =
          this.originalCursor;
      }
    };


    for (const eventName of [

      'pointerup',

      'pointercancel',

      'lostpointercapture'

    ]) {

      canvas.addEventListener(

        eventName,

        release,

        { signal: this.signal }

      );

      window.addEventListener(

        eventName,

        release,

        { signal: this.signal }

      );
    }


    canvas.addEventListener(
      'wheel',
      event => {

        if (!this.canControl()) return;

        event.preventDefault();

        const delta =
          event.deltaMode === 1
            ? event.deltaY * 16
            : event.deltaMode === 2
              ? event.deltaY * 100
              : event.deltaY;

        this.setZoom(
          this.zoom *
          Math.exp(
            clamp(delta, -500, 500) * 0.0012
          )
        );
      },
      options
    );


    canvas.addEventListener(
      'contextmenu',
      event => {

        if (this.canControl()) {

          event.preventDefault();
        }
      },
      options
    );
  }


  getPinchDistance() {

    if (this.pointers.size < 2) {

      return null;
    }

    const [a, b] = [
      ...this.pointers.values()
    ];

    return Math.hypot(
      a.x - b.x,
      a.y - b.y
    );
  }


  /* =======================================================
     15. KEYBOARD CAMERA CONTROLS

     Does not reuse ski technique keys.
  ======================================================= */

  bindKeyboardEvents() {

    const freeKeys = new Set([

      'KeyI', 'KeyJ', 'KeyK', 'KeyL',

      'KeyU', 'KeyO',

      'ShiftLeft', 'ShiftRight'

    ]);


    window.addEventListener(
      'keydown',
      event => {

        if (
          !this.canControl() ||
          isEditable(event.target) ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey
        ) return;

        if (
          event.code === 'KeyC' &&
          !event.repeat
        ) {

          event.preventDefault();

          this.cycleMode();

          return;
        }

        if (
          event.code === 'KeyR' &&
          !event.repeat
        ) {

          event.preventDefault();

          this.resetView();

          return;
        }

        if (event.code === 'Equal') {

          event.preventDefault();

          this.zoomIn();

          return;
        }

        if (event.code === 'Minus') {

          event.preventDefault();

          this.zoomOut();

          return;
        }

        if (
          this.mode === 'free' &&
          freeKeys.has(event.code)
        ) {

          this.freeKeys.add(event.code);

          event.preventDefault();
        }
      },
      { signal: this.signal }
    );


    window.addEventListener(
      'keyup',
      event => {

        this.freeKeys.delete(
          event.code
        );
      },
      { signal: this.signal }
    );
  }


  /* =======================================================
     16. THIRD PERSON FOLLOW CAMERA
  ======================================================= */

  calculateFollowCamera(preset) {

    const heading =
      this.getTargetHeading();

    const yaw =
      heading + this.orbitYaw;

    const distanceScale =
      this.settings.cameraDistance /
      CAMERA_CONFIG.defaultDistance;

    const heightScale =
      this.settings.cameraHeight /
      CAMERA_CONFIG.defaultHeight;

    const distance =
      preset.distance *
      this.zoom *
      distanceScale;

    const height =
      preset.height *
      heightScale;

    const horizontal =

      distance *

      Math.cos(this.orbitPitch);

    const elevation =

      height +

      Math.sin(this.orbitPitch) *

      distance;

    this.desiredPosition.set(

      this.targetPosition.x -
        Math.sin(yaw) * horizontal,

      this.targetPosition.y +
        Math.max(0.35, elevation),

      this.targetPosition.z -
        Math.cos(yaw) * horizontal

    );

    const lookAhead =
      clamp(
        this.getTargetSpeed() * 0.15,
        0,
        2.1
      );

    this.desiredLookAt
      .copy(this.targetPosition)
      .addScaledVector(
        this.forward,
        lookAhead
      );
  }


  /* =======================================================
     17. FIRST PERSON SKI CAMERA
  ======================================================= */

  calculateFirstPerson() {

    const head = this.getHeadPosition() ||
      this.targetPosition;

    const yaw =
      this.getTargetHeading() +
      this.orbitYaw;

    const pitch = clamp(
      this.orbitPitch,
      -0.5,
      0.65
    );

    this.desiredPosition.copy(head);

    /* Slightly forward of the head model. */

    this.desiredPosition.addScaledVector(

      this.forward,

      0.12

    );

    const direction = new THREE.Vector3(

      Math.sin(yaw) * Math.cos(pitch),

      Math.sin(pitch),

      Math.cos(yaw) * Math.cos(pitch)

    );

    this.desiredLookAt

      .copy(this.desiredPosition)

      .addScaledVector(direction, 10);
  }


  /* =======================================================
     18. TV BROADCAST CAMERA

     Fixed camera locations along the virtual ski course.
  ======================================================= */

  chooseBroadcastShot() {

    const distance =
      Number(this.target?.distance) || 0;

    const course =
      this.world?.sampleCourse;

    this.tvShotIndex++;

    const sideSign =
      this.tvShotIndex % 2 === 0
        ? 1
        : -1;

    if (typeof course === 'function') {

      const sample = this.world.sampleCourse(

        distance + 20,

        0

      );

      if (sample?.position && sample?.side) {

        this.tvPosition =
          toVector(sample.position)
            .addScaledVector(
              sample.side,
              sideSign * 19 * this.zoom
            );

        this.tvPosition.y += 5.5;

        return;
      }
    }

    this.tvPosition =
      this.targetPosition.clone()

        .addScaledVector(
          this.forward,
          18
        )

        .addScaledVector(
          this.side,
          sideSign * 20
        );

    this.tvPosition.y += 5;
  }


  calculateBroadcastCamera(dt) {

    this.tvTimer += dt;

    if (
      !this.tvPosition ||
      this.tvTimer >=
        CAMERA_CONFIG.broadcastHoldTime ||
      this.tvPosition.distanceTo(
        this.targetPosition
      ) > 70
    ) {

      this.chooseBroadcastShot();

      this.tvTimer = 0;

      this.transitioning = true;
    }

    this.desiredPosition.copy(
      this.tvPosition
    );

    this.desiredLookAt.copy(
      this.targetPosition
    );

    this.desiredLookAt.addScaledVector(

      this.forward,

      1.5

    );
  }


  /* =======================================================
     19. DRONE CAMERA
  ======================================================= */

  calculateDroneCamera(preset) {

    const yaw =
      this.getTargetHeading() +
      this.orbitYaw;

    const distance =
      preset.distance * this.zoom;

    const height =
      preset.height * this.zoom;

    this.desiredPosition.set(

      this.targetPosition.x -
        Math.sin(yaw) * distance,

      this.targetPosition.y +
        Math.max(
          3,
          height +
          this.orbitPitch * 10
        ),

      this.targetPosition.z -
        Math.cos(yaw) * distance

    );

    this.desiredLookAt.copy(
      this.targetPosition
    );

    this.desiredLookAt.addScaledVector(
      this.forward,
      4
    );
  }


  /* =======================================================
     20. ATHLETE ORBIT CAMERA
  ======================================================= */

  calculateOrbitCamera() {

    const yaw =
      this.getTargetHeading() +
      this.orbitYaw;

    const radius =
      CAMERA_MODES.orbit.distance *
      this.zoom;

    const pitch =
      0.2 + this.orbitPitch;

    this.desiredPosition.set(

      this.targetPosition.x -
        Math.sin(yaw) *
        radius *
        Math.cos(pitch),

      this.targetPosition.y +
        0.65 +
        Math.sin(pitch) * radius,

      this.targetPosition.z -
        Math.cos(yaw) *
        radius *
        Math.cos(pitch)

    );

    this.desiredLookAt.copy(
      this.targetPosition
    );
  }


  /* =======================================================
     21. FREE CAMERA MOVEMENT

     I / K : Forward and backward
     J / L : Left and right
     U / O : Up and down
  ======================================================= */

  calculateFreeCamera(dt, frame = {}) {

    const direction = new THREE.Vector3(

      Math.sin(this.freeYaw),

      0,

      Math.cos(this.freeYaw)

    );

    const right = new THREE.Vector3(

      Math.cos(this.freeYaw),

      0,

      -Math.sin(this.freeYaw)

    );

    const movement = new THREE.Vector3();

    let forward =
      Number(this.freeKeys.has('KeyI')) -
      Number(this.freeKeys.has('KeyK'));

    let horizontal =
      Number(this.freeKeys.has('KeyL')) -
      Number(this.freeKeys.has('KeyJ'));

    let vertical =
      Number(this.freeKeys.has('KeyU')) -
      Number(this.freeKeys.has('KeyO'));

    /*
       Optional separate free-camera input.
       Does not automatically consume ski controls.
    */

    forward += Number(
      frame.freeInput?.forward
    ) || 0;

    horizontal += Number(
      frame.freeInput?.steer
    ) || 0;

    vertical += Number(
      frame.freeInput?.vertical
    ) || 0;

    movement

      .addScaledVector(direction, forward)

      .addScaledVector(right, horizontal)

      .addScaledVector(UP, vertical);

    if (movement.lengthSq() > 1) {

      movement.normalize();
    }

    const fast =

      this.freeKeys.has('ShiftLeft') ||

      this.freeKeys.has('ShiftRight') ||

      Boolean(frame.freeInput?.fast);

    const speed = fast

      ? CAMERA_CONFIG.freeFastSpeed

      : CAMERA_CONFIG.freeMoveSpeed;

    this.freePosition.addScaledVector(

      movement,

      speed * dt

    );

    this.freePosition.x = clamp(
      this.freePosition.x,
      -650,
      650
    );

    this.freePosition.z = clamp(
      this.freePosition.z,
      -650,
      650
    );

    this.freePosition.y = clamp(
      this.freePosition.y,
      -40,
      350
    );

    this.correctGround(
      this.freePosition
    );

    this.desiredPosition.copy(
      this.freePosition
    );

    const viewDirection =
      new THREE.Vector3(

        Math.sin(this.freeYaw) *
          Math.cos(this.freePitch),

        Math.sin(this.freePitch),

        Math.cos(this.freeYaw) *
          Math.cos(this.freePitch)

      );

    this.desiredLookAt

      .copy(this.desiredPosition)

      .addScaledVector(
        viewDirection,
        12
      );
  }


  /* =======================================================
     22. TERRAIN HEIGHT QUERY
  ======================================================= */

  getGroundHeight(x, z) {

    const height =
      this.world?.getHeightAt?.(x, z);

    return Number.isFinite(height)
      ? height
      : null;
  }


  correctGround(position, clearance = null) {

    const height = this.getGroundHeight(

      position.x,

      position.z

    );

    if (height === null) {

      return position;
    }

    const minimum =
      height +

      (
        clearance ??
        CAMERA_CONFIG.minGroundClearance
      );

    if (position.y < minimum) {

      position.y = minimum;

      this.collisionActive = true;
    }

    return position;
  }


  /* =======================================================
     23. BUILDING COLLISION BOXES
  ======================================================= */

  getBuildingBoxes() {

    const boxes = [];

    const buildings =
      this.world?.buildings;

    if (!(buildings instanceof Map)) {

      return boxes;
    }

    for (const building of buildings.values()) {

      const bounds = building.bounds;

      const height =
        building.location?.height;

      if (
        !bounds ||
        !Number.isFinite(height)
      ) continue;

      const x =
        building.location.x;

      const z =
        building.location.z;

      const base =
        this.getGroundHeight(x, z) || 0;

      boxes.push(

        new THREE.Box3(

          new THREE.Vector3(

            bounds.minX - 0.25,

            base - 0.2,

            bounds.minZ - 0.25

          ),

          new THREE.Vector3(

            bounds.maxX + 0.25,

            base + height + 1,

            bounds.maxZ + 0.25

          )

        )

      );
    }

    return boxes;
  }


  /* =======================================================
     24. CAMERA OCCLUSION AND COLLISION

     Terrain sampling + building bounds +
     optional mesh raycasting.
  ======================================================= */

  setCollisionObjects(objects = []) {

    this.collisionObjects =
      Array.isArray(objects)
        ? objects.filter(
            value => value?.isObject3D
          )
        : [];
  }


  resolveCameraCollision(origin, desired) {

    const result = desired.clone();

    this.collisionActive = false;

    this.correctGround(result);

    if (
      this.mode === 'first' ||
      this.mode === 'free'
    ) {

      return result;
    }

    const rayOrigin =
      origin.clone();

    const direction =
      result.clone().sub(rayOrigin);

    const distance =
      direction.length();

    if (distance < 0.001) {

      return result;
    }

    direction.normalize();

    let allowedDistance = distance;

    const padding =
      CAMERA_CONFIG.collisionPadding;

    /* Terrain intersection sampling */

    const samples =
      Math.min(
        120,
        Math.max(
          8,
          Math.ceil(distance / 0.65)
        )
      );

    for (let i = 1; i <= samples; i++) {

      const length =
        i / samples * distance;

      this.scratch

        .copy(rayOrigin)

        .addScaledVector(
          direction,
          length
        );

      const ground =
        this.getGroundHeight(

          this.scratch.x,

          this.scratch.z

        );

      if (
        ground !== null &&
        this.scratch.y < ground + 0.25
      ) {

        allowedDistance = Math.min(

          allowedDistance,

          Math.max(
            0.3,
            length - padding
          )

        );

        break;
      }
    }

    /* Basic building occlusion */

    const ray = new THREE.Ray(
      rayOrigin,
      direction
    );

    for (const box of this.getBuildingBoxes()) {

      const hit = ray.intersectBox(

        box,

        new THREE.Vector3()

      );

      if (!hit) continue;

      const length =
        hit.distanceTo(rayOrigin);

      if (length < allowedDistance) {

        allowedDistance = Math.max(

          0.3,

          length - padding

        );
      }
    }

    /* Optional obstacle mesh raycast */

    if (this.collisionObjects.length > 0) {

      this.raycaster.set(
        rayOrigin,
        direction
      );

      this.raycaster.near = 0.05;

      this.raycaster.far =
        allowedDistance;

      const intersections =
        this.raycaster.intersectObjects(

          this.collisionObjects,

          true

        );

      if (intersections.length > 0) {

        allowedDistance = Math.max(

          0.3,

          intersections[0].distance -
            padding

        );
      }
    }

    if (allowedDistance < distance) {

      result

        .copy(rayOrigin)

        .addScaledVector(
          direction,
          allowedDistance
        );

      this.collisionActive = true;
    }

    this.correctGround(result);

    return result;
  }


  /* =======================================================
     25. CAMERA FIELD OF VIEW
  ======================================================= */

  calculateFov() {

    const preset = CAMERA_MODES[this.mode];

    let fov = preset.fov;

    const speed =
      this.getTargetSpeed();

    if (['close', 'third', 'far'].includes(
      this.mode
    )) {

      if (!this.settings.reducedMotion) {

        fov += clamp(speed * 0.35, 0, 5);
      }

    } else if (this.mode === 'tv') {

      fov *= this.zoom;

    } else if (
      this.mode === 'first' ||
      this.mode === 'free'
    ) {

      fov *= Math.sqrt(this.zoom);
    }

    return clamp(

      fov,

      CAMERA_CONFIG.minFov,

      CAMERA_CONFIG.maxFov

    );
  }


  /* =======================================================
     26. OPTIONAL VISUAL CAMERA MOTION

     Small game-camera movement only.
========================================================= */

  applyCameraMotion(position) {

    if (
      this.settings.reducedMotion ||
      this.replayActive ||
      !['close', 'third'].includes(
        this.mode
      )
    ) {

      return;
    }

    const strength =
      clamp(
        this.settings.cameraShake,
        0,
        100
      ) / 100;

    const intensity = clamp(

      this.getTargetSpeed() / 12,

      0,

      1

    );

    position.y +=

      Math.sin(this.elapsed * 8) *

      strength *

      intensity *

      0.025;
  }


  /* =======================================================
     27. CAMERA POSE CALCULATION
  ======================================================= */

  calculatePose(dt, frame = {}) {

    if (this.mode === 'free') {

      this.calculateFreeCamera(dt, frame);

      return true;
    }

    const target =
      this.getTargetPosition();

    if (!target) return false;

    this.targetPosition.copy(target);

    const heading =
      this.getTargetHeading();

    this.forward.set(

      Math.sin(heading),

      0,

      Math.cos(heading)

    );

    this.side.set(

      Math.cos(heading),

      0,

      -Math.sin(heading)

    );

    const preset =
      CAMERA_MODES[this.mode];

    switch (this.mode) {

      case 'first':

        this.calculateFirstPerson();

        break;

      case 'tv':

        this.calculateBroadcastCamera(dt);

        break;

      case 'drone':

      case 'aerial':

        this.calculateDroneCamera(preset);

        break;

      case 'orbit':

        this.calculateOrbitCamera();

        break;

      default:

        this.calculateFollowCamera(preset);

        break;
    }

    return true;
  }


  /* =======================================================
     28. SMOOTH CAMERA TRANSITIONS
  ======================================================= */

  applyPose(dt, immediate = false) {

    const origin =
      this.mode === 'free'
        ? this.desiredPosition
        : this.targetPosition;

    const corrected =
      this.resolveCameraCollision(

        origin,

        this.desiredPosition

      );

    this.applyCameraMotion(corrected);

    this.correctGround(corrected);

    let alpha = immediate

      ? 1

      : smoothing(

          this.transitioning

            ? CAMERA_CONFIG.transitionSmoothing

            : CAMERA_CONFIG.positionSmoothing,

          dt

        );

    if (
      this.collisionActive ||
      this.settings.reducedMotion
    ) {

      /*
         Move immediately away from an obstruction.
      */

      alpha = 1;
    }

    this.camera.position.lerp(

      corrected,

      alpha

    );

    /* Check the smoothed position as well. */

    const safePosition =
      this.resolveCameraCollision(

        origin,

        this.camera.position

      );

    this.camera.position.copy(
      safePosition
    );

    if (
      this.camera.position.distanceToSquared(
        this.desiredLookAt
      ) < 0.00001
    ) {

      this.desiredLookAt.add(
        this.forward
      );
    }

    this.lookMatrix.lookAt(

      this.camera.position,

      this.desiredLookAt,

      UP

    );

    this.desiredQuaternion
      .setFromRotationMatrix(
        this.lookMatrix
      );

    this.camera.quaternion.slerp(

      this.desiredQuaternion,

      immediate

        ? 1

        : smoothing(

            CAMERA_CONFIG.rotationSmoothing,

            dt

          )

    );

    const targetFov =
      this.calculateFov();

    const nextFov = immediate

      ? targetFov

      : lerp(

          this.camera.fov,

          targetFov,

          smoothing(5, dt)

        );

    if (
      Math.abs(nextFov - this.camera.fov)
        > 0.001
    ) {

      this.camera.fov = nextFov;

      this.camera.updateProjectionMatrix();
    }

    if (
      this.camera.position.distanceTo(
        corrected
      ) < 0.1
    ) {

      this.transitioning = false;
    }

    this.camera.updateMatrixWorld(true);
  }


  /* =======================================================
     29. IMMEDIATE CAMERA ALIGNMENT
  ======================================================= */

  snapToTarget() {

    if (this.disposed) return false;

    const calculated =
      this.calculatePose(0);

    if (!calculated) return false;

    this.applyPose(0, true);

    this.transitioning = false;

    this.updateTargetVisibility();

    return true;
  }


  /* =======================================================
     30. MAIN CAMERA UPDATE

     dt in seconds.
     frame.input receives core/input.js output.
  ======================================================= */

  update(dt, frame = {}) {

    if (this.disposed) return;

    dt = clamp(
      dt,
      0,
      CAMERA_CONFIG.maxDelta
    );

    if (frame.paused) {

      this.resetInput();

      return;
    }

    if (frame.target && frame.target !== this.target) {

      this.setTarget(
        frame.target,
        { snap: false }
      );
    }

    if (this.replayActive) {

      this.updateReplay(dt);

      return;
    }

    this.elapsed += dt;

    if (frame.input) {

      this.applyGamepadInput(
        frame.input,
        dt
      );
    }

    if (
      this.mode !== 'free' &&
      this.target
    ) {

      const position =
        this.getTargetPosition();

      if (
        position &&
        this.previousTargetPosition &&
        position.distanceTo(
          this.previousTargetPosition
        ) > 30
      ) {

        this.tvPosition = null;

        this.snapToTarget();
      }

      this.previousTargetPosition =
        position?.clone() || null;
    }

    if (!this.calculatePose(dt, frame)) {

      return;
    }

    this.applyPose(dt);

    this.updateTargetVisibility();

    if (this.replay.recording) {

      this.replay.capture(

        this.camera,

        this.mode,

        dt

      );
    }
  }


  /* =======================================================
     31. CAMERA RECORDING API
  ======================================================= */

  startRecording() {

    if (this.replayActive) {

      this.stopReplay();
    }

    this.replay.startRecording();

    this.replay.capture(
      this.camera,
      this.mode,
      0
    );

    this.emit('recordingstart');

    return true;
  }


  stopRecording() {

    const data =
      this.replay.stopRecording();

    this.emit('recordingstop', {

      duration: data.duration,

      frames: data.frames.length

    });

    return data;
  }


  getReplayData() {

    return this.replay.export();
  }


  loadReplay(data) {

    this.stopReplay();

    return this.replay.load(data);
  }


  /* =======================================================
     32. REPLAY PLAYBACK CONTROLS
  ======================================================= */

  playReplay(options = {}) {

    if (!this.replay.play(options)) {

      return false;
    }

    this.replayActive = true;

    this.restoreTargetVisibility();

    this.resetInput();

    this.applyReplayFrame();

    this.emit('replaystart');

    return true;
  }


  pauseReplay() {

    this.replay.pause();
  }


  resumeReplay() {

    if (!this.replayActive) {

      return false;
    }

    return this.replay.resume();
  }


  seekReplay(seconds) {

    if (!this.replayActive) {

      return false;
    }

    this.replay.seek(seconds);

    this.applyReplayFrame();

    return true;
  }


  setReplaySpeed(speed) {

    this.replay.playbackRate = clamp(

      speed,

      0.1,

      4

    );
  }


  updateReplay(dt) {

    const wasPlaying =
      this.replay.playing;

    this.replay.update(dt);

    this.applyReplayFrame();

    if (
      wasPlaying &&
      !this.replay.playing
    ) {

      this.emit('replayended');
    }
  }


  applyReplayFrame() {

    const frame =
      this.replay.sample();

    if (!frame) return;

    this.camera.position.copy(
      frame.position
    );

    this.camera.quaternion.copy(
      frame.quaternion
    );

    this.camera.fov = frame.fov;

    this.camera.updateProjectionMatrix();

    this.camera.updateMatrixWorld(true);
  }


  stopReplay() {

    if (!this.replayActive) return;

    this.replay.pause();

    this.replayActive = false;

    this.transitioning = true;

    this.updateTargetVisibility();

    this.emit('replaystop');
  }


  /* =======================================================
     33. RESIZE AND SCREEN ASPECT
  ======================================================= */

  resize(width = null, height = null) {

    const rect =
      this.canvas?.getBoundingClientRect();

    const w = Math.max(

      1,

      Number(width) ||

      rect?.width ||

      window.innerWidth

    );

    const h = Math.max(

      1,

      Number(height) ||

      rect?.height ||

      window.innerHeight

    );

    this.camera.aspect = w / h;

    this.camera.updateProjectionMatrix();
  }


  /* =======================================================
     34. MAIN SETTINGS CONNECTION
  ======================================================= */

  applySettings(settings = {}) {

    this.settings = {

      ...this.settings,

      ...settings

    };

    this.settings.cameraDistance = clamp(

      this.settings.cameraDistance,

      2.5,

      25

    );

    this.settings.cameraHeight = clamp(

      this.settings.cameraHeight,

      0.5,

      12

    );

    this.settings.cameraSensitivity = clamp(

      this.settings.cameraSensitivity,

      1,

      100

    );

    this.settings.cameraShake = clamp(

      this.settings.cameraShake,

      0,

      100

    );
  }


  setWorld(world) {

    this.world = world;

    if (world?.scene) {

      this.scene = world.scene;
    }

    this.tvPosition = null;

    this.previousTargetPosition = null;
  }


  /* =======================================================
     35. CAMERA DIRECTION API

     Used by player.js and audio.js.
  ======================================================= */

  getMovementYaw() {

    if (this.mode === 'free') {

      return this.freeYaw;
    }

    const direction =
      this.camera.getWorldDirection(

        new THREE.Vector3()

      );

    if (
      Math.hypot(
        direction.x,
        direction.z
      ) < 0.001
    ) {

      return this.getTargetHeading();
    }

    return Math.atan2(

      direction.x,

      direction.z

    );
  }


  getListenerState() {

    const forward =
      this.camera.getWorldDirection(

        new THREE.Vector3()

      );

    const up =

      new THREE.Vector3(0, 1, 0)

        .applyQuaternion(
          this.camera.quaternion
        )

        .normalize();

    return {

      listenerPosition:
        plainVector(this.camera.position),

      listenerForward:
        plainVector(forward),

      listenerUp:
        plainVector(up)

    };
  }


  /* =======================================================
     36. CAMERA SAVE STATE
  ======================================================= */

  getState() {

    return {

      mode: this.mode,

      zoom: this.zoom,

      orbitYaw: this.orbitYaw,

      orbitPitch: this.orbitPitch,

      freeYaw: this.freeYaw,

      freePitch: this.freePitch,

      freePosition:
        plainVector(this.freePosition),

      position:
        plainVector(this.camera.position),

      quaternion:
        plainQuaternion(
          this.camera.quaternion
        ),

      fov: this.camera.fov

    };
  }


  restoreState(state = {}) {

    if (this.disposed) return false;

    if (normalizeMode(state.mode)) {

      this.setMode(state.mode);
    }

    this.setZoom(state.zoom ?? 1);

    this.orbitYaw = wrapAngle(
      Number(state.orbitYaw) || 0
    );

    this.orbitPitch = clamp(

      state.orbitPitch ?? 0,

      -0.55,

      0.95

    );

    this.freeYaw = wrapAngle(
      Number(state.freeYaw) || 0
    );

    this.freePitch = clamp(

      state.freePitch ?? 0,

      -1.4,

      1.4

    );

    if (isPosition(state.freePosition)) {

      this.freePosition.copy(
        toVector(state.freePosition)
      );
    }

    if (this.mode === 'free') {

      this.snapToTarget();

    } else if (this.target) {

      this.snapToTarget();

    } else {

      if (isPosition(state.position)) {

        this.camera.position.copy(
          toVector(state.position)
        );
      }

      if (validQuaternion(state.quaternion)) {

        this.camera.quaternion.set(

          state.quaternion.x,

          state.quaternion.y,

          state.quaternion.z,

          state.quaternion.w

        ).normalize();
      }

      if (Number.isFinite(state.fov)) {

        this.camera.fov = clamp(

          state.fov,

          CAMERA_CONFIG.minFov,

          CAMERA_CONFIG.maxFov

        );

        this.camera.updateProjectionMatrix();
      }
    }

    return true;
  }


  /* =======================================================
     37. INPUT RESET
  ======================================================= */

  resetInput() {

    if (this.canvas) {

      for (const pointerId of this.pointers.keys()) {

        try {

          if (
            this.canvas.hasPointerCapture(
              pointerId
            )
          ) {

            this.canvas.releasePointerCapture(
              pointerId
            );
          }

        } catch {}
      }

      this.canvas.style.cursor =
        this.originalCursor;
    }

    this.pointers.clear();

    this.freeKeys.clear();

    this.pinchDistance = null;
  }


  /* =======================================================
     38. GAME LIFECYCLE
  ======================================================= */

  bindEvents() {

    this.bindPointerEvents();

    this.bindKeyboardEvents();

    const options = {
      signal: this.signal
    };

    window.addEventListener(

      'resize',

      () => this.resize(),

      options

    );

    window.addEventListener(

      'blur',

      () => this.resetInput(),

      options

    );

    window.addEventListener(

      'pagehide',

      () => this.resetInput(),

      options

    );

    document.addEventListener(

      'visibilitychange',

      () => this.resetInput(),

      options

    );

    document.addEventListener(

      'bwp:settingschange',

      event => {

        this.applySettings(
          event.detail || {}
        );
      },

      options

    );

    document.addEventListener(

      'bwp:devicechange',

      () => {

        this.resetInput();

        this.resize();
      },

      options

    );

    document.addEventListener(

      'bwp:screenchange',

      event => {

        this.resetInput();

        if (
          event.detail?.current !== 'world'
        ) {

          this.restoreTargetVisibility();

        } else {

          this.resize();

          this.updateTargetVisibility();
        }
      },

      options

    );

    const dialog =
      this.api?.dom?.dialog;

    if (dialog) {

      this.dialogObserver =
        new MutationObserver(() => {

          if (dialog.open) {

            this.resetInput();
          }
        });

      this.dialogObserver.observe(

        dialog,

        {
          attributes: true,
          attributeFilter: ['open']
        }
      );
    }

    if (
      this.canvas &&
      typeof ResizeObserver === 'function'
    ) {

      this.resizeObserver =
        new ResizeObserver(() => {

          this.resize();
        });

      this.resizeObserver.observe(
        this.canvas
      );
    }
  }


  /* =======================================================
     39. EVENT SYSTEM
  ======================================================= */

  emit(type, detail = {}) {

    document.dispatchEvent(

      new CustomEvent(

        `bwp:camera:${type}`,

        { detail }

      )

    );
  }


  /* =======================================================
     40. DEVELOPER DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    return {

      version: CAMERA_CONFIG.version,

      initialized: this.initialized,

      disposed: this.disposed,

      mode: this.mode,

      modeLabel:
        CAMERA_MODES[this.mode].label,

      position:
        plainVector(this.camera.position),

      fov:
        Number(this.camera.fov.toFixed(2)),

      aspect:
        Number(this.camera.aspect.toFixed(3)),

      zoom:
        Number(this.zoom.toFixed(2)),

      orbitYaw:
        Number(this.orbitYaw.toFixed(3)),

      orbitPitch:
        Number(this.orbitPitch.toFixed(3)),

      collisionActive:
        this.collisionActive,

      trackedAthlete:
        this.target?.profile?.name || null,

      activePointers:
        this.pointers.size,

      recording:
        this.replay.recording,

      replayActive:
        this.replayActive,

      replayPlaying:
        this.replay.playing,

      replayFrames:
        this.replay.frames.length,

      replayDuration:
        this.replay.getDuration(),

      replayTime:
        this.replay.playhead,

      reducedMotion:
        Boolean(this.settings.reducedMotion)

    };
  }


  /* =======================================================
     41. RESOURCE CLEANUP
  ======================================================= */

  dispose() {

    if (this.disposed) return;

    this.disposed = true;

    this.restoreTargetVisibility();

    this.resetInput();

    this.aborter.abort();

    this.resizeObserver?.disconnect();

    this.dialogObserver?.disconnect();

    this.resizeObserver = null;

    this.dialogObserver = null;

    if (this.canvas) {

      this.canvas.style.touchAction =
        this.originalTouchAction;

      this.canvas.style.cursor =
        this.originalCursor;
    }

    this.replay.recording = false;

    this.replay.playing = false;

    this.replay.frames.length = 0;

    this.replayActive = false;

    this.collisionObjects.length = 0;

    this.target = null;

    this.world = null;

    this.scene = null;

    this.initialized = false;

    console.info(
      '[BWP CAMERA] Camera engine disposed.'
    );
  }
}


/* =========================================================
   42. PUBLIC CAMERA FACTORY

   Integration with core/game.js:

   const cameraController = createCamera({
     api,
     world,
     player,
     target: player,
     renderer,
     camera,
     mode: 'third'
   });

   cameraController.update(dt, {
     input: control
   });

   renderer.render(
     scene,
     cameraController.camera
   );
========================================================= */

export function createCamera(options = {}) {

  const controller = new BWPCamera({

    ...options,

    target:
      options.target ||
      options.player ||
      null

  });

  try {

    return controller.initialize();

  } catch (error) {

    controller.dispose();

    throw error;
  }
}


/* =========================================================
   BIATHLON WORLD PRO

   SEE THE RACE.
   FEEL THE WORLD.
   EVERY ANGLE.
   EVERY MOMENT.

   END OF FILE 13 / 37
========================================================= */
