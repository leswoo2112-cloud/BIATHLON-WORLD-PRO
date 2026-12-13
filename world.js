
/* =========================================================
   BIATHLON WORLD PRO
   FILE 11 / 37 - world/world.js

   ADVANCED PROCEDURAL 3D OPEN WORLD

   TERRAIN & ELEVATION
   MOUNTAINS & SNOW FORESTS
   WINTER SPORTS STADIUM
   ATHLETE VILLAGE
   HOTEL & SERVICE CENTER
   SPORTS SCIENCE CENTER
   DYNAMIC WEATHER
   DAY & NIGHT SYSTEM

   VERSION: 0.1.0
   EDITION: TEAM BETA
========================================================= */

import * as THREE from 'three';

/* =========================================================
   01. WORLD CONFIGURATION
========================================================= */

export const WORLD_CONFIG = Object.freeze({
  version: '0.1.0',
  name: 'BWP SNOW ARENA',
  seed: 2027,
  size: 900,
  terrainSegments: 300,
  trackWidth: 10,
  trackSegments: 720,
  worldBounds: 430,
  defaultHour: 10,
  timeScale: 0.5,
  defaultWeather: 'clear',
  interactionDistance: 5,
  boardUpdateInterval: 0.5
});


/* =========================================================
   02. GRAPHICS QUALITY
========================================================= */

const QUALITY = Object.freeze({
  LOW: {
    terrainSegments: 180,
    trees: 180,
    snowParticles: 400,
    spectators: 120,
    shadows: false
  },

  MEDIUM: {
    terrainSegments: 240,
    trees: 350,
    snowParticles: 900,
    spectators: 240,
    shadows: false
  },

  HIGH: {
    terrainSegments: 300,
    trees: 650,
    snowParticles: 1800,
    spectators: 480,
    shadows: true
  },

  ULTRA: {
    terrainSegments: 360,
    trees: 1000,
    snowParticles: 3000,
    spectators: 720,
    shadows: true
  }
});


/* =========================================================
   03. WEATHER CONFIGURATION
========================================================= */

export const WEATHER_PRESETS = Object.freeze({
  clear: {
    label: '맑음',
    icon: '☀',
    temperature: -5,
    sky: 0x91c9f4,
    fog: 0xd7ebfa,
    fogNear: 180,
    fogFar: 850,
    sunlight: 2.8,
    ambient: 1.8,
    snow: 0,
    wind: 0.2,
    surface: 'packed-snow'
  },

  cloudy: {
    label: '흐림',
    icon: '☁',
    temperature: -7,
    sky: 0xaabac9,
    fog: 0xc5d2de,
    fogNear: 130,
    fogFar: 600,
    sunlight: 1.3,
    ambient: 1.6,
    snow: 0,
    wind: 0.35,
    surface: 'packed-snow'
  },

  snowfall: {
    label: '눈',
    icon: '❄',
    temperature: -9,
    sky: 0xb4c5d5,
    fog: 0xd4e2ed,
    fogNear: 70,
    fogFar: 370,
    sunlight: 0.8,
    ambient: 1.7,
    snow: 0.65,
    wind: 0.4,
    surface: 'fresh-snow'
  },

  heavySnow: {
    label: '폭설',
    icon: '❄',
    temperature: -13,
    sky: 0x899eae,
    fog: 0xbdccd9,
    fogNear: 20,
    fogFar: 160,
    sunlight: 0.4,
    ambient: 1.3,
    snow: 1,
    wind: 0.9,
    surface: 'fresh-snow'
  },

  fog: {
    label: '안개',
    icon: '🌫',
    temperature: -4,
    sky: 0xc0cbd5,
    fog: 0xdce5ec,
    fogNear: 12,
    fogFar: 115,
    sunlight: 0.6,
    ambient: 1.6,
    snow: 0,
    wind: 0.1,
    surface: 'packed-snow'
  }
});


/* =========================================================
   04. OPEN WORLD LOCATION DATA
========================================================= */

export const WORLD_LOCATIONS = Object.freeze([
  {
    id: 'stadium',
    name: 'BWP SNOW ARENA',
    type: 'stadium',
    x: -12,
    z: -100,
    description: '메인 경기장 및 출발·결승 구역'
  },

  {
    id: 'hotel',
    name: 'BWP ATHLETE HOTEL',
    type: 'hotel',
    x: 180,
    z: -34,
    width: 27,
    depth: 18,
    height: 15,
    color: 0xc5d6e4,
    description: '선수 숙소 및 휴식'
  },

  {
    id: 'service',
    name: 'BWP SERVICE CENTER',
    type: 'service',
    x: 224,
    z: -34,
    width: 30,
    depth: 18,
    height: 8,
    color: 0x496f91,
    description: '스키 장비 및 서비스팀'
  },

  {
    id: 'science',
    name: 'BWP SPORTS SCIENCE LAB',
    type: 'science',
    x: 266,
    z: -34,
    width: 30,
    depth: 20,
    height: 10,
    color: 0x829fae,
    description: '가상 경기 데이터 분석센터'
  },

  {
    id: 'athlete-village',
    name: 'ATHLETE VILLAGE',
    type: 'residence',
    x: 180,
    z: 30,
    width: 28,
    depth: 17,
    height: 11,
    color: 0xb9c9d8,
    description: '대표팀 선수촌'
  },

  {
    id: 'restaurant',
    name: 'BWP RESTAURANT',
    type: 'restaurant',
    x: 224,
    z: 30,
    width: 25,
    depth: 16,
    height: 7,
    color: 0xa88a71,
    description: '선수 식당'
  },

  {
    id: 'equipment-shop',
    name: 'BWP PRO SHOP',
    type: 'shop',
    x: 263,
    z: 30,
    width: 25,
    depth: 16,
    height: 8,
    color: 0x345a7c,
    description: '장비 및 경기복 상점'
  },

  {
    id: 'team-office',
    name: 'NATIONAL TEAM OFFICE',
    type: 'office',
    x: 224,
    z: 63,
    width: 28,
    depth: 15,
    height: 10,
    color: 0x6c849c,
    description: '대표팀 감독 및 선수단 업무'
  },

  {
    id: 'museum',
    name: 'BWP HALL OF FAME',
    type: 'museum',
    x: 180,
    z: 63,
    width: 26,
    depth: 15,
    height: 9,
    color: 0x8e9bab,
    description: '메달, 트로피 및 선수 역사'
  },

  {
    id: 'media-center',
    name: 'BWP MEDIA CENTER',
    type: 'media',
    x: 263,
    z: 63,
    width: 25,
    depth: 15,
    height: 9,
    color: 0x53718c,
    description: '기자회견 및 방송센터'
  }
]);


/* =========================================================
   05. GENERAL UTILITIES
========================================================= */

const clamp = (value, min, max) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? Math.max(min, Math.min(max, number))
    : min;
};

const lerp = (a, b, t) => a + (b - a) * t;

const wrap = (value, length) =>
  ((value % length) + length) % length;

const smoothstep = (a, b, value) => {
  const t = clamp((value - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const damp = (a, b, strength, dt) =>
  lerp(a, b, 1 - Math.exp(-strength * dt));


function seededRandom(seed = 2027) {
  let state = seed >>> 0;

  return () => {
    state = (
      Math.imul(1664525, state) + 1013904223
    ) >>> 0;

    return state / 4294967296;
  };
}


function distance2D(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}


function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '--:--.-';

  const total = Math.floor(Math.max(0, seconds) * 10);

  return (
    String(Math.floor(total / 600)).padStart(2, '0') +
    ':' +
    String(Math.floor(total / 10) % 60).padStart(2, '0') +
    '.' +
    String(total % 10)
  );
}


/* =========================================================
   06. PROCEDURAL TERRAIN HEIGHT
========================================================= */

export function getTerrainHeight(x, z) {
  const largeHill =
    Math.sin(x * 0.012) * 12 +
    Math.cos(z * 0.015) * 9;

  const mediumHill =
    Math.sin((x + z) * 0.023) * 4 +
    Math.cos((x - z) * 0.017) * 5;

  const smallHill =
    Math.sin(x * 0.041) *
    Math.cos(z * 0.039) * 1.4;

  let height = largeHill + mediumHill + smallHill;

  /* Flatten the stadium area. */

  const stadiumDistance = Math.hypot(
    x,
    z + 105
  );

  height *= smoothstep(
    43,
    85,
    stadiumDistance
  );

  /* Flatten the athlete village. */

  const villageDistance = Math.hypot(
    x - 224,
    z - 15
  );

  height *= smoothstep(
    90,
    130,
    villageDistance
  );

  return height;
}


/* =========================================================
   07. TERRAIN MESH GENERATOR
========================================================= */

function createTerrain(segments) {
  const geometry = new THREE.PlaneGeometry(
    WORLD_CONFIG.size,
    WORLD_CONFIG.size,
    segments,
    segments
  );

  geometry.rotateX(-Math.PI / 2);

  const position = geometry.attributes.position;

  const colors = new Float32Array(
    position.count * 3
  );

  const lowColor = new THREE.Color(0xe0eaf3);
  const highColor = new THREE.Color(0xffffff);
  const color = new THREE.Color();

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);

    const height = getTerrainHeight(x, z);

    position.setY(i, height);

    const blend = clamp(
      0.55 + height / 75,
      0,
      1
    );

    color.copy(lowColor).lerp(highColor, blend);

    const variation =
      Math.sin(x * 0.13) *
      Math.cos(z * 0.12) * 0.015;

    colors[i * 3] = clamp(color.r + variation, 0, 1);
    colors[i * 3 + 1] = clamp(color.g + variation, 0, 1);
    colors[i * 3 + 2] = clamp(color.b + variation, 0, 1);
  }

  geometry.setAttribute(
    'color',
    new THREE.BufferAttribute(colors, 3)
  );

  position.needsUpdate = true;
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    metalness: 0
  });

  const terrain = new THREE.Mesh(
    geometry,
    material
  );

  terrain.name = 'BWP Snow Terrain';
  terrain.receiveShadow = true;

  return terrain;
}


/* =========================================================
   08. ELEVATED CROSS-COUNTRY COURSE
========================================================= */

export function createSkiCourse() {
  const coordinates = [
    [-12, -100],
    [52, -108],
    [102, -72],
    [127, -20],
    [108, 45],
    [62, 103],
    [-6, 123],
    [-77, 91],
    [-130, 30],
    [-145, -35],
    [-105, -87],
    [-63, -106]
  ];

  const flatPoints = coordinates.map(([x, z]) =>
    new THREE.Vector3(x, 0, z)
  );

  const flatCurve = new THREE.CatmullRomCurve3(
    flatPoints,
    true,
    'centripetal'
  );

  flatCurve.arcLengthDivisions = 1200;
  flatCurve.updateArcLengths();

  const elevatedPoints = [];

  for (let i = 0; i < 160; i++) {
    const point = flatCurve.getPointAt(i / 160);

    point.y =
      getTerrainHeight(point.x, point.z) + 0.15;

    elevatedPoints.push(point);
  }

  const curve = new THREE.CatmullRomCurve3(
    elevatedPoints,
    true,
    'centripetal'
  );

  curve.arcLengthDivisions = 2400;
  curve.updateArcLengths();

  const length = curve.getLength();
  const samples = curve.getSpacedPoints(320);

  let minHeight = Infinity;
  let maxHeight = -Infinity;
  let elevationGain = 0;
  let elevationLoss = 0;

  for (let i = 0; i < samples.length; i++) {
    const height = samples[i].y;

    minHeight = Math.min(minHeight, height);
    maxHeight = Math.max(maxHeight, height);

    if (i > 0) {
      const change = height - samples[i - 1].y;

      elevationGain += Math.max(0, change);
      elevationLoss += Math.max(0, -change);
    }
  }

  return {
    id: 'bwp-snow-arena-course',
    name: 'BWP SNOW ARENA COURSE',
    curve,
    length,
    width: WORLD_CONFIG.trackWidth,
    samples,
    minHeight,
    maxHeight,
    elevationGain,
    elevationLoss
  };
}


/* =========================================================
   09. TRACK SURFACE MESH
========================================================= */

function createTrackMesh(course) {
  const segments = WORLD_CONFIG.trackSegments;
  const positions = [];
  const indices = [];
  const colors = [];

  const halfWidth = course.width / 2;

  const centerColor = new THREE.Color(0xf6fbff);
  const edgeColor = new THREE.Color(0xcbdde9);

  const columns = 5;

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;

    const point = course.curve.getPointAt(u);
    const tangent = course.curve.getTangentAt(u);

    const side = new THREE.Vector3(
      tangent.z,
      0,
      -tangent.x
    ).normalize();

    for (let column = 0; column < columns; column++) {
      const ratio = column / (columns - 1);
      const offset = (ratio * 2 - 1) * halfWidth;

      const x = point.x + side.x * offset;
      const z = point.z + side.z * offset;
      const y = getTerrainHeight(x, z) + 0.18;

      positions.push(x, y, z);

      const color = centerColor.clone().lerp(
        edgeColor,
        Math.abs(ratio * 2 - 1)
      );

      colors.push(color.r, color.g, color.b);
    }

    if (i < segments) {
      for (let j = 0; j < columns - 1; j++) {
        const a = i * columns + j;
        const b = a + columns;

        indices.push(
          a, b, a + 1,
          a + 1, b, b + 1
        );
      }
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(colors, 3)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.84,
    side: THREE.DoubleSide
  });

  const track = new THREE.Mesh(geometry, material);

  track.name = 'BWP Prepared Ski Track';
  track.receiveShadow = true;

  return track;
}


/* =========================================================
   10. COURSE SAMPLING SYSTEM

   Compatible with race and athlete movement modules.
========================================================= */

export function sampleCourse(course, distance, lane = 0) {
  const safeDistance = Number(distance) || 0;

  const u = wrap(
    safeDistance,
    course.length
  ) / course.length;

  const point = course.curve.getPointAt(u);
  const tangent = course.curve.getTangentAt(u);

  const side = new THREE.Vector3(
    tangent.z,
    0,
    -tangent.x
  ).normalize();

  const safeLane = clamp(
    lane,
    -course.width / 2 + 0.25,
    course.width / 2 - 0.25
  );

  point.addScaledVector(side, safeLane);

  point.y = getTerrainHeight(
    point.x,
    point.z
  ) + 0.21;

  const horizontal = Math.hypot(
    tangent.x,
    tangent.z
  );

  const slopePercent =
    tangent.y / Math.max(horizontal, 0.001) * 100;

  return {
    position: point,
    tangent,
    side,
    heading: Math.atan2(tangent.x, tangent.z),
    slopePercent,
    progress: u,
    distance: safeDistance,
    lane: safeLane
  };
}


/* =========================================================
   11. DISTANT MOUNTAIN SYSTEM
========================================================= */

function createMountains(random) {
  const group = new THREE.Group();
  group.name = 'BWP Mountain Range';

  const mountainMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x839caf,
      flatShading: true,
      roughness: 1
    });

  const snowMaterial =
    new THREE.MeshStandardMaterial({
      color: 0xeaf3fc,
      flatShading: true,
      roughness: 0.95
    });

  for (let i = 0; i < 36; i++) {
    const angle =
      i / 36 * Math.PI * 2 + random() * 0.12;

    const radius = 350 + random() * 150;
    const height = 65 + random() * 155;
    const width = 45 + random() * 75;

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    const base = getTerrainHeight(x, z) - 5;

    const mountain = new THREE.Mesh(
      new THREE.ConeGeometry(width, height, 7),
      mountainMaterial
    );

    mountain.position.set(
      x,
      base + height / 2,
      z
    );

    mountain.rotation.y = random() * Math.PI;
    mountain.scale.z = 0.75 + random() * 0.45;

    group.add(mountain);

    const snowHeight = height * 0.43;

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(
        width * 0.44,
        snowHeight,
        7
      ),
      snowMaterial
    );

    cap.position.set(
      x,
      base + height - snowHeight / 2 + 0.2,
      z
    );

    cap.rotation.y = mountain.rotation.y;
    cap.scale.z = mountain.scale.z;

    group.add(cap);
  }

  return group;
}


/* =========================================================
   12. TREE PLACEMENT VALIDATION
========================================================= */

function canPlaceTree(x, z, course) {
  const stadiumDistance = Math.hypot(
    x,
    z + 105
  );

  if (stadiumDistance < 65) {
    return false;
  }

  const villageDistance = Math.hypot(
    x - 224,
    z - 15
  );

  if (villageDistance < 112) {
    return false;
  }

  /* Keep the connecting village path clear. */

  if (
    x > 125 &&
    x < 224 &&
    Math.abs(z) < 9
  ) {
    return false;
  }

  return !course.samples.some(point =>
    Math.hypot(point.x - x, point.z - z) < 9
  );
}


/* =========================================================
   13. INSTANCED SNOW FOREST
========================================================= */

function createForest(course, count, random) {
  const group = new THREE.Group();
  group.name = 'BWP Snow Forest';

  const trunk = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(
      0.19, 0.27, 2, 7
    ),
    new THREE.MeshStandardMaterial({
      color: 0x655348,
      roughness: 1
    }),
    count
  );

  const leaves = new THREE.InstancedMesh(
    new THREE.ConeGeometry(2.1, 6.5, 8),
    new THREE.MeshStandardMaterial({
      color: 0x234d42,
      roughness: 0.95,
      flatShading: true
    }),
    count
  );

  const snow = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.67, 5.2, 8),
    new THREE.MeshStandardMaterial({
      color: 0xe6f1fa,
      roughness: 0.9,
      flatShading: true
    }),
    count
  );

  const dummy = new THREE.Object3D();

  let placed = 0;

  for (
    let attempt = 0;
    attempt < count * 20 && placed < count;
    attempt++
  ) {
    const x = (random() - 0.5) * 710;
    const z = (random() - 0.5) * 710;

    if (!canPlaceTree(x, z, course)) {
      continue;
    }

    const baseY = getTerrainHeight(x, z);
    const scale = 0.65 + random() * 1.2;
    const rotation = random() * Math.PI * 2;

    dummy.scale.setScalar(scale);
    dummy.rotation.set(0, rotation, 0);

    dummy.position.set(
      x,
      baseY + scale,
      z
    );

    dummy.updateMatrix();
    trunk.setMatrixAt(placed, dummy.matrix);

    dummy.position.y = baseY + 4.1 * scale;
    dummy.updateMatrix();
    leaves.setMatrixAt(placed, dummy.matrix);

    dummy.position.y = baseY + 5 * scale;
    dummy.updateMatrix();
    snow.setMatrixAt(placed, dummy.matrix);

    placed++;
  }

  for (const mesh of [trunk, leaves, snow]) {
    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.receiveShadow = true;
  }

  leaves.castShadow = true;

  group.add(trunk, leaves, snow);

  return group;
}


/* =========================================================
   14. COURSE BARRIERS
========================================================= */

function createCourseBarriers(course) {
  const group = new THREE.Group();
  group.name = 'BWP Course Markers';

  const sections = Math.ceil(course.length / 5);
  const count = sections * 2;

  const markers = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.14, 0.75, 0.14),
    new THREE.MeshStandardMaterial({
      color: 0x207dc6,
      roughness: 0.7
    }),
    count
  );

  const dummy = new THREE.Object3D();

  for (let i = 0; i < sections; i++) {
    const distance = i / sections * course.length;

    const sample = sampleCourse(
      course,
      distance
    );

    for (let j = 0; j < 2; j++) {
      const sign = j === 0 ? -1 : 1;

      const point = sample.position.clone()
        .addScaledVector(
          sample.side,
          sign * (course.width / 2 + 0.35)
        );

      dummy.position.set(
        point.x,
        getTerrainHeight(point.x, point.z) + 0.4,
        point.z
      );

      dummy.rotation.set(0, sample.heading, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();

      markers.setMatrixAt(
        i * 2 + j,
        dummy.matrix
      );
    }
  }

  markers.instanceMatrix.needsUpdate = true;
  markers.computeBoundingSphere();

  group.add(markers);

  return group;
}


/* =========================================================
   15. SHARED BUILDING UTILITIES
========================================================= */

function createBox(
  width,
  height,
  depth,
  material,
  x,
  y,
  z,
  parent
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent?.add(mesh);

  return mesh;
}


function createSign(text, width = 10, height = 1.5) {
  const canvas = document.createElement('canvas');

  canvas.width = 1024;
  canvas.height = 160;

  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('간판 Canvas를 생성할 수 없습니다.');
  }

  ctx.fillStyle = '#10243c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#258ad2';
  ctx.fillRect(0, 145, 1024, 15);

  ctx.fillStyle = '#eff8ff';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillText(
    String(text).slice(0, 60),
    512,
    75,
    960
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.DoubleSide
    })
  );

  return sign;
}


/* =========================================================
   16. START / FINISH GATE
========================================================= */

function createStartGate(course) {
  const group = new THREE.Group();

  const sample = sampleCourse(course, 0);

  group.position.copy(sample.position);
  group.rotation.y = sample.heading;

  const blue = new THREE.MeshStandardMaterial({
    color: 0x1766ab,
    roughness: 0.65
  });

  const white = new THREE.MeshStandardMaterial({
    color: 0xf6fbff
  });

  const width = course.width + 1.5;

  for (const sign of [-1, 1]) {
    createBox(
      0.6, 4.5, 0.65,
      blue,
      sign * width / 2,
      2.25,
      0,
      group
    );
  }

  createBox(
    width + 0.6, 0.9, 0.8,
    blue,
    0, 4.5, 0,
    group
  );

  const front = createSign(
    'BIATHLON WORLD PRO',
    width,
    0.75
  );

  front.position.set(0, 4.5, 0.42);
  group.add(front);

  const back = createSign(
    'START / FINISH',
    width,
    0.75
  );

  back.position.set(0, 4.5, -0.42);
  back.rotation.y = Math.PI;
  group.add(back);

  createBox(
    course.width,
    0.035,
    0.65,
    white,
    0, 0.035, 0,
    group
  );

  return group;
}


/* =========================================================
   17. GRANDSTAND GENERATION
========================================================= */

function createGrandstand(
  x,
  z,
  rotation,
  spectatorCount,
  random
) {
  const group = new THREE.Group();

  group.name = 'BWP Grandstand';

  group.position.set(
    x,
    getTerrainHeight(x, z),
    z
  );

  group.rotation.y = rotation;

  const concrete =
    new THREE.MeshStandardMaterial({
      color: 0x9dabb8,
      roughness: 0.95
    });

  const roofMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x2d4e70,
      metalness: 0.2,
      roughness: 0.7
    });

  const seatMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x267cbd
    });

  const tiers = 6;
  const width = 38;

  const rows = [];

  for (let row = 0; row < tiers; row++) {
    const height = 0.5 + row * 0.55;
    const rowZ = -row * 1.7;

    createBox(
      width,
      height,
      1.7,
      concrete,
      0,
      height / 2,
      rowZ,
      group
    );

    createBox(
      width - 1,
      0.18,
      0.5,
      seatMaterial,
      0,
      height + 0.09,
      rowZ,
      group
    );

    rows.push({ height, z: rowZ });
  }

  /* Roof supports */

  for (const xPos of [-18, 18]) {
    createBox(
      0.4, 7, 0.4,
      roofMaterial,
      xPos, 3.5, -8.5,
      group
    );
  }

  const roof = createBox(
    40, 0.3, 12.5,
    roofMaterial,
    0, 7, -4.5,
    group
  );

  roof.rotation.x = -0.06;

  /* Low-poly instanced spectators */

  const bodies = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.37, 0.55, 0.26),
    new THREE.MeshStandardMaterial({
      color: 0xffffff
    }),
    spectatorCount
  );

  const heads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.12, 8, 6),
    new THREE.MeshStandardMaterial({
      color: 0xd8ae8c
    }),
    spectatorCount
  );

  const palette = [
    0xd22e40,
    0x2d6ec5,
    0xe2ca39,
    0xe5e9ef,
    0x26354c,
    0x37785a
  ];

  const dummy = new THREE.Object3D();

  const seatsPerRow = 65;
  const seats = [];

  for (let row = 0; row < tiers; row++) {
    for (let seat = 0; seat < seatsPerRow; seat++) {
      seats.push({ row, seat });
    }
  }

  /* Shuffle seats for natural occupancy. */

  for (let i = seats.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));

    [seats[i], seats[j]] =
      [seats[j], seats[i]];
  }

  const placed = Math.min(
    spectatorCount,
    seats.length
  );

  const crowdPositions = [];

  for (let i = 0; i < placed; i++) {
    const seat = seats[i];

    const row = rows[seat.row];

    const xPos =
      (seat.seat / (seatsPerRow - 1) - 0.5) *
      (width - 2);

    const yPos = row.height + 0.48;

    dummy.position.set(
      xPos, yPos, row.z
    );

    dummy.rotation.set(
      0,
      (random() - 0.5) * 0.2,
      0
    );

    dummy.updateMatrix();

    bodies.setMatrixAt(i, dummy.matrix);

    bodies.setColorAt(
      i,
      new THREE.Color(
        palette[Math.floor(random() * palette.length)]
      )
    );

    dummy.position.y = yPos + 0.4;
    dummy.updateMatrix();

    heads.setMatrixAt(i, dummy.matrix);

    crowdPositions.push({
      x: xPos,
      y: yPos,
      z: row.z
    });
  }

  bodies.count = placed;
  heads.count = placed;

  bodies.instanceMatrix.needsUpdate = true;
  heads.instanceMatrix.needsUpdate = true;

  if (bodies.instanceColor) {
    bodies.instanceColor.needsUpdate = true;
  }

  bodies.computeBoundingSphere();
  heads.computeBoundingSphere();

  group.add(bodies, heads);

  group.userData.crowd = {
    bodies,
    heads,
    positions: crowdPositions
  };

  return group;
}


/* =========================================================
   18. STADIUM LIVE SCOREBOARD
========================================================= */

class StadiumScoreboard {
  constructor() {
    this.group = new THREE.Group();

    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 512;

    this.ctx = this.canvas.getContext('2d');

    if (!this.ctx) {
      throw new Error('전광판 생성 실패');
    }

    this.texture = new THREE.CanvasTexture(
      this.canvas
    );

    this.texture.colorSpace = THREE.SRGBColorSpace;

    const frameMaterial =
      new THREE.MeshStandardMaterial({
        color: 0x183450,
        roughness: 0.7
      });

    createBox(
      13, 6.8, 0.7,
      frameMaterial,
      0, 6.2, 0,
      this.group
    );

    for (const side of [-1, 1]) {
      createBox(
        0.5, 6, 0.5,
        frameMaterial,
        side * 5,
        3,
        0,
        this.group
      );
    }

    this.screen = new THREE.Mesh(
      new THREE.PlaneGeometry(12.4, 6.2),
      new THREE.MeshBasicMaterial({
        map: this.texture
      })
    );

    this.screen.position.set(0, 6.2, 0.37);
    this.group.add(this.screen);

    this.lastDataKey = '';

    this.update({
      title: 'BWP SNOW ARENA',
      phase: 'READY',
      elapsed: 0,
      rows: []
    });
  }


  update(data = {}) {
    const rows = Array.isArray(data.rows)
      ? data.rows.slice(0, 5)
      : [];

    const normalized = {
      title: String(data.title || 'BWP SNOW ARENA'),
      phase: String(data.phase || 'LIVE'),
      time: formatTime(data.elapsed || 0),
      rows: rows.map(row => ({
        name: String(row.name || 'ATHLETE').slice(0, 28),
        rank: String(row.rank ?? '-'),
        time: Number.isFinite(row.finishTime)
          ? formatTime(row.finishTime)
          : String(row.gap ?? '--'),
        player: Boolean(row.player)
      }))
    };

    const key = JSON.stringify(normalized);

    if (key === this.lastDataKey) return;

    this.lastDataKey = key;

    const ctx = this.ctx;

    ctx.fillStyle = '#09182a';
    ctx.fillRect(0, 0, 1024, 512);

    ctx.fillStyle = '#174b78';
    ctx.fillRect(0, 0, 1024, 84);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px sans-serif';

    ctx.fillText(
      normalized.title,
      30, 55, 960
    );

    ctx.fillStyle = '#7ed4ff';
    ctx.font = 'bold 29px sans-serif';
    ctx.fillText(normalized.phase, 30, 125, 430);

    ctx.textAlign = 'right';
    ctx.fillText(normalized.time, 994, 125);
    ctx.textAlign = 'left';

    ctx.font = 'bold 25px sans-serif';
    ctx.fillStyle = '#b4d1e7';

    ctx.fillText('RANK', 30, 165);
    ctx.fillText('ATHLETE', 150, 165);
    ctx.fillText('TIME / GAP', 760, 165);

    normalized.rows.forEach((row, i) => {
      const y = 183 + i * 59;

      ctx.fillStyle = row.player
        ? '#17679c'
        : i % 2 === 0
          ? '#172c43'
          : '#112338';

      ctx.fillRect(14, y, 996, 53);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px sans-serif';

      ctx.fillText(row.rank, 38, y + 35);
      ctx.fillText(row.name, 150, y + 35, 560);

      ctx.textAlign = 'right';

      ctx.fillText(
        row.time,
        980, y + 35, 260
      );

      ctx.textAlign = 'left';
    });

    if (normalized.rows.length === 0) {
      ctx.fillStyle = '#b6d7ef';
      ctx.font = 'bold 38px sans-serif';
      ctx.textAlign = 'center';

      ctx.fillText(
        'WELCOME TO BWP',
        512,
        310
      );

      ctx.textAlign = 'left';
    }

    this.texture.needsUpdate = true;
  }
}


/* =========================================================
   19. STADIUM FLOODLIGHTS
========================================================= */

function createFloodlight(x, z) {
  const group = new THREE.Group();

  group.position.set(
    x,
    getTerrainHeight(x, z),
    z
  );

  const metal = new THREE.MeshStandardMaterial({
    color: 0x64798d,
    metalness: 0.5,
    roughness: 0.5
  });

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.2, 0.35, 18, 8
    ),
    metal
  );

  pole.position.y = 9;
  group.add(pole);

  const lampMaterial =
    new THREE.MeshStandardMaterial({
      color: 0xf4f8ff,
      emissive: 0xe0efff,
      emissiveIntensity: 0
    });

  createBox(
    4.5, 1.4, 0.65,
    lampMaterial,
    0, 18, 0,
    group
  );

  const light = new THREE.SpotLight(
    0xe6f2ff,
    0,
    150,
    Math.PI / 4,
    0.5,
    2
  );

  light.position.set(0, 18, 0);

  light.target.position.set(
    -x * 0.65,
    0,
    -105 - z
  );

  group.add(light);
  group.add(light.target);

  return {
    group,
    light,
    lampMaterial
  };
}


/* =========================================================
   20. ATHLETE VILLAGE BUILDINGS
========================================================= */

function createBuilding(location) {
  const group = new THREE.Group();

  group.name = location.name;

  const width = location.width || 24;
  const depth = location.depth || 16;
  const height = location.height || 8;

  const baseY = getTerrainHeight(
    location.x,
    location.z
  );

  group.position.set(
    location.x,
    baseY,
    location.z
  );

  group.userData.locationId = location.id;

  const wallMaterial =
    new THREE.MeshStandardMaterial({
      color: location.color || 0xc8d5df,
      roughness: 0.85
    });

  const roofMaterial =
    new THREE.MeshStandardMaterial({
      color: 0xeef5fc,
      roughness: 0.95
    });

  const glassMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x427b9f,
      metalness: 0.25,
      roughness: 0.22,
      emissive: 0xe5b577,
      emissiveIntensity: 0
    });

  const doorMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x203b56,
      roughness: 0.6
    });

  /* Main building */

  createBox(
    width, height, depth,
    wallMaterial,
    0, height / 2, 0,
    group
  );

  /* Snow-covered roof */

  createBox(
    width + 1.2,
    0.65,
    depth + 1.2,
    roofMaterial,
    0, height + 0.3, 0,
    group
  );

  /* Entrance */

  createBox(
    3.2, 3.5, 0.15,
    doorMaterial,
    0, 1.75, depth / 2 + 0.1,
    group
  );

  createBox(
    5, 0.35, 3.2,
    roofMaterial,
    0, 3.8, depth / 2 + 1.4,
    group
  );

  /* Front windows */

  const floors = Math.max(
    1,
    Math.floor(height / 3.3)
  );

  const columns = Math.max(
    3,
    Math.floor(width / 3.6)
  );

  const windowPositions = [];

  for (let floor = 0; floor < floors; floor++) {
    for (let column = 0; column < columns; column++) {
      const x =
        (column + 0.5) / columns * width -
        width / 2;

      const y = 1.7 + floor * 3.3;

      if (floor === 0 && Math.abs(x) < 2.2) {
        continue;
      }

      windowPositions.push(
        new THREE.Vector3(x, y, depth / 2 + 0.07)
      );

      windowPositions.push(
        new THREE.Vector3(x, y, -depth / 2 - 0.07)
      );
    }
  }

  const windows = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.75, 1.75, 0.1),
    glassMaterial,
    windowPositions.length
  );

  const dummy = new THREE.Object3D();

  windowPositions.forEach((position, i) => {
    dummy.position.copy(position);
    dummy.updateMatrix();

    windows.setMatrixAt(i, dummy.matrix);
  });

  windows.instanceMatrix.needsUpdate = true;
  windows.computeBoundingSphere();

  group.add(windows);

  /* Building name */

  const sign = createSign(
    location.name,
    width * 0.82,
    1.2
  );

  sign.position.set(
    0,
    height - 0.8,
    depth / 2 + 0.16
  );

  group.add(sign);

  const entrance = new THREE.Vector3(
    location.x,
    baseY + 0.15,
    location.z + depth / 2 + 3
  );

  return {
    group,
    entrance,
    glassMaterial,
    location: { ...location },

    bounds: {
      minX: location.x - width / 2,
      maxX: location.x + width / 2,
      minZ: location.z - depth / 2,
      maxZ: location.z + depth / 2
    }
  };
}


/* =========================================================
   21. VILLAGE PATHS & ROADS
========================================================= */

function createVillagePaths() {
  const group = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: 0x9daebb,
    roughness: 0.96,
    side: THREE.DoubleSide
  });

  function path(x1, z1, x2, z2, width) {
    const length = Math.hypot(
      x2 - x1,
      z2 - z1
    );

    const segments = Math.max(
      2,
      Math.ceil(length / 2)
    );

    const positions = [];
    const indices = [];

    const dx = (x2 - x1) / length;
    const dz = (z2 - z1) / length;

    for (let i = 0; i <= segments; i++) {
      const ratio = i / segments;

      const x = lerp(x1, x2, ratio);
      const z = lerp(z1, z2, ratio);

      for (const side of [-1, 1]) {
        const px = x + dz * width / 2 * side;
        const pz = z - dx * width / 2 * side;

        positions.push(
          px,
          getTerrainHeight(px, pz) + 0.11,
          pz
        );
      }

      if (i < segments) {
        const a = i * 2;

        indices.push(
          a, a + 2, a + 1,
          a + 1, a + 2, a + 3
        );
      }
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        positions, 3
      )
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(
      geometry,
      material
    );

    mesh.receiveShadow = true;
    group.add(mesh);
  }

  path(145, 0, 292, 0, 9);
  path(158, 49, 290, 49, 7);
  path(158, 85, 290, 85, 6);

  path(158, -5, 158, 87, 6);
  path(291, -5, 291, 87, 6);

  for (const location of WORLD_LOCATIONS) {
    if (location.type === 'stadium') continue;

    const frontZ =
      location.z + location.depth / 2;

    const targetZ =
      location.z < 0 ? 0 :
      location.z < 50 ? 49 : 85;

    path(
      location.x,
      frontZ,
      location.x,
      targetZ,
      3
    );
  }

  return group;
}


/* =========================================================
   22. STREET LIGHT GENERATION
========================================================= */

function createStreetLight(x, z) {
  const group = new THREE.Group();

  group.position.set(
    x,
    getTerrainHeight(x, z),
    z
  );

  const material = new THREE.MeshStandardMaterial({
    color: 0x384e62,
    metalness: 0.4,
    roughness: 0.6
  });

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.08, 0.12, 4, 7
    ),
    material
  );

  pole.position.y = 2;
  group.add(pole);

  const lampMaterial =
    new THREE.MeshStandardMaterial({
      color: 0xf8e5c0,
      emissive: 0xffd694,
      emissiveIntensity: 0
    });

  createBox(
    0.6, 0.25, 0.6,
    lampMaterial,
    0, 4.1, 0,
    group
  );

  return {
    group,
    lampMaterial
  };
}


/* =========================================================
   23. DYNAMIC SNOW PARTICLE SYSTEM
========================================================= */

class SnowParticleSystem {
  constructor(count, random) {
    this.count = count;
    this.random = random;

    this.positions = new Float32Array(
      count * 3
    );

    this.velocities = new Float32Array(count);

    this.center = new THREE.Vector3();

    this.geometry = new THREE.BufferGeometry();

    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        this.positions,
        3
      ).setUsage(THREE.DynamicDrawUsage)
    );

    this.material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.16,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      sizeAttenuation: true
    });

    this.points = new THREE.Points(
      this.geometry,
      this.material
    );

    this.points.frustumCulled = false;
    this.points.visible = false;

    for (let i = 0; i < count; i++) {
      this.resetParticle(i, true);
    }
  }


  resetParticle(index, initial = false) {
    const i = index * 3;

    this.positions[i] =
      this.center.x + (this.random() - 0.5) * 100;

    this.positions[i + 1] =
      this.center.y +
      (initial ? this.random() * 45 : 38);

    this.positions[i + 2] =
      this.center.z + (this.random() - 0.5) * 100;

    this.velocities[index] =
      0.8 + this.random() * 1.6;
  }


  update(dt, intensity, wind, position) {
    this.points.visible = intensity > 0.02;

    if (!this.points.visible) return;

    if (position?.isVector3) {
      this.center.copy(position);
    } else if (
      position &&
      Number.isFinite(position.x) &&
      Number.isFinite(position.z)
    ) {
      this.center.set(
        position.x,
        position.y || 0,
        position.z
      );
    }

    const active = Math.floor(
      this.count * clamp(intensity, 0, 1)
    );

    this.geometry.setDrawRange(0, active);

    this.material.opacity = clamp(
      intensity * 0.9,
      0,
      0.9
    );

    for (let i = 0; i < active; i++) {
      const index = i * 3;

      this.positions[index] += wind * dt * 4;

      this.positions[index + 1] -=
        this.velocities[i] * dt;

      this.positions[index + 2] +=
        Math.sin(i * 0.32) * wind * dt;

      const x = this.positions[index];
      const y = this.positions[index + 1];
      const z = this.positions[index + 2];

      if (
        y < getTerrainHeight(x, z) ||
        Math.abs(x - this.center.x) > 55 ||
        Math.abs(z - this.center.z) > 55 ||
        y > this.center.y + 50
      ) {
        this.resetParticle(i);
      }
    }

    this.geometry.attributes.position.needsUpdate =
      true;
  }
}


/* =========================================================
   24. RESOURCE DISPOSAL
========================================================= */

function disposeObject(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  root.traverse(object => {
    if (object.geometry) {
      geometries.add(object.geometry);
    }

    if (object.material) {
      const list = Array.isArray(object.material)
        ? object.material
        : [object.material];

      list.forEach(material => {
        materials.add(material);

        for (const value of Object.values(material)) {
          if (value?.isTexture) {
            textures.add(value);
          }
        }
      });
    }

    if (object.isInstancedMesh) {
      object.dispose?.();
    }

    if (object.shadow) {
      object.shadow.dispose?.();
    }
  });

  textures.forEach(texture => texture.dispose());
  materials.forEach(material => material.dispose());
  geometries.forEach(geometry => geometry.dispose());

  root.removeFromParent();
  root.clear();
}


/* =========================================================
   25. MAIN WORLD ENGINE
========================================================= */

export class BWPWorld {

  constructor(options = {}) {
    this.api = options.api || null;

    this.scene =
      options.scene || new THREE.Scene();

    this.settings = {
      ...(this.api?.getSettings?.() || {}),
      ...(options.settings || {})
    };

    this.device =
      options.device ||
      this.api?.getDevice?.() ||
      { type: 'desktop' };

    this.seed = options.seed ?? WORLD_CONFIG.seed;

    this.random = seededRandom(this.seed);

    this.root = new THREE.Group();
    this.root.name = 'BWP OPEN WORLD';

    this.course = null;
    this.terrain = null;
    this.forest = null;
    this.scoreboard = null;
    this.snow = null;

    this.sun = null;
    this.ambient = null;

    this.buildings = new Map();
    this.locations = new Map();

    this.grandstands = [];
    this.floodlights = [];
    this.streetlights = [];

    this.hour = wrap(
      Number.isFinite(options.hour)
        ? options.hour
        : WORLD_CONFIG.defaultHour,
      24
    );

    this.day = 1;

    this.timeScale = clamp(
      options.timeScale ?? WORLD_CONFIG.timeScale,
      0,
      120
    );

    this.weather = Object.hasOwn(
      WEATHER_PRESETS,
      options.weather
    )
      ? options.weather
      : WORLD_CONFIG.defaultWeather;

    this.weatherTransition = 1;

    this.weatherState = {
      ...WEATHER_PRESETS[this.weather]
    };

    this.elapsed = 0;
    this.boardTimer = 0;
    this.crowdTimer = 0;

    this.dynamicTime =
      options.dynamicTime !== false;

    this.dynamicWeather =
      options.dynamicWeather !== false;

    this.weatherTimer = 0;
    this.nextWeatherChange = 120;

    this.crowdIntensity = 0.45;

    this.initialized = false;
    this.disposed = false;

    this.previousBackground =
      this.scene.background;

    this.previousFog = this.scene.fog;

    this.skyColor = new THREE.Color(
      this.weatherState.sky
    );

    this.fogColor = new THREE.Color(
      this.weatherState.fog
    );

    this.nightColor =
      new THREE.Color(0x0b1732);

    this.sunsetColor =
      new THREE.Color(0xe5ad87);

    this.tempColor = new THREE.Color();
    this.dummy = new THREE.Object3D();
  }


  /* =======================================================
     26. GRAPHICS PROFILE
  ======================================================= */

  getQuality() {
    let graphics = this.settings.graphics || 'AUTO';

    if (graphics === 'AUTO') {
      graphics = this.device.type === 'desktop'
        ? 'HIGH'
        : 'MEDIUM';
    }

    if (graphics === 'CUSTOM') {
      return {
        ...QUALITY.MEDIUM,
        shadows: this.settings.shadows !== false
      };
    }

    return QUALITY[graphics] || QUALITY.MEDIUM;
  }


  /* =======================================================
     27. WORLD INITIALIZATION
  ======================================================= */

  initialize() {
    if (this.disposed) {
      throw new Error('종료된 월드입니다.');
    }

    if (this.initialized) return this;

    this.quality = this.getQuality();

    this.scene.add(this.root);

    this.scene.background = this.skyColor;

    this.scene.fog = new THREE.Fog(
      this.fogColor,
      this.weatherState.fogNear,
      this.weatherState.fogFar
    );

    this.createLighting();
    this.createTerrain();
    this.createCourse();
    this.createEnvironment();
    this.createStadium();
    this.createVillage();
    this.createWeatherSystem();

    this.updateLighting(0, true);

    this.initialized = true;

    console.info(
      '[BWP WORLD] World initialized.',
      this.getCourseInfo()
    );

    return this;
  }


  /* =======================================================
     28. LIGHTING ENGINE
  ======================================================= */

  createLighting() {
    this.ambient = new THREE.HemisphereLight(
      0xe0efff,
      0xa6b5c5,
      1.8
    );

    this.root.add(this.ambient);

    this.sun = new THREE.DirectionalLight(
      0xfff1d8,
      2.8
    );

    this.sun.position.set(-90, 140, 65);

    this.sun.castShadow =
      this.quality.shadows &&
      this.settings.shadows !== false;

    const shadowSize =
      this.settings.graphics === 'ULTRA'
        ? 2048
        : 1024;

    this.sun.shadow.mapSize.set(
      shadowSize,
      shadowSize
    );

    this.sun.shadow.camera.left = -85;
    this.sun.shadow.camera.right = 85;
    this.sun.shadow.camera.top = 85;
    this.sun.shadow.camera.bottom = -85;
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 400;

    this.sun.shadow.bias = -0.0002;
    this.sun.shadow.normalBias = 0.025;

    this.root.add(this.sun);
    this.root.add(this.sun.target);
  }


  /* =======================================================
     29. TERRAIN & COURSE CREATION
  ======================================================= */

  createTerrain() {
    this.terrain = createTerrain(
      this.quality.terrainSegments
    );

    this.root.add(this.terrain);
  }


  createCourse() {
    this.course = createSkiCourse();

    this.root.add(
      createTrackMesh(this.course)
    );

    this.root.add(
      createCourseBarriers(this.course)
    );
  }


  /* =======================================================
     30. ENVIRONMENT CREATION
  ======================================================= */

  createEnvironment() {
    this.root.add(
      createMountains(this.random)
    );

    this.forest = createForest(
      this.course,
      this.quality.trees,
      this.random
    );

    this.root.add(this.forest);
  }


  /* =======================================================
     31. STADIUM CREATION
  ======================================================= */

  createStadium() {
    this.root.add(
      createStartGate(this.course)
    );

    const spectatorCount = Math.floor(
      this.quality.spectators / 2
    );

    const northStand = createGrandstand(
      5,
      -127,
      0,
      spectatorCount,
      this.random
    );

    const southStand = createGrandstand(
      5,
      -79,
      Math.PI,
      spectatorCount,
      this.random
    );

    this.grandstands.push(
      northStand,
      southStand
    );

    this.root.add(northStand, southStand);

    this.scoreboard = new StadiumScoreboard();

    this.scoreboard.group.position.set(
      -38,
      getTerrainHeight(-38, -128),
      -128
    );

    this.root.add(this.scoreboard.group);

    const lightPositions = [
      [-29, -128],
      [29, -130],
      [-29, -78],
      [29, -78]
    ];

    for (const [x, z] of lightPositions) {
      const light = createFloodlight(x, z);

      this.floodlights.push(light);
      this.root.add(light.group);
    }

    this.locations.set('stadium', {
      ...WORLD_LOCATIONS[0],

      position: sampleCourse(
        this.course,
        0
      ).position
    });
  }


  /* =======================================================
     32. ATHLETE VILLAGE CREATION
  ======================================================= */

  createVillage() {
    this.root.add(
      createVillagePaths()
    );

    for (const location of WORLD_LOCATIONS) {
      if (location.type === 'stadium') {
        continue;
      }

      const building = createBuilding(location);

      this.buildings.set(
        location.id,
        building
      );

      this.locations.set(location.id, {
        ...location,
        position: building.entrance.clone()
      });

      this.root.add(building.group);
    }

    for (let i = 0; i < 8; i++) {
      const streetlight = createStreetLight(
        160 + i * 18,
        6
      );

      this.streetlights.push(streetlight);

      this.root.add(streetlight.group);
    }
  }


  /* =======================================================
     33. WEATHER SYSTEM CREATION
  ======================================================= */

  createWeatherSystem() {
    this.snow = new SnowParticleSystem(
      this.quality.snowParticles,
      this.random
    );

    this.root.add(this.snow.points);
  }


  /* =======================================================
     34. WEATHER CONTROL
  ======================================================= */

  setWeather(weather, immediate = false) {
    if (!Object.hasOwn(WEATHER_PRESETS, weather)) {
      return false;
    }

    this.weather = weather;
    this.weatherTransition = immediate ? 1 : 0;

    if (immediate) {
      this.weatherState = {
        ...WEATHER_PRESETS[weather]
      };

      this.skyColor.set(this.weatherState.sky);
      this.fogColor.set(this.weatherState.fog);

      if (this.scene.fog) {
        this.scene.fog.near = this.weatherState.fogNear;
        this.scene.fog.far = this.weatherState.fogFar;
      }

      this.updateLighting(0, true);
    }

    this.emit('weatherchange', {
      weather,
      label: WEATHER_PRESETS[weather].label
    });

    return true;
  }


  updateWeather(dt) {
    const target = WEATHER_PRESETS[this.weather];

    const numericFields = [
      'temperature',
      'fogNear',
      'fogFar',
      'sunlight',
      'ambient',
      'snow',
      'wind'
    ];

    for (const key of numericFields) {
      this.weatherState[key] = damp(
        this.weatherState[key],
        target[key],
        0.45,
        dt
      );
    }

    this.weatherTransition = Math.min(
      1,
      this.weatherTransition + dt / 8
    );

    this.tempColor.set(target.sky);

    this.skyColor.lerp(
      this.tempColor,
      1 - Math.exp(-0.45 * dt)
    );

    this.tempColor.set(target.fog);

    this.fogColor.lerp(
      this.tempColor,
      1 - Math.exp(-0.45 * dt)
    );

    if (this.scene.fog) {
      this.scene.fog.near =
        this.weatherState.fogNear;

      this.scene.fog.far =
        this.weatherState.fogFar;
    }

    if (!this.dynamicWeather) return;

    this.weatherTimer += dt;

    if (this.weatherTimer >= this.nextWeatherChange) {
      this.weatherTimer = 0;

      this.nextWeatherChange =
        100 + this.random() * 180;

      const choices = [
        'clear',
        'clear',
        'cloudy',
        'cloudy',
        'snowfall',
        'heavySnow',
        'fog'
      ];

      const next = choices[
        Math.floor(this.random() * choices.length)
      ];

      this.setWeather(next);
    }
  }


  /* =======================================================
     35. DAY & NIGHT TIME SYSTEM
  ======================================================= */

  setTime(hour) {
    if (!Number.isFinite(hour)) return false;

    this.hour = wrap(hour, 24);

    this.updateLighting(0, true);

    return true;
  }


  setTimeScale(scale) {
    this.timeScale = clamp(
      scale,
      0,
      120
    );
  }


  updateTime(dt) {
    if (!this.dynamicTime) return;

    const next =
      this.hour + dt * this.timeScale / 60;

    if (next >= 24) {
      this.day += Math.floor(next / 24);
    }

    this.hour = wrap(next, 24);
  }


  getClock() {
    const total = Math.floor(
      this.hour * 60
    );

    const hours = Math.floor(total / 60);
    const minutes = total % 60;

    return (
      String(hours).padStart(2, '0') +
      ':' +
      String(minutes).padStart(2, '0')
    );
  }


  isNight() {
    return this.hour < 6 || this.hour >= 18;
  }


  /* =======================================================
     36. DYNAMIC LIGHTING UPDATE
  ======================================================= */

  updateLighting(dt, immediate = false, focus = null) {
    if (!this.sun || !this.ambient) return;

    const angle =
      (this.hour - 6) / 24 * Math.PI * 2;

    const elevation = Math.sin(angle);

    const daylight = smoothstep(
      -0.15,
      0.25,
      elevation
    );

    const sunset =
      (1 - Math.abs(elevation)) *
      daylight *
      (1 - smoothstep(0.1, 0.45, elevation));

    const night = 1 - daylight;

    const targetX = Number(focus?.x) || 0;
    const targetY = Number(focus?.y) || 0;
    const targetZ = Number(focus?.z) || 0;

    this.sun.target.position.set(
      targetX,
      targetY,
      targetZ
    );

    this.sun.position.set(
      targetX + Math.cos(angle) * 140,
      targetY + 35 + Math.max(0, elevation) * 135,
      targetZ + 80
    );

    const sunlight =
      this.weatherState.sunlight * daylight +
      0.12 * night;

    const ambient =
      this.weatherState.ambient * daylight +
      0.32 * night;

    this.sun.intensity = immediate
      ? sunlight
      : damp(this.sun.intensity, sunlight, 3, dt);

    this.ambient.intensity = immediate
      ? ambient
      : damp(this.ambient.intensity, ambient, 3, dt);

    this.sun.color.set(0xfff4df);

    this.sun.color.lerp(
      this.sunsetColor,
      sunset
    );

    this.sun.color.lerp(
      new THREE.Color(0x8caaff),
      night
    );

    const sky = this.skyColor.clone();

    sky.lerp(this.sunsetColor, sunset * 0.55);
    sky.lerp(this.nightColor, night);

    if (this.scene.background === this.skyColor) {
      this.scene.background = sky;
    } else if (this.scene.background?.isColor) {
      this.scene.background.copy(sky);
    }

    if (this.scene.fog) {
      this.scene.fog.color.copy(
        this.fogColor
      ).lerp(
        this.nightColor,
        night * 0.8
      );
    }

    /* Automatic stadium night lighting */

    for (const item of this.floodlights) {
      item.light.intensity =
        night * 1800;

      item.lampMaterial.emissiveIntensity =
        night * 2.5;
    }

    /* Building interior window glow */

    for (const building of this.buildings.values()) {
      building.glassMaterial.emissiveIntensity =
        night * 0.8;
    }

    for (const item of this.streetlights) {
      item.lampMaterial.emissiveIntensity =
        night * 1.8;
    }
  }


  /* =======================================================
     37. CROWD ANIMATION SYSTEM
  ======================================================= */

  setCrowdIntensity(value) {
    this.crowdIntensity = clamp(
      value,
      0,
      1
    );
  }


  updateCrowd(dt) {
    this.crowdTimer += dt;

    if (this.crowdTimer < 0.12) {
      return;
    }

    this.crowdTimer = 0;

    const animated =
      this.settings.crowdEffects !== false &&
      this.settings.reducedMotion !== true;

    for (const stand of this.grandstands) {
      const crowd = stand.userData.crowd;

      if (!crowd) continue;

      const { bodies, heads, positions } = crowd;

      for (let i = 0; i < positions.length; i++) {
        const point = positions[i];

        const movement = animated
          ? Math.sin(
              this.elapsed * 3 + i * 0.73
            ) * this.crowdIntensity * 0.045
          : 0;

        this.dummy.position.set(
          point.x,
          point.y + movement,
          point.z
        );

        this.dummy.rotation.set(
          0,
          0,
          movement * 0.6
        );

        this.dummy.scale.setScalar(1);
        this.dummy.updateMatrix();

        bodies.setMatrixAt(i, this.dummy.matrix);

        this.dummy.position.y += 0.4;
        this.dummy.updateMatrix();

        heads.setMatrixAt(i, this.dummy.matrix);
      }

      bodies.instanceMatrix.needsUpdate = true;
      heads.instanceMatrix.needsUpdate = true;
    }
  }


  /* =======================================================
     38. COURSE AND TERRAIN QUERIES
  ======================================================= */

  getHeightAt(x, z) {
    return getTerrainHeight(x, z);
  }


  sampleCourse(distance, lane = 0) {
    return sampleCourse(
      this.course,
      distance,
      lane
    );
  }


  getCourseInfo() {
    if (!this.course) return null;

    return {
      id: this.course.id,
      name: this.course.name,
      length: this.course.length,
      width: this.course.width,
      elevationGain: this.course.elevationGain,
      elevationLoss: this.course.elevationLoss,
      minHeight: this.course.minHeight,
      maxHeight: this.course.maxHeight
    };
  }


  getElevationProfile(sampleCount = 100) {
    const count = Math.round(
      clamp(sampleCount, 10, 1000)
    );

    const profile = [];

    for (let i = 0; i <= count; i++) {
      const distance = i / count * this.course.length;

      const sample = this.sampleCourse(distance);

      profile.push({
        distance,
        elevation: sample.position.y,
        slope: sample.slopePercent
      });
    }

    return profile;
  }


  getSurface() {
    const weather = WEATHER_PRESETS[this.weather];

    /* Fictional game surface parameters. */

    const friction = {
      'packed-snow': 0.08,
      'fresh-snow': 0.14
    };

    return {
      type: weather.surface,
      temperature: this.weatherState.temperature,
      friction: friction[weather.surface] || 0.08,
      wind: this.weatherState.wind
    };
  }


  /* =======================================================
     39. LOCATION AND SPAWN SYSTEM
  ======================================================= */

  getLocation(id) {
    const location = this.locations.get(id);

    if (!location) return null;

    return {
      ...location,
      position: location.position.clone()
    };
  }


  getLocations() {
    return [...this.locations.values()].map(
      location => ({
        ...location,
        position: location.position.clone()
      })
    );
  }


  getSpawn(locationId = 'athlete-village') {
    const location = this.getLocation(locationId);

    if (location) {
      return location.position.clone();
    }

    return this.sampleCourse(0).position;
  }


  getNearestLocation(
    position,
    maxDistance = WORLD_CONFIG.interactionDistance
  ) {
    if (
      !position ||
      !Number.isFinite(position.x) ||
      !Number.isFinite(position.z)
    ) {
      return null;
    }

    let nearest = null;
    let nearestDistance = maxDistance;

    for (const location of this.locations.values()) {
      const distance = distance2D(
        position,
        location.position
      );

      if (distance <= nearestDistance) {
        nearestDistance = distance;
        nearest = location;
      }
    }

    return nearest
      ? {
          ...nearest,
          position: nearest.position.clone(),
          distance: nearestDistance
        }
      : null;
  }


  /* =======================================================
     40. BASIC WORLD COLLISION QUERY

     Used by future free-life player controller.
  ======================================================= */

  isWalkable(x, z, radius = 0.4) {
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(z)
    ) {
      return false;
    }

    if (
      Math.abs(x) > WORLD_CONFIG.worldBounds ||
      Math.abs(z) > WORLD_CONFIG.worldBounds
    ) {
      return false;
    }

    for (const building of this.buildings.values()) {
      const bounds = building.bounds;

      if (
        x > bounds.minX - radius &&
        x < bounds.maxX + radius &&
        z > bounds.minZ - radius &&
        z < bounds.maxZ + radius
      ) {
        return false;
      }
    }

    return true;
  }


  resolveWalkPosition(previous, desired, radius = 0.4) {
    const result = new THREE.Vector3(
      previous.x,
      previous.y,
      previous.z
    );

    if (this.isWalkable(desired.x, previous.z, radius)) {
      result.x = desired.x;
    }

    if (this.isWalkable(result.x, desired.z, radius)) {
      result.z = desired.z;
    }

    result.y = this.getHeightAt(
      result.x,
      result.z
    ) + 0.1;

    return result;
  }


  /* =======================================================
     41. SCOREBOARD UPDATE
  ======================================================= */

  updateScoreboard(data = {}) {
    this.scoreboard?.update(data);
  }


  /* =======================================================
     42. HUD ENVIRONMENT INFORMATION
  ======================================================= */

  getEnvironmentInfo() {
    const weather = WEATHER_PRESETS[this.weather];

    return {
      day: this.day,
      hour: this.hour,
      clock: this.getClock(),
      weather: this.weather,
      weatherLabel: weather.label,
      weatherIcon: weather.icon,
      temperature: Math.round(
        this.weatherState.temperature
      ),
      night: this.isNight(),
      wind: this.weatherState.wind,
      snowfall: this.weatherState.snow
    };
  }


  updateEnvironmentHUD() {
    if (
      this.api?.getScreen?.() !== 'world'
    ) {
      return;
    }

    const info = this.getEnvironmentInfo();

    const clock = document.getElementById(
      'hud-clock'
    );

    const weather = document.getElementById(
      'hud-weather'
    );

    if (clock) {
      clock.textContent = info.clock;
    }

    if (weather) {
      weather.textContent =
        `${info.weatherIcon} ` +
        `${info.weatherLabel} ` +
        `${info.temperature}°C`;
    }
  }


  /* =======================================================
     43. WORLD EVENT SYSTEM
  ======================================================= */

  emit(type, detail = {}) {
    document.dispatchEvent(
      new CustomEvent(`bwp:world:${type}`, {
        detail
      })
    );
  }


  /* =======================================================
     44. SETTINGS SYNCHRONIZATION
  ======================================================= */

  applySettings(settings = {}) {
    this.settings = {
      ...this.settings,
      ...settings
    };

    if (this.sun) {
      this.sun.castShadow =
        this.getQuality().shadows &&
        this.settings.shadows !== false;
    }

    if (this.snow) {
      this.snow.points.visible =
        this.settings.snowEffects !== false &&
        this.weatherState.snow > 0.02;
    }

    /*
       Terrain resolution and maximum tree count
       are configured during initialization.
       Recreate the world to change geometry quality.
    */
  }


  /* =======================================================
     45. MAIN WORLD UPDATE LOOP

     dt: seconds
     frame.playerPosition: THREE.Vector3 or {x,y,z}
     frame.scoreboard: optional race data
  ======================================================= */

  update(dt, frame = {}) {
    if (!this.initialized || this.disposed) {
      return;
    }

    dt = clamp(dt, 0, 0.1);

    if (frame.paused) return;

    this.elapsed += dt;

    this.updateTime(dt);
    this.updateWeather(dt);

    this.updateLighting(
      dt,
      false,
      frame.playerPosition
    );

    if (
      this.settings.snowEffects !== false &&
      this.settings.reducedMotion !== true
    ) {
      this.snow?.update(
        dt,
        this.weatherState.snow,
        this.weatherState.wind,
        frame.playerPosition
      );
    } else if (this.snow) {
      this.snow.points.visible = false;
    }

    if (Number.isFinite(frame.crowdIntensity)) {
      this.setCrowdIntensity(frame.crowdIntensity);
    }

    this.updateCrowd(dt);

    this.boardTimer += dt;

    if (
      this.boardTimer >=
      WORLD_CONFIG.boardUpdateInterval
    ) {
      this.boardTimer = 0;

      if (frame.scoreboard) {
        this.updateScoreboard(frame.scoreboard);
      }

      this.updateEnvironmentHUD();
    }
  }


  /* =======================================================
     46. WORLD SAVE STATE

     Compatible with core/save.js updateWorld().
  ======================================================= */

  getState() {
    return {
      seed: this.seed,
      day: this.day,
      hour: this.hour,
      time: this.getClock(),
      weather: this.weather,
      dynamicTime: this.dynamicTime,
      dynamicWeather: this.dynamicWeather,
      timeScale: this.timeScale
    };
  }


  restoreState(data = {}) {
    if (
      Number.isInteger(data.day) &&
      data.day >= 1
    ) {
      this.day = data.day;
    }

    if (Number.isFinite(data.hour)) {
      this.setTime(data.hour);
    }

    if (typeof data.weather === 'string') {
      this.setWeather(data.weather, true);
    }

    if (Number.isFinite(data.timeScale)) {
      this.setTimeScale(data.timeScale);
    }

    if (typeof data.dynamicTime === 'boolean') {
      this.dynamicTime = data.dynamicTime;
    }

    if (typeof data.dynamicWeather === 'boolean') {
      this.dynamicWeather = data.dynamicWeather;
    }

    this.updateEnvironmentHUD();
  }


  /* =======================================================
     47. WORLD DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    let meshes = 0;
    let instances = 0;
    let lights = 0;

    this.root.traverse(object => {
      if (object.isMesh) meshes++;

      if (object.isInstancedMesh) {
        instances += object.count;
      }

      if (object.isLight) lights++;
    });

    return {
      initialized: this.initialized,
      disposed: this.disposed,
      seed: this.seed,
      graphics: this.settings.graphics || 'AUTO',
      meshes,
      instances,
      lights,
      buildings: this.buildings.size,
      locations: this.locations.size,
      course: this.getCourseInfo(),
      environment: this.getEnvironmentInfo()
    };
  }


  /* =======================================================
     48. WORLD DISPOSAL
  ======================================================= */

  dispose() {
    if (this.disposed) return;

    this.disposed = true;

    disposeObject(this.root);

    this.scene.background =
      this.previousBackground;

    this.scene.fog =
      this.previousFog;

    this.buildings.clear();
    this.locations.clear();

    this.grandstands.length = 0;
    this.floodlights.length = 0;
    this.streetlights.length = 0;

    this.course = null;
    this.terrain = null;
    this.forest = null;
    this.scoreboard = null;
    this.snow = null;
    this.sun = null;
    this.ambient = null;

    this.initialized = false;

    console.info('[BWP WORLD] Resources disposed.');
  }
}


/* =========================================================
   49. PUBLIC WORLD FACTORY

   Integration contract for core/game.js:

   createWorld({
     api,
     scene,
     settings,
     device,
     seed,
     weather,
     hour
   });

   Returns a BWPWorld instance with:

   world.scene
   world.course
   world.sun
   world.update(dt, frame)
   world.sampleCourse(distance, lane)
   world.getSpawn(locationId)
   world.getHeightAt(x, z)
   world.getLocations()
   world.getState()
   world.restoreState(data)
   world.dispose()
========================================================= */

export function createWorld(options = {}) {
  const world = new BWPWorld(options);

  try {
    world.initialize();

    return world;
  } catch (error) {
    world.dispose();

    throw error;
  }
}


/* =========================================================
   BIATHLON WORLD PRO

   ONE WORLD.
   EVERY SEASON.
   EVERY GENERATION.

   END OF FILE 11 / 37
========================================================= */
