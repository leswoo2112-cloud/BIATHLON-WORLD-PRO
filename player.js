
/* =========================================================
   BIATHLON WORLD PRO
   FILE 12 / 37 - world/player.js

   REALISTIC 3D ATHLETE EDITION

   GLTF / GLB MODEL SYSTEM
   PBR MATERIALS
   NATIONAL TEAM UNIFORM DATABASE
   SEASONAL UNIFORM TEXTURES
   PROFESSIONAL EQUIPMENT SYSTEM
   SKELETAL ANIMATIONS
   PROCEDURAL FALLBACK MODELS
   TERRAIN FOLLOWING
   CAREER CUSTOMIZATION

   VERSION: 0.2.0
========================================================= */

import * as THREE from 'three';

import { GLTFLoader } from
  'three/addons/loaders/GLTFLoader.js';


/* =========================================================
   01. CONFIGURATION
========================================================= */

export const PLAYER_CONFIG = Object.freeze({
  version: '0.2.0',
  height: 1.78,
  hipHeight: 0.98,
  walkingSpeed: 1.8,
  runningSpeed: 4.8,
  walkingAcceleration: 7,
  walkingDeceleration: 10,
  rotationSpeed: 9,
  animationBlendSpeed: 10,
  collisionRadius: 0.4,
  maxDelta: 0.1,
  raceGroundOffset: 0.21,
  walkingGroundOffset: 0.1,
  defaultSeason: '2026-2027',
  defaultAssetRoot: './assets/'
});


/* =========================================================
   02. NATIONAL TEAM DATABASE

   Colors are fallback game designs.
   Exact uniforms require approved season textures.
========================================================= */

const TEAM_DATA = {
  KOR: ['대한민국', 0x2465c7, 0xffffff, 0xd8394c, 0x142b4c],
  NOR: ['노르웨이', 0xc52e43, 0xffffff, 0x17345f, 0x182b49],
  FRA: ['프랑스', 0x2357aa, 0xffffff, 0xd63848, 0x142d54],
  SWE: ['스웨덴', 0xe9cc37, 0x2465ae, 0xf8e577, 0x254b81],
  GER: ['독일', 0x252a31, 0xd12d36, 0xe2b62f, 0x252a31],
  ITA: ['이탈리아', 0x3d8cdb, 0xffffff, 0x349358, 0x15385e],
  FIN: ['핀란드', 0xeaf4fc, 0x326bad, 0x91b8df, 0x25466d],
  AUT: ['오스트리아', 0xcc3945, 0xffffff, 0x333e4c, 0x282e38],
  CZE: ['체코', 0x2862b1, 0xffffff, 0xd43a46, 0x173559],
  SUI: ['스위스', 0xc93343, 0xffffff, 0x263347, 0x252d38],
  JPN: ['일본', 0xf2f5f8, 0xc83545, 0x29344a, 0x232e40],
  USA: ['미국', 0x224774, 0xffffff, 0xd1444d, 0x142c4e],
  CAN: ['캐나다', 0xd23a43, 0xffffff, 0x263346, 0x253044],
  SLO: ['슬로베니아', 0x307ebc, 0x88bc42, 0xffffff, 0x20394d],
  SVK: ['슬로바키아', 0x2457a5, 0xffffff, 0xc93545, 0x233448],
  UKR: ['우크라이나', 0x2362bb, 0xf6d344, 0xffffff, 0x1c3862],
  EST: ['에스토니아', 0x357cc5, 0x18232e, 0xffffff, 0x263444],
  LAT: ['라트비아', 0x8d263b, 0xffffff, 0x273446, 0x26313d],
  LTU: ['리투아니아', 0x31964d, 0xe4c43b, 0xc4313c, 0x243944],
  POL: ['폴란드', 0xffffff, 0xc8253b, 0x29364b, 0x2e3441],
  BUL: ['불가리아', 0xffffff, 0x38995a, 0xc83545, 0x293d48],
  ROU: ['루마니아', 0x235bb5, 0xf2cc37, 0xc93643, 0x20334d],
  BEL: ['벨기에', 0x25282e, 0xf3cf36, 0xc73743, 0x222b36],
  GBR: ['영국', 0x254b83, 0xffffff, 0xc93543, 0x23324b],
  CHN: ['중국', 0xcf343b, 0xf0d052, 0xffffff, 0x302d37],
  KAZ: ['카자흐스탄', 0x36b4ce, 0xf0cf4b, 0xffffff, 0x21506b],
  AUS: ['호주', 0x277944, 0xf0cb39, 0xffffff, 0x243e39],
  DEFAULT: ['기타 국가', 0x347fc2, 0xdceaf5, 0x5abde5, 0x22374c]
};

export const NATIONAL_TEAM_COLORS = Object.freeze(
  Object.fromEntries(
    Object.entries(TEAM_DATA).map(([code, values]) => [
      code,
      Object.freeze({
        name: values[0],
        primary: values[1],
        secondary: values[2],
        accent: values[3],
        pants: values[4]
      })
    ])
  )
);


/* =========================================================
   03. PROFESSIONAL EQUIPMENT DATABASE

   Brand/model identifiers are asset catalog entries.
   Colors are illustrative fallback designs.
   No actual performance ratings are implied.
========================================================= */

const item = (
  id,
  brand,
  model,
  color,
  accent
) => Object.freeze({
  id,
  brand,
  model,
  color,
  accent
});

export const EQUIPMENT_CATALOG = Object.freeze({

  skis: [
    item('madshus-redline', 'Madshus', 'Redline',
      0x16191d, 0xd92335),

    item('fischer-speedmax', 'Fischer', 'Speedmax',
      0x191d20, 0xd9ed22),

    item('salomon-slab', 'Salomon', 'S/Lab',
      0x1a2530, 0x258cda),

    item('rossignol-xium', 'Rossignol', 'X-IUM',
      0x18232b, 0xe34e35),

    item('atomic-redster', 'Atomic', 'Redster',
      0x22252a, 0xdd2638)
  ],

  boots: [
    item('madshus-redline-x-boa', 'Madshus',
      'Redline X BOA', 0x16191d, 0xd92335),

    item('madshus-redline-boa', 'Madshus',
      'Redline BOA', 0x22252b, 0xe34242),

    item('fischer-speedmax-skate', 'Fischer',
      'Speedmax Skate', 0x192027, 0xd7ec28),

    item('salomon-slab-skate', 'Salomon',
      'S/Lab Skate', 0x17212c, 0x238edb),

    item('alpina-elite', 'Alpina',
      'Elite', 0x222329, 0xdc3041),

    item('rossignol-skate', 'Rossignol',
      'Skate', 0x19232b, 0xe45e39)
  ],

  poles: [
    item('swix-triac', 'Swix', 'Triac',
      0x202329, 0xe83d43),

    item('leki-racing', 'LEKI', 'Racing',
      0x24282c, 0xe6d33d),

    item('one-way-racing', 'One Way', 'Racing',
      0x20242b, 0xf07a35),

    item('kvplus-racing', 'KV+', 'Racing',
      0x17232e, 0x4ba5db),

    item('exel-racing', 'Exel', 'Racing',
      0x292c32, 0xe8edf2)
  ],

  bindings: [
    item('rottefella-race', 'Rottefella', 'Race',
      0x23272e, 0xe73a43),

    item('turnamic-race', 'Turnamic', 'Race',
      0x23272c, 0xd8ed29),

    item('prolink-race', 'Prolink', 'Race',
      0x242a31, 0x319dde)
  ],

  goggles: [
    item('oakley-race', 'Oakley', 'Race',
      0x243443, 0xe68a41),

    item('bliz-race', 'Bliz', 'Race',
      0x263644, 0x58c6df),

    item('julbo-race', 'Julbo', 'Race',
      0x222f3d, 0xd6ca49),

    item('uvex-race', 'Uvex', 'Race',
      0x273847, 0x4b93dc)
  ],

  gloves: [
    item('lillsport-race', 'LillSport', 'Race',
      0x19222c, 0xd83443),

    item('hestra-race', 'Hestra', 'Race',
      0x252d38, 0xffffff),

    item('swix-race', 'Swix', 'Race',
      0x22272d, 0xe73443),

    item('roeckl-race', 'Roeckl', 'Race',
      0x28323d, 0x97b6ce)
  ]

});


export const DEFAULT_EQUIPMENT = Object.freeze(
  Object.fromEntries(
    Object.entries(EQUIPMENT_CATALOG).map(
      ([category, entries]) => [
        category,
        entries[0]
      ]
    )
  )
);


/* =========================================================
   04. ANIMATION DATABASE

   Visual game motion only.
========================================================= */

export const SKI_ANIMATION_PROFILES = Object.freeze({

  'v1-left': {
    clip: 'V1_LEFT',
    cycle: 1.08,
    lean: 0.24,
    stride: 0.30,
    spread: 0.22,
    arm: 0.45,
    asymmetry: -1
  },

  'v1-right': {
    clip: 'V1_RIGHT',
    cycle: 1.08,
    lean: 0.24,
    stride: 0.30,
    spread: 0.22,
    arm: 0.45,
    asymmetry: 1
  },

  'v2': {
    clip: 'V2',
    cycle: 1.4,
    lean: 0.28,
    stride: 0.36,
    spread: 0.24,
    arm: 0.55,
    asymmetry: 0
  },

  'v2-alt': {
    clip: 'V2_ALTERNATE',
    cycle: 1.15,
    lean: 0.20,
    stride: 0.42,
    spread: 0.24,
    arm: 0.48,
    asymmetry: 0
  },

  'free': {
    clip: 'FREE_SKATE',
    cycle: 1.25,
    lean: 0.16,
    stride: 0.42,
    spread: 0.25,
    arm: 0.18,
    asymmetry: 0
  },

  'dp': {
    clip: 'DOUBLE_POLING',
    cycle: 1.25,
    lean: 0.40,
    stride: 0.02,
    spread: 0,
    arm: 0.65,
    asymmetry: 0
  },

  'tuck': {
    clip: 'TUCK',
    cycle: 0,
    lean: 0.75,
    stride: 0,
    spread: 0,
    arm: 0,
    asymmetry: 0
  },

  glide: {
    clip: 'GLIDE',
    cycle: 0.5,
    lean: 0.12,
    stride: 0.04,
    spread: 0.03,
    arm: 0.04,
    asymmetry: 0
  }

});


const REQUIRED_CLIPS = [
  'IDLE',
  'WALK',
  'RUN',
  'PODIUM',
  ...Object.values(
    SKI_ANIMATION_PROFILES
  ).map(value => value.clip)
];


/* =========================================================
   05. GLB SOCKET CONTRACT
========================================================= */

const SOCKET_NAMES = Object.freeze({

  skis: ['SKI_L', 'SKI_R'],

  boots: ['BOOT_L', 'BOOT_R'],

  poles: ['POLE_L', 'POLE_R'],

  bindings: ['BINDING_L', 'BINDING_R'],

  goggles: ['GOGGLES'],

  gloves: ['GLOVE_L', 'GLOVE_R'],

  bib: ['BIB_FRONT', 'BIB_BACK']

});


/* =========================================================
   06. UTILITIES
========================================================= */

const UP = new THREE.Vector3(0, 1, 0);

const DOWN = new THREE.Vector3(0, -1, 0);

const TAU = Math.PI * 2;

const clamp = (value, min, max) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? Math.max(min, Math.min(max, number))
    : min;
};

const lerp = (a, b, t) =>
  a + (b - a) * t;

const damp = (a, b, strength, dt) =>
  lerp(a, b, 1 - Math.exp(-strength * dt));

const slug = value =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);

const validPosition = value =>
  Boolean(
    value &&
    Number.isFinite(value.x) &&
    Number.isFinite(value.y) &&
    Number.isFinite(value.z)
  );

function safeColor(value, fallback) {

  if (
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 0xffffff
  ) return value;

  if (
    typeof value === 'string' &&
    /^#[0-9a-f]{6}$/i.test(value)
  ) return value;

  return fallback;
}

function dampAngle(a, b, strength, dt) {

  const delta = Math.atan2(
    Math.sin(b - a),
    Math.cos(b - a)
  );

  return a + delta *
    (1 - Math.exp(-strength * dt));
}

function vector(value) {

  return new THREE.Vector3(
    value.x,
    value.y,
    value.z
  );
}

function normalizeProfile(profile = {}) {

  const country =
    String(profile.country || 'KOR')
      .toUpperCase();

  const season = String(
    profile.season ||
    PLAYER_CONFIG.defaultSeason
  );

  return {
    id: String(profile.id || 'player'),
    name: String(profile.name || 'PLAYER')
      .slice(0, 32),

    country: /^[A-Z]{3}$/.test(country)
      ? country
      : 'KOR',

    season: /^\d{4}-\d{4}$/.test(season)
      ? season
      : PLAYER_CONFIG.defaultSeason,

    gender: profile.gender === 'female'
      ? 'female'
      : 'male',

    bib: Math.round(
      clamp(profile.bib ?? 1, 0, 999)
    ),

    bibType: [
      'normal',
      'yellow',
      'red',
      'blue',
      'championship'
    ].includes(profile.bibType)
      ? profile.bibType
      : 'normal',

    eventId: slug(profile.eventId || 'bwp'),

    skinColor: safeColor(
      profile.skinColor,
      0xd8b08d
    ),

    outfit: [
      'race',
      'training',
      'casual',
      'podium',
      'olympic'
    ].includes(profile.outfit)
      ? profile.outfit
      : 'race',

    primaryColor: safeColor(
      profile.primaryColor,
      null
    )
  };
}


function normalizeEquipment(input = {}) {

  const result = {};

  for (const [category, entries] of
    Object.entries(EQUIPMENT_CATALOG)) {

    const supplied = input[category];

    const requestedId =
      typeof supplied === 'string'
        ? supplied
        : supplied?.id;

    const base =
      entries.find(entry => entry.id === requestedId) ||
      DEFAULT_EQUIPMENT[category];

    const changes =
      supplied && typeof supplied === 'object'
        ? supplied
        : {};

    result[category] = {
      ...base,

      id: slug(changes.id || base.id),

      brand: String(
        changes.brand || base.brand
      ).slice(0, 40),

      model: String(
        changes.model || base.model
      ).slice(0, 60),

      color: safeColor(
        changes.color,
        base.color
      ),

      accent: safeColor(
        changes.accent,
        base.accent
      )
    };
  }

  return result;
}


/* =========================================================
   07. RESOURCE CLEANUP
========================================================= */

function disposeObjects(...roots) {

  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  const skeletons = new Set();

  for (const root of roots) {

    if (!root) continue;

    root.traverse(object => {

      if (object.geometry) {
        geometries.add(object.geometry);
      }

      if (object.skeleton) {
        skeletons.add(object.skeleton);
      }

      if (!object.material) return;

      const list = Array.isArray(object.material)
        ? object.material
        : [object.material];

      for (const material of list) {

        materials.add(material);

        for (const value of
          Object.values(material)) {

          if (value?.isTexture) {
            textures.add(value);
          }
        }
      }
    });

    root.removeFromParent();
  }

  skeletons.forEach(value => value.dispose?.());
  textures.forEach(value => value.dispose());
  materials.forEach(value => value.dispose());
  geometries.forEach(value => value.dispose());
}


/* =========================================================
   08. ASSET LOADING ENGINE

   Optional custom manifest:

   manifest.athletes.male = 'models/athletes/male.glb'
   manifest.uniforms['KOR/2026-2027/race'] =
       'textures/uniforms/KOR/2026-2027/race.webp'

   manifest.equipment['madshus-redline'] =
       'models/equipment/skis/madshus-redline.glb'
========================================================= */

export class AthleteAssetLoader {

  constructor(options = {}) {

    this.root = new URL(
      options.assetRoot ||
      PLAYER_CONFIG.defaultAssetRoot,
      document.baseURI
    );

    this.manifest = options.manifest || {};

    this.loader = new GLTFLoader();

    this.textureLoader =
      new THREE.TextureLoader();
  }

  url(path) {

    const resolved = new URL(
      path,
      this.root
    );

    if (!['http:', 'https:'].includes(
      resolved.protocol
    )) {

      throw new Error(
        '지원하지 않는 에셋 URL입니다.'
      );
    }

    return resolved.href;
  }

  async loadModel(path) {

    if (!path) return null;

    try {

      return await this.loader.loadAsync(
        this.url(path)
      );

    } catch {

      return null;
    }
  }

  async loadTexture(path) {

    if (!path) return null;

    try {

      const texture =
        await this.textureLoader.loadAsync(
          this.url(path)
        );

      texture.colorSpace =
        THREE.SRGBColorSpace;

      texture.flipY = false;

      texture.anisotropy = 4;

      return texture;

    } catch {

      return null;
    }
  }

  loadAthlete(profile) {

    const path =
      this.manifest.athletes?.[profile.gender] ||
      `models/athletes/${profile.gender}.glb`;

    return this.loadModel(path);
  }

  loadUniform(profile, outfit) {

    const key = [
      profile.country,
      profile.season,
      outfit
    ].join('/');

    const path =
      this.manifest.uniforms?.[key] ||
      `textures/uniforms/${key}.webp`;

    return this.loadTexture(path);
  }

  loadEquipment(category, equipment) {

    const path =
      this.manifest.equipment?.[equipment.id] ||
      `models/equipment/${category}/${equipment.id}.glb`;

    return this.loadModel(path);
  }
}


/* =========================================================
   09. MATERIAL SYSTEM
========================================================= */

function pbr(color, roughness = 0.75, metalness = 0) {

  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness
  });
}

function createCarbonTexture() {

  const canvas = document.createElement('canvas');

  canvas.width = 128;
  canvas.height = 128;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#171b20';
  ctx.fillRect(0, 0, 128, 128);

  for (let y = 0; y < 16; y++) {

    for (let x = 0; x < 16; x++) {

      ctx.fillStyle =
        (x + y) % 2
          ? '#34383e'
          : '#21252a';

      ctx.fillRect(x * 8, y * 8, 8, 8);

      ctx.fillStyle = '#ffffff0c';

      ctx.fillRect(
        x * 8,
        y * 8,
        7,
        2
      );
    }
  }

  const texture = new THREE.CanvasTexture(
    canvas
  );

  texture.colorSpace = THREE.SRGBColorSpace;

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;

  texture.repeat.set(3, 4);

  return texture;
}


/* =========================================================
   10. PROCEDURAL UNIFORM TEXTURES

   Original fallback patterns, not official replica assets.
========================================================= */

function createUniformTexture(profile, outfit) {

  const palette =
    NATIONAL_TEAM_COLORS[profile.country] ||
    NATIONAL_TEAM_COLORS.DEFAULT;

  const canvas = document.createElement('canvas');

  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext('2d');

  const hex = value =>
    `#${new THREE.Color(value).getHexString()}`;

  const primary = outfit === 'casual'
    ? '#344c65'
    : hex(profile.primaryColor ?? palette.primary);

  const secondary = hex(palette.secondary);
  const accent = hex(palette.accent);

  ctx.fillStyle = primary;

  ctx.fillRect(0, 0, 1024, 1024);

  ctx.fillStyle = secondary;

  ctx.beginPath();
  ctx.moveTo(0, 80);
  ctx.lineTo(1024, 80);
  ctx.lineTo(1024, 310);
  ctx.lineTo(0, 210);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = accent;

  const pattern = [...profile.country].reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0
  ) % 4;

  for (let i = 0; i < 5; i++) {

    ctx.save();

    ctx.translate(i * 260, 650);

    ctx.rotate(
      pattern % 2 === 0 ? -0.6 : 0.6
    );

    ctx.globalAlpha = 0.85;

    ctx.fillRect(-55, -450, 50, 1050);

    ctx.restore();
  }

  /* Fabric grain */

  const random = () => Math.random();

  for (let i = 0; i < 16000; i++) {

    ctx.fillStyle =
      i % 2 ? '#ffffff0b' : '#0000000c';

    ctx.fillRect(
      random() * 1024,
      random() * 1024,
      2,
      1
    );
  }

  const texture =
    new THREE.CanvasTexture(canvas);

  texture.colorSpace =
    THREE.SRGBColorSpace;

  texture.anisotropy = 4;

  return texture;
}


/* =========================================================
   11. GEOMETRY UTILITIES
========================================================= */

function mesh(
  geometry,
  material,
  parent,
  x = 0,
  y = 0,
  z = 0
) {

  const object = new THREE.Mesh(
    geometry,
    material
  );

  object.position.set(x, y, z);

  object.castShadow = true;
  object.receiveShadow = true;

  parent?.add(object);

  return object;
}

function box(w, h, d, material, parent, x=0, y=0, z=0) {

  return mesh(
    new THREE.BoxGeometry(w, h, d),
    material,
    parent,
    x, y, z
  );
}

function ellipsoid(w, h, d, material, parent, x=0, y=0, z=0) {

  const object = mesh(
    new THREE.SphereGeometry(1, 20, 14),
    material,
    parent,
    x, y, z
  );

  object.scale.set(w / 2, h / 2, d / 2);

  return object;
}

function socket(parent, name, x=0, y=0, z=0) {

  const group = new THREE.Group();

  group.name = name;

  group.position.set(x, y, z);

  parent.add(group);

  return group;
}


/* =========================================================
   12. CURVED RACING SKI GEOMETRY
========================================================= */

function createSkiGeometry(length = 1.88) {

  const segments = 64;

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {

    const t = i / segments;

    const z = (t - 0.5) * length;

    const width =
      0.032 +
      Math.sin(t * Math.PI) * 0.008;

    const tipLift =
      t > 0.87
        ? Math.pow(
            (t - 0.87) / 0.13,
            2
          ) * 0.085
        : 0;

    const tailLift =
      t < 0.06
        ? (1 - t / 0.06) * 0.015
        : 0;

    const y = tipLift + tailLift;

    for (let j = 0; j < 4; j++) {

      const right = j === 1 || j === 2;
      const top = j >= 2;

      positions.push(
        right ? width : -width,
        y + (top ? 0.025 : 0),
        z
      );

      uvs.push(
        right ? 1 : 0,
        t
      );
    }

    if (i < segments) {

      for (let side = 0; side < 4; side++) {

        const next = (side + 1) % 4;

        const a = i * 4 + side;
        const b = i * 4 + next;
        const c = a + 4;
        const d = b + 4;

        indices.push(a, b, c, b, d, c);
      }
    }
  }

  const end = segments * 4;

  indices.push(
    0, 2, 1, 0, 3, 2,
    end, end + 1, end + 2,
    end, end + 2, end + 3
  );

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      positions, 3
    )
  );

  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(
      uvs, 2
    )
  );

  geometry.setIndex(indices);

  geometry.computeVertexNormals();

  return geometry;
}


/* =========================================================
   13. SKI DESIGN TEXTURE
========================================================= */

function createSkiTexture(equipment) {

  const canvas = document.createElement('canvas');

  canvas.width = 128;
  canvas.height = 2048;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle =
    `#${new THREE.Color(
      equipment.color
    ).getHexString()}`;

  ctx.fillRect(0, 0, 128, 2048);

  ctx.fillStyle =
    `#${new THREE.Color(
      equipment.accent
    ).getHexString()}`;

  ctx.fillRect(0, 0, 128, 360);

  ctx.fillRect(0, 1600, 128, 448);

  ctx.fillRect(12, 360, 7, 1240);

  ctx.save();

  ctx.translate(64, 820);
  ctx.rotate(-Math.PI / 2);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#f3f7fa';
  ctx.font = 'bold 56px sans-serif';

  ctx.fillText(
    equipment.brand.toUpperCase(),
    0,
    0,
    700
  );

  ctx.restore();

  const texture = new THREE.CanvasTexture(
    canvas
  );

  texture.colorSpace =
    THREE.SRGBColorSpace;

  texture.anisotropy = 4;

  return texture;
}


/* =========================================================
   14. PROCEDURAL EQUIPMENT FACTORY

   Used when a product-specific GLB is unavailable.
========================================================= */

function createProceduralEquipment(
  category,
  equipment
) {

  const group = new THREE.Group();

  group.name = equipment.id;

  const base = () =>
    pbr(equipment.color, 0.57);

  const accent = () =>
    pbr(equipment.accent, 0.48);

  if (category === 'skis') {

    const surface = pbr(
      0xffffff,
      0.43,
      0.05
    );

    surface.map = createSkiTexture(
      equipment
    );

    surface.side = THREE.DoubleSide;

    mesh(
      createSkiGeometry(),
      surface,
      group
    );

  } else if (category === 'boots') {

    const body = base();

    const dark = pbr(0x171c23, 0.72);

    const carbon = pbr(
      0xffffff,
      0.38,
      0.12
    );

    carbon.map = createCarbonTexture();

    ellipsoid(
      0.155, 0.17, 0.32,
      body, group,
      0, 0.055, 0.045
    );

    box(
      0.15, 0.035, 0.30,
      dark, group,
      0, -0.015, 0.035
    );

    ellipsoid(
      0.145, 0.20, 0.18,
      body, group,
      0, 0.145, -0.04
    );

    for (const side of [-1, 1]) {

      const cuff = box(
        0.025, 0.17, 0.14,
        carbon, group,
        side * 0.072,
        0.15,
        -0.045
      );

      cuff.rotation.x = -0.12;
    }

    box(
      0.12, 0.025, 0.15,
      accent(), group,
      0, 0.125, 0.08
    );

    /* Decorative closure detail */

    if (equipment.id.includes('boa')) {

      const dial = mesh(
        new THREE.CylinderGeometry(
          0.025, 0.025, 0.018, 24
        ),
        dark,
        group,
        0.074, 0.15, 0.015
      );

      dial.rotation.z = Math.PI / 2;
    }

  } else if (category === 'poles') {

    const shaft = pbr(
      equipment.color,
      0.32,
      0.15
    );

    mesh(
      new THREE.CylinderGeometry(
        0.009, 0.006, 1.42, 12
      ),
      shaft,
      group,
      0, -0.71, 0
    );

    mesh(
      new THREE.CylinderGeometry(
        0.011, 0.009, 0.25, 12
      ),
      accent(),
      group,
      0, -0.22, 0
    );

    mesh(
      new THREE.CylinderGeometry(
        0.021, 0.017, 0.13, 14
      ),
      pbr(0x21252a),
      group,
      0, -0.025, 0
    );

    mesh(
      new THREE.CylinderGeometry(
        0.038, 0.024, 0.025, 12
      ),
      pbr(0x25323d),
      group,
      0, -1.38, 0
    );

    const strap = mesh(
      new THREE.TorusGeometry(
        0.038, 0.006, 6, 16
      ),
      pbr(0x293541),
      group,
      0.025, -0.035, 0
    );

    strap.rotation.y = Math.PI / 2;

  } else if (category === 'bindings') {

    box(
      0.082, 0.028, 0.21,
      base(), group
    );

    box(
      0.073, 0.037, 0.045,
      accent(), group,
      0, 0.02, 0.075
    );

  } else if (category === 'goggles') {

    const frame = base();

    const lens = new THREE.MeshPhysicalMaterial({
      color: equipment.accent,
      metalness: 0.5,
      roughness: 0.16,
      clearcoat: 1
    });

    ellipsoid(
      0.225, 0.071, 0.065,
      frame, group
    );

    ellipsoid(
      0.206, 0.054, 0.04,
      lens, group,
      0, 0, 0.021
    );

  } else if (category === 'gloves') {

    ellipsoid(
      0.092, 0.13, 0.09,
      base(), group
    );

    ellipsoid(
      0.07, 0.035, 0.085,
      accent(), group,
      0, 0.035, 0
    );
  }

  return group;
}


/* =========================================================
   15. RACE BIB SYSTEM
========================================================= */

const BIB_COLORS = Object.freeze({
  normal: '#edf3f7',
  yellow: '#f1d33d',
  red: '#d53d47',
  blue: '#4c9ade',
  championship: '#e4e9ee'
});


function createBibTexture() {

  const canvas = document.createElement('canvas');

  canvas.width = 512;
  canvas.height = 512;

  const texture = new THREE.CanvasTexture(
    canvas
  );

  texture.colorSpace = THREE.SRGBColorSpace;

  return { canvas, texture };
}


function drawBib(data, profile) {

  const ctx = data.canvas.getContext('2d');

  ctx.fillStyle =
    BIB_COLORS[profile.bibType] ||
    BIB_COLORS.normal;

  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = '#173653';

  ctx.fillRect(0, 0, 512, 85);

  ctx.fillRect(0, 430, 512, 82);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px sans-serif';

  ctx.fillText(
    'BIATHLON WORLD PRO',
    256, 43, 475
  );

  ctx.fillStyle =
    profile.bibType === 'red'
      ? '#ffffff'
      : '#14273d';

  ctx.font = 'bold 210px sans-serif';

  ctx.fillText(
    String(profile.bib),
    256, 226, 470
  );

  ctx.font = 'bold 58px sans-serif';

  ctx.fillText(
    profile.country,
    256, 371
  );

  ctx.fillStyle = '#ffffff';

  ctx.font = 'bold 36px sans-serif';

  ctx.fillText(
    profile.name.toUpperCase(),
    256, 470, 470
  );

  data.texture.needsUpdate = true;
}


/* Curved bib surface */

function createBibGeometry() {

  const geometry = new THREE.PlaneGeometry(
    0.30, 0.32, 18, 18
  );

  const positions =
    geometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {

    const x = positions.getX(i);

    positions.setZ(
      i,
      -Math.pow(x / 0.15, 2) * 0.032
    );
  }

  positions.needsUpdate = true;

  geometry.computeVertexNormals();

  return geometry;
}


/* =========================================================
   16. ATTACH EQUIPMENT TO CHARACTER SOCKETS
========================================================= */

function attachEquipment(
  rig,
  equipment,
  loadedModels = {}
) {

  const assetStatus = {};

  for (const [category, names] of
    Object.entries(SOCKET_NAMES)) {

    if (category === 'bib') continue;

    const model = loadedModels[category];

    assetStatus[category] =
      model?.scene ? 'glb' : 'procedural';

    for (const name of names) {

      const target = rig.root.getObjectByName(
        name
      );

      if (!target) continue;

      const source = model?.scene;

      /*
         Equipment GLBs must be static models
         using the documented local socket origin.
      */

      const object = source
        ? source.clone(true)
        : createProceduralEquipment(
            category,
            equipment[category]
          );

      object.name =
        `BWP_EQUIPMENT_${category}`;

      target.add(object);

      rig.gearNodes.push({
        category,
        object
      });
    }
  }

  return assetStatus;
}


function attachBib(rig, profile) {

  const bib = createBibTexture();

  drawBib(bib, profile);

  const material =
    new THREE.MeshStandardMaterial({
      map: bib.texture,
      color: 0xffffff,
      roughness: 0.92,
      side: THREE.DoubleSide
    });

  rig.bibTexture = bib;
  rig.bibs = [];

  for (const name of SOCKET_NAMES.bib) {

    const parent =
      rig.root.getObjectByName(name);

    if (!parent) continue;

    const object = mesh(
      createBibGeometry(),
      material,
      parent
    );

    rig.bibs.push(object);
  }
}


/* =========================================================
   17. PROCEDURAL CHARACTER FALLBACK

   Articulated body with separate limbs and sockets.
========================================================= */

function createFallbackRig(
  profile,
  outfit,
  equipment,
  loadedModels = {}
) {

  const palette =
    NATIONAL_TEAM_COLORS[profile.country] ||
    NATIONAL_TEAM_COLORS.DEFAULT;

  const root = new THREE.Group();

  root.name = 'BWP_PROCEDURAL_ATHLETE';

  const cloth = pbr(0xffffff, 0.92);

  cloth.map = createUniformTexture(
    profile,
    outfit
  );

  const primary = pbr(
    outfit === 'casual'
      ? 0x344c65
      : palette.primary
  );

  const pants = pbr(
    outfit === 'casual'
      ? 0x26313f
      : palette.pants
  );

  const skin = pbr(
    profile.skinColor,
    0.9
  );

  const accent = pbr(
    palette.accent
  );

  const hip = socket(
    root,
    'HIP',
    0,
    0.98,
    0
  );

  ellipsoid(
    0.30, 0.23, 0.24,
    pants, hip
  );

  const torso = socket(
    hip,
    'TORSO'
  );

  ellipsoid(
    0.43, 0.55, 0.28,
    cloth, torso,
    0, 0.27, 0
  );

  const frontBib = socket(
    torso,
    'BIB_FRONT',
    0, 0.27, 0.149
  );

  const backBib = socket(
    torso,
    'BIB_BACK',
    0, 0.27, -0.149
  );

  backBib.rotation.y = Math.PI;

  ellipsoid(
    0.11, 0.13, 0.11,
    skin, torso,
    0, 0.55, 0
  );

  const head = socket(
    torso,
    'HEAD',
    0, 0.68, 0.015
  );

  ellipsoid(
    0.22, 0.25, 0.22,
    skin, head
  );

  mesh(
    new THREE.SphereGeometry(
      0.121,
      24,
      14,
      0,
      TAU,
      0,
      Math.PI / 2
    ),
    primary,
    head,
    0, 0.015, 0
  );

  socket(
    head,
    'GOGGLES',
    0, 0.015, 0.115
  );

  const limbs = [];

  for (const side of [-1, 1]) {

    const suffix =
      side === -1 ? 'L' : 'R';

    const leg = socket(
      hip,
      `LEG_${suffix}`,
      side * 0.13,
      0,
      0
    );

    ellipsoid(
      0.155, 0.46, 0.155,
      pants, leg,
      0, -0.225, 0
    );

    const knee = socket(
      leg,
      `KNEE_${suffix}`,
      0, -0.45, 0
    );

    ellipsoid(
      0.125, 0.45, 0.125,
      pants, knee,
      0, -0.22, 0
    );

    const foot = socket(
      knee,
      `FOOT_${suffix}`,
      0, -0.44, 0
    );

    socket(foot, `BOOT_${suffix}`);

    socket(
      foot,
      `SKI_${suffix}`,
      0, -0.055, 0
    );

    socket(
      foot,
      `BINDING_${suffix}`,
      0, -0.025, 0
    );

    const arm = socket(
      torso,
      `ARM_${suffix}`,
      side * 0.215,
      0.43,
      0
    );

    ellipsoid(
      0.145, 0.16, 0.16,
      accent, arm
    );

    ellipsoid(
      0.116, 0.32, 0.116,
      primary, arm,
      0, -0.15, 0
    );

    const elbow = socket(
      arm,
      `ELBOW_${suffix}`,
      0, -0.31, 0
    );

    ellipsoid(
      0.095, 0.30, 0.095,
      primary, elbow,
      0, -0.14, 0
    );

    const hand = socket(
      elbow,
      `HAND_${suffix}`,
      0, -0.30, 0
    );

    socket(hand, `GLOVE_${suffix}`);

    const pole = socket(
      hand,
      `POLE_${suffix}`
    );

    limbs.push({
      side,
      leg,
      knee,
      foot,
      arm,
      elbow,
      hand,
      pole
    });
  }

  const rig = {
    root,
    hip,
    torso,
    head,
    limbs,
    gearNodes: [],
    bibs: [],
    mixer: null,
    clips: new Map(),
    action: null,
    type: 'procedural',
    uniformStatus: 'fallback-pattern'
  };

  rig.equipmentStatus = attachEquipment(
    rig,
    equipment,
    loadedModels
  );

  attachBib(rig, profile);

  return rig;
}


/* =========================================================
   18. EXTERNAL REALISTIC ATHLETE VALIDATION
========================================================= */

function validateAthleteGLB(gltf) {

  if (!gltf?.scene) return false;

  const socketNames =
    Object.values(SOCKET_NAMES).flat();

  const socketsValid = socketNames.every(
    name => gltf.scene.getObjectByName(name)
  );

  const names = new Set(
    (gltf.animations || []).map(
      clip => clip.name.toUpperCase()
    )
  );

  const clipsValid = REQUIRED_CLIPS.every(
    name => names.has(name)
  );

  return socketsValid && clipsValid;
}


/* =========================================================
   19. REALISTIC GLB CHARACTER FACTORY
========================================================= */

function createRealisticRig(
  gltf,
  uniformTexture,
  profile,
  equipment,
  loadedModels
) {

  const root = gltf.scene;

  root.name = 'BWP_REALISTIC_ATHLETE';

  const clips = new Map(
    gltf.animations.map(clip => [
      clip.name.toUpperCase(),
      clip
    ])
  );

  let appliedUniform = false;

  const originalMaps = new Set();

  root.traverse(object => {

    if (!object.isMesh) return;

    object.castShadow = true;

    object.receiveShadow = true;

    const materials =
      Array.isArray(object.material)
        ? object.material
        : [object.material];

    for (const material of materials) {

      const name =
        String(material.name || '')
          .toUpperCase();

      if (
        uniformTexture &&
        ['SUIT', 'UNIFORM', 'RACE_SUIT']
          .includes(name)
      ) {

        if (material.map) {
          originalMaps.add(material.map);
        }

        material.map = uniformTexture;

        material.color?.set(0xffffff);

        material.roughness = 0.87;

        material.needsUpdate = true;

        appliedUniform = true;
      }
    }
  });

  /*
     Dispose replaced textures only when they are
     no longer referenced by another material.
  */

  const usedMaps = new Set();

  root.traverse(object => {

    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    for (const material of materials) {

      if (!material) continue;

      for (const value of Object.values(material)) {

        if (value?.isTexture) {
          usedMaps.add(value);
        }
      }
    }
  });

  for (const oldMap of originalMaps) {

    if (!usedMaps.has(oldMap)) {
      oldMap.dispose();
    }
  }

  if (!appliedUniform) {

    uniformTexture?.dispose();
  }

  const rig = {
    root,
    head:
      root.getObjectByName('HEAD') ||
      null,

    mixer: new THREE.AnimationMixer(root),

    clips,

    gearNodes: [],

    bibs: [],

    action: null,

    currentClip: null,

    type: 'glb',

    uniformStatus: appliedUniform
      ? 'season-texture'
      : 'embedded-or-default'
  };

  rig.equipmentStatus = attachEquipment(
    rig,
    equipment,
    loadedModels
  );

  attachBib(rig, profile);

  return rig;
}


/* =========================================================
   20. MAIN PLAYER CONTROLLER
========================================================= */

export class BWPPlayer {

  constructor(options = {}) {

    this.api = options.api || null;

    this.world = options.world || null;

    this.scene =
      options.scene ||
      this.world?.scene ||
      null;

    this.settings = {
      ...(this.api?.getSettings?.() || {}),
      ...(options.settings || {})
    };

    this.profile = normalizeProfile(
      options.profile || options
    );

    this.equipment = normalizeEquipment(
      options.equipment || {}
    );

    this.loader = new AthleteAssetLoader(
      options
    );

    this.loadAssets =
      options.loadAssets !== false;

    this.model = new THREE.Group();

    this.root = this.model;

    this.position = this.model.position;

    this.mode = 'race';

    this.speed = 0;

    this.stamina = 100;

    this.heartRate = 80;

    this.technique = null;

    this.distance = 0;

    this.lane = 0;

    this.heading = 0;

    this.slopePercent = 0;

    this.sprinting = false;

    this.braking = false;

    this.player = options.player !== false;

    this.gait = 'idle';

    this.phase = 0;

    this.elapsed = 0;

    this.disposed = false;

    this.assetGeneration = 0;

    this.assetLoading = false;

    this.assetPromise = null;

    this.moveDirection =
      new THREE.Vector3();

    this.rig = null;

    this.scene?.add(this.model);

    this.mode = [
      'race',
      'training',
      'walk',
      'free-life',
      'podium',
      'spectator'
    ].includes(options.mode)
      ? options.mode
      : 'race';

    this.model.name =
      `BWP ATHLETE ${this.profile.name}`;

    this.installFallback();

    if (validPosition(options.position)) {

      this.position.copy(
        vector(options.position)
      );

    } else if (this.isSkiing()) {

      this.setRaceProgress(
        options.distance || 0,
        options.lane || 0
      );

    } else if (this.world?.getSpawn) {

      this.position.copy(
        this.world.getSpawn(
          options.locationId ||
          'athlete-village'
        )
      );
    }

    this.updateAnimation(0);

    if (this.loadAssets) {

      this.refreshAssets();
    }
  }


  /* =======================================================
     21. OUTFIT MODE
  ======================================================= */

  isSkiing() {

    return (
      this.mode === 'race' ||
      this.mode === 'training'
    );
  }


  getOutfit() {

    if (this.mode === 'training') {
      return 'training';
    }

    if (this.mode === 'podium') {
      return 'podium';
    }

    if (!this.isSkiing()) {
      return 'casual';
    }

    return this.profile.outfit === 'olympic'
      ? 'olympic'
      : 'race';
  }


  /* =======================================================
     22. REPLACE CHARACTER VISUALS
  ======================================================= */

  replaceRig(next) {

    const previous = this.rig;

    this.rig = next;

    this.model.add(next.root);

    if (previous) {

      previous.mixer?.stopAllAction();

      previous.mixer?.uncacheRoot(
        previous.root
      );

      disposeObjects(previous.root);
    }

    this.updateEquipmentVisibility();

    this.setShadows(
      this.settings.shadows !== false
    );

    this.updateAnimation(0);
  }


  installFallback() {

    const rig = createFallbackRig(
      this.profile,
      this.getOutfit(),
      this.equipment
    );

    this.replaceRig(rig);
  }


  /* =======================================================
     23. ASYNCHRONOUS HIGH QUALITY ASSET LOADING
  ======================================================= */

  refreshAssets() {

    if (this.disposed) {

      return Promise.resolve(false);
    }

    const generation = ++this.assetGeneration;

    this.assetLoading = this.loadAssets;

    const profile = { ...this.profile };

    const equipment = this.getEquipment();

    const outfit = this.getOutfit();

    this.installFallback();

    if (!this.loadAssets) {

      this.assetLoading = false;

      return Promise.resolve(false);
    }

    const entries = Object.entries(equipment);

    const task = (async () => {

      const results = await Promise.all([

        this.loader.loadAthlete(profile),

        this.loader.loadUniform(
          profile,
          outfit
        ),

        ...entries.map(
          ([category, value]) =>
            this.loader.loadEquipment(
              category,
              value
            )
        )
      ]);

      const gltf = results[0];

      const uniform = results[1];

      const equipmentModels =
        Object.fromEntries(
          entries.map(([category], index) => [
            category,
            results[index + 2]
          ])
        );

      const modelRoots = Object.values(
        equipmentModels
      ).map(value => value?.scene);

      if (
        this.disposed ||
        generation !== this.assetGeneration
      ) {

        disposeObjects(
          gltf?.scene,
          ...modelRoots
        );

        uniform?.dispose();

        return false;
      }

      if (validateAthleteGLB(gltf)) {

        const rig = createRealisticRig(
          gltf,
          uniform,
          this.profile,
          equipment,
          equipmentModels
        );

        this.replaceRig(rig);

      } else {

        disposeObjects(gltf?.scene);

        uniform?.dispose();

        /*
           Exact uniform maps cannot be applied to
           an unrelated procedural UV layout.

           Product GLBs can still be used with
           the procedural athlete.
        */

        const rig = createFallbackRig(
          this.profile,
          outfit,
          equipment,
          equipmentModels
        );

        this.replaceRig(rig);
      }

      /*
         Equipment clones own the same geometry
         and material resources as their sources.
         They are disposed together with the rig.
      */

      return true;

    })().catch(error => {

      console.warn(
        '[BWP PLAYER] Asset upgrade failed.',
        error
      );

      return false;

    }).finally(() => {

      if (generation === this.assetGeneration) {

        this.assetLoading = false;
      }
    });

    this.assetPromise = task;

    return task;
  }


  whenReady() {

    return this.assetPromise ||
      Promise.resolve(true);
  }


  /* =======================================================
     24. PLAYER MODE
  ======================================================= */

  setMode(mode) {

    if (
      this.disposed ||
      ![
        'race',
        'training',
        'walk',
        'free-life',
        'podium',
        'spectator'
      ].includes(mode)
    ) {

      return false;
    }

    if (this.mode === mode) {

      return true;
    }

    const previousOutfit =
      this.getOutfit();

    this.mode = mode;

    this.speed = 0;

    this.phase = 0;

    this.technique = null;

    this.gait = 'idle';

    this.sprinting = false;

    this.braking = false;

    this.moveDirection.set(0, 0, 0);

    if (previousOutfit !== this.getOutfit()) {

      this.refreshAssets();

    } else {

      this.updateEquipmentVisibility();
    }

    this.updateAnimation(0);

    return true;
  }


  /* =======================================================
     25. EQUIPMENT VISIBILITY
  ======================================================= */

  updateEquipmentVisibility() {

    if (!this.rig) return;

    const skiing = this.isSkiing();

    for (const item of this.rig.gearNodes) {

      if ([
        'skis',
        'poles',
        'bindings',
        'goggles'
      ].includes(item.category)) {

        item.object.visible = skiing;
      }
    }

    for (const bib of this.rig.bibs) {

      bib.visible =
        this.mode === 'race' ||
        this.mode === 'podium';
    }
  }


  /* =======================================================
     26. ATHLETE PROFILE AND SEASON
  ======================================================= */

  setProfile(changes = {}) {

    const before = this.profile;

    this.profile = normalizeProfile({
      ...before,
      ...changes
    });

    this.model.name =
      `BWP ATHLETE ${this.profile.name}`;

    const reload = [
      'country',
      'season',
      'gender',
      'outfit',
      'skinColor',
      'primaryColor'
    ].some(key =>
      before[key] !== this.profile[key]
    );

    if (reload) {

      this.refreshAssets();

    } else if (this.rig?.bibTexture) {

      drawBib(
        this.rig.bibTexture,
        this.profile
      );
    }

    return { ...this.profile };
  }


  setCountry(country) {

    return this.setProfile({ country });
  }


  setSeason(season) {

    return this.setProfile({ season });
  }


  setBib(bib) {

    return this.setProfile({ bib });
  }


  setBibType(bibType) {

    return this.setProfile({ bibType });
  }


  setOutfit(outfit) {

    return this.setProfile({ outfit });
  }


  /* =======================================================
     27. PROFESSIONAL EQUIPMENT CUSTOMIZATION
  ======================================================= */

  setEquipment(changes = {}) {

    const merged = this.getEquipment();

    for (const category of
      Object.keys(EQUIPMENT_CATALOG)) {

      const change = changes[category];

      if (!change) continue;

      merged[category] =
        typeof change === 'string'
          ? change
          : {
              ...merged[category],
              ...change
            };
    }

    this.equipment =
      normalizeEquipment(merged);

    this.refreshAssets();

    return this.getEquipment();
  }


  equipItem(category, itemId) {

    if (!EQUIPMENT_CATALOG[category]) {

      return false;
    }

    const item = EQUIPMENT_CATALOG[
      category
    ].find(value => value.id === itemId);

    if (!item) return false;

    this.setEquipment({
      [category]: item.id
    });

    return true;
  }


  getEquipment() {

    return Object.fromEntries(
      Object.entries(this.equipment).map(
        ([key, value]) => [
          key,
          { ...value }
        ]
      )
    );
  }


  getEquipmentCatalog(category = null) {

    if (category) {

      return (
        EQUIPMENT_CATALOG[category] || []
      ).map(value => ({ ...value }));
    }

    return Object.fromEntries(
      Object.entries(EQUIPMENT_CATALOG).map(
        ([key, entries]) => [
          key,
          entries.map(value => ({ ...value }))
        ]
      )
    );
  }


  /* =======================================================
     28. WORLD CONNECTION
  ======================================================= */

  setWorld(world) {

    this.world = world;

    if (world?.scene) {

      this.scene = world.scene;

      this.scene.add(this.model);
    }
  }


  getGroundHeight(x, z) {

    const height =
      this.world?.getHeightAt?.(x, z);

    return Number.isFinite(height)
      ? height
      : 0;
  }


  setRaceProgress(distance, lane = 0) {

    if (Number.isFinite(distance)) {

      this.distance = distance;
    }

    if (Number.isFinite(lane)) {

      this.lane = lane;
    }

    const sample =
      this.world?.sampleCourse?.(
        this.distance,
        this.lane
      );

    if (!sample?.position) {

      return false;
    }

    this.position.copy(
      sample.position
    );

    if (Number.isFinite(sample.heading)) {

      this.heading = sample.heading;
    }

    this.slopePercent =
      Number(sample.slopePercent) || 0;

    this.model.rotation.y =
      this.heading;

    return true;
  }


  /* =======================================================
     29. EXTERNAL RACE STATE

     Race speed and progression remain authoritative
     in game.js / future skiing.js.
  ======================================================= */

  setRaceState(state = {}) {

    if (Number.isFinite(state.speed)) {

      this.speed = Math.max(
        0,
        state.speed
      );
    }

    if (Number.isFinite(state.stamina)) {

      this.stamina = clamp(
        state.stamina,
        0,
        100
      );
    }

    if (Number.isFinite(state.heartRate)) {

      this.heartRate = state.heartRate;
    }

    if (Object.hasOwn(state, 'technique')) {

      this.technique = Object.hasOwn(
        SKI_ANIMATION_PROFILES,
        state.technique
      )
        ? state.technique
        : null;
    }

    if (Object.hasOwn(state, 'sprint')) {

      this.sprinting =
        Boolean(state.sprint);
    }

    if (Object.hasOwn(state, 'brake')) {

      this.braking =
        Boolean(state.brake);
    }

    if (Number.isFinite(state.distance)) {

      this.setRaceProgress(
        state.distance,
        state.lane ?? this.lane
      );
    }

    if (validPosition(state.position)) {

      this.position.copy(
        vector(state.position)
      );
    }

    if (Number.isFinite(state.heading)) {

      this.heading = state.heading;

      this.model.rotation.y =
        this.heading;
    }
  }


  updateRace(state = {}, dt = 1 / 60) {

    if (this.disposed) return;

    if (!this.isSkiing()) {

      this.setMode('race');
    }

    this.setRaceState(state);

    this.updateAnimation(dt);
  }


  /* =======================================================
     30. FREE LIFE MOVEMENT SYSTEM
  ======================================================= */

  updateFreeLife(
    dt,
    input = {},
    cameraYaw = 0
  ) {

    if (this.disposed) return;

    dt = clamp(
      dt, 0, PLAYER_CONFIG.maxDelta
    );

    if (!['walk', 'free-life'].includes(
      this.mode
    )) {

      this.setMode('free-life');
    }

    const horizontal =
      clamp(input.steer ?? 0, -1, 1);

    const vertical = clamp(
      (input.forward || 0) -
      (input.backward || 0),
      -1, 1
    );

    const direction =
      new THREE.Vector3(
        horizontal,
        0,
        vertical
      );

    const magnitude = Math.min(
      1,
      direction.length()
    );

    if (magnitude > 0.001) {

      direction.normalize();

      direction.applyAxisAngle(
        UP,
        Number(cameraYaw) || 0
      );

      this.moveDirection.copy(direction);

      this.heading = dampAngle(
        this.heading,
        Math.atan2(
          direction.x,
          direction.z
        ),
        PLAYER_CONFIG.rotationSpeed,
        dt
      );
    }

    this.sprinting =
      Boolean(input.sprint) &&
      magnitude > 0.1;

    const maximum = this.sprinting
      ? PLAYER_CONFIG.runningSpeed
      : PLAYER_CONFIG.walkingSpeed;

    const targetSpeed =
      magnitude * maximum;

    this.speed = damp(
      this.speed,
      targetSpeed,
      targetSpeed > this.speed
        ? PLAYER_CONFIG.walkingAcceleration
        : PLAYER_CONFIG.walkingDeceleration,
      dt
    );

    if (this.speed < 0.025) {

      this.speed = 0;
    }

    this.model.rotation.y =
      this.heading;

    const desired = this.position.clone()
      .addScaledVector(
        this.moveDirection,
        this.speed * dt
      );

    const next =
      this.world?.resolveWalkPosition?.(
        this.position,
        desired,
        PLAYER_CONFIG.collisionRadius
      ) || desired;

    next.y = this.getGroundHeight(
      next.x,
      next.z
    ) + PLAYER_CONFIG.walkingGroundOffset;

    const distance = Math.hypot(
      next.x - this.position.x,
      next.z - this.position.z
    );

    this.position.copy(next);

    if (dt > 0) {

      this.speed = Math.min(
        this.speed,
        distance / dt
      );
    }

    this.gait =
      this.speed < 0.08
        ? 'idle'
        : this.sprinting
          ? 'run'
          : 'walk';

    this.updateAnimation(dt);
  }


  /* =======================================================
     31. SKELETAL ANIMATION SELECTION
  ======================================================= */

  getAnimationName() {

    if (this.mode === 'podium') {

      return 'PODIUM';
    }

    if (this.isSkiing()) {

      if (this.speed < 0.08) {

        return 'IDLE';
      }

      return (
        SKI_ANIMATION_PROFILES[
          this.technique || 'glide'
        ] ||
        SKI_ANIMATION_PROFILES.glide
      ).clip;
    }

    if (this.gait === 'run') {

      return 'RUN';
    }

    if (this.gait === 'walk') {

      return 'WALK';
    }

    return 'IDLE';
  }


  /* =======================================================
     32. REALISTIC GLB ANIMATION
  ======================================================= */

  updateGLBAnimation(dt) {

    const rig = this.rig;

    const name = this.getAnimationName();

    if (rig.currentClip !== name) {

      const clip =
        rig.clips.get(name) ||
        rig.clips.get('IDLE');

      if (clip) {

        const next =
          rig.mixer.clipAction(clip);

        next.reset();

        next.enabled = true;

        next.setEffectiveWeight(1);

        next.setLoop(
          THREE.LoopRepeat,
          Infinity
        );

        next.play();

        if (
          rig.action &&
          rig.action !== next
        ) {

          rig.action.crossFadeTo(
            next,
            0.2,
            false
          );
        }

        rig.action = next;

        rig.currentClip = name;
      }
    }

    if (rig.action) {

      let timeScale = 1;

      if (
        this.isSkiing() &&
        name !== 'IDLE' &&
        name !== 'TUCK'
      ) {

        timeScale = clamp(
          this.speed / 6,
          0.35,
          1.8
        );

      } else if (name === 'WALK') {

        timeScale = clamp(
          this.speed / 1.8,
          0.3,
          1.5
        );

      } else if (name === 'RUN') {

        timeScale = clamp(
          this.speed / 4.8,
          0.5,
          1.5
        );
      }

      rig.action.setEffectiveTimeScale(
        timeScale
      );
    }

    rig.mixer.update(dt);
  }


  /* =======================================================
     33. PROCEDURAL ANIMATION FALLBACK
  ======================================================= */

  updateProceduralAnimation(dt) {

    const rig = this.rig;

    const skiing = this.isSkiing();

    const technique =
      this.technique || 'glide';

    const profile =
      SKI_ANIMATION_PROFILES[technique] ||
      SKI_ANIMATION_PROFILES.glide;

    const running = this.gait === 'run';

    const intensity = clamp(
      this.speed / (
        skiing ? 7 : running ? 4.8 : 1.8
      ),
      0,
      1
    );

    const motion = intensity *
      (this.settings.reducedMotion ? 0.5 : 1);

    let frequency = skiing
      ? profile.cycle
      : running ? 1.65 : 1.05;

    frequency *= intensity;

    if (this.sprinting) {

      frequency *= 1.15;
    }

    this.phase = (
      this.phase +
      dt * frequency * TAU
    ) % TAU;

    const phase = this.phase;

    const tuck =
      skiing && technique === 'tuck';

    const dp =
      skiing && technique === 'dp';

    const alpha = dt === 0
      ? 1
      : 1 - Math.exp(
          -PLAYER_CONFIG.animationBlendSpeed * dt
        );

    let lean = skiing
      ? profile.lean
      : running ? 0.18 : 0.035;

    if (skiing) {

      lean += clamp(
        this.slopePercent / 100,
        -0.08,
        0.15
      );
    }

    rig.hip.position.y = lerp(
      rig.hip.position.y,
      tuck
        ? 0.73
        : 0.98 +
          Math.sin(phase * 2) * 0.012 * motion,
      alpha
    );

    rig.hip.position.x = lerp(
      rig.hip.position.x,
      skiing && !tuck && !dp
        ? Math.sin(phase) * 0.045 * motion
        : 0,
      alpha
    );

    rig.torso.rotation.x = lerp(
      rig.torso.rotation.x,
      lean,
      alpha
    );

    rig.torso.rotation.z = lerp(
      rig.torso.rotation.z,
      Math.sin(phase) * 0.035 * motion,
      alpha
    );

    rig.head.rotation.x =
      -rig.torso.rotation.x * 0.45;

    for (const limb of rig.limbs) {

      const p = phase +
        (limb.side === -1 ? 0 : Math.PI);

      const wave = Math.sin(p);

      let legX = skiing
        ? profile.stride * wave * motion
        : wave *
          (running ? 0.55 : 0.32) * motion;

      let legZ = skiing
        ? limb.side * profile.spread * motion
        : 0;

      let knee = 0.10 +
        Math.max(0, -wave) *
        0.45 * motion;

      let armX = -wave * 0.35 * motion;

      let elbowX = -0.25;

      if (skiing) {

        let armWave;

        if (technique === 'v2') {

          armWave = Math.sin(phase * 2);

        } else if (
          technique === 'dp' ||
          technique === 'v2-alt'
        ) {

          armWave = Math.sin(phase);

        } else if (
          technique === 'v1-left' ||
          technique === 'v1-right'
        ) {

          const dominant =
            limb.side === profile.asymmetry;

          armWave =
            Math.sin(
              phase + (dominant ? 0 : 0.45)
            ) * (dominant ? 1 : 0.72);

        } else {

          armWave = wave;
        }

        armX =
          profile.arm * armWave * motion;

        elbowX =
          -0.40 -
          Math.max(0, armWave) * 0.3 * motion;
      }

      if (tuck) {

        legX = -0.30;

        legZ = limb.side * 0.06;

        knee = 0.85;

        armX = -0.72;

        elbowX = -1.25;
      }

      if (dp) {

        legZ = 0;
      }

      if (this.braking && skiing) {

        legZ *= 1.4;

        knee += 0.18;
      }

      limb.leg.rotation.x = lerp(
        limb.leg.rotation.x,
        legX,
        alpha
      );

      limb.leg.rotation.z = lerp(
        limb.leg.rotation.z,
        legZ,
        alpha
      );

      limb.knee.rotation.x = lerp(
        limb.knee.rotation.x,
        knee,
        alpha
      );

      limb.foot.rotation.x =
        -limb.leg.rotation.x -
        limb.knee.rotation.x;

      limb.foot.rotation.z =
        -limb.leg.rotation.z;

      limb.foot.rotation.y = skiing &&
        !dp && !tuck
          ? limb.side * 0.20 * motion
          : 0;

      limb.arm.rotation.x = lerp(
        limb.arm.rotation.x,
        armX,
        alpha
      );

      limb.arm.rotation.z =
        limb.side * 0.18;

      limb.elbow.rotation.x = lerp(
        limb.elbow.rotation.x,
        elbowX,
        alpha
      );

      limb.pole.rotation.x =
        -limb.arm.rotation.x -
        limb.elbow.rotation.x -
        (tuck ? 1.0 : 0.25);
    }

    this.correctFallbackGround();
  }


  /* =======================================================
     34. TERRAIN CONTACT CORRECTION

     Basic visual correction for procedural model.
     Not a full physical inverse-kinematics solver.
  ======================================================= */

  correctFallbackGround() {

    if (
      !this.world ||
      this.rig.type !== 'procedural'
    ) return;

    const rig = this.rig;

    rig.root.position.y = 0;

    this.model.updateMatrixWorld(true);

    let correction = -Infinity;

    for (const limb of rig.limbs) {

      const foot =
        limb.foot.getWorldPosition(
          new THREE.Vector3()
        );

      const terrain = this.getGroundHeight(
        foot.x,
        foot.z
      );

      const offset = this.isSkiing()
        ? 0.10
        : 0.02;

      correction = Math.max(
        correction,
        terrain + offset - foot.y
      );
    }

    if (Number.isFinite(correction)) {

      rig.root.position.y = clamp(
        correction,
        -0.25,
        0.35
      );
    }
  }


  /* =======================================================
     35. MAIN ANIMATION UPDATE
  ======================================================= */

  updateAnimation(dt) {

    if (
      this.disposed ||
      !this.rig
    ) return;

    dt = clamp(
      dt,
      0,
      PLAYER_CONFIG.maxDelta
    );

    this.elapsed += dt;

    if (this.rig.type === 'glb') {

      this.updateGLBAnimation(dt);

    } else {

      this.updateProceduralAnimation(dt);
    }
  }


  update(dt, frame = {}) {

    if (
      this.disposed ||
      frame.paused
    ) return;

    if (this.isSkiing()) {

      this.updateRace(
        frame.raceState || frame,
        dt
      );

    } else if (
      ['walk', 'free-life'].includes(
        this.mode
      )
    ) {

      this.updateFreeLife(
        dt,
        frame.input || {},
        frame.cameraYaw || 0
      );

    } else {

      this.updateAnimation(dt);
    }
  }


  /* =======================================================
     36. CAMERA TARGETS
  ======================================================= */

  getCameraTarget() {

    return this.position.clone().add(
      new THREE.Vector3(0, 1.25, 0)
    );
  }


  getForwardVector() {

    return new THREE.Vector3(
      Math.sin(this.heading),
      0,
      Math.cos(this.heading)
    );
  }


  getHeadPosition() {

    if (this.rig?.head) {

      return this.rig.head.getWorldPosition(
        new THREE.Vector3()
      );
    }

    return this.position.clone().add(
      new THREE.Vector3(0, 1.65, 0)
    );
  }


  /* =======================================================
     37. TELEPORT AND LOCATION
  ======================================================= */

  teleport(location) {

    if (this.disposed) return false;

    let target = location;

    if (typeof location === 'string') {

      target =
        this.world?.getLocation?.(
          location
        )?.position;
    }

    if (!validPosition(target)) {

      return false;
    }

    this.position.copy(
      vector(target)
    );

    this.speed = 0;

    this.phase = 0;

    this.technique = null;

    this.gait = 'idle';

    this.sprinting = false;

    this.braking = false;

    this.moveDirection.set(0, 0, 0);

    this.updateAnimation(0);

    return true;
  }


  /* =======================================================
     38. GRAPHICS SETTINGS
  ======================================================= */

  setVisible(value) {

    this.model.visible =
      Boolean(value);
  }


  setShadows(enabled) {

    this.model.traverse(object => {

      if (!object.isMesh) return;

      object.castShadow =
        Boolean(enabled);

      object.receiveShadow =
        Boolean(enabled);
    });
  }


  applySettings(settings = {}) {

    this.settings = {
      ...this.settings,
      ...settings
    };

    this.setShadows(
      this.settings.shadows !== false
    );
  }


  /* =======================================================
     39. CAREER SAVE STATE
  ======================================================= */

  getState() {

    return {
      profile: { ...this.profile },

      equipment: this.getEquipment(),

      mode: this.mode,

      position: {
        x: this.position.x,
        y: this.position.y,
        z: this.position.z
      },

      heading: this.heading,

      speed: this.speed,

      stamina: this.stamina,

      heartRate: this.heartRate,

      technique: this.technique,

      distance: this.distance,

      lane: this.lane,

      slopePercent: this.slopePercent
    };
  }


  restoreState(state = {}) {

    if (this.disposed) return false;

    if (state.profile) {

      this.profile = normalizeProfile({
        ...this.profile,
        ...state.profile
      });
    }

    if (state.equipment) {

      this.equipment =
        normalizeEquipment(
          state.equipment
        );
    }

    if (state.mode) {

      this.setMode(state.mode);
    }

    this.setRaceState(state);

    if (!this.isSkiing()) {

      this.speed = 0;

      this.gait = 'idle';
    }

    this.refreshAssets();

    return true;
  }


  /* =======================================================
     40. ADVANCED DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    let meshes = 0;

    let triangles = 0;

    let skinnedMeshes = 0;

    this.model.traverse(object => {

      if (!object.isMesh) return;

      meshes++;

      if (object.isSkinnedMesh) {

        skinnedMeshes++;
      }

      const geometry = object.geometry;

      triangles += geometry.index
        ? geometry.index.count / 3
        : (
            geometry.attributes.position
              ?.count || 0
          ) / 3;
    });

    return {
      version: PLAYER_CONFIG.version,

      name: this.profile.name,

      country: this.profile.country,

      season: this.profile.season,

      bib: this.profile.bib,

      mode: this.mode,

      athleteModel: this.rig?.type,

      uniformSource: this.rig?.uniformStatus,

      equipmentSources: {
        ...this.rig?.equipmentStatus
      },

      loading: this.assetLoading,

      animation: this.getAnimationName(),

      animationClips:
        [...(this.rig?.clips?.keys() || [])],

      meshes,

      skinnedMeshes,

      triangles: Math.round(triangles),

      speed: this.speed,

      slope: this.slopePercent,

      disposed: this.disposed
    };
  }


  /* =======================================================
     41. RESOURCE DISPOSAL
  ======================================================= */

  dispose() {

    if (this.disposed) return;

    this.disposed = true;

    this.assetGeneration++;

    this.assetLoading = false;

    if (this.rig) {

      this.rig.mixer?.stopAllAction();

      this.rig.mixer?.uncacheRoot(
        this.rig.root
      );
    }

    disposeObjects(this.model);

    this.model.clear();

    this.rig = null;

    this.world = null;

    this.scene = null;
  }
}


/* =========================================================
   42. PUBLIC PLAYER FACTORY
========================================================= */

export function createPlayer(options = {}) {

  return new BWPPlayer(options);
}


/* =========================================================
   43. AI ATHLETE FACTORY
========================================================= */

export function createAIPlayer(options = {}) {

  return createPlayer({
    ...options,

    player: false,

    mode: options.mode || 'race',

    /*
       Procedural AI athletes are the default
       to avoid loading many large GLBs at once.
       Set loadAssets:true for detailed opponents.
    */

    loadAssets: options.loadAssets ?? false
  });
}


/* =========================================================
   44. CHARACTER PREVIEW FACTORY
========================================================= */

export function createAthletePreview(
  options = {}
) {

  return createPlayer({
    ...options,

    mode: 'podium'
  });
}


/* =========================================================
   45. NATIONAL TEAM CATALOG
========================================================= */

export function getNationalTeams() {

  return Object.entries(
    NATIONAL_TEAM_COLORS
  ).filter(
    ([code]) => code !== 'DEFAULT'
  ).map(
    ([code, team]) => ({
      code,
      ...team
    })
  );
}


/* =========================================================
   BIATHLON WORLD PRO

   REALISTIC ATHLETE EDITION

   YOUR COUNTRY.
   YOUR EQUIPMENT.
   YOUR CAREER.
   YOUR LEGACY.

   END OF FILE 12 / 37
========================================================= */
