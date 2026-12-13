
/* =========================================================
   BIATHLON WORLD PRO
   FILE 10 / 37 - core/audio.js

   ADVANCED AUDIO ENGINE

   STADIUM ATMOSPHERE
   PROCEDURAL SOUND EFFECTS
   CROWD & COWBELLS
   SKI & POLE AUDIO
   COACH VOICE
   LIVE COMMENTARY
   SPATIAL AUDIO
   CEREMONY SOUND SYSTEM

   VERSION: 0.1.0
   EDITION: TEAM BETA
========================================================= */

'use strict';

/* =========================================================
   01. AUDIO CONFIGURATION
========================================================= */

export const AUDIO_CONFIG = Object.freeze({

  version: '0.1.0',

  maxVoices: 48,

  maxSpeechQueue: 4,

  coachInterval: 22,

  commentaryInterval: 28,

  noiseBufferDuration: 4,

  masterHeadroom: 0.65,

  spatialRefDistance: 4,

  spatialMaxDistance: 150,

  defaultLanguage: 'ko-KR'

});


/* =========================================================
   02. AUDIO CHANNELS

   Compatible with core/main.js settings.
========================================================= */

export const AUDIO_CHANNELS = Object.freeze({

  music: 'musicVolume',

  crowd: 'crowdVolume',

  horn: 'hornVolume',

  ski: 'skiVolume',

  heartbeat: 'heartbeatVolume',

  coach: 'coachVolume',

  commentary: 'commentaryVolume',

  dialogue: 'dialogueVolume'

});


const DEFAULT_SETTINGS = Object.freeze({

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

  subtitles: true

});


/* =========================================================
   03. UTILITIES
========================================================= */

const clamp = (value, min, max) => {

  const number = Number(value);

  return Number.isFinite(number)

    ? Math.max(min, Math.min(max, number))

    : min;

};


const random = (min, max) => {

  return min + Math.random() * (max - min);

};


const midiToFrequency = note => {

  return 440 * Math.pow(2, (note - 69) / 12);

};


function formatRaceTime(seconds) {

  const total = Math.max(

    0,

    Math.floor(Number(seconds) || 0)

  );

  return `${Math.floor(total / 60)}분 ${total % 60}초`;

}


function isPosition(value) {

  return Boolean(

    value &&

    Number.isFinite(value.x) &&

    Number.isFinite(value.y) &&

    Number.isFinite(value.z)

  );

}


function normalizeVector(vector, fallback) {

  if (!isPosition(vector)) {

    return fallback;

  }

  const length = Math.hypot(

    vector.x,

    vector.y,

    vector.z

  );

  if (length < 0.0001) {

    return fallback;

  }

  return {

    x: vector.x / length,

    y: vector.y / length,

    z: vector.z / length

  };

}


/* =========================================================
   04. MAIN AUDIO ENGINE
========================================================= */

export class BWPAudioEngine {

  constructor(api = null) {

    this.api = api;

    this.settings = {

      ...DEFAULT_SETTINGS,

      ...(api?.getSettings?.() || {})

    };

    this.context = null;

    this.master = null;

    this.compressor = null;

    this.channels = new Map();

    this.activeSounds = new Set();

    this.ambientLoops = new Map();

    this.noiseBuffer = null;

    this.initialized = false;

    this.disposed = false;

    this.unlocking = null;

    this.paused = false;

    this.hidden = document.hidden;

    this.inRace = false;

    this.previousPhase = 'idle';

    this.previousCountdown = null;

    this.previousLap = null;

    this.previousRank = null;

    this.previousElapsed = 0;

    this.lastCoachTime = -Infinity;

    this.lastCommentaryTime = -Infinity;

    this.nextPoleTime = 0;

    this.nextHeartbeatTime = 0;

    this.nextBellTime = 0;

    this.nextHornTime = 0;

    this.speechQueue = [];

    this.currentSpeech = null;

    this.speechTimer = null;

    this.speechGeneration = 0;

    this.subtitleTimer = null;

    this.subtitleElement = null;

    this.abortController = new AbortController();

  }


  /* =======================================================
     05. INITIALIZATION
  ======================================================= */

  async initialize() {

    if (this.initialized) {

      return this;

    }

    if (this.disposed) {

      throw new Error('Audio engine is disposed.');

    }

    this.bindEvents();

    this.initialized = true;

    console.info(

      '[BWP AUDIO] Audio engine initialized.'

    );

    return this;

  }


  /* =======================================================
     06. AUDIO CONTEXT CREATION
  ======================================================= */

  createContext() {

    if (this.context) {

      return true;

    }

    const AudioContextClass =

      window.AudioContext ||

      window.webkitAudioContext;

    if (!AudioContextClass) {

      console.warn(

        '[BWP AUDIO] Web Audio API is unavailable.'

      );

      return false;

    }

    this.context = new AudioContextClass({

      latencyHint: 'interactive'

    });

    const ctx = this.context;

    /* Master volume */

    this.master = ctx.createGain();

    this.master.gain.value = 0;

    /* Output compression */

    this.compressor = ctx.createDynamicsCompressor();

    this.compressor.threshold.value = -18;

    this.compressor.knee.value = 18;

    this.compressor.ratio.value = 5;

    this.compressor.attack.value = 0.003;

    this.compressor.release.value = 0.2;

    this.master.connect(this.compressor);

    this.compressor.connect(ctx.destination);

    /* Individual audio buses */

    for (const channel of Object.keys(AUDIO_CHANNELS)) {

      const gain = ctx.createGain();

      gain.gain.value = 0;

      gain.connect(this.master);

      this.channels.set(channel, gain);

    }

    this.noiseBuffer = this.createNoiseBuffer();

    this.applySettings(this.settings);

    return true;

  }


  /* =======================================================
     07. BROWSER AUDIO UNLOCK

     Must be triggered by user interaction.
  ======================================================= */

  async unlock() {

    if (this.disposed) {

      return false;

    }

    if (this.unlocking) {

      return this.unlocking;

    }

    this.unlocking = (async () => {

      try {

        if (!this.createContext()) {

          return false;

        }

        if (this.context.state !== 'running') {

          await this.context.resume();

        }

        if (this.disposed) {

          return false;

        }

        const ready =

          this.context?.state === 'running';

        if (ready) {

          this.applySettings(this.settings);

          if (

            this.inRace &&

            !this.paused &&

            !this.hidden

          ) {

            this.startAmbience();

          }

        }

        return ready;

      } catch (error) {

        console.warn(

          '[BWP AUDIO] Audio unlock failed.',

          error

        );

        return false;

      }

    })();

    try {

      return await this.unlocking;

    } finally {

      this.unlocking = null;

    }

  }


  isReady() {

    return Boolean(

      !this.disposed &&

      this.context &&

      this.context.state === 'running' &&

      !this.hidden &&

      !this.paused

    );

  }


  /* =======================================================
     08. PROCEDURAL NOISE GENERATOR
  ======================================================= */

  createNoiseBuffer() {

    const ctx = this.context;

    const length = Math.floor(

      ctx.sampleRate *

      AUDIO_CONFIG.noiseBufferDuration

    );

    const buffer = ctx.createBuffer(

      1,

      length,

      ctx.sampleRate

    );

    const output = buffer.getChannelData(0);

    let previous = 0;

    for (let i = 0; i < length; i++) {

      const white = Math.random() * 2 - 1;

      previous = previous * 0.82 + white * 0.18;

      output[i] = previous * 0.8 + white * 0.2;

    }

    return buffer;

  }


  /* =======================================================
     09. VOLUME MANAGEMENT
  ======================================================= */

  smoothParameter(parameter, value, time = 0.06) {

    if (!parameter || !this.context) {

      return;

    }

    const current = this.context.currentTime;

    parameter.cancelScheduledValues(current);

    parameter.setTargetAtTime(

      value,

      current,

      Math.max(0.005, time)

    );

  }


  applySettings(settings = {}) {

    this.settings = {

      ...this.settings,

      ...settings

    };

    this.settings.masterVolume = clamp(

      this.settings.masterVolume,

      0,

      100

    );

    for (const key of Object.values(AUDIO_CHANNELS)) {

      this.settings[key] = clamp(

        this.settings[key],

        0,

        100

      );

    }

    if (this.master) {

      const volume =

        this.hidden || this.paused

          ? 0

          : this.settings.masterVolume /

            100 *

            AUDIO_CONFIG.masterHeadroom;

      this.smoothParameter(

        this.master.gain,

        volume

      );

    }

    for (const [channel, key] of Object.entries(

      AUDIO_CHANNELS

    )) {

      const node = this.channels.get(channel);

      if (node) {

        this.smoothParameter(

          node.gain,

          this.settings[key] / 100

        );

      }

    }

    if (

      this.currentSpeech &&

      (

        this.settings.masterVolume === 0 ||

        this.settings[

          AUDIO_CHANNELS[this.currentSpeech.channel]

        ] === 0

      )

    ) {

      this.stopSpeech();

    }

    if (!this.settings.subtitles) {

      this.clearSubtitle();

    }

  }


  setVolume(channel, value) {

    const key = channel === 'master'

      ? 'masterVolume'

      : AUDIO_CHANNELS[channel];

    if (!key) {

      return false;

    }

    this.applySettings({

      [key]: clamp(value, 0, 100)

    });

    return true;

  }


  getVolume(channel) {

    const key = channel === 'master'

      ? 'masterVolume'

      : AUDIO_CHANNELS[channel];

    return key

      ? this.settings[key]

      : null;

  }


  /* =======================================================
     10. 3D SPATIAL AUDIO LISTENER
  ======================================================= */

  setListener(position, forward, up) {

    if (

      !this.context ||

      !isPosition(position)

    ) {

      return;

    }

    const listener = this.context.listener;

    const direction = normalizeVector(

      forward,

      { x: 0, y: 0, z: -1 }

    );

    const vertical = normalizeVector(

      up,

      { x: 0, y: 1, z: 0 }

    );

    if (listener.positionX) {

      this.smoothParameter(listener.positionX, position.x);

      this.smoothParameter(listener.positionY, position.y);

      this.smoothParameter(listener.positionZ, position.z);

    } else {

      listener.setPosition?.(

        position.x,

        position.y,

        position.z

      );

    }

    if (listener.forwardX) {

      this.smoothParameter(listener.forwardX, direction.x);

      this.smoothParameter(listener.forwardY, direction.y);

      this.smoothParameter(listener.forwardZ, direction.z);

      this.smoothParameter(listener.upX, vertical.x);

      this.smoothParameter(listener.upY, vertical.y);

      this.smoothParameter(listener.upZ, vertical.z);

    } else {

      listener.setOrientation?.(

        direction.x,

        direction.y,

        direction.z,

        vertical.x,

        vertical.y,

        vertical.z

      );

    }

  }


  /* =======================================================
     11. SPATIAL SOUND ROUTING
  ======================================================= */

  createSoundRoute(channel, position = null) {

    const ctx = this.context;

    const destination =

      this.channels.get(channel) ||

      this.master;

    if (

      !this.settings.spatialAudio ||

      !isPosition(position)

    ) {

      return {

        destination,

        nodes: []

      };

    }

    const panner = ctx.createPanner();

    panner.panningModel = 'HRTF';

    panner.distanceModel = 'inverse';

    panner.refDistance =

      AUDIO_CONFIG.spatialRefDistance;

    panner.maxDistance =

      AUDIO_CONFIG.spatialMaxDistance;

    panner.rolloffFactor = 1;

    panner.coneInnerAngle = 360;

    panner.coneOuterAngle = 360;

    if (panner.positionX) {

      panner.positionX.value = position.x;

      panner.positionY.value = position.y;

      panner.positionZ.value = position.z;

    } else {

      panner.setPosition?.(

        position.x,

        position.y,

        position.z

      );

    }

    panner.connect(destination);

    return {

      destination: panner,

      nodes: [panner]

    };

  }


  /* =======================================================
     12. AUDIO RESOURCE MANAGEMENT
  ======================================================= */

  reserveVoice() {

    return (

      this.activeSounds.size <

      AUDIO_CONFIG.maxVoices

    );

  }


  trackSound(source, nodes = []) {

    const record = {

      source,

      nodes,

      stopped: false

    };

    this.activeSounds.add(record);

    source.onended = () => {

      this.releaseSound(record);

    };

    return record;

  }


  releaseSound(record) {

    if (!record || record.stopped) {

      return;

    }

    record.stopped = true;

    this.activeSounds.delete(record);

    try {

      record.source.disconnect();

    } catch {}

    for (const node of record.nodes) {

      try {

        node.disconnect();

      } catch {}

    }

  }


  stopSound(record) {

    if (!record || record.stopped) {

      return;

    }

    try {

      record.source.stop();

    } catch {}

    this.releaseSound(record);

  }


  stopAllEffects() {

    for (const record of [...this.activeSounds]) {

      this.stopSound(record);

    }

  }


  /* =======================================================
     13. OSCILLATOR SOUND GENERATOR
  ======================================================= */

  playTone({

    frequency = 440,

    endFrequency = null,

    duration = 0.2,

    volume = 0.1,

    type = 'sine',

    channel = 'horn',

    delay = 0,

    position = null

  } = {}) {

    if (!this.isReady() || !this.reserveVoice()) {

      return null;

    }

    const ctx = this.context;

    const start = ctx.currentTime + clamp(delay, 0, 10);

    duration = clamp(duration, 0.015, 8);

    volume = clamp(volume, 0.0001, 0.5);

    frequency = clamp(frequency, 20, 12000);

    const end = start + duration;

    const oscillator = ctx.createOscillator();

    const envelope = ctx.createGain();

    const route = this.createSoundRoute(

      channel,

      position

    );

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(

      frequency,

      start

    );

    if (endFrequency !== null) {

      oscillator.frequency.exponentialRampToValueAtTime(

        clamp(endFrequency, 20, 12000),

        end

      );

    }

    envelope.gain.setValueAtTime(0.0001, start);

    envelope.gain.linearRampToValueAtTime(

      volume,

      start + Math.min(0.015, duration * 0.25)

    );

    envelope.gain.exponentialRampToValueAtTime(

      0.0001,

      end

    );

    oscillator.connect(envelope);

    envelope.connect(route.destination);

    const record = this.trackSound(

      oscillator,

      [envelope, ...route.nodes]

    );

    oscillator.start(start);

    oscillator.stop(end + 0.02);

    return record;

  }


  /* =======================================================
     14. NOISE SOUND GENERATOR
  ======================================================= */

  playNoise({

    duration = 0.25,

    volume = 0.1,

    frequency = 900,

    filterType = 'bandpass',

    q = 0.7,

    channel = 'ski',

    position = null,

    delay = 0

  } = {}) {

    if (!this.isReady() || !this.reserveVoice()) {

      return null;

    }

    const ctx = this.context;

    const start = ctx.currentTime + clamp(delay, 0, 10);

    duration = clamp(duration, 0.025, 8);

    volume = clamp(volume, 0.0001, 0.5);

    const end = start + duration;

    const source = ctx.createBufferSource();

    const filter = ctx.createBiquadFilter();

    const envelope = ctx.createGain();

    const route = this.createSoundRoute(

      channel,

      position

    );

    source.buffer = this.noiseBuffer;

    source.loop = true;

    filter.type = filterType;

    filter.frequency.value = clamp(

      frequency,

      40,

      12000

    );

    filter.Q.value = clamp(q, 0.1, 10);

    envelope.gain.setValueAtTime(0.0001, start);

    envelope.gain.linearRampToValueAtTime(

      volume,

      start + Math.min(0.05, duration * 0.25)

    );

    envelope.gain.exponentialRampToValueAtTime(

      0.0001,

      end

    );

    source.connect(filter);

    filter.connect(envelope);

    envelope.connect(route.destination);

    const record = this.trackSound(

      source,

      [filter, envelope, ...route.nodes]

    );

    source.start(

      start,

      random(0, Math.max(0, this.noiseBuffer.duration - 0.1))

    );

    source.stop(end + 0.02);

    return record;

  }


  /* =======================================================
     15. CONTINUOUS AMBIENT SOUND
  ======================================================= */

  createAmbientLoop({

    id,

    channel,

    frequency,

    filterType = 'lowpass',

    position = null,

    volume = 0

  }) {

    if (!this.isReady()) {

      return null;

    }

    if (this.ambientLoops.has(id)) {

      return this.ambientLoops.get(id);

    }

    const ctx = this.context;

    const source = ctx.createBufferSource();

    const filter = ctx.createBiquadFilter();

    const gain = ctx.createGain();

    const route = this.createSoundRoute(

      channel,

      position

    );

    source.buffer = this.noiseBuffer;

    source.loop = true;

    filter.type = filterType;

    filter.frequency.value = frequency;

    filter.Q.value = 0.7;

    gain.gain.value = clamp(volume, 0, 0.5);

    source.connect(filter);

    filter.connect(gain);

    gain.connect(route.destination);

    source.start(

      0,

      random(0, this.noiseBuffer.duration - 0.1)

    );

    const loop = {

      id,

      source,

      filter,

      gain,

      route

    };

    this.ambientLoops.set(id, loop);

    return loop;

  }


  startAmbience() {

    if (!this.isReady()) {

      return;

    }

    /* Stadium crowd bed */

    this.createAmbientLoop({

      id: 'stadium-crowd',

      channel: 'crowd',

      frequency: 650,

      filterType: 'bandpass',

      volume: 0.025

    });

    /* Continuous ski glide */

    this.createAmbientLoop({

      id: 'ski-glide',

      channel: 'ski',

      frequency: 1400,

      filterType: 'bandpass',

      volume: 0

    });

    /* Winter wind */

    this.createAmbientLoop({

      id: 'winter-wind',

      channel: 'ski',

      frequency: 320,

      filterType: 'lowpass',

      volume: 0.006

    });

  }


  setAmbient(id, volume, frequency = null) {

    const loop = this.ambientLoops.get(id);

    if (!loop) {

      return;

    }

    this.smoothParameter(

      loop.gain.gain,

      clamp(volume, 0, 0.5),

      0.12

    );

    if (frequency !== null) {

      this.smoothParameter(

        loop.filter.frequency,

        clamp(frequency, 40, 12000),

        0.12

      );

    }

  }


  stopAmbient(id) {

    const loop = this.ambientLoops.get(id);

    if (!loop) {

      return;

    }

    this.ambientLoops.delete(id);

    try {

      loop.source.stop();

    } catch {}

    const nodes = [

      loop.source,

      loop.filter,

      loop.gain,

      ...loop.route.nodes

    ];

    for (const node of nodes) {

      try {

        node.disconnect();

      } catch {}

    }

  }


  stopAmbience() {

    for (const id of [...this.ambientLoops.keys()]) {

      this.stopAmbient(id);

    }

  }


  /* =======================================================
     16. CROWD CHEERING
  ======================================================= */

  playCrowdCheer(intensity = 0.7, position = null) {

    intensity = clamp(intensity, 0, 1);

    this.playNoise({

      channel: 'crowd',

      duration: 1.8 + intensity * 1.7,

      frequency: 700,

      q: 0.8,

      volume: 0.08 + intensity * 0.15,

      position

    });

    this.playNoise({

      channel: 'crowd',

      duration: 1.3,

      frequency: 1800,

      volume: 0.07 * intensity,

      delay: 0.12,

      position

    });

    /* Applause accents */

    for (let i = 0; i < 8; i++) {

      this.playNoise({

        channel: 'crowd',

        duration: random(0.04, 0.1),

        frequency: random(900, 2200),

        volume: 0.025 * intensity,

        delay: i * 0.12 + random(0, 0.08),

        position

      });

    }

  }


  /* =======================================================
     17. CROWD DISAPPOINTMENT
  ======================================================= */

  playCrowdReaction(position = null) {

    this.playNoise({

      channel: 'crowd',

      duration: 1.1,

      frequency: 460,

      q: 0.65,

      volume: 0.12,

      position

    });

    this.playTone({

      channel: 'crowd',

      type: 'triangle',

      frequency: 250,

      endFrequency: 150,

      duration: 0.55,

      volume: 0.025,

      position

    });

  }


  /* =======================================================
     18. COWBELL
  ======================================================= */

  playCowbell(position = null, intensity = 0.7) {

    intensity = clamp(intensity, 0, 1);

    const frequencies = [560, 845, 1210, 1680];

    frequencies.forEach((frequency, index) => {

      this.playTone({

        channel: 'horn',

        type: 'sine',

        frequency,

        duration: 0.22 - index * 0.025,

        volume: 0.09 * intensity / (index + 1),

        position

      });

    });

    this.playNoise({

      channel: 'horn',

      duration: 0.045,

      frequency: 2400,

      volume: 0.045 * intensity,

      position

    });

  }


  /* =======================================================
     19. STADIUM HORN
  ======================================================= */

  playHorn(position = null, intensity = 0.65) {

    intensity = clamp(intensity, 0, 1);

    const frequency = random(170, 215);

    this.playTone({

      channel: 'horn',

      type: 'sawtooth',

      frequency,

      endFrequency: frequency * 0.96,

      duration: 0.85,

      volume: 0.055 * intensity,

      position

    });

    this.playTone({

      channel: 'horn',

      type: 'triangle',

      frequency: frequency * 2,

      duration: 0.7,

      volume: 0.035 * intensity,

      position

    });

  }


  /* =======================================================
     20. CROWD WHISTLE
  ======================================================= */

  playWhistle(position = null) {

    this.playTone({

      channel: 'crowd',

      type: 'sine',

      frequency: 1700,

      endFrequency: 2200,

      duration: 0.25,

      volume: 0.035,

      position

    });

    this.playTone({

      channel: 'crowd',

      type: 'sine',

      frequency: 2200,

      endFrequency: 1750,

      duration: 0.35,

      volume: 0.025,

      delay: 0.25,

      position

    });

  }


  /* =======================================================
     21. SKI GLIDE
  ======================================================= */

  updateSkiGlide(speed = 0, braking = false) {

    /*
       speed: in-game meters per second
    */

    const normalized = clamp(speed / 14, 0, 1);

    const volume = braking

      ? normalized * 0.16

      : normalized * 0.09;

    const frequency = braking

      ? 1700 + normalized * 1500

      : 650 + normalized * 1700;

    this.setAmbient(

      'ski-glide',

      volume,

      frequency

    );

    this.setAmbient(

      'winter-wind',

      0.006 + normalized * 0.025,

      320 + normalized * 350

    );

  }


  /* =======================================================
     22. SKI POLE EFFECT
  ======================================================= */

  playPoleContact(position = null) {

    this.playNoise({

      channel: 'ski',

      duration: 0.075,

      frequency: 1800,

      q: 1.1,

      volume: 0.055,

      position

    });

    this.playTone({

      channel: 'ski',

      type: 'triangle',

      frequency: 650,

      endFrequency: 420,

      duration: 0.055,

      volume: 0.025,

      position

    });

  }


  playSnowStep(position = null) {

    this.playNoise({

      channel: 'ski',

      duration: 0.17,

      frequency: 950,

      q: 0.8,

      volume: 0.07,

      position

    });

  }


  /* =======================================================
     23. VIRTUAL HEARTBEAT

     Fictional game HUD audio only.
  ======================================================= */

  playHeartbeat() {

    this.playTone({

      channel: 'heartbeat',

      frequency: 58,

      endFrequency: 42,

      duration: 0.12,

      volume: 0.12

    });

    this.playTone({

      channel: 'heartbeat',

      frequency: 65,

      endFrequency: 45,

      duration: 0.10,

      volume: 0.08,

      delay: 0.14

    });

  }


  /* =======================================================
     24. START COUNTDOWN
  ======================================================= */

  playCountdown(number) {

    if (![1, 2, 3].includes(number)) {

      return;

    }

    this.playTone({

      channel: 'horn',

      frequency: 520 + (3 - number) * 40,

      duration: 0.2,

      volume: 0.10,

      type: 'sine'

    });

  }


  playStart() {

    this.playTone({

      channel: 'horn',

      frequency: 880,

      endFrequency: 1046,

      duration: 0.45,

      volume: 0.14,

      type: 'triangle'

    });

    this.playCrowdCheer(0.85);

  }


  /* =======================================================
     25. LAP COMPLETION SOUND
  ======================================================= */

  playLapComplete(lap = 1, totalLaps = 1) {

    this.playTone({

      channel: 'horn',

      frequency: 660,

      duration: 0.16,

      volume: 0.07

    });

    this.playTone({

      channel: 'horn',

      frequency: 880,

      duration: 0.25,

      volume: 0.07,

      delay: 0.18

    });

    if (lap >= totalLaps) {

      this.playCrowdCheer(0.8);

    } else {

      this.playCrowdCheer(0.4);

    }

  }


  /* =======================================================
     26. ARCADE EVENT SOUND
  ======================================================= */

  playEventSuccess(position = null) {

    this.playTone({

      channel: 'horn',

      frequency: 784,

      duration: 0.12,

      volume: 0.07,

      position

    });

    this.playTone({

      channel: 'horn',

      frequency: 1046,

      duration: 0.18,

      delay: 0.12,

      volume: 0.07,

      position

    });

    this.playCrowdCheer(0.45, position);

  }


  playEventFailure(position = null) {

    this.playTone({

      channel: 'horn',

      frequency: 330,

      endFrequency: 220,

      duration: 0.25,

      volume: 0.06,

      position

    });

    this.playCrowdReaction(position);

  }


  playPerfectEvent(position = null) {

    this.playCrowdCheer(1, position);

    for (let i = 0; i < 3; i++) {

      this.playTone({

        channel: 'music',

        frequency: [523, 659, 784][i],

        duration: 0.5,

        delay: i * 0.12,

        volume: 0.055

      });

    }

  }


  /* =======================================================
     27. ORIGINAL CEREMONY FANFARE

     Original synthetic game melody.
     No external copyrighted music.
  ======================================================= */

  playFanfare() {

    const melody = [

      [60, 0.00, 0.22],

      [64, 0.25, 0.22],

      [67, 0.50, 0.30],

      [72, 0.85, 0.45],

      [69, 1.35, 0.20],

      [71, 1.60, 0.20],

      [74, 1.85, 0.35],

      [72, 2.25, 0.90]

    ];

    for (const [note, delay, duration] of melody) {

      this.playTone({

        channel: 'music',

        frequency: midiToFrequency(note),

        type: 'triangle',

        delay,

        duration,

        volume: 0.085

      });

      this.playTone({

        channel: 'music',

        frequency: midiToFrequency(note - 12),

        type: 'sine',

        delay,

        duration,

        volume: 0.04

      });

    }

  }


  /* =======================================================
     28. FINISH LINE
  ======================================================= */

  playFinish(result = {}) {

    this.inRace = false;

    this.stopAmbience();

    this.stopAllEffects();

    this.stopSpeech();

    this.playCrowdCheer(

      result.rank === 1 ? 1 : 0.7

    );

    this.playFanfare();

    const rank = Number(result.rank);

    const message =

      Number.isFinite(rank) && rank > 0

        ? `결승선을 통과합니다! 잠정 순위 ${rank}위입니다.`

        : '결승선을 통과합니다! 경기를 마쳤습니다.';

    this.commentary(message, {

      priority: 3

    });

  }


  /* =======================================================
     29. PODIUM CEREMONY
  ======================================================= */

  playCeremony(result = {}) {

    this.stopAmbience();

    this.stopAllEffects();

    this.stopSpeech();

    this.playFanfare();

    this.playCrowdCheer(1);

    const name = String(

      result.name || 'PLAYER'

    ).slice(0, 80);

    const rank = Number(result.rank);

    const medal = {

      1: '금메달',

      2: '은메달',

      3: '동메달'

    }[rank];

    const message = medal

      ? `${medal} 수상 선수, ${name}!`

      : `선수 ${name}에게 박수를 보내 주세요!`;

    this.announce(message, {

      priority: 3

    });

  }


  /* =======================================================
     30. UI SOUND EFFECTS
  ======================================================= */

  playUI(type = 'click') {

    if (type === 'success') {

      this.playTone({

        channel: 'horn',

        frequency: 740,

        duration: 0.14,

        volume: 0.035

      });

      return;

    }

    if (type === 'error') {

      this.playTone({

        channel: 'horn',

        frequency: 220,

        duration: 0.12,

        volume: 0.035

      });

      return;

    }

    this.playTone({

      channel: 'horn',

      frequency: 460,

      duration: 0.055,

      volume: 0.025

    });

  }


  /* =======================================================
     31. SUBTITLE SYSTEM
  ======================================================= */

  showSubtitle(text, label = 'BWP', duration = 4000) {

    if (

      !this.settings.subtitles ||

      this.disposed ||

      this.hidden

    ) {

      return;

    }

    this.clearSubtitle();

    const viewport = this.api?.dom?.viewport;

    const worldScreen =

      this.api?.getScreen?.() === 'world';

    if (!viewport || !worldScreen) {

      this.api?.toast?.(

        `${label} · ${text}`,

        'info',

        duration

      );

      return;

    }

    const panel = document.createElement('div');

    panel.className = 'bwp-audio-subtitle';

    panel.setAttribute('role', 'status');

    panel.setAttribute('aria-live', 'polite');

    Object.assign(panel.style, {

      position: 'absolute',

      zIndex: '10',

      left: '50%',

      top: '36%',

      transform: 'translateX(-50%)',

      width: 'max-content',

      maxWidth: 'min(520px, 72%)',

      padding: '8px 13px',

      borderRadius: '8px',

      background: 'rgba(8,20,35,0.85)',

      border: '1px solid rgba(145,202,255,0.5)',

      color: '#f1f7ff',

      fontSize: 'clamp(11px,1.5vw,15px)',

      textAlign: 'center',

      pointerEvents: 'none',

      overflowWrap: 'anywhere'

    });

    const title = document.createElement('strong');

    title.textContent = label;

    title.style.color = '#91caff';

    title.style.display = 'block';

    const message = document.createElement('span');

    message.textContent = text;

    panel.append(title, message);

    viewport.append(panel);

    this.subtitleElement = panel;

    this.subtitleTimer = setTimeout(() => {

      this.clearSubtitle();

    }, clamp(duration, 1000, 15000));

  }


  clearSubtitle() {

    clearTimeout(this.subtitleTimer);

    this.subtitleTimer = null;

    this.subtitleElement?.remove();

    this.subtitleElement = null;

  }


  /* =======================================================
     32. SPEECH SYNTHESIS
  ======================================================= */

  getSpeechVoice(language = 'ko-KR') {

    if (!window.speechSynthesis) {

      return null;

    }

    const voices = window.speechSynthesis.getVoices();

    const base = language.split('-')[0];

    return (

      voices.find(voice => voice.lang === language) ||

      voices.find(voice => voice.lang.startsWith(base)) ||

      null

    );

  }


  speak(text, options = {}) {

    if (

      this.disposed ||

      this.hidden ||

      this.paused

    ) {

      return false;

    }

    text = String(text || '').trim().slice(0, 300);

    if (!text) {

      return false;

    }

    const channel = [

      'coach',

      'commentary',

      'dialogue'

    ].includes(options.channel)

      ? options.channel

      : 'dialogue';

    const job = {

      text,

      channel,

      label: options.label || 'BWP',

      language: options.language ||

        AUDIO_CONFIG.defaultLanguage,

      rate: clamp(options.rate ?? 1, 0.7, 1.4),

      pitch: clamp(options.pitch ?? 1, 0.5, 1.5),

      priority: clamp(options.priority ?? 1, 0, 3)

    };

    /* Avoid duplicate speech requests. */

    if (

      this.currentSpeech?.text === job.text ||

      this.speechQueue.some(item => item.text === job.text)

    ) {

      return false;

    }

    this.speechQueue.push(job);

    this.speechQueue.sort(

      (a, b) => b.priority - a.priority

    );

    if (

      this.speechQueue.length >

      AUDIO_CONFIG.maxSpeechQueue

    ) {

      this.speechQueue.length =

        AUDIO_CONFIG.maxSpeechQueue;

    }

    this.processSpeechQueue();

    return true;

  }


  processSpeechQueue() {

    if (

      this.currentSpeech ||

      this.disposed ||

      this.hidden ||

      this.paused ||

      this.speechQueue.length === 0

    ) {

      return;

    }

    const job = this.speechQueue.shift();

    const generation = ++this.speechGeneration;

    const volume =

      this.settings.masterVolume / 100 *

      this.settings[AUDIO_CHANNELS[job.channel]] / 100 *

      0.8;

    this.currentSpeech = job;

    this.showSubtitle(

      job.text,

      job.label,

      Math.max(2200, job.text.length * 120)

    );

    const finish = () => {

      if (generation !== this.speechGeneration) {

        return;

      }

      clearTimeout(this.speechTimer);

      this.speechTimer = null;

      this.currentSpeech = null;

      this.processSpeechQueue();

    };

    if (

      !window.speechSynthesis ||

      typeof window.SpeechSynthesisUtterance !== 'function' ||

      volume <= 0

    ) {

      this.speechTimer = setTimeout(

        finish,

        Math.min(5000, Math.max(1000, job.text.length * 100))

      );

      return;

    }

    const utterance =

      new SpeechSynthesisUtterance(job.text);

    utterance.lang = job.language;

    utterance.rate = job.rate;

    utterance.pitch = job.pitch;

    utterance.volume = clamp(volume, 0, 1);

    const voice = this.getSpeechVoice(job.language);

    if (voice) {

      utterance.voice = voice;

    }

    utterance.onend = finish;

    utterance.onerror = finish;

    /* Prevent a stalled speech queue. */

    this.speechTimer = setTimeout(() => {

      if (generation !== this.speechGeneration) {

        return;

      }

      this.speechGeneration++;

      this.currentSpeech = null;

      this.speechTimer = null;

      window.speechSynthesis.cancel();

      this.processSpeechQueue();

    }, 20000);

    try {

      window.speechSynthesis.speak(utterance);

    } catch {

      finish();

    }

  }


  stopSpeech() {

    const wasSpeaking = Boolean(this.currentSpeech);

    this.speechGeneration++;

    this.speechQueue.length = 0;

    this.currentSpeech = null;

    clearTimeout(this.speechTimer);

    this.speechTimer = null;

    if (wasSpeaking) {

      window.speechSynthesis?.cancel();

    }

    this.clearSubtitle();

  }


  /* =======================================================
     33. COACH VOICE
  ======================================================= */

  coach(text, options = {}) {

    return this.speak(text, {

      channel: 'coach',

      label: 'TEAM COACH',

      rate: 1.12,

      pitch: 0.9,

      priority: 2,

      ...options

    });

  }


  /* =======================================================
     34. LIVE BROADCAST COMMENTARY
  ======================================================= */

  commentary(text, options = {}) {

    return this.speak(text, {

      channel: 'commentary',

      label: 'BWP SPORTS LIVE',

      rate: 1.04,

      pitch: 1.0,

      priority: 1,

      ...options

    });

  }


  /* =======================================================
     35. STADIUM ANNOUNCER
  ======================================================= */

  announce(text, options = {}) {

    return this.speak(text, {

      channel: 'commentary',

      label: 'STADIUM ANNOUNCER',

      rate: 0.95,

      pitch: 0.85,

      priority: 2,

      ...options

    });

  }


  /* =======================================================
     36. NPC DIALOGUE VOICE
  ======================================================= */

  dialogue(name, text, options = {}) {

    return this.speak(text, {

      channel: 'dialogue',

      label: String(name || 'NPC').slice(0, 80),

      rate: 1,

      pitch: 1,

      ...options

    });

  }


  /* =======================================================
     37. DYNAMIC COACH MESSAGES
  ======================================================= */

  updateCoach(snapshot) {

    const elapsed = Number(snapshot.elapsed) || 0;

    if (

      elapsed - this.lastCoachTime <

      AUDIO_CONFIG.coachInterval

    ) {

      return;

    }

    this.lastCoachTime = elapsed;

    const rank = Number(snapshot.rank);

    const gap = Number(snapshot.gap);

    const lap = Number(snapshot.lap);

    const laps = Number(snapshot.laps);

    let message;

    if (rank === 1) {

      message = '현재 선두야! 좋아!';

    } else if (

      Number.isFinite(gap) && gap > 0

    ) {

      message =

        `선두와 예상 ${gap.toFixed(1)}초 차이야!`;

    } else if (

      Number.isFinite(rank) && rank > 0

    ) {

      message = `현재 ${rank}위야!`;

    } else {

      message = '좋아! 계속 가자!';

    }

    if (

      Number.isFinite(lap) &&

      Number.isFinite(laps) &&

      lap === laps

    ) {

      message += ' 마지막 랩이야!';

    }

    this.coach(message);

  }


  /* =======================================================
     38. DYNAMIC LIVE COMMENTARY
  ======================================================= */

  updateCommentary(snapshot) {

    const elapsed = Number(snapshot.elapsed) || 0;

    if (

      elapsed - this.lastCommentaryTime <

      AUDIO_CONFIG.commentaryInterval

    ) {

      return;

    }

    this.lastCommentaryTime = elapsed;

    const name = String(

      snapshot.name || '플레이어'

    ).slice(0, 80);

    const rank = Number(snapshot.rank);

    const lap = Number(snapshot.lap);

    let message =

      `경기 시작 후 ${formatRaceTime(elapsed)}가 지났습니다.`;

    if (rank === 1) {

      message =

        `${name} 선수가 현재 선두를 달리고 있습니다!`;

    } else if (

      Number.isFinite(rank) && rank > 0

    ) {

      message =

        `${name} 선수, 현재 ${rank}위입니다.`;

    }

    if (Number.isFinite(lap) && lap > 0) {

      message += ` ${lap}번째 랩을 진행 중입니다.`;

    }

    this.commentary(message);

  }


  /* =======================================================
     39. BEGIN RACE AUDIO SESSION
  ======================================================= */

  beginRace(options = {}) {

    this.resetSession();

    this.inRace = true;

    this.paused = false;

    this.lastCoachTime = 0;

    this.lastCommentaryTime = 5;

    this.nextBellTime = random(5, 10);

    this.nextHornTime = random(12, 20);

    this.applySettings(this.settings);

    if (this.isReady()) {

      this.startAmbience();

    }

    if (options.announce === true) {

      this.announce(

        options.venue

          ? `${options.venue}, 경기를 시작하겠습니다.`

          : '경기를 시작하겠습니다.'

      );

    }

  }


  /* =======================================================
     40. REAL-TIME RACE AUDIO UPDATE

     Expected snapshot:

     phase
     countdown
     elapsed
     speed (m/s)
     heartRate (virtual BPM)
     technique
     rank
     gap
     lap
     laps
     name
     braking
     position
     crowdPosition
     crowdIntensity
     listenerPosition
     listenerForward
     listenerUp
  ======================================================= */

  updateRace(snapshot = {}) {

    if (this.disposed || this.paused || this.hidden) {

      return;

    }

    if (isPosition(snapshot.listenerPosition)) {

      this.setListener(

        snapshot.listenerPosition,

        snapshot.listenerForward,

        snapshot.listenerUp

      );

    }

    const phase = snapshot.phase || 'racing';

    const elapsed = Math.max(

      0,

      Number(snapshot.elapsed) || 0

    );

    if (

      phase === 'countdown' &&

      !this.inRace

    ) {

      this.beginRace();

    }

    if (phase === 'countdown') {

      const countdown = Math.ceil(

        Number(snapshot.countdown)

      );

      if (

        countdown !== this.previousCountdown &&

        [1, 2, 3].includes(countdown) &&

        this.isReady()

      ) {

        this.previousCountdown = countdown;

        this.playCountdown(countdown);

      }

      this.previousPhase = phase;

      return;

    }

    if (phase === 'finished') {

      if (this.previousPhase !== 'finished') {

        this.playFinish({

          rank: snapshot.rank

        });

      }

      this.previousPhase = phase;

      return;

    }

    if (phase !== 'racing') {

      if (this.inRace) {

        this.inRace = false;

        this.stopAmbience();

      }

      this.previousPhase = phase;

      return;

    }

    if (

      !this.inRace ||

      elapsed < this.previousElapsed

    ) {

      this.beginRace();

    }

    if (this.previousPhase !== 'racing') {

      this.playStart();

    }

    this.previousPhase = 'racing';

    this.previousElapsed = elapsed;

    if (!this.isReady()) {

      return;

    }

    this.startAmbience();

    const speed = clamp(snapshot.speed ?? 0, 0, 25);

    this.updateSkiGlide(

      speed,

      Boolean(snapshot.braking)

    );

    /* Stadium crowd intensity */

    const crowd = clamp(

      snapshot.crowdIntensity ?? 0.45,

      0,

      1

    );

    this.setAmbient(

      'stadium-crowd',

      0.012 + crowd * 0.065,

      420 + crowd * 550

    );

    /* Ski pole contact rhythm */

    const technique = snapshot.technique;

    if (

      speed > 0.5 &&

      ['v1-left', 'v1-right', 'v2', 'v2-alt', 'dp']

        .includes(technique) &&

      elapsed >= this.nextPoleTime

    ) {

      this.playPoleContact(snapshot.position);

      this.nextPoleTime = elapsed +

        clamp(0.85 - speed * 0.035, 0.35, 0.85);

    }

    /* Optional virtual heartbeat */

    const bpm = Number(snapshot.heartRate);

    if (

      Number.isFinite(bpm) &&

      bpm > 0 &&

      this.settings.heartbeatVolume > 0 &&

      elapsed >= this.nextHeartbeatTime

    ) {

      this.playHeartbeat();

      this.nextHeartbeatTime = elapsed +

        60 / clamp(bpm, 40, 210);

    }

    /* Crowd cowbells */

    if (

      crowd > 0.2 &&

      elapsed >= this.nextBellTime

    ) {

      this.playCowbell(

        snapshot.crowdPosition,

        crowd

      );

      this.nextBellTime = elapsed +

        random(5, 13);

    }

    /* Crowd horns and whistles */

    if (

      crowd > 0.5 &&

      elapsed >= this.nextHornTime

    ) {

      this.playHorn(

        snapshot.crowdPosition,

        crowd

      );

      if (Math.random() > 0.5) {

        this.playWhistle(

          snapshot.crowdPosition

        );

      }

      this.nextHornTime = elapsed +

        random(15, 30);

    }

    /* Lap transition */

    const lap = Number(snapshot.lap);

    if (Number.isFinite(lap)) {

      if (

        this.previousLap !== null &&

        lap > this.previousLap

      ) {

        this.playLapComplete(

          lap - 1,

          Number(snapshot.laps) || lap

        );

      }

      this.previousLap = lap;

    }

    /* Overtaking reaction */

    const rank = Number(snapshot.rank);

    if (Number.isFinite(rank) && rank > 0) {

      if (

        this.previousRank !== null &&

        rank < this.previousRank

      ) {

        this.playCrowdCheer(

          rank === 1 ? 0.85 : 0.3

        );

      }

      this.previousRank = rank;

    }

    /* Live voice feedback */

    this.updateCoach(snapshot);

    this.updateCommentary(snapshot);

  }


  /* =======================================================
     41. PUBLIC EVENT ROUTER
  ======================================================= */

  playEvent(eventName, data = {}) {

    switch (eventName) {

      case 'countdown':

        return this.playCountdown(data.number);

      case 'start':

        return this.playStart();

      case 'finish':

        return this.playFinish(data);

      case 'lap':

        return this.playLapComplete(

          data.lap,

          data.laps

        );

      case 'cheer':

        return this.playCrowdCheer(

          data.intensity ?? 0.7,

          data.position

        );

      case 'crowd-reaction':

        return this.playCrowdReaction(data.position);

      case 'cowbell':

        return this.playCowbell(

          data.position,

          data.intensity ?? 0.7

        );

      case 'horn':

        return this.playHorn(

          data.position,

          data.intensity ?? 0.7

        );

      case 'whistle':

        return this.playWhistle(data.position);

      case 'pole':

        return this.playPoleContact(data.position);

      case 'footstep':

        return this.playSnowStep(data.position);

      case 'event-success':

        return this.playEventSuccess(data.position);

      case 'event-failure':

        return this.playEventFailure(data.position);

      case 'event-perfect':

        return this.playPerfectEvent(data.position);

      case 'ceremony':

        return this.playCeremony(data);

      case 'coach':

        return this.coach(data.text, data);

      case 'commentary':

        return this.commentary(data.text, data);

      case 'announce':

        return this.announce(data.text, data);

      case 'dialogue':

        return this.dialogue(

          data.name,

          data.text,

          data

        );

      case 'ui':

        return this.playUI(data.type);

      default:

        return false;

    }

  }


  /* =======================================================
     42. PAUSE AND RESUME AUDIO
  ======================================================= */

  setPaused(paused) {

    const next = Boolean(paused);

    if (next === this.paused) {

      return;

    }

    this.paused = next;

    if (this.paused) {

      this.stopAllEffects();

      this.stopSpeech();

      this.stopAmbience();

    }

    this.applySettings(this.settings);

    if (

      !this.paused &&

      !this.hidden &&

      this.inRace &&

      this.isReady()

    ) {

      this.startAmbience();

    }

  }


  /* =======================================================
     43. GAME LIFECYCLE EVENTS
  ======================================================= */

  bindEvents() {

    const signal = this.abortController.signal;

    /* Audio activation */

    const unlock = event => {

      if (event.isTrusted) {

        this.unlock();

      }

    };

    window.addEventListener(

      'pointerdown',

      unlock,

      { signal, passive: true }

    );

    window.addEventListener(

      'keydown',

      unlock,

      { signal }

    );

    /* Main settings synchronization */

    document.addEventListener(

      'bwp:settingschange',

      event => {

        this.applySettings(event.detail || {});

      },

      { signal }

    );

    /* Optional audio event bus */

    document.addEventListener(

      'bwp:audio',

      event => {

        const detail = event.detail || {};

        if (typeof detail.type === 'string') {

          this.playEvent(

            detail.type,

            detail.data || {}

          );

        }

      },

      { signal }

    );

    /* Screen transitions */

    document.addEventListener(

      'bwp:screenchange',

      event => {

        const screen = event.detail?.current;

        if (screen === 'results') {

          this.inRace = false;

          this.stopAmbience();

          this.clearSubtitle();

        } else if (screen !== 'world') {

          this.resetSession();

        }

      },

      { signal }

    );

    /* Page visibility */

    document.addEventListener(

      'visibilitychange',

      () => {

        this.hidden = document.hidden;

        if (this.hidden) {

          this.stopAllEffects();

          this.stopSpeech();

          this.stopAmbience();

        }

        this.applySettings(this.settings);

        if (

          !this.hidden &&

          !this.paused &&

          this.inRace &&

          this.isReady()

        ) {

          this.startAmbience();

        }

      },

      { signal }

    );

    /* Pause while the game dialog is open */

    const dialog = this.api?.dom?.dialog;

    if (dialog) {

      this.dialogObserver = new MutationObserver(() => {

        this.setPaused(dialog.open);

      });

      this.dialogObserver.observe(dialog, {

        attributes: true,

        attributeFilter: ['open']

      });

    }

    window.addEventListener(

      'pagehide',

      () => {

        this.stopAllEffects();

        this.stopAmbience();

        this.stopSpeech();

      },

      { signal }

    );

  }


  /* =======================================================
     44. AUDIO TEST CENTER API
  ======================================================= */

  async testSound(type = 'cheer') {

    const ready = await this.unlock();

    if (!ready) {

      this.api?.toast?.(

        '오디오를 활성화할 수 없습니다.',

        'warning'

      );

      return false;

    }

    const previousPaused = this.paused;

    this.paused = false;

    this.applySettings(this.settings);

    if (type === 'coach') {

      this.coach(

        'BWP 코치 음성 테스트입니다.'

      );

    } else if (type === 'commentary') {

      this.commentary(

        'BWP 스포츠 중계 테스트입니다.'

      );

    } else {

      this.playEvent(type, {

        intensity: 0.7,

        number: 3

      });

    }

    /*
       Audio settings preview should call this method
       from a direct user interaction.
    */

    if (previousPaused) {

      clearTimeout(this.previewTimer);

      this.previewTimer = setTimeout(() => {

        if (

          this.api?.dom?.dialog?.open &&

          !this.disposed

        ) {

          this.setPaused(true);

        }

      }, 4000);

    }

    return true;

  }


  /* =======================================================
     45. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    return {

      version: AUDIO_CONFIG.version,

      initialized: this.initialized,

      contextState:

        this.context?.state || 'not-created',

      sampleRate:

        this.context?.sampleRate || null,

      baseLatency:

        this.context?.baseLatency ?? null,

      activeSounds: this.activeSounds.size,

      ambientLoops: [

        ...this.ambientLoops.keys()

      ],

      speechQueueLength: this.speechQueue.length,

      speaking: Boolean(this.currentSpeech),

      speechSupported: Boolean(window.speechSynthesis),

      spatialAudio: Boolean(this.settings.spatialAudio),

      subtitles: Boolean(this.settings.subtitles),

      paused: this.paused,

      hidden: this.hidden,

      inRace: this.inRace,

      masterVolume: this.settings.masterVolume,

      channels: Object.fromEntries(

        Object.entries(AUDIO_CHANNELS).map(

          ([channel, key]) => [

            channel,

            this.settings[key]

          ]

        )

      )

    };

  }


  /* =======================================================
     46. RESET AUDIO SESSION
  ======================================================= */

  resetSession() {

    clearTimeout(this.previewTimer);

    this.stopAllEffects();

    this.stopAmbience();

    this.stopSpeech();

    this.inRace = false;

    this.paused = false;

    this.previousPhase = 'idle';

    this.previousCountdown = null;

    this.previousLap = null;

    this.previousRank = null;

    this.previousElapsed = 0;

    this.lastCoachTime = -Infinity;

    this.lastCommentaryTime = -Infinity;

    this.nextPoleTime = 0;

    this.nextHeartbeatTime = 0;

    this.nextBellTime = 0;

    this.nextHornTime = 0;

    this.applySettings(this.settings);

  }


  /* =======================================================
     47. AUDIO ENGINE DISPOSAL
  ======================================================= */

  async dispose() {

    if (this.disposed) {

      return;

    }

    this.disposed = true;

    this.abortController.abort();

    this.dialogObserver?.disconnect();

    this.dialogObserver = null;

    clearTimeout(this.previewTimer);

    this.stopAllEffects();

    this.stopAmbience();

    this.stopSpeech();

    this.clearSubtitle();

    for (const node of this.channels.values()) {

      try {

        node.disconnect();

      } catch {}

    }

    this.channels.clear();

    this.master?.disconnect();

    this.compressor?.disconnect();

    if (

      this.context &&

      this.context.state !== 'closed'

    ) {

      try {

        await this.context.close();

      } catch {}

    }

    this.context = null;

    this.master = null;

    this.compressor = null;

    this.noiseBuffer = null;

    this.initialized = false;

    console.info(

      '[BWP AUDIO] Audio engine disposed.'

    );

  }

}


/* =========================================================
   48. PUBLIC AUDIO FACTORY

   Integration with core/game.js:

   const audio = await createAudio(api);

   audio.unlock();
   audio.beginRace();
   audio.updateRace(snapshot);
   audio.playEvent('finish', result);
   audio.applySettings(settings);
   audio.resetSession();
   await audio.dispose();
========================================================= */

export async function createAudio(api = null) {

  const audio = new BWPAudioEngine(api);

  try {

    await audio.initialize();

    return audio;

  } catch (error) {

    await audio.dispose();

    throw error;

  }

}


/* =========================================================
   BIATHLON WORLD PRO

   FEEL THE RACE.
   HEAR THE STADIUM.
   BECOME A LEGEND.

   END OF FILE 10 / 37
========================================================= */
