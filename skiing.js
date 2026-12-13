
/* =========================================================
   BIATHLON WORLD PRO
   FILE 17 / 37 - race/skiing.js

   ADVANCED SKIING PHYSICS ENGINE

   V1 LEFT
   V1 RIGHT
   V2
   V2 ALTERNATE
   FREE SKATE
   DOUBLE POLING
   TUCK
   GLIDE

   3D ANIMATION CONNECTION
   GAME MOVEMENT PHYSICS
   ACCELERATION & DECELERATION
   TERRAIN SLOPE
   SNOW SURFACE
   EQUIPMENT PERFORMANCE
   EQUIPMENT CONDITION
   VIRTUAL ENERGY
   CORNERING
   LANE CONTROL
   KEYBOARD / TOUCH / GAMEPAD
   RACE ENGINE INTEGRATION
   MOVEMENT TELEMETRY

   VERSION: 0.5.0

   All physics and performance parameters in this file
   are fictional game simulation values.
========================================================= */


/* =========================================================
   01. MAIN CONFIGURATION
========================================================= */

export const SKIING_CONFIG = Object.freeze({

  version: '0.5.0',

  fixedStep: 1 / 60,
  maxDelta: 0.1,

  maxSpeed: 18,
  minSpeed: 0,

  defaultEnergy: 100,
  minEnergy: 0,
  maxEnergy: 100,

  defaultTrackWidth: 10,

  laneChangeSpeed: 2.2,
  laneSmoothing: 5,
  lanePadding: 0.5,

  defaultAcceleration: 2.8,

  glideDeceleration: 0.24,

  brakeDeceleration: 7.5,

  gravityScale: 0.42,

  slopeLimit: 35,

  sprintMultiplier: 1.12,

  sprintEnergyMultiplier: 1.7,

  minimumEnergyFactor: 0.72,

  curvatureSampleDistance: 6,

  curvatureCacheResolution: 4,

  maxCurvatureCache: 4096,

  maxTelemetryAthletes: 128,

  maxTelemetrySamples: 1200,

  telemetryInterval: 0.5,

  animationBlendSpeed: 10,

  defaultTechnique: 'glide'

});


/* =========================================================
   02. SKI TECHNIQUE DATABASE

   clip names match the player.js animation interface.
   Speeds and accelerations are game balancing values.
========================================================= */

export const SKI_TECHNIQUES = Object.freeze({

  'v1-left': {

    id: 'v1-left',

    name: 'V1 LEFT',

    label: 'V1 왼쪽',

    clip: 'V1_LEFT',

    maxSpeed: 9.1,

    acceleration: 2.9,

    deceleration: 2.4,

    energyCost: 0.095,

    glideFactor: 0.87,

    uphillFactor: 0.90,

    downhillFactor: 0.78,

    steeringFactor: 0.92,

    animationRate: 1,

    animationLean: 0.13,

    cycle: 0.95,

    active: true

  },

  'v1-right': {

    id: 'v1-right',

    name: 'V1 RIGHT',

    label: 'V1 오른쪽',

    clip: 'V1_RIGHT',

    maxSpeed: 9.1,

    acceleration: 2.9,

    deceleration: 2.4,

    energyCost: 0.095,

    glideFactor: 0.87,

    uphillFactor: 0.90,

    downhillFactor: 0.78,

    steeringFactor: 0.92,

    animationRate: 1,

    animationLean: 0.13,

    cycle: 0.95,

    active: true

  },

  v2: {

    id: 'v2',

    name: 'V2',

    label: 'V2',

    clip: 'V2',

    maxSpeed: 11.2,

    acceleration: 3.4,

    deceleration: 2.6,

    energyCost: 0.135,

    glideFactor: 1.04,

    uphillFactor: 0.73,

    downhillFactor: 0.93,

    steeringFactor: 0.90,

    animationRate: 1.15,

    animationLean: 0.10,

    cycle: 0.78,

    active: true

  },

  'v2-alt': {

    id: 'v2-alt',

    name: 'V2 ALT',

    label: 'V2 얼터네이트',

    clip: 'V2_ALTERNATE',

    maxSpeed: 10.8,

    acceleration: 3.05,

    deceleration: 2.4,

    energyCost: 0.105,

    glideFactor: 1.09,

    uphillFactor: 0.78,

    downhillFactor: 1.04,

    steeringFactor: 0.94,

    animationRate: 1.05,

    animationLean: 0.12,

    cycle: 0.88,

    active: true

  },

  free: {

    id: 'free',

    name: 'FREE',

    label: '프리 스케이팅',

    clip: 'FREE_SKATE',

    maxSpeed: 9.8,

    acceleration: 2.45,

    deceleration: 2.1,

    energyCost: 0.072,

    glideFactor: 1.12,

    uphillFactor: 0.65,

    downhillFactor: 1.10,

    steeringFactor: 1.12,

    animationRate: 1.02,

    animationLean: 0.07,

    cycle: 0.92,

    active: true

  },

  dp: {

    id: 'dp',

    name: 'DP',

    label: '더블 폴링',

    clip: 'DOUBLE_POLING',

    maxSpeed: 9.2,

    acceleration: 2.35,

    deceleration: 2.2,

    energyCost: 0.088,

    glideFactor: 1.05,

    uphillFactor: 0.64,

    downhillFactor: 0.94,

    steeringFactor: 0.78,

    animationRate: 0.94,

    animationLean: 0.19,

    cycle: 0.90,

    active: true

  },

  tuck: {

    id: 'tuck',

    name: 'TUCK',

    label: '다운힐 자세',

    clip: 'TUCK',

    maxSpeed: 17.2,

    acceleration: 0,

    deceleration: 0.3,

    energyCost: 0.005,

    glideFactor: 1.38,

    uphillFactor: 0,

    downhillFactor: 1.32,

    steeringFactor: 0.72,

    animationRate: 1,

    animationLean: 0.35,

    cycle: 1,

    active: false

  },

  glide: {

    id: 'glide',

    name: 'GLIDE',

    label: '활주',

    clip: 'GLIDE',

    maxSpeed: 15.5,

    acceleration: 0,

    deceleration: 0.24,

    energyCost: 0,

    glideFactor: 1.15,

    uphillFactor: 0,

    downhillFactor: 1.02,

    steeringFactor: 1,

    animationRate: 0.8,

    animationLean: 0.03,

    cycle: 1,

    active: false

  }

});


/* =========================================================
   03. TECHNIQUE ALIASES
========================================================= */

const TECHNIQUE_ALIASES = Object.freeze({

  'v1_left': 'v1-left',

  'v1_right': 'v1-right',

  'v1 left': 'v1-left',

  'v1 right': 'v1-right',

  'v2alt': 'v2-alt',

  'v2_alt': 'v2-alt',

  'v2 alternate': 'v2-alt',

  'v2_alternate': 'v2-alt',

  'v2 alt': 'v2-alt',

  'free-skate': 'free',

  'free_skate': 'free',

  'freestyle': 'free',

  'double-poling': 'dp',

  'double_poling': 'dp',

  'double poling': 'dp',

  'downhill': 'tuck',

  'coast': 'glide',

  'idle': 'glide'

});


/* =========================================================
   04. GAME SNOW SURFACE DATABASE
========================================================= */

export const SKI_SURFACES = Object.freeze({

  normal: {

    label: '일반 설질',

    glide: 1.00,

    drag: 1.00,

    grip: 1.00,

    energy: 1.00

  },

  groomed: {

    label: '정설 코스',

    glide: 1.04,

    drag: 0.92,

    grip: 1.04,

    energy: 0.97

  },

  packed: {

    label: '다져진 눈',

    glide: 1.02,

    drag: 0.96,

    grip: 1.02,

    energy: 1.00

  },

  fresh: {

    label: '신설',

    glide: 0.91,

    drag: 1.22,

    grip: 0.92,

    energy: 1.12

  },

  powder: {

    label: '파우더 설질',

    glide: 0.82,

    drag: 1.43,

    grip: 0.86,

    energy: 1.18

  },

  wet: {

    label: '습설',

    glide: 0.88,

    drag: 1.35,

    grip: 0.94,

    energy: 1.13

  },

  icy: {

    label: '빙설',

    glide: 1.08,

    drag: 0.84,

    grip: 0.72,

    energy: 1.04

  },

  mixed: {

    label: '혼합 설질',

    glide: 0.96,

    drag: 1.10,

    grip: 0.95,

    energy: 1.04

  }

});


const SURFACE_ALIASES = Object.freeze({

  snow: 'normal',

  clear: 'groomed',

  cloudy: 'packed',

  snowfall: 'fresh',

  heavysnow: 'powder',

  'heavy-snow': 'powder',

  'heavy_snow': 'powder',

  fog: 'mixed',

  ice: 'icy',

  hard: 'packed',

  'hard-packed': 'packed',

  'new-snow': 'fresh',

  'wet-snow': 'wet',

  slush: 'wet',

  'fresh-snow': 'fresh',

  'soft-snow': 'powder'

});


/* =========================================================
   05. GAME DIFFICULTY SETTINGS
========================================================= */

export const SKI_DIFFICULTIES = Object.freeze({

  easy: {

    label: 'EASY',

    acceleration: 1.12,

    energyCost: 0.65,

    cornerPenalty: 0.65,

    slopeEffect: 0.75

  },

  normal: {

    label: 'NORMAL',

    acceleration: 1,

    energyCost: 1,

    cornerPenalty: 1,

    slopeEffect: 1

  },

  professional: {

    label: 'PROFESSIONAL',

    acceleration: 0.97,

    energyCost: 1.12,

    cornerPenalty: 1.15,

    slopeEffect: 1.1

  },

  elite: {

    label: 'ELITE',

    acceleration: 0.94,

    energyCost: 1.22,

    cornerPenalty: 1.30,

    slopeEffect: 1.15

  },

  simulation: {

    label: 'SIMULATION',

    acceleration: 0.92,

    energyCost: 1.30,

    cornerPenalty: 1.45,

    slopeEffect: 1.20

  }

});


/* =========================================================
   06. EQUIPMENT GAME MODIFIERS

   All brands use identical base performance.

   Custom game equipment modifiers may be supplied through
   player.js or the career equipment database.

   No claims about actual product performance.
========================================================= */

export const SKI_EQUIPMENT_DEFAULTS = Object.freeze({

  skis: {

    speed: 1,

    acceleration: 1,

    glide: 1,

    control: 1,

    energy: 1

  },

  boots: {

    speed: 1,

    acceleration: 1,

    glide: 1,

    control: 1,

    energy: 1

  },

  poles: {

    speed: 1,

    acceleration: 1,

    glide: 1,

    control: 1,

    energy: 1

  },

  bindings: {

    speed: 1,

    acceleration: 1,

    glide: 1,

    control: 1,

    energy: 1

  }

});


const EQUIPMENT_CATEGORIES = [
  'skis',
  'boots',
  'poles',
  'bindings'
];


/* =========================================================
   07. UTILITY FUNCTIONS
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

const lerp = (a, b, t) =>
  a + (b - a) * t;

const damp = (a, b, strength, dt) =>
  lerp(
    a,
    b,
    1 - Math.exp(-strength * dt)
  );

const copy = value =>
  JSON.parse(JSON.stringify(value));

const round = (value, places = 2) => {

  const multiplier = 10 ** places;

  return Math.round(
    value * multiplier
  ) / multiplier;

};

function safeCall(fn, ...args) {

  if (typeof fn !== 'function') {
    return undefined;
  }

  try {

    return fn(...args);

  } catch {

    return undefined;

  }

}

function wrapDistance(distance, length) {

  if (!Number.isFinite(length) || length <= 0) {
    return distance;
  }

  return (
    (distance % length) + length
  ) % length;

}

function moveToward(current, target, amount) {

  if (current < target) {

    return Math.min(
      target,
      current + amount
    );

  }

  return Math.max(
    target,
    current - amount
  );

}

function equipmentKey(category, id) {

  return `${category}:${id}`;

}

function getOwn(object, key) {

  if (
    object &&
    Object.hasOwn(object, key)
  ) {

    return object[key];

  }

  return undefined;

}

function normalizeDifficulty(value) {

  const key = String(
    value || 'normal'
  ).toLowerCase();

  return Object.hasOwn(
    SKI_DIFFICULTIES,
    key
  )
    ? key
    : 'normal';

}


export function normalizeTechnique(value) {

  const key = String(
    value || 'glide'
  ).trim().toLowerCase();

  if (Object.hasOwn(SKI_TECHNIQUES, key)) {

    return key;

  }

  return getOwn(
    TECHNIQUE_ALIASES,
    key
  ) || 'glide';

}


export function normalizeSnowSurface(value) {

  const key = String(
    value || 'normal'
  ).trim().toLowerCase();

  if (Object.hasOwn(SKI_SURFACES, key)) {

    return key;

  }

  return getOwn(
    SURFACE_ALIASES,
    key
  ) || 'normal';

}


/* =========================================================
   08. INPUT COMMAND NORMALIZATION

   Uses the existing input.js controller.

   No duplicate keyboard or touch event listeners.
========================================================= */

export function normalizeSkiCommand(input = {}) {

  let technique = normalizeTechnique(
    input.technique
  );

  const forward = clamp(
    finite(input.forward, 0),
    0,
    1
  );

  if (
    !input.technique &&
    forward > 0.05
  ) {

    technique = 'free';

  }

  if (input.tuck === true) {

    technique = 'tuck';

  }

  const steer = clamp(
    finite(input.steer, 0),
    -1,
    1
  );

  const sprint = Boolean(
    input.sprint || input.boost
  );

  const brake = Boolean(
    input.brake
  );

  const analogPower = Number.isFinite(
    input.power
  )
    ? clamp(input.power, 0, 1)
    : SKI_TECHNIQUES[technique].active
      ? 1
      : 0;

  return {

    technique,

    steer,

    sprint,

    brake,

    forward,

    power: brake ? 0 : analogPower,

    interact: Boolean(input.interact),

    cameraX: clamp(
      finite(input.cameraX),
      -1,
      1
    ),

    cameraY: clamp(
      finite(input.cameraY),
      -1,
      1
    ),

    source: String(
      input.source || 'unknown'
    )

  };

}


/* =========================================================
   09. TERRAIN & COURSE ENGINE
========================================================= */

export class SkiTerrainModel {

  constructor(world = null) {

    this.world = world;

    this.curvatureCache = new Map();

    this.surfaceOverride = null;

  }

  setWorld(world) {

    this.world = world;

    this.curvatureCache.clear();

  }

  getCourseLength() {

    return Math.max(
      0,
      finite(
        this.world?.course?.length ??
        this.world?.getCourseInfo?.()?.length,
        0
      )
    );

  }

  getTrackWidth() {

    return clamp(

      finite(
        this.world?.course?.width ??
        this.world?.getCourseInfo?.()?.width,
        SKIING_CONFIG.defaultTrackWidth
      ),

      2,

      30

    );

  }

  sample(distance, lane = 0) {

    if (!this.world?.sampleCourse) {

      return null;

    }

    return safeCall(

      this.world.sampleCourse.bind(this.world),

      finite(distance),

      finite(lane)

    ) || null;

  }

  getSlope(distance, lane = 0) {

    const sample = this.sample(
      distance,
      lane
    );

    return clamp(

      finite(sample?.slopePercent, 0),

      -SKIING_CONFIG.slopeLimit,

      SKIING_CONFIG.slopeLimit

    );

  }

  getCurvature(distance) {

    if (!this.world?.sampleCourse) {

      return 0;

    }

    const length = this.getCourseLength();

    const wrapped = wrapDistance(
      finite(distance),
      length
    );

    const resolution =
      SKIING_CONFIG.curvatureCacheResolution;

    const key = Math.floor(
      wrapped / resolution
    );

    if (this.curvatureCache.has(key)) {

      return this.curvatureCache.get(key);

    }

    const center = key * resolution;

    const delta =
      SKIING_CONFIG.curvatureSampleDistance;

    const a = this.sample(center - delta, 0);

    const b = this.sample(center + delta, 0);

    const ta = a?.tangent;

    const tb = b?.tangent;

    if (!ta || !tb) {

      return 0;

    }

    const lengthA = Math.hypot(
      ta.x,
      ta.z
    );

    const lengthB = Math.hypot(
      tb.x,
      tb.z
    );

    if (
      lengthA < 0.00001 ||
      lengthB < 0.00001
    ) {

      return 0;

    }

    const ax = ta.x / lengthA;

    const az = ta.z / lengthA;

    const bx = tb.x / lengthB;

    const bz = tb.z / lengthB;

    const dot = clamp(
      ax * bx + az * bz,
      -1,
      1
    );

    const cross =
      az * bx - ax * bz;

    const angle = Math.atan2(
      cross,
      dot
    );

    const curvature = angle / (
      delta * 2
    );

    if (
      this.curvatureCache.size >=
      SKIING_CONFIG.maxCurvatureCache
    ) {

      this.curvatureCache.clear();

    }

    this.curvatureCache.set(
      key,
      curvature
    );

    return curvature;

  }

  setSurfaceOverride(surface = null) {

    this.surfaceOverride = surface
      ? normalizeSnowSurface(surface)
      : null;

  }

  getSurface(state = {}) {

    const external =
      this.world?.getSurface?.() || {};

    const weather =
      this.world?.getEnvironmentInfo?.() || {};

    const type = normalizeSnowSurface(

      this.surfaceOverride ||

      state.surface?.type ||

      (
        typeof state.surface === 'string'
          ? state.surface
          : null
      ) ||

      external.type ||

      weather.weather ||

      'normal'

    );

    const profile = SKI_SURFACES[type];

    const modifier =
      state.surface?.gameModifiers ||
      external.gameModifiers ||
      {};

    return {

      type,

      label: profile.label,

      temperature: finite(
        state.surface?.temperature ??
        external.temperature ??
        weather.temperature,
        0
      ),

      glide: clamp(
        profile.glide *
        finite(modifier.glide, 1),
        0.5,
        1.5
      ),

      drag: clamp(
        profile.drag *
        finite(modifier.drag, 1),
        0.5,
        2
      ),

      grip: clamp(
        profile.grip *
        finite(modifier.grip, 1),
        0.5,
        1.5
      ),

      energy: clamp(
        profile.energy *
        finite(modifier.energy, 1),
        0.5,
        2
      )

    };

  }

  getTerrainState(state = {}) {

    const distance = finite(
      state.distance,
      0
    );

    const lane = finite(
      state.lane,
      0
    );

    const slope = clamp(

      finite(
        state.slope ??
        state.slopePercent,
        this.getSlope(distance, lane)
      ),

      -SKIING_CONFIG.slopeLimit,

      SKIING_CONFIG.slopeLimit

    );

    const curvature = finite(

      state.curvature,

      this.getCurvature(distance)

    );

    return {

      slope,

      curvature,

      surface: this.getSurface(state),

      trackWidth: this.getTrackWidth(),

      terrainType:

        slope > 1.5

          ? 'uphill'

          : slope < -1.5

            ? 'downhill'

            : 'flat'

    };

  }

  clear() {

    this.curvatureCache.clear();

  }

}


/* =========================================================
   10. EQUIPMENT PERFORMANCE ENGINE
========================================================= */

export class SkiEquipmentModel {

  constructor(options = {}) {

    this.player =
      options.player || null;

    this.life =
      options.life || null;

    this.race =
      options.race || null;

    this.equipmentProvider =
      options.equipmentProvider || null;

    this.conditionProvider =
      options.conditionProvider || null;

    this.customModifiers = new Map();

  }

  setPlayer(player) {

    this.player = player;

  }

  setLife(life) {

    this.life = life;

  }

  setRace(race) {

    this.race = race;

  }

  setEquipmentProvider(provider) {

    this.equipmentProvider =
      typeof provider === 'function'
        ? provider
        : null;

  }

  setConditionProvider(provider) {

    this.conditionProvider =
      typeof provider === 'function'
        ? provider
        : null;

  }

  registerGameModifiers(
    category,
    itemId,
    modifiers = {}
  ) {

    if (!EQUIPMENT_CATEGORIES.includes(category)) {

      return false;

    }

    if (!itemId) {

      return false;

    }

    this.customModifiers.set(

      equipmentKey(category, itemId),

      {

        speed: clamp(
          finite(modifiers.speed, 1),
          0.85,
          1.15
        ),

        acceleration: clamp(
          finite(modifiers.acceleration, 1),
          0.85,
          1.15
        ),

        glide: clamp(
          finite(modifiers.glide, 1),
          0.85,
          1.15
        ),

        control: clamp(
          finite(modifiers.control, 1),
          0.85,
          1.15
        ),

        energy: clamp(
          finite(modifiers.energy, 1),
          0.85,
          1.15
        )

      }

    );

    return true;

  }

  getActor(state = {}) {

    if (state.actor) {

      return state.actor;

    }

    if (state.player) {

      return this.player;

    }

    if (state.id !== undefined) {

      const competitor =
        this.race?.getCompetitor?.(
          state.id
        );

      return competitor?.actor || null;

    }

    return null;

  }

  getEquipment(state = {}) {

    if (
      state.equipment &&
      typeof state.equipment === 'object'
    ) {

      return state.equipment;

    }

    const supplied = safeCall(

      this.equipmentProvider,

      state.id,

      state

    );

    if (supplied) {

      return supplied;

    }

    return this.getActor(state)
      ?.getEquipment?.() || {};

  }

  getCondition(category, item, state) {

    const supplied = safeCall(

      this.conditionProvider,

      category,

      item,

      state

    );

    if (Number.isFinite(supplied)) {

      return clamp(supplied, 0, 100);

    }

    const explicit =
      state.equipmentCondition?.[category];

    if (Number.isFinite(explicit)) {

      return clamp(explicit, 0, 100);

    }

    if (state.player && item?.id) {

      const inventory =
        this.life?.economy?.inventory;

      const entry = inventory?.get?.(

        equipmentKey(category, item.id)

      );

      if (Number.isFinite(entry?.condition)) {

        return clamp(
          entry.condition,
          0,
          100
        );

      }

    }

    return clamp(

      finite(item?.condition, 100),

      0,

      100

    );

  }

  getItemModifiers(category, item) {

    const defaults =
      SKI_EQUIPMENT_DEFAULTS[category];

    const custom = item?.id
      ? this.customModifiers.get(

          equipmentKey(category, item.id)

        )
      : null;

    const metadata =
      item?.gameModifiers || {};

    const source = {

      ...defaults,

      ...metadata,

      ...custom

    };

    return {

      speed: clamp(
        finite(source.speed, 1),
        0.85,
        1.15
      ),

      acceleration: clamp(
        finite(source.acceleration, 1),
        0.85,
        1.15
      ),

      glide: clamp(
        finite(source.glide, 1),
        0.85,
        1.15
      ),

      control: clamp(
        finite(source.control, 1),
        0.85,
        1.15
      ),

      energy: clamp(
        finite(source.energy, 1),
        0.85,
        1.15
      )

    };

  }

  calculate(state = {}) {

    const equipment =
      this.getEquipment(state);

    const result = {

      speed: 1,

      acceleration: 1,

      glide: 1,

      control: 1,

      energy: 1,

      condition: 100,

      items: {}

    };

    let conditionTotal = 0;

    let itemCount = 0;

    const weights = {

      skis: 0.40,

      boots: 0.20,

      poles: 0.25,

      bindings: 0.15

    };

    for (const category of EQUIPMENT_CATEGORIES) {

      const item = equipment[category];

      if (!item) continue;

      const weight = weights[category];

      const modifiers =
        this.getItemModifiers(
          category,
          item
        );

      const condition =
        this.getCondition(
          category,
          item,
          state
        );

      const wear = (
        100 - condition
      ) / 100;

      result.speed += (

        modifiers.speed -
        1 -
        wear * 0.08

      ) * weight;

      result.acceleration += (

        modifiers.acceleration -
        1 -
        wear * 0.10

      ) * weight;

      result.glide += (

        modifiers.glide -
        1 -
        wear * 0.12

      ) * weight;

      result.control += (

        modifiers.control -
        1 -
        wear * 0.10

      ) * weight;

      result.energy += (

        modifiers.energy -
        1 +
        wear * 0.08

      ) * weight;

      result.items[category] = {

        id: item.id || null,

        brand: item.brand || null,

        model: item.model || null,

        condition,

        gameModifiers: modifiers

      };

      conditionTotal += condition;

      itemCount++;

    }

    result.condition = itemCount

      ? conditionTotal / itemCount

      : 100;

    result.speed = clamp(
      result.speed,
      0.75,
      1.15
    );

    result.acceleration = clamp(
      result.acceleration,
      0.70,
      1.20
    );

    result.glide = clamp(
      result.glide,
      0.70,
      1.20
    );

    result.control = clamp(
      result.control,
      0.70,
      1.20
    );

    result.energy = clamp(
      result.energy,
      0.85,
      1.30
    );

    return result;

  }

}


/* =========================================================
   11. VIRTUAL ENERGY ENGINE
========================================================= */

export class SkiEnergyModel {

  constructor() {

    this.enabled = true;

  }

  setEnabled(enabled) {

    this.enabled = Boolean(enabled);

  }

  getPerformanceFactor(energy) {

    if (!this.enabled) return 1;

    const ratio = clamp(
      energy,
      0,
      100
    ) / 100;

    return lerp(

      SKIING_CONFIG.minimumEnergyFactor,

      1,

      Math.sqrt(ratio)

    );

  }

  calculate(options = {}, dt = 1 / 60) {

    const current = clamp(

      finite(options.energy, 100),

      0,

      100

    );

    if (!this.enabled) {

      return {

        energy: 100,

        consumption: 0,

        recovery: 0,

        factor: 1

      };

    }

    const profile =
      options.profile ||
      SKI_TECHNIQUES.glide;

    const command =
      options.command ||
      normalizeSkiCommand();

    const surface =
      options.surface ||
      SKI_SURFACES.normal;

    const equipment =
      options.equipment || { energy: 1 };

    const difficulty =
      options.difficulty ||
      SKI_DIFFICULTIES.normal;

    const speed = Math.max(

      0,

      finite(options.speed)

    );

    const slope =
      finite(options.slope);

    const uphillFactor =
      1 + Math.max(0, slope) * 0.018;

    const speedFactor =
      0.85 + speed / 35;

    const sprintFactor =
      command.sprint

        ? SKIING_CONFIG.sprintEnergyMultiplier

        : 1;

    let consumption =

      profile.energyCost *

      speedFactor *

      uphillFactor *

      sprintFactor *

      surface.energy *

      equipment.energy *

      difficulty.energyCost *

      Math.max(0.25, command.power);

    if (command.brake) {

      consumption *= 0.25;

    }

    let recovery = 0;

    if (
      command.technique === 'glide' ||
      command.technique === 'tuck'
    ) {

      recovery = speed < 1

        ? 0.40

        : 0.12;

    }

    if (speed < 0.1 && !profile.active) {

      recovery = Math.max(
        recovery,
        0.60
      );

    }

    const energy = clamp(

      current +
      (recovery - consumption) * dt,

      0,

      100

    );

    return {

      energy,

      consumption,

      recovery,

      factor:
        this.getPerformanceFactor(energy)

    };

  }

}


/* =========================================================
   12. CORNERING & LANE ENGINE
========================================================= */

export class SkiCorneringModel {

  calculate(options = {}) {

    const speed = clamp(
      finite(options.speed),
      0,
      SKIING_CONFIG.maxSpeed
    );

    const curvature = clamp(
      finite(options.curvature),
      -0.5,
      0.5
    );

    const steer = clamp(
      finite(options.steer),
      -1,
      1
    );

    const surfaceGrip = clamp(
      finite(options.surfaceGrip, 1),
      0.5,
      1.5
    );

    const equipmentControl = clamp(
      finite(options.equipmentControl, 1),
      0.5,
      1.5
    );

    const techniqueControl = clamp(
      finite(options.techniqueControl, 1),
      0.5,
      1.5
    );

    const difficulty = clamp(
      finite(options.difficulty, 1),
      0.5,
      2
    );

    const grip = clamp(

      surfaceGrip *
      equipmentControl *
      techniqueControl,

      0.4,

      1.8

    );

    const curveLoad =

      Math.abs(curvature) *
      speed *
      speed;

    const allowedLoad =

      5.4 * grip;

    const excess = Math.max(

      0,

      curveLoad - allowedLoad

    );

    const cornerDrag = clamp(

      excess *
      0.17 *
      difficulty,

      0,

      3.5

    );

    const steeringDrag =

      Math.abs(steer) *

      speed *

      0.035 /

      grip;

    const curveSpeedLimit =

      Math.abs(curvature) > 0.00001

        ? Math.sqrt(

            allowedLoad /
            Math.abs(curvature)

          )

        : SKIING_CONFIG.maxSpeed;

    const visualLean = clamp(

      curvature *
      speed *
      speed *
      0.018 +

      steer * 0.10,

      -0.35,

      0.35

    );

    return {

      curvature,

      curveLoad,

      allowedLoad,

      grip,

      cornerDrag,

      steeringDrag,

      speedLimit: clamp(

        curveSpeedLimit,

        2,

        SKIING_CONFIG.maxSpeed

      ),

      steeringFactor: grip,

      visualLean,

      isCornering:
        Math.abs(curvature) > 0.008

    };

  }

  calculateLane(options = {}, dt = 1 / 60) {

    const width = clamp(

      finite(
        options.trackWidth,
        SKIING_CONFIG.defaultTrackWidth
      ),

      2,

      30

    );

    const limit = Math.max(

      0,

      width / 2 -
      SKIING_CONFIG.lanePadding

    );

    const lane = clamp(

      finite(options.lane),

      -limit,

      limit

    );

    const currentTarget = clamp(

      finite(
        options.targetLane,
        lane
      ),

      -limit,

      limit

    );

    const steer = clamp(

      finite(options.steer),

      -1,

      1

    );

    const control = clamp(

      finite(options.control, 1),

      0.4,

      1.8

    );

    const speed = clamp(

      finite(options.speed),

      0,

      SKIING_CONFIG.maxSpeed

    );

    const movementFactor = clamp(

      speed / 3,

      0.25,

      1

    );

    const targetLane = clamp(

      currentTarget +

      steer *

      SKIING_CONFIG.laneChangeSpeed *

      movementFactor *

      control *

      dt,

      -limit,

      limit

    );

    const nextLane = clamp(

      damp(

        lane,

        targetLane,

        SKIING_CONFIG.laneSmoothing,

        dt

      ),

      -limit,

      limit

    );

    return {

      lane: nextLane,

      targetLane,

      limit,

      nearEdge:
        Math.abs(nextLane) >= limit - 0.2

    };

  }

}


/* =========================================================
   13. MOVEMENT TELEMETRY

   Records virtual movement statistics.
========================================================= */

export class SkiTelemetry {

  constructor() {

    this.athletes = new Map();

    this.enabled = true;

  }

  getAthlete(id) {

    id = String(
      id || 'player'
    );

    if (!this.athletes.has(id)) {

      if (

        this.athletes.size >=
        SKIING_CONFIG.maxTelemetryAthletes

      ) {

        const oldest =
          this.athletes.keys().next().value;

        this.athletes.delete(oldest);

      }

      this.athletes.set(id, {

        id,

        elapsed: 0,

        distance: 0,

        maxSpeed: 0,

        speedIntegral: 0,

        lowestEnergy: 100,

        techniqueTime: {},

        terrainTime: {

          uphill: 0,

          flat: 0,

          downhill: 0

        },

        surfaceTime: {},

        techniqueChanges: 0,

        lastTechnique: null,

        sprintTime: 0,

        brakingTime: 0,

        corneringTime: 0,

        sampleTimer: 0,

        samples: []

      });

    }

    return this.athletes.get(id);

  }

  record(id, result, dt) {

    if (!this.enabled || dt <= 0) {

      return;

    }

    const row = this.getAthlete(id);

    row.elapsed += dt;

    row.distance += result.distanceDelta;

    row.maxSpeed = Math.max(

      row.maxSpeed,

      result.speed

    );

    row.speedIntegral +=

      result.speed * dt;

    row.lowestEnergy = Math.min(

      row.lowestEnergy,

      result.energy

    );

    const technique = result.technique;

    row.techniqueTime[technique] =

      (row.techniqueTime[technique] || 0) +

      dt;

    const terrainType =
      result.terrain.terrainType;

    row.terrainTime[terrainType] =

      (row.terrainTime[terrainType] || 0) +

      dt;

    const surfaceType =
      result.terrain.surface.type;

    row.surfaceTime[surfaceType] =

      (row.surfaceTime[surfaceType] || 0) +

      dt;

    if (

      row.lastTechnique !== null &&

      row.lastTechnique !== technique

    ) {

      row.techniqueChanges++;

    }

    row.lastTechnique = technique;

    if (result.command.sprint) {

      row.sprintTime += dt;

    }

    if (result.command.brake) {

      row.brakingTime += dt;

    }

    if (result.cornering.isCornering) {

      row.corneringTime += dt;

    }

    row.sampleTimer += dt;

    if (

      row.sampleTimer >=
      SKIING_CONFIG.telemetryInterval

    ) {

      row.sampleTimer %=

        SKIING_CONFIG.telemetryInterval;

      row.samples.push({

        time: round(row.elapsed),

        distance: round(result.distance),

        speed: round(result.speed),

        speedKmh: round(result.speed * 3.6),

        energy: round(result.energy),

        slope: round(result.terrain.slope),

        acceleration: round(
          result.acceleration
        ),

        technique,

        terrain: terrainType,

        surface: surfaceType

      });

      if (

        row.samples.length >
        SKIING_CONFIG.maxTelemetrySamples

      ) {

        row.samples.splice(

          0,

          row.samples.length -
          SKIING_CONFIG.maxTelemetrySamples

        );

      }

    }

  }

  getReport(id = 'player') {

    const row =
      this.athletes.get(String(id));

    if (!row) return null;

    const techniques = Object.entries(

      row.techniqueTime

    ).map(([technique, seconds]) => ({

      technique,

      label:
        SKI_TECHNIQUES[technique]?.name ||
        technique,

      seconds: round(seconds),

      percentage: row.elapsed > 0

        ? round(
            seconds / row.elapsed * 100
          )

        : 0

    }));

    techniques.sort(

      (a, b) => b.seconds - a.seconds

    );

    return {

      id: row.id,

      elapsed: round(row.elapsed),

      distance: round(row.distance),

      averageSpeed: row.elapsed > 0

        ? round(
            row.speedIntegral / row.elapsed
          )

        : 0,

      averageSpeedKmh: row.elapsed > 0

        ? round(

            row.speedIntegral /
            row.elapsed *
            3.6

          )

        : 0,

      maxSpeed: round(row.maxSpeed),

      maxSpeedKmh: round(
        row.maxSpeed * 3.6
      ),

      lowestEnergy: round(
        row.lowestEnergy
      ),

      techniqueChanges:
        row.techniqueChanges,

      techniqueUsage: techniques,

      terrainTime:
        copy(row.terrainTime),

      surfaceTime:
        copy(row.surfaceTime),

      sprintTime:
        round(row.sprintTime),

      brakingTime:
        round(row.brakingTime),

      corneringTime:
        round(row.corneringTime),

      samples:
        copy(row.samples),

      gameSimulation: true

    };

  }

  getAllReports() {

    return [...this.athletes.keys()]
      .map(id => this.getReport(id));

  }

  reset(id = null) {

    if (id === null) {

      this.athletes.clear();

    } else {

      this.athletes.delete(
        String(id)
      );

    }

  }

}


/* =========================================================
   14. MAIN SKIING ENGINE
========================================================= */

export class BWPSkiing {

  constructor(options = {}) {

    this.api =
      options.api || null;

    this.world =
      options.world || null;

    this.player =
      options.player ||
      options.race?.player ||
      null;

    this.race =
      options.race || null;

    this.life =
      options.life ||
      options.race?.life ||
      null;

    this.inputController =

      options.inputController ||

      options.input ||

      options.race?.inputController ||

      null;

    this.settings = {

      ...(this.api?.getSettings?.() || {}),

      ...(options.settings || {})

    };

    this.difficulty = normalizeDifficulty(

      options.difficulty ||

      this.settings.skiDifficulty ||

      'normal'

    );

    this.terrain =
      new SkiTerrainModel(this.world);

    this.equipment =
      new SkiEquipmentModel({

        player: this.player,

        life: this.life,

        race: this.race,

        equipmentProvider:
          options.equipmentProvider,

        conditionProvider:
          options.conditionProvider

      });

    this.energy =
      new SkiEnergyModel();

    this.cornering =
      new SkiCorneringModel();

    this.telemetry =
      new SkiTelemetry();

    this.results = new Map();

    this.standaloneStates = new Map();

    this.simulationTime = 0;

    this.initialized = false;

    this.disposed = false;

    this.paused = false;

    this.abortController =
      new AbortController();

    this.telemetry.enabled =
      options.telemetry !== false;

    this.energy.setEnabled(
      options.energyEnabled !== false
    );

    this.resetOnAssembly =
      options.resetOnAssembly !== false;

  }


  /* =======================================================
     15. INITIALIZATION
  ======================================================= */

  initialize() {

    if (
      this.initialized ||
      this.disposed
    ) {

      return this;

    }

    if (typeof document !== 'undefined') {

      const signal =
        this.abortController.signal;

      document.addEventListener(

        'bwp:settingschange',

        event => {

          this.applySettings(
            event.detail || {}
          );

        },

        { signal }

      );

      document.addEventListener(

        'bwp:race:assembly',

        event => {

          if (

            this.race?.id &&

            event.detail?.raceId &&

            this.race.id !== event.detail.raceId

          ) {

            return;

          }

          if (this.resetOnAssembly) {

            this.resetSession();

          }

        },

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

    if (this.race) {

      this.attachRace(this.race);

    }

    this.initialized = true;

    return this;

  }


  /* =======================================================
     16. EXISTING RACE.JS INTEGRATION

     race.js calls calculateGameMovement(state, dt).

     This module returns speed and energy.
     Race.js continues to own race distance, ranking,
     lap timing and actor animation synchronization.
  ======================================================= */

  attachRace(race) {

    if (!race) return false;

    this.race = race;

    race.skiing = this;

    if (race.world) {

      this.setWorld(race.world);

    }

    if (race.player) {

      this.setPlayer(race.player);

    }

    if (race.life) {

      this.setLife(race.life);

    }

    if (race.inputController) {

      this.setInputController(
        race.inputController
      );

    }

    this.equipment.setRace(race);

    return true;

  }

  detachRace() {

    if (this.race?.skiing === this) {

      this.race.skiing = null;

    }

    this.race = null;

    this.equipment.setRace(null);

  }

  setWorld(world) {

    this.world = world;

    this.terrain.setWorld(world);

  }

  setPlayer(player) {

    this.player = player;

    this.equipment.setPlayer(player);

  }

  setLife(life) {

    this.life = life;

    this.equipment.setLife(life);

  }

  setInputController(controller) {

    this.inputController =
      controller || null;

  }

  setDifficulty(difficulty) {

    this.difficulty = normalizeDifficulty(
      difficulty
    );

    return this.difficulty;

  }

  setSurface(surface) {

    this.terrain.setSurfaceOverride(
      surface
    );

  }

  setEnergyEnabled(enabled) {

    this.energy.setEnabled(enabled);

  }

  setTelemetryEnabled(enabled) {

    this.telemetry.enabled =
      Boolean(enabled);

  }


  /* =======================================================
     17. INPUT CONNECTION
  ======================================================= */

  sampleInput() {

    const input =

      this.inputController?.sample?.() ||

      {};

    return normalizeSkiCommand(input);

  }

  getCommand(input = null) {

    return input

      ? normalizeSkiCommand(input)

      : this.sampleInput();

  }

  getTechniqueProfile(technique) {

    return {

      ...SKI_TECHNIQUES[
        normalizeTechnique(technique)
      ]

    };

  }


  /* =======================================================
     18. GAME SLOPE MODIFIER
  ======================================================= */

  calculateSlopeEffect(
    slope,
    technique,
    difficulty
  ) {

    const profile =
      SKI_TECHNIQUES[
        normalizeTechnique(technique)
      ];

    const uphill = Math.max(
      0,
      slope
    );

    const downhill = Math.max(
      0,
      -slope
    );

    const uphillResistance =

      uphill *

      0.055 *

      difficulty.slopeEffect;

    const downhillAcceleration =

      downhill *

      0.062 *

      profile.downhillFactor *

      difficulty.slopeEffect;

    const uphillSpeedFactor = clamp(

      1 -

      uphill *

      (
        1 - profile.uphillFactor
      ) *

      0.045,

      0.45,

      1

    );

    const downhillSpeedFactor = clamp(

      1 +

      downhill *

      0.013 *

      profile.downhillFactor,

      1,

      1.30

    );

    return {

      uphillResistance,

      downhillAcceleration,

      uphillSpeedFactor,

      downhillSpeedFactor

    };

  }


  /* =======================================================
     19. GAME ACCELERATION & DRAG
  ======================================================= */

  calculateSpeed(options, dt) {

    const speed = clamp(

      finite(options.speed),

      0,

      SKIING_CONFIG.maxSpeed

    );

    const profile = options.profile;

    const command = options.command;

    const terrain = options.terrain;

    const equipment = options.equipment;

    const energyFactor = options.energyFactor;

    const difficulty = options.difficulty;

    const corner = options.corner;

    const ratingFactor =
      options.ratingFactor;

    const slope =
      this.calculateSlopeEffect(

        terrain.slope,

        command.technique,

        difficulty

      );

    const surface = terrain.surface;

    const isPropulsive =

      profile.active &&

      command.power > 0 &&

      !command.brake;

    const sprintFactor =

      command.sprint && isPropulsive

        ? SKIING_CONFIG.sprintMultiplier

        : 1;

    let targetSpeed =

      profile.maxSpeed *

      equipment.speed *

      surface.glide *

      energyFactor *

      ratingFactor *

      sprintFactor *

      slope.uphillSpeedFactor *

      slope.downhillSpeedFactor;

    targetSpeed = clamp(

      targetSpeed,

      0,

      SKIING_CONFIG.maxSpeed

    );

    const propulsion = isPropulsive

      ? profile.acceleration *

        command.power *

        equipment.acceleration *

        energyFactor *

        difficulty.acceleration *

        ratingFactor *

        (
          command.sprint
            ? 1.15
            : 1
        )

      : 0;

    const glideEfficiency = Math.max(

      0.35,

      profile.glideFactor *

      equipment.glide *

      surface.glide

    );

    const rollingDrag =

      SKIING_CONFIG.glideDeceleration *

      surface.drag /

      glideEfficiency;

    const airDrag =

      speed *

      speed *

      0.0023 /

      glideEfficiency;

    const totalResistance =

      rollingDrag +

      airDrag +

      slope.uphillResistance +

      corner.cornerDrag +

      corner.steeringDrag;

    const downhillForce =

      slope.downhillAcceleration *

      SKIING_CONFIG.gravityScale *

      2.4;

    let acceleration =

      propulsion +

      downhillForce -

      totalResistance;

    if (isPropulsive) {

      if (speed > targetSpeed) {

        const excess =
          speed - targetSpeed;

        acceleration = Math.min(

          acceleration,

          -excess * 1.1 -
          profile.deceleration * 0.20

        );

      } else {

        acceleration = Math.min(

          acceleration,

          (targetSpeed - speed) *
          2.8

        );

      }

    }

    if (command.brake) {

      acceleration =

        -SKIING_CONFIG.brakeDeceleration *

        (
          0.55 +
          surface.grip * 0.45
        ) -

        totalResistance +

        downhillForce * 0.25;

    }

    if (speed <= 0 && acceleration < 0) {

      acceleration = 0;

    }

    acceleration = clamp(

      acceleration,

      -12,

      6

    );

    let nextSpeed = clamp(

      speed + acceleration * dt,

      0,

      SKIING_CONFIG.maxSpeed

    );

    if (

      !isPropulsive &&

      !command.brake &&

      nextSpeed > targetSpeed

    ) {

      nextSpeed = moveToward(

        nextSpeed,

        targetSpeed,

        dt * 1.2

      );

    }

    if (command.brake && nextSpeed < 0.05) {

      nextSpeed = 0;

    }

    return {

      speed: nextSpeed,

      targetSpeed,

      acceleration:
        dt > 0

          ? (nextSpeed - speed) / dt

          : 0,

      propulsion,

      rollingDrag,

      airDrag,

      totalResistance,

      downhillForce,

      slope,

      isPropulsive

    };

  }


  /* =======================================================
     20. MAIN MOVEMENT CALCULATION

     Compatible with race/race.js v0.5.0.
  ======================================================= */

  calculateGameMovement(state = {}, dt = 1 / 60) {

    dt = clamp(

      finite(
        dt,
        SKIING_CONFIG.fixedStep
      ),

      0,

      SKIING_CONFIG.maxDelta

    );

    const id = String(

      state.id ||

      state.athleteId ||

      this.player?.profile?.id ||

      'player'

    );

    const command =
      normalizeSkiCommand(

        state.command ||

        state.input ||

        {

          technique: state.technique,

          steer: state.steer,

          sprint: state.sprint,

          brake: state.brake,

          forward: state.forward

        }

      );

    const profile =
      SKI_TECHNIQUES[command.technique];

    const speed = clamp(

      finite(state.speed),

      0,

      SKIING_CONFIG.maxSpeed

    );

    const distance = Math.max(

      0,

      finite(state.distance)

    );

    const currentEnergy = clamp(

      finite(

        state.energy ??

        state.stamina,

        SKIING_CONFIG.defaultEnergy

      ),

      0,

      100

    );

    const terrain =
      this.terrain.getTerrainState(state);

    const equipment =
      this.equipment.calculate(state);

    const difficulty =
      SKI_DIFFICULTIES[this.difficulty];

    const competitor =

      state.id !== undefined

        ? this.race?.getCompetitor?.(
            state.id
          )

        : null;

    const rating = clamp(

      finite(

        state.rating ??

        competitor?.rating,

        75

      ),

      0,

      100

    );

    const ratingFactor = state.player

      ? 1

      : 0.77 + rating / 350;

    const energyFactor =
      this.energy.getPerformanceFactor(
        currentEnergy
      );

    const corner =
      this.cornering.calculate({

        speed,

        curvature:
          terrain.curvature,

        steer:
          command.steer,

        surfaceGrip:
          terrain.surface.grip,

        equipmentControl:
          equipment.control,

        techniqueControl:
          profile.steeringFactor,

        difficulty:
          difficulty.cornerPenalty

      });

    const blocked =

      this.paused ||

      this.disposed ||

      state.paused === true ||

      state.rhythmActive === true ||

      (

        typeof state.status === 'string' &&

        ![
          'racing',
          'training',
          'active'
        ].includes(state.status)

      );

    const movement = blocked

      ? {

          speed: state.rhythmActive
            ? 0
            : speed,

          acceleration: 0,

          targetSpeed: speed,

          propulsion: 0,

          rollingDrag: 0,

          airDrag: 0,

          totalResistance: 0,

          downhillForce: 0,

          isPropulsive: false

        }

      : this.calculateSpeed({

          speed,

          profile,

          command,

          terrain,

          equipment,

          energyFactor,

          difficulty,

          corner,

          ratingFactor

        }, dt);

    const energy = blocked

      ? {

          energy: currentEnergy,

          consumption: 0,

          recovery: 0,

          factor: energyFactor

        }

      : this.energy.calculate({

          energy: currentEnergy,

          profile,

          command,

          surface: terrain.surface,

          equipment,

          difficulty,

          speed: movement.speed,

          slope: terrain.slope

        }, dt);

    const laneState = blocked

      ? {

          lane: finite(state.lane),

          targetLane: finite(

            state.targetLane,

            finite(state.lane)

          ),

          limit: Math.max(

            0,

            terrain.trackWidth / 2 -
            SKIING_CONFIG.lanePadding

          ),

          nearEdge: false

        }

      : this.cornering.calculateLane({

          lane: state.lane,

          targetLane: state.targetLane,

          steer: command.steer,

          speed: movement.speed,

          control:
            corner.steeringFactor,

          trackWidth:
            terrain.trackWidth

        }, dt);

    const distanceDelta = blocked

      ? 0

      : movement.speed * dt;

    const animation =
      this.calculateAnimation({

        command,

        speed: movement.speed,

        energy: energy.energy,

        corner,

        profile,

        slope: terrain.slope,

        blocked

      });

    const result = {

      id,

      player:
        Boolean(state.player),

      speed:
        movement.speed,

      speedKmh:
        movement.speed * 3.6,

      energy:
        energy.energy,

      stamina:
        energy.energy,

      acceleration:
        movement.acceleration,

      targetSpeed:
        movement.targetSpeed,

      distance:
        distance + distanceDelta,

      distanceDelta,

      lane:
        laneState.lane,

      targetLane:
        laneState.targetLane,

      technique:
        command.technique,

      terrain,

      equipment,

      cornering:
        corner,

      command,

      animation,

      physics: {

        propulsion:
          movement.propulsion,

        rollingDrag:
          movement.rollingDrag,

        airDrag:
          movement.airDrag,

        totalResistance:
          movement.totalResistance,

        downhillForce:
          movement.downhillForce,

        energyConsumption:
          energy.consumption,

        energyRecovery:
          energy.recovery,

        energyFactor:
          energy.factor,

        ratingFactor

      },

      blocked,

      gameSimulation: true

    };

    this.storeResult(
      id,
      result
    );

    if (!blocked) {

      this.telemetry.record(
        id,
        result,
        dt
      );

    }

    return result;

  }


  /* =======================================================
     21. ANIMATION PARAMETERS

     The existing BWPPlayer engine renders the character.
     This module supplies animation state information.
  ======================================================= */

  calculateAnimation(options = {}) {

    const profile =
      options.profile ||
      SKI_TECHNIQUES.glide;

    const command =
      options.command ||
      normalizeSkiCommand();

    const speed = clamp(

      finite(options.speed),

      0,

      SKIING_CONFIG.maxSpeed

    );

    const blocked =
      Boolean(options.blocked);

    const idle =
      blocked || speed < 0.05;

    const clip = idle

      ? 'IDLE'

      : profile.clip;

    let rate =

      profile.animationRate *

      clamp(

        speed /

        Math.max(
          1,
          profile.maxSpeed
        ),

        0.40,

        1.60

      );

    if (command.sprint) {

      rate *= 1.12;

    }

    if (

      command.technique === 'tuck' ||

      command.technique === 'glide'

    ) {

      rate = profile.animationRate;

    }

    if (idle) {

      rate = 1;

    }

    return {

      technique:
        command.technique,

      clip,

      playbackRate:
        rate,

      blendSpeed:
        SKIING_CONFIG.animationBlendSpeed,

      bodyLean: idle

        ? 0

        : profile.animationLean,

      cornerLean: idle

        ? 0

        : clamp(

            finite(
              options.corner?.visualLean
            ),

            -0.35,

            0.35

          ),

      cycle:
        profile.cycle,

      sprint:
        command.sprint && !idle,

      braking:
        command.brake,

      idle

    };

  }


  /* =======================================================
     22. STANDALONE CHARACTER MODE

     Optional alternative for practice / preview modes.

     Do not call this simultaneously with race.js actor
     updates for the same character.
  ======================================================= */

  applyAnimationToActor(actor, result, dt) {

    if (

      !actor ||

      !result ||

      typeof actor.updateRace !== 'function'

    ) {

      return false;

    }

    const currentMode = actor.mode;

    if (

      currentMode !== 'race' &&

      currentMode !== 'training'

    ) {

      actor.setMode?.('training');

    }

    actor.updateRace({

      distance:
        result.distance,

      lane:
        result.lane,

      speed:
        result.speed,

      stamina:
        result.energy,

      technique:
        result.technique,

      sprint:
        result.command.sprint,

      brake:
        result.command.brake

    }, dt);

    const animation = result.animation;

    if (
      typeof actor.setAnimationState === 'function'
    ) {

      safeCall(

        actor.setAnimationState.bind(actor),

        animation

      );

    }

    return true;

  }


  /* =======================================================
     23. STANDALONE SKI SESSION
  ======================================================= */

  createState(options = {}) {

    return {

      id: String(
        options.id ||
        this.player?.profile?.id ||
        'player'
      ),

      player:
        options.player !== false,

      status:
        'training',

      speed: clamp(

        finite(options.speed),

        0,

        SKIING_CONFIG.maxSpeed

      ),

      distance: Math.max(

        0,

        finite(options.distance)

      ),

      lane:
        finite(options.lane),

      targetLane:
        finite(
          options.targetLane,
          finite(options.lane)
        ),

      energy: clamp(

        finite(options.energy, 100),

        0,

        100

      ),

      technique:
        normalizeTechnique(
          options.technique
        ),

      rating: clamp(

        finite(options.rating, 75),

        0,

        100

      )

    };

  }

  startStandalone(options = {}) {

    const state =
      this.createState(options);

    this.standaloneStates.set(

      state.id,

      state

    );

    this.telemetry.reset(
      state.id
    );

    this.results.delete(
      state.id
    );

    this.emit(

      'standalone-start',

      {

        id: state.id

      }

    );

    return copy(state);

  }

  updateStandalone(
    dt,
    options = {}
  ) {

    if (
      this.disposed ||
      this.paused
    ) {

      return null;

    }

    /*
       Prevent duplicate movement when the main race
       engine is controlling the same skier.
    */

    if (this.race?.isActive?.()) {

      return null;

    }

    dt = clamp(

      finite(dt),

      0,

      SKIING_CONFIG.maxDelta

    );

    const actor =

      options.actor ||

      this.player;

    const id = String(

      options.id ||

      actor?.profile?.id ||

      'player'

    );

    let state =
      this.standaloneStates.get(id);

    if (!state) {

      state = this.createState({

        id,

        player: true,

        distance:
          actor?.distance || 0,

        lane:
          actor?.lane || 0,

        speed:
          actor?.speed || 0,

        energy:
          actor?.stamina ?? 100

      });

      this.standaloneStates.set(

        id,

        state

      );

    }

    const command = options.input

      ? normalizeSkiCommand(options.input)

      : this.sampleInput();

    const result =
      this.calculateGameMovement({

        ...state,

        actor,

        command

      }, dt);

    state.speed =
      result.speed;

    state.distance =
      result.distance;

    state.lane =
      result.lane;

    state.targetLane =
      result.targetLane;

    state.energy =
      result.energy;

    state.technique =
      result.technique;

    this.simulationTime += dt;

    if (options.driveActor !== false) {

      this.applyAnimationToActor(

        actor,

        result,

        dt

      );

    }

    return result;

  }

  stopStandalone(id = null) {

    if (id === null) {

      this.standaloneStates.clear();

    } else {

      this.standaloneStates.delete(

        String(id)

      );

    }

    this.emit(

      'standalone-stop',

      {

        id

      }

    );

  }


  /* =======================================================
     24. COURSE PROFILE & GAME ANALYSIS
  ======================================================= */

  getCourseProfile(sampleCount = 150) {

    const length =
      this.terrain.getCourseLength();

    if (length <= 0) {

      return [];

    }

    const count = Math.round(

      clamp(sampleCount, 10, 1000)

    );

    const rows = [];

    for (
      let i = 0;
      i <= count;
      i++
    ) {

      const distance =

        length * i / count;

      const sample =
        this.terrain.sample(
          distance,
          0
        );

      const slope = finite(

        sample?.slopePercent,

        0

      );

      const curvature =
        this.terrain.getCurvature(
          distance
        );

      rows.push({

        distance:
          round(distance),

        progress:
          i / count,

        elevation:
          round(

            finite(
              sample?.position?.y,
              0
            )

          ),

        slope:
          round(slope),

        curvature:
          round(curvature, 5),

        terrain:

          slope > 1.5

            ? 'uphill'

            : slope < -1.5

              ? 'downhill'

              : 'flat'

      });

    }

    return rows;

  }

  getCourseSummary(sampleCount = 150) {

    const rows =
      this.getCourseProfile(
        sampleCount
      );

    if (!rows.length) {

      return null;

    }

    let elevationGain = 0;

    let elevationLoss = 0;

    let uphillDistance = 0;

    let downhillDistance = 0;

    let flatDistance = 0;

    let maxSlope = -Infinity;

    let minSlope = Infinity;

    let maxCurvature = 0;

    for (
      let i = 0;
      i < rows.length;
      i++
    ) {

      const current = rows[i];

      maxSlope = Math.max(

        maxSlope,

        current.slope

      );

      minSlope = Math.min(

        minSlope,

        current.slope

      );

      maxCurvature = Math.max(

        maxCurvature,

        Math.abs(
          current.curvature
        )

      );

      if (i === 0) continue;

      const previous = rows[i - 1];

      const deltaHeight =

        current.elevation -
        previous.elevation;

      const deltaDistance =

        current.distance -
        previous.distance;

      if (deltaHeight > 0) {

        elevationGain += deltaHeight;

      } else {

        elevationLoss +=
          Math.abs(deltaHeight);

      }

      if (current.terrain === 'uphill') {

        uphillDistance += deltaDistance;

      } else if (
        current.terrain === 'downhill'
      ) {

        downhillDistance += deltaDistance;

      } else {

        flatDistance += deltaDistance;

      }

    }

    return {

      courseLength:
        this.terrain.getCourseLength(),

      elevationGain:
        round(elevationGain),

      elevationLoss:
        round(elevationLoss),

      uphillDistance:
        round(uphillDistance),

      downhillDistance:
        round(downhillDistance),

      flatDistance:
        round(flatDistance),

      maxUphill:
        round(Math.max(0, maxSlope)),

      maxDownhill:
        round(Math.min(0, minSlope)),

      maxCurvature:
        round(maxCurvature, 5),

      samples:
        rows

    };

  }


  /* =======================================================
     25. GAME MOVEMENT RESULT CACHE
  ======================================================= */

  storeResult(id, result) {

    id = String(id);

    if (

      !this.results.has(id) &&

      this.results.size >=
      SKIING_CONFIG.maxTelemetryAthletes

    ) {

      const oldest =
        this.results.keys().next().value;

      this.results.delete(
        oldest
      );

    }

    this.results.set(

      id,

      result

    );

  }

  getLastResult(id = null) {

    const athleteId = String(

      id ||

      this.player?.profile?.id ||

      'player'

    );

    const result =
      this.results.get(athleteId);

    return result

      ? copy(result)

      : null;

  }

  getAllMovementResults() {

    return [...this.results.values()]
      .map(copy);

  }

  getMovementReport(id = null) {

    return this.telemetry.getReport(

      id ||

      this.player?.profile?.id ||

      'player'

    );

  }

  getAllMovementReports() {

    return this.telemetry.getAllReports();

  }


  /* =======================================================
     26. TECHNIQUE STATISTICS
  ======================================================= */

  getTechniqueStatistics(id = null) {

    const report =
      this.getMovementReport(id);

    if (!report) {

      return [];

    }

    const total = report.elapsed;

    return Object.values(
      SKI_TECHNIQUES
    ).map(profile => {

      const used =
        report.techniqueUsage.find(

          row =>
            row.technique === profile.id

        );

      const seconds =
        used?.seconds || 0;

      return {

        id: profile.id,

        name: profile.name,

        label: profile.label,

        clip: profile.clip,

        seconds,

        percentage: total > 0

          ? round(
              seconds / total * 100
            )

          : 0

      };

    });

  }


  /* =======================================================
     27. EQUIPMENT PERFORMANCE REPORT
  ======================================================= */

  getEquipmentPerformance(state = {}) {

    const profile =
      this.equipment.calculate({

        player: true,

        ...state

      });

    return {

      condition:
        round(profile.condition),

      gameSpeedIndex:
        round(profile.speed * 100),

      gameAccelerationIndex:
        round(profile.acceleration * 100),

      gameGlideIndex:
        round(profile.glide * 100),

      gameControlIndex:
        round(profile.control * 100),

      gameEnergyIndex:
        round(profile.energy * 100),

      items:
        copy(profile.items),

      gameSimulation: true

    };

  }

  registerEquipmentModifiers(

    category,

    itemId,

    modifiers

  ) {

    return this.equipment
      .registerGameModifiers(

        category,

        itemId,

        modifiers

      );

  }


  /* =======================================================
     28. HUD CONNECTION
  ======================================================= */

  updateHUD(id = null) {

    if (typeof document === 'undefined') {

      return false;

    }

    const result =
      this.getLastResult(id);

    if (!result) {

      return false;

    }

    const set = (elementId, value) => {

      const element =
        document.getElementById(
          elementId
        );

      if (element) {

        element.textContent =
          String(value);

      }

    };

    set(

      'hud-speed',

      `${result.speedKmh.toFixed(1)} km/h`

    );

    set(

      'hud-technique',

      SKI_TECHNIQUES[
        result.technique
      ].name

    );

    set(

      'hud-slope',

      `${result.terrain.slope.toFixed(1)}%`

    );

    set(

      'hud-surface',

      result.terrain.surface.label

    );

    set(

      'hud-acceleration',

      `${result.acceleration.toFixed(2)} m/s²`

    );

    set(

      'hud-equipment-condition',

      `${Math.round(
        result.equipment.condition
      )}%`

    );

    const stamina =
      document.getElementById(
        'hud-stamina'
      );

    if (stamina) {

      stamina.value =
        result.energy;

    }

    return true;

  }


  /* =======================================================
     29. GAME STATE EXPORT
  ======================================================= */

  getState() {

    return {

      format:
        'BWP_SKIING_STATE',

      version:
        1,

      difficulty:
        this.difficulty,

      energyEnabled:
        this.energy.enabled,

      telemetryEnabled:
        this.telemetry.enabled,

      surfaceOverride:
        this.terrain.surfaceOverride,

      simulationTime:
        this.simulationTime,

      standaloneStates:

        copy(
          [...this.standaloneStates.values()]
        )

    };

  }

  restoreState(state = {}) {

    if (

      state.format !== 'BWP_SKIING_STATE' ||

      state.version !== 1

    ) {

      return false;

    }

    this.difficulty =
      normalizeDifficulty(
        state.difficulty
      );

    this.energy.setEnabled(

      state.energyEnabled !== false

    );

    this.telemetry.enabled =

      state.telemetryEnabled !== false;

    this.terrain.setSurfaceOverride(

      state.surfaceOverride || null

    );

    this.simulationTime = Math.max(

      0,

      finite(state.simulationTime)

    );

    this.standaloneStates.clear();

    if (Array.isArray(state.standaloneStates)) {

      for (const row of state.standaloneStates
        .slice(0, 128)) {

        if (!row?.id) continue;

        const restored =
          this.createState(row);

        this.standaloneStates.set(

          restored.id,

          restored

        );

      }

    }

    return true;

  }


  /* =======================================================
     30. SETTINGS & PAUSE
  ======================================================= */

  applySettings(settings = {}) {

    this.settings = {

      ...this.settings,

      ...settings

    };

    if (settings.skiDifficulty !== undefined) {

      this.setDifficulty(
        settings.skiDifficulty
      );

    }

    if (settings.skiEnergy !== undefined) {

      this.energy.setEnabled(

        settings.skiEnergy !== false

      );

    }

    if (settings.skiTelemetry !== undefined) {

      this.telemetry.enabled =

        settings.skiTelemetry !== false;

    }

  }

  setPaused(paused) {

    this.paused =
      Boolean(paused);

    this.inputController?.reset?.();

  }

  pause() {

    this.setPaused(true);

  }

  resume() {

    this.setPaused(false);

  }


  /* =======================================================
     31. ACTION ROUTER
  ======================================================= */

  handleAction(action, context = {}) {

    switch (action) {

      case 'ski-pause':

        this.pause();

        return true;

      case 'ski-resume':

        this.resume();

        return true;

      case 'ski-difficulty':

        this.setDifficulty(

          context.dataset?.difficulty

        );

        return true;

      case 'ski-surface':

        this.setSurface(

          context.dataset?.surface

        );

        return true;

      case 'ski-reset':

        this.resetSession();

        return true;

      default:

        return false;

    }

  }


  /* =======================================================
     32. EVENT DISPATCHER
  ======================================================= */

  emit(type, detail = {}) {

    if (typeof document === 'undefined') {

      return;

    }

    document.dispatchEvent(

      new CustomEvent(

        `bwp:skiing:${type}`,

        {

          detail

        }

      )

    );

  }


  /* =======================================================
     33. DEBUG & DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    const playerId = String(

      this.player?.profile?.id ||

      'player'

    );

    const result =
      this.getLastResult(playerId);

    return {

      version:
        SKIING_CONFIG.version,

      initialized:
        this.initialized,

      disposed:
        this.disposed,

      paused:
        this.paused,

      difficulty:
        this.difficulty,

      techniqueCount:

        Object.keys(
          SKI_TECHNIQUES
        ).length,

      surfaceCount:

        Object.keys(
          SKI_SURFACES
        ).length,

      courseLength:
        this.terrain.getCourseLength(),

      trackWidth:
        this.terrain.getTrackWidth(),

      surfaceOverride:
        this.terrain.surfaceOverride,

      energyEnabled:
        this.energy.enabled,

      telemetryEnabled:
        this.telemetry.enabled,

      trackedAthletes:
        this.telemetry.athletes.size,

      cachedResults:
        this.results.size,

      standaloneSessions:
        this.standaloneStates.size,

      curvatureCache:
        this.terrain.curvatureCache.size,

      customEquipmentModifiers:
        this.equipment.customModifiers.size,

      integrations: {

        world:
          Boolean(this.world),

        player:
          Boolean(this.player),

        race:
          Boolean(this.race),

        life:
          Boolean(this.life),

        input:
          Boolean(this.inputController)

      },

      playerMovement: result

        ? {

            speed:
              result.speed,

            speedKmh:
              result.speedKmh,

            energy:
              result.energy,

            technique:
              result.technique,

            slope:
              result.terrain.slope,

            surface:
              result.terrain.surface.type,

            acceleration:
              result.acceleration,

            equipmentCondition:
              result.equipment.condition

          }

        : null

    };

  }


  /* =======================================================
     34. RESET SESSION
  ======================================================= */

  resetSession() {

    this.results.clear();

    this.standaloneStates.clear();

    this.telemetry.reset();

    this.terrain.clear();

    this.simulationTime = 0;

    this.paused = false;

    this.inputController?.reset?.();

    this.emit('session-reset');

  }


  /* =======================================================
     35. RESOURCE CLEANUP
  ======================================================= */

  dispose() {

    if (this.disposed) {

      return;

    }

    this.abortController.abort();

    this.detachRace();

    this.results.clear();

    this.standaloneStates.clear();

    this.telemetry.reset();

    this.terrain.clear();

    this.equipment.customModifiers.clear();

    this.equipment.setPlayer(null);

    this.equipment.setLife(null);

    this.equipment.setRace(null);

    this.equipment.setEquipmentProvider(null);

    this.equipment.setConditionProvider(null);

    this.world = null;

    this.player = null;

    this.life = null;

    this.inputController = null;

    this.terrain.setWorld(null);

    this.initialized = false;

    this.disposed = true;

  }

}


/* =========================================================
   36. PUBLIC FACTORIES
========================================================= */

export function createSkiing(options = {}) {

  const skiing = new BWPSkiing(options);

  try {

    return skiing.initialize();

  } catch (error) {

    skiing.dispose();

    throw error;

  }

}


export function createSkiingEngine(options = {}) {

  return createSkiing(options);

}


export function createSkiPhysics(options = {}) {

  return createSkiing(options);

}


/* =========================================================
   37. PUBLIC TECHNIQUE API
========================================================= */

export function getSkiTechniques() {

  return Object.values(
    SKI_TECHNIQUES
  ).map(profile => ({

    ...profile

  }));

}


export function getSkiTechnique(id) {

  return {

    ...SKI_TECHNIQUES[
      normalizeTechnique(id)
    ]

  };

}


export function getSkiSurfaces() {

  return Object.entries(
    SKI_SURFACES
  ).map(([id, profile]) => ({

    id,

    ...profile

  }));

}


export function getSkiDifficulties() {

  return Object.entries(
    SKI_DIFFICULTIES
  ).map(([id, profile]) => ({

    id,

    ...profile

  }));

}


/* =========================================================
   38. DEFAULT EXPORT
========================================================= */

export default createSkiing;


/* =========================================================
   BIATHLON WORLD PRO

   MASTER YOUR GAME.
   MASTER YOUR TECHNIQUE.
   CREATE YOUR LEGACY.

   END OF FILE 17 / 37
========================================================= */
