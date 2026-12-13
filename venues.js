
/* =========================================================
   BIATHLON WORLD PRO
   FILE 25 / 37 — career/venues.js
   GLOBAL 3D VENUE SYSTEM PRO
   VERSION 0.8.0

   25 COUNTRIES / 35 FICTIONAL VENUES
   PROCEDURAL 3D SNOW ENVIRONMENTS
   SKI TUNNELS / OVERPASSES / ELEVATION
   STADIUMS / VILLAGES / WEATHER / LIGHTING
   VENUE RECORDS / SEASON INTEGRATION

   All courses, buildings, dimensions and weather values
   are original fictional game environments.
========================================================= */

import * as THREE from 'three';


/* =========================================================
   01. GLOBAL CONFIGURATION
========================================================= */

export const VENUE_CONFIG = Object.freeze({
  version: '0.8.0',
  defaultVenue: 'bwp-venue-kor-1',
  defaultQuality: 'high',
  defaultWeather: 'clear',
  maximumRecords: 5000,
  courseSampleInterval: 2.5,
  autosaveDelay: 1800,
  worldScale: 1
});

export const VENUE_QUALITY = Object.freeze({
  low: {
    name: 'LOW',
    trees: 180,
    spectators: 150,
    snow: 250,
    terrainResolution: 48,
    trackStep: 5,
    shadow: false,
    shadowSize: 512
  },
  medium: {
    name: 'MEDIUM',
    trees: 400,
    spectators: 500,
    snow: 800,
    terrainResolution: 70,
    trackStep: 3.5,
    shadow: false,
    shadowSize: 1024
  },
  high: {
    name: 'HIGH',
    trees: 850,
    spectators: 1400,
    snow: 2200,
    terrainResolution: 96,
    trackStep: 2.5,
    shadow: true,
    shadowSize: 2048
  },
  ultra: {
    name: 'ULTRA',
    trees: 1600,
    spectators: 3000,
    snow: 4500,
    terrainResolution: 128,
    trackStep: 1.8,
    shadow: true,
    shadowSize: 2048
  },
  cinematic: {
    name: 'CINEMATIC',
    trees: 2400,
    spectators: 4500,
    snow: 7000,
    terrainResolution: 150,
    trackStep: 1.3,
    shadow: true,
    shadowSize: 4096
  }
});

export const VENUE_WEATHER = Object.freeze({
  clear: {
    name: '맑음',
    sky: 0x9fc8ed,
    fog: 0.0008,
    light: 2.1,
    snowfall: 0,
    friction: 0.98
  },
  cloudy: {
    name: '흐림',
    sky: 0xabb9c6,
    fog: 0.0018,
    light: 1.2,
    snowfall: 0,
    friction: 0.96
  },
  snow: {
    name: '눈',
    sky: 0xb3c1cc,
    fog: 0.003,
    light: 1.1,
    snowfall: 0.65,
    friction: 0.92
  },
  heavySnow: {
    name: '폭설',
    sky: 0x98a8b5,
    fog: 0.006,
    light: 0.8,
    snowfall: 1,
    friction: 0.86
  },
  fog: {
    name: '안개',
    sky: 0xc2ccd4,
    fog: 0.008,
    light: 0.9,
    snowfall: 0,
    friction: 0.95
  }
});

export const VENUE_GRADES = Object.freeze({
  S: { label: '세계선수권급', scale: 1.35 },
  A: { label: '월드컵급', scale: 1.15 },
  B: { label: '국제컵급', scale: 1.00 },
  C: { label: '국내대회급', scale: 0.82 }
});


/* =========================================================
   02. GLOBAL VENUE DATABASE

   Country
   Index
   Fictional name
   Regional inspiration
   Environment
   Grade
   Approximate game course length
   Terrain relief
   Virtual temperature
   Architecture
   Tunnel count
   Elevated crossover
========================================================= */

const VENUE_ROWS = [

  /* ASIA — 5 */

  ['KOR', 1, '한빛 설원 경기장', '평창',
    'mountain', 'A', 1200, 31, -8, 'modern', 1, true],

  ['JPN', 1, 'Hikari Snow Arena', '노자와온센',
    'snowforest', 'B', 1050, 29, -7, 'japanese', 1, true],

  ['KAZ', 1, 'Steppe Horizon Arena', '슈친스크',
    'steppe', 'B', 1150, 21, -17, 'modern', 1, false],

  ['CHN', 1, 'Dragon Snow Arena', '장자커우',
    'mountain', 'S', 1500, 43, -13, 'modern', 2, true],

  ['CHN', 2, 'Northern Dragon Winter Park', '야부리',
    'snowforest', 'A', 1280, 37, -15, 'modern', 1, true],


  /* NORTHERN EUROPE — 6 */

  ['NOR', 1, 'Northern Fjord Arena', '오슬로',
    'nordic', 'S', 1450, 40, -5, 'nordic', 2, true],

  ['NOR', 2, 'Aurora Snow Park', '슈셴',
    'snowforest', 'B', 1250, 32, -11, 'nordic', 1, false],

  ['SWE', 1, 'Silver Forest Arena', '외스테르순드',
    'lake', 'S', 1400, 28, -9, 'nordic', 2, true],

  ['SWE', 2, 'Northern Pine Park', '이드레',
    'snowforest', 'B', 1200, 35, -12, 'nordic', 1, true],

  ['FIN', 1, 'Polar Lake Arena', '콘티올라흐티',
    'lake', 'A', 1350, 38, -10, 'nordic', 1, true],

  ['FIN', 2, 'Arctic Forest Park', '이마트라',
    'nordic', 'B', 1050, 19, -12, 'nordic', 1, false],


  /* WESTERN EUROPE — 11 */

  ['FRA', 1, 'Mont Blanc Horizon Arena', '르그랑보르낭',
    'alpine', 'S', 1420, 38, -4, 'alpine', 2, true],

  ['GER', 1, 'Winterwald Arena', '오버호프',
    'forest', 'S', 1450, 42, -5, 'modern', 2, true],

  ['GER', 2, 'Alpenstern Park', '루폴딩',
    'alpine', 'S', 1380, 32, -4, 'alpine', 1, true],

  ['GER', 3, 'Eisberg Stadium', '아르버',
    'forest', 'B', 1150, 34, -6, 'alpine', 1, false],

  ['ITA', 1, 'Monte Argento Arena', '안테르셀바',
    'alpine', 'S', 1500, 43, -8, 'alpine', 2, true],

  ['ITA', 2, 'Dolomite Horizon Park', '리드나운',
    'alpine', 'B', 1250, 35, -7, 'alpine', 1, true],

  ['ITA', 3, 'Valle Bianca Stadium', '마르텔',
    'alpine', 'B', 1320, 45, -10, 'alpine', 1, false],

  ['AUT', 1, 'Alpenkrone Arena', '호흐필첸',
    'alpine', 'S', 1380, 40, -7, 'alpine', 2, true],

  ['AUT', 2, 'Glacier Valley Park', '오베르틸리아흐',
    'alpine', 'B', 1250, 36, -8, 'alpine', 1, true],

  ['SUI', 1, 'Silver Alpine Arena', '렌처하이데',
    'alpine', 'S', 1420, 44, -9, 'modern', 2, true],

  ['BEL', 1, 'Winter Arden Arena', '엘젠보른',
    'forest', 'C', 850, 15, -2, 'european', 1, false],


  /* CENTRAL / EASTERN EUROPE — 6 */

  ['CZE', 1, 'Bohemian Snow Arena', '노베메스토',
    'forest', 'S', 1460, 35, -5, 'modern', 2, true],

  ['POL', 1, 'White Eagle Arena', '야쿠시체',
    'mountain', 'B', 1200, 30, -6, 'european', 1, true],

  ['UKR', 1, 'Carpathian Horizon Arena', '부코벨',
    'mountain', 'B', 1250, 38, -7, 'alpine', 1, true],

  ['SLO', 1, 'Emerald Alpine Arena', '포클류카',
    'snowforest', 'S', 1420, 40, -8, 'alpine', 2, true],

  ['SVK', 1, 'Tatra Horizon Arena', '오스르블리에',
    'mountain', 'B', 1180, 32, -6, 'european', 1, true],

  ['ROU', 1, 'Carpathian Snow Arena', '케일레 그라디스테이',
    'mountain', 'B', 1220, 34, -6, 'alpine', 1, false],


  /* BALTIC REGION — 3 */

  ['EST', 1, 'Baltic Pine Arena', '오테패',
    'forest', 'A', 1250, 30, -8, 'nordic', 1, true],

  ['LAT', 1, 'Amber Snow Arena', '마도나',
    'forest', 'B', 1080, 22, -9, 'european', 1, false],

  ['LTU', 1, 'Amber Winter Arena', '이그날리나',
    'lake', 'C', 950, 19, -7, 'european', 1, false],


  /* NORTH AMERICA — 3 */

  ['USA', 1, 'Summit Ridge Arena', '솔저할로우',
    'rockies', 'A', 1400, 45, -6, 'american', 2, true],

  ['USA', 2, 'Rocky Snow Park', '레이크플래시드',
    'mountain', 'B', 1250, 37, -10, 'american', 1, true],

  ['CAN', 1, 'Maple Snow Arena', '캔모어',
    'rockies', 'S', 1500, 47, -12, 'american', 2, true],


  /* OCEANIA — 1 */

  ['AUS', 1, 'Southern Alpine Arena', '마운트호섬',
    'southernAlpine', 'B', 1080, 35, -3, 'american', 1, false]

];


export const VENUE_COUNTRIES = Object.freeze({
  KOR: '대한민국',
  JPN: '일본',
  KAZ: '카자흐스탄',
  CHN: '중국',
  NOR: '노르웨이',
  SWE: '스웨덴',
  FIN: '핀란드',
  FRA: '프랑스',
  GER: '독일',
  ITA: '이탈리아',
  AUT: '오스트리아',
  SUI: '스위스',
  BEL: '벨기에',
  CZE: '체코',
  POL: '폴란드',
  UKR: '우크라이나',
  SLO: '슬로베니아',
  SVK: '슬로바키아',
  ROU: '루마니아',
  EST: '에스토니아',
  LAT: '라트비아',
  LTU: '리투아니아',
  USA: '미국',
  CAN: '캐나다',
  AUS: '호주'
});

export const VENUE_DATABASE = Object.freeze(
  VENUE_ROWS.map(row => {

    const [
      country,
      index,
      name,
      referenceRegion,
      environment,
      grade,
      courseLength,
      relief,
      temperature,
      architecture,
      tunnels,
      bridge
    ] = row;

    return Object.freeze({
      id: `bwp-venue-${country.toLowerCase()}-${index}`,
      country,
      countryName: VENUE_COUNTRIES[country],
      index,
      name,
      referenceRegion,
      environment,
      grade,
      internationalGrade: grade === 'S' || grade === 'A',
      courseLength,
      relief,
      temperature,
      architecture,
      tunnels,
      bridge,
      hemisphere: country === 'AUS' ? 'south' : 'north',
      width: grade === 'S' ? 9 : grade === 'A' ? 8 : 6.5,
      type: environment === 'alpine' ? 'mountain' : 'stadium',
      capacity: {
        S: 15000,
        A: 10000,
        B: 5000,
        C: 1800
      }[grade],
      fictional: true
    });
  })
);

export const BWP_VENUES = VENUE_DATABASE;


/* =========================================================
   03. ENVIRONMENT THEMES
========================================================= */

export const VENUE_THEMES = Object.freeze({
  alpine: {
    snow: 0xeaf5ff,
    tree: 0x244c40,
    rock: 0x84929c,
    mountainHeight: 170,
    forestDensity: 0.65
  },
  rockies: {
    snow: 0xe6f2ff,
    tree: 0x244b3d,
    rock: 0x71808a,
    mountainHeight: 195,
    forestDensity: 0.68
  },
  mountain: {
    snow: 0xeaf3fb,
    tree: 0x284c40,
    rock: 0x87939a,
    mountainHeight: 115,
    forestDensity: 0.78
  },
  nordic: {
    snow: 0xf1f7ff,
    tree: 0x234738,
    rock: 0x98a3aa,
    mountainHeight: 65,
    forestDensity: 0.90
  },
  forest: {
    snow: 0xe7eef4,
    tree: 0x1e4138,
    rock: 0x829097,
    mountainHeight: 55,
    forestDensity: 1
  },
  snowforest: {
    snow: 0xf0f7ff,
    tree: 0x284d42,
    rock: 0xa1afb9,
    mountainHeight: 95,
    forestDensity: 0.90
  },
  lake: {
    snow: 0xe6f2fb,
    tree: 0x2c5043,
    rock: 0x899ca9,
    mountainHeight: 36,
    forestDensity: 0.75
  },
  steppe: {
    snow: 0xe6edf7,
    tree: 0x516d58,
    rock: 0x8d969c,
    mountainHeight: 28,
    forestDensity: 0.22
  },
  southernAlpine: {
    snow: 0xecf4f7,
    tree: 0x587362,
    rock: 0x8b939a,
    mountainHeight: 105,
    forestDensity: 0.45
  }
});

export const ARCHITECTURE_THEMES = Object.freeze({
  modern: {
    wall: 0xd2d9e0,
    roof: 0x34485c,
    glass: 0x76a3c1
  },
  nordic: {
    wall: 0x8d5845,
    roof: 0x2e3841,
    glass: 0x90b7cb
  },
  alpine: {
    wall: 0xb39a7d,
    roof: 0x594435,
    glass: 0x8ab2c7
  },
  japanese: {
    wall: 0xd2c6b3,
    roof: 0x353f47,
    glass: 0x8eacbc
  },
  european: {
    wall: 0xc3b7a3,
    roof: 0x6a4238,
    glass: 0x89aaba
  },
  american: {
    wall: 0x96785a,
    roof: 0x354c49,
    glass: 0x88adc6
  }
});


/* =========================================================
   04. UTILITIES
========================================================= */

const TAU = Math.PI * 2;

const UP = new THREE.Vector3(0, 1, 0);

const FORWARD = new THREE.Vector3(0, 0, 1);

const clone = value =>
  value == null ? value : JSON.parse(JSON.stringify(value));

const clamp = (value, minimum, maximum) =>
  Math.max(minimum, Math.min(maximum, value));

const number = (value, fallback = 0) => {
  if (value == null) return fallback;
  const result = Number(value);
  return Number.isFinite(result) ? result : fallback;
};

function hash(value) {
  let state = 2166136261;

  for (const char of String(value)) {
    state ^= char.charCodeAt(0);
    state = Math.imul(state, 16777619);
  }

  return state >>> 0;
}

function randomGenerator(seed) {
  let state = hash(seed) || 1;

  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function wrapDistance(distance, length) {
  return ((distance % length) + length) % length;
}

function circularDistance(a, b, length) {
  const difference = Math.abs(
    wrapDistance(a - b, length)
  );

  return Math.min(difference, length - difference);
}

function asVector(value, z = 0) {
  if (value?.isVector3) return value.clone();

  if (typeof value === 'number') {
    return new THREE.Vector3(value, 0, z);
  }

  return new THREE.Vector3(
    number(value?.x),
    number(value?.y),
    number(value?.z)
  );
}

function makeMaterial(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.88,
    ...options
  });
}

function addMesh(parent, geometry, material, position, rotation) {
  const mesh = new THREE.Mesh(geometry, material);

  if (position) mesh.position.copy(position);

  if (rotation) mesh.rotation.set(
    rotation.x || 0,
    rotation.y || 0,
    rotation.z || 0
  );

  mesh.receiveShadow = true;

  parent.add(mesh);

  return mesh;
}

function box(parent, x, y, z, material, position) {
  return addMesh(
    parent,
    new THREE.BoxGeometry(x, y, z),
    material,
    position
  );
}

function orientAlong(object, tangent) {
  object.quaternion.setFromUnitVectors(
    FORWARD,
    tangent.clone().normalize()
  );
}

function disposeObject(root) {
  if (!root) return;

  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  root.traverse(object => {
    if (object.geometry) geometries.add(object.geometry);

    if (object.material) {
      const list = Array.isArray(object.material)
        ? object.material
        : [object.material];

      for (const material of list) {
        materials.add(material);

        for (const value of Object.values(material)) {
          if (value?.isTexture) textures.add(value);
        }
      }
    }
  });

  root.removeFromParent();

  textures.forEach(texture => texture.dispose());
  materials.forEach(material => material.dispose());
  geometries.forEach(geometry => geometry.dispose());
}


/* =========================================================
   05. VENUE CATALOG
========================================================= */

export class VenueCatalog {

  constructor() {
    this.database = new Map(
      VENUE_DATABASE.map(venue => [venue.id, venue])
    );
  }

  getVenue(id) {
    const venue = this.database.get(
      typeof id === 'object' ? id?.id : id
    );

    return venue ? { ...venue } : null;
  }

  getVenues(filters = {}) {
    if (typeof filters === 'string') {
      filters = { country: filters };
    }

    return [...this.database.values()]
      .filter(venue => {
        if (filters.country &&
          venue.country !== filters.country) return false;

        if (filters.grade &&
          venue.grade !== filters.grade) return false;

        if (filters.environment &&
          venue.environment !== filters.environment) return false;

        if (filters.internationalGrade === true &&
          !venue.internationalGrade) return false;

        return true;
      })
      .map(venue => ({ ...venue }));
  }

  getCountries() {
    return Object.entries(VENUE_COUNTRIES)
      .map(([country, name]) => ({
        country,
        name,
        venues: this.getVenues({ country }).length
      }));
  }

  selectVenue(options = {}) {
    if (typeof options === 'string') {
      options = { country: options };
    }

    const country = options.hostCountry || options.country;
    const international = [
      'worldCup',
      'worldChampionship',
      'winterGames'
    ].includes(options.level);

    let pool = this.getVenues({
      country,
      internationalGrade: international
    });

    if (!pool.length && country) {
      pool = this.getVenues({ country });
    }

    if (!pool.length) {
      pool = this.getVenues({
        internationalGrade: international
      });
    }

    if (!pool.length) pool = this.getVenues();

    const index = hash(
      `${options.id || ''}:${options.season || 2027}:${country || ''}`
    ) % pool.length;

    return pool[index];
  }
}


/* =========================================================
   06. PROCEDURAL 3D SKI COURSE

   Original closed routes.
   Selected fictional venues use grade-separated loops.
========================================================= */

export class VenueCourse {

  constructor(venue, quality) {
    this.venue = venue;
    this.quality = quality;
    this.id = `${venue.id}-course`;
    this.name = `${venue.name} 스키 코스`;
    this.width = venue.width;

    this.curve = null;
    this.length = 0;
    this.samples = [];
    this.tunnels = [];
    this.bridges = [];

    this.minHeight = 0;
    this.maxHeight = 0;
    this.elevationGain = 0;
    this.elevationLoss = 0;

    this.generate();
  }

  generate() {
    const random = randomGenerator(
      `${this.venue.id}:course`
    );

    const points = [];
    const phase = random() * TAU;
    const rotation = random() * TAU;

    const baseHeight = 12;

    const radius = this.venue.courseLength / (
      this.venue.bridge ? 10.2 : 6.7
    );

    for (let index = 0; index < 64; index++) {
      const t = index / 64 * TAU + Math.PI / 2;

      let x;
      let z;

      if (this.venue.bridge) {
        x = Math.sin(t) * radius;
        z = Math.sin(2 * t) * radius * 0.66;
      } else {
        const variation =
          1 + Math.sin(t * 3 + phase) * 0.13;

        x = Math.cos(t) * radius * variation;
        z = Math.sin(t) * radius * 0.88 * variation;
      }

      let y = baseHeight +
        this.venue.relief * (
          Math.sin(t + phase) * 0.25 +
          Math.cos(t * 2) * 0.18
        );

      if (this.venue.bridge) {
        y += Math.pow(
          Math.max(0, Math.cos(t)), 8
        ) * 13;
      }

      points.push(new THREE.Vector3(
        x * Math.cos(rotation) - z * Math.sin(rotation),
        y,
        x * Math.sin(rotation) + z * Math.cos(rotation)
      ));
    }

    this.curve = new THREE.CatmullRomCurve3(
      points,
      true,
      'centripetal'
    );

    this.curve.arcLengthDivisions = 2500;
    this.curve.updateArcLengths();

    const scale = this.venue.courseLength /
      this.curve.getLength();

    for (const point of points) {
      point.x *= scale;
      point.z *= scale;
    }

    this.curve.updateArcLengths();
    this.length = this.curve.getLength();

    this.generateSamples();
    this.generateStructures();
  }

  generateSamples() {
    const count = Math.max(
      200,
      Math.ceil(
        this.length / VENUE_CONFIG.courseSampleInterval
      )
    );

    this.samples = [];

    this.minHeight = Infinity;
    this.maxHeight = -Infinity;

    this.elevationGain = 0;
    this.elevationLoss = 0;

    let previous = null;

    for (let index = 0; index <= count; index++) {
      const fraction = index / count;

      const point = this.curve.getPointAt(fraction);

      this.samples.push({
        distance: fraction * this.length,
        position: point.clone(),
        height: point.y,
        progress: fraction
      });

      this.minHeight = Math.min(
        this.minHeight,
        point.y
      );

      this.maxHeight = Math.max(
        this.maxHeight,
        point.y
      );

      if (previous) {
        const change = point.y - previous.y;

        if (change > 0) {
          this.elevationGain += change;
        } else {
          this.elevationLoss -= change;
        }
      }

      previous = point;
    }
  }

  generateStructures() {
    this.bridges = [];
    this.tunnels = [];

    if (this.venue.bridge) {
      const centerCandidates = this.samples
        .filter(sample => {
          const p = sample.position;

          return Math.hypot(p.x, p.z) < 16;
        })
        .sort((a, b) => b.height - a.height);

      if (centerCandidates.length) {
        const center = centerCandidates[0].distance;

        this.bridges.push({
          id: `${this.id}-bridge-1`,
          type: 'bridge',
          center,
          start: center - 22,
          end: center + 22,
          length: 44
        });
      }
    }

    const candidates = [
      0.14, 0.38, 0.57, 0.88
    ];

    for (const fraction of candidates) {
      if (this.tunnels.length >= this.venue.tunnels) break;

      const center = this.length * fraction;

      const overlapsBridge = this.bridges.some(
        bridge => circularDistance(
          center,
          bridge.center,
          this.length
        ) < 65
      );

      if (overlapsBridge) continue;

      const length = 24 + this.tunnels.length * 7;

      this.tunnels.push({
        id: `${this.id}-tunnel-${this.tunnels.length + 1}`,
        type: 'tunnel',
        center,
        start: center - length / 2,
        end: center + length / 2,
        length
      });
    }
  }

  sampleCourse(distance, lane = 0) {
    const d = wrapDistance(
      number(distance),
      this.length
    );

    const progress = d / this.length;

    const position = this.curve.getPointAt(progress);

    const tangent = this.curve.getTangentAt(progress)
      .normalize();

    const side = new THREE.Vector3(
      tangent.z,
      0,
      -tangent.x
    ).normalize();

    position.addScaledVector(
      side,
      clamp(
        number(lane),
        -this.width / 2,
        this.width / 2
      )
    );

    const horizontal = Math.hypot(
      tangent.x,
      tangent.z
    );

    const structure = this.getStructureAt(d);

    return {
      position,
      tangent,
      side,
      heading: Math.atan2(
        tangent.x,
        tangent.z
      ),
      slopePercent: tangent.y /
        Math.max(0.001, horizontal) * 100,
      progress,
      distance: d,
      lane,
      structure: structure?.type || null,
      insideTunnel: structure?.type === 'tunnel',
      onBridge: structure?.type === 'bridge'
    };
  }

  getStructureAt(distance) {
    return [...this.tunnels, ...this.bridges]
      .find(structure =>
        circularDistance(
          distance,
          structure.center,
          this.length
        ) <= structure.length / 2
      ) || null;
  }

  getNearestSample(x, z, groundOnly = false) {
    let closest = null;
    let minimum = Infinity;

    for (const sample of this.samples) {
      if (
        groundOnly &&
        this.bridges.some(bridge =>
          circularDistance(
            sample.distance,
            bridge.center,
            this.length
          ) < bridge.length * 0.65
        )
      ) continue;

      const dx = x - sample.position.x;
      const dz = z - sample.position.z;
      const distance = dx * dx + dz * dz;

      if (distance < minimum) {
        minimum = distance;
        closest = sample;
      }
    }

    return {
      sample: closest,
      distance: Math.sqrt(minimum)
    };
  }

  getElevationProfile(count = 160) {
    count = Math.max(2, Math.min(1000, count));

    return Array.from({ length: count + 1 }, (_, index) => {
      const distance = index / count * this.length;
      const sample = this.sampleCourse(distance);

      return {
        distance,
        elevation: sample.position.y - this.minHeight,
        height: sample.position.y,
        slopePercent: sample.slopePercent
      };
    });
  }

  getInfo() {
    return {
      id: this.id,
      name: this.name,
      length: this.length,
      width: this.width,
      curve: this.curve,
      samples: this.samples,
      minHeight: this.minHeight,
      maxHeight: this.maxHeight,
      elevationGain: this.elevationGain,
      elevationLoss: this.elevationLoss,
      tunnels: clone(this.tunnels),
      bridges: clone(this.bridges),
      fictional: true
    };
  }
}


/* =========================================================
   07. TERRAIN HEIGHT ENGINE
========================================================= */

export class VenueTerrain {

  constructor(course, venue, quality) {
    this.course = course;
    this.venue = venue;
    this.quality = quality;

    this.theme = VENUE_THEMES[venue.environment];

    const bounds = new THREE.Box3();

    course.samples.forEach(sample =>
      bounds.expandByPoint(sample.position)
    );

    this.bounds = bounds;

    this.size = Math.max(
      bounds.max.x - bounds.min.x,
      bounds.max.z - bounds.min.z
    ) + 260;

    this.center = bounds.getCenter(
      new THREE.Vector3()
    );

    this.mesh = null;
    this.seed = hash(venue.id) % 200;
  }

  getHeight(x, z) {
    const terrain =
      Math.sin(x * 0.013 + this.seed) * 4 +
      Math.cos(z * 0.011) * 4 +
      Math.sin((x + z) * 0.021) * 1.5;

    const nearest = this.course.getNearestSample(
      x,
      z,
      true
    );

    const base = this.course.minHeight - 4 + terrain;

    if (!nearest.sample) return base;

    const distance = nearest.distance;

    const blend = clamp(
      (distance - this.course.width / 2) / 28,
      0,
      1
    );

    const smooth = blend * blend * (3 - 2 * blend);

    return THREE.MathUtils.lerp(
      nearest.sample.position.y - 0.75,
      base,
      smooth
    );
  }

  create(parent) {
    const resolution = this.quality.terrainResolution;

    const geometry = new THREE.PlaneGeometry(
      this.size,
      this.size,
      resolution,
      resolution
    );

    geometry.rotateX(-Math.PI / 2);

    const positions = geometry.attributes.position;
    const colors = [];
    const snow = new THREE.Color(this.theme.snow);

    for (let index = 0; index < positions.count; index++) {
      const x = positions.getX(index) + this.center.x;
      const z = positions.getZ(index) + this.center.z;

      positions.setXYZ(
        index,
        x,
        this.getHeight(x, z),
        z
      );

      const shade = 0.96 +
        Math.sin(x * 0.09 + z * 0.04) * 0.025;

      colors.push(
        snow.r * shade,
        snow.g * shade,
        snow.b * shade
      );
    }

    geometry.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(colors, 3)
    );

    geometry.computeVertexNormals();

    this.mesh = addMesh(
      parent,
      geometry,
      makeMaterial(0xffffff, {
        vertexColors: true
      })
    );

    this.mesh.name = 'BWP Snow Terrain';

    return this.mesh;
  }
}


/* =========================================================
   08. SKI TRACK MESH
========================================================= */

function createTrackRibbon(
  parent,
  course,
  quality,
  material,
  left,
  right,
  offsetY = 0.05
) {
  const vertices = [];
  const indices = [];
  const uv = [];

  const segments = Math.ceil(
    course.length / quality.trackStep
  );

  for (let index = 0; index <= segments; index++) {
    const distance = index / segments * course.length;

    const a = course.sampleCourse(distance, left);
    const b = course.sampleCourse(distance, right);

    vertices.push(
      a.position.x,
      a.position.y + offsetY,
      a.position.z,

      b.position.x,
      b.position.y + offsetY,
      b.position.z
    );

    uv.push(
      0, distance / 8,
      1, distance / 8
    );

    if (index < segments) {
      const vertex = index * 2;

      indices.push(
        vertex,
        vertex + 2,
        vertex + 1,

        vertex + 1,
        vertex + 2,
        vertex + 3
      );
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(uv, 2)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return addMesh(parent, geometry, material);
}

function buildSkiTrack(parent, course, quality) {
  const group = new THREE.Group();

  group.name = 'BWP Ski Track';

  parent.add(group);

  const snowMaterial = makeMaterial(0xf3f8ff, {
    side: THREE.DoubleSide
  });

  createTrackRibbon(
    group,
    course,
    quality,
    snowMaterial,
    -course.width / 2,
    course.width / 2
  );

  const grooveMaterial = makeMaterial(0xc4d4e2, {
    side: THREE.DoubleSide
  });

  for (const edge of [-1, 1]) {
    const center = edge * course.width * 0.36;

    for (const offset of [-0.12, 0.12]) {
      createTrackRibbon(
        group,
        course,
        quality,
        grooveMaterial,
        center + offset - 0.025,
        center + offset + 0.025,
        0.065
      );
    }
  }

  return group;
}


/* =========================================================
   09. 3D TUNNEL GENERATOR

   Walk-through / ski-through original course tunnels.
   Open ends, overhead roof, interior lamps.
========================================================= */

function buildTunnel(parent, course, tunnel) {
  const group = new THREE.Group();

  group.name = tunnel.id;

  parent.add(group);

  const concrete = makeMaterial(0x78848e);
  const inner = makeMaterial(0x9aa3a9);

  const lamp = makeMaterial(0xfff0cd, {
    emissive: 0xffc879,
    emissiveIntensity: 1.5
  });

  const tunnelWidth = course.width + 2.2;
  const tunnelHeight = 4.8;

  const segments = Math.ceil(tunnel.length / 3);

  const segmentLength = tunnel.length / segments;

  for (let index = 0; index < segments; index++) {
    const distance = tunnel.start +
      (index + 0.5) * segmentLength;

    const sample = course.sampleCourse(distance);

    const section = new THREE.Group();

    section.position.copy(sample.position);

    orientAlong(section, sample.tangent);

    group.add(section);

    for (const side of [-1, 1]) {
      const wall = box(
        section,
        0.55,
        tunnelHeight,
        segmentLength + 0.1,
        concrete,
        new THREE.Vector3(
          side * tunnelWidth / 2,
          tunnelHeight / 2,
          0
        )
      );

      wall.castShadow = true;
    }

    const roof = box(
      section,
      tunnelWidth + 0.6,
      0.7,
      segmentLength + 0.1,
      inner,
      new THREE.Vector3(
        0,
        tunnelHeight + 0.35,
        0
      )
    );

    roof.castShadow = true;

    if (index % 2 === 0) {
      box(
        section,
        0.7,
        0.13,
        0.45,
        lamp,
        new THREE.Vector3(
          0,
          tunnelHeight - 0.13,
          0
        )
      );
    }
  }

  const center = course.sampleCourse(tunnel.center);

  const light = new THREE.PointLight(
    0xffe5bd,
    15,
    18,
    2
  );

  light.position.copy(center.position);
  light.position.y += tunnelHeight - 0.7;

  group.add(light);

  return group;
}


/* =========================================================
   10. ELEVATED CROSSOVER / BRIDGE
========================================================= */

function buildBridge(parent, course, bridge, terrain) {
  const group = new THREE.Group();

  group.name = bridge.id;

  parent.add(group);

  const concrete = makeMaterial(0x72808b);
  const steel = makeMaterial(0x445769);

  const segments = Math.ceil(bridge.length / 4);

  const length = bridge.length / segments;

  for (let index = 0; index < segments; index++) {
    const distance = bridge.start + (index + 0.5) * length;

    const sample = course.sampleCourse(distance);

    const section = new THREE.Group();

    section.position.copy(sample.position);

    orientAlong(section, sample.tangent);

    group.add(section);

    box(
      section,
      course.width + 1,
      0.65,
      length + 0.12,
      concrete,
      new THREE.Vector3(0, -0.38, 0)
    );

    for (const sign of [-1, 1]) {
      const edge = sign * (course.width / 2 + 0.15);

      box(
        section,
        0.13,
        1.15,
        length + 0.05,
        steel,
        new THREE.Vector3(edge, 0.65, 0)
      );

      box(
        section,
        0.18,
        0.12,
        length + 0.05,
        steel,
        new THREE.Vector3(edge, 1.28, 0)
      );
    }

    if (index === 1 || index === segments - 2) {
      for (const sign of [-1, 1]) {
        const p = sample.position.clone()
          .addScaledVector(
            sample.side,
            sign * (course.width / 2 + 0.4)
          );

        const ground = terrain.getHeight(p.x, p.z);

        const height = p.y - ground - 0.4;

        if (height > 0.5) {
          box(
            group,
            0.9,
            height,
            0.9,
            concrete,
            new THREE.Vector3(
              p.x,
              ground + height / 2,
              p.z
            )
          );
        }
      }
    }
  }

  return group;
}


/* =========================================================
   11. MOUNTAIN BACKGROUND
========================================================= */

function buildMountains(parent, terrain, theme, venue) {
  const group = new THREE.Group();

  group.name = 'BWP Mountain Scenery';

  parent.add(group);

  const random = randomGenerator(
    `${venue.id}:mountains`
  );

  const count = 22;

  for (let index = 0; index < count; index++) {
    const angle = index / count * TAU;

    const distance = terrain.size * (
      0.63 + random() * 0.25
    );

    const radius = 45 + random() * 75;

    const height = theme.mountainHeight *
      (0.45 + random() * 0.85);

    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;

    const base = addMesh(
      group,
      new THREE.ConeGeometry(
        radius,
        height,
        7
      ),
      makeMaterial(theme.rock),
      new THREE.Vector3(
        x,
        height / 2 - 8,
        z
      )
    );

    base.rotation.y = random() * TAU;

    addMesh(
      group,
      new THREE.ConeGeometry(
        radius * 0.57,
        height * 0.55,
        7
      ),
      makeMaterial(theme.snow),
      new THREE.Vector3(
        x,
        height * 0.725 - 7.5,
        z
      ),
      { y: base.rotation.y }
    );
  }

  return group;
}


/* =========================================================
   12. INSTANCED FOREST SYSTEM
========================================================= */

function buildForest(parent, terrain, course, theme, quality, venue) {
  const random = randomGenerator(
    `${venue.id}:forest`
  );

  const target = Math.floor(
    quality.trees * theme.forestDensity
  );

  const locations = [];

  const half = terrain.size * 0.48;

  for (
    let attempt = 0;
    locations.length < target && attempt < target * 12;
    attempt++
  ) {
    const x = terrain.center.x + (random() * 2 - 1) * half;
    const z = terrain.center.z + (random() * 2 - 1) * half;

    const nearest = course.getNearestSample(x, z);

    if (
      nearest.distance < course.width / 2 + 5
    ) continue;

    const stadium = course.sampleCourse(0).position;

    if (
      Math.hypot(x - stadium.x, z - stadium.z) < 88
    ) continue;

    locations.push({
      x,
      z,
      y: terrain.getHeight(x, z),
      size: 0.65 + random() * 0.95,
      rotation: random() * TAU
    });
  }

  const group = new THREE.Group();

  group.name = 'BWP Instanced Forest';

  parent.add(group);

  const dummy = new THREE.Object3D();

  const trunk = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.27, 2.4, 6),
    makeMaterial(0x624b3d),
    locations.length
  );

  const foliage = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.7, 6.0, 7),
    makeMaterial(theme.tree),
    locations.length
  );

  const snow = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.30, 4.5, 7),
    makeMaterial(0xf0f6ff),
    locations.length
  );

  locations.forEach((tree, index) => {
    const size = tree.size;

    dummy.rotation.set(0, tree.rotation, 0);

    dummy.scale.setScalar(size);

    dummy.position.set(
      tree.x,
      tree.y + 1.2 * size,
      tree.z
    );

    dummy.updateMatrix();

    trunk.setMatrixAt(index, dummy.matrix);

    dummy.position.y = tree.y + 4.5 * size;
    dummy.updateMatrix();

    foliage.setMatrixAt(index, dummy.matrix);

    dummy.position.y = tree.y + 5.25 * size;
    dummy.updateMatrix();

    snow.setMatrixAt(index, dummy.matrix);
  });

  trunk.instanceMatrix.needsUpdate = true;
  foliage.instanceMatrix.needsUpdate = true;
  snow.instanceMatrix.needsUpdate = true;

  foliage.castShadow = quality.shadow;

  group.add(trunk, foliage, snow);

  return group;
}


/* =========================================================
   13. ARCHITECTURAL BUILDING FACTORY
========================================================= */

function buildBuilding(parent, terrain, options) {
  const theme = ARCHITECTURE_THEMES[
    options.architecture || 'modern'
  ];

  const width = options.width || 16;
  const depth = options.depth || 12;
  const floors = options.floors || 2;

  const height = floors * 3;

  const group = new THREE.Group();

  group.name = options.id;

  group.position.set(
    options.x,
    terrain.getHeight(options.x, options.z),
    options.z
  );

  group.rotation.y = options.rotation || 0;

  parent.add(group);

  const wall = makeMaterial(theme.wall);
  const roof = makeMaterial(theme.roof);

  const windows = makeMaterial(theme.glass, {
    metalness: 0.2,
    roughness: 0.25,
    emissive: 0x172b3d,
    emissiveIntensity: 0.18
  });

  const building = box(
    group,
    width,
    height,
    depth,
    wall,
    new THREE.Vector3(0, height / 2, 0)
  );

  building.castShadow = true;

  if (
    options.architecture === 'alpine' ||
    options.architecture === 'nordic' ||
    options.architecture === 'japanese'
  ) {
    const roofMesh = addMesh(
      group,
      new THREE.CylinderGeometry(
        0,
        width * 0.76,
        3.8,
        4
      ),
      roof,
      new THREE.Vector3(
        0,
        height + 1.8,
        0
      ),
      { y: Math.PI / 4 }
    );

    roofMesh.scale.z = depth / width;

    roofMesh.castShadow = true;

  } else {
    box(
      group,
      width + 0.6,
      0.6,
      depth + 0.6,
      roof,
      new THREE.Vector3(
        0,
        height + 0.3,
        0
      )
    );
  }

  for (let floor = 0; floor < floors; floor++) {
    for (
      let x = -width / 2 + 1.8;
      x < width / 2 - 0.8;
      x += 3.2
    ) {
      box(
        group,
        1.6,
        1.45,
        0.13,
        windows,
        new THREE.Vector3(
          x,
          floor * 3 + 1.75,
          depth / 2 + 0.07
        )
      );
    }
  }

  box(
    group,
    1.8,
    2.5,
    0.2,
    roof,
    new THREE.Vector3(
      0,
      1.25,
      depth / 2 + 0.12
    )
  );

  return {
    id: options.id,
    name: options.name,
    type: options.type,
    position: group.position.clone(),
    entrance: new THREE.Vector3(
      0,
      0,
      depth / 2 + 2.5
    ).applyMatrix4(
      group.updateMatrixWorld(true) || group.matrixWorld
    ),
    object: group
  };
}


/* =========================================================
   14. TEXT SIGN GENERATOR
========================================================= */

function createSign(text, width = 8, height = 2) {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');

  canvas.width = 1024;
  canvas.height = 256;

  const context = canvas.getContext('2d');

  if (!context) return null;

  context.fillStyle = '#10253f';
  context.fillRect(0, 0, 1024, 256);

  context.fillStyle = '#eff7ff';
  context.font = 'bold 58px sans-serif';

  context.textAlign = 'center';
  context.textBaseline = 'middle';

  context.fillText(
    String(text),
    512,
    128,
    970
  );

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.DoubleSide
    })
  );
}


/* =========================================================
   15. LIVE STADIUM SCOREBOARD
========================================================= */

export class VenueScoreboard {

  constructor(parent, position, rotation = 0) {
    this.canvas = null;
    this.context = null;
    this.texture = null;
    this.lastContent = '';

    this.group = new THREE.Group();

    this.group.name = 'BWP Live Scoreboard';

    this.group.position.copy(position);

    this.group.rotation.y = rotation;

    parent.add(this.group);

    const support = makeMaterial(0x263a4c);

    box(
      this.group,
      1.1, 6, 1.1,
      support,
      new THREE.Vector3(-4.5, 3, 0)
    );

    box(
      this.group,
      1.1, 6, 1.1,
      support,
      new THREE.Vector3(4.5, 3, 0)
    );

    box(
      this.group,
      12, 6.5, 0.8,
      support,
      new THREE.Vector3(0, 8, 0)
    );

    if (typeof document === 'undefined') return;

    this.canvas = document.createElement('canvas');

    this.canvas.width = 1024;
    this.canvas.height = 512;

    this.context = this.canvas.getContext('2d');

    if (!this.context) return;

    this.texture = new THREE.CanvasTexture(this.canvas);

    this.texture.colorSpace = THREE.SRGBColorSpace;

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(11.6, 6.1),
      new THREE.MeshBasicMaterial({
        map: this.texture
      })
    );

    screen.position.set(0, 8, 0.42);

    this.group.add(screen);

    this.update({
      title: 'BIATHLON WORLD PRO',
      phase: 'READY',
      elapsed: 0,
      rows: []
    });
  }

  formatTime(seconds) {
    if (!Number.isFinite(seconds)) return '--:--';

    const minutes = Math.floor(seconds / 60);

    return `${minutes}:${(
      seconds % 60
    ).toFixed(1).padStart(4, '0')}`;
  }

  update(data = {}) {
    if (!this.context) return;

    const rows = (data.rows || []).slice(0, 5);

    const signature = JSON.stringify({
      title: data.title,
      phase: data.phase,
      elapsed: Math.floor(number(data.elapsed)),
      rows
    });

    if (signature === this.lastContent) return;

    this.lastContent = signature;

    const ctx = this.context;

    ctx.fillStyle = '#09192b';
    ctx.fillRect(0, 0, 1024, 512);

    ctx.fillStyle = '#2063a0';
    ctx.fillRect(0, 0, 1024, 86);

    ctx.font = 'bold 40px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(
      String(data.title || 'BWP'),
      30,
      56,
      720
    );

    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#a7d9ff';

    ctx.fillText(
      this.formatTime(number(data.elapsed)),
      800,
      55
    );

    ctx.font = '24px sans-serif';

    ctx.fillText(
      String(data.phase || ''),
      30,
      120
    );

    rows.forEach((row, index) => {
      const y = 148 + index * 67;

      ctx.fillStyle = row.player
        ? '#245d89'
        : index % 2
          ? '#152e46'
          : '#10253b';

      ctx.fillRect(18, y, 988, 60);

      ctx.font = 'bold 32px sans-serif';

      ctx.fillStyle = '#ffffff';

      ctx.fillText(
        String(row.rank || index + 1),
        40,
        y + 42
      );

      ctx.font = '29px sans-serif';

      ctx.fillText(
        String(row.name || ''),
        125,
        y + 42,
        570
      );

      ctx.fillStyle = '#a6d6ff';

      const time = Number.isFinite(row.finishTime)
        ? this.formatTime(row.finishTime)
        : `+${number(row.gap).toFixed(1)}`;

      ctx.fillText(time, 800, y + 42, 180);
    });

    this.texture.needsUpdate = true;
  }
}


/* =========================================================
   16. GRANDSTAND AND SPECTATORS
========================================================= */

function buildGrandstand(parent, position, rotation, venue, quality) {
  const group = new THREE.Group();

  group.position.copy(position);

  group.rotation.y = rotation;

  parent.add(group);

  const concrete = makeMaterial(0x9aa7b0);
  const seat = makeMaterial(0x3d668e);
  const steel = makeMaterial(0x34495d);

  const scale = VENUE_GRADES[venue.grade].scale;

  const width = 28 * scale;

  const rows = venue.grade === 'S' ? 9 : 6;

  const seats = [];

  for (let row = 0; row < rows; row++) {
    const y = 0.5 + row * 0.65;
    const z = row * 1.0;

    box(
      group,
      width,
      0.65,
      1.05,
      concrete,
      new THREE.Vector3(0, y, z)
    );

    box(
      group,
      width - 0.5,
      0.18,
      0.65,
      seat,
      new THREE.Vector3(0, y + 0.42, z)
    );

    for (
      let x = -width / 2 + 0.6;
      x < width / 2;
      x += 0.68
    ) {
      seats.push({
        x,
        y: y + 0.5,
        z
      });
    }
  }

  for (const sign of [-1, 1]) {
    box(
      group,
      0.45,
      rows * 0.7 + 2.4,
      0.45,
      steel,
      new THREE.Vector3(
        sign * width / 2,
        (rows * 0.7 + 2.4) / 2,
        rows - 1
      )
    );
  }

  const roof = box(
    group,
    width + 2,
    0.55,
    rows + 2,
    steel,
    new THREE.Vector3(
      0,
      rows * 0.7 + 2.5,
      rows / 2
    )
  );

  roof.castShadow = quality.shadow;

  const count = Math.min(
    seats.length,
    Math.floor(quality.spectators / 4)
  );

  const body = new THREE.InstancedMesh(
    new THREE.CapsuleGeometry(0.19, 0.58, 2, 5),
    makeMaterial(0xffffff),
    count
  );

  const head = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.15, 6, 5),
    makeMaterial(0xe5bc96),
    count
  );

  const random = randomGenerator(
    `${venue.id}:${position.x}:${position.z}`
  );

  const palette = [
    0x264c75,
    0xc64444,
    0xe6bd49,
    0x386b55,
    0xe6e9ec,
    0x383d4d
  ];

  const dummy = new THREE.Object3D();

  for (let index = 0; index < count; index++) {
    const p = seats[
      Math.floor(index / count * seats.length)
    ];

    dummy.position.set(p.x, p.y + 0.5, p.z);

    dummy.updateMatrix();

    body.setMatrixAt(index, dummy.matrix);

    body.setColorAt(
      index,
      new THREE.Color(
        palette[Math.floor(random() * palette.length)]
      )
    );

    dummy.position.y += 0.57;
    dummy.updateMatrix();

    head.setMatrixAt(index, dummy.matrix);
  }

  body.instanceMatrix.needsUpdate = true;
  head.instanceMatrix.needsUpdate = true;

  if (body.instanceColor) {
    body.instanceColor.needsUpdate = true;
  }

  group.add(body, head);

  return group;
}


/* =========================================================
   17. STADIUM LIGHTING
========================================================= */

function buildFloodlight(parent, position, target, enabled) {
  const group = new THREE.Group();

  group.position.copy(position);

  parent.add(group);

  const steel = makeMaterial(0x627380);

  const lampMaterial = makeMaterial(0xf8f6df, {
    emissive: 0xfff0c0,
    emissiveIntensity: enabled ? 2.5 : 0
  });

  addMesh(
    group,
    new THREE.CylinderGeometry(
      0.22, 0.4, 18, 8
    ),
    steel,
    new THREE.Vector3(0, 9, 0)
  );

  box(
    group,
    3.5, 1.2, 0.6,
    lampMaterial,
    new THREE.Vector3(0, 18, 0)
  );

  const light = new THREE.SpotLight(
    0xe9f4ff,
    enabled ? 3500 : 0,
    160,
    Math.PI / 3,
    0.7,
    2
  );

  light.position.set(0, 17.8, 0);

  light.target.position.copy(
    target.clone().sub(position)
  );

  light.castShadow = false;

  group.add(light, light.target);

  return {
    group,
    light,
    material: lampMaterial
  };
}


/* =========================================================
   18. START / FINISH GATE
========================================================= */

function buildStartFinish(parent, course, venue) {
  const sample = course.sampleCourse(0);

  const group = new THREE.Group();

  group.position.copy(sample.position);

  group.rotation.y = sample.heading;

  group.name = 'BWP Start Finish';

  parent.add(group);

  const frame = makeMaterial(0x143859);

  const width = course.width + 2;

  for (const sign of [-1, 1]) {
    box(
      group,
      0.7, 5.8, 0.9,
      frame,
      new THREE.Vector3(
        sign * width / 2,
        2.9,
        0
      )
    );
  }

  box(
    group,
    width + 0.8,
    1.15,
    0.9,
    frame,
    new THREE.Vector3(0, 5.4, 0)
  );

  const sign = createSign(
    venue.name,
    width,
    0.95
  );

  if (sign) {
    sign.position.set(0, 5.4, 0.48);
    group.add(sign);
  }

  box(
    group,
    course.width,
    0.025,
    0.4,
    makeMaterial(0x4079ae),
    new THREE.Vector3(0, 0.1, 0)
  );

  return group;
}


/* =========================================================
   19. COURSE MARKERS AND SAFETY FENCES
========================================================= */

function buildCourseFurniture(parent, course, quality) {
  const group = new THREE.Group();

  group.name = 'BWP Course Furniture';

  parent.add(group);

  const step = 12;

  const count = Math.floor(course.length / step);

  const marker = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.25, 0.8, 0.25),
    makeMaterial(0x315f9b),
    count * 2
  );

  const dummy = new THREE.Object3D();

  let cursor = 0;

  for (let index = 0; index < count; index++) {
    const distance = index * step;

    for (const sign of [-1, 1]) {
      const sample = course.sampleCourse(
        distance,
        sign * course.width / 2
      );

      dummy.position.copy(sample.position);

      dummy.position.addScaledVector(
        sample.side,
        sign * 0.35
      );

      dummy.position.y += 0.4;

      dummy.rotation.set(0, sample.heading, 0);

      dummy.updateMatrix();

      marker.setMatrixAt(
        cursor++,
        dummy.matrix
      );
    }
  }

  marker.instanceMatrix.needsUpdate = true;

  group.add(marker);

  const fenceMaterial = makeMaterial(0x2e6898);

  for (let index = 0; index < 14; index++) {
    const sample = course.sampleCourse(
      index * 4 - 28,
      course.width / 2
    );

    const fence = box(
      group,
      0.12,
      0.95,
      3.8,
      fenceMaterial,
      sample.position.clone()
        .add(new THREE.Vector3(0, 0.5, 0))
    );

    fence.rotation.y = sample.heading;
  }

  for (
    let distance = 100;
    distance < course.length;
    distance += 100
  ) {
    const sample = course.sampleCourse(
      distance,
      -course.width / 2
    );

    const sign = createSign(
      `${distance} m`,
      1.6,
      0.7
    );

    if (!sign) continue;

    sign.position.copy(sample.position);
    sign.position.addScaledVector(sample.side, -1);
    sign.position.y += 1.1;

    sign.rotation.y = sample.heading;

    group.add(sign);
  }

  return group;
}


/* =========================================================
   20. ABSTRACT RHYTHM GAME PAVILION
========================================================= */

function buildRhythmPavilion(parent, position) {
  const group = new THREE.Group();

  group.name = 'BWP Rhythm Challenge Pavilion';

  group.position.copy(position);

  parent.add(group);

  const floor = makeMaterial(0x1c2941);

  const neon = makeMaterial(0x3b9cff, {
    emissive: 0x237be9,
    emissiveIntensity: 1.8
  });

  const purple = makeMaterial(0x804de5, {
    emissive: 0x7538dc,
    emissiveIntensity: 1.4
  });

  box(
    group,
    18, 0.3, 12,
    floor,
    new THREE.Vector3(0, 0.15, 0)
  );

  box(
    group,
    18, 4.8, 0.4,
    floor,
    new THREE.Vector3(0, 2.4, -6)
  );

  for (const sign of [-1, 1]) {
    box(
      group,
      0.4, 4.8, 12,
      floor,
      new THREE.Vector3(
        sign * 9,
        2.4,
        0
      )
    );

    box(
      group,
      0.1, 0.1, 11,
      neon,
      new THREE.Vector3(
        sign * 8.4,
        0.38,
        0
      )
    );
  }

  box(
    group,
    13, 1.8, 0.25,
    neon,
    new THREE.Vector3(0, 2.9, -5.7)
  );

  box(
    group,
    3.8, 0.1, 7,
    purple,
    new THREE.Vector3(0, 0.34, 0)
  );

  const sign = createSign(
    'BWP RHYTHM CHALLENGE',
    12,
    1.2
  );

  if (sign) {
    sign.position.set(0, 4.1, -5.65);
    group.add(sign);
  }

  return group;
}


/* =========================================================
   21. FREE-LIFE FACILITIES
========================================================= */

function buildAthleteVillage(parent, terrain, course, venue) {
  const group = new THREE.Group();

  group.name = 'BWP Athlete Village';

  parent.add(group);

  const locations = new Map();

  const stadium = course.sampleCourse(0);

  const definitions = [
    {
      id: 'hotel',
      name: '선수 호텔',
      width: 22, depth: 15, floors: 3,
      x: 24, z: 40
    },
    {
      id: 'athlete-village',
      name: '선수촌',
      width: 24, depth: 16, floors: 3,
      x: 51, z: 40
    },
    {
      id: 'restaurant',
      name: '선수 식당',
      width: 17, depth: 13, floors: 1,
      x: 24, z: 65
    },
    {
      id: 'equipment-shop',
      name: '스키 장비센터',
      width: 18, depth: 13, floors: 1,
      x: 49, z: 65
    },
    {
      id: 'service',
      name: '스키 서비스센터',
      width: 18, depth: 12, floors: 1,
      x: 74, z: 65
    },
    {
      id: 'science',
      name: '스포츠과학센터',
      width: 18, depth: 14, floors: 2,
      x: 77, z: 40
    },
    {
      id: 'team-office',
      name: '팀 운영센터',
      width: 17, depth: 12, floors: 2,
      x: 24, z: 89
    },
    {
      id: 'media-center',
      name: '미디어센터',
      width: 18, depth: 13, floors: 2,
      x: 50, z: 89
    },
    {
      id: 'museum',
      name: 'BWP 명예의 전당',
      width: 20, depth: 15, floors: 2,
      x: 77, z: 89
    }
  ];

  for (const definition of definitions) {
    const p = stadium.position.clone()
      .addScaledVector(
        stadium.side,
        definition.x
      )
      .addScaledVector(
        stadium.tangent,
        definition.z
      );

    for (let attempt = 0; attempt < 15; attempt++) {
      const nearest = course.getNearestSample(
        p.x,
        p.z
      );

      if (nearest.distance >
        definition.width / 2 + course.width / 2 + 5
      ) break;

      p.addScaledVector(stadium.side, 10);
    }

    const location = buildBuilding(
      group,
      terrain,
      {
        ...definition,
        type: definition.id,
        x: p.x,
        z: p.z,
        architecture: venue.architecture,
        rotation: stadium.heading
      }
    );

    const sign = createSign(
      definition.name,
      Math.min(definition.width - 2, 12),
      1.2
    );

    if (sign) {
      sign.position.set(
        0,
        definition.floors * 3 - 0.8,
        definition.depth / 2 + 0.15
      );

      location.object.add(sign);
    }

    locations.set(location.id, location);
  }

  return {
    group,
    locations
  };
}


/* =========================================================
   22. SNOW PARTICLE ENGINE
========================================================= */

export class VenueSnowEngine {

  constructor(parent, quality, seed) {
    this.random = randomGenerator(seed);

    this.count = quality.snow;

    this.activeCount = 0;

    this.positions = new Float32Array(
      this.count * 3
    );

    this.fallSpeed = new Float32Array(
      this.count
    );

    for (let index = 0; index < this.count; index++) {
      this.resetParticle(index, true);
    }

    this.geometry = new THREE.BufferGeometry();

    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        this.positions,
        3
      )
    );

    this.material = new THREE.PointsMaterial({
      color: 0xf4f8ff,
      size: 0.13,
      opacity: 0.8,
      transparent: true,
      depthWrite: false
    });

    this.points = new THREE.Points(
      this.geometry,
      this.material
    );

    this.points.frustumCulled = false;

    parent.add(this.points);

    this.setIntensity(0);
  }

  resetParticle(index, randomHeight = false) {
    const offset = index * 3;

    this.positions[offset] =
      (this.random() - 0.5) * 100;

    this.positions[offset + 1] =
      randomHeight
        ? this.random() * 55
        : 55;

    this.positions[offset + 2] =
      (this.random() - 0.5) * 100;

    this.fallSpeed[index] =
      0.8 + this.random() * 2.4;
  }

  setIntensity(value) {
    this.activeCount = Math.floor(
      this.count * clamp(value, 0, 1)
    );

    this.points.visible = this.activeCount > 0;

    this.geometry.setDrawRange(
      0,
      this.activeCount
    );
  }

  update(dt, wind = 0, playerPosition = null) {
    if (!this.activeCount) return;

    if (playerPosition) {
      this.points.position.set(
        playerPosition.x,
        playerPosition.y - 10,
        playerPosition.z
      );
    }

    for (
      let index = 0;
      index < this.activeCount;
      index++
    ) {
      const offset = index * 3;

      this.positions[offset] += wind * dt * 0.4;

      this.positions[offset + 1] -=
        this.fallSpeed[index] * dt;

      this.positions[offset + 2] += dt * 0.2;

      if (this.positions[offset + 1] < 0) {
        this.resetParticle(index);
      }

      if (this.positions[offset] > 50) {
        this.positions[offset] -= 100;
      }

      if (this.positions[offset] < -50) {
        this.positions[offset] += 100;
      }
    }

    this.geometry.attributes.position.needsUpdate = true;
  }
}


/* =========================================================
   23. MAIN 3D VENUE INSTANCE
========================================================= */

export class VenueInstance {

  constructor(options) {
    this.scene = options.scene;
    this.venue = options.venue;

    this.qualityName = options.quality || 'high';

    this.quality = VENUE_QUALITY[this.qualityName];

    this.theme = VENUE_THEMES[
      this.venue.environment
    ];

    this.group = new THREE.Group();

    this.group.name = `BWP Venue: ${this.venue.name}`;

    this.weather = options.weather || 'clear';

    this.hour = number(options.hour, 12);

    this.day = 1;

    this.temperature = this.venue.temperature;

    this.wind = 1.5;

    this.locations = new Map();

    this.floodlights = [];

    this.course = new VenueCourse(
      this.venue,
      this.quality
    );

    this.terrain = new VenueTerrain(
      this.course,
      this.venue,
      this.quality
    );

    this.oldBackground = this.scene.background;

    this.oldFog = this.scene.fog;

    this.disposed = false;
  }

  build() {
    this.terrain.create(this.group);

    buildSkiTrack(
      this.group,
      this.course,
      this.quality
    );

    buildMountains(
      this.group,
      this.terrain,
      this.theme,
      this.venue
    );

    for (const tunnel of this.course.tunnels) {
      buildTunnel(
        this.group,
        this.course,
        tunnel
      );
    }

    for (const bridge of this.course.bridges) {
      buildBridge(
        this.group,
        this.course,
        bridge,
        this.terrain
      );
    }

    buildStartFinish(
      this.group,
      this.course,
      this.venue
    );

    buildCourseFurniture(
      this.group,
      this.course,
      this.quality
    );

    this.buildStadium();

    const village = buildAthleteVillage(
      this.group,
      this.terrain,
      this.course,
      this.venue
    );

    for (const [id, location] of village.locations) {
      this.locations.set(id, location);
    }

    buildForest(
      this.group,
      this.terrain,
      this.course,
      this.theme,
      this.quality,
      this.venue
    );

    this.snow = new VenueSnowEngine(
      this.group,
      this.quality,
      `${this.venue.id}:snow`
    );

    this.buildLighting();

    this.scene.add(this.group);

    this.applyEnvironment();

    return this;
  }

  buildStadium() {
    const start = this.course.sampleCourse(0);

    const center = start.position;

    const stadiumScale = VENUE_GRADES[
      this.venue.grade
    ].scale;

    for (const sign of [-1, 1]) {
      for (const offset of [-1, 1]) {
        const position = center.clone()
          .addScaledVector(
            start.side,
            sign * (this.course.width / 2 + 7)
          )
          .addScaledVector(
            start.tangent,
            offset * 19 * stadiumScale
          );

        position.y = this.terrain.getHeight(
          position.x,
          position.z
        );

        buildGrandstand(
          this.group,
          position,
          start.heading +
            sign * Math.PI / 2,
          this.venue,
          this.quality
        );
      }
    }

    const boardPosition = center.clone()
      .addScaledVector(start.side, -19)
      .addScaledVector(start.tangent, 35);

    boardPosition.y = this.terrain.getHeight(
      boardPosition.x,
      boardPosition.z
    );

    this.scoreboard = new VenueScoreboard(
      this.group,
      boardPosition,
      start.heading + Math.PI / 2
    );

    for (const side of [-1, 1]) {
      for (const forward of [-1, 1]) {
        const position = center.clone()
          .addScaledVector(start.side, side * 27)
          .addScaledVector(
            start.tangent,
            forward * 42
          );

        position.y = this.terrain.getHeight(
          position.x,
          position.z
        );

        this.floodlights.push(
          buildFloodlight(
            this.group,
            position,
            center,
            false
          )
        );
      }
    }

    const rhythmPosition = center.clone()
      .addScaledVector(start.side, -38)
      .addScaledVector(start.tangent, 45);

    rhythmPosition.y = this.terrain.getHeight(
      rhythmPosition.x,
      rhythmPosition.z
    );

    const rhythm = buildRhythmPavilion(
      this.group,
      rhythmPosition
    );

    rhythm.rotation.y = start.heading;

    this.locations.set('rhythm-zone', {
      id: 'rhythm-zone',
      name: '리듬 챌린지 센터',
      type: 'arcade',
      position: rhythmPosition.clone(),
      entrance: rhythmPosition.clone(),
      object: rhythm
    });

    this.locations.set('stadium', {
      id: 'stadium',
      name: this.venue.name,
      type: 'stadium',
      position: center.clone(),
      entrance: center.clone(),
      object: this.group
    });

    const podium = center.clone()
      .addScaledVector(start.side, -24)
      .addScaledVector(start.tangent, -34);

    podium.y = this.terrain.getHeight(
      podium.x,
      podium.z
    );

    const podiumMaterial = makeMaterial(0x225b91);

    [0.7, 1.1, 0.45].forEach((height, index) => {
      box(
        this.group,
        2.2, height, 2.2,
        podiumMaterial,
        podium.clone().add(
          new THREE.Vector3(
            (index - 1) * 2.3,
            height / 2,
            0
          )
        )
      );
    });

    this.locations.set('podium', {
      id: 'podium',
      name: '시상식 광장',
      type: 'ceremony',
      position: podium.clone(),
      entrance: podium.clone()
    });
  }

  buildLighting() {
    this.ambient = new THREE.HemisphereLight(
      0xdbeeff,
      0x8996a1,
      2
    );

    this.sun = new THREE.DirectionalLight(
      0xfff4dc,
      2.2
    );

    this.sun.position.set(-100, 160, 70);

    this.sun.castShadow = this.quality.shadow;

    this.sun.shadow.mapSize.set(
      this.quality.shadowSize,
      this.quality.shadowSize
    );

    this.sun.shadow.camera.left = -100;
    this.sun.shadow.camera.right = 100;
    this.sun.shadow.camera.top = 100;
    this.sun.shadow.camera.bottom = -100;

    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 420;

    this.sun.shadow.bias = -0.0003;

    this.group.add(this.ambient, this.sun);
  }

  setWeather(weather) {
    if (!Object.hasOwn(VENUE_WEATHER, weather)) {
      return false;
    }

    this.weather = weather;

    this.applyEnvironment();

    return true;
  }

  setHour(hour) {
    this.hour = ((number(hour) % 24) + 24) % 24;

    this.applyEnvironment();
  }

  isNight() {
    return this.hour >= 18 || this.hour < 7;
  }

  applyEnvironment() {
    const weather = VENUE_WEATHER[this.weather];

    const night = this.isNight();

    this.scene.background = new THREE.Color(
      night ? 0x142438 : weather.sky
    );

    this.scene.fog = new THREE.FogExp2(
      night ? 0x223146 : weather.sky,
      weather.fog
    );

    if (this.sun) {
      const angle = (this.hour - 6) / 12 * Math.PI;

      this.sun.position.set(
        Math.cos(angle) * 140,
        Math.max(12, Math.sin(angle) * 150),
        90
      );

      this.sun.intensity = night
        ? 0.08
        : weather.light;

      this.ambient.intensity = night
        ? 0.65
        : 1.65;
    }

    for (const floodlight of this.floodlights) {
      floodlight.light.intensity = night
        ? 3500
        : 0;

      floodlight.material.emissiveIntensity = night
        ? 2.5
        : 0;
    }

    this.snow?.setIntensity(weather.snowfall);

    this.temperature = this.venue.temperature +
      (night ? -3 : 0) +
      (this.weather === 'heavySnow' ? -2 : 0);

    this.wind = this.weather === 'heavySnow'
      ? 5.2
      : this.weather === 'snow'
        ? 3
        : 1.5;
  }

  getSurface(distance = 0) {
    const structure = this.course.getStructureAt(
      number(distance)
    );

    const weather = VENUE_WEATHER[this.weather];

    return {
      type: structure?.type === 'tunnel'
        ? 'packedSnow'
        : 'snow',
      temperature: this.temperature,
      friction: weather.friction,
      wind: structure?.type === 'tunnel'
        ? 0
        : this.wind,
      insideTunnel: structure?.type === 'tunnel',
      onBridge: structure?.type === 'bridge',
      gameSimulation: true
    };
  }

  getEnvironmentInfo() {
    return {
      venueId: this.venue.id,
      venueName: this.venue.name,
      country: this.venue.country,
      countryName: this.venue.countryName,
      day: this.day,
      hour: this.hour,
      weather: this.weather,
      weatherName: VENUE_WEATHER[this.weather].name,
      temperature: this.temperature,
      wind: this.wind,
      night: this.isNight(),
      quality: this.qualityName,
      fictional: true
    };
  }

  getLocation(id) {
    const key = id === 'brand-center'
      ? 'equipment-shop'
      : id;

    const location = this.locations.get(key);

    if (!location) return null;

    return {
      ...location,
      position: location.position.clone(),
      entrance: location.entrance?.clone()
    };
  }

  getLocations() {
    return [...this.locations.keys()].map(
      id => this.getLocation(id)
    );
  }

  getNearestLocation(position, maximum = Infinity) {
    const p = asVector(position);

    const rows = this.getLocations()
      .map(location => ({
        ...location,
        distance: p.distanceTo(
          location.entrance || location.position
        )
      }))
      .filter(location =>
        location.distance <= maximum
      )
      .sort((a, b) => a.distance - b.distance);

    return rows[0] || null;
  }

  getSpawn(locationId = 'stadium') {
    if (locationId === 'stadium' ||
      locationId === 'race' ||
      locationId === 'start'
    ) {
      const sample = this.course.sampleCourse(0);

      return {
        position: sample.position.clone(),
        heading: sample.heading
      };
    }

    const location = this.getLocation(locationId);

    return location
      ? {
          position: (
            location.entrance || location.position
          ).clone(),
          heading: 0
        }
      : this.getSpawn('stadium');
  }

  update(dt, frame = {}) {
    if (this.disposed || frame.paused) return;

    dt = clamp(number(dt), 0, 0.1);

    const position = frame.playerPosition ||
      frame.player?.position ||
      null;

    this.snow?.update(
      dt,
      this.wind,
      position
    );

    if (frame.scoreboard) {
      this.scoreboard?.update(frame.scoreboard);
    }
  }

  dispose() {
    if (this.disposed) return;

    this.disposed = true;

    this.scene.background = this.oldBackground;
    this.scene.fog = this.oldFog;

    disposeObject(this.group);

    this.locations.clear();

    this.floodlights = [];
  }
}


/* =========================================================
   24. VENUE RECORDS DATABASE
========================================================= */

export class VenueRecordDatabase {

  constructor() {
    this.records = new Map();
  }

  createKey(options) {
    return [
      options.venueId,
      options.format || 'custom',
      options.gender || 'open',
      options.ageGroup || 'senior',
      Math.round(number(options.distance)),
      number(options.laps, 1)
    ].join(':');
  }

  record(options = {}) {
    const time = number(options.time, -1);

    if (
      !options.venueId ||
      !options.athleteId ||
      time <= 0
    ) return false;

    const key = this.createKey(options);

    const previous = this.records.get(key);

    if (previous && previous.time <= time) {
      return false;
    }

    if (
      !previous &&
      this.records.size >= VENUE_CONFIG.maximumRecords
    ) return false;

    const entry = {
      key,
      venueId: options.venueId,
      athleteId: options.athleteId,
      athleteName: String(
        options.athleteName || 'BWP Athlete'
      ).slice(0, 80),
      country: options.country || null,
      format: options.format || 'custom',
      gender: options.gender || 'open',
      ageGroup: options.ageGroup || 'senior',
      distance: number(options.distance),
      laps: number(options.laps, 1),
      time,
      season: options.season || 2027,
      raceId: options.raceId || null,
      fictional: true
    };

    this.records.set(key, entry);

    return clone(entry);
  }

  getRecords(filters = {}) {
    return [...this.records.values()]
      .filter(record => {
        if (
          filters.venueId &&
          record.venueId !== filters.venueId
        ) return false;

        if (
          filters.format &&
          record.format !== filters.format
        ) return false;

        if (
          filters.gender &&
          record.gender !== filters.gender
        ) return false;

        return true;
      })
      .sort((a, b) => a.time - b.time)
      .map(clone);
  }

  getState() {
    return clone([...this.records.values()]);
  }

  restoreState(state) {
    this.records.clear();

    if (!Array.isArray(state)) return false;

    for (const record of state.slice(
      0,
      VENUE_CONFIG.maximumRecords
    )) {
      this.record(record);
    }

    return true;
  }
}


/* =========================================================
   25. GLOBAL VENUE MANAGER
========================================================= */

export class BWPVenueManager {

  constructor(options = {}) {
    this.api = options.api || null;
    this.world = options.world || null;
    this.scene = options.scene || this.world?.scene || null;

    this.player = options.player || null;
    this.race = options.race || null;
    this.career = options.career || null;
    this.season = options.season || null;
    this.rules = options.rules || null;
    this.roster = options.roster || null;

    this.renderer = options.renderer || null;

    this.saveManager = options.saveManager || null;
    this.saveAdapter = options.saveAdapter || null;
    this.slotId = options.slotId || null;

    this.catalog = new VenueCatalog();

    this.records = new VenueRecordDatabase();

    this.active = null;
    this.activeVenueId = null;

    this.quality = Object.hasOwn(
      VENUE_QUALITY,
      options.quality
    ) ? options.quality : VENUE_CONFIG.defaultQuality;

    this.weather = VENUE_CONFIG.defaultWeather;

    this.hour = 12;

    this.visitedVenues = new Set();

    this.worldConnections = [];
    this.seasonConnections = [];

    this.legacyRoots = (
      options.legacyRoots ||
      (options.legacyRoot ? [options.legacyRoot] : [])
    ).filter(Boolean);

    this.hiddenRoots = [];

    this.lastError = null;

    this.saveTimer = null;

    this.revision = 0;
    this.savedRevision = 0;

    this.savePromise = null;

    this.initialized = false;
    this.disposed = false;

    this.abortController = new AbortController();
  }

  initialize(options = {}) {
    if (this.initialized) return this;

    this.connectSeason();

    if (typeof document !== 'undefined') {
      document.addEventListener(
        'bwp:race:race-finished',
        event => {
          const result =
            event.detail?.result ||
            this.race?.getResults?.();

          if (result) this.recordRaceResult(result);
        },
        {
          signal: this.abortController.signal
        }
      );
    }

    this.initialized = true;

    if (
      this.scene?.isScene &&
      options.autoLoad !== false
    ) {
      this.loadVenue(
        options.venueId || VENUE_CONFIG.defaultVenue
      );
    }

    return this;
  }

  isRaceActive() {
    return Boolean(
      this.race?.isActive?.() ||
      this.career?.race?.isActive?.()
    );
  }

  getVenue(id) {
    return this.catalog.getVenue(id);
  }

  getVenues(filters = {}) {
    return this.catalog.getVenues(filters);
  }

  getCountries() {
    return this.catalog.getCountries();
  }

  getCurrentVenue() {
    return this.activeVenueId
      ? this.getVenue(this.activeVenueId)
      : null;
  }

  hideLegacyWorld() {
    for (const root of this.legacyRoots) {
      if (!root?.isObject3D) continue;

      if (
        this.player?.root &&
        (
          root === this.player.root ||
          root.getObjectById(this.player.root.id)
        )
      ) continue;

      this.hiddenRoots.push({
        root,
        visible: root.visible
      });

      root.visible = false;
    }
  }

  restoreLegacyWorld() {
    for (const entry of this.hiddenRoots) {
      entry.root.visible = entry.visible;
    }

    this.hiddenRoots = [];
  }

  loadVenue(id, options = {}) {
    if (this.disposed || this.isRaceActive()) {
      return false;
    }

    const venue = this.getVenue(id);

    if (!venue) {
      this.lastError = '등록되지 않은 경기장입니다.';
      return false;
    }

    if (!this.scene?.isScene) {
      this.lastError = 'Three.js Scene 연결이 필요합니다.';
      return false;
    }

    if (
      this.activeVenueId === venue.id &&
      this.active &&
      !options.rebuild
    ) return true;

    this.unloadVenue();

    this.api?.setLoading?.(
      true,
      `${venue.name} 생성 중`
    );

    let instance = null;

    try {
      const weather = Object.hasOwn(
        VENUE_WEATHER,
        options.weather
      ) ? options.weather : this.weather;

      instance = new VenueInstance({
        scene: this.scene,
        venue,
        quality: this.quality,
        weather,
        hour: options.hour ?? this.hour
      });

      instance.build();

      this.active = instance;
      this.activeVenueId = venue.id;

      this.hideLegacyWorld();

      this.connectWorld();

      this.weather = instance.weather;
      this.hour = instance.hour;

      this.visitedVenues.add(venue.id);

      if (this.renderer?.shadowMap) {
        this.renderer.shadowMap.enabled =
          VENUE_QUALITY[this.quality].shadow;
      }

      this.updateHUD();

      if (options.teleport !== false) {
        this.movePlayerTo('stadium');
      }

      this.lastError = null;

      this.markDirty();

      this.emit('venue-loaded', {
        venue,
        environment: instance.getEnvironmentInfo()
      });

      return true;

    } catch (error) {
      this.disconnectWorld();

      instance?.dispose();

      this.restoreLegacyWorld();

      this.active = null;
      this.activeVenueId = null;

      this.lastError = String(error.message || error);

      this.emit('venue-error', {
        error: this.lastError
      });

      console.error('[BWP VENUE]', error);

      return false;

    } finally {
      this.api?.setLoading?.(false);
    }
  }

  travelToVenue(id, options = {}) {
    const loaded = this.loadVenue(id, options);

    if (loaded) {
      this.emit('venue-travel', {
        venue: this.getCurrentVenue()
      });
    }

    return loaded;
  }

  unloadVenue() {
    this.disconnectWorld();

    this.active?.dispose();

    this.restoreLegacyWorld();

    this.active = null;
    this.activeVenueId = null;
  }

  movePlayerTo(locationId) {
    if (!this.active || !this.player) return false;

    const spawn = this.active.getSpawn(locationId);

    if (typeof this.player.teleport === 'function') {
      this.player.teleport(
        spawn.position,
        spawn.heading
      );

    } else if (this.player.position?.copy) {
      this.player.position.copy(spawn.position);
    }

    return true;
  }


  /* =======================================================
     26. WORLD.JS COMPATIBILITY ADAPTER
  ======================================================= */

  patch(target, key, value, connections) {
    if (!target) return false;

    const own = Object.hasOwn(target, key);
    const previous = target[key];

    try {
      target[key] = value;

      if (target[key] !== value) return false;

      connections.push({
        target,
        key,
        previous,
        replacement: value,
        own
      });

      return true;

    } catch {
      return false;
    }
  }

  restoreConnections(connections) {
    for (const entry of [...connections].reverse()) {
      if (
        entry.target[entry.key] !== entry.replacement
      ) continue;

      if (entry.own) {
        entry.target[entry.key] = entry.previous;
      } else {
        delete entry.target[entry.key];
      }
    }

    connections.length = 0;
  }

  connectWorld() {
    this.disconnectWorld();

    if (!this.world || !this.active) return false;

    const world = this.world;

    const manager = this;

    const originalGetSpawn = world.getSpawn;

    const bindings = this.worldConnections;

    const patch = (key, value) =>
      this.patch(world, key, value, bindings);

    patch('course', this.active.course.getInfo());

    patch('sampleCourse', function (distance, lane) {
      return manager.active.course.sampleCourse(
        distance,
        lane
      );
    });

    patch('getCourseInfo', function () {
      return manager.active.course.getInfo();
    });

    patch('getElevationProfile', function (count) {
      return manager.active.course.getElevationProfile(count);
    });

    patch('getGroundHeight', function (x, z) {
      const p = asVector(x, z);

      return manager.active.terrain.getHeight(
        p.x,
        p.z
      );
    });

    patch('getSurface', function (distance) {
      return manager.active.getSurface(
        typeof distance === 'number'
          ? distance
          : 0
      );
    });

    patch('getLocation', function (id) {
      return manager.active.getLocation(id);
    });

    patch('getLocations', function () {
      return manager.active.getLocations();
    });

    patch(
      'getNearestLocation',
      function (position, maximum) {
        return manager.active.getNearestLocation(
          position,
          maximum
        );
      }
    );

    patch('getSpawn', function (id) {
      const spawn = manager.active.getSpawn(id);

      if (typeof originalGetSpawn === 'function') {
        try {
          const oldShape = originalGetSpawn.call(
            this,
            id
          );

          if (oldShape?.isVector3) {
            return spawn.position;
          }

        } catch {
          // Use the new venue spawn format.
        }
      }

      return spawn;
    });

    patch('isWalkable', function (position, z) {
      const p = asVector(position, z);

      const terrain = manager.active.terrain;

      const half = terrain.size * 0.48;

      return (
        Math.abs(p.x - terrain.center.x) < half &&
        Math.abs(p.z - terrain.center.z) < half
      );
    });

    patch('resolveWalkPosition', function (position) {
      const p = asVector(position);

      const terrain = manager.active.terrain;

      const half = terrain.size * 0.48;

      p.x = clamp(
        p.x,
        terrain.center.x - half,
        terrain.center.x + half
      );

      p.z = clamp(
        p.z,
        terrain.center.z - half,
        terrain.center.z + half
      );

      p.y = terrain.getHeight(p.x, p.z);

      return p;
    });

    patch('updateScoreboard', function (data) {
      manager.active.scoreboard?.update(data);
    });

    patch('getEnvironmentInfo', function () {
      return manager.active.getEnvironmentInfo();
    });

    patch('updateEnvironmentHUD', function () {
      manager.updateHUD();
    });

    patch('update', function (dt, frame) {
      manager.update(dt, frame);
    });

    return true;
  }

  disconnectWorld() {
    this.restoreConnections(
      this.worldConnections
    );
  }


  /* =======================================================
     27. SEASON.JS VENUE DATABASE INTEGRATION

     Replaces the former 72-venue scheduling pool.
  ======================================================= */

  connectSeason() {
    this.disconnectSeason();

    const season = this.season;

    if (!season) return false;

    const manager = this;

    const engine = season.venueEngine;

    const connections = this.seasonConnections;

    if (engine) {
      this.patch(
        engine,
        'getVenues',
        function (filters) {
          return manager.getVenues(filters);
        },
        connections
      );

      this.patch(
        engine,
        'getVenue',
        function (id) {
          return manager.getVenue(id);
        },
        connections
      );

      this.patch(
        engine,
        'selectVenue',
        function (eventOrCountry, year, eventOptions) {
          const options =
            typeof eventOrCountry === 'string'
              ? {
                  ...(eventOptions || {}),
                  country: eventOrCountry,
                  season: year
                }
              : eventOrCountry || {};

          return manager.catalog.selectVenue(options);
        },
        connections
      );
    }

    this.patch(
      season,
      'venueAdapter',
      function (venue, event) {
        const selected =
          manager.getVenue(venue?.id || venue) ||
          manager.catalog.selectVenue(event || venue || {});

        return manager.travelToVenue(
          selected.id,
          { teleport: true }
        );
      },
      connections
    );

    this.refreshSeasonCalendar();

    return true;
  }

  refreshSeasonCalendar() {
    const events = this.season?.calendar?.events;

    if (!(events instanceof Map)) return false;

    for (const event of events.values()) {
      if (event.completed) continue;

      let venue = this.getVenue(event.venueId);

      if (!venue) {
        venue = this.catalog.selectVenue(event);
      }

      if (!venue) continue;

      try {
        event.venueId = venue.id;
        event.venueName = venue.name;
        event.hostCountry = venue.country;

      } catch {
        // Immutable event entries remain unchanged.
      }
    }

    return true;
  }

  disconnectSeason() {
    this.restoreConnections(
      this.seasonConnections
    );
  }


  /* =======================================================
     28. WEATHER / DAY / NIGHT
  ======================================================= */

  setWeather(weather) {
    if (!Object.hasOwn(VENUE_WEATHER, weather)) {
      return false;
    }

    this.weather = weather;

    this.active?.setWeather(weather);

    this.updateHUD();

    this.markDirty();

    this.emit('weather-changed', {
      weather
    });

    return true;
  }

  setHour(hour) {
    this.hour = ((number(hour) % 24) + 24) % 24;

    this.active?.setHour(this.hour);

    this.updateHUD();

    this.markDirty();

    return true;
  }

  setNight(enabled) {
    return this.setHour(enabled ? 21 : 12);
  }

  getSeasonEnvironment(month = 1) {
    const venue = this.getCurrentVenue();

    if (!venue) return null;

    month = clamp(Math.round(number(month, 1)), 1, 12);

    const winter = venue.hemisphere === 'south'
      ? month >= 6 && month <= 9
      : month >= 11 || month <= 3;

    return {
      hemisphere: venue.hemisphere,
      month,
      winter,
      season: winter ? 'winter' : 'summer',
      fictional: true
    };
  }


  /* =======================================================
     29. GRAPHICS QUALITY
  ======================================================= */

  setQuality(quality) {
    quality = String(quality).toLowerCase();

    if (
      !Object.hasOwn(VENUE_QUALITY, quality) ||
      this.isRaceActive()
    ) return false;

    if (quality === this.quality) return true;

    this.quality = quality;

    if (this.activeVenueId) {
      return this.loadVenue(
        this.activeVenueId,
        {
          rebuild: true,
          weather: this.weather,
          hour: this.hour,
          teleport: false
        }
      );
    }

    return true;
  }

  getQualitySettings() {
    return Object.entries(VENUE_QUALITY)
      .map(([id, settings]) => ({
        id,
        ...settings,
        selected: id === this.quality
      }));
  }

  applySettings(settings = {}) {
    const quality =
      settings.venueQuality ||
      settings.graphicsQuality;

    if (quality) this.setQuality(quality);

    if (settings.weather) {
      this.setWeather(settings.weather);
    }
  }


  /* =======================================================
     30. COURSE HUD / MINIMAP DATA
  ======================================================= */

  getCourseInfo() {
    return this.active?.course.getInfo() || null;
  }

  getCourseMap(count = 200) {
    if (!this.active) return [];

    const course = this.active.course;

    count = clamp(Math.round(number(count, 200)), 10, 1000);

    return Array.from({ length: count + 1 }, (_, index) => {
      const distance = index / count * course.length;

      const sample = course.sampleCourse(distance);

      return {
        distance,
        x: sample.position.x,
        y: sample.position.y,
        z: sample.position.z,
        progress: sample.progress,
        tunnel: sample.insideTunnel,
        bridge: sample.onBridge
      };
    });
  }

  getElevationProfile(count = 160) {
    return this.active?.course.getElevationProfile(
      count
    ) || [];
  }

  getCourseStructures() {
    if (!this.active) return [];

    return clone([
      ...this.active.course.tunnels,
      ...this.active.course.bridges
    ]);
  }

  getCoursePosition(distance, lane = 0) {
    return this.active?.course.sampleCourse(
      distance,
      lane
    ) || null;
  }

  updateHUD() {
    if (
      typeof document === 'undefined' ||
      !this.active
    ) return;

    const data = this.active.getEnvironmentInfo();

    const setText = (id, value) => {
      const element = document.getElementById(id);

      if (element) element.textContent = value;
    };

    setText('hud-location', data.venueName);

    setText(
      'hud-weather',
      `${data.weatherName} · ${data.temperature}°C`
    );

    const hours = String(
      Math.floor(data.hour)
    ).padStart(2, '0');

    const minutes = String(
      Math.floor(data.hour % 1 * 60)
    ).padStart(2, '0');

    setText(
      'hud-clock',
      `${hours}:${minutes}`
    );
  }


  /* =======================================================
     31. RECORDING RACE RESULTS
  ======================================================= */

  recordRaceResult(result = {}) {
    if (
      !this.activeVenueId ||
      !Array.isArray(result.rows)
    ) return false;

    const newRecords = [];

    for (const row of result.rows) {
      if (row.status && row.status !== 'finished') {
        continue;
      }

      if (!Number.isInteger(row.rank) || row.rank < 1) {
        continue;
      }

      const athlete = this.roster?.getAthlete?.(
        row.id,
        { includeContracts: false }
      );

      const entry = this.records.record({
        venueId: this.activeVenueId,
        athleteId: row.id,
        athleteName: row.name,
        country: row.country,
        format: result.format,
        gender: row.gender || athlete?.gender,
        ageGroup: athlete?.ageGroup,
        distance: result.distance,
        laps: result.laps,
        time: row.officialTime ??
          row.adjustedTime ??
          row.finishTime,
        season: result.season,
        raceId: result.id || result.raceId
      });

      if (entry) newRecords.push(entry);
    }

    if (newRecords.length) {
      this.markDirty();

      this.emit('venue-records', {
        records: newRecords
      });
    }

    return newRecords;
  }

  getVenueRecords(id = this.activeVenueId, filters = {}) {
    return this.records.getRecords({
      ...filters,
      venueId: id
    });
  }


  /* =======================================================
     32. VENUE DASHBOARD
  ======================================================= */

  getDashboard() {
    const current = this.getCurrentVenue();

    return {
      totalVenues: VENUE_DATABASE.length,
      totalCountries: Object.keys(VENUE_COUNTRIES).length,
      currentVenue: current,
      countries: this.getCountries(),
      visitedVenues: [...this.visitedVenues],
      visitedCount: this.visitedVenues.size,
      graphicsQuality: this.quality,
      environment: this.active?.getEnvironmentInfo() || null,
      course: this.active
        ? {
            length: this.active.course.length,
            width: this.active.course.width,
            elevationGain: this.active.course.elevationGain,
            elevationLoss: this.active.course.elevationLoss,
            tunnels: this.active.course.tunnels.length,
            bridges: this.active.course.bridges.length
          }
        : null,
      records: this.getVenueRecords(),
      fictional: true
    };
  }

  getBroadcastData() {
    return {
      venue: this.getCurrentVenue(),
      environment: this.active?.getEnvironmentInfo(),
      courseMap: this.getCourseMap(),
      elevation: this.getElevationProfile(),
      structures: this.getCourseStructures(),
      records: this.getVenueRecords()
    };
  }


  /* =======================================================
     33. UPDATE LOOP
  ======================================================= */

  update(dt, frame = {}) {
    if (!this.active || this.disposed) return;

    this.active.update(
      dt,
      {
        ...frame,
        playerPosition:
          frame.playerPosition ||
          this.player?.position ||
          this.player?.root?.position
      }
    );
  }


  /* =======================================================
     34. SAVE / RESTORE
  ======================================================= */

  getState() {
    return {
      format: 'BWP_GLOBAL_VENUES',
      version: 1,
      activeVenueId: this.activeVenueId,
      quality: this.quality,
      weather: this.weather,
      hour: this.hour,
      visitedVenues: [...this.visitedVenues],
      records: this.records.getState()
    };
  }

  restoreState(state = {}) {
    if (
      state.format !== 'BWP_GLOBAL_VENUES' ||
      state.version !== 1 ||
      this.isRaceActive() ||
      this.savePromise
    ) return false;

    this.quality = Object.hasOwn(
      VENUE_QUALITY,
      state.quality
    ) ? state.quality : 'high';

    this.weather = Object.hasOwn(
      VENUE_WEATHER,
      state.weather
    ) ? state.weather : 'clear';

    this.hour = clamp(
      number(state.hour, 12),
      0,
      23.99
    );

    this.visitedVenues = new Set(
      Array.isArray(state.visitedVenues)
        ? state.visitedVenues.filter(id =>
            this.catalog.getVenue(id)
          )
        : []
    );

    this.records.restoreState(state.records);

    if (state.activeVenueId && this.scene?.isScene) {
      return this.loadVenue(
        state.activeVenueId,
        {
          rebuild: true,
          weather: this.weather,
          hour: this.hour,
          teleport: false
        }
      );
    }

    return true;
  }

  setSaveSlot(slotId, manager = this.saveManager) {
    if (this.savePromise) return false;

    this.slotId = slotId;
    this.saveManager = manager;

    this.markDirty();

    return true;
  }

  markDirty() {
    this.revision++;

    if (
      this.disposed ||
      (!this.saveAdapter && !this.slotId)
    ) return;

    clearTimeout(this.saveTimer);

    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      void this.flushSave();
    }, VENUE_CONFIG.autosaveDelay);
  }

  async flushSave() {
    clearTimeout(this.saveTimer);

    if (this.savedRevision === this.revision) {
      return true;
    }

    if (this.savePromise) return this.savePromise;

    const task = Promise.resolve().then(async () => {
      try {
        while (this.savedRevision !== this.revision) {
          const revision = this.revision;
          const state = this.getState();

          let saved;

          if (typeof this.saveAdapter === 'function') {
            saved = await this.saveAdapter(state);

          } else if (
            this.slotId &&
            this.saveManager?.updateSlot
          ) {
            saved = await this.saveManager.updateSlot(
              this.slotId,
              data => ({
                ...data,
                extensions: {
                  ...(data.extensions || {}),
                  venues: state
                }
              })
            );

          } else {
            return false;
          }

          if (saved === false) return false;

          this.savedRevision = revision;
        }

        return true;

      } catch (error) {
        this.lastError = String(error.message || error);

        return false;
      }
    });

    this.savePromise = task;

    try {
      return await task;

    } finally {
      if (this.savePromise === task) {
        this.savePromise = null;
      }
    }
  }


  /* =======================================================
     35. ACTION ROUTER
  ======================================================= */

  handleAction(action, context = {}) {
    const data = context.dataset || {};

    switch (action) {
      case 'venue-dashboard':
        this.emit('show-dashboard', {
          dashboard: this.getDashboard()
        });
        return true;

      case 'venue-list':
        this.emit('show-venues', {
          venues: this.getVenues(data)
        });
        return true;

      case 'venue-travel':
        return this.travelToVenue(data.venueId);

      case 'venue-weather':
        return this.setWeather(data.weather);

      case 'venue-time':
        return this.setHour(Number(data.hour));

      case 'venue-night':
        return this.setNight(true);

      case 'venue-day':
        return this.setNight(false);

      case 'venue-quality':
        return this.setQuality(data.quality);

      case 'venue-records':
        this.emit('show-records', {
          records: this.getVenueRecords(data.venueId)
        });
        return true;

      case 'venue-course-map':
        this.emit('show-course-map', {
          map: this.getCourseMap(),
          elevation: this.getElevationProfile()
        });
        return true;

      case 'venue-location':
        return this.movePlayerTo(data.locationId);

      default:
        return false;
    }
  }


  /* =======================================================
     36. EVENT DISPATCHER
  ======================================================= */

  emit(type, detail = {}) {
    if (typeof document === 'undefined') return;

    document.dispatchEvent(
      new CustomEvent(
        `bwp:venue:${type}`,
        {
          detail: {
            venueId: this.activeVenueId,
            ...detail
          }
        }
      )
    );
  }


  /* =======================================================
     37. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    return {
      version: VENUE_CONFIG.version,
      initialized: this.initialized,
      disposed: this.disposed,
      totalVenues: VENUE_DATABASE.length,
      totalCountries: Object.keys(VENUE_COUNTRIES).length,
      currentVenue: this.getCurrentVenue(),
      quality: this.quality,
      weather: this.weather,
      activeScene: Boolean(this.active),
      worldConnections: this.worldConnections.length,
      seasonConnections: this.seasonConnections.length,
      legacyRootsHidden: this.hiddenRoots.length,
      visitedVenues: this.visitedVenues.size,
      records: this.records.records.size,
      lastError: this.lastError,
      savePending: this.revision !== this.savedRevision,
      integrations: {
        world: Boolean(this.world),
        race: Boolean(this.race),
        career: Boolean(this.career),
        season: Boolean(this.season),
        rules: Boolean(this.rules),
        roster: Boolean(this.roster),
        renderer: Boolean(this.renderer)
      }
    };
  }


  /* =======================================================
     38. RESOURCE CLEANUP
  ======================================================= */

  dispose() {
    if (this.disposed) return;

    this.disposed = true;

    clearTimeout(this.saveTimer);

    this.abortController.abort();

    this.disconnectSeason();

    this.unloadVenue();

    this.world = null;
    this.scene = null;
    this.player = null;
    this.race = null;
    this.career = null;
    this.season = null;
    this.roster = null;

    this.initialized = false;
  }
}


/* =========================================================
   39. PUBLIC FACTORIES
========================================================= */

export function createVenueManager(options = {}) {
  const manager = new BWPVenueManager(options);

  return manager.initialize(options);
}

export function createVenues(options = {}) {
  return createVenueManager(options);
}

export function createVenueEngine(options = {}) {
  return createVenueManager(options);
}

export function createGlobalVenues(options = {}) {
  return createVenueManager(options);
}

export function getVenueDatabase() {
  return VENUE_DATABASE.map(venue => ({
    ...venue
  }));
}

export function getVenueConfig() {
  return {
    ...VENUE_CONFIG,
    totalVenues: VENUE_DATABASE.length,
    totalCountries: Object.keys(VENUE_COUNTRIES).length
  };
}

export default createVenueManager;


/* =========================================================
   BIATHLON WORLD PRO

   25 NATIONS
   35 UNIQUE WINTER VENUES
   ORIGINAL 3D WORLD
   CREATE YOUR LEGACY

   END OF FILE 25 / 37
========================================================= */
