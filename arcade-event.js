
/* =========================================================
   BIATHLON WORLD PRO
   FILE 20 / 37 - race/arcade-event.js

   3D RHYTHM CHALLENGE PRO

   VIRTUAL HEART RATE
   DYNAMIC RHYTHM SPEED
   DYNAMIC SUCCESS ZONE
   PERFECT / GOOD / MISS
   FIVE ROUND CHALLENGE
   3D RESULT DISPLAY
   KEYBOARD / TOUCH / GAMEPAD
   AI CHALLENGE SYSTEM
   GAME TIME PENALTIES
   HEARTBEAT AUDIO
   HAPTIC FEEDBACK
   EVENT STATISTICS
   REPLAY EVENT DATA
   BROADCAST CONNECTION
   TIMING CONNECTION

   VERSION: 0.6.0

   This is an abstract rhythm game.
   All heart rate and performance data are fictional.
========================================================= */

import * as THREE from 'three';


/* =========================================================
   01. MAIN CONFIGURATION
========================================================= */

export const ARCADE_CONFIG = Object.freeze({
  version: '0.6.0',

  rounds: 5,

  fixedStep: 1 / 60,
  maxDelta: 0.1,

  defaultDifficulty: 'normal',

  defaultHeartRate: 165,

  minHeartRate: 60,
  maxHeartRate: 200,

  recoveryHeartRate: 95,
  heartRateRecovery: 0.035,

  roundDuration: 5,

  roundTransition: 0.45,

  openingDuration: 1.2,

  basePenaltySeconds: 3,

  minBarSpeed: 0.5,
  maxBarSpeed: 4.5,

  minZoneWidth: 0.04,
  maxZoneWidth: 0.45,

  sampleInterval: 0.2,

  maxSamples: 1000,
  maxHistory: 300,
  maxReplayEvents: 2000,

  hudInterval: 1 / 30,

  vibrationEnabled: true,

  heartbeatVolume: 0.045,

  colors: {
    perfect: '#35D49A',
    good: '#F0C85A',
    miss: '#E45B68',
    waiting: '#526477',
    marker: '#FFFFFF',
    background: '#182638'
  }
});


/* =========================================================
   02. DIFFICULTY DATABASE
========================================================= */

export const ARCADE_DIFFICULTIES = Object.freeze({

  rookie: {
    name: 'ROOKIE',
    label: '입문',
    speedMultiplier: 0.75,
    zoneMultiplier: 1.30,
    roundDuration: 7,
    aiModifier: -0.12
  },

  normal: {
    name: 'NORMAL',
    label: '일반',
    speedMultiplier: 1,
    zoneMultiplier: 1,
    roundDuration: 5,
    aiModifier: 0
  },

  professional: {
    name: 'PRO',
    label: '프로',
    speedMultiplier: 1.20,
    zoneMultiplier: 0.83,
    roundDuration: 5,
    aiModifier: 0.04
  },

  elite: {
    name: 'ELITE',
    label: '엘리트',
    speedMultiplier: 1.40,
    zoneMultiplier: 0.71,
    roundDuration: 4.5,
    aiModifier: 0.07
  },

  legend: {
    name: 'LEGEND',
    label: '레전드',
    speedMultiplier: 1.60,
    zoneMultiplier: 0.62,
    roundDuration: 4,
    aiModifier: 0.10
  }
});


export const ARCADE_JUDGMENTS = Object.freeze({

  PERFECT: 'PERFECT',

  GOOD: 'GOOD',

  MISS: 'MISS'
});


export const ARCADE_PHASES = Object.freeze({

  IDLE: 'idle',

  INTRO: 'intro',

  ACTIVE: 'active',

  TRANSITION: 'transition',

  FINISHED: 'finished'
});


/* =========================================================
   03. UTILITY FUNCTIONS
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


const copy = value => JSON.parse(
  JSON.stringify(value)
);


const round = (value, digits = 2) => {

  const scale = 10 ** digits;

  return Math.round(value * scale) / scale;
};


const lerp = (a, b, t) => a + (b - a) * t;


const mean = values => values.length

  ? values.reduce((sum, value) => sum + value, 0) /
    values.length

  : 0;


function boundedPush(array, value, max) {

  array.push(value);

  if (array.length > max) {

    array.splice(0, array.length - max);
  }
}


function safeCall(callback, ...args) {

  if (typeof callback !== 'function') {

    return undefined;
  }

  try {

    return callback(...args);

  } catch (error) {

    console.warn('[BWP ARCADE]', error);

    return undefined;
  }
}


function normalizeDifficulty(value) {

  const aliases = {
    easy: 'rookie',
    beginner: 'rookie',
    pro: 'professional',
    hard: 'professional',
    expert: 'elite',
    simulation: 'legend'
  };

  const key = String(
    value || 'normal'
  ).toLowerCase();

  const normalized = Object.hasOwn(aliases, key)

    ? aliases[key]

    : key;

  return Object.hasOwn(
    ARCADE_DIFFICULTIES,
    normalized
  )

    ? normalized

    : 'normal';
}


function triangleWave(value) {

  const phase = ((value % 2) + 2) % 2;

  return phase <= 1

    ? phase

    : 2 - phase;
}


function getJudgmentColor(judgment) {

  if (judgment === 'PERFECT') {

    return ARCADE_CONFIG.colors.perfect;
  }

  if (judgment === 'GOOD') {

    return ARCADE_CONFIG.colors.good;
  }

  if (judgment === 'MISS') {

    return ARCADE_CONFIG.colors.miss;
  }

  return ARCADE_CONFIG.colors.waiting;
}


function makeElement(tag, text = null, styles = {}) {

  const element = document.createElement(tag);

  if (text !== null) {

    element.textContent = String(text);
  }

  Object.assign(element.style, styles);

  return element;
}


/* =========================================================
   04. VIRTUAL HEART RATE ENGINE

   Fictional display values derived from game state.
   Not actual physiological measurements.
========================================================= */

export class ArcadeHeartRateModel {

  constructor() {

    this.value = ARCADE_CONFIG.defaultHeartRate;

    this.initialValue = this.value;

    this.maximum = this.value;

    this.minimum = this.value;

    this.samples = [];
  }


  initialize(gameState = {}) {

    const speed = clamp(

      finite(gameState.speed),

      0,

      18
    );

    const energy = clamp(

      finite(
        gameState.energy ??
        gameState.stamina,
        100
      ),

      0,

      100
    );

    const speedComponent = speed * 3.8;

    const energyComponent = (100 - energy) * 0.30;

    const boostComponent = gameState.sprint

      ? 9

      : 0;

    const value =

      110 +

      speedComponent +

      energyComponent +

      boostComponent;

    this.value = clamp(

      value,

      ARCADE_CONFIG.minHeartRate,

      ARCADE_CONFIG.maxHeartRate
    );

    this.initialValue = this.value;

    this.maximum = this.value;

    this.minimum = this.value;

    this.samples = [];

    return this.value;
  }


  update(dt, phase = 'active') {

    dt = clamp(dt, 0, ARCADE_CONFIG.maxDelta);

    const target = ARCADE_CONFIG.recoveryHeartRate;

    const recoveryFactor =

      phase === 'transition'

        ? 1.3

        : 1;

    this.value = lerp(

      this.value,

      target,

      1 - Math.exp(

        -ARCADE_CONFIG.heartRateRecovery *

        recoveryFactor *

        dt
      )
    );

    this.value = clamp(

      this.value,

      ARCADE_CONFIG.minHeartRate,

      ARCADE_CONFIG.maxHeartRate
    );

    this.maximum = Math.max(

      this.maximum,

      this.value
    );

    this.minimum = Math.min(

      this.minimum,

      this.value
    );

    return this.value;
  }


  getBPM() {

    return Math.round(this.value);
  }


  record(time) {

    boundedPush(

      this.samples,

      {
        time: round(time, 3),

        heartRate: this.getBPM()
      },

      ARCADE_CONFIG.maxSamples
    );
  }


  getSummary() {

    return {

      initial: Math.round(this.initialValue),

      final: this.getBPM(),

      maximum: Math.round(this.maximum),

      minimum: Math.round(this.minimum),

      average: this.samples.length

        ? Math.round(

            mean(

              this.samples.map(row => row.heartRate)
            )
          )

        : this.getBPM(),

      samples: copy(this.samples),

      virtual: true
    };
  }
}


/* =========================================================
   05. DYNAMIC RHYTHM MODEL
========================================================= */

export class ArcadeRhythmModel {

  constructor(options = {}) {

    this.difficulty = normalizeDifficulty(
      options.difficulty
    );

    this.phase = 0;

    this.position = 0;

    this.speed = 1;

    this.center = 0.5;

    this.goodWidth = 0.25;

    this.perfectWidth = 0.125;

    this.variation = 0;
  }


  setDifficulty(difficulty) {

    this.difficulty = normalizeDifficulty(
      difficulty
    );
  }


  reset(random = Math.random) {

    this.phase = random() * 2;

    this.position = triangleWave(this.phase);

    this.center = 0.5;

    this.variation = random() * Math.PI * 2;
  }


  calculateParameters(heartRate, elapsed = 0) {

    const difficulty = ARCADE_DIFFICULTIES[
      this.difficulty
    ];

    const bpm = clamp(

      heartRate,

      ARCADE_CONFIG.minHeartRate,

      ARCADE_CONFIG.maxHeartRate
    );

    let speed = (

      0.7 +

      (bpm - 60) / 100

    ) * difficulty.speedMultiplier;

    if (this.difficulty === 'legend') {

      speed *= (

        1 +

        Math.sin(elapsed * 2 + this.variation) * 0.12
      );
    }

    this.speed = clamp(

      speed,

      ARCADE_CONFIG.minBarSpeed,

      ARCADE_CONFIG.maxBarSpeed
    );

    const baseWidth =

      Math.max(

        22,

        100 - (bpm - 60) * 0.35

      ) / 300;

    this.goodWidth = clamp(

      baseWidth * difficulty.zoneMultiplier,

      ARCADE_CONFIG.minZoneWidth,

      ARCADE_CONFIG.maxZoneWidth
    );

    this.perfectWidth = this.goodWidth * 0.5;

    return {

      speed: this.speed,

      goodWidth: this.goodWidth,

      perfectWidth: this.perfectWidth
    };
  }


  update(dt, heartRate, elapsed) {

    this.calculateParameters(
      heartRate,
      elapsed
    );

    this.phase = (

      this.phase +

      this.speed * dt

    ) % 2;

    this.position = triangleWave(this.phase);

    return this.position;
  }


  judge() {

    const error = Math.abs(

      this.position - this.center
    );

    let judgment;

    if (error <= this.perfectWidth / 2) {

      judgment = ARCADE_JUDGMENTS.PERFECT;

    } else if (error <= this.goodWidth / 2) {

      judgment = ARCADE_JUDGMENTS.GOOD;

    } else {

      judgment = ARCADE_JUDGMENTS.MISS;
    }

    return {

      judgment,

      success: judgment !== 'MISS',

      position: round(this.position, 4),

      error: round(error, 4),

      goodWidth: round(this.goodWidth, 4),

      perfectWidth: round(this.perfectWidth, 4),

      barSpeed: round(this.speed, 3)
    };
  }


  getState() {

    return {

      position: this.position,

      center: this.center,

      speed: this.speed,

      goodWidth: this.goodWidth,

      perfectWidth: this.perfectWidth
    };
  }
}


/* =========================================================
   06. HEARTBEAT & FEEDBACK AUDIO
========================================================= */

export class ArcadeAudio {

  constructor(manager) {

    this.manager = manager;

    this.context = null;

    this.master = null;

    this.enabled = true;

    this.beatTimer = 0;

    this.voices = new Set();
  }


  async unlock() {

    if (!this.enabled || this.manager.disposed) {

      return false;
    }

    const AudioContextClass =

      globalThis.AudioContext ||

      globalThis.webkitAudioContext;

    if (!AudioContextClass) {

      return false;
    }

    try {

      if (!this.context) {

        this.context = new AudioContextClass();

        this.master = this.context.createGain();

        this.master.gain.value =

          ARCADE_CONFIG.heartbeatVolume;

        this.master.connect(
          this.context.destination
        );
      }

      if (this.context.state === 'suspended') {

        await this.context.resume();
      }

      return this.context.state === 'running';

    } catch {

      return false;
    }
  }


  pulse(frequency = 62, duration = 0.12, delay = 0) {

    if (

      !this.enabled ||

      this.context?.state !== 'running' ||

      !this.master ||

      this.voices.size >= 12

    ) return;

    const context = this.context;

    const oscillator = context.createOscillator();

    const gain = context.createGain();

    const time = context.currentTime + delay;

    oscillator.type = 'sine';

    oscillator.frequency.setValueAtTime(

      frequency,

      time
    );

    oscillator.frequency.exponentialRampToValueAtTime(

      Math.max(20, frequency * 0.65),

      time + duration
    );

    gain.gain.setValueAtTime(0.0001, time);

    gain.gain.exponentialRampToValueAtTime(

      0.85,

      time + 0.015
    );

    gain.gain.exponentialRampToValueAtTime(

      0.0001,

      time + duration
    );

    oscillator.connect(gain);

    gain.connect(this.master);

    this.voices.add(oscillator);

    oscillator.onended = () => {

      oscillator.disconnect();

      gain.disconnect();

      this.voices.delete(oscillator);
    };

    oscillator.start(time);

    oscillator.stop(time + duration + 0.02);
  }


  update(dt, heartRate) {

    if (!this.enabled) return;

    const interval = 60 / Math.max(

      60,

      heartRate
    );

    this.beatTimer += dt;

    if (this.beatTimer >= interval) {

      this.beatTimer %= interval;

      this.pulse(65, 0.09, 0);

      this.pulse(49, 0.09, 0.12);
    }
  }


  playJudgment(judgment) {

    const audio = this.manager.race?.audio ||

      this.manager.audioEngine;

    if (!this.enabled) return;

    if (typeof audio?.playEvent === 'function') {

      const eventName =

        judgment === 'PERFECT'

          ? 'event-perfect'

          : judgment === 'GOOD'

            ? 'event-success'

            : 'event-failure';

      safeCall(

        audio.playEvent.bind(audio),

        eventName,

        {
          judgment,
          arcade: true
        }
      );

      return;
    }

    if (judgment === 'PERFECT') {

      this.pulse(740, 0.15);

      this.pulse(990, 0.15, 0.10);

    } else if (judgment === 'GOOD') {

      this.pulse(520, 0.13);

    } else {

      this.pulse(150, 0.14);
    }
  }


  setVolume(value) {

    if (!this.master || !this.context) return;

    const volume = clamp(value, 0, 1);

    this.master.gain.setTargetAtTime(

      volume * ARCADE_CONFIG.heartbeatVolume,

      this.context.currentTime,

      0.03
    );
  }


  reset() {

    this.beatTimer = 0;

    for (const voice of this.voices) {

      try {

        voice.stop();

      } catch {
        // Voice already stopped.
      }
    }

    this.voices.clear();
  }


  dispose() {

    this.reset();

    if (this.context) {

      this.context.close().catch(() => {});
    }

    this.context = null;

    this.master = null;
  }
}


/* =========================================================
   07. 3D CHALLENGE DISPLAY

   Floating game result board within the existing world.
   No weapon or targeting geometry.
========================================================= */

export class ArcadeWorldDisplay {

  constructor(manager) {

    this.manager = manager;

    this.scene = null;

    this.root = null;

    this.cells = [];

    this.geometry = null;

    this.materials = [];

    this.panelMaterial = null;
  }


  initialize() {

    if (this.root) return true;

    const scene =

      this.manager.race?.scene ||

      this.manager.scene ||

      this.manager.world?.scene;

    if (!scene?.add) return false;

    this.scene = scene;

    const root = new THREE.Group();

    root.name = 'BWP_ARCADE_WORLD_DISPLAY';

    root.visible = false;

    const panelGeometry = new THREE.BoxGeometry(

      2.65,

      0.65,

      0.08
    );

    const panelMaterial = new THREE.MeshBasicMaterial({

      color: '#142638',

      transparent: true,

      opacity: 0.92
    });

    const panel = new THREE.Mesh(

      panelGeometry,

      panelMaterial
    );

    root.add(panel);

    this.panelMaterial = panelMaterial;

    this.materials.push(panelMaterial);

    this.geometry = new THREE.BoxGeometry(

      0.40,

      0.40,

      0.08
    );

    for (

      let index = 0;

      index < ARCADE_CONFIG.rounds;

      index++

    ) {

      const material = new THREE.MeshBasicMaterial({

        color: ARCADE_CONFIG.colors.waiting
      });

      const mesh = new THREE.Mesh(

        this.geometry,

        material
      );

      mesh.position.set(

        (index - 2) * 0.49,

        0,

        0.07
      );

      root.add(mesh);

      this.cells.push(mesh);

      this.materials.push(material);
    }

    scene.add(root);

    this.root = root;

    return true;
  }


  show() {

    if (!this.initialize()) return;

    this.root.visible = true;
  }


  hide() {

    if (this.root) {

      this.root.visible = false;
    }
  }


  update(actor, attempts = [], currentRound = -1) {

    if (!this.initialize()) return;

    if (!actor?.position) {

      this.hide();

      return;
    }

    this.root.visible = true;

    this.root.position.set(

      actor.position.x,

      actor.position.y + 2.8,

      actor.position.z
    );

    const camera =

      this.manager.race?.cameraController?.camera ||

      this.manager.cameraController?.camera;

    if (camera?.quaternion) {

      this.root.quaternion.copy(

        camera.quaternion
      );
    }

    this.cells.forEach((cell, index) => {

      const attempt = attempts[index];

      const color = attempt

        ? getJudgmentColor(attempt.judgment)

        : index === currentRound

          ? '#C9D9E8'

          : ARCADE_CONFIG.colors.waiting;

      cell.material.color.set(color);
    });
  }


  dispose() {

    if (!this.root) return;

    const geometries = new Set();

    const materials = new Set();

    this.root.traverse(object => {

      if (object.geometry) {

        geometries.add(object.geometry);
      }

      if (object.material) {

        if (Array.isArray(object.material)) {

          object.material.forEach(

            material => materials.add(material)
          );

        } else {

          materials.add(object.material);
        }
      }
    });

    for (const geometry of geometries) {

      geometry.dispose();
    }

    for (const material of materials) {

      material.dispose();
    }

    this.root.removeFromParent();

    this.root = null;

    this.cells = [];

    this.materials = [];

    this.geometry = null;

    this.panelMaterial = null;
  }
}


/* =========================================================
   08. ADVANCED RHYTHM HUD
========================================================= */

export class ArcadeHUD {

  constructor(manager) {

    this.manager = manager;

    this.root = null;

    this.roundLabel = null;

    this.heartLabel = null;

    this.heartIcon = null;

    this.speedLabel = null;

    this.difficultyLabel = null;

    this.marker = null;

    this.goodZone = null;

    this.perfectZone = null;

    this.timer = null;

    this.feedback = null;

    this.status = null;

    this.inputButton = null;

    this.indicators = [];

    this.lastState = null;
  }


  create() {

    if (

      this.root ||

      typeof document === 'undefined'

    ) return;

    const root = makeElement(

      'section',

      null,

      {

        position: 'absolute',

        left: '50%',

        bottom: 'max(22px, env(safe-area-inset-bottom))',

        transform: 'translateX(-50%)',

        width: 'min(90vw, 490px)',

        boxSizing: 'border-box',

        padding: '16px',

        background:

          'linear-gradient(155deg, rgba(14,27,43,.98), rgba(27,47,69,.96))',

        color: '#FFFFFF',

        border: '1px solid rgba(170,203,235,.6)',

        borderRadius: '16px',

        boxShadow: '0 12px 40px rgba(0,0,0,.35)',

        zIndex: '100',

        fontFamily: 'system-ui, sans-serif',

        touchAction: 'manipulation',

        userSelect: 'none',

        textAlign: 'center'
      }
    );

    root.id = 'bwp-arcade-pro';

    root.hidden = true;

    root.setAttribute(

      'aria-label',

      'BWP 리듬 챌린지'
    );

    const header = makeElement(

      'div',

      null,

      {

        display: 'flex',

        justifyContent: 'space-between',

        alignItems: 'center',

        gap: '10px'
      }
    );

    const title = makeElement(

      'strong',

      'BWP CHALLENGE',

      {

        fontSize: '16px',

        letterSpacing: '1px'
      }
    );

    this.roundLabel = makeElement(

      'span',

      '1 / 5',

      {

        color: '#B9CCDF',

        fontSize: '13px',

        fontWeight: '600'
      }
    );

    header.append(title, this.roundLabel);


    /* Heart rate row */

    const info = makeElement(

      'div',

      null,

      {

        display: 'flex',

        alignItems: 'center',

        justifyContent: 'space-between',

        margin: '15px 0',

        gap: '12px'
      }
    );

    const heartGroup = makeElement(

      'div',

      null,

      {

        display: 'flex',

        alignItems: 'center',

        gap: '7px'
      }
    );

    this.heartIcon = makeElement(

      'span',

      '♥',

      {

        color: '#FF627A',

        fontSize: '28px',

        display: 'inline-block'
      }
    );

    const heartText = makeElement(

      'div',

      null,

      {

        textAlign: 'left'
      }
    );

    this.heartLabel = makeElement(

      'strong',

      '165 BPM',

      {

        display: 'block',

        fontSize: '25px',

        fontVariantNumeric: 'tabular-nums',

        color: '#FF627A'
      }
    );

    const virtualLabel = makeElement(

      'small',

      'VIRTUAL HEART RATE',

      {

        color: '#A8B9CD',

        fontSize: '9px'
      }
    );

    heartText.append(

      this.heartLabel,

      virtualLabel
    );

    heartGroup.append(

      this.heartIcon,

      heartText
    );

    const speedGroup = makeElement(

      'div',

      null,

      {

        textAlign: 'right'
      }
    );

    this.speedLabel = makeElement(

      'strong',

      '1.00×',

      {

        display: 'block',

        fontSize: '24px'
      }
    );

    this.difficultyLabel = makeElement(

      'small',

      'NORMAL',

      {

        color: '#9CB9D4',

        letterSpacing: '0.8px'
      }
    );

    speedGroup.append(

      this.speedLabel,

      this.difficultyLabel
    );

    info.append(heartGroup, speedGroup);


    /* Dynamic rhythm track */

    const track = makeElement(

      'div',

      null,

      {

        position: 'relative',

        width: '100%',

        height: '34px',

        borderRadius: '8px',

        background: '#34475D',

        border: '1px solid #68819D',

        boxSizing: 'border-box',

        overflow: 'hidden'
      }
    );

    this.goodZone = makeElement(

      'div',

      null,

      {

        position: 'absolute',

        top: '0',

        height: '100%',

        background: ARCADE_CONFIG.colors.good
      }
    );

    this.perfectZone = makeElement(

      'div',

      null,

      {

        position: 'absolute',

        top: '0',

        height: '100%',

        background: ARCADE_CONFIG.colors.perfect
      }
    );

    this.marker = makeElement(

      'div',

      null,

      {

        position: 'absolute',

        top: '0',

        height: '100%',

        width: '5px',

        transform: 'translateX(-50%)',

        background: '#FFFFFF',

        boxShadow: '0 0 6px #FFFFFF',

        border: '1px solid rgba(0,0,0,.3)',

        borderRadius: '2px'
      }
    );

    track.append(

      this.goodZone,

      this.perfectZone,

      this.marker
    );

    const legend = makeElement(

      'div',

      '■ GOOD    ■ PERFECT',

      {

        marginTop: '6px',

        fontSize: '10px',

        color: '#CBD9E7'
      }
    );


    /* Round countdown */

    const timeTrack = makeElement(

      'div',

      null,

      {

        height: '4px',

        marginTop: '10px',

        background: '#31445A',

        borderRadius: '4px',

        overflow: 'hidden'
      }
    );

    this.timer = makeElement(

      'div',

      null,

      {

        height: '100%',

        width: '100%',

        background: '#7ABEFF'
      }
    );

    timeTrack.append(this.timer);


    /* Result feedback */

    this.feedback = makeElement(

      'div',

      'READY',

      {

        minHeight: '26px',

        marginTop: '10px',

        fontSize: '22px',

        fontWeight: '800',

        letterSpacing: '1px',

        color: '#FFFFFF'
      }
    );

    this.feedback.setAttribute(

      'aria-live',

      'polite'
    );


    /* Five round indicators */

    const indicators = makeElement(

      'div',

      null,

      {

        display: 'flex',

        alignItems: 'center',

        justifyContent: 'center',

        gap: '10px',

        margin: '12px 0'
      }
    );

    for (

      let index = 0;

      index < ARCADE_CONFIG.rounds;

      index++

    ) {

      const cell = makeElement(

        'div',

        index + 1,

        {

          width: '36px',

          height: '36px',

          borderRadius: '7px',

          background: ARCADE_CONFIG.colors.waiting,

          display: 'grid',

          placeItems: 'center',

          fontWeight: '800',

          color: '#FFFFFF',

          border: '2px solid transparent',

          boxSizing: 'border-box'
        }
      );

      indicators.append(cell);

      this.indicators.push(cell);
    }


    /* Touch and keyboard button */

    this.inputButton = makeElement(

      'button',

      'SPACE / TOUCH',

      {

        width: '100%',

        minHeight: '48px',

        borderRadius: '10px',

        border: '1px solid #719AC0',

        background: '#294968',

        color: '#FFFFFF',

        fontWeight: '800',

        letterSpacing: '1px',

        fontSize: '15px',

        cursor: 'pointer',

        touchAction: 'manipulation'
      }
    );

    this.inputButton.type = 'button';

    this.inputButton.addEventListener(

      'pointerdown',

      event => {

        event.stopPropagation();
      }
    );

    this.inputButton.addEventListener(

      'click',

      event => {

        event.preventDefault();

        event.stopPropagation();

        void this.manager.audio.unlock();

        this.manager.submit('touch');
      }
    );

    this.status = makeElement(

      'div',

      '리듬 바가 성공 구간에 들어오면 입력하세요.',

      {

        marginTop: '9px',

        color: '#B4C8DB',

        fontSize: '11px'
      }
    );

    root.append(

      header,

      info,

      track,

      legend,

      timeTrack,

      this.feedback,

      indicators,

      this.inputButton,

      this.status
    );

    const parent =

      this.manager.api?.dom?.viewport ||

      document.getElementById('viewport') ||

      document.body;

    parent.append(root);

    this.root = root;
  }


  show() {

    this.create();

    if (this.root) {

      this.root.hidden = false;
    }
  }


  hide() {

    if (this.root) {

      this.root.hidden = true;
    }
  }


  render(state) {

    if (!this.root) return;

    this.lastState = state;

    const rhythm = state.rhythm;

    this.roundLabel.textContent =

      `${Math.min(state.round, state.totalRounds)} / ${state.totalRounds}회`;

    this.heartLabel.textContent =

      `${state.heartRate} BPM`;

    this.speedLabel.textContent =

      `${rhythm.speed.toFixed(2)}×`;

    this.difficultyLabel.textContent =

      ARCADE_DIFFICULTIES[state.difficulty].name;

    const beatPhase = (

      state.elapsed *

      state.heartRate / 60

    ) % 1;

    this.heartIcon.style.transform =

      `scale(${1 + Math.max(0, 1 - beatPhase * 5) * 0.18})`;

    this.goodZone.style.left =

      `${(rhythm.center - rhythm.goodWidth / 2) * 100}%`;

    this.goodZone.style.width =

      `${rhythm.goodWidth * 100}%`;

    this.perfectZone.style.left =

      `${(rhythm.center - rhythm.perfectWidth / 2) * 100}%`;

    this.perfectZone.style.width =

      `${rhythm.perfectWidth * 100}%`;

    this.marker.style.left =

      `${rhythm.position * 100}%`;

    this.timer.style.width =

      `${clamp(state.remainingRatio, 0, 1) * 100}%`;

    this.feedback.textContent =

      state.feedback || 'READY';

    this.feedback.style.color =

      ['PERFECT', 'GOOD', 'MISS'].includes(state.feedback)

        ? getJudgmentColor(state.feedback)

        : '#FFFFFF';

    this.indicators.forEach((cell, index) => {

      const attempt = state.attempts[index];

      cell.style.background =

        getJudgmentColor(attempt?.judgment);

      cell.textContent = attempt

        ? attempt.success

          ? '✓'

          : '×'

        : String(index + 1);

      cell.style.borderColor =

        !attempt && index === state.round - 1

          ? '#D9E8F7'

          : 'transparent';

      cell.setAttribute(

        'aria-label',

        `${index + 1}회 ${attempt?.judgment || '대기'}`
      );
    });

    const enabled =

      state.phase === ARCADE_PHASES.ACTIVE;

    this.inputButton.disabled = !enabled;

    this.inputButton.style.opacity =

      enabled ? '1' : '0.6';

    this.status.textContent =

      state.phase === ARCADE_PHASES.INTRO

        ? '챌린지 준비 중'

        : state.phase === ARCADE_PHASES.TRANSITION

          ? '다음 라운드 준비 중'

          : `남은 시간 ${Math.max(0, state.remainingTime).toFixed(1)}초`;
  }


  dispose() {

    this.root?.remove();

    this.root = null;

    this.indicators = [];

    this.lastState = null;
  }
}


/* =========================================================
   09. AI RHYTHM SESSION
========================================================= */

export class AIArcadeSession {

  constructor(manager, competitor, gameState) {

    this.manager = manager;

    this.competitor = competitor;

    this.id = String(competitor.id);

    this.heartRate = new ArcadeHeartRateModel();

    this.heartRate.initialize(gameState);

    this.attempts = [];

    this.elapsed = 0;

    this.nextInputAt = 1.2;

    this.finished = false;

    this.difficulty = manager.difficulty;

    this.ability = this.calculateAbility();
  }


  calculateAbility() {

    const raceAI =

      this.manager.race?.raceAI ||

      this.manager.raceAI;

    const session = safeCall(

      raceAI?.getSessionState?.bind(raceAI),

      this.id
    );

    const athlete = safeCall(

      raceAI?.getAthlete?.bind(raceAI),

      session?.athleteId || this.id
    );

    const consistency = finite(

      athlete?.attributes?.consistency,

      this.competitor.rating ?? 75
    );

    const adaptability = finite(

      athlete?.attributes?.adaptability,

      75
    );

    return clamp(

      (consistency * 0.6 + adaptability * 0.4) / 100,

      0.35,

      0.99
    );
  }


  update(dt) {

    if (this.finished) return null;

    this.elapsed += dt;

    this.heartRate.update(dt);

    if (this.elapsed < this.nextInputAt) {

      return null;
    }

    const difficulty = ARCADE_DIFFICULTIES[

      this.difficulty
    ];

    const random = this.manager.random();

    const gamePressure = clamp(

      (this.heartRate.getBPM() - 100) / 100,

      0,

      1
    );

    const successProbability = clamp(

      0.45 +

      this.ability * 0.46 +

      difficulty.aiModifier -

      gamePressure * 0.12,

      0.15,

      0.98
    );

    const perfectProbability =

      successProbability *

      (0.35 + this.ability * 0.30);

    const judgment =

      random < perfectProbability

        ? 'PERFECT'

        : random < successProbability

          ? 'GOOD'

          : 'MISS';

    const attempt = {

      round: this.attempts.length + 1,

      judgment,

      success: judgment !== 'MISS',

      heartRate: this.heartRate.getBPM(),

      elapsed: round(this.elapsed, 3),

      raceClock: round(

        this.manager.race?.elapsed ?? 0,

        3
      ),

      source: 'ai',

      virtual: true
    };

    this.attempts.push(attempt);

    this.manager.recordReplayEvent(

      this.competitor,

      'round',

      attempt
    );

    this.manager.emit('ai-round', {

      competitorId: this.id,

      ...attempt
    });

    this.nextInputAt =

      this.elapsed +

      0.75 +

      this.manager.random() * 0.8;

    if (

      this.attempts.length >= ARCADE_CONFIG.rounds

    ) {

      this.finished = true;

      return this.manager.buildResult({

        attempts: this.attempts,

        elapsed: this.elapsed,

        difficulty: this.difficulty,

        heartRate: this.heartRate.getSummary(),

        player: false,

        competitorId: this.id
      });
    }

    return null;
  }
}


/* =========================================================
   10. MAIN ARCADE CONTROLLER
========================================================= */

export class BWPArcadeEvent {

  constructor(options = {}) {

    this.api = options.api || null;

    this.race = null;

    this.world = options.world || options.race?.world || null;

    this.scene = options.scene || options.race?.scene || null;

    this.cameraController =

      options.cameraController ||

      options.race?.cameraController ||

      null;

    this.inputController =

      options.inputController ||

      options.race?.inputController ||

      null;

    this.skiing = options.skiing || null;

    this.raceAI = options.raceAI || null;

    this.timing = options.timing || null;

    this.audioEngine = options.audio || null;

    this.settings = {

      ...(this.api?.getSettings?.() || {}),

      ...(options.settings || {})
    };

    this.difficulty = normalizeDifficulty(

      options.difficulty ||

      this.settings.arcadeDifficulty ||

      'normal'
    );

    this.sessionDifficulty = this.difficulty;

    this.penaltySeconds = clamp(

      options.penaltySeconds ??

      ARCADE_CONFIG.basePenaltySeconds,

      0,

      60
    );

    this.heartRate = new ArcadeHeartRateModel();

    this.rhythm = new ArcadeRhythmModel({

      difficulty: this.difficulty
    });

    this.hud = new ArcadeHUD(this);

    this.display = new ArcadeWorldDisplay(this);

    this.audio = new ArcadeAudio(this);

    this.active = false;

    this.competitor = null;

    this.phase = ARCADE_PHASES.IDLE;

    this.elapsed = 0;

    this.phaseElapsed = 0;

    this.roundElapsed = 0;

    this.sampleTimer = 0;

    this.hudTimer = 0;

    this.attempts = [];

    this.samples = [];

    this.feedback = 'READY';

    this.aiSessions = new Map();

    this.history = [];

    this.replayEvents = [];

    this.currentRaceId = null;

    this.gamepadHeld = false;

    this.initialized = false;

    this.disposed = false;

    this.paused = false;

    this.originalRaceMethods = null;

    this.abortController = new AbortController();

    this.applySettings(this.settings);

    if (options.race) {

      this.attachRace(options.race);
    }
  }


  /* =======================================================
     11. INITIALIZATION
  ======================================================= */

  initialize() {

    if (

      this.initialized ||

      this.disposed

    ) return this;

    this.hud.create();

    this.display.initialize();

    this.bindEvents();

    this.initialized = true;

    return this;
  }


  random() {

    return typeof this.race?.random === 'function'

      ? this.race.random()

      : Math.random();
  }


  getClock() {

    return finite(

      this.race?.elapsed,

      this.elapsed
    );
  }


  /* =======================================================
     12. AUTOMATIC RACE.JS INTEGRATION

     Replaces the earlier color-memory module.
     Race.js remains responsible for distance, timing,
     ranking, penalties and final results.
  ======================================================= */

  attachRace(race) {

    if (!race || this.disposed) return false;

    if (this.race === race) return true;

    if (race.isActive?.()) return false;

    this.detachRace();

    this.race = race;

    this.api = race.api || this.api;

    this.world = race.world || this.world;

    this.scene = race.scene || this.scene;

    this.cameraController =

      race.cameraController ||

      this.cameraController;

    this.inputController =

      race.inputController ||

      this.inputController;

    this.skiing = race.skiing || this.skiing;

    this.raceAI = race.raceAI || this.raceAI;

    this.timing = race.timing || this.timing;

    this.audioEngine = race.audio || this.audioEngine;

    const original = {

      rhythm: race.rhythm,

      startRhythm: race.startRhythm,

      updateAIRhythm: race.updateAIRhythm,

      retireCompetitor: race.retireCompetitor,

      replayApply: race.replay?.apply,

      replayStop: race.replay?.stop
    };

    original.rhythm?.reset?.();

    const manager = this;

    const wrapped = {};

    race.rhythm = this;

    wrapped.startRhythm = function (competitor) {

      return manager.startChallenge(competitor);
    };

    race.startRhythm = wrapped.startRhythm;

    wrapped.updateAIRhythm = function (competitor) {

      return manager.updateAIChallenge(competitor);
    };

    race.updateAIRhythm = wrapped.updateAIRhythm;

    if (typeof original.retireCompetitor === 'function') {

      wrapped.retireCompetitor = function (id, ...args) {

        const result = original.retireCompetitor.call(

          race,

          id,

          ...args
        );

        if (result) {

          manager.aiSessions.delete(String(id));
        }

        return result;
      };

      race.retireCompetitor = wrapped.retireCompetitor;
    }


    /* Replay integration */

    if (typeof original.replayApply === 'function') {

      wrapped.replayApply = function (time, dt) {

        const result = original.replayApply.call(

          race.replay,

          time,

          dt
        );

        manager.renderReplay(time);

        return result;
      };

      race.replay.apply = wrapped.replayApply;
    }

    if (typeof original.replayStop === 'function') {

      wrapped.replayStop = function (...args) {

        manager.display.hide();

        return original.replayStop.apply(

          race.replay,

          args
        );
      };

      race.replay.stop = wrapped.replayStop;
    }

    this.originalRaceMethods = {

      original,

      wrapped
    };

    return true;
  }


  detachRace() {

    if (!this.race) return;

    this.reset();

    const race = this.race;

    const methods = this.originalRaceMethods;

    if (methods) {

      const { original, wrapped } = methods;

      if (race.rhythm === this) {

        race.rhythm = original.rhythm;
      }

      for (const name of [

        'startRhythm',

        'updateAIRhythm',

        'retireCompetitor'

      ]) {

        if (

          wrapped[name] &&

          race[name] === wrapped[name]

        ) {

          race[name] = original[name];
        }
      }

      if (race.replay) {

        if (

          wrapped.replayApply &&

          race.replay.apply === wrapped.replayApply

        ) {

          race.replay.apply = original.replayApply;
        }

        if (

          wrapped.replayStop &&

          race.replay.stop === wrapped.replayStop

        ) {

          race.replay.stop = original.replayStop;
        }
      }
    }

    this.originalRaceMethods = null;

    this.race = null;
  }


  /* =======================================================
     13. INPUT EVENT CONNECTION
  ======================================================= */

  bindEvents() {

    if (typeof document === 'undefined') return;

    const signal = this.abortController.signal;

    window.addEventListener(

      'keydown',

      event => {

        if (!this.active) return;

        if (event.code !== 'Space') return;

        const target = event.target;

        if (

          target?.matches?.(

            'input, textarea, select, [contenteditable="true"]'
          )

        ) return;

        event.preventDefault();

        event.stopImmediatePropagation();

        if (!event.repeat && this.canInput()) {

          void this.audio.unlock();

          this.submit('keyboard');
        }
      },

      {
        capture: true,

        signal
      }
    );

    window.addEventListener(

      'keyup',

      event => {

        if (

          this.active &&

          event.code === 'Space'

        ) {

          event.preventDefault();

          event.stopImmediatePropagation();
        }
      },

      {
        capture: true,

        signal
      }
    );

    document.addEventListener(

      'visibilitychange',

      () => {

        if (document.hidden) {

          this.audio.reset();

          this.inputController?.reset?.();
        }

        this.gamepadHeld = this.readGamepadButton();
      },

      { signal }
    );

    document.addEventListener(

      'bwp:settingschange',

      event => this.applySettings(

        event.detail || {}
      ),

      { signal }
    );

    document.addEventListener(

      'bwp:race:assembly',

      event => {

        if (

          this.race &&

          event.detail?.raceId === this.race.id

        ) {

          this.resetRaceEvents();
        }
      },

      { signal }
    );

    document.addEventListener(

      'bwp:race:paused',

      event => {

        if (event.detail?.raceId === this.race?.id) {

          this.setPaused(true);
        }
      },

      { signal }
    );

    document.addEventListener(

      'bwp:race:resumed',

      event => {

        if (event.detail?.raceId === this.race?.id) {

          this.setPaused(false);
        }
      },

      { signal }
    );

    document.addEventListener(

      'bwp:screenchange',

      event => {

        if (

          event.detail?.current &&

          event.detail.current !== 'world'

        ) {

          this.hud.hide();

          this.audio.reset();

        } else if (this.active) {

          this.hud.show();
        }
      },

      { signal }
    );
  }


  canInput() {

    return (

      this.active &&

      !this.paused &&

      !this.disposed &&

      !this.race?.paused &&

      this.phase === ARCADE_PHASES.ACTIVE &&

      (

        !this.race ||

        this.race.phase === 'racing'
      ) &&

      !this.api?.dom?.dialog?.open &&

      (

        typeof document === 'undefined' ||

        !document.hidden
      )
    );
  }


  readGamepadButton() {

    if (

      typeof navigator === 'undefined' ||

      typeof navigator.getGamepads !== 'function'

    ) return false;

    const gamepads = navigator.getGamepads();

    return Array.from(gamepads || [])

      .some(gamepad => {

        if (!gamepad?.connected) return false;

        return Boolean(

          gamepad.buttons?.[0]?.pressed
        );
      });
  }


  updateGamepad() {

    const pressed = this.readGamepadButton();

    if (pressed && !this.gamepadHeld) {

      if (this.canInput()) {

        this.submit('gamepad');
      }
    }

    this.gamepadHeld = pressed;
  }


  /* =======================================================
     14. GAME MOVEMENT DATA CONNECTION
  ======================================================= */

  getMovementState(competitor) {

    const skiing = this.race?.skiing || this.skiing;

    const movement = safeCall(

      skiing?.getLastResult?.bind(skiing),

      competitor.id
    );

    return {

      speed: finite(

        movement?.speed,

        competitor.speed
      ),

      energy: finite(

        movement?.energy,

        competitor.energy ?? 100
      ),

      technique:

        movement?.technique ||

        competitor.technique ||

        'glide',

      sprint: Boolean(

        movement?.command?.sprint
      )
    };
  }


  /* =======================================================
     15. CHALLENGE START
  ======================================================= */

  startChallenge(competitor) {

    if (

      !competitor ||

      this.disposed ||

      this.race?.rhythmEnabled === false ||

      competitor.rhythmCompleted ||

      competitor.rhythmActive ||

      competitor.status !== 'racing'

    ) return false;

    if (

      competitor.player &&

      this.active

    ) return false;

    if (

      this.race?.id &&

      this.currentRaceId !== this.race.id

    ) {

      this.resetRaceEvents();
    }

    const movement = this.getMovementState(

      competitor
    );

    competitor.speed = 0;

    competitor.rhythmActive = true;

    competitor.technique = 'glide';

    if (competitor.player) {

      return this.start(competitor, movement);
    }

    const session = new AIArcadeSession(

      this,

      competitor,

      movement
    );

    this.aiSessions.set(

      String(competitor.id),

      session
    );

    this.recordReplayEvent(

      competitor,

      'start',

      {

        heartRate: session.heartRate.getBPM()
      }
    );

    this.emit('ai-start', {

      competitorId: competitor.id
    });

    return true;
  }


  start(competitor, movement = null) {

    if (

      this.active ||

      this.disposed ||

      !competitor

    ) return false;

    this.competitor = competitor;

    this.active = true;

    this.phase = ARCADE_PHASES.INTRO;

    this.sessionDifficulty = this.difficulty;

    this.elapsed = 0;

    this.phaseElapsed = 0;

    this.roundElapsed = 0;

    this.sampleTimer = 0;

    this.hudTimer = 0;

    this.attempts = [];

    this.samples = [];

    this.feedback = 'READY';

    this.paused = false;

    this.heartRate.initialize(

      movement ||

      this.getMovementState(competitor)
    );

    this.rhythm.setDifficulty(

      this.sessionDifficulty
    );

    this.rhythm.reset(() => this.random());

    this.rhythm.calculateParameters(

      this.heartRate.getBPM()
    );

    competitor.rhythmActive = true;

    competitor.speed = 0;

    competitor.technique = 'glide';

    this.gamepadHeld = this.readGamepadButton();

    this.inputController?.reset?.();

    this.hideLegacyUI();

    this.hud.show();

    this.display.show();

    this.render();

    this.recordReplayEvent(

      competitor,

      'start',

      {

        heartRate: this.heartRate.getBPM(),

        difficulty: this.sessionDifficulty
      }
    );

    this.race?.emit?.('rhythm-start', {

      competitorId: competitor.id,

      player: true,

      challengeType: 'abstract-rhythm',

      rounds: ARCADE_CONFIG.rounds
    });

    this.emit('challenge-start', {

      competitorId: competitor.id,

      heartRate: this.heartRate.getBPM(),

      difficulty: this.sessionDifficulty
    });

    return true;
  }


  hideLegacyUI() {

    if (typeof document === 'undefined') return;

    for (const id of [

      'arcade-panel',

      'bwp-color-challenge'

    ]) {

      const element = document.getElementById(id);

      if (element) {

        element.hidden = true;
      }
    }
  }


  /* =======================================================
     16. ROUND MANAGEMENT
  ======================================================= */

  beginRound() {

    if (!this.active) return;

    this.phase = ARCADE_PHASES.ACTIVE;

    this.phaseElapsed = 0;

    this.roundElapsed = 0;

    this.feedback = 'READY';

    this.rhythm.reset(() => this.random());

    this.rhythm.calculateParameters(

      this.heartRate.getBPM(),

      this.elapsed
    );

    this.render();

    this.emit('round-start', {

      round: this.attempts.length + 1,

      totalRounds: ARCADE_CONFIG.rounds,

      heartRate: this.heartRate.getBPM()
    });
  }


  submit(source = 'input') {

    if (!this.canInput()) return false;

    const judgment = this.rhythm.judge();

    this.completeRound(judgment, source);

    return true;
  }


  timeoutRound() {

    if (

      !this.active ||

      this.phase !== ARCADE_PHASES.ACTIVE

    ) return;

    this.completeRound({

      judgment: 'MISS',

      success: false,

      position: round(this.rhythm.position, 4),

      error: null,

      goodWidth: round(this.rhythm.goodWidth, 4),

      perfectWidth: round(this.rhythm.perfectWidth, 4),

      barSpeed: round(this.rhythm.speed, 3)

    }, 'timeout');
  }


  completeRound(result, source) {

    if (

      !this.active ||

      this.phase !== ARCADE_PHASES.ACTIVE ||

      this.attempts.length >= ARCADE_CONFIG.rounds

    ) return false;

    const attempt = {

      ...result,

      round: this.attempts.length + 1,

      source,

      heartRate: this.heartRate.getBPM(),

      elapsed: round(this.elapsed, 3),

      roundTime: round(this.roundElapsed, 3),

      raceClock: round(this.getClock(), 3),

      virtual: true
    };

    this.attempts.push(attempt);

    this.feedback = attempt.judgment;

    this.phase = ARCADE_PHASES.TRANSITION;

    this.phaseElapsed = 0;

    this.audio.playJudgment(

      attempt.judgment
    );

    this.vibrate(attempt.judgment);

    this.recordReplayEvent(

      this.competitor,

      'round',

      attempt
    );

    this.race?.emit?.('arcade-round', {

      competitorId: this.competitor.id,

      player: true,

      ...attempt
    });

    this.emit('round-completed', attempt);

    this.render();

    return true;
  }


  /* =======================================================
     17. HAPTIC FEEDBACK
  ======================================================= */

  vibrate(judgment) {

    if (

      this.settings.vibration === false ||

      !ARCADE_CONFIG.vibrationEnabled ||

      typeof navigator === 'undefined' ||

      typeof navigator.vibrate !== 'function'

    ) return;

    try {

      const duration =

        judgment === 'PERFECT'

          ? 35

          : judgment === 'GOOD'

            ? 20

            : 50;

      navigator.vibrate(duration);

    } catch {
      // Haptics are optional.
    }
  }


  /* =======================================================
     18. MAIN FIXED-STEP UPDATE
  ======================================================= */

  update(dt) {

    if (

      this.disposed ||

      this.paused ||

      this.race?.paused ||

      (

        typeof document !== 'undefined' &&

        document.hidden
      )

    ) return;

    dt = clamp(

      finite(dt),

      0,

      ARCADE_CONFIG.maxDelta
    );

    if (!this.active) return;

    this.elapsed += dt;

    this.phaseElapsed += dt;

    this.heartRate.update(dt, this.phase);

    this.audio.update(

      dt,

      this.heartRate.getBPM()
    );

    this.sampleTimer += dt;

    if (

      this.sampleTimer >= ARCADE_CONFIG.sampleInterval

    ) {

      this.sampleTimer %= ARCADE_CONFIG.sampleInterval;

      this.recordSample();
    }

    if (this.phase === ARCADE_PHASES.INTRO) {

      if (

        this.phaseElapsed >= ARCADE_CONFIG.openingDuration

      ) {

        this.beginRound();
      }

    } else if (this.phase === ARCADE_PHASES.ACTIVE) {

      this.roundElapsed += dt;

      this.rhythm.update(

        dt,

        this.heartRate.getBPM(),

        this.elapsed
      );

      this.updateGamepad();

      const duration = ARCADE_DIFFICULTIES[

        this.sessionDifficulty
      ].roundDuration;

      if (

        this.phase === ARCADE_PHASES.ACTIVE &&

        this.roundElapsed >= duration

      ) {

        this.timeoutRound();
      }

    } else if (

      this.phase === ARCADE_PHASES.TRANSITION

    ) {

      this.gamepadHeld = this.readGamepadButton();

      if (

        this.phaseElapsed >= ARCADE_CONFIG.roundTransition

      ) {

        if (

          this.attempts.length >= ARCADE_CONFIG.rounds

        ) {

          this.finish();

          return;

        } else {

          this.beginRound();
        }
      }
    }

    this.hudTimer += dt;

    if (

      this.hudTimer >= ARCADE_CONFIG.hudInterval

    ) {

      this.hudTimer %= ARCADE_CONFIG.hudInterval;

      this.render();
    }
  }


  /* =======================================================
     19. AI CHALLENGE UPDATE

     Race.js invokes this method for active AI entrants.
  ======================================================= */

  updateAIChallenge(competitor) {

    if (

      !competitor ||

      this.disposed ||

      this.paused ||

      this.race?.paused ||

      !competitor.rhythmActive

    ) return;

    const session = this.aiSessions.get(

      String(competitor.id)
    );

    if (!session) {

      competitor.rhythmActive = false;

      return;
    }

    const result = session.update(

      ARCADE_CONFIG.fixedStep
    );

    if (!result) return;

    this.aiSessions.delete(

      String(competitor.id)
    );

    this.deliverResult(competitor, result);
  }


  /* =======================================================
     20. VIRTUAL TELEMETRY
  ======================================================= */

  recordSample() {

    this.heartRate.record(this.elapsed);

    const state = this.rhythm.getState();

    boundedPush(

      this.samples,

      {

        time: round(this.elapsed, 3),

        raceClock: round(this.getClock(), 3),

        round: Math.min(

          this.attempts.length + 1,

          ARCADE_CONFIG.rounds
        ),

        heartRate: this.heartRate.getBPM(),

        barSpeed: round(state.speed, 3),

        markerPosition: round(state.position, 4),

        successZoneWidth: round(state.goodWidth, 4),

        phase: this.phase
      },

      ARCADE_CONFIG.maxSamples
    );
  }


  getHeartRateChart() {

    return this.samples.map(row => ({

      time: row.time,

      heartRate: row.heartRate
    }));
  }


  getRhythmSpeedChart() {

    return this.samples.map(row => ({

      time: row.time,

      heartRate: row.heartRate,

      speed: row.barSpeed
    }));
  }


  getRoundChart() {

    return this.attempts.map(row => ({

      round: row.round,

      heartRate: row.heartRate,

      judgment: row.judgment,

      success: row.success ? 1 : 0,

      time: row.roundTime
    }));
  }


  /* =======================================================
     21. RESULT CALCULATION
  ======================================================= */

  buildResult(options = {}) {

    const attempts = copy(options.attempts || []);

    const perfect = attempts.filter(

      row => row.judgment === 'PERFECT'

    ).length;

    const good = attempts.filter(

      row => row.judgment === 'GOOD'

    ).length;

    const miss = attempts.filter(

      row => row.judgment === 'MISS'

    ).length;

    const correct = perfect + good;

    const total = ARCADE_CONFIG.rounds;

    const score = perfect * 100 + good * 70;

    const maxScore = total * 100;

    const times = attempts.map(

      row => row.roundTime

    ).filter(Number.isFinite);

    return {

      challengeType: 'abstract-rhythm',

      competitorId: String(

        options.competitorId || ''
      ),

      player: Boolean(options.player),

      raceId: this.race?.id || null,

      difficulty: options.difficulty || this.difficulty,

      correct,

      total,

      perfect,

      good,

      miss,

      score,

      maxScore,

      accuracy: round(

        correct / total * 100
      ),

      scorePercentage: round(

        score / maxScore * 100
      ),

      elapsed: round(

        finite(options.elapsed),

        3
      ),

      averageInputTime: times.length

        ? round(mean(times), 3)

        : null,

      penalty: miss * this.penaltySeconds,

      heartRate: copy(

        options.heartRate || {}
      ),

      attempts,

      samples: copy(

        options.samples || []
      ),

      virtual: true,

      gameSimulation: true
    };
  }


  /* =======================================================
     22. PLAYER CHALLENGE FINISH
  ======================================================= */

  finish() {

    if (

      !this.active ||

      !this.competitor ||

      this.attempts.length < ARCADE_CONFIG.rounds

    ) return null;

    const competitor = this.competitor;

    this.recordSample();

    const result = this.buildResult({

      competitorId: competitor.id,

      player: true,

      attempts: this.attempts,

      elapsed: this.elapsed,

      difficulty: this.sessionDifficulty,

      heartRate: this.heartRate.getSummary(),

      samples: this.samples
    });

    this.phase = ARCADE_PHASES.FINISHED;

    this.active = false;

    this.competitor = null;

    this.hud.hide();

    this.display.hide();

    this.audio.reset();

    this.inputController?.reset?.();

    this.deliverResult(

      competitor,

      result
    );

    return result;
  }


  /* =======================================================
     23. RACE AND TIMING RESULT CONNECTION

     completeRhythm() is the only penalty delivery path.
     Do not add the same penalty through timing.js again.
  ======================================================= */

  deliverResult(competitor, result) {

    if (

      !competitor ||

      competitor.rhythmCompleted

    ) return false;

    competitor.rhythmActive = false;

    boundedPush(

      this.history,

      copy(result),

      ARCADE_CONFIG.maxHistory
    );

    this.recordReplayEvent(

      competitor,

      'finish',

      {

        correct: result.correct,

        total: result.total,

        perfect: result.perfect,

        good: result.good,

        miss: result.miss,

        elapsed: result.elapsed,

        penalty: result.penalty,

        attempts: result.attempts
      }
    );

    if (typeof this.race?.completeRhythm === 'function') {

      this.race.completeRhythm(

        competitor,

        result
      );

    } else {

      competitor.rhythmCompleted = true;

      competitor.penaltySeconds =

        finite(competitor.penaltySeconds) +

        result.penalty;

      if (!Array.isArray(competitor.rhythmResults)) {

        competitor.rhythmResults = [];
      }

      competitor.rhythmResults.push(copy(result));
    }

    this.race?.emit?.('arcade-completed', {

      competitorId: competitor.id,

      player: Boolean(competitor.player),

      correct: result.correct,

      total: result.total,

      perfect: result.perfect,

      good: result.good,

      miss: result.miss,

      penalty: result.penalty,

      accuracy: result.accuracy,

      elapsed: result.elapsed
    });

    this.emit('challenge-completed', {

      result: copy(result)
    });

    return true;
  }


  /* =======================================================
     24. HUD STATE & RENDERING
  ======================================================= */

  getHUDState() {

    const duration = ARCADE_DIFFICULTIES[

      this.sessionDifficulty
    ].roundDuration;

    const remainingTime = Math.max(

      0,

      duration - this.roundElapsed
    );

    return {

      active: this.active,

      phase: this.phase,

      round: Math.min(

        this.attempts.length +

        (

          this.phase === ARCADE_PHASES.TRANSITION

            ? 0

            : 1
        ),

        ARCADE_CONFIG.rounds
      ),

      totalRounds: ARCADE_CONFIG.rounds,

      heartRate: this.heartRate.getBPM(),

      difficulty: this.sessionDifficulty,

      rhythm: this.rhythm.getState(),

      elapsed: this.elapsed,

      roundElapsed: this.roundElapsed,

      remainingTime,

      remainingRatio: remainingTime / duration,

      feedback: this.feedback,

      attempts: this.attempts
    };
  }


  render() {

    if (!this.active) return;

    this.hud.render(

      this.getHUDState()
    );

    this.display.update(

      this.competitor?.actor,

      this.attempts,

      this.attempts.length
    );
  }


  /* =======================================================
     25. REPLAY EVENT RECORDING
========================================================= */

  recordReplayEvent(competitor, type, data = {}) {

    if (!competitor) return;

    boundedPush(

      this.replayEvents,

      {

        raceId: this.race?.id || this.currentRaceId,

        competitorId: String(competitor.id),

        player: Boolean(competitor.player),

        time: round(this.getClock(), 3),

        type,

        data: copy(data)
      },

      ARCADE_CONFIG.maxReplayEvents
    );
  }


  getReplayEvents(competitorId = null) {

    return this.replayEvents

      .filter(row =>

        !competitorId ||

        row.competitorId === String(competitorId)
      )

      .map(copy);
  }


  getReplayState(time, competitorId) {

    const events = this.replayEvents.filter(

      event =>

        event.competitorId === String(competitorId) &&

        event.time <= time
    );

    let active = false;

    let attempts = [];

    for (const event of events) {

      if (event.type === 'start') {

        active = true;

        attempts = [];

      } else if (

        active &&

        event.type === 'round'

      ) {

        attempts.push(event.data);

      } else if (

        event.type === 'finish' ||

        event.type === 'cancel'

      ) {

        active = false;
      }
    }

    return {

      active,

      attempts
    };
  }


  renderReplay(time) {

    if (!this.race) return;

    const competitor = this.race.playerCompetitor;

    if (!competitor) {

      this.display.hide();

      return;
    }

    const state = this.getReplayState(

      time,

      competitor.id
    );

    if (state.active) {

      this.display.update(

        competitor.actor,

        state.attempts,

        state.attempts.length
      );

    } else {

      this.display.hide();
    }
  }


  /* =======================================================
     26. STATISTICS & REPORTING
========================================================= */

  getLastResult(competitorId = null) {

    const rows = this.history.filter(

      row =>

        competitorId

          ? row.competitorId === String(competitorId)

          : row.player
    );

    const result = rows.at(-1);

    return result ? copy(result) : null;
  }


  getHistory(filters = {}) {

    return this.history

      .filter(row => {

        if (

          filters.competitorId &&

          row.competitorId !== String(filters.competitorId)

        ) return false;

        if (

          filters.raceId &&

          row.raceId !== filters.raceId

        ) return false;

        if (

          filters.playerOnly &&

          !row.player

        ) return false;

        return true;
      })

      .map(copy);
  }


  getStatistics(filters = {}) {

    const rows = this.getHistory(filters);

    const total = rows.reduce(

      (sum, row) => sum + row.total,

      0
    );

    const correct = rows.reduce(

      (sum, row) => sum + row.correct,

      0
    );

    const perfect = rows.reduce(

      (sum, row) => sum + row.perfect,

      0
    );

    const good = rows.reduce(

      (sum, row) => sum + row.good,

      0
    );

    const miss = rows.reduce(

      (sum, row) => sum + row.miss,

      0
    );

    const penalty = rows.reduce(

      (sum, row) => sum + row.penalty,

      0
    );

    const averages = rows.map(

      row => row.heartRate?.average

    ).filter(Number.isFinite);

    return {

      sessions: rows.length,

      total,

      correct,

      perfect,

      good,

      miss,

      accuracy: total > 0

        ? round(correct / total * 100)

        : null,

      perfectRate: total > 0

        ? round(perfect / total * 100)

        : null,

      totalPenalty: round(penalty),

      averageTime: rows.length

        ? round(mean(rows.map(row => row.elapsed)))

        : null,

      averageVirtualHeartRate: averages.length

        ? round(mean(averages))

        : null,

      bestScore: rows.length

        ? Math.max(...rows.map(row => row.score))

        : null,

      virtual: true
    };
  }


  getAthleteComparison(firstId, secondId) {

    return {

      athleteA: {

        id: firstId,

        statistics: this.getStatistics({

          competitorId: firstId
        }),

        lastResult: this.getLastResult(firstId)
      },

      athleteB: {

        id: secondId,

        statistics: this.getStatistics({

          competitorId: secondId
        }),

        lastResult: this.getLastResult(secondId)
      }
    };
  }


  getDifficultyStatistics() {

    return Object.keys(ARCADE_DIFFICULTIES)

      .map(difficulty => {

        const rows = this.history.filter(

          row =>

            row.player &&

            row.difficulty === difficulty
        );

        return {

          difficulty,

          label: ARCADE_DIFFICULTIES[difficulty].label,

          sessions: rows.length,

          averageAccuracy: rows.length

            ? round(

                mean(rows.map(row => row.accuracy))
              )

            : null,

          averageScore: rows.length

            ? round(

                mean(rows.map(row => row.score))
              )

            : null
        };
      });
  }


  /* =======================================================
     27. SAVE & RESTORE
========================================================= */

  getState() {

    return {

      format: 'BWP_ARCADE_EVENT',

      version: 1,

      difficulty: this.difficulty,

      penaltySeconds: this.penaltySeconds,

      history: copy(this.history),

      replayEvents: copy(this.replayEvents),

      currentRaceId: this.currentRaceId
    };
  }


  restoreState(state = {}) {

    if (

      state.format !== 'BWP_ARCADE_EVENT' ||

      state.version !== 1 ||

      this.active ||

      this.race?.isActive?.()

    ) return false;

    this.difficulty = normalizeDifficulty(

      state.difficulty
    );

    this.penaltySeconds = clamp(

      finite(

        state.penaltySeconds,

        ARCADE_CONFIG.basePenaltySeconds
      ),

      0,

      60
    );

    this.history = Array.isArray(state.history)

      ? copy(

          state.history

            .filter(row =>

              row &&

              row.challengeType === 'abstract-rhythm' &&

              Number.isFinite(row.correct) &&

              Number.isFinite(row.total) &&

              Number.isFinite(row.score)
            )

            .slice(-ARCADE_CONFIG.maxHistory)
        )

      : [];

    this.replayEvents = Array.isArray(state.replayEvents)

      ? copy(

          state.replayEvents

            .filter(row =>

              row &&

              row.competitorId &&

              Number.isFinite(row.time)
            )

            .slice(-ARCADE_CONFIG.maxReplayEvents)
        )

      : [];

    this.currentRaceId = state.currentRaceId || null;

    this.rhythm.setDifficulty(this.difficulty);

    return true;
  }


  /* =======================================================
     28. SETTINGS & GAME DIFFICULTY
========================================================= */

  setDifficulty(difficulty) {

    this.difficulty = normalizeDifficulty(

      difficulty
    );

    /*
       Apply changes from the next challenge.
       Existing challenge parameters remain consistent.
    */

    if (!this.active) {

      this.rhythm.setDifficulty(

        this.difficulty
      );
    }

    return this.difficulty;
  }


  setPenaltySeconds(seconds) {

    if (this.active || this.aiSessions.size > 0) {

      return false;
    }

    this.penaltySeconds = clamp(

      seconds,

      0,

      60
    );

    return true;
  }


  setPaused(paused) {

    this.paused = Boolean(paused);

    if (this.paused) {

      this.audio.reset();
    }

    this.gamepadHeld = this.readGamepadButton();

    this.inputController?.reset?.();
  }


  applySettings(settings = {}) {

    this.settings = {

      ...this.settings,

      ...settings
    };

    if (settings.arcadeDifficulty !== undefined) {

      this.setDifficulty(

        settings.arcadeDifficulty
      );
    }

    const masterVolume = clamp(

      finite(this.settings.masterVolume, 100),

      0,

      100
    ) / 100;

    const heartbeatVolume = clamp(

      finite(this.settings.heartbeatVolume, 60),

      0,

      100
    ) / 100;

    this.audio.enabled =

      this.settings.arcadeAudio !== false &&

      masterVolume > 0;

    this.audio.setVolume(

      masterVolume * heartbeatVolume
    );
  }


  /* =======================================================
     29. ACTION ROUTER
========================================================= */

  handleAction(action, context = {}) {

    switch (action) {

      case 'arcade-input':

      case 'rhythm-input':

        void this.audio.unlock();

        return this.submit('action');

      case 'arcade-difficulty':

        this.setDifficulty(

          context.dataset?.difficulty
        );

        return true;

      case 'arcade-statistics':

        this.emit('show-statistics', {

          statistics: this.getStatistics({

            playerOnly: true
          })
        });

        return true;

      case 'arcade-report':

        this.emit('show-report', {

          result: this.getLastResult()
        });

        return true;

      default:

        return false;
    }
  }


  /* =======================================================
     30. EVENT DISPATCHER
========================================================= */

  emit(type, detail = {}) {

    if (typeof document === 'undefined') return;

    document.dispatchEvent(

      new CustomEvent(

        `bwp:arcade:${type}`,

        {

          detail: {

            raceId: this.race?.id || this.currentRaceId,

            elapsed: this.elapsed,

            ...detail
          }
        }
      )
    );
  }


  /* =======================================================
     31. RESET
========================================================= */

  reset() {

    if (this.competitor) {

      if (this.active) {

        this.recordReplayEvent(

          this.competitor,

          'cancel'
        );
      }

      this.competitor.rhythmActive = false;
    }

    for (const session of this.aiSessions.values()) {

      session.competitor.rhythmActive = false;
    }

    this.aiSessions.clear();

    this.active = false;

    this.competitor = null;

    this.phase = ARCADE_PHASES.IDLE;

    this.phaseElapsed = 0;

    this.roundElapsed = 0;

    this.paused = false;

    this.hud.hide();

    this.display.hide();

    this.audio.reset();

    this.inputController?.reset?.();
  }


  resetRaceEvents() {

    this.reset();

    this.currentRaceId = this.race?.id || null;

    this.replayEvents = [];

    this.samples = [];

    this.attempts = [];

    this.elapsed = 0;

    this.feedback = 'READY';
  }


  /* =======================================================
     32. DIAGNOSTICS
========================================================= */

  getDiagnostics() {

    return {

      version: ARCADE_CONFIG.version,

      initialized: this.initialized,

      disposed: this.disposed,

      active: this.active,

      phase: this.phase,

      difficulty: this.difficulty,

      sessionDifficulty: this.sessionDifficulty,

      rounds: ARCADE_CONFIG.rounds,

      completedRounds: this.attempts.length,

      currentVirtualHeartRate:

        this.heartRate.getBPM(),

      rhythmSpeed:

        round(this.rhythm.speed),

      successZoneWidth:

        round(this.rhythm.goodWidth * 100),

      activeAISessions: this.aiSessions.size,

      savedSessions: this.history.length,

      replayEvents: this.replayEvents.length,

      samples: this.samples.length,

      penaltyPerMiss: this.penaltySeconds,

      worldDisplayReady: Boolean(this.display.root),

      hudReady: Boolean(this.hud.root),

      audioReady:

        this.audio.context?.state === 'running',

      integrations: {

        race: Boolean(this.race),

        skiing: Boolean(this.race?.skiing || this.skiing),

        raceAI: Boolean(this.race?.raceAI || this.raceAI),

        timing: Boolean(this.race?.timing || this.timing),

        camera: Boolean(this.cameraController),

        input: Boolean(this.inputController),

        audio: Boolean(this.audioEngine)
      }
    };
  }


  /* =======================================================
     33. RESOURCE CLEANUP
========================================================= */

  dispose() {

    if (this.disposed) return;

    this.reset();

    this.abortController.abort();

    this.detachRace();

    this.hud.dispose();

    this.display.dispose();

    this.audio.dispose();

    this.aiSessions.clear();

    this.world = null;

    this.scene = null;

    this.cameraController = null;

    this.inputController = null;

    this.skiing = null;

    this.raceAI = null;

    this.timing = null;

    this.audioEngine = null;

    this.initialized = false;

    this.disposed = true;
  }
}


/* =========================================================
   34. PUBLIC FACTORIES
========================================================= */

export function createArcadeEvent(options = {}) {

  const manager = new BWPArcadeEvent(options);

  try {

    return manager.initialize();

  } catch (error) {

    manager.dispose();

    throw error;
  }
}


export function createArcadeEngine(options = {}) {

  return createArcadeEvent(options);
}


export function createRhythmChallenge(options = {}) {

  return createArcadeEvent(options);
}


/* =========================================================
   35. PUBLIC CONFIGURATION
========================================================= */

export function getArcadeDifficulties() {

  return Object.entries(

    ARCADE_DIFFICULTIES

  ).map(([id, profile]) => ({

    id,

    ...profile
  }));
}


export function getArcadeConfig() {

  return copy(ARCADE_CONFIG);
}


export function getArcadeJudgments() {

  return {

    ...ARCADE_JUDGMENTS
  };
}


/* =========================================================
   36. DEFAULT EXPORT
========================================================= */

export default createArcadeEvent;


/* =========================================================
   BIATHLON WORLD PRO

   CONTROL YOUR RHYTHM.
   COMPLETE YOUR CHALLENGE.
   CREATE YOUR LEGACY.

   END OF FILE 20 / 37
========================================================= */
