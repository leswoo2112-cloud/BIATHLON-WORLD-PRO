
/* =========================================================
   BIATHLON WORLD PRO
   FILE 07 / 37 - core/game.js

   CORE GAME ENGINE
   3D RENDERING SYSTEM
   GAME LOOP & MODULE MANAGEMENT

   VERSION: 0.1.0
   EDITION: TEAM BETA
========================================================= */

import * as THREE from 'three';

/* =========================================================
   01. ENGINE CONSTANTS
========================================================= */

const ENGINE = Object.freeze({

  version: '0.1.0',

  fixedStep: 1 / 60,

  maxDelta: 0.1,

  maxSubSteps: 6,

  trackWidth: 10,

  raceLaps: 2,

  aiCount: 11,

  countdown: 3,

  worldSize: 1200,

  hudInterval: 0.12,

  maxPixelRatio: 2,

  supportedModes: [

    'play-now',

    'training'

  ]

});


const TECHNIQUES = Object.freeze({

  'v1-left': {
    name: 'V1 L',
    acceleration: 2.6,
    maxSpeed: 9.1
  },

  'v1-right': {
    name: 'V1 R',
    acceleration: 2.6,
    maxSpeed: 9.1
  },

  'v2': {
    name: 'V2',
    acceleration: 3.2,
    maxSpeed: 11.5
  },

  'v2-alt': {
    name: 'V2 ALT',
    acceleration: 2.8,
    maxSpeed: 10.7
  },

  'free': {
    name: 'FREE',
    acceleration: 2.1,
    maxSpeed: 9.5
  },

  'dp': {
    name: 'DP',
    acceleration: 2.3,
    maxSpeed: 8.8
  },

  'tuck': {
    name: 'TUCK',
    acceleration: 0,
    maxSpeed: 13
  }

});


const KEY_TECHNIQUES = Object.freeze({

  KeyA: 'v1-left',

  KeyD: 'v1-right',

  KeyS: 'v2',

  KeyW: 'v2-alt',

  KeyQ: 'free',

  KeyE: 'dp',

  Space: 'tuck'

});


/* =========================================================
   02. GRAPHICS PRESETS
========================================================= */

const GRAPHICS = Object.freeze({

  LOW: {
    pixelRatio: 0.8,
    shadows: false,
    trees: 100
  },

  MEDIUM: {
    pixelRatio: 1,
    shadows: false,
    trees: 180
  },

  HIGH: {
    pixelRatio: 1.5,
    shadows: true,
    trees: 260
  },

  ULTRA: {
    pixelRatio: 2,
    shadows: true,
    trees: 350
  }

});


/* =========================================================
   03. AI ATHLETE DATA

   Fictional prototype athletes
========================================================= */

const AI_ROSTER = [

  ['🇳🇴', 'NOR 01', 0xc83449, 9.5],

  ['🇫🇷', 'FRA 01', 0x245cc4, 9.3],

  ['🇸🇪', 'SWE 01', 0xe8ce35, 9.2],

  ['🇩🇪', 'GER 01', 0xd8dce2, 9.1],

  ['🇮🇹', 'ITA 01', 0x4488df, 8.9],

  ['🇫🇮', 'FIN 01', 0x8ddfff, 8.8],

  ['🇨🇿', 'CZE 01', 0xcc3945, 8.7],

  ['🇦🇹', 'AUT 01', 0xb92e39, 8.6],

  ['🇨🇭', 'SUI 01', 0xf24b46, 8.5],

  ['🇯🇵', 'JPN 01', 0xf3f4f5, 8.4],

  ['🇰🇷', 'KOR 02', 0x295ab9, 8.3]

];


/* =========================================================
   04. OPTIONAL MODULE REGISTRY

   These modules will be added in later files.
========================================================= */

const MODULE_LOADERS = import.meta.glob([

  './input.js',

  './save.js',

  './audio.js',

  '../world/*.js',

  '../race/*.js',

  '../career/*.js',

  '../presentation/*.js'

]);


/* =========================================================
   05. GENERAL UTILITIES
========================================================= */

const clamp = (value, min, max) => {

  return Math.max(min, Math.min(max, value));

};

const lerp = (a, b, t) => {

  return a + (b - a) * t;

};

const damp = (a, b, strength, dt) => {

  return lerp(
    a,
    b,
    1 - Math.exp(-strength * dt)
  );

};

const wrap = (value, length) => {

  return ((value % length) + length) % length;

};


function formatTime(seconds) {

  seconds = Math.max(0, seconds);

  const total = Math.floor(seconds * 10);

  const minutes = Math.floor(total / 600);

  const secs = Math.floor(
    (total % 600) / 10
  );

  const tenths = total % 10;

  return (

    String(minutes).padStart(2, '0') +

    ':' +

    String(secs).padStart(2, '0') +

    '.' +

    tenths

  );

}


function element(tag, text = '', className = '') {

  const node = document.createElement(tag);

  node.textContent = String(text);

  if (className) {

    node.className = className;

  }

  return node;

}


function setText(id, value) {

  const node = document.getElementById(id);

  if (node) {

    node.textContent = String(value);

  }

}


function seededRandom(seed = 12345) {

  let value = seed >>> 0;

  return () => {

    value = (

      Math.imul(1664525, value) +

      1013904223

    ) >>> 0;

    return value / 4294967296;

  };

}


/* =========================================================
   06. FALLBACK INPUT SYSTEM

   Temporary controls until core/input.js is connected.
========================================================= */

function createFallbackInput(api) {

  const keys = new Set();

  const touches = new Map();

  const joystick = api.dom.viewport.querySelector(
    '#move-joystick'
  );

  const touchRoot = api.dom.touchControls;

  const aborter = new AbortController();

  const signal = aborter.signal;

  let joystickPointer = null;

  let joyX = 0;

  let joyY = 0;


  function isEditable(target) {

    return target instanceof Element &&

      Boolean(target.closest(

        'input, textarea, select, [contenteditable]'

      ));

  }


  function enabled() {

    return (

      api.getScreen() === 'world' &&

      !api.dom.dialog.open

    );

  }


  function resetJoystick() {

    joystickPointer = null;

    joyX = 0;

    joyY = 0;

    joystick?.style.setProperty(
      '--joy-x', '0px'
    );

    joystick?.style.setProperty(
      '--joy-y', '0px'
    );

  }


  function reset() {

    keys.clear();

    for (const item of touches.values()) {

      item.button.dataset.pressed = 'false';

    }

    touches.clear();

    resetJoystick();

  }


  function isGameKey(code) {

    return (

      code.startsWith('Arrow') ||

      Object.hasOwn(KEY_TECHNIQUES, code) ||

      [

        'ShiftLeft',

        'ShiftRight',

        'ControlLeft',

        'ControlRight'

      ].includes(code)

    );

  }


  window.addEventListener('keydown', event => {

    if (

      !enabled() ||

      isEditable(event.target) ||

      !isGameKey(event.code) ||

      event.metaKey ||

      event.altKey

    ) {

      return;

    }

    event.preventDefault();

    keys.add(event.code);

  }, { signal });


  window.addEventListener('keyup', event => {

    keys.delete(event.code);

  }, { signal });


  window.addEventListener('blur', reset, {

    signal

  });


  function moveJoystick(event) {

    const rect = joystick.getBoundingClientRect();

    const radius = Math.max(

      1,

      rect.width * 0.33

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

    joyX = x;

    joyY = y;

    joystick.style.setProperty(

      '--joy-x',

      `${x * radius}px`

    );

    joystick.style.setProperty(

      '--joy-y',

      `${y * radius}px`

    );

  }


  joystick?.addEventListener(

    'pointerdown',

    event => {

      if (!enabled() || joystickPointer !== null) {

        return;

      }

      event.preventDefault();

      joystickPointer = event.pointerId;

      joystick.setPointerCapture(

        event.pointerId

      );

      moveJoystick(event);

    },

    { signal }

  );


  joystick?.addEventListener(

    'pointermove',

    event => {

      if (joystickPointer === event.pointerId) {

        moveJoystick(event);

      }

    },

    { signal }

  );


  for (const type of [

    'pointerup',

    'pointercancel',

    'lostpointercapture'

  ]) {

    joystick?.addEventListener(type, event => {

      if (joystickPointer === event.pointerId) {

        resetJoystick();

      }

    }, { signal });

  }


  const buttons = touchRoot.querySelectorAll(

    '#ski-buttons [data-input]'

  );


  for (const button of buttons) {

    button.addEventListener(

      'pointerdown',

      event => {

        if (!enabled()) {

          return;

        }

        event.preventDefault();

        button.setPointerCapture(event.pointerId);

        touches.set(event.pointerId, {

          action: button.dataset.input,

          button

        });

        button.dataset.pressed = 'true';

      },

      { signal }

    );


    function release(event) {

      touches.delete(event.pointerId);

      const stillPressed =

        [...touches.values()].some(

          item => item.button === button

        );

      button.dataset.pressed =

        String(stillPressed);

    }


    for (const type of [

      'pointerup',

      'pointercancel',

      'lostpointercapture'

    ]) {

      button.addEventListener(

        type,

        release,

        { signal }

      );

    }

  }


  function sample() {

    if (!enabled()) {

      reset();

    }

    const active = [

      ...Array.from(keys, key => (

        KEY_TECHNIQUES[key]

      )).filter(Boolean),

      ...Array.from(

        touches.values(),

        item => item.action

      )

    ];


    let technique = null;

    for (const action of active) {

      if (Object.hasOwn(TECHNIQUES, action)) {

        technique = action;

      }

    }


    const steer = clamp(

      Number(keys.has('ArrowRight')) -

      Number(keys.has('ArrowLeft')) +

      joyX,

      -1,

      1

    );


    const forward = clamp(

      Number(keys.has('ArrowUp')) +

      Math.max(0, -joyY),

      0,

      1

    );


    return {

      steer,

      forward,

      technique,

      sprint:

        keys.has('ShiftLeft') ||

        keys.has('ShiftRight') ||

        active.includes('boost'),

      brake:

        keys.has('ArrowDown') ||

        keys.has('ControlLeft') ||

        keys.has('ControlRight') ||

        active.includes('brake') ||

        joyY > 0.35

    };

  }


  return {

    sample,

    reset,

    dispose() {

      reset();

      aborter.abort();

    }

  };

}


/* =========================================================
   07. ATHLETE 3D MODEL FACTORY

   Procedural prototype model.
========================================================= */

function createAthleteModel(color) {

  const root = new THREE.Group();

  const suit = new THREE.MeshStandardMaterial({

    color,

    roughness: 0.8

  });

  const dark = new THREE.MeshStandardMaterial({

    color: 0x172437,

    roughness: 0.9

  });

  const white = new THREE.MeshStandardMaterial({

    color: 0xe6f3ff

  });

  const faceMaterial =

    new THREE.MeshStandardMaterial({

      color: 0xd9ae89

    });


  function part(

    geometry,

    material,

    x,

    y,

    z,

    parent = root

  ) {

    const mesh = new THREE.Mesh(

      geometry,

      material

    );

    mesh.position.set(x, y, z);

    mesh.castShadow = true;

    parent.add(mesh);

    return mesh;

  }


  /* Body */

  const upperBody = new THREE.Group();

  upperBody.position.y = 0.94;

  root.add(upperBody);


  part(

    new THREE.BoxGeometry(0.42, 0.59, 0.24),

    suit,

    0,

    0.3,

    0,

    upperBody

  );


  /* Race bib */

  part(

    new THREE.BoxGeometry(0.34, 0.29, 0.025),

    white,

    0,

    0.35,

    -0.135,

    upperBody

  );


  /* Head */

  part(

    new THREE.SphereGeometry(0.14, 12, 10),

    faceMaterial,

    0,

    0.76,

    0.03,

    upperBody

  );


  /* Winter hat */

  part(

    new THREE.SphereGeometry(

      0.148,

      12,

      8,

      0,

      Math.PI * 2,

      0,

      Math.PI / 2

    ),

    suit,

    0,

    0.79,

    0.03,

    upperBody

  );


  const legs = [];

  const arms = [];

  const skis = [];


  for (const side of [-1, 1]) {

    /* Legs */

    const leg = new THREE.Group();

    leg.position.set(

      side * 0.13,

      0.95,

      0

    );

    root.add(leg);


    part(

      new THREE.CylinderGeometry(

        0.085,

        0.067,

        0.78,

        9

      ),

      dark,

      0,

      -0.39,

      0,

      leg

    );

    legs.push(leg);


    /* Boots */

    part(

      new THREE.BoxGeometry(

        0.15,

        0.14,

        0.29

      ),

      dark,

      side * 0.13,

      0.13,

      0.04

    );


    /* Skis */

    const ski = part(

      new THREE.BoxGeometry(

        0.075,

        0.035,

        1.85

      ),

      white,

      side * 0.19,

      0.035,

      0.1

    );

    skis.push(ski);


    /* Arms */

    const arm = new THREE.Group();

    arm.position.set(

      side * 0.29,

      0.53,

      0

    );

    upperBody.add(arm);


    part(

      new THREE.CylinderGeometry(

        0.06,

        0.045,

        0.58,

        8

      ),

      suit,

      0,

      -0.29,

      0,

      arm

    );


    /* Ski poles */

    part(

      new THREE.CylinderGeometry(

        0.012,

        0.012,

        0.95,

        6

      ),

      dark,

      0,

      -0.85,

      -0.04,

      arm

    );

    arms.push(arm);

  }


  root.userData.animation = {

    upperBody,

    legs,

    arms,

    skis

  };

  return root;

}


/* =========================================================
   08. ATHLETE ANIMATION
========================================================= */

function animateAthlete(

  athlete,

  time

) {

  const rig = athlete.model.userData.animation;

  if (!rig) {

    return;

  }

  const speed = athlete.speed;

  const intensity = clamp(

    speed / 10,

    0,

    1

  );

  const cycle = time * (

    4 + speed * 0.35

  ) + athlete.animationOffset;

  const stride = Math.sin(cycle) * intensity;

  const tucked =

    athlete.technique === 'tuck';


  rig.upperBody.rotation.x =

    tucked ? 0.65 : 0.12;


  for (let i = 0; i < 2; i++) {

    const direction = i === 0 ? -1 : 1;

    rig.legs[i].rotation.x =

      stride * direction * 0.22;

    rig.arms[i].rotation.x =

      tucked

        ? -0.65

        : stride * direction * 0.9;

    rig.skis[i].rotation.y =

      tucked

        ? 0

        : direction * (

          0.06 + intensity * 0.12

        );

    rig.skis[i].position.z =

      stride * direction * 0.12;

  }

}


/* =========================================================
   09. COURSE GENERATION
========================================================= */

function createCourse() {

  const points = [

    [-12, 0, -100],

    [60, 0, -105],

    [112, 0, -55],

    [115, 0, 20],

    [70, 0, 95],

    [-10, 0, 108],

    [-83, 0, 73],

    [-125, 0, 10],

    [-107, 0, -72],

    [-65, 0, -105]

  ].map(([x, y, z]) => (

    new THREE.Vector3(x, y, z)

  ));


  const curve = new THREE.CatmullRomCurve3(

    points,

    true,

    'centripetal'

  );

  curve.arcLengthDivisions = 1200;

  curve.updateArcLengths();

  return {

    curve,

    length: curve.getLength(),

    width: ENGINE.trackWidth,

    samples: curve.getSpacedPoints(220)

  };

}


/* =========================================================
   10. TRACK MESH
========================================================= */

function createTrackMesh(course) {

  const segments = 320;

  const positions = [];

  const indices = [];

  const half = course.width / 2;


  for (let i = 0; i <= segments; i++) {

    const u = i / segments;

    const point = course.curve.getPointAt(u);

    const tangent = course.curve.getTangentAt(u);

    const side = new THREE.Vector3(

      tangent.z,

      0,

      -tangent.x

    ).normalize();


    for (const direction of [-1, 1]) {

      positions.push(

        point.x + side.x * half * direction,

        0.045,

        point.z + side.z * half * direction

      );

    }


    if (i < segments) {

      const a = i * 2;

      indices.push(

        a,

        a + 2,

        a + 1,

        a + 1,

        a + 2,

        a + 3

      );

    }

  }


  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(

    'position',

    new THREE.Float32BufferAttribute(

      positions,

      3

    )

  );

  geometry.setIndex(indices);

  geometry.computeVertexNormals();


  const mesh = new THREE.Mesh(

    geometry,

    new THREE.MeshStandardMaterial({

      color: 0xcbdde9,

      roughness: 0.96

    })

  );

  mesh.receiveShadow = true;

  return mesh;

}


/* =========================================================
   11. SCENERY GENERATION
========================================================= */

function createScenery(

  scene,

  course,

  graphics

) {

  const random = seededRandom(2027);


  /* Snow ground */

  const ground = new THREE.Mesh(

    new THREE.PlaneGeometry(

      ENGINE.worldSize,

      ENGINE.worldSize

    ),

    new THREE.MeshStandardMaterial({

      color: 0xf3f8fc,

      roughness: 1

    })

  );

  ground.rotation.x = -Math.PI / 2;

  ground.position.y = -0.035;

  ground.receiveShadow = true;

  scene.add(ground);


  /* Distant mountains */

  const mountainMaterial =

    new THREE.MeshStandardMaterial({

      color: 0xd0e1ef,

      flatShading: true

    });

  for (let i = 0; i < 28; i++) {

    const angle = i / 28 * Math.PI * 2;

    const radius = 380 + random() * 150;

    const height = 75 + random() * 140;

    const mountain = new THREE.Mesh(

      new THREE.ConeGeometry(

        50 + random() * 85,

        height,

        7

      ),

      mountainMaterial

    );

    mountain.position.set(

      Math.cos(angle) * radius,

      height / 2 - 10,

      Math.sin(angle) * radius

    );

    scene.add(mountain);

  }


  /* Instanced pine trees */

  const treeGeometry =

    new THREE.ConeGeometry(1.8, 6, 7);

  const treeMaterial =

    new THREE.MeshStandardMaterial({

      color: 0x214d43,

      flatShading: true

    });

  const trees = new THREE.InstancedMesh(

    treeGeometry,

    treeMaterial,

    graphics.trees

  );

  const snowCaps = new THREE.InstancedMesh(

    new THREE.ConeGeometry(1.36, 4.5, 7),

    new THREE.MeshStandardMaterial({

      color: 0xe4eef6

    }),

    graphics.trees

  );

  const trunk = new THREE.InstancedMesh(

    new THREE.CylinderGeometry(

      0.19,

      0.24,

      1.8,

      6

    ),

    new THREE.MeshStandardMaterial({

      color: 0x624d3c

    }),

    graphics.trees

  );

  const dummy = new THREE.Object3D();

  let placed = 0;


  for (

    let attempt = 0;

    attempt < graphics.trees * 8 &&

    placed < graphics.trees;

    attempt++

  ) {

    const x = (random() - 0.5) * 600;

    const z = (random() - 0.5) * 600;

    const nearCourse = course.samples.some(

      point => Math.hypot(

        point.x - x,

        point.z - z

      ) < 17

    );

    if (nearCourse) {

      continue;

    }

    const scale = 0.75 + random() * 1.2;

    dummy.scale.setScalar(scale);

    dummy.rotation.y = random() * Math.PI;

    dummy.position.set(x, 3.8 * scale, z);

    dummy.updateMatrix();

    trees.setMatrixAt(placed, dummy.matrix);

    dummy.position.y = 4.9 * scale;

    dummy.updateMatrix();

    snowCaps.setMatrixAt(placed, dummy.matrix);

    dummy.position.y = 0.9 * scale;

    dummy.updateMatrix();

    trunk.setMatrixAt(placed, dummy.matrix);

    placed++;

  }

  trees.count = placed;

  snowCaps.count = placed;

  trunk.count = placed;

  trees.castShadow = graphics.shadows;

  scene.add(trees, snowCaps, trunk);


  /* Course side markers */

  const markerCount = 160;

  const markers = new THREE.InstancedMesh(

    new THREE.BoxGeometry(

      0.13,

      0.56,

      0.13

    ),

    new THREE.MeshStandardMaterial({

      color: 0x2589cf

    }),

    markerCount

  );


  for (let i = 0; i < markerCount; i++) {

    const index = Math.floor(i / 2);

    const direction = i % 2 ? 1 : -1;

    const u = index / (markerCount / 2);

    const p = course.curve.getPointAt(u);

    const t = course.curve.getTangentAt(u);

    dummy.scale.setScalar(1);

    dummy.rotation.set(0, 0, 0);

    dummy.position.set(

      p.x + t.z * direction * 5.3,

      0.28,

      p.z - t.x * direction * 5.3

    );

    dummy.updateMatrix();

    markers.setMatrixAt(i, dummy.matrix);

  }

  scene.add(markers);


  /* Start / finish line */

  const startPoint =

    course.curve.getPointAt(0);

  const startTangent =

    course.curve.getTangentAt(0);

  const gate = new THREE.Group();

  gate.position.copy(startPoint);

  gate.rotation.y = Math.atan2(

    startTangent.x,

    startTangent.z

  );

  const gateMaterial =

    new THREE.MeshStandardMaterial({

      color: 0x145b95

    });

  for (const side of [-1, 1]) {

    const column = new THREE.Mesh(

      new THREE.BoxGeometry(0.5, 4, 0.5),

      gateMaterial

    );

    column.position.set(side * 5.5, 2, 0);

    gate.add(column);

  }

  const top = new THREE.Mesh(

    new THREE.BoxGeometry(11.5, 0.6, 0.7),

    gateMaterial

  );

  top.position.y = 4;

  gate.add(top);

  scene.add(gate);

}


/* =========================================================
   12. ATHLETE STATE
========================================================= */

function createAthlete({

  id,

  name,

  country,

  color,

  baseSpeed = 9,

  lane = 0,

  player = false

}) {

  return {

    id,

    name,

    country,

    player,

    baseSpeed,

    lane,

    distance: 0,

    speed: 0,

    stamina: 100,

    heartRate: 80,

    technique: null,

    lap: 1,

    lapTimes: [],

    lastLapTime: 0,

    finishTime: null,

    animationOffset: id * 1.7,

    model: createAthleteModel(color)

  };

}


/* =========================================================
   13. RACE RANKING
========================================================= */

function rankAthletes(athletes) {

  return [...athletes].sort((a, b) => {

    if (

      a.finishTime !== null &&

      b.finishTime !== null

    ) {

      return a.finishTime - b.finishTime;

    }

    if (a.finishTime !== null) {

      return -1;

    }

    if (b.finishTime !== null) {

      return 1;

    }

    return b.distance - a.distance;

  });

}


/* =========================================================
   14. RESOURCE MANAGEMENT
========================================================= */

function disposeScene(scene) {

  if (!scene) {

    return;

  }

  const geometries = new Set();

  const materials = new Set();

  scene.traverse(object => {

    if (object.geometry) {

      geometries.add(object.geometry);

    }

    if (object.material) {

      const list = Array.isArray(object.material)

        ? object.material

        : [object.material];

      list.forEach(material => {

        materials.add(material);

      });

    }

  });

  geometries.forEach(geometry => {

    geometry.dispose();

  });

  materials.forEach(material => {

    material.dispose();

  });

  scene.clear();

}


/* =========================================================
   15. MAIN GAME CLASS
========================================================= */

class BWPGame {

  constructor(api) {

    this.api = api;

    this.dom = api.dom;

    this.settings = api.getSettings();

    this.device = api.getDevice();

    this.renderer = null;

    this.scene = null;

    this.camera = null;

    this.sun = null;

    this.course = null;

    this.player = null;

    this.athletes = [];

    this.input = null;

    this.modules = new Map();

    this.mode = null;

    this.phase = 'idle';

    this.running = false;

    this.paused = false;

    this.hidden = document.hidden;

    this.contextLost = false;

    this.elapsed = 0;

    this.countdown = ENGINE.countdown;

    this.totalDistance = 0;

    this.laps = ENGINE.raceLaps;

    this.accumulator = 0;

    this.hudTimer = 0;

    this.lastFrameTime = null;

    this.lastRenderTime = null;

    this.frameRequest = null;

    this.cameraMode = 0;

    this.cameraInitialized = false;

    this.lastResults = null;

    this.mapCanvas = null;

    this.abortController =

      new AbortController();

    this.loop = this.loop.bind(this);

  }


  /* =======================================================
     16. INITIALIZATION
  ======================================================= */

  async initialize() {

    const signal =

      this.abortController.signal;


    this.dom.canvas.addEventListener(

      'webglcontextlost',

      event => {

        event.preventDefault();

        this.contextLost = true;

        this.input?.reset?.();

        this.stopLoop();

        this.api.toast(

          '그래픽 연결이 중단되었습니다. 화면 복구를 시도합니다.',

          'warning'

        );

      },

      { signal }

    );


    this.dom.canvas.addEventListener(

      'webglcontextrestored',

      () => {

        this.contextLost = false;

        this.resize();

        if (

          this.scene &&

          this.api.getScreen() === 'world'

        ) {

          this.startLoop();

        }

        this.api.toast(

          '그래픽 연결이 복구되었습니다.',

          'success'

        );

      },

      { signal }

    );


    this.dom.dialog.addEventListener(

      'close',

      () => {

        this.input?.reset?.();

        this.paused = false;

        this.lastFrameTime = null;

      },

      { signal }

    );


    console.info(

      '[BWP] Core game engine initialized.'

    );

  }


  /* =======================================================
     17. OPTIONAL MODULE LOADING
  ======================================================= */

  async loadModule(path) {

    if (this.modules.has(path)) {

      return this.modules.get(path);

    }

    const loader = MODULE_LOADERS[path];

    if (!loader) {

      return null;

    }

    const module = await loader();

    this.modules.set(path, module);

    return module;

  }


  async initializeInput() {

    this.input?.dispose?.();

    this.input = null;

    try {

      const module = await this.loadModule(

        './input.js'

      );

      if (

        typeof module?.createInput === 'function'

      ) {

        const controller =

          await module.createInput(this.api);

        if (

          typeof controller?.sample === 'function' &&

          typeof controller?.reset === 'function' &&

          typeof controller?.dispose === 'function'

        ) {

          this.input = controller;

        } else {

          controller?.dispose?.();

          throw new Error(

            'Input module interface mismatch.'

          );

        }

      }

    } catch (error) {

      console.warn(

        '[BWP] Input fallback enabled.',

        error

      );

    }


    if (!this.input) {

      this.input = createFallbackInput(this.api);

    }

  }


  /* =======================================================
     18. GAME MODE AVAILABILITY
  ======================================================= */

  supportsMode(modeId) {

    return ENGINE.supportedModes.includes(

      modeId

    );

  }


  hasSave() {

    /*
       Full career save support will be
       connected through core/save.js.
    */

    return false;

  }


  async resume() {

    this.api.toast(

      '커리어 저장 모듈이 아직 연결되지 않았습니다.',

      'warning'

    );

    this.api.showScreen('menu');

  }


  /* =======================================================
     19. GRAPHICS CONFIGURATION
  ======================================================= */

  getGraphicsProfile() {

    const quality = this.settings.graphics;

    if (quality === 'AUTO') {

      return this.device.type === 'desktop'

        ? GRAPHICS.HIGH

        : GRAPHICS.MEDIUM;

    }

    if (quality === 'CUSTOM') {

      return {

        ...GRAPHICS.MEDIUM,

        shadows: Boolean(

          this.settings.shadows

        )

      };

    }

    return GRAPHICS[quality] ||

      GRAPHICS.MEDIUM;

  }


  createRenderer() {

    if (this.renderer) {

      return;

    }


    this.renderer = new THREE.WebGLRenderer({

      canvas: this.dom.canvas,

      antialias: true,

      alpha: false,

      powerPreference: 'high-performance'

    });


    this.renderer.outputColorSpace =

      THREE.SRGBColorSpace;

    this.renderer.toneMapping =

      THREE.ACESFilmicToneMapping;

    this.renderer.toneMappingExposure = 1.15;

    this.renderer.shadowMap.type =

      THREE.PCFShadowMap;

    this.configureRenderer();

  }


  configureRenderer() {

    if (!this.renderer) {

      return;

    }

    const profile = this.getGraphicsProfile();

    const scale = clamp(

      Number(this.settings.resolutionScale) || 1,

      0.5,

      1.5

    );


    const pixelRatio = Math.min(

      ENGINE.maxPixelRatio,

      profile.pixelRatio,

      window.devicePixelRatio || 1

    ) * scale;


    this.renderer.setPixelRatio(

      clamp(pixelRatio, 0.5, 2)

    );

    this.renderer.shadowMap.enabled =

      profile.shadows &&

      this.settings.shadows !== false;

    if (this.sun) {

      this.sun.castShadow =

        this.renderer.shadowMap.enabled;

    }

    this.resize();

  }


  /* =======================================================
     20. SCENE CREATION
  ======================================================= */

  createWorld() {

    this.scene = new THREE.Scene();

    this.scene.background =

      new THREE.Color(0x93c8ed);

    this.scene.fog = new THREE.Fog(

      0xd3e9fa,

      160,

      650

    );


    this.camera = new THREE.PerspectiveCamera(

      65,

      1,

      0.1,

      1600

    );


    const hemisphere =

      new THREE.HemisphereLight(

        0xd8efff,

        0xc6d0dc,

        2

      );

    this.scene.add(hemisphere);


    this.sun = new THREE.DirectionalLight(

      0xfff4df,

      2.7

    );

    this.sun.position.set(

      -70,

      100,

      50

    );


    this.sun.castShadow =

      this.renderer.shadowMap.enabled;

    this.sun.shadow.mapSize.set(

      1024,

      1024

    );

    this.sun.shadow.camera.left = -150;

    this.sun.shadow.camera.right = 150;

    this.sun.shadow.camera.top = 150;

    this.sun.shadow.camera.bottom = -150;

    this.sun.shadow.camera.near = 1;

    this.sun.shadow.camera.far = 350;

    this.sun.shadow.bias = -0.0002;


    this.scene.add(this.sun);

    this.scene.add(this.sun.target);


    this.course = createCourse();

    this.scene.add(

      createTrackMesh(this.course)

    );


    createScenery(

      this.scene,

      this.course,

      this.getGraphicsProfile()

    );

    this.cameraInitialized = false;

  }


  /* =======================================================
     21. RACE PARTICIPANTS
  ======================================================= */

  createParticipants() {

    this.athletes = [];

    this.player = createAthlete({

      id: 0,

      name: 'PLAYER',

      country: '🇰🇷',

      color: 0x2367c5,

      lane: 0,

      player: true

    });


    this.athletes.push(this.player);

    this.scene.add(this.player.model);


    if (this.mode !== 'training') {

      AI_ROSTER

        .slice(0, ENGINE.aiCount)

        .forEach((data, index) => {

          const [

            country,

            name,

            color,

            baseSpeed

          ] = data;


          const athlete = createAthlete({

            id: index + 1,

            name,

            country,

            color,

            baseSpeed,

            lane:

              ((index % 5) - 2) * 1.7

          });


          athlete.distance =

            -2.5 - Math.floor(index / 5) * 3;


          this.athletes.push(athlete);

          this.scene.add(athlete.model);

        });

    }


    for (const athlete of this.athletes) {

      this.updateAthletePosition(athlete);

    }

  }


  /* =======================================================
     22. START GAME MODE
  ======================================================= */

  async startMode(modeId) {

    if (!this.supportsMode(modeId)) {

      throw new Error(

        `Mode is not available: ${modeId}`

      );

    }


    this.endSession();

    this.mode = modeId;

    this.elapsed = 0;

    this.countdown = ENGINE.countdown;

    this.laps =

      modeId === 'training' ? 1 : ENGINE.raceLaps;

    this.hudTimer = 0;

    this.accumulator = 0;

    this.cameraMode = 0;

    this.lastResults = null;


    try {

      this.api.setLoading(

        true,

        25,

        '3D 그래픽 엔진 준비 중'

      );

      this.createRenderer();


      this.api.setLoading(

        true,

        45,

        '설원 경기장 및 코스 생성 중'

      );

      this.createWorld();


      this.totalDistance =

        this.course.length * this.laps;


      this.api.setLoading(

        true,

        65,

        '선수 및 AI 상대 생성 중'

      );

      this.createParticipants();


      await this.initializeInput();


      this.api.setLoading(

        true,

        85,

        '경기 인터페이스 연결 중'

      );

      this.prepareHUD();

      this.api.showScreen('world');

      this.resize();

      this.setPhase('countdown');

      this.updateCamera(1);

      this.updateHUD();


      this.paused = false;

      this.startLoop();

      this.api.setLoading(false);

    } catch (error) {

      this.endSession();

      throw error;

    }

  }


  /* =======================================================
     23. GAME PHASE MANAGEMENT
  ======================================================= */

  setPhase(phase) {

    this.phase = phase;

    this.api.setPhase(phase);

  }


  /* =======================================================
     24. GAME LOOP
  ======================================================= */

  startLoop() {

    if (this.running || this.contextLost) {

      return;

    }

    this.running = true;

    this.lastFrameTime = null;

    this.lastRenderTime = null;

    this.accumulator = 0;

    this.frameRequest =

      requestAnimationFrame(this.loop);

  }


  stopLoop() {

    this.running = false;

    if (this.frameRequest !== null) {

      cancelAnimationFrame(

        this.frameRequest

      );

    }

    this.frameRequest = null;

    this.lastFrameTime = null;

    this.lastRenderTime = null;

  }


  loop(now) {

    if (!this.running) {

      return;

    }

    try {

      if (this.lastFrameTime === null) {

        this.lastFrameTime = now;

      }


      const dt = clamp(

        (now - this.lastFrameTime) / 1000,

        0,

        ENGINE.maxDelta

      );


      this.lastFrameTime = now;


      const suspended =

        this.hidden ||

        this.paused ||

        this.dom.dialog.open;


      if (!suspended) {

        this.accumulator += dt;

        let steps = 0;

        while (

          this.accumulator >= ENGINE.fixedStep &&

          steps < ENGINE.maxSubSteps &&

          this.running

        ) {

          this.fixedUpdate(

            ENGINE.fixedStep

          );

          this.accumulator -= ENGINE.fixedStep;

          steps++;

        }


        if (steps === ENGINE.maxSubSteps) {

          this.accumulator = 0;

        }


        if (this.running) {

          this.updateCamera(dt);

        }

      } else {

        this.accumulator = 0;

      }


      const fps = clamp(

        this.settings.frameLimit || 60,

        30,

        120

      );


      const renderInterval = 1000 / fps;


      if (

        this.running &&

        !this.hidden &&

        this.renderer &&

        this.scene &&

        this.camera &&

        (

          this.lastRenderTime === null ||

          now - this.lastRenderTime >=

            renderInterval - 1

        )

      ) {

        this.renderer.render(

          this.scene,

          this.camera

        );

        this.lastRenderTime = now;

      }


      if (this.running) {

        this.frameRequest =

          requestAnimationFrame(this.loop);

      }

    } catch (error) {

      this.stopLoop();

      this.api.reportError(

        error,

        '3D 게임 루프'

      );

      this.endSession();

      this.api.showScreen('menu');

    }

  }


  /* =======================================================
     25. FIXED UPDATE
  ======================================================= */

  fixedUpdate(dt) {

    if (this.phase === 'countdown') {

      this.countdown -= dt;

      const countdownElement =

        document.getElementById('countdown');

      if (countdownElement) {

        countdownElement.hidden = false;

        countdownElement.textContent =

          String(Math.max(

            1,

            Math.ceil(this.countdown)

          ));

      }


      if (this.countdown <= 0) {

        if (countdownElement) {

          countdownElement.hidden = true;

        }

        this.setPhase('racing');

        this.api.toast('START!', 'success', 1500);

      }

      return;

    }


    if (this.phase !== 'racing') {

      return;

    }


    this.elapsed += dt;

    const control = this.input?.sample?.() || {};

    this.updatePlayer(control, dt);

    this.updateAI(dt);


    for (const athlete of this.athletes) {

      this.updateLap(athlete);

      this.updateAthletePosition(athlete);

      animateAthlete(

        athlete,

        this.elapsed

      );

    }


    this.hudTimer += dt;


    if (this.hudTimer >= ENGINE.hudInterval) {

      this.updateHUD();

      this.hudTimer = 0;

    }


    if (this.player.finishTime !== null) {

      this.finishRace();

    }

  }


  /* =======================================================
     26. PLAYER MOVEMENT

     Simplified fictional game physics.
  ======================================================= */

  updatePlayer(control, dt) {

    const player = this.player;

    if (player.finishTime !== null) {

      return;

    }


    const requestedTechnique =

      Object.hasOwn(

        TECHNIQUES,

        control.technique

      )

        ? control.technique

        : null;


    const technique = requestedTechnique ||

      (control.forward > 0.1 ? 'free' : null);

    player.technique = technique;


    const profile = technique

      ? TECHNIQUES[technique]

      : null;


    const moving =

      profile && technique !== 'tuck';


    const sprinting =

      Boolean(control.sprint) &&

      moving &&

      player.stamina > 10;


    const power = lerp(

      0.7,

      1,

      player.stamina / 100

    );


    let acceleration = moving

      ? profile.acceleration * power

      : -0.6;


    let maxSpeed = profile

      ? profile.maxSpeed

      : 13;


    if (sprinting) {

      acceleration += 1.25;

      maxSpeed += 2;

    }


    if (technique === 'tuck') {

      acceleration = -0.2;

    }


    if (control.brake) {

      acceleration = -7.5;

    }


    const speedBefore = player.speed;

    const proposedSpeed = Math.max(

      0,

      speedBefore + acceleration * dt

    );


    if (proposedSpeed > maxSpeed) {

      player.speed = damp(

        proposedSpeed,

        maxSpeed,

        3,

        dt

      );

    } else {

      player.speed = proposedSpeed;

    }


    player.speed = clamp(

      player.speed,

      0,

      14

    );


    const steer = clamp(

      Number(control.steer) || 0,

      -1,

      1

    );


    const sensitivity =

      (this.settings.steeringSensitivity || 65)

      / 65;


    player.lane +=

      steer *

      sensitivity *

      3.5 *

      dt *

      clamp(player.speed / 2, 0, 1);


    player.lane = clamp(

      player.lane,

      -ENGINE.trackWidth / 2 + 0.65,

      ENGINE.trackWidth / 2 - 0.65

    );


    player.distance = Math.min(

      this.totalDistance,

      player.distance + player.speed * dt

    );


    const drain = sprinting

      ? 2.5

      : moving

        ? 0.12

        : -2;


    player.stamina = clamp(

      player.stamina - drain * dt,

      0,

      100

    );


    const targetHeartRate =

      80 +

      player.speed * 6 +

      (sprinting ? 15 : 0);


    player.heartRate = damp(

      player.heartRate,

      targetHeartRate,

      0.5,

      dt

    );

  }


  /* =======================================================
     27. AI ATHLETE MOVEMENT
  ======================================================= */

  updateAI(dt) {

    for (const athlete of this.athletes) {

      if (

        athlete.player ||

        athlete.finishTime !== null

      ) {

        continue;

      }


      const variation = Math.sin(

        this.elapsed * 0.21 + athlete.id

      ) * 0.45;


      const targetSpeed =

        athlete.baseSpeed + variation;


      athlete.speed = damp(

        athlete.speed,

        targetSpeed,

        0.8,

        dt

      );


      athlete.technique =

        athlete.id % 3 === 0

          ? 'v2-alt'

          : 'v2';


      athlete.distance = Math.min(

        this.totalDistance,

        athlete.distance + athlete.speed * dt

      );


      athlete.stamina = clamp(

        athlete.stamina - 0.08 * dt,

        0,

        100

      );

    }

  }


  /* =======================================================
     28. LAP TIMING
  ======================================================= */

  updateLap(athlete) {

    if (athlete.finishTime !== null) {

      return;

    }


    const completed = Math.min(

      this.laps,

      Math.max(

        0,

        Math.floor(

          athlete.distance /

          this.course.length

        )

      )

    );


    while (athlete.lapTimes.length < completed) {

      athlete.lapTimes.push(

        this.elapsed - athlete.lastLapTime

      );

      athlete.lastLapTime = this.elapsed;


      if (athlete.player) {

        this.api.toast(

          `LAP ${athlete.lapTimes.length} 완료`,

          'info'

        );

      }

    }


    athlete.lap = Math.min(

      this.laps,

      completed + 1

    );


    if (athlete.distance >= this.totalDistance) {

      athlete.finishTime = this.elapsed;

      athlete.speed = 0;

    }

  }


  /* =======================================================
     29. ATHLETE WORLD POSITION
  ======================================================= */

  updateAthletePosition(athlete) {

    const u = wrap(

      athlete.distance,

      this.course.length

    ) / this.course.length;


    const point =

      this.course.curve.getPointAt(u);


    const tangent =

      this.course.curve.getTangentAt(u);


    athlete.model.position.set(

      point.x + tangent.z * athlete.lane,

      0.07,

      point.z - tangent.x * athlete.lane

    );


    athlete.model.rotation.y = Math.atan2(

      tangent.x,

      tangent.z

    );

  }


  /* =======================================================
     30. CAMERA SYSTEM
  ======================================================= */

  updateCamera(dt) {

    if (!this.player || !this.camera) {

      return;

    }


    const position =

      this.player.model.position;


    const direction = new THREE.Vector3(

      Math.sin(this.player.model.rotation.y),

      0,

      Math.cos(this.player.model.rotation.y)

    );


    const side = new THREE.Vector3(

      direction.z,

      0,

      -direction.x

    );


    const distance =

      this.settings.cameraDistance || 7;


    const height =

      this.settings.cameraHeight || 3;


    const target = position.clone();

    const desired = position.clone();


    if (this.cameraMode === 0) {

      /* Third person */

      desired.addScaledVector(

        direction,

        -distance

      );

      desired.y += height;

      target.addScaledVector(direction, 5);

      target.y += 1.3;

    } else if (this.cameraMode === 1) {

      /* Close athlete view */

      desired.addScaledVector(

        direction,

        -distance * 0.6

      );

      desired.y += 2;

      target.addScaledVector(direction, 7);

      target.y += 1.1;

    } else if (this.cameraMode === 2) {

      /* TV side view */

      desired.addScaledVector(side, 12);

      desired.addScaledVector(direction, 5);

      desired.y += 5;

      target.y += 1;

    } else {

      /* Elevated drone view */

      desired.addScaledVector(direction, -13);

      desired.y += 23;

      target.addScaledVector(direction, 4);

    }


    if (

      !this.cameraInitialized ||

      this.settings.reducedMotion

    ) {

      this.camera.position.copy(desired);

      this.cameraInitialized = true;

    } else {

      this.camera.position.lerp(

        desired,

        1 - Math.exp(-5 * dt)

      );

    }


    this.camera.lookAt(target);

  }


  cycleCamera() {

    this.cameraMode =

      (this.cameraMode + 1) % 4;

    this.cameraInitialized = false;


    const labels = [

      '3인칭 카메라',

      '선수 근접 카메라',

      'TV 중계 카메라',

      '드론 카메라'

    ];

    this.api.toast(

      labels[this.cameraMode]

    );

  }


  /* =======================================================
     31. SCREEN RESIZE
  ======================================================= */

  resize() {

    if (!this.renderer || !this.camera) {

      return;

    }


    const width = this.dom.viewport.clientWidth;

    const height = this.dom.viewport.clientHeight;


    if (width < 1 || height < 1) {

      return;

    }


    this.camera.aspect = width / height;

    this.camera.updateProjectionMatrix();


    this.renderer.setSize(

      width,

      height,

      false

    );

  }


  /* =======================================================
     32. HUD INITIALIZATION
  ======================================================= */

  prepareHUD() {

    this.dom.raceHUD.hidden = false;

    this.dom.leaderboard.hidden = false;

    this.dom.skiButtons.hidden = false;

    this.dom.arcadePanel.hidden = true;

    this.dom.leaderboardBody.replaceChildren();


    const interact = document.getElementById(

      'touch-interact'

    );

    if (interact) {

      interact.hidden = true;

    }


    const prompt = document.getElementById(

      'interaction-prompt'

    );

    if (prompt) {

      prompt.hidden = true;

    }


    setText(

      'hud-location',

      this.mode === 'training'

        ? 'BWP TRAINING CENTER'

        : 'BWP SNOW ARENA'

    );

    setText('hud-clock', '10:00');

    setText('hud-weather', '☀ 맑음');


    this.mapCanvas = document.createElement(

      'canvas'

    );

    this.mapCanvas.width = 256;

    this.mapCanvas.height = 256;

    this.mapCanvas.setAttribute(

      'aria-label',

      '현재 경기 코스 및 선수 위치'

    );


    this.dom.minimap.replaceChildren(

      this.mapCanvas

    );

  }


  /* =======================================================
     33. HUD UPDATE
  ======================================================= */

  updateHUD() {

    if (!this.player) {

      return;

    }


    const ranked = rankAthletes(

      this.athletes

    );

    const player = this.player;

    const rank = ranked.indexOf(player) + 1;

    const leader = ranked[0];


    setText(

      'hud-rank',

      `${rank}/${ranked.length}`

    );

    setText(

      'hud-time',

      formatTime(this.elapsed)

    );

    setText(

      'hud-speed',

      (player.speed * 3.6).toFixed(1)

    );

    setText(

      'hud-lap',

      `${player.lap}/${this.laps}`

    );

    setText(

      'hud-technique',

      TECHNIQUES[player.technique]?.name ||

        'GLIDE'

    );

    setText(

      'hud-heart-rate',

      Math.round(player.heartRate)

    );

    setText(

      'hud-distance',

      `${Math.max(

        0,

        this.totalDistance - player.distance

      ).toFixed(0)} m`

    );


    const estimatedGap =

      Math.max(

        0,

        leader.distance - player.distance

      ) / Math.max(leader.speed, 1);


    setText(

      'hud-gap',

      rank === 1

        ? 'LEADER'

        : `≈ +${estimatedGap.toFixed(1)}s`

    );


    const stamina = document.getElementById(

      'hud-stamina'

    );

    if (stamina) {

      stamina.value = player.stamina;

    }


    this.updateLeaderboard(ranked);

    this.drawMinimap(this.mapCanvas);

  }


  /* =======================================================
     34. LIVE LEADERBOARD
  ======================================================= */

  updateLeaderboard(ranked) {

    const fragment =

      document.createDocumentFragment();

    const leader = ranked[0];


    ranked.forEach((athlete, index) => {

      const row = document.createElement('tr');

      if (athlete.player) {

        row.className = 'is-player';

        row.dataset.self = 'true';

      }


      const gap = Math.max(

        0,

        leader.distance - athlete.distance

      ) / Math.max(leader.speed, 1);


      const gapText = index === 0

        ? formatTime(this.elapsed)

        : `≈ +${gap.toFixed(1)}`;


      row.append(

        element('td', index + 1),

        element(

          'td',

          `${athlete.country} ${athlete.name}`

        ),

        element('td', gapText)

      );

      fragment.append(row);

    });


    this.dom.leaderboardBody.replaceChildren(

      fragment

    );

  }


  /* =======================================================
     35. MINIMAP
  ======================================================= */

  drawMinimap(canvas) {

    if (!canvas || !this.course) {

      return;

    }


    const ctx = canvas.getContext('2d');

    if (!ctx) {

      return;

    }


    const width = canvas.width;

    const height = canvas.height;

    const scale = Math.min(width, height) / 300;


    const project = point => ({

      x: width / 2 + point.x * scale,

      y: height / 2 + point.z * scale

    });


    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#0a1b2f';

    ctx.fillRect(0, 0, width, height);


    /* Course outline */

    ctx.beginPath();

    this.course.samples.forEach((point, i) => {

      const p = project(point);

      if (i === 0) {

        ctx.moveTo(p.x, p.y);

      } else {

        ctx.lineTo(p.x, p.y);

      }

    });

    ctx.closePath();

    ctx.lineWidth = 7;

    ctx.strokeStyle = '#9edaf5';

    ctx.stroke();


    /* Athlete markers */

    for (const athlete of this.athletes) {

      const p = project(

        athlete.model.position

      );

      ctx.beginPath();

      ctx.arc(

        p.x,

        p.y,

        athlete.player ? 6 : 3,

        0,

        Math.PI * 2

      );

      ctx.fillStyle = athlete.player

        ? '#ffd44d'

        : '#ffffff';

      ctx.fill();

    }


    /* North indicator */

    ctx.fillStyle = '#d6ebff';

    ctx.font = 'bold 15px sans-serif';

    ctx.fillText('N', width / 2 - 5, 20);

  }


  /* =======================================================
     36. FULL COURSE MAP
  ======================================================= */

  openMap() {

    if (!this.course) {

      return;

    }

    this.input?.reset?.();

    const panel = element('div');

    const canvas = document.createElement(

      'canvas'

    );

    canvas.width = 420;

    canvas.height = 420;

    canvas.style.width = '100%';

    canvas.style.maxWidth = '420px';

    canvas.style.margin = 'auto';

    canvas.style.borderRadius = '12px';


    panel.append(

      element(

        'p',

        `코스 길이: ${Math.round(

          this.course.length

        )}m · ${this.laps} LAP`

      ),

      canvas,

      element('p', '노란색: 플레이어 · 흰색: AI')

    );


    this.drawMinimap(canvas);

    this.api.openDialog(

      'BWP COURSE MAP',

      panel

    );

  }


  /* =======================================================
     37. PAUSE MENU
  ======================================================= */

  openPauseMenu() {

    this.input?.reset?.();

    this.paused = true;

    const panel = element(

      'div',

      '',

      'settings-grid'

    );


    const resume = element(

      'button',

      '경기 계속하기'

    );

    resume.type = 'button';

    resume.dataset.action = 'close-dialog';


    const map = element(

      'button',

      '코스 지도'

    );

    map.type = 'button';

    map.dataset.action = 'map';


    const settings = element(

      'button',

      '게임 설정'

    );

    settings.type = 'button';

    settings.dataset.action = 'settings';


    const restart = element(

      'button',

      '경기 다시 시작'

    );

    restart.type = 'button';

    restart.dataset.action = 'restart-race';


    const menu = element(

      'button',

      '메인 메뉴'

    );

    menu.type = 'button';

    menu.dataset.action = 'menu';


    panel.append(

      resume,

      map,

      settings,

      restart,

      menu

    );


    this.api.openDialog(

      'GAME PAUSED',

      panel

    );

  }


  /* =======================================================
     38. FINISH RACE
  ======================================================= */

  finishRace() {

    this.setPhase('finished');

    this.stopLoop();

    this.input?.reset?.();

    this.updateHUD();


    const ranked = rankAthletes(

      this.athletes

    );


    this.lastResults = {

      mode: this.mode,

      distance: this.totalDistance,

      elapsed: this.elapsed,

      playerRank:

        ranked.indexOf(this.player) + 1,

      lapTimes: [...this.player.lapTimes],

      athletes: ranked.map((athlete, index) => ({

        rank: index + 1,

        name: athlete.name,

        country: athlete.country,

        player: athlete.player,

        distance: athlete.distance,

        finishTime: athlete.finishTime

      }))

    };


    this.renderResults();

    this.api.showScreen('results');

    this.api.toast(

      'FINISH! 경기가 종료되었습니다.',

      'success'

    );

  }


  /* =======================================================
     39. RESULTS SCREEN
  ======================================================= */

  renderResults() {

    const result = this.lastResults;

    const root = this.dom.resultsContent;

    if (!result) {

      return;

    }


    root.replaceChildren();


    const heading = element(

      'h2',

      this.mode === 'training'

        ? 'TRAINING COMPLETE'

        : 'RACE RESULTS'

    );


    const stats = element(

      'div',

      '',

      'stat-grid'

    );


    const summary = [

      ['순위', `${result.playerRank}위`],

      ['경기 기록', formatTime(result.elapsed)],

      [

        '경기 거리',

        `${(result.distance / 1000).toFixed(2)}km`

      ]

    ];


    for (const [label, value] of summary) {

      const card = element(

        'article',

        '',

        'stat-card'

      );

      card.append(

        element('p', label, 'muted'),

        element('strong', value, 'stat-value')

      );

      stats.append(card);

    }


    const tableWrapper = element(

      'div',

      '',

      'table-scroll'

    );


    const table = document.createElement('table');

    const head = table.createTHead();

    const header = head.insertRow();


    for (const title of [

      '순위',

      '선수',

      '경기 기록',

      '상태'

    ]) {

      header.append(element('th', title));

    }


    const body = table.createTBody();


    for (const athlete of result.athletes) {

      const row = body.insertRow();

      if (athlete.player) {

        row.className = 'is-player';

      }


      row.append(

        element('td', athlete.rank),

        element(

          'td',

          `${athlete.country} ${athlete.name}`

        ),

        element(

          'td',

          athlete.finishTime === null

            ? '—'

            : formatTime(athlete.finishTime)

        ),

        element(

          'td',

          athlete.finishTime === null

            ? '주행 중'

            : 'FINISH'

        )

      );

    }


    tableWrapper.append(table);


    root.append(

      heading,

      stats,

      element(

        'p',

        '플레이어 결승 통과 시점의 잠정 순위입니다.',

        'muted'

      ),

      tableWrapper

    );


    const actions = document.querySelector(

      '#screen-results .result-actions'

    );


    if (actions) {

      const retry = actions.querySelector(

        '[data-action="continue-world"]'

      );

      if (retry) {

        retry.textContent = '다시 경기';

      }


      for (const action of [

        'ceremony',

        'replay'

      ]) {

        const button = actions.querySelector(

          `[data-action="${action}"]`

        );

        if (button) {

          button.disabled = true;

        }

      }


      if (!actions.querySelector(

        '[data-action="menu"]'

      )) {

        const menu = element(

          'button',

          '메인 메뉴'

        );

        menu.type = 'button';

        menu.dataset.action = 'menu';

        actions.append(menu);

      }

    }

  }


  /* =======================================================
     40. BASIC RACE REPORT
  ======================================================= */

  openRecords() {

    if (!this.lastResults) {

      return false;

    }


    const result = this.lastResults;

    const panel = element('div');

    const average =

      result.distance /

      Math.max(result.elapsed, 0.01) *

      3.6;


    panel.append(

      element('h3', '경기 분석'),

      element(

        'p',

        `평균 게임 속도: ${average.toFixed(1)} km/h`

      ),

      element(

        'p',

        `총 경기 기록: ${formatTime(result.elapsed)}`

      )

    );


    result.lapTimes.forEach((time, index) => {

      panel.append(

        element(

          'p',

          `LAP ${index + 1}: ${formatTime(time)}`,

          'stat-card'

        )

      );

    });


    this.api.openDialog(

      'BWP RACE ANALYSIS',

      panel

    );

    return true;

  }


  /* =======================================================
     41. GLOBAL ACTION ROUTER
  ======================================================= */

  async handleAction(action, context = {}) {

    switch (action) {

      case 'menu':

        this.endSession();

        return true;


      case 'pause':

        this.openPauseMenu();

        return true;


      case 'camera':

        this.cycleCamera();

        return true;


      case 'map':

        this.openMap();

        return true;


      case 'restart-race':

      case 'continue-world':

        if (!this.mode) {

          return false;

        }

        this.api.closeDialog();

        await this.startMode(this.mode);

        return true;


      case 'records':

        return this.openRecords();


      case 'phone':

        this.api.toast(

          '스마트폰 및 자유생활 시스템은 추후 연결됩니다.',

          'info'

        );

        return true;


      case 'hub':

        return false;


      case 'ceremony':

      case 'replay':

      case 'arcade-input':

      case 'arcade-next':

        return false;


      default:

        return false;

    }

  }


  /* =======================================================
     42. SETTINGS SYNCHRONIZATION
  ======================================================= */

  applySettings(settings) {

    this.settings = {

      ...this.settings,

      ...settings

    };

    this.configureRenderer();

    this.input?.applySettings?.(

      this.settings

    );

  }


  /* =======================================================
     43. DEVICE SYNCHRONIZATION
  ======================================================= */

  onDeviceChange(device) {

    this.device = device;

    this.configureRenderer();

    this.input?.reset?.();

  }


  /* =======================================================
     44. VISIBILITY MANAGEMENT
  ======================================================= */

  onVisibilityChange(hidden) {

    this.hidden = Boolean(hidden);

    this.lastFrameTime = null;

    this.accumulator = 0;

    this.input?.reset?.();

  }


  /* =======================================================
     45. DEBUG INFORMATION
  ======================================================= */

  getDebugInfo() {

    return {

      version: ENGINE.version,

      mode: this.mode,

      phase: this.phase,

      running: this.running,

      paused: this.paused,

      device: this.device.type,

      athletes: this.athletes.length,

      elapsed: this.elapsed,

      loadedModules: [

        ...this.modules.keys()

      ],

      rendering: this.renderer

        ? {

          calls:

            this.renderer.info.render.calls,

          triangles:

            this.renderer.info.render.triangles,

          geometries:

            this.renderer.info.memory.geometries,

          textures:

            this.renderer.info.memory.textures

        }

        : null

    };

  }


  /* =======================================================
     46. SESSION CLEANUP
  ======================================================= */

  endSession() {

    this.stopLoop();

    this.input?.dispose?.();

    this.input = null;

    disposeScene(this.scene);

    this.scene = null;

    this.camera = null;

    this.sun = null;

    this.course = null;

    this.player = null;

    this.athletes = [];

    this.mapCanvas = null;

    this.paused = false;

    this.accumulator = 0;

    this.cameraInitialized = false;


    this.dom.minimap.replaceChildren();

    this.dom.leaderboardBody.replaceChildren();

    this.dom.raceHUD.hidden = true;

    this.dom.leaderboard.hidden = true;

    this.dom.skiButtons.hidden = true;

    this.dom.arcadePanel.hidden = true;


    const countdown = document.getElementById(

      'countdown'

    );

    if (countdown) {

      countdown.hidden = true;

    }

    this.setPhase('idle');

  }


  /* =======================================================
     47. ENGINE DISPOSAL
  ======================================================= */

  dispose() {

    this.endSession();

    this.abortController.abort();

    if (this.renderer) {

      this.renderer.dispose();

      this.renderer = null;

    }

    this.modules.clear();

  }

}


/* =========================================================
   48. PUBLIC GAME ENGINE FACTORY

   Connected to core/main.js
========================================================= */

export async function createGame(api) {

  if (

    !api ||

    typeof api.showScreen !== 'function' ||

    typeof api.getSettings !== 'function' ||

    !api.dom?.canvas

  ) {

    throw new Error(

      'BWP application interface is invalid.'

    );

  }


  const game = new BWPGame(api);


  return {

    initialize:

      () => game.initialize(),

    supportsMode:

      modeId => game.supportsMode(modeId),

    startMode:

      modeId => game.startMode(modeId),

    hasSave:

      () => game.hasSave(),

    resume:

      () => game.resume(),

    applySettings:

      settings => game.applySettings(settings),

    handleAction:

      (action, context) =>

        game.handleAction(action, context),

    onDeviceChange:

      device => game.onDeviceChange(device),

    onVisibilityChange:

      hidden => game.onVisibilityChange(hidden),

    getDebugInfo:

      () => game.getDebugInfo(),

    dispose:

      () => game.dispose()

  };

}


/* =========================================================
   BIATHLON WORLD PRO

   BECOME A LEGEND.
   LIVE YOUR STORY.

   END OF FILE 07 / 37
========================================================= */
