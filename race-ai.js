
/* =========================================================
   BIATHLON WORLD PRO
   FILE 18 / 37 - race/race-ai.js

   WORLD ATHLETE AI ENGINE PRO

   FICTIONAL WORLD ATHLETES
   MALE & FEMALE ROSTERS
   ATHLETE ATTRIBUTES
   PERSONALITY SYSTEM
   WORLD CLASS ATHLETES
   RIVALRY SYSTEM
   AUTOMATIC SKI TECHNIQUES
   VIRTUAL RACE STRATEGY
   ENERGY MANAGEMENT
   OVERTAKING
   CORNERING
   TEAM RELAY STRATEGY
   AI DIFFICULTY
   ORIGINAL EQUIPMENT BRANDS
   BRAND CONTRACTS & TRANSFERS
   SEASON DEVELOPMENT
   CAREER STATISTICS
   RACE ENGINE INTEGRATION

   VERSION: 0.6.0

   All athletes, ratings, contracts and performance
   parameters are fictional game data.
========================================================= */


/* =========================================================
   01. CONFIGURATION
========================================================= */

export const RACE_AI_CONFIG = Object.freeze({

  version: '0.6.0',

  seed: 2027,

  maxCompetitors: 48,

  maxAthletes: 2000,

  decisionInterval: 0.4,

  laneDecisionInterval: 0.65,

  maxSprintDuration: 8,

  sprintCooldown: 12,

  minimumTechniqueDuration: 1.4,

  defaultDifficulty: 'normal',

  defaultSeason: 2027,

  maxHistory: 1000,

  maxRivalries: 2000,

  maxDelta: 0.1,

  lanePadding: 0.5,

  maxBrandContractYears: 5

});


/* =========================================================
   02. GAME DIFFICULTY
========================================================= */

export const AI_DIFFICULTIES = Object.freeze({

  rookie: {
    label: 'ROOKIE',
    korean: '입문',
    ratingModifier: -22,
    decisionInterval: 1.25,
    mistakeChance: 0.22,
    aggression: 0.50,
    consistency: 0.65,
    sprintChance: 0.35
  },

  normal: {
    label: 'NORMAL',
    korean: '일반',
    ratingModifier: -8,
    decisionInterval: 0.75,
    mistakeChance: 0.12,
    aggression: 0.75,
    consistency: 0.80,
    sprintChance: 0.65
  },

  professional: {
    label: 'PROFESSIONAL',
    korean: '프로',
    ratingModifier: 0,
    decisionInterval: 0.50,
    mistakeChance: 0.06,
    aggression: 0.90,
    consistency: 0.90,
    sprintChance: 0.82
  },

  elite: {
    label: 'ELITE',
    korean: '엘리트',
    ratingModifier: 5,
    decisionInterval: 0.35,
    mistakeChance: 0.025,
    aggression: 1.05,
    consistency: 0.96,
    sprintChance: 0.94
  },

  legend: {
    label: 'LEGEND',
    korean: '레전드',
    ratingModifier: 9,
    decisionInterval: 0.25,
    mistakeChance: 0.01,
    aggression: 1.20,
    consistency: 0.99,
    sprintChance: 1
  }

});


/* =========================================================
   03. FICTIONAL ATHLETE PERSONALITIES
========================================================= */

export const AI_PERSONALITIES = Object.freeze({

  calm: {
    label: '침착형',
    aggression: 0.65,
    confidence: 0.85,
    consistency: 0.98,
    rivalry: 0.65,
    risk: 0.30
  },

  aggressive: {
    label: '공격형',
    aggression: 1.25,
    confidence: 0.95,
    consistency: 0.78,
    rivalry: 1.20,
    risk: 0.80
  },

  analytical: {
    label: '분석형',
    aggression: 0.80,
    confidence: 0.90,
    consistency: 0.96,
    rivalry: 0.75,
    risk: 0.35
  },

  competitive: {
    label: '승부욕형',
    aggression: 1.15,
    confidence: 0.95,
    consistency: 0.90,
    rivalry: 1.30,
    risk: 0.65
  },

  patient: {
    label: '인내형',
    aggression: 0.60,
    confidence: 0.80,
    consistency: 0.95,
    rivalry: 0.60,
    risk: 0.25
  },

  adaptable: {
    label: '적응형',
    aggression: 0.95,
    confidence: 0.90,
    consistency: 0.93,
    rivalry: 0.85,
    risk: 0.50
  },

  energetic: {
    label: '활동형',
    aggression: 1.10,
    confidence: 0.92,
    consistency: 0.85,
    rivalry: 1.05,
    risk: 0.65
  },

  leader: {
    label: '팀 리더형',
    aggression: 0.90,
    confidence: 0.98,
    consistency: 0.95,
    rivalry: 0.85,
    risk: 0.40
  }

});


/* =========================================================
   04. FICTIONAL GAME RACING STYLES
========================================================= */

export const AI_RACING_STYLES = Object.freeze({

  allRounder: {
    label: '종합형',
    early: 0.98,
    middle: 1,
    late: 1.04,
    sprintBias: 1,
    energyReserve: 20
  },

  speedster: {
    label: '스피드형',
    early: 1.04,
    middle: 1.02,
    late: 1.06,
    sprintBias: 1.25,
    energyReserve: 18
  },

  endurance: {
    label: '지구력형',
    early: 0.94,
    middle: 0.98,
    late: 1.08,
    sprintBias: 0.85,
    energyReserve: 30
  },

  technical: {
    label: '기술형',
    early: 0.98,
    middle: 1.03,
    late: 1.02,
    sprintBias: 0.90,
    energyReserve: 24
  },

  finisher: {
    label: '후반 집중형',
    early: 0.91,
    middle: 0.98,
    late: 1.12,
    sprintBias: 1.30,
    energyReserve: 35
  },

  strategist: {
    label: '경기 운영형',
    early: 0.95,
    middle: 1,
    late: 1.07,
    sprintBias: 1,
    energyReserve: 28
  },

  challenger: {
    label: '도전형',
    early: 1.06,
    middle: 1.03,
    late: 0.98,
    sprintBias: 1.20,
    energyReserve: 16
  },

  teamPlayer: {
    label: '팀 경기형',
    early: 0.98,
    middle: 1.01,
    late: 1.04,
    sprintBias: 0.95,
    energyReserve: 25
  }

});


/* =========================================================
   05. ORIGINAL FICTIONAL BRANDS

   Working names for the fictional game universe.
========================================================= */

export const AI_BRANDS = Object.freeze({

  NORDVEX: {
    name: 'NORDVEX',
    primary: '#141E2B',
    accent: '#69C5F5',
    categories: ['skis', 'boots', 'bindings']
  },

  ALPENIX: {
    name: 'ALPENIX',
    primary: '#182D55',
    accent: '#D6B66B',
    categories: ['skis', 'boots', 'poles']
  },

  VELTRION: {
    name: 'VELTRION',
    primary: '#EDF4FA',
    accent: '#2465CC',
    categories: ['skis', 'boots', 'bindings']
  },

  FROSTERRA: {
    name: 'FROSTERRA',
    primary: '#161C23',
    accent: '#5EE2BF',
    categories: ['skis', 'poles', 'bindings']
  },

  'SILVER PEAK': {
    name: 'SILVER PEAK',
    primary: '#ADB7C8',
    accent: '#8058C5',
    categories: ['boots', 'poles', 'goggles', 'gloves']
  },

  GLACIOR: {
    name: 'GLACIOR',
    primary: '#F1F4FA',
    accent: '#F18B36',
    categories: ['skis', 'poles', 'goggles']
  },

  ARCTELIS: {
    name: 'ARCTELIS',
    primary: '#214B40',
    accent: '#C9D4DD',
    categories: ['boots', 'bindings', 'gloves']
  },

  POLARIX: {
    name: 'POLARIX',
    primary: '#20242D',
    accent: '#E56CA4',
    categories: ['poles', 'goggles', 'gloves']
  }

});


export const AI_EQUIPMENT_CATEGORIES = Object.freeze([
  'skis',
  'boots',
  'poles',
  'bindings',
  'goggles',
  'gloves'
]);


/* =========================================================
   06. NATIONAL TEAM DATABASE
========================================================= */

export const AI_COUNTRIES = Object.freeze({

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
  AUS: '호주'

});


/* =========================================================
   07. ORIGINAL FICTIONAL ATHLETE NAMES

   Two male and two female characters per country.

   Total base database: 96 fictional athletes.
========================================================= */

const ATHLETE_NAMES = {

  KOR: {
    male: ['강시현', '서태윤'],
    female: ['윤서린', '한유진']
  },

  NOR: {
    male: ['Elias Vinter', 'Mikkel Frostvik'],
    female: ['Nora Solheim', 'Ingrid Vardal']
  },

  FRA: {
    male: ['Mathieu Valmont', 'Julien Ardent'],
    female: ['Camille Varenne', 'Elise Montclair']
  },

  SWE: {
    male: ['Viktor Lindberg', 'Albin Nordahl'],
    female: ['Freja Lindholm', 'Astrid Ekstrand']
  },

  GER: {
    male: ['Leon Falkner', 'Niklas Bergwald'],
    female: ['Lena Falkenberg', 'Mila Steinwald']
  },

  ITA: {
    male: ['Matteo Bellari', 'Lorenzo Valdini'],
    female: ['Sofia Montieri', 'Giulia Bellora']
  },

  FIN: {
    male: ['Eero Talvinen', 'Aapo Luminen'],
    female: ['Aino Metsala', 'Helmi Talvik']
  },

  AUT: {
    male: ['Felix Albrecht', 'Tobias Steinbach'],
    female: ['Clara Alpenberg', 'Anna Wintertal']
  },

  SUI: {
    male: ['Noah Valberg', 'Luca Felsmann'],
    female: ['Lea Schneeberg', 'Mara Vallon']
  },

  CZE: {
    male: ['Adam Severin', 'Tomas Horal'],
    female: ['Eliska Vetrana', 'Nina Horava']
  },

  JPN: {
    male: ['Haruki Aoyama', 'Ren Shirakawa'],
    female: ['Mio Yukihara', 'Yuna Aozora']
  },

  USA: {
    male: ['Ryan Northwood', 'Ethan Silverton'],
    female: ['Avery Snowfield', 'Emma Westfall']
  },

  CAN: {
    male: ['Owen Frostwell', 'Liam Northvale'],
    female: ['Chloe Winterwood', 'Sophie Snowbrook']
  },

  POL: {
    male: ['Kamil Wysock', 'Adrian Lesnar'],
    female: ['Maja Sniezna', 'Lena Wislana']
  },

  EST: {
    male: ['Martin Talvik', 'Erik Lumaar'],
    female: ['Liis Merela', 'Kaisa Talver']
  },

  LAT: {
    male: ['Arturs Silvans', 'Kristaps Veltis'],
    female: ['Elina Ziemele', 'Marta Silava']
  },

  LTU: {
    male: ['Matas Sniegis', 'Lukas Vaitelis'],
    female: ['Ieva Sniegina', 'Austeja Vetra']
  },

  UKR: {
    male: ['Marko Zoryan', 'Andriy Snihov'],
    female: ['Olena Zorina', 'Iryna Snihova']
  },

  SLO: {
    male: ['Luka Planin', 'Jan Zimnik'],
    female: ['Nika Planina', 'Eva Zimara']
  },

  SVK: {
    male: ['Matej Horanik', 'Adam Zimor'],
    female: ['Nina Horalova', 'Ema Snehova']
  },

  BEL: {
    male: ['Louis Verdan', 'Thomas Clairmont'],
    female: ['Emma Verdan', 'Julie Vanmeer']
  },

  ROU: {
    male: ['Andrei Munteanu', 'Matei Frunzar'],
    female: ['Elena Muntara', 'Ioana Nivara']
  },

  KAZ: {
    male: ['Arman Altaris', 'Daniyar Nurvek'],
    female: ['Amina Altara', 'Dana Nurai']
  },

  AUS: {
    male: ['Oliver Snowvale', 'Jack Frostmere'],
    female: ['Isla Northlake', 'Ruby Silvervale']
  }

};


/* =========================================================
   08. WORLD CLASS ATHLETES

   Fictional star characters.
========================================================= */

const STAR_OVERRIDES = {

  'Elias Vinter': {
    overall: 98,
    style: 'allRounder',
    personality: 'calm'
  },

  'Mathieu Valmont': {
    overall: 96,
    style: 'strategist',
    personality: 'analytical'
  },

  'Viktor Lindberg': {
    overall: 95,
    style: 'speedster',
    personality: 'competitive'
  },

  'Leon Falkner': {
    overall: 93,
    style: 'technical',
    personality: 'calm'
  },

  'Matteo Bellari': {
    overall: 92,
    style: 'finisher',
    personality: 'patient'
  },

  'Haruki Aoyama': {
    overall: 89,
    style: 'technical',
    personality: 'analytical'
  },

  '강시현': {
    overall: 90,
    style: 'challenger',
    personality: 'competitive'
  },

  'Nora Solheim': {
    overall: 98,
    style: 'allRounder',
    personality: 'leader'
  },

  'Camille Varenne': {
    overall: 97,
    style: 'strategist',
    personality: 'analytical'
  },

  'Freja Lindholm': {
    overall: 95,
    style: 'speedster',
    personality: 'competitive'
  },

  'Lena Falkenberg': {
    overall: 94,
    style: 'endurance',
    personality: 'patient'
  },

  'Sofia Montieri': {
    overall: 92,
    style: 'finisher',
    personality: 'adaptable'
  },

  'Mio Yukihara': {
    overall: 89,
    style: 'technical',
    personality: 'calm'
  },

  '윤서린': {
    overall: 91,
    style: 'allRounder',
    personality: 'leader'
  }

};


/* =========================================================
   09. UTILITY FUNCTIONS
========================================================= */

const clamp = (value, min, max) => {

  const n = Number(value);

  return Number.isFinite(n)
    ? Math.max(min, Math.min(max, n))
    : min;

};

const finite = (value, fallback = 0) => {

  if (value === undefined || value === null) {
    return fallback;
  }

  const n = Number(value);

  return Number.isFinite(n)
    ? n
    : fallback;

};

const copy = value =>
  JSON.parse(JSON.stringify(value));

const round = (value, digits = 2) => {

  const m = 10 ** digits;

  return Math.round(value * m) / m;

};

const own = (object, key) =>
  Object.hasOwn(object, key);

const mean = values =>
  values.length
    ? values.reduce((sum, n) => sum + n, 0) /
      values.length
    : 0;

function boundedPush(array, value, max) {

  array.push(value);

  if (array.length > max) {

    array.splice(
      0,
      array.length - max
    );
  }
}

function hash(value) {

  let result = 2166136261;

  for (const character of String(value)) {

    result ^= character.charCodeAt(0);

    result = Math.imul(result, 16777619);
  }

  return result >>> 0;
}

function createRandom(seed) {

  let state = seed >>> 0;

  return () => {

    state = (
      Math.imul(state, 1664525) + 1013904223
    ) >>> 0;

    return state / 4294967296;
  };
}

function pick(items, random) {

  if (!items.length) return null;

  return items[
    Math.floor(random() * items.length)
  ];
}

function normalizeGender(value) {

  const key = String(value || '')
    .toLowerCase();

  return ['female', 'women', 'woman', 'f'].includes(key)
    ? 'female'
    : 'male';
}

function normalizeDifficulty(value) {

  const aliases = {
    easy: 'rookie',
    beginner: 'rookie',
    hard: 'professional',
    expert: 'elite',
    simulation: 'legend'
  };

  const key = String(value || 'normal')
    .toLowerCase();

  const normalized = own(aliases, key)
    ? aliases[key]
    : key;

  return own(AI_DIFFICULTIES, normalized)
    ? normalized
    : 'normal';
}

function normalizeBrand(value) {

  return String(value || '')
    .trim()
    .toUpperCase();
}

function isOriginalBrand(value) {

  return own(
    AI_BRANDS,
    normalizeBrand(value)
  );
}

function safeCall(fn, ...args) {

  if (typeof fn !== 'function') {
    return undefined;
  }

  try {

    return fn(...args);

  } catch (error) {

    console.warn('[BWP RACE AI]', error);

    return undefined;
  }
}

function getWrappedGap(a, b, length) {

  let delta = a - b;

  if (length > 0) {

    delta = (
      (delta + length / 2) % length +
      length
    ) % length - length / 2;
  }

  return delta;
}

function normalizeSeason(value, fallback = 2027) {

  const match = String(value ?? '')
    .match(/^\d{4}/);

  if (!match) return fallback;

  return Math.round(
    clamp(Number(match[0]), 1900, 2200)
  );
}


/* =========================================================
   10. ATHLETE ATTRIBUTE ENGINE
========================================================= */

export class AIAttributes {

  constructor(options = {}, random = Math.random) {

    const base = clamp(
      finite(options.overall, 75),
      40,
      99
    );

    const variation = () =>
      (random() - 0.5) * 14;

    const stat = key =>
      Math.round(
        clamp(
          finite(options[key], base + variation()),
          35,
          99
        )
      );

    this.speed = stat('speed');

    this.acceleration = stat('acceleration');

    this.endurance = stat('endurance');

    this.technique = stat('technique');

    this.uphill = stat('uphill');

    this.downhill = stat('downhill');

    this.cornering = stat('cornering');

    this.consistency = stat('consistency');

    this.raceIntelligence = stat('raceIntelligence');

    this.finishing = stat('finishing');

    this.teamwork = stat('teamwork');

    this.adaptability = stat('adaptability');

    this.potential = Math.round(

      clamp(
        finite(
          options.potential,
          base + 4 + random() * 8
        ),
        base,
        99
      )
    );

    this.overall = Math.round(base);
  }

  calculateOverall() {

    return Math.round(

      clamp(

        this.speed * 0.15 +

        this.acceleration * 0.08 +

        this.endurance * 0.15 +

        this.technique * 0.12 +

        this.uphill * 0.08 +

        this.downhill * 0.05 +

        this.cornering * 0.07 +

        this.consistency * 0.08 +

        this.raceIntelligence * 0.08 +

        this.finishing * 0.07 +

        this.teamwork * 0.04 +

        this.adaptability * 0.03,

        35,

        99
      )
    );
  }

  applyStyle(style) {

    const modify = (key, amount) => {

      this[key] = Math.round(
        clamp(this[key] + amount, 35, 99)
      );
    };

    switch (style) {

      case 'speedster':
        modify('speed', 6);
        modify('acceleration', 5);
        break;

      case 'endurance':
        modify('endurance', 7);
        modify('consistency', 4);
        break;

      case 'technical':
        modify('technique', 7);
        modify('cornering', 5);
        break;

      case 'finisher':
        modify('finishing', 7);
        modify('endurance', 3);
        break;

      case 'strategist':
        modify('raceIntelligence', 7);
        modify('adaptability', 5);
        break;

      case 'challenger':
        modify('acceleration', 5);
        modify('finishing', 3);
        break;

      case 'teamPlayer':
        modify('teamwork', 8);
        modify('consistency', 3);
        break;
    }
  }

  develop(age, random) {

    const keys = [

      'speed',
      'acceleration',
      'endurance',
      'technique',
      'uphill',
      'downhill',
      'cornering',
      'consistency',
      'raceIntelligence',
      'finishing',
      'teamwork',
      'adaptability'

    ];

    for (const key of keys) {

      let change = 0;

      if (age <= 24) {

        change = random() * 2.4;

      } else if (age <= 30) {

        change = (random() - 0.45) * 1.6;

      } else {

        change = -random() *
          (age >= 35 ? 2 : 0.85);
      }

      this[key] = Math.round(

        clamp(
          this[key] + change,
          35,
          this.potential
        )
      );
    }

    this.overall = this.calculateOverall();
  }

  getState() {

    return { ...this };
  }

}


/* =========================================================
   11. ATHLETE PROFILE
========================================================= */

export class AIWorldAthlete {

  constructor(options = {}) {

    this.id = String(options.id || 'athlete');

    this.name = String(options.name || 'Athlete');

    this.country = own(AI_COUNTRIES, options.country)
      ? options.country
      : 'KOR';

    this.gender = normalizeGender(options.gender);

    this.age = Math.round(
      clamp(finite(options.age, 24), 18, 45)
    );

    this.style = own(AI_RACING_STYLES, options.style)
      ? options.style
      : 'allRounder';

    this.personality = own(
      AI_PERSONALITIES,
      options.personality
    )
      ? options.personality
      : 'adaptable';

    this.random = createRandom(hash(this.id));

    this.attributes = new AIAttributes(
      options.attributes || {
        overall: options.overall ?? 75
      },
      this.random
    );

    if (!options.restored) {

      this.attributes.applyStyle(this.style);
    }

    this.star = Boolean(options.star);

    this.retired = Boolean(options.retired);

    this.season = normalizeSeason(
      options.season,
      RACE_AI_CONFIG.defaultSeason
    );

    this.form = clamp(
      finite(options.form, 0.85 + this.random() * 0.15),
      0.70,
      1
    );

    this.confidence = clamp(
      finite(options.confidence, 75),
      0,
      100
    );

    this.morale = clamp(
      finite(options.morale, 80),
      0,
      100
    );

    this.stats = {

      starts: 0,

      finishes: 0,

      wins: 0,

      medals: 0,

      dnfs: 0,

      points: 0,

      bestRank: null,

      lastRank: null,

      ...(options.stats || {})
    };

    this.contracts = Array.isArray(options.contracts)
      ? copy(options.contracts)
      : [];

    this.equipment = options.equipment
      ? copy(options.equipment)
      : {};

    this.history = Array.isArray(options.history)
      ? copy(options.history.slice(-100))
      : [];
  }

  get overall() {

    return this.attributes.overall;
  }

  getPersonality() {

    return AI_PERSONALITIES[this.personality];
  }

  getStyle() {

    return AI_RACING_STYLES[this.style];
  }

  getEffectiveRating(difficulty = 'normal') {

    const settings =
      AI_DIFFICULTIES[normalizeDifficulty(difficulty)];

    return Math.round(

      clamp(

        this.overall *

        (0.92 + this.form * 0.08) +

        settings.ratingModifier,

        35,

        100
      )
    );
  }

  recordResult(result = {}) {

    this.stats.starts++;

    if (result.status === 'dnf') {

      this.stats.dnfs++;

      this.morale = clamp(
        this.morale - 2,
        0,
        100
      );

      return;
    }

    if (!Number.isInteger(result.rank)) return;

    this.stats.finishes++;

    this.stats.lastRank = result.rank;

    this.stats.bestRank = this.stats.bestRank === null
      ? result.rank
      : Math.min(this.stats.bestRank, result.rank);

    if (result.rank === 1) {

      this.stats.wins++;

      this.confidence = clamp(
        this.confidence + 4,
        0,
        100
      );
    }

    if (result.rank <= 3) {

      this.stats.medals++;

      this.morale = clamp(
        this.morale + 3,
        0,
        100
      );
    }

    this.stats.points += Math.max(

      0,

      100 - (result.rank - 1) * 3
    );

    boundedPush(

      this.history,

      {
        raceId: result.raceId || null,
        season: this.season,
        rank: result.rank,
        finishTime: result.finishTime ?? null
      },

      100
    );
  }

  advanceSeason(season) {

    const target = normalizeSeason(season, this.season);

    while (this.season < target) {

      this.season++;

      this.age++;

      this.attributes.develop(
        this.age,
        this.random
      );

      this.form = clamp(

        0.80 + this.random() * 0.20,

        0.70,

        1
      );

      this.stats.points = 0;

      if (this.age >= 40) {

        this.retired = true;
      }
    }
  }

  getState() {

    return {

      id: this.id,
      name: this.name,
      country: this.country,
      gender: this.gender,

      age: this.age,

      style: this.style,
      personality: this.personality,

      star: this.star,
      retired: this.retired,
      season: this.season,

      form: this.form,
      morale: this.morale,
      confidence: this.confidence,

      attributes:
        this.attributes.getState(),

      stats:
        copy(this.stats),

      contracts:
        copy(this.contracts),

      equipment:
        copy(this.equipment),

      history:
        copy(this.history),

      restored: true
    };
  }

}


/* =========================================================
   12. WORLD ATHLETE DATABASE
========================================================= */

export class AIWorldDatabase {

  constructor(options = {}) {

    this.seed = options.seed ?? RACE_AI_CONFIG.seed;

    this.season = normalizeSeason(
      options.season,
      RACE_AI_CONFIG.defaultSeason
    );

    this.athletes = new Map();

    this.random = createRandom(this.seed);

    this.initialize();
  }

  initialize() {

    const styles = Object.keys(AI_RACING_STYLES);

    const personalities = Object.keys(AI_PERSONALITIES);

    for (const [country, genders] of Object.entries(
      ATHLETE_NAMES
    )) {

      for (const gender of ['male', 'female']) {

        genders[gender].forEach((name, index) => {

          const id = (

            `bwp-${country.toLowerCase()}-` +

            `${gender === 'male' ? 'm' : 'f'}-` +

            `${index + 1}`
          );

          const star = own(STAR_OVERRIDES, name)
            ? STAR_OVERRIDES[name]
            : null;

          const overall = star?.overall ??

            Math.round(
              68 + this.random() * 20
            );

          const athlete = new AIWorldAthlete({

            id,

            name,
            country,
            gender,

            age: 19 + Math.floor(this.random() * 13),

            overall,

            style:
              star?.style ||
              pick(styles, this.random),

            personality:
              star?.personality ||
              pick(personalities, this.random),

            star: Boolean(star),

            season: this.season
          });

          this.athletes.set(id, athlete);
        });
      }
    }
  }

  getAthlete(id) {

    return this.athletes.get(String(id)) || null;
  }

  getAthleteByName(name) {

    return [...this.athletes.values()]
      .find(athlete => athlete.name === name) || null;
  }

  getAthletes(filters = {}) {

    return [...this.athletes.values()]

      .filter(athlete => {

        if (
          !filters.includeRetired &&
          athlete.retired
        ) return false;

        if (
          filters.gender &&
          athlete.gender !== normalizeGender(filters.gender)
        ) return false;

        if (
          filters.country &&
          athlete.country !== filters.country
        ) return false;

        if (
          filters.starsOnly &&
          !athlete.star
        ) return false;

        return true;
      })

      .sort(
        (a, b) =>
          b.overall - a.overall ||
          a.name.localeCompare(b.name)
      );
  }

  getWorldRanking(filters = {}) {

    return this.getAthletes(filters)

      .sort(

        (a, b) =>

          b.stats.points - a.stats.points ||

          b.stats.wins - a.stats.wins ||

          b.overall - a.overall
      )

      .map((athlete, index) => ({

        rank: index + 1,

        id: athlete.id,
        name: athlete.name,
        country: athlete.country,
        gender: athlete.gender,

        overall: athlete.overall,

        points: athlete.stats.points,
        wins: athlete.stats.wins,
        medals: athlete.stats.medals,

        hasRaceResults: athlete.stats.starts > 0
      }));
  }

  addAthlete(options = {}) {

    if (
      this.athletes.size >=
      RACE_AI_CONFIG.maxAthletes
    ) return null;

    if (
      !options.id ||
      !options.name ||
      this.athletes.has(String(options.id))
    ) return null;

    const athlete = new AIWorldAthlete(options);

    this.athletes.set(athlete.id, athlete);

    return athlete;
  }

  generateAthlete(country, gender, index = 1) {

    country = own(AI_COUNTRIES, country)
      ? country
      : 'KOR';

    gender = normalizeGender(gender);

    const names = ATHLETE_NAMES[country][gender];

    let number = Math.max(
      1,
      Math.floor(finite(index, 1))
    );

    let id;

    do {

      id = (

        `bwp-generated-${country.toLowerCase()}-` +

        `${gender}-${number++}`
      );

    } while (this.athletes.has(id));

    const baseName = pick(names, this.random);

    return this.addAthlete({

      id,

      name: `${baseName} ${number}`,

      country,
      gender,

      age: 18 + Math.floor(this.random() * 5),

      overall: 60 + Math.floor(this.random() * 18),

      style: pick(
        Object.keys(AI_RACING_STYLES),
        this.random
      ),

      personality: pick(
        Object.keys(AI_PERSONALITIES),
        this.random
      ),

      season: this.season
    });
  }

  advanceSeason(season) {

    const next = normalizeSeason(season, this.season);

    if (next <= this.season) return false;

    const retired = [];

    for (const athlete of this.athletes.values()) {

      const previouslyRetired = athlete.retired;

      athlete.advanceSeason(next);

      if (!previouslyRetired && athlete.retired) {

        retired.push(athlete);
      }
    }

    this.season = next;

    for (const athlete of retired) {

      this.generateAthlete(
        athlete.country,
        athlete.gender,
        next
      );
    }

    return true;
  }

  getState() {

    return {

      season: this.season,

      athletes: [...this.athletes.values()]
        .map(athlete => athlete.getState())
    };
  }

  restoreState(state = {}) {

    if (!Array.isArray(state.athletes)) {

      return false;
    }

    const restored = new Map();

    for (const row of state.athletes.slice(
      0,
      RACE_AI_CONFIG.maxAthletes
    )) {

      if (!row?.id || !row.name) continue;

      const athlete = new AIWorldAthlete({

        ...row,

        restored: true
      });

      restored.set(athlete.id, athlete);
    }

    if (!restored.size) return false;

    this.athletes = restored;

    this.season = normalizeSeason(
      state.season,
      this.season
    );

    return true;
  }

}


/* =========================================================
   13. FICTIONAL BRAND CONTRACT ENGINE
========================================================= */

export class AIBrandContractEngine {

  constructor(manager) {

    this.manager = manager;

    this.history = [];

    this.nextId = 1;
  }

  getBrands(category) {

    return Object.values(AI_BRANDS)

      .filter(brand =>
        brand.categories.includes(category)
      )

      .map(brand => brand.name);
  }

  getTier(athlete) {

    const rating = athlete.overall;

    if (rating >= 96) return 'LEGEND';

    if (rating >= 91) return 'SIGNATURE';

    if (rating >= 85) return 'ELITE';

    if (rating >= 75) return 'PRO';

    if (rating >= 65) return 'DEVELOPMENT';

    return 'JUNIOR';
  }

  initializeAthlete(athlete) {

    const random = createRandom(

      hash(
        `${athlete.id}:${athlete.season}:brands`
      )
    );

    for (const category of AI_EQUIPMENT_CATEGORIES) {

      const current = this.getActiveContract(
        athlete,
        category,
        athlete.season
      );

      if (current) continue;

      const brand = pick(
        this.getBrands(category),
        random
      );

      if (!brand) continue;

      athlete.contracts.push({

        id: `ai-contract-${this.nextId++}`,

        athleteId: athlete.id,

        brand,
        category,

        tier: this.getTier(athlete),

        startSeason: athlete.season,

        endSeason:
          athlete.season +
          1 + Math.floor(random() * 4),

        exclusive: true,

        status: 'active'
      });
    }

    this.refreshEquipment(athlete);
  }

  getActiveContract(
    athlete,
    category,
    season = this.manager.season
  ) {

    return athlete.contracts.find(contract =>

      contract.category === category &&

      contract.status === 'active' &&

      contract.startSeason <= season &&

      contract.endSeason > season &&

      isOriginalBrand(contract.brand)

    ) || null;
  }

  refreshEquipment(athlete) {

    athlete.equipment = {};

    for (const category of AI_EQUIPMENT_CATEGORIES) {

      const contract = this.getActiveContract(
        athlete,
        category,
        athlete.season
      );

      if (!contract) continue;

      athlete.equipment[category] = {

        brand: contract.brand,

        category,

        model: `${contract.tier} SERIES`,

        contractId: contract.id,

        gameModifiers: {

          speed: 1,

          acceleration: 1,

          glide: 1,

          control: 1,

          energy: 1
        }
      };
    }

    return copy(athlete.equipment);
  }

  simulateSeason(athlete, season) {

    if (athlete.retired) {

      for (const contract of athlete.contracts) {

        if (contract.status === 'active') {

          contract.status = 'retired';
        }
      }

      return [];
    }

    const random = createRandom(

      hash(`${athlete.id}:${season}:transfer`)
    );

    const events = [];

    for (const category of AI_EQUIPMENT_CATEGORIES) {

      const existing = athlete.contracts

        .filter(contract =>

          contract.category === category &&

          contract.status === 'active'
        )

        .at(-1);

      if (
        existing &&
        existing.endSeason > season
      ) continue;

      const previousBrand = existing?.brand || null;

      const renew =

        previousBrand &&

        random() < 0.62;

      const candidates = this.getBrands(category)

        .filter(brand => brand !== previousBrand);

      const nextBrand = renew

        ? previousBrand

        : pick(candidates, random) || previousBrand;

      if (!nextBrand) continue;

      if (existing) {

        existing.status =
          nextBrand === previousBrand
            ? 'renewed'
            : 'expired';
      }

      const contract = {

        id: `ai-contract-${this.nextId++}`,

        athleteId: athlete.id,

        category,

        brand: nextBrand,

        tier: this.getTier(athlete),

        startSeason: season,

        endSeason:

          season + 1 +

          Math.floor(

            random() *
            RACE_AI_CONFIG.maxBrandContractYears
          ),

        exclusive: true,

        status: 'active'
      };

      athlete.contracts.push(contract);

      const event = {

        athleteId: athlete.id,

        athleteName: athlete.name,

        country: athlete.country,

        gender: athlete.gender,

        category,

        previousBrand,

        brand: nextBrand,

        season,

        type:

          !previousBrand

            ? 'new-contract'

            : previousBrand === nextBrand

              ? 'renewal'

              : 'transfer'
      };

      boundedPush(

        this.history,

        event,

        RACE_AI_CONFIG.maxHistory
      );

      events.push(event);
    }

    this.refreshEquipment(athlete);

    return events;
  }

  getBrandRoster(brand) {

    brand = normalizeBrand(brand);

    return this.manager.database

      .getAthletes()

      .flatMap(athlete =>

        athlete.contracts

          .filter(contract =>

            contract.brand === brand &&

            contract.status === 'active' &&

            contract.endSeason > this.manager.season
          )

          .map(contract => ({

            athleteId: athlete.id,

            name: athlete.name,

            country: athlete.country,

            gender: athlete.gender,

            overall: athlete.overall,

            category: contract.category,

            tier: contract.tier,

            endSeason: contract.endSeason
          }))
      )

      .sort((a, b) => b.overall - a.overall);
  }

  resolveCatalogItem(category, brand) {

    const catalog = this.manager.life?.catalog;

    if (!catalog || !isOriginalBrand(brand)) {

      return null;
    }

    const items = safeCall(

      catalog.list?.bind(catalog),

      category,

      brand
    );

    if (!Array.isArray(items)) {

      return null;
    }

    return items.find(item =>

      item?.id &&

      normalizeBrand(item.brand) === normalizeBrand(brand)

    ) || null;
  }

  getActorEquipment(athlete) {

    const equipment = {};

    for (const [category, entry] of Object.entries(
      athlete.equipment
    )) {

      const item = this.resolveCatalogItem(
        category,
        entry.brand
      );

      if (item) {

        equipment[category] = item.id;
      }
    }

    return equipment;
  }

  getState() {

    return {

      nextId: this.nextId,

      history: copy(this.history)
    };
  }

  restoreState(state = {}) {

    this.nextId = Math.max(
      1,
      Math.floor(finite(state.nextId, 1))
    );

    this.history = Array.isArray(state.history)

      ? copy(
          state.history.slice(-RACE_AI_CONFIG.maxHistory)
        )

      : [];
  }

}


/* =========================================================
   14. ATHLETE RIVALRY SYSTEM
========================================================= */

export class AIRivalryEngine {

  constructor(manager) {

    this.manager = manager;

    this.relationships = new Map();
  }

  getKey(a, b) {

    return [String(a), String(b)]
      .sort()
      .join('|');
  }

  getRivalry(a, b) {

    if (String(a) === String(b)) {

      return null;
    }

    return this.relationships.get(

      this.getKey(a, b)

    ) || null;
  }

  updateRivalry(a, b, data = {}) {

    if (
      !a ||
      !b ||
      String(a) === String(b)
    ) return null;

    const key = this.getKey(a, b);

    let rivalry = this.relationships.get(key);

    if (!rivalry) {

      if (
        this.relationships.size >=
        RACE_AI_CONFIG.maxRivalries
      ) {

        const first =
          this.relationships.keys().next().value;

        this.relationships.delete(first);
      }

      rivalry = {

        athleteA: String(a),

        athleteB: String(b),

        intensity: 10,

        meetings: 0,

        winsA: 0,

        winsB: 0,

        lastRaceId: null
      };

      this.relationships.set(key, rivalry);
    }

    if (
      data.raceId &&
      rivalry.lastRaceId === data.raceId
    ) {

      return rivalry;
    }

    rivalry.meetings++;

    if (data.winner === rivalry.athleteA) {

      rivalry.winsA++;

    } else if (data.winner === rivalry.athleteB) {

      rivalry.winsB++;
    }

    const rankGap = Math.abs(
      finite(data.rankGap, 10)
    );

    rivalry.intensity = clamp(

      rivalry.intensity +

      (rankGap <= 2 ? 8 : rankGap <= 5 ? 3 : 1),

      0,

      100
    );

    rivalry.lastRaceId = data.raceId || null;

    return rivalry;
  }

  getRivals(athleteId) {

    return [...this.relationships.values()]

      .filter(row =>

        row.athleteA === athleteId ||

        row.athleteB === athleteId
      )

      .sort((a, b) => b.intensity - a.intensity)

      .map(row => {

        const rivalId = row.athleteA === athleteId
          ? row.athleteB
          : row.athleteA;

        return {

          ...copy(row),

          rivalId,

          name:

            this.manager.database
              .getAthlete(rivalId)?.name ||

            rivalId,

          level:

            row.intensity >= 80

              ? 'LEGENDARY RIVAL'

              : row.intensity >= 55

                ? 'MAIN RIVAL'

                : row.intensity >= 30

                  ? 'COMPETITOR'

                  : 'NEW RIVAL'
        };
      });
  }

  getIntensity(a, b) {

    return this.getRivalry(a, b)?.intensity || 0;
  }

  getState() {

    return copy(
      [...this.relationships.values()]
    );
  }

  restoreState(rows = []) {

    this.relationships.clear();

    if (!Array.isArray(rows)) return;

    for (const row of rows.slice(
      0,
      RACE_AI_CONFIG.maxRivalries
    )) {

      if (!row?.athleteA || !row?.athleteB) continue;

      this.relationships.set(

        this.getKey(row.athleteA, row.athleteB),

        {

          ...row,

          intensity:
            clamp(finite(row.intensity), 0, 100)
        }
      );
    }
  }

}


/* =========================================================
   15. AI LIVE SESSION STATE
========================================================= */

export class AIRaceSession {

  constructor(id, athlete, seed) {

    this.id = String(id);

    this.athlete = athlete;

    this.random = createRandom(

      hash(`${seed}:${id}`)
    );

    this.technique = 'free';

    this.lastTechniqueAt = -Infinity;

    this.nextDecisionAt = 0;

    this.nextLaneDecisionAt = 0;

    this.sprintUntil = -Infinity;

    this.nextSprintAt = 0;

    this.currentLeg = 1;

    this.targetLane = null;

    this.overtakeTarget = null;

    this.mode = 'cruise';

    this.pace = 1;

    this.pressure = 0;

    this.confidence = athlete?.confidence ?? 75;

    this.lastRank = null;

    this.techniqueChanges = 0;

    this.overtakeAttempts = 0;

    this.sprintCount = 0;

    this.mistakes = 0;

    this.lastCommand = {

      technique: 'free',

      steer: 0,

      sprint: false,

      brake: false
    };
  }

  getState() {

    return {

      id: this.id,

      athleteId: this.athlete?.id || null,

      mode: this.mode,

      technique: this.technique,

      targetLane: this.targetLane,

      pace: this.pace,

      pressure: this.pressure,

      confidence: this.confidence,

      overtakeTarget: this.overtakeTarget,

      techniqueChanges: this.techniqueChanges,

      overtakeAttempts: this.overtakeAttempts,

      sprintCount: this.sprintCount,

      mistakes: this.mistakes
    };
  }

}


/* =========================================================
   16. MAIN AI CONTROLLER
========================================================= */

export class BWPRaceAI {

  constructor(options = {}) {

    this.api = options.api || null;

    this.world = options.world || options.race?.world || null;

    this.race = null;

    this.skiing = options.skiing || null;

    this.life = options.life || options.race?.life || null;

    this.npcManager =
      options.npcManager ||
      options.race?.npcManager ||
      null;

    this.settings = {

      ...(this.api?.getSettings?.() || {}),

      ...(options.settings || {})
    };

    this.seed = options.seed ?? RACE_AI_CONFIG.seed;

    this.season = normalizeSeason(
      options.season,
      RACE_AI_CONFIG.defaultSeason
    );

    this.difficulty = normalizeDifficulty(

      options.difficulty ||

      this.settings.aiDifficulty ||

      RACE_AI_CONFIG.defaultDifficulty
    );

    this.database = new AIWorldDatabase({

      seed: this.seed,

      season: this.season
    });

    this.brands = new AIBrandContractEngine(this);

    this.rivalries = new AIRivalryEngine(this);

    this.sessions = new Map();

    this.processedRaceIds = [];

    this.results = [];

    this.initialized = false;

    this.disposed = false;

    this.autoRoster =
      options.autoRoster !== false;

    this.autoLaneControl =
      options.autoLaneControl !== false;

    this.originalRaceMethods = null;

    this.abortController = new AbortController();

    for (const athlete of this.database.getAthletes()) {

      this.brands.initializeAthlete(athlete);
    }

    if (options.race) {

      this.attachRace(options.race);
    }
  }


  /* =======================================================
     17. INITIALIZATION
  ======================================================= */

  initialize() {

    if (this.initialized || this.disposed) {

      return this;
    }

    if (typeof document !== 'undefined') {

      const signal = this.abortController.signal;

      document.addEventListener(

        'bwp:settingschange',

        event =>

          this.applySettings(event.detail || {}),

        { signal }
      );

      document.addEventListener(

        'bwp:race:race-finished',

        event => {

          const results = event.detail?.results;

          if (!results) return;

          if (
            this.race &&
            results.raceId !== this.race.id
          ) return;

          this.recordRaceResults(results);
        },

        { signal }
      );
    }

    this.initialized = true;

    return this;
  }


  /* =======================================================
     18. AUTOMATIC RACE.JS CONNECTION

     Existing public interfaces are preserved.

     Roster preparation and automatic lane selection
     are connected through reversible method adapters.
  ======================================================= */

  attachRace(race) {

    if (!race || this.disposed) return false;

    if (this.race === race) return true;

    this.detachRace();

    this.race = race;

    this.world = race.world || this.world;

    this.life = race.life || this.life;

    this.skiing = race.skiing || this.skiing;

    this.npcManager =
      race.npcManager || this.npcManager;

    const original = {

      prepare: race.prepare,

      updateAILane: race.updateAILane,

      onResult: race.onResult,

      raceAI: race.raceAI
    };

    this.originalRaceMethods = original;

    race.raceAI = this;

    const manager = this;

    if (typeof original.prepare === 'function') {

      race.prepare = function (options = {}) {

        manager.resetSession();

        const prepared = {

          ...options
        };

        if (prepared.season) {

          manager.advanceSeason(

            normalizeSeason(
              prepared.season,
              manager.season
            )
          );
        }

        if (
          manager.autoRoster &&
          !Array.isArray(prepared.roster) &&
          prepared.format !== 'training'
        ) {

          prepared.roster = manager.createRaceRoster({

            format: prepared.format || 'sprint',

            gender:

              prepared.gender ||

              race.player?.profile?.gender ||

              'male',

            count: Math.max(

              0,

              Math.round(

                clamp(

                  finite(prepared.competitorCount, 12),

                  1,

                  RACE_AI_CONFIG.maxCompetitors

                )
              ) - 1
            ),

            playerCountry:
              race.player?.profile?.country,

            playerId:
              race.player?.profile?.id,

            countries:
              prepared.countries
          });
        }

        const result = original.prepare.call(

          race,

          prepared
        );

        if (result) {

          manager.prepareRaceAthletes();
        }

        return result;
      };
    }

    if (typeof original.updateAILane === 'function') {

      race.updateAILane = function (competitor) {

        if (manager.autoLaneControl) {

          return manager.applyLaneDecision(competitor);
        }

        return original.updateAILane.call(

          race,

          competitor
        );
      };
    }

    race.onResult = function (result) {

      manager.recordRaceResults(result);

      safeCall(

        original.onResult?.bind(race),

        result
      );
    };

    return true;
  }

  detachRace() {

    if (!this.race) return;

    const race = this.race;

    const original = this.originalRaceMethods;

    if (original && race.raceAI === this) {

      if (original.prepare) {

        race.prepare = original.prepare;
      }

      if (original.updateAILane) {

        race.updateAILane = original.updateAILane;
      }

      race.onResult = original.onResult;

      race.raceAI = original.raceAI || null;
    }

    this.originalRaceMethods = null;

    this.race = null;
  }


  /* =======================================================
     19. INDIVIDUAL ROSTER GENERATION
  ======================================================= */

  createRaceRoster(options = {}) {

    const format = options.format || 'sprint';

    if (format === 'training') return [];

    if ([

      'relay',

      'mixedRelay',

      'mixed-relay',

      'singleMixedRelay',

      'single-mixed-relay'

    ].includes(format)) {

      return this.createRelayRoster(options);
    }

    const gender = normalizeGender(options.gender);

    const count = Math.round(

      clamp(

        finite(options.count, 11),

        0,

        RACE_AI_CONFIG.maxCompetitors - 1
      )
    );

    const allowedCountries =
      Array.isArray(options.countries) &&
      options.countries.length

        ? options.countries

        : Object.keys(AI_COUNTRIES);

    const athletes = this.database

      .getAthletes({ gender })

      .filter(athlete =>

        allowedCountries.includes(athlete.country) &&

        athlete.id !== options.playerId
      );

    const selected = [];

    const countryCounts = {};

    /*
       Select a diverse fictional international field.
    */

    for (const athlete of athletes) {

      if (selected.length >= count) break;

      const current =
        countryCounts[athlete.country] || 0;

      if (current >= 1) continue;

      selected.push(athlete);

      countryCounts[athlete.country] = current + 1;
    }

    for (const athlete of athletes) {

      if (selected.length >= count) break;

      if (!selected.includes(athlete)) {

        selected.push(athlete);
      }
    }

    return selected.map((athlete, index) => {

      this.brands.initializeAthlete(athlete);

      return {

        id: athlete.id,

        name: athlete.name,

        country: athlete.country,

        gender: athlete.gender,

        bib: index + 2,

        rating:
          athlete.getEffectiveRating(this.difficulty),

        player: false,

        profile: {

          id: athlete.id,

          name: athlete.name,

          country: athlete.country,

          gender: athlete.gender,

          season: `${this.season}-${this.season + 1}`,

          bib: index + 2
        },

        equipment:
          this.brands.getActorEquipment(athlete)
      };
    });
  }


  /* =======================================================
     20. TEAM RELAY ROSTER GENERATION
  ======================================================= */

  createRelayRoster(options = {}) {

    const format = options.format || 'relay';

    const mixed = [

      'mixedRelay',

      'mixed-relay',

      'singleMixedRelay',

      'single-mixed-relay'

    ].includes(format);

    const single = [

      'singleMixedRelay',

      'single-mixed-relay'

    ].includes(format);

    const legs = single ? 2 : 4;

    const count = Math.round(

      clamp(

        finite(options.count, 11),

        0,

        RACE_AI_CONFIG.maxCompetitors - 1
      )
    );

    const teams = [];

    const countries =

      Array.isArray(options.countries) &&
      options.countries.length

        ? options.countries.filter(
            country => own(AI_COUNTRIES, country)
          )

        : Object.keys(AI_COUNTRIES);

    for (const country of [...new Set(countries)]) {

      if (country === options.playerCountry) {

        continue;
      }

      const selected = [];

      const used = new Set();

      for (let leg = 0; leg < legs; leg++) {

        const gender = mixed

          ? leg % 2 === 0
            ? 'female'
            : 'male'

          : normalizeGender(options.gender);

        let athlete = this.database

          .getAthletes({ country, gender })

          .find(row => !used.has(row.id));

        if (!athlete) {

          athlete = this.database.generateAthlete(

            country,

            gender,

            leg + 1
          );
        }

        if (!athlete) break;

        used.add(athlete.id);

        this.brands.initializeAthlete(athlete);

        selected.push(athlete);
      }

      if (selected.length !== legs) continue;

      const members = selected.map(athlete => ({

        id: athlete.id,

        name: athlete.name,

        country: athlete.country,

        gender: athlete.gender,

        rating:

          athlete.getEffectiveRating(this.difficulty)
      }));

      const first = selected[0];

      const teamRating = mean(

        members.map(member => member.rating)
      );

      teams.push({

        id: `bwp-team-${country.toLowerCase()}-${format}`,

        name: `${AI_COUNTRIES[country]} TEAM`,

        country,

        gender: first.gender,

        rating: Math.round(teamRating),

        player: false,

        members,

        profile: {

          name: first.name,

          country,

          gender: first.gender
        },

        equipment:

          this.brands.getActorEquipment(first)
      });
    }

    return teams

      .sort((a, b) => b.rating - a.rating)

      .slice(0, count)

      .map((team, index) => ({

        ...team,

        bib: index + 2
      }));
  }


  /* =======================================================
     21. RACE ATHLETE PREPARATION
  ======================================================= */

  prepareRaceAthletes() {

    if (!this.race) return;

    for (const competitor of this.race.competitors || []) {

      if (competitor.player) continue;

      const athlete = this.resolveAthlete(

        competitor.getRaceState?.() || competitor
      );

      this.getSession(competitor.id, athlete);

      this.applyAthleteEquipment(

        competitor,

        athlete
      );
    }

    this.emit('roster-ready', {

      raceId: this.race.id,

      competitors:

        this.race.competitors?.length || 0
    });
  }

  resolveAthlete(state) {

    const competitor = this.race?.getCompetitor?.(

      state.id
    );

    const leg = Math.max(
      1,
      Math.floor(finite(state.leg, 1))
    );

    const member = competitor?.members?.[leg - 1];

    const memberAthlete = member

      ? this.database.getAthlete(member.id)

      : null;

    if (memberAthlete) return memberAthlete;

    const existing =

      this.database.getAthlete(state.id) ||

      this.database.getAthleteByName(state.name);

    if (existing) return existing;

    const id = `external-${state.id}`;

    return this.database.getAthlete(id) ||

      this.database.addAthlete({

        id,

        name: state.name || 'Guest Athlete',

        country: state.country,

        gender:

          competitor?.actor?.profile?.gender ||

          'male',

        overall:

          competitor?.rating ||

          state.rating ||

          75,

        season: this.season
      }) ||

      new AIWorldAthlete({

        id,

        name: state.name || 'Guest Athlete',

        country: state.country,

        overall: 75
      });
  }

  getSession(id, athlete) {

    id = String(id);

    if (!this.sessions.has(id)) {

      this.sessions.set(

        id,

        new AIRaceSession(

          id,

          athlete,

          this.seed
        )
      );
    }

    const session = this.sessions.get(id);

    session.athlete = athlete;

    return session;
  }


  /* =======================================================
     22. GAME TERRAIN ANALYSIS
  ======================================================= */

  getTerrain(state) {

    const skiing = this.race?.skiing || this.skiing;

    const terrain = safeCall(

      skiing?.terrain?.getTerrainState?.bind(

        skiing.terrain
      ),

      state
    );

    if (terrain) {

      return terrain;
    }

    const distance = finite(state.distance);

    const lane = finite(state.lane);

    const sample = safeCall(

      this.world?.sampleCourse?.bind(this.world),

      distance,

      lane
    );

    const slope = finite(

      sample?.slopePercent,

      finite(state.slope)
    );

    return {

      slope,

      curvature: 0,

      trackWidth:

        this.race?.trackWidth || 10,

      surface: {

        type: 'normal',

        glide: 1,

        grip: 1,

        drag: 1,

        energy: 1
      },

      terrainType:

        slope > 1.5

          ? 'uphill'

          : slope < -1.5

            ? 'downhill'

            : 'flat'
    };
  }


  /* =======================================================
     23. COMPETITOR AWARENESS
  ======================================================= */

  getNearbyCompetitors(state, snapshot) {

    const rows = Array.isArray(snapshot.leaderboard)

      ? snapshot.leaderboard

      : [];

    const courseLength =

      this.race?.courseLength ||

      this.world?.course?.length ||

      0;

    return rows

      .filter(other =>

        other.id !== state.id &&

        other.status === 'racing'
      )

      .map(other => ({

        ...other,

        physicalGap: getWrappedGap(

          finite(other.distance),

          finite(state.distance),

          courseLength
        ),

        laneGap:

          finite(other.lane) -

          finite(state.lane),

        distanceGap:

          finite(other.distance) -

          finite(state.distance)
      }))

      .filter(row =>

        Math.abs(row.physicalGap) <= 25
      )

      .sort(

        (a, b) =>

          Math.abs(a.physicalGap) -

          Math.abs(b.physicalGap)
      );
  }


  /* =======================================================
     24. VIRTUAL RACE STRATEGY
  ======================================================= */

  calculateStrategy(

    state,

    snapshot,

    athlete,

    session,

    nearby

  ) {

    const style = athlete.getStyle();

    const personality = athlete.getPersonality();

    const difficulty = AI_DIFFICULTIES[this.difficulty];

    const progress = clamp(

      finite(state.progress),

      0,

      1
    );

    const legs = Math.max(
      1,
      finite(snapshot.legs, 1)
    );

    const leg = Math.max(
      1,
      finite(state.leg, 1)
    );

    const legProgress = legs > 1

      ? clamp(progress * legs - (leg - 1), 0, 1)

      : progress;

    const energy = clamp(

      finite(state.stamina ?? state.energy, 100),

      0,

      100
    );

    const reserve = style.energyReserve;

    let pace =

      legProgress < 0.25

        ? style.early

        : legProgress < 0.75

          ? style.middle

          : style.late;

    let mode = 'cruise';

    let pressure = 0;

    const player = snapshot.player;

    if (player && player.id !== state.id) {

      const intensity = this.rivalries.getIntensity(

        athlete.id,

        player.id
      );

      const gap = Math.abs(

        finite(player.distance) -

        finite(state.distance)
      );

      if (gap < 18 && intensity > 25) {

        pressure =

          intensity / 100 *

          personality.rivalry;

        pace += pressure * 0.035;

        mode = 'rivalry';
      }
    }

    const leader = nearby.find(

      row =>

        row.physicalGap > 0 &&

        row.physicalGap < 6
    );

    if (leader && leader.speed < state.speed + 0.3) {

      mode = 'overtake';

      pace += 0.035 * difficulty.aggression;
    }

    if (
      energy < reserve &&
      legProgress < 0.85
    ) {

      mode = 'conserve';

      pace *= 0.91;
    }

    if (
      legProgress > 0.88 &&
      energy > 18
    ) {

      mode = 'finish';

      pace += 0.05;
    }

    if (
      legs > 1 &&
      legProgress > 0.90 &&
      energy > 20
    ) {

      mode = 'relay-exchange';

      pace += athlete.attributes.teamwork / 2000;
    }

    session.mode = mode;

    session.pressure = pressure;

    session.pace = clamp(pace, 0.8, 1.2);

    return {

      mode,

      pace: session.pace,

      energy,

      reserve,

      pressure,

      legProgress,

      overallProgress: progress
    };
  }


  /* =======================================================
     25. AUTOMATIC SKI TECHNIQUE SELECTION

     Game animation and simulated movement only.
  ======================================================= */

  selectTechnique(

    state,

    terrain,

    strategy,

    athlete,

    session,

    now

  ) {

    const slope = finite(terrain.slope);

    const curvature = Math.abs(
      finite(terrain.curvature)
    );

    const speed = Math.max(
      0,
      finite(state.speed)
    );

    const attributes = athlete.attributes;

    let scores = {

      'v1-left': 0.55,

      'v1-right': 0.55,

      v2: 0.85,

      'v2-alt': 0.80,

      free: 0.70,

      dp: 0.45,

      tuck: 0.05,

      glide: 0.05
    };

    /*
       Select animation states from fictional game
       terrain and physics parameters.
    */

    if (slope > 2) {

      scores['v1-left'] += slope * 0.055;

      scores['v1-right'] += slope * 0.055;

      scores.v2 -= slope * 0.018;

      scores.dp -= slope * 0.025;

      scores['v2-alt'] += 0.05;
    }

    if (slope < -2) {

      scores.tuck += Math.abs(slope) * 0.08;

      scores.free += 0.10;

      scores['v2-alt'] += 0.15;
    }

    if (Math.abs(slope) < 2) {

      scores.v2 += 0.15;

      scores['v2-alt'] += 0.10;

      scores.dp += 0.05;
    }

    if (strategy.mode === 'conserve') {

      scores.free += 0.35;

      scores['v2-alt'] += 0.20;

      scores.v2 -= 0.20;
    }

    if (

      strategy.mode === 'finish' ||

      strategy.mode === 'overtake'

    ) {

      scores.v2 += 0.20;
    }

    if (curvature > 0.03) {

      scores.free += 0.30;

      scores.tuck -= 0.30;
    }

    if (speed < 1.2) {

      scores.tuck = -10;

      scores.glide = -10;

      scores.v2 += 0.15;
    }

    if (slope > 7 && speed < 1.5) {

      scores['v1-left'] += 1;

      scores['v1-right'] += 1;
    }

    if (
      slope < -3 &&
      speed > 5 &&
      curvature < 0.03
    ) {

      scores.tuck += 0.50;
    }

    scores.v2 += attributes.speed / 500;

    scores['v2-alt'] += attributes.technique / 600;

    scores.free += attributes.cornering / 650;

    const previous = session.technique;

    scores[previous] =

      finite(scores[previous]) + 0.07;

    const personality = athlete.getPersonality();

    const difficulty = AI_DIFFICULTIES[this.difficulty];

    const variation =

      (1 - difficulty.consistency) *

      (1.3 - personality.consistency);

    for (const technique of Object.keys(scores)) {

      scores[technique] +=

        (session.random() - 0.5) *

        variation;
    }

    let selected = Object.keys(scores)

      .sort((a, b) => scores[b] - scores[a])[0];

    if (

      speed > 1.2 &&

      now - session.lastTechniqueAt <

        RACE_AI_CONFIG.minimumTechniqueDuration

    ) {

      selected = previous;
    }

    /*
       Prevent non-propulsive states from leaving
       the virtual athlete stopped indefinitely.
    */

    if (
      speed < 0.8 &&
      ['tuck', 'glide'].includes(selected)
    ) {

      selected = slope > 4
        ? 'v1-left'
        : 'free';
    }

    if (
      session.random() < difficulty.mistakeChance &&
      speed > 2 &&
      strategy.mode !== 'finish'
    ) {

      selected = pick(

        ['free', 'v2-alt', selected],

        session.random
      );

      session.mistakes++;
    }

    if (selected !== previous) {

      session.techniqueChanges++;

      session.lastTechniqueAt = now;
    }

    session.technique = selected;

    return selected;
  }


  /* =======================================================
     26. VIRTUAL BOOST MANAGEMENT
  ======================================================= */

  calculateSprint(

    strategy,

    athlete,

    session,

    now

  ) {

    const difficulty = AI_DIFFICULTIES[this.difficulty];

    const style = athlete.getStyle();

    if (strategy.energy < 15) {

      session.sprintUntil = -Infinity;

      return false;
    }

    if (now < session.sprintUntil) {

      return true;
    }

    if (now < session.nextSprintAt) {

      return false;
    }

    const eligible = [

      'finish',

      'overtake',

      'relay-exchange',

      'rivalry'

    ].includes(strategy.mode);

    if (!eligible) return false;

    const probability = clamp(

      difficulty.sprintChance *

      style.sprintBias *

      athlete.getPersonality().aggression,

      0,

      1
    );

    if (
      strategy.energy < strategy.reserve + 8 &&
      strategy.legProgress < 0.90
    ) {

      return false;
    }

    if (session.random() > probability) {

      session.nextSprintAt = now + 2;

      return false;
    }

    const duration =

      2 +

      session.random() *

      (RACE_AI_CONFIG.maxSprintDuration - 2);

    session.sprintUntil = now + duration;

    session.nextSprintAt =

      session.sprintUntil +

      RACE_AI_CONFIG.sprintCooldown;

    session.sprintCount++;

    return true;
  }


  /* =======================================================
     27. AUTOMATIC OVERTAKING & LANE CHOICE
  ======================================================= */

  chooseLane(

    state,

    nearby,

    terrain,

    session,

    now

  ) {

    const width =

      finite(

        terrain.trackWidth,

        this.race?.trackWidth || 10
      );

    const limit = Math.max(

      0,

      width / 2 - RACE_AI_CONFIG.lanePadding
    );

    const lane = clamp(
      finite(state.lane),
      -limit,
      limit
    );

    if (session.targetLane === null) {

      session.targetLane = lane;
    }

    if (now < session.nextLaneDecisionAt) {

      return session.targetLane;
    }

    session.nextLaneDecisionAt =

      now +

      RACE_AI_CONFIG.laneDecisionInterval;

    const ahead = nearby.find(row =>

      row.physicalGap > 0 &&

      row.physicalGap < 6 &&

      Math.abs(row.laneGap) < 1.05
    );

    const laneIsFree = target =>

      !nearby.some(other =>

        Math.abs(other.physicalGap) < 4.5 &&

        Math.abs(
          finite(other.lane) - target
        ) < 1.1
      );

    if (ahead) {

      const candidates = [

        clamp(lane - 1.35, -limit, limit),

        clamp(lane + 1.35, -limit, limit)
      ]

        .filter(target =>

          Math.abs(target - lane) > 0.4
        )

        .filter(laneIsFree);

      candidates.sort(

        (a, b) => Math.abs(a) - Math.abs(b)
      );

      if (candidates.length) {

        if (session.overtakeTarget !== ahead.id) {

          session.overtakeAttempts++;
        }

        session.targetLane = candidates[0];

        session.overtakeTarget = ahead.id;

        session.mode = 'overtake';
      }

    } else {

      session.overtakeTarget = null;

      const centerTarget = lane * 0.65;

      if (laneIsFree(centerTarget)) {

        session.targetLane = centerTarget;
      }
    }

    return clamp(

      session.targetLane,

      -limit,

      limit
    );
  }

  applyLaneDecision(competitor) {

    const session = this.sessions.get(

      String(competitor.id)
    );

    if (!session) return;

    const limit = Math.max(

      0,

      (this.race?.trackWidth || 10) / 2 -

      RACE_AI_CONFIG.lanePadding
    );

    competitor.targetLane = clamp(

      finite(
        session.targetLane,
        competitor.lane
      ),

      -limit,

      limit
    );
  }


  /* =======================================================
     28. GAME CORNERING CONTROLLER
  ======================================================= */

  calculateBraking(state, terrain, athlete) {

    const speed = Math.max(

      0,

      finite(state.speed)
    );

    const curvature = Math.abs(

      finite(terrain.curvature)
    );

    if (curvature < 0.015) {

      return false;
    }

    const control =

      0.80 +

      athlete.attributes.cornering / 250;

    const grip = clamp(

      finite(terrain.surface?.grip, 1),

      0.5,

      1.5
    );

    const gameLimit = clamp(

      Math.sqrt(

        5.4 * grip * control /

        Math.max(0.001, curvature)
      ),

      3,

      18
    );

    return speed > gameLimit + 0.7;
  }


  /* =======================================================
     29. RELAY LEG TRANSITION
  ======================================================= */

  updateRelayMember(state, session) {

    const leg = Math.max(

      1,

      Math.floor(finite(state.leg, 1))
    );

    if (leg === session.currentLeg) {

      return;
    }

    session.currentLeg = leg;

    session.sprintUntil = -Infinity;

    session.nextSprintAt = 0;

    session.nextDecisionAt = 0;

    session.technique = 'free';

    session.overtakeTarget = null;

    const competitor = this.race?.getCompetitor?.(

      state.id
    );

    const athlete = session.athlete;

    if (competitor && athlete) {

      competitor.rating =

        athlete.getEffectiveRating(this.difficulty);

      this.applyAthleteEquipment(

        competitor,

        athlete
      );

      competitor.actor?.setProfile?.({

        name: athlete.name,

        country: athlete.country,

        gender: athlete.gender
      });
    }

    this.emit('relay-member-change', {

      competitorId: state.id,

      athleteId: athlete?.id,

      name: athlete?.name,

      leg
    });
  }


  /* =======================================================
     30. MAIN AI COMMAND INTERFACE

     Called by race.js:

     raceAI.getCommand(competitorState, raceSnapshot)
  ======================================================= */

  getCommand(state = {}, snapshot = {}) {

    if (

      this.disposed ||

      !state.id ||

      state.status !== 'racing'

    ) {

      return {

        technique: 'glide',

        steer: 0,

        sprint: false,

        brake: false
      };
    }

    const now = Math.max(

      0,

      finite(snapshot.elapsed)
    );

    const athlete = this.resolveAthlete(state);

    const session = this.getSession(

      state.id,

      athlete
    );

    this.updateRelayMember(state, session);

    /*
       Cache decisions to avoid unnecessary work
       at every fixed physics step.
    */

    if (now < session.nextDecisionAt) {

      const cached = {

        ...session.lastCommand
      };

      if (

        now >= session.sprintUntil ||

        finite(state.stamina, 100) < 15

      ) {

        cached.sprint = false;
      }

      return cached;
    }

    const difficulty = AI_DIFFICULTIES[this.difficulty];

    session.nextDecisionAt =

      now +

      difficulty.decisionInterval;

    const terrain = this.getTerrain(state);

    const nearby = this.getNearbyCompetitors(

      state,

      snapshot
    );

    const strategy = this.calculateStrategy(

      state,

      snapshot,

      athlete,

      session,

      nearby
    );

    const technique = this.selectTechnique(

      state,

      terrain,

      strategy,

      athlete,

      session,

      now
    );

    const lane = this.chooseLane(

      state,

      nearby,

      terrain,

      session,

      now
    );

    let sprint = this.calculateSprint(

      strategy,

      athlete,

      session,

      now
    );

    let brake = this.calculateBraking(

      state,

      terrain,

      athlete
    );

    /*
       Slow virtual athletes if their lane is occupied
       and a passing lane is unavailable.
    */

    const blocked = nearby.some(other =>

      other.physicalGap > 0 &&

      other.physicalGap < 1.5 &&

      Math.abs(other.laneGap) < 0.8 &&

      Math.abs(
        lane - finite(state.lane)
      ) < 0.5 &&

      finite(other.speed) < finite(state.speed)
    );

    if (blocked) {

      brake = true;
    }

    if (

      brake ||

      ['tuck', 'glide'].includes(technique)

    ) {

      sprint = false;
    }

    const steer = clamp(

      (lane - finite(state.lane)) * 0.8,

      -1,

      1
    );

    const competitor = this.race?.getCompetitor?.(

      state.id
    );

    /*
       race.js passes this game rating to skiing.js.
       This applies the virtual AI pace modifier
       without adding a second physics simulation.
    */

    if (competitor) {

      const base =
        athlete.getEffectiveRating(this.difficulty);

      competitor.rating = clamp(

        base * strategy.pace,

        35,

        100
      );
    }

    const rank = state.rank;

    if (

      Number.isInteger(session.lastRank) &&

      Number.isInteger(rank)

    ) {

      if (rank < session.lastRank) {

        session.confidence = clamp(

          session.confidence + 0.25,

          0,

          100
        );

      } else if (rank > session.lastRank) {

        session.confidence = clamp(

          session.confidence - 0.15,

          0,

          100
        );
      }
    }

    session.lastRank = rank;

    session.lastCommand = {

      technique,

      steer,

      sprint,

      brake
    };

    return {

      ...session.lastCommand
    };
  }


  /* =======================================================
     31. ORIGINAL BRAND EQUIPMENT CONNECTION
  ======================================================= */

  applyAthleteEquipment(competitor, athlete) {

    if (!competitor?.actor || !athlete) {

      return false;
    }

    this.brands.initializeAthlete(athlete);

    let changed = false;

    const actor = competitor.actor;

    const current = actor.getEquipment?.() || {};

    for (const [category, equipment] of Object.entries(

      athlete.equipment

    )) {

      /*
         Use life.js contract data only when it belongs
         to this same fictional athlete and brand.
      */

      const sharedContract =

        this.life?.contracts?.aiContracts?.find(row =>

          row.athleteId === athlete.id &&

          row.category === category &&

          row.status === 'active' &&

          isOriginalBrand(row.brand)
        );

      const brand =

        sharedContract?.brand ||

        equipment.brand;

      const item = this.brands.resolveCatalogItem(

        category,

        brand
      );

      /*
         Do not invent catalog IDs if player.js and
         life.js have not received the new assets yet.
      */

      if (!item) continue;

      if (current[category]?.id === item.id) {

        continue;
      }

      const success = safeCall(

        actor.equipItem?.bind(actor),

        category,

        item.id
      );

      if (

        success === true ||

        actor.getEquipment?.()?.[category]?.id === item.id

      ) {

        changed = true;
      }
    }

    return changed;
  }


  /* =======================================================
     32. RACE RESULT PROCESSING
  ======================================================= */

  recordRaceResults(results = {}) {

    const raceId = String(

      results.raceId ||

      results.id ||

      ''
    );

    if (

      !raceId ||

      !Array.isArray(results.rows) ||

      this.processedRaceIds.includes(raceId)

    ) {

      return false;
    }

    if (results.format === 'training') {

      return false;
    }

    boundedPush(

      this.processedRaceIds,

      raceId,

      20000
    );

    const ranked = results.rows

      .filter(row =>

        row.status === 'finished' &&

        Number.isInteger(row.rank)
      )

      .sort((a, b) => a.rank - b.rank);

    for (const row of results.rows) {

      if (row.player) continue;

      const memberIds =

        Array.isArray(row.members) &&
        row.members.length

          ? row.members.map(member => member.id)

          : [row.id];

      const seen = new Set();

      for (const id of memberIds) {

        if (seen.has(id)) continue;

        seen.add(id);

        const athlete = this.database.getAthlete(id);

        if (!athlete) continue;

        athlete.recordResult({

          ...row,

          raceId
        });
      }
    }

    /*
       Create sporting rivalries between nearby finishers.
       A rivalry represents competition, not hostility.
    */

    for (let i = 0; i < ranked.length; i++) {

      const a = ranked[i];

      for (

        let j = i + 1;

        j < Math.min(ranked.length, i + 4);

        j++

      ) {

        const b = ranked[j];

        this.rivalries.updateRivalry(

          a.id,

          b.id,

          {

            raceId,

            rankGap: b.rank - a.rank,

            winner: a.id
          }
        );
      }
    }

    boundedPush(

      this.results,

      {

        raceId,

        season: this.season,

        format: results.format,

        winner: results.winner || null,

        rankings: ranked.map(row => ({

          id: row.id,

          name: row.name,

          country: row.country,

          rank: row.rank,

          officialTime: row.officialTime,

          player: row.player
        }))
      },

      RACE_AI_CONFIG.maxHistory
    );

    this.life?.markDirty?.();

    this.emit('race-results-processed', {

      raceId,

      finishers: ranked.length
    });

    return true;
  }


  /* =======================================================
     33. SEASON DEVELOPMENT & AI TRANSFER MARKET
  ======================================================= */

  advanceSeason(value) {

    const target = normalizeSeason(

      value,

      this.season
    );

    if (

      target <= this.season ||

      this.race?.isActive?.()

    ) {

      return [];
    }

    const events = [];

    while (this.season < target) {

      this.season++;

      this.database.advanceSeason(this.season);

      for (const athlete of this.database.getAthletes({

        includeRetired: true

      })) {

        events.push(

          ...this.brands.simulateSeason(

            athlete,

            this.season
          )
        );
      }
    }

    for (const event of events) {

      if (event.type !== 'transfer') continue;

      this.life?.addNews?.(

        'ai-brand-transfer',

        `${event.athleteName} 브랜드 이적`,

        `${event.previousBrand} → ${event.brand}`
      );
    }

    this.life?.markDirty?.();

    this.emit('season-advanced', {

      season: this.season,

      transferCount: events.filter(

        row => row.type === 'transfer'

      ).length
    });

    return copy(events);
  }


  /* =======================================================
     34. PUBLIC ATHLETE DATABASE API
  ======================================================= */

  getAthlete(id) {

    return this.database.getAthlete(id)

      ?.getState() || null;
  }

  getAthletes(filters = {}) {

    return this.database

      .getAthletes(filters)

      .map(athlete => athlete.getState());
  }

  getMaleAthletes() {

    return this.getAthletes({

      gender: 'male'
    });
  }

  getFemaleAthletes() {

    return this.getAthletes({

      gender: 'female'
    });
  }

  getNationalTeam(country, gender = null) {

    return this.getAthletes({

      country,

      ...(gender ? { gender } : {})
    });
  }

  getWorldStars(gender = null) {

    return this.getAthletes({

      starsOnly: true,

      ...(gender ? { gender } : {})
    });
  }

  getWorldRanking(filters = {}) {

    return this.database.getWorldRanking(

      filters
    );
  }

  getAthleteAttributes(id) {

    return this.database.getAthlete(id)

      ?.attributes.getState() || null;
  }

  getRivals(id) {

    return this.rivalries.getRivals(id);
  }

  getAthleteContracts(id) {

    return copy(

      this.database.getAthlete(id)?.contracts || []
    );
  }

  getBrandRoster(brand) {

    return this.brands.getBrandRoster(brand);
  }

  getTransferHistory() {

    return copy(this.brands.history);
  }

  getSessionState(id) {

    return this.sessions.get(String(id))

      ?.getState() || null;
  }

  getAllSessionStates() {

    return [...this.sessions.values()]

      .map(session => session.getState());
  }


  /* =======================================================
     35. AI PERFORMANCE ANALYTICS
  ======================================================= */

  getRaceAnalysis() {

    const skiing =

      this.race?.skiing ||

      this.skiing;

    return this.getAllSessionStates()

      .map(session => {

        const movement = safeCall(

          skiing?.getMovementReport?.bind(skiing),

          session.id
        );

        const competitor =

          this.race?.getCompetitor?.(session.id);

        return {

          ...session,

          name:

            session.athleteId

              ? this.database

                  .getAthlete(session.athleteId)?.name

              : competitor?.name,

          rank: competitor?.rank ?? null,

          virtualSpeedKmh:

            round(

              finite(competitor?.speed) * 3.6
            ),

          virtualEnergy:

            round(

              finite(competitor?.energy, 100)
            ),

          virtualDistance:

            round(

              finite(competitor?.distance)
            ),

          movement:

            movement || null
        };
      });
  }


  /* =======================================================
     36. AI SETTINGS
  ======================================================= */

  setDifficulty(difficulty) {

    this.difficulty = normalizeDifficulty(difficulty);

    for (const session of this.sessions.values()) {

      session.nextDecisionAt = 0;
    }

    this.emit('difficulty-change', {

      difficulty: this.difficulty
    });

    return this.difficulty;
  }

  setWorld(world) {

    this.world = world;
  }

  setSkiing(skiing) {

    this.skiing = skiing;
  }

  setLife(life) {

    this.life = life;
  }

  setNPCManager(manager) {

    this.npcManager = manager;
  }

  applySettings(settings = {}) {

    this.settings = {

      ...this.settings,

      ...settings
    };

    if (settings.aiDifficulty !== undefined) {

      this.setDifficulty(settings.aiDifficulty);
    }

    if (settings.aiAutoLaneControl !== undefined) {

      this.autoLaneControl =

        Boolean(settings.aiAutoLaneControl);
    }
  }

  resetSession() {

    this.sessions.clear();

    this.emit('session-reset');
  }


  /* =======================================================
     37. SAVE & RESTORE
========================================================= */

  getState() {

    return {

      format: 'BWP_RACE_AI_WORLD',

      version: 1,

      seed: this.seed,

      season: this.season,

      difficulty: this.difficulty,

      database: this.database.getState(),

      brands: this.brands.getState(),

      rivalries: this.rivalries.getState(),

      processedRaceIds:

        [...this.processedRaceIds],

      results: copy(this.results)
    };
  }

  restoreState(state = {}) {

    if (

      state.format !== 'BWP_RACE_AI_WORLD' ||

      state.version !== 1 ||

      this.race?.isActive?.()

    ) {

      return false;
    }

    const restored = this.database.restoreState(

      state.database
    );

    if (!restored) return false;

    this.seed = finite(state.seed, this.seed);

    this.season = this.database.season;

    this.difficulty = normalizeDifficulty(

      state.difficulty
    );

    this.brands.restoreState(

      state.brands || {}
    );

    this.rivalries.restoreState(

      state.rivalries || []
    );

    this.processedRaceIds =

      Array.isArray(state.processedRaceIds)

        ? state.processedRaceIds

            .map(String)

            .slice(-20000)

        : [];

    this.results =

      Array.isArray(state.results)

        ? copy(

            state.results.slice(

              -RACE_AI_CONFIG.maxHistory
            )
          )

        : [];

    this.sessions.clear();

    for (const athlete of this.database.getAthletes()) {

      this.brands.initializeAthlete(athlete);
    }

    return true;
  }


  /* =======================================================
     38. ACTION ROUTER
  ======================================================= */

  handleAction(action, context = {}) {

    switch (action) {

      case 'ai-difficulty':

        this.setDifficulty(

          context.dataset?.difficulty
        );

        return true;

      case 'ai-reset':

        this.resetSession();

        return true;

      case 'ai-world-ranking':

        this.emit('show-world-ranking', {

          ranking: this.getWorldRanking({

            gender: context.dataset?.gender
          })
        });

        return true;

      case 'ai-brand-roster':

        this.emit('show-brand-roster', {

          brand: context.dataset?.brand,

          athletes: this.getBrandRoster(

            context.dataset?.brand
          )
        });

        return true;

      default:

        return false;
    }
  }


  /* =======================================================
     39. EVENT ENGINE
  ======================================================= */

  emit(type, detail = {}) {

    if (typeof document === 'undefined') {

      return;
    }

    document.dispatchEvent(

      new CustomEvent(

        `bwp:race-ai:${type}`,

        {

          detail
        }
      )
    );
  }


  /* =======================================================
     40. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    const active = this.database.getAthletes();

    const male = active.filter(

      athlete => athlete.gender === 'male'
    );

    const female = active.filter(

      athlete => athlete.gender === 'female'
    );

    return {

      version: RACE_AI_CONFIG.version,

      initialized: this.initialized,

      disposed: this.disposed,

      season: this.season,

      difficulty: this.difficulty,

      totalAthletes:

        this.database.athletes.size,

      activeAthletes:

        active.length,

      maleAthletes:

        male.length,

      femaleAthletes:

        female.length,

      retiredAthletes:

        this.database.athletes.size -

        active.length,

      worldStars:

        active.filter(athlete => athlete.star).length,

      countries:

        Object.keys(AI_COUNTRIES).length,

      brands:

        Object.keys(AI_BRANDS).length,

      personalities:

        Object.keys(AI_PERSONALITIES).length,

      racingStyles:

        Object.keys(AI_RACING_STYLES).length,

      activeSessions:

        this.sessions.size,

      rivalries:

        this.rivalries.relationships.size,

      brandTransfers:

        this.brands.history.filter(

          row => row.type === 'transfer'

        ).length,

      processedRaces:

        this.processedRaceIds.length,

      autoRoster:

        this.autoRoster,

      autoLaneControl:

        this.autoLaneControl,

      integrations: {

        race: Boolean(this.race),

        skiing: Boolean(this.race?.skiing || this.skiing),

        world: Boolean(this.world),

        life: Boolean(this.life),

        npc: Boolean(this.npcManager)
      }
    };
  }


  /* =======================================================
     41. RESOURCE CLEANUP
  ======================================================= */

  dispose() {

    if (this.disposed) return;

    this.abortController.abort();

    this.detachRace();

    this.sessions.clear();

    this.database.athletes.clear();

    this.rivalries.relationships.clear();

    this.results = [];

    this.world = null;

    this.skiing = null;

    this.life = null;

    this.npcManager = null;

    this.initialized = false;

    this.disposed = true;
  }

}


/* =========================================================
   42. PUBLIC FACTORIES
========================================================= */

export function createRaceAI(options = {}) {

  const engine = new BWPRaceAI(options);

  try {

    return engine.initialize();

  } catch (error) {

    engine.dispose();

    throw error;
  }
}


export function createAIEngine(options = {}) {

  return createRaceAI(options);
}


export function createAthleteAI(options = {}) {

  return createRaceAI(options);
}


/* =========================================================
   43. PUBLIC DATABASE FUNCTIONS
========================================================= */

export function getAICountries() {

  return Object.entries(AI_COUNTRIES)

    .map(([code, name]) => ({

      code,

      name
    }));
}


export function getAIBrands() {

  return copy(AI_BRANDS);
}


export function getAIDifficulties() {

  return Object.entries(AI_DIFFICULTIES)

    .map(([id, data]) => ({

      id,

      ...data
    }));
}


export function getAIPersonalities() {

  return Object.entries(AI_PERSONALITIES)

    .map(([id, data]) => ({

      id,

      ...data
    }));
}


export function getAIRacingStyles() {

  return Object.entries(AI_RACING_STYLES)

    .map(([id, data]) => ({

      id,

      ...data
    }));
}


export function createWorldAthleteDatabase(
  options = {}
) {

  return new AIWorldDatabase(options);
}


/* =========================================================
   44. DEFAULT EXPORT
========================================================= */

export default createRaceAI;


/* =========================================================
   BIATHLON WORLD PRO

   ORIGINAL WORLD.
   ORIGINAL ATHLETES.
   ORIGINAL BRANDS.

   BUILD YOUR RIVALRY.
   BUILD YOUR CAREER.
   BUILD YOUR LEGACY.

   END OF FILE 18 / 37
========================================================= */
