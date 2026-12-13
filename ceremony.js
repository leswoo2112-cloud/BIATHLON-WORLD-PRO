
/* =========================================================
   BIATHLON WORLD PRO
   FILE 29 / 37 — presentation/ceremony.js
   PROFESSIONAL CEREMONY SYSTEM PRO
   VERSION: 0.8.0

   INDEPENDENT 3D CEREMONY SCENE
   GOLD / SILVER / BRONZE MEDALS
   NATIONAL FLAG ANIMATION
   ORIGINAL CEREMONY MUSIC
   TROPHIES / CRYSTAL GLOBES
   CROWD / CONFETTI / LIGHTING
   ATHLETE ENTRANCE ANIMATION
   CINEMATIC CAMERA SYSTEM
   WINNER INTERVIEWS
   AWARD CABINET / HALL OF FAME
   CAREER / SEASON / ROSTER INTEGRATION
   SAVE / RESTORE / AUTOSAVE

   All ceremonies are fictional game presentations.
   Official career awards remain owned by career.js
   and season.js.
========================================================= */

import * as THREE from 'three';


/* =========================================================
   01. CONFIGURATION
========================================================= */

export const CEREMONY_CONFIG = Object.freeze({
  version: '0.8.0',
  title: 'BWP VICTORY CEREMONY',
  maximumHistory: 120,
  maximumInterviews: 100,
  maximumPodiumTeams: 12,
  maximumAwards: 2000,
  maximumProcessedRaces: 5000,
  autosaveDelay: 1800,
  defaultQuality: 'high',
  defaultCamera: 'auto',
  defaultVolume: 0.45,
  playbackSpeeds: [0.5, 1, 1.5, 2, 4],
  automaticStart: false
});

export const CEREMONY_PHASES = Object.freeze([
  {
    id: 'intro',
    name: '시상식 소개',
    duration: 4
  },
  {
    id: 'entrance',
    name: '입상 선수 등장',
    duration: 7
  },
  {
    id: 'medals',
    name: '메달 및 트로피 수여',
    duration: 7
  },
  {
    id: 'flags',
    name: '국기 게양',
    duration: 8
  },
  {
    id: 'celebration',
    name: '우승 세리머니',
    duration: 6
  },
  {
    id: 'interview',
    name: '우승 인터뷰',
    duration: null
  },
  {
    id: 'summary',
    name: '시상식 결과',
    duration: null
  }
]);

export const CEREMONY_CAMERAS = Object.freeze({
  auto: '자동 시상식 카메라',
  wide: '전체 시상대',
  winner: '우승 선수',
  silver: '은메달 선수',
  bronze: '동메달 선수',
  flags: '국기 게양',
  orbit: '회전 카메라',
  aerial: '항공 카메라',
  audience: '관중석 카메라',
  trophy: '트로피 근접'
});

export const CEREMONY_QUALITY = Object.freeze({
  low: {
    spectators: 120,
    confetti: 100,
    pixelRatio: 1,
    shadows: false
  },
  medium: {
    spectators: 300,
    confetti: 250,
    pixelRatio: 1.25,
    shadows: false
  },
  high: {
    spectators: 650,
    confetti: 500,
    pixelRatio: 1.5,
    shadows: true
  },
  ultra: {
    spectators: 1100,
    confetti: 1000,
    pixelRatio: 2,
    shadows: true
  },
  cinematic: {
    spectators: 1600,
    confetti: 1500,
    pixelRatio: 2,
    shadows: true
  }
});


/* =========================================================
   02. MEDALS AND TROPHIES
========================================================= */

export const CEREMONY_MEDALS = Object.freeze({
  gold: {
    rank: 1,
    name: '금메달',
    color: 0xe9b83e,
    ribbon: 0x235b9c,
    height: 1.5
  },
  silver: {
    rank: 2,
    name: '은메달',
    color: 0xc9d4df,
    ribbon: 0x235b9c,
    height: 1.05
  },
  bronze: {
    rank: 3,
    name: '동메달',
    color: 0xb8794c,
    ribbon: 0x235b9c,
    height: 0.7
  }
});

export const CEREMONY_TROPHIES = Object.freeze({
  champion: {
    name: '대회 우승컵',
    color: 0xe8bd57,
    type: 'cup'
  },
  worldChampion: {
    name: '세계 챔피언 트로피',
    color: 0xe9c56b,
    type: 'cup'
  },
  winterGames: {
    name: '동계 종합대회 트로피',
    color: 0xdce9f5,
    type: 'cup'
  },
  overallGlobe: {
    name: '종합 크리스털 글로브',
    color: 0xb4e7ff,
    type: 'globe'
  },
  sprintGlobe: {
    name: '스프린트 크리스털 글로브',
    color: 0xa6d5ff,
    type: 'globe'
  },
  individualGlobe: {
    name: '개인 경기 크리스털 글로브',
    color: 0xd4e7ff,
    type: 'globe'
  },
  pursuitGlobe: {
    name: '추적 경기 크리스털 글로브',
    color: 0xc2d9ff,
    type: 'globe'
  },
  massStartGlobe: {
    name: '동시 출발 크리스털 글로브',
    color: 0xb3f3ed,
    type: 'globe'
  },
  nationCup: {
    name: '국가 종합 우승컵',
    color: 0xe4c775,
    type: 'cup'
  },
  juniorChampion: {
    name: '주니어 챔피언 트로피',
    color: 0xd6e6f2,
    type: 'cup'
  },
  legacy: {
    name: '커리어 레거시 트로피',
    color: 0xe3ca8d,
    type: 'cup'
  }
});


/* =========================================================
   03. NATIONAL FLAG DATABASE
========================================================= */

export const CEREMONY_COUNTRIES = Object.freeze({
  KOR: {name:'대한민국', flag:'🇰🇷', primary:0xffffff, secondary:0x24578f},
  CHN: {name:'중국', flag:'🇨🇳', primary:0xb72d38, secondary:0xe8bc4e},
  JPN: {name:'일본', flag:'🇯🇵', primary:0xf3f4f5, secondary:0xb92e43},
  KAZ: {name:'카자흐스탄', flag:'🇰🇿', primary:0x45bbd3, secondary:0xf1cd62},
  NOR: {name:'노르웨이', flag:'🇳🇴', primary:0xb72f3c, secondary:0x243d67},
  SWE: {name:'스웨덴', flag:'🇸🇪', primary:0x265d9e, secondary:0xe7bd43},
  FIN: {name:'핀란드', flag:'🇫🇮', primary:0xf1f4fa, secondary:0x285699},
  FRA: {name:'프랑스', flag:'🇫🇷', primary:0x284a82, secondary:0xf3f5fa},
  GER: {name:'독일', flag:'🇩🇪', primary:0x30343d, secondary:0xe9b64f},
  ITA: {name:'이탈리아', flag:'🇮🇹', primary:0x2d865f, secondary:0xf0f2f2},
  AUT: {name:'오스트리아', flag:'🇦🇹', primary:0xb82f43, secondary:0xf4f5fa},
  SUI: {name:'스위스', flag:'🇨🇭', primary:0xb7293a, secondary:0xffffff},
  BEL: {name:'벨기에', flag:'🇧🇪', primary:0x34373f, secondary:0xe6c04e},
  CZE: {name:'체코', flag:'🇨🇿', primary:0x375c99, secondary:0xe6ebf2},
  POL: {name:'폴란드', flag:'🇵🇱', primary:0xf1f3f7, secondary:0xc53d59},
  UKR: {name:'우크라이나', flag:'🇺🇦', primary:0x3675c1, secondary:0xefcd4e},
  SLO: {name:'슬로베니아', flag:'🇸🇮', primary:0xf2f3f5, secondary:0x3865a1},
  SVK: {name:'슬로바키아', flag:'🇸🇰', primary:0xe8eff8, secondary:0x2c5ca2},
  ROU: {name:'루마니아', flag:'🇷🇴', primary:0x365caa, secondary:0xe7c449},
  EST: {name:'에스토니아', flag:'🇪🇪', primary:0x4b91ce, secondary:0x242c3a},
  LAT: {name:'라트비아', flag:'🇱🇻', primary:0x913d50, secondary:0xf2f4f7},
  LTU: {name:'리투아니아', flag:'🇱🇹', primary:0xe7bf4c, secondary:0x38845a},
  USA: {name:'미국', flag:'🇺🇸', primary:0x365783, secondary:0xc13d50},
  CAN: {name:'캐나다', flag:'🇨🇦', primary:0xbd3546, secondary:0xffffff},
  AUS: {name:'호주', flag:'🇦🇺', primary:0x294a7a, secondary:0xd0b75a}
});


/* =========================================================
   04. WINNER INTERVIEW DATABASE
========================================================= */

export const CEREMONY_INTERVIEWS = Object.freeze([
  {
    id: 'victory',
    question: '오늘 경기에서 우승한 소감은 어떠신가요?',
    answers: [
      '정말 기쁩니다. 지금까지 쌓아온 경험이 좋은 결과로 이어졌습니다.',
      '좋은 결과를 얻었지만 아직 성장할 부분이 많다고 생각합니다.',
      '함께한 팀원들과 지도자들에게 감사의 마음을 전하고 싶습니다.'
    ]
  },
  {
    id: 'competition',
    question: '이번 게임 경기에서 가장 기억에 남는 순간은 무엇인가요?',
    answers: [
      '결승선을 통과하고 최종 순위를 확인한 순간입니다.',
      '끝까지 다른 선수들과 경쟁했던 순간이 기억에 남습니다.',
      '마지막 구간에서 순위가 결정되는 순간이 가장 기억에 남습니다.'
    ]
  },
  {
    id: 'team',
    question: '소속팀과 응원해준 팬들에게 전하고 싶은 말이 있나요?',
    answers: [
      '항상 응원해주셔서 감사합니다.',
      '팀원 모두와 이 기쁨을 함께하고 싶습니다.',
      '앞으로도 좋은 스포츠맨십을 보여드리겠습니다.'
    ]
  },
  {
    id: 'future',
    question: '다음 시즌의 목표는 무엇인가요?',
    answers: [
      '꾸준한 경기력으로 더 높은 순위에 도전하고 싶습니다.',
      '새로운 대회에서 다양한 경험을 쌓고 싶습니다.',
      '좋은 결과뿐 아니라 더 즐거운 선수 커리어를 만들고 싶습니다.'
    ]
  }
]);


/* =========================================================
   05. UTILITIES
========================================================= */

const own = (object, key) =>
  Object.hasOwn(object, key);

const arr = value =>
  Array.isArray(value) ? value : [];

const rowsOf = value =>
  Array.isArray(value) ? value : arr(value?.rows);

const clone = value =>
  value == null
    ? value
    : JSON.parse(JSON.stringify(value));

const number = (value, fallback = 0) => {
  if (value == null || value === '') return fallback;

  const result = Number(value);

  return Number.isFinite(result) ? result : fallback;
};

const optionalNumber = value =>
  value == null || value === '' ||
  !Number.isFinite(Number(value))
    ? null
    : Number(value);

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, number(value, min)));

const text = (value, maximum = 150) =>
  String(value ?? '').trim().slice(0, maximum);

const esc = value =>
  String(value ?? '').replace(
    /[&<>"']/g,
    character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]
  );

const smooth = value => {
  const t = clamp(value, 0, 1);

  return t * t * (3 - 2 * t);
};

function call(target, method, ...args) {
  if (typeof target?.[method] !== 'function') {
    return undefined;
  }

  try {
    return target[method](...args);

  } catch (error) {
    console.warn('[BWP CEREMONY]', method, error);
    return undefined;
  }
}

function makeId(prefix) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
}

function pushLimited(array, value, maximum) {
  array.push(value);

  if (array.length > maximum) {
    array.splice(0, array.length - maximum);
  }
}

function hash(value) {
  let state = 2166136261;

  for (const character of String(value)) {
    state ^= character.charCodeAt(0);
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

function country(code) {
  return CEREMONY_COUNTRIES[code] || {
    name: code || 'BWP',
    flag: '🌐',
    primary: 0x426b94,
    secondary: 0xe9eff5
  };
}

function medalType(rank) {
  return ({
    1:'gold',
    2:'silver',
    3:'bronze'
  })[rank] || null;
}

function formatTime(seconds) {
  const value = optionalNumber(seconds);

  if (value == null || value < 0) {
    return '—';
  }

  const tenths = Math.round(value * 10);

  const minutes = Math.floor(tenths / 600);

  const remaining = Math.floor(
    tenths % 600 / 10
  );

  return `${minutes}:${String(remaining).padStart(2,'0')}.${tenths%10}`;
}

function button(label, action, data = {}) {
  const attributes = Object.entries(data)
    .filter(([key]) => /^[a-z][a-z0-9-]*$/.test(key))
    .map(([key,value]) =>
      `data-${key}="${esc(value)}"`
    ).join(' ');

  return `
    <button type="button"
      data-ceremony-action="${esc(action)}"
      ${attributes}
    >${esc(label)}</button>
  `;
}


/* =========================================================
   06. FINAL RACE RESULT NORMALIZATION

   Uses official rank values from the race engine.
   Tied ranks are retained.
   No career reward is granted here.
========================================================= */

export function normalizeCeremonyResult(
  result = {},
  context = {}
) {
  const raceId = text(
    result.raceId || result.id,
    180
  );

  if (!raceId) return null;

  const source = arr(result.rows);

  const seen = new Set();

  const podium = source
    .filter(row => {
      const rank = Number(row.rank);

      return Number.isInteger(rank) &&
        rank >= 1 &&
        rank <= 3 &&
        (!row.status || row.status === 'finished');
    })
    .sort((a,b) => Number(a.rank)-Number(b.rank))
    .filter(row => {
      const id = text(row.id || row.athleteId);

      if (!id || seen.has(id)) return false;

      seen.add(id);
      return true;
    })
    .slice(0,CEREMONY_CONFIG.maximumPodiumTeams)
    .map(row => ({
      id: text(row.id || row.athleteId),
      name: text(row.name || 'BWP Athlete',80),
      country: text(row.country,3),
      rank: Number(row.rank),
      medal: medalType(Number(row.rank)),
      player: Boolean(row.player),
      time: optionalNumber(
        row.officialTime ??
        row.adjustedTime ??
        row.finishTime
      ),
      members: arr(row.members).slice(0,8)
        .map(member => ({
          id: text(member?.id || ''),
          name: text(
            member?.name ||
            (typeof member === 'string' ? member : ''),
            80
          )
        }))
    }));

  if (!podium.some(row => row.rank === 1)) {
    return null;
  }

  return {
    id: `ceremony:${raceId}`,
    raceId,
    kind: 'race',
    eventName: text(
      result.eventName || 'BWP WINTER CUP',
      120
    ),
    format: text(result.format || 'sprint',40),
    season: number(
      result.season,
      context.year || 2027
    ),
    venueId: text(context.venue?.id || ''),
    venueName: text(
      context.venue?.name ||
      result.courseName ||
      'BWP CEREMONY ARENA',
      100
    ),
    podium,
    playerRank: optionalNumber(
      source.find(row => row.player)?.rank ??
      result.rank
    ),
    trophyType: 'champion',
    seen: false,
    skipped: false,
    completedAt: null,
    createdAt: Date.now(),
    fictional: true
  };
}


/* =========================================================
   07. THREE.JS MODEL UTILITIES
========================================================= */

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.6,
    ...options
  });
}

function mesh(
  parent,
  geometry,
  mat,
  x = 0,
  y = 0,
  z = 0
) {
  const object = new THREE.Mesh(geometry, mat);

  object.position.set(x,y,z);

  object.castShadow = true;
  object.receiveShadow = true;

  parent.add(object);

  return object;
}

function box(parent,w,h,d,mat,x=0,y=0,z=0) {
  return mesh(
    parent,
    new THREE.BoxGeometry(w,h,d),
    mat,x,y,z
  );
}

function cylinder(
  parent,
  top,
  bottom,
  height,
  mat,
  x=0,y=0,z=0
) {
  return mesh(
    parent,
    new THREE.CylinderGeometry(
      top,bottom,height,24
    ),
    mat,x,y,z
  );
}

function createTextTexture(value, options = {}) {
  const canvas = document.createElement('canvas');

  canvas.width = options.width || 1024;
  canvas.height = options.height || 256;

  const context = canvas.getContext('2d');

  if (!context) return null;

  context.fillStyle = options.background || '#102a46';

  context.fillRect(
    0,0,canvas.width,canvas.height
  );

  context.fillStyle = options.color || '#ffffff';

  context.textAlign = 'center';
  context.textBaseline = 'middle';

  context.font =
    `bold ${options.fontSize || 72}px sans-serif`;

  context.fillText(
    String(value),
    canvas.width/2,
    canvas.height/2,
    canvas.width-40
  );

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

function sign(
  parent,
  label,
  width,
  height,
  x,y,z,
  options = {}
) {
  const texture = createTextTexture(label,options);

  if (!texture) return null;

  const object = new THREE.Mesh(
    new THREE.PlaneGeometry(width,height),
    new THREE.MeshBasicMaterial({
      map:texture,
      side:THREE.DoubleSide
    })
  );

  object.position.set(x,y,z);

  parent.add(object);

  return object;
}

function disposeScene(root) {
  if (!root) return;

  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  root.traverse(object => {
    if (object.geometry) {
      geometries.add(object.geometry);
    }

    const list = Array.isArray(object.material)
      ? object.material
      : object.material ? [object.material] : [];

    for (const mat of list) {
      materials.add(mat);

      for (const value of Object.values(mat)) {
        if (value?.isTexture) textures.add(value);
      }
    }
  });

  geometries.forEach(item => item.dispose());
  materials.forEach(item => item.dispose());
  textures.forEach(item => item.dispose());

  root.clear();
}


/* =========================================================
   08. 3D MEDAL FACTORY
========================================================= */

export function createCeremonyMedal(type = 'gold') {
  const definition =
    CEREMONY_MEDALS[type] ||
    CEREMONY_MEDALS.gold;

  const group = new THREE.Group();

  group.name = `BWP Medal: ${type}`;

  const metal = material(definition.color,{
    metalness:0.9,
    roughness:0.23
  });

  const disk = cylinder(
    group,
    0.18,0.18,0.045,
    metal
  );

  disk.rotation.x = Math.PI/2;

  mesh(
    group,
    new THREE.TorusGeometry(
      0.155,0.012,8,48
    ),
    metal,
    0,0,0.028
  );

  const ribbon = material(
    definition.ribbon,
    {roughness:0.95}
  );

  const left = box(
    group,
    0.065,0.42,0.025,
    ribbon,
    -0.09,0.24,-0.005
  );

  left.rotation.z = -0.38;

  const right = box(
    group,
    0.065,0.42,0.025,
    ribbon,
    0.09,0.24,-0.005
  );

  right.rotation.z = 0.38;

  if (typeof document !== 'undefined') {
    sign(
      group,
      String(definition.rank),
      0.21,0.21,
      0,0,0.03,
      {
        width:256,
        height:256,
        background:'#253c51',
        fontSize:145
      }
    );
  }

  return group;
}


/* =========================================================
   09. 3D TROPHY / CRYSTAL GLOBE FACTORY
========================================================= */

export function createCeremonyTrophy(
  type = 'champion'
) {
  const definition =
    CEREMONY_TROPHIES[type] ||
    CEREMONY_TROPHIES.champion;

  const group = new THREE.Group();

  group.name = `BWP Trophy: ${type}`;

  const base = material(0x152b43,{
    metalness:0.45,
    roughness:0.3
  });

  const metal = material(definition.color,{
    metalness:0.82,
    roughness:0.19
  });

  box(
    group,
    0.9,0.18,0.75,
    base,
    0,0.09,0
  );

  cylinder(
    group,
    0.29,0.38,0.15,
    metal,
    0,0.25,0
  );

  if (definition.type === 'globe') {
    cylinder(
      group,
      0.13,0.28,0.4,
      metal,
      0,0.52,0
    );

    const crystal = new THREE.MeshPhysicalMaterial({
      color:definition.color,
      transparent:true,
      opacity:0.82,
      roughness:0.12,
      metalness:0.12,
      clearcoat:1,
      clearcoatRoughness:0.08
    });

    mesh(
      group,
      new THREE.IcosahedronGeometry(0.54,2),
      crystal,
      0,1.08,0
    );

    const ring = mesh(
      group,
      new THREE.TorusGeometry(
        0.55,0.025,12,64
      ),
      metal,
      0,1.08,0
    );

    ring.rotation.x = Math.PI/2.5;

    const ring2 = ring.clone();

    ring2.rotation.y = Math.PI/2;

    group.add(ring2);

  } else {
    cylinder(
      group,
      0.13,0.2,0.43,
      metal,
      0,0.52,0
    );

    const profile = [
      new THREE.Vector2(0.12,0),
      new THREE.Vector2(0.22,0.15),
      new THREE.Vector2(0.38,0.38),
      new THREE.Vector2(0.43,0.60),
      new THREE.Vector2(0.39,0.62),
      new THREE.Vector2(0.34,0.38),
      new THREE.Vector2(0.17,0.12),
      new THREE.Vector2(0.09,0)
    ];

    mesh(
      group,
      new THREE.LatheGeometry(profile,48),
      new THREE.MeshStandardMaterial({
        color:definition.color,
        metalness:0.85,
        roughness:0.2,
        side:THREE.DoubleSide
      }),
      0,0.72,0
    );

    for (const side of [-1,1]) {
      const handle = mesh(
        group,
        new THREE.TorusGeometry(
          0.26,0.045,10,32
        ),
        metal,
        side*0.39,1.06,0
      );

      handle.scale.x = 0.7;
    }
  }

  if (typeof document !== 'undefined') {
    sign(
      group,
      'BWP',
      0.53,0.12,
      0,0.10,0.381,
      {
        background:'#17283c',
        fontSize:88
      }
    );
  }

  return group;
}


/* =========================================================
   10. NATIONAL FLAG MODEL

   Optional licensed flag textures can be supplied
   through options.flagTextures.
   Default: country flag emoji with country code.
========================================================= */

function createFlagTexture(code, suppliedTextures) {
  const supplied = suppliedTextures?.[code];

  if (supplied?.isTexture) {
    const texture = supplied.clone();

    texture.needsUpdate = true;

    return texture;
  }

  const canvas = document.createElement('canvas');

  canvas.width = 512;
  canvas.height = 320;

  const ctx = canvas.getContext('2d');

  if (!ctx) return null;

  const data = country(code);

  ctx.fillStyle = '#f1f5fa';

  ctx.fillRect(0,0,512,320);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font =
    '190px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  ctx.fillText(
    data.flag,
    256,
    133,
    470
  );

  ctx.fillStyle = '#20374f';
  ctx.font = 'bold 35px sans-serif';

  ctx.fillText(code || 'BWP',256,282);

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

class CeremonyFlag {

  constructor(parent, code, position, textures) {
    this.group = new THREE.Group();

    this.group.position.copy(position);

    parent.add(this.group);

    this.poleHeight = 5.5;

    const metal = material(0xb5c5d3,{
      metalness:0.8,
      roughness:0.25
    });

    cylinder(
      this.group,
      0.055,0.075,this.poleHeight,
      metal,
      0,this.poleHeight/2,0
    );

    mesh(
      this.group,
      new THREE.SphereGeometry(0.1,12,8),
      metal,
      0,this.poleHeight,0
    );

    const geometry = new THREE.PlaneGeometry(
      1.8,1.12,22,12
    );

    geometry.translate(0.9,0,0);

    const texture = createFlagTexture(
      code,textures
    );

    this.flag = mesh(
      this.group,
      geometry,
      new THREE.MeshStandardMaterial({
        color:0xffffff,
        map:texture,
        side:THREE.DoubleSide,
        roughness:0.9
      }),
      0.07,1.0,0
    );

    this.flag.castShadow = false;

    this.basePositions =
      geometry.attributes.position.array.slice();

    this.raiseProgress = 0;
  }

  update(progress,time) {
    this.raiseProgress = smooth(progress);

    this.flag.position.y =
      1.0 + this.raiseProgress * 3.8;

    const attribute =
      this.flag.geometry.attributes.position;

    for (let index=0; index<attribute.count; index++) {
      const offset = index*3;

      const x = this.basePositions[offset];

      const y = this.basePositions[offset+1];

      const z =
        Math.sin(x*4.2-time*3+y*1.6) *
        0.10 *
        clamp(x/1.8,0,1);

      attribute.setXYZ(index,x,y,z);
    }

    attribute.needsUpdate = true;

    this.flag.geometry.computeVertexNormals();
  }
}


/* =========================================================
   11. FICTIONAL ATHLETE MODEL

   Lightweight ceremonial avatar.
   Does not modify the existing racing actor.
========================================================= */

class CeremonyAthlete {

  constructor(parent, row, destination) {
    this.row = row;

    this.destination = destination.clone();

    this.startPosition = destination.clone()
      .add(new THREE.Vector3(0,-destination.y,-7));

    this.group = new THREE.Group();

    this.group.name = `Ceremony Athlete ${row.id}`;

    this.group.position.copy(this.startPosition);

    parent.add(this.group);

    const national = country(row.country);

    const outfit = material(national.primary);

    const accent = material(national.secondary);

    const boots = material(0x263340);

    const skin = material(0xd8b394);

    this.body = new THREE.Group();

    this.group.add(this.body);

    mesh(
      this.body,
      new THREE.CapsuleGeometry(0.27,0.42,4,12),
      outfit,
      0,1.22,0
    );

    mesh(
      this.body,
      new THREE.SphereGeometry(0.205,18,14),
      skin,
      0,1.83,0
    );

    mesh(
      this.body,
      new THREE.SphereGeometry(
        0.225,18,12,0,Math.PI*2,0,Math.PI/2
      ),
      accent,
      0,1.87,0
    );

    this.arms = [];
    this.legs = [];

    for (const side of [-1,1]) {
      const arm = new THREE.Group();

      arm.position.set(side*0.32,1.45,0);

      this.body.add(arm);

      mesh(
        arm,
        new THREE.CapsuleGeometry(
          0.085,0.43,3,8
        ),
        outfit,
        0,-0.26,0
      );

      mesh(
        arm,
        new THREE.SphereGeometry(0.09,10,8),
        boots,
        0,-0.55,0
      );

      this.arms.push(arm);

      const leg = new THREE.Group();

      leg.position.set(side*0.145,0.86,0);

      this.body.add(leg);

      mesh(
        leg,
        new THREE.CapsuleGeometry(
          0.105,0.54,3,8
        ),
        accent,
        0,-0.31,0
      );

      box(
        leg,
        0.23,0.18,0.36,
        boots,
        0,-0.74,0.07
      );

      this.legs.push(leg);
    }

    box(
      this.body,
      0.46,0.32,0.035,
      material(0xf0f4f7),
      0,1.27,0.266
    );

    sign(
      this.body,
      row.country || 'BWP',
      0.39,0.22,
      0,1.27,0.29,
      {
        background:'#e5edf6',
        color:'#203b56',
        fontSize:120
      }
    );

    this.medal = createCeremonyMedal(
      row.medal || 'gold'
    );

    this.medal.position.set(
      0,1.15,0.31
    );

    this.medal.scale.setScalar(0.7);

    this.medal.visible = false;

    this.body.add(this.medal);

    this.group.visible = false;
  }

  update(phase,progress,time) {
    if (phase === 'intro') {
      this.group.visible = false;
      return;
    }

    this.group.visible = true;

    const entering = phase === 'entrance';

    const ratio = entering
      ? smooth(progress)
      : 1;

    this.group.position.lerpVectors(
      this.startPosition,
      this.destination,
      ratio
    );

    this.group.position.y =
      this.destination.y * ratio +
      (entering
        ? Math.abs(Math.sin(time*7))*0.035
        : 0);

    this.group.rotation.y =
      entering ? (1-ratio)*0.20 : 0;

    this.medal.visible = [
      'medals',
      'flags',
      'celebration',
      'interview',
      'summary'
    ].includes(phase);

    const cheering = phase === 'celebration';

    this.arms.forEach((arm,index) => {
      const side = index === 0 ? -1 : 1;

      arm.rotation.x = entering
        ? Math.sin(time*6+index*Math.PI)*0.35
        : 0;

      arm.rotation.z = cheering
        ? side*(2.15+Math.sin(time*4)*0.15)
        : side*0.10;
    });

    this.legs.forEach((leg,index) => {
      leg.rotation.x = entering
        ? Math.sin(time*6+index*Math.PI)*0.28
        : 0;
    });
  }
}


/* =========================================================
   12. PODIUM GEOMETRY
========================================================= */

function createPodium(parent,podium) {
  const stage = new THREE.Group();

  stage.name = 'BWP Victory Podium';

  parent.add(stage);

  const actors = [];

  const ordered = podium.slice().sort((a,b) => {
    const order = {2:0,1:1,3:2};

    return order[a.rank]-order[b.rank];
  });

  const width = 2.35;

  ordered.forEach((row,index) => {
    const definition =
      CEREMONY_MEDALS[row.medal];

    const x =
      (index-(ordered.length-1)/2)*width;

    const height = definition.height;

    const podiumMaterial = material(0x183958,{
      metalness:0.16,
      roughness:0.4
    });

    box(
      stage,
      width-0.08,height,2.1,
      podiumMaterial,
      x,height/2,0
    );

    box(
      stage,
      width-0.08,0.08,2.14,
      material(definition.color,{
        metalness:0.55,
        roughness:0.3
      }),
      x,height+0.04,0
    );

    sign(
      stage,
      `${row.rank}`,
      0.66,0.48,
      x,height/2,1.06,
      {fontSize:160}
    );

    sign(
      stage,
      row.name,
      width-0.2,0.28,
      x,0.16,1.065,
      {fontSize:85}
    );

    actors.push({
      row,
      destination:new THREE.Vector3(
        x,height+0.10,0
      )
    });
  });

  return {stage,actors};
}


/* =========================================================
   13. CROWD AND GRANDSTAND SYSTEM
========================================================= */

function createCrowd(parent, quality, seed) {
  const group = new THREE.Group();

  group.name = 'BWP Ceremony Crowd';

  parent.add(group);

  const random = randomGenerator(seed);

  const concrete = material(0x556d83);

  const seats = [];

  const rows = Math.max(
    4,
    Math.ceil(quality.spectators/100)
  );

  for (let row=0; row<rows; row++) {
    const y = 0.25+row*0.36;

    const z = -9-row*0.8;

    box(
      group,
      44,0.4,0.82,
      concrete,
      0,y,z
    );

    for (let index=0; index<68; index++) {
      seats.push({
        x:(index-33.5)*0.62,
        y:y+0.48,
        z
      });
    }
  }

  const count = Math.min(
    quality.spectators,
    seats.length
  );

  const bodies = new THREE.InstancedMesh(
    new THREE.CapsuleGeometry(
      0.15,0.43,2,6
    ),
    material(0xffffff),
    count
  );

  const heads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.12,7,6),
    material(0xd8b18e),
    count
  );

  const palette = [
    0x23496c,
    0x406f95,
    0xb53d4c,
    0xe1b651,
    0x39826a,
    0xe4edf5
  ];

  const dummy = new THREE.Object3D();

  for (let index=0; index<count; index++) {
    const seat = seats[
      Math.floor(index/count*seats.length)
    ];

    dummy.position.set(
      seat.x,seat.y,seat.z
    );

    dummy.updateMatrix();

    bodies.setMatrixAt(index,dummy.matrix);

    bodies.setColorAt(
      index,
      new THREE.Color(
        palette[Math.floor(random()*palette.length)]
      )
    );

    dummy.position.y += 0.44;

    dummy.updateMatrix();

    heads.setMatrixAt(index,dummy.matrix);
  }

  bodies.instanceMatrix.needsUpdate = true;

  heads.instanceMatrix.needsUpdate = true;

  if (bodies.instanceColor) {
    bodies.instanceColor.needsUpdate = true;
  }

  group.add(bodies,heads);

  return group;
}


/* =========================================================
   14. CONFETTI PARTICLE ENGINE
========================================================= */

class CeremonyConfetti {

  constructor(parent,count,seed) {
    this.count = count;

    this.random = randomGenerator(seed);

    this.positions = new Float32Array(count*3);

    this.velocities = new Float32Array(count*3);

    const colors = new Float32Array(count*3);

    const palette = [
      0xe6bd53,
      0xe5eef7,
      0x66b9ec,
      0x4c8bc3,
      0xe4d392
    ];

    for (let index=0; index<count; index++) {
      this.reset(index,true);

      const color = new THREE.Color(
        palette[index%palette.length]
      );

      colors.set(
        [color.r,color.g,color.b],
        index*3
      );
    }

    this.geometry = new THREE.BufferGeometry();

    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(this.positions,3)
    );

    this.geometry.setAttribute(
      'color',
      new THREE.BufferAttribute(colors,3)
    );

    this.points = new THREE.Points(
      this.geometry,
      new THREE.PointsMaterial({
        size:0.105,
        vertexColors:true,
        transparent:true,
        opacity:0.92,
        depthWrite:false
      })
    );

    this.points.visible = false;

    this.points.frustumCulled = false;

    parent.add(this.points);
  }

  reset(index,initial=false) {
    const offset = index*3;

    this.positions[offset] =
      (this.random()-0.5)*22;

    this.positions[offset+1] =
      initial ? this.random()*12+3 : 15;

    this.positions[offset+2] =
      (this.random()-0.5)*12;

    this.velocities[offset] =
      (this.random()-0.5)*0.8;

    this.velocities[offset+1] =
      -0.8-this.random()*1.7;

    this.velocities[offset+2] =
      (this.random()-0.5)*0.5;
  }

  update(dt,time,enabled) {
    this.points.visible = enabled;

    if (!enabled) return;

    for (let index=0; index<this.count; index++) {
      const offset = index*3;

      this.positions[offset] +=
        (
          this.velocities[offset] +
          Math.sin(time*2+index)*0.18
        )*dt;

      this.positions[offset+1] +=
        this.velocities[offset+1]*dt;

      this.positions[offset+2] +=
        this.velocities[offset+2]*dt;

      if (this.positions[offset+1] < 0) {
        this.reset(index);
      }
    }

    this.geometry.attributes.position.needsUpdate =
      true;
  }
}


/* =========================================================
   15. ORIGINAL CEREMONY MUSIC

   Original procedural fanfare.
   No external song files or national anthem recordings.
   Requires user activation in the browser.
========================================================= */

export class CeremonyMusicEngine {

  constructor(options = {}) {
    this.context = null;

    this.master = null;

    this.nodes = new Set();

    this.volume = clamp(
      options.volume ??
      CEREMONY_CONFIG.defaultVolume,
      0,1
    );

    this.enabled = options.enabled !== false;

    this.playing = false;
    this.generation = 0;
  }

  async initialize() {
    const AudioContext =
      globalThis.AudioContext ||
      globalThis.webkitAudioContext;

    if (!AudioContext) return false;

    if (!this.context ||
        this.context.state === 'closed') {
      this.context = new AudioContext();

      this.master = this.context.createGain();

      this.master.gain.value = this.volume;

      this.master.connect(
        this.context.destination
      );
    }

    try {
      if (this.context.state === 'suspended') {
        await this.context.resume();
      }

      return this.context.state === 'running';

    } catch {
      return false;
    }
  }

  playNote(
    midi,
    start,
    duration,
    volume,
    wave = 'triangle'
  ) {
    if (!this.context || !this.master) {
      return false;
    }

    const oscillator =
      this.context.createOscillator();

    const envelope =
      this.context.createGain();

    oscillator.type = wave;

    oscillator.frequency.value =
      440*Math.pow(2,(midi-69)/12);

    const end = start+duration;

    envelope.gain.setValueAtTime(
      0.0001,start
    );

    envelope.gain.exponentialRampToValueAtTime(
      Math.max(0.001,volume),
      start+0.06
    );

    envelope.gain.exponentialRampToValueAtTime(
      0.0001,end
    );

    oscillator.connect(envelope);

    envelope.connect(this.master);

    const entry = {
      oscillator,
      envelope
    };

    this.nodes.add(entry);

    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      this.nodes.delete(entry);

      if (!this.nodes.size) {
        this.playing = false;
      }
    };

    oscillator.start(start);
    oscillator.stop(end+0.02);

    return true;
  }

  async play(theme = 'victory') {
    if (!this.enabled) return false;

    this.stop();

    const generation = this.generation;

    const initialized = await this.initialize();

    if (
      !initialized ||
      generation !== this.generation ||
      !this.enabled
    ) return false;

    const start = this.context.currentTime+0.08;

    const beat = theme === 'globe' ? 0.58 : 0.49;

    // Original BWP ceremonial motifs.
    const motifs = {
      victory:[
        [67,0,1],[71,1,0.5],[74,1.5,1.5],
        [72,3,1],[69,4,1],[76,5,2],
        [74,7,0.5],[71,7.5,0.5],
        [67,8,1.5],[72,9.5,0.5],
        [76,10,1],[79,11,3]
      ],
      globe:[
        [60,0,1],[67,1,1],[69,2,1.5],
        [64,3.5,0.5],[72,4,2],
        [71,6,1],[74,7,1],
        [76,8,2],[67,10,1],[79,11,3]
      ]
    };

    const notes =
      motifs[theme] || motifs.victory;

    notes.forEach(([midi,offset,length]) => {
      this.playNote(
        midi,
        start+offset*beat,
        length*beat+0.12,
        0.12,
        'triangle'
      );

      this.playNote(
        midi-12,
        start+offset*beat,
        length*beat+0.10,
        0.045,
        'sine'
      );
    });

    const chords = [
      [48,55,64],
      [53,57,65],
      [50,57,65],
      [55,59,67]
    ];

    chords.forEach((chord,index) => {
      chord.forEach(midi => {
        this.playNote(
          midi,
          start+index*3.5*beat,
          beat*3.3,
          0.035,
          'sine'
        );
      });
    });

    this.playing = true;

    return true;
  }

  setVolume(volume) {
    this.volume = clamp(volume,0,1);

    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(
        this.volume,
        this.context.currentTime,
        0.08
      );
    }

    return this.volume;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);

    if (!this.enabled) this.stop();

    return this.enabled;
  }

  stop() {
    this.generation++;

    for (const entry of this.nodes) {
      try {
        entry.oscillator.stop();
      } catch {
        // Already stopped.
      }

      entry.oscillator.disconnect();
      entry.envelope.disconnect();
    }

    this.nodes.clear();

    this.playing = false;
  }

  dispose() {
    this.stop();

    if (
      this.context &&
      this.context.state !== 'closed'
    ) {
      this.context.close().catch(()=>{});
    }

    this.context = null;
    this.master = null;
  }
}


/* =========================================================
   16. 3D CEREMONY CAMERA SYSTEM
========================================================= */

class CeremonyCameraEngine {

  constructor(scene,camera,actors,trophy) {
    this.scene = scene;
    this.camera = camera;
    this.actors = actors;
    this.trophy = trophy;

    this.mode = 'auto';

    this.target = new THREE.Vector3(0,2,0);

    this.camera.position.set(0,5.3,13);
  }

  setMode(mode) {
    if (!own(CEREMONY_CAMERAS,mode)) {
      return false;
    }

    this.mode = mode;

    return true;
  }

  resolveMode(phase) {
    if (this.mode !== 'auto') {
      return this.mode;
    }

    return ({
      intro:'aerial',
      entrance:'wide',
      medals:'winner',
      flags:'flags',
      celebration:'orbit',
      interview:'winner',
      summary:'wide'
    })[phase] || 'wide';
  }

  getRankActor(rank) {
    return this.actors.find(
      actor => actor.row.rank === rank
    );
  }

  update(dt,phase,time) {
    const mode = this.resolveMode(phase);

    const position = new THREE.Vector3();

    const target = new THREE.Vector3(0,2,0);

    const wideDistance = Math.max(
      12,
      this.actors.length*1.8+6
    );

    if (['winner','silver','bronze'].includes(mode)) {
      const rank = ({
        winner:1,
        silver:2,
        bronze:3
      })[mode];

      const actor =
        this.getRankActor(rank) ||
        this.getRankActor(1) ||
        this.actors[0];

      if (actor) {
        target.copy(actor.group.position);

        target.y += 1.45;

        position.copy(target).add(
          new THREE.Vector3(1.2,0.6,4.8)
        );
      } else {
        position.set(0,4.5,wideDistance);
      }

    } else {
      switch (mode) {

        case 'flags':
          position.set(0,6.0,wideDistance);
          target.set(0,4.4,-2.6);
          break;

        case 'orbit': {
          const angle =
            Math.sin(time*0.30)*0.60;

          position.set(
            Math.sin(angle)*wideDistance,
            4.7,
            Math.cos(angle)*wideDistance
          );
          break;
        }

        case 'aerial':
          position.set(
            0,12,wideDistance+4
          );
          target.set(0,1.2,-1);
          break;

        case 'audience':
          position.set(
            -wideDistance*0.7,
            5.0,
            4.5
          );
          target.set(0,3.2,-10);
          break;

        case 'trophy':
          target.copy(
            this.trophy?.position ||
            new THREE.Vector3(0,2,0)
          );

          target.y += 0.85;

          position.copy(target).add(
            new THREE.Vector3(2,1.2,4)
          );
          break;

        default:
          position.set(
            0,4.8,wideDistance
          );
          target.set(0,2.2,0);
      }
    }

    const blend =
      1-Math.exp(-Math.max(0,dt)*3.2);

    this.camera.position.lerp(position,blend);

    this.target.lerp(target,blend);

    this.camera.lookAt(this.target);
  }
}


/* =========================================================
   17. INDEPENDENT CEREMONY SCENE
========================================================= */

export class CeremonyScene {

  constructor(options = {}) {
    this.host = options.host;

    this.session = options.session;

    this.qualityName = own(
      CEREMONY_QUALITY,
      options.quality
    ) ? options.quality : 'high';

    this.quality =
      CEREMONY_QUALITY[this.qualityName];

    this.flagTextures =
      options.flagTextures || {};

    this.scene = null;
    this.renderer = null;
    this.camera = null;

    this.actors = [];
    this.flags = [];

    this.trophy = null;
    this.confetti = null;
    this.cameraEngine = null;

    this.resizeObserver = null;

    this.disposed = false;
  }

  initialize() {
    this.scene = new THREE.Scene();

    this.scene.background =
      new THREE.Color(0x8faecb);

    this.scene.fog =
      new THREE.Fog(0x8faecb,35,100);

    this.camera = new THREE.PerspectiveCamera(
      42,1,0.1,200
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias:this.qualityName !== 'low',
      alpha:false,
      powerPreference:
        this.qualityName === 'low'
          ? 'low-power'
          : 'high-performance'
    });

    this.renderer.setPixelRatio(
      Math.min(
        globalThis.devicePixelRatio || 1,
        this.quality.pixelRatio
      )
    );

    this.renderer.outputColorSpace =
      THREE.SRGBColorSpace;

    this.renderer.toneMapping =
      THREE.ACESFilmicToneMapping;

    this.renderer.toneMappingExposure = 1.15;

    this.renderer.shadowMap.enabled =
      this.quality.shadows;

    this.renderer.shadowMap.type =
      THREE.PCFSoftShadowMap;

    this.host.append(
      this.renderer.domElement
    );

    this.buildEnvironment();

    this.buildPodium();

    this.cameraEngine =
      new CeremonyCameraEngine(
        this.scene,
        this.camera,
        this.actors,
        this.trophy
      );

    this.resize();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver =
        new ResizeObserver(()=>this.resize());

      this.resizeObserver.observe(this.host);
    }

    return this;
  }

  buildEnvironment() {
    const hemisphere = new THREE.HemisphereLight(
      0xe9f6ff,
      0x6c8196,
      2.0
    );

    this.scene.add(hemisphere);

    const sunlight = new THREE.DirectionalLight(
      0xfff3dd,
      2.8
    );

    sunlight.position.set(-8,15,10);

    sunlight.castShadow = this.quality.shadows;

    sunlight.shadow.mapSize.set(
      2048,2048
    );

    sunlight.shadow.camera.left = -22;
    sunlight.shadow.camera.right = 22;
    sunlight.shadow.camera.top = 22;
    sunlight.shadow.camera.bottom = -22;

    sunlight.shadow.camera.far = 60;

    sunlight.shadow.bias = -0.0004;

    this.scene.add(sunlight);

    const snow = mesh(
      this.scene,
      new THREE.PlaneGeometry(100,100),
      material(0xe9f2fc),
      0,-0.02,0
    );

    snow.rotation.x = -Math.PI/2;

    const stageWidth = Math.max(
      17,
      this.session.podium.length*2.35+5
    );

    box(
      this.scene,
      stageWidth,0.20,9,
      material(0x29465f),
      0,0.10,-0.5
    );

    box(
      this.scene,
      stageWidth-0.2,0.035,8.8,
      material(0x416d95),
      0,0.22,-0.5
    );

    const backdrop = box(
      this.scene,
      stageWidth,5.2,0.25,
      material(0x0d2944),
      0,2.6,-4.7
    );

    backdrop.castShadow = false;

    sign(
      this.scene,
      'BIATHLON WORLD PRO',
      Math.min(14,stageWidth-2),
      1.0,
      0,4.5,-4.55,
      {
        fontSize:68,
        background:'#102e4e'
      }
    );

    sign(
      this.scene,
      this.session.eventName,
      Math.min(12,stageWidth-2),
      0.70,
      0,3.45,-4.55,
      {
        fontSize:64,
        background:'#1c486c'
      }
    );

    sign(
      this.scene,
      this.session.venueName,
      Math.min(10,stageWidth-2),
      0.48,
      0,2.78,-4.55,
      {
        fontSize:70,
        background:'#102e4e'
      }
    );

    createCrowd(
      this.scene,
      this.quality,
      this.session.id
    );

    const random = randomGenerator(
      this.session.id
    );

    for (let index=0; index<22; index++) {
      const x = (index-10.5)*4.0;

      const height = 6+random()*7;

      mesh(
        this.scene,
        new THREE.ConeGeometry(
          1.8,height,7
        ),
        material(0x365b58),
        x,height/2,-28-random()*5
      );

      mesh(
        this.scene,
        new THREE.ConeGeometry(
          1.20,height*0.65,7
        ),
        material(0xeaf2fb),
        x,height*0.66,-28-random()*2
      );
    }

    for (const side of [-1,1]) {
      cylinder(
        this.scene,
        0.12,0.18,8,
        material(0x5d7186),
        side*(stageWidth/2+1),
        4,-1.8
      );

      const lamp = material(0xf4f4e6,{
        emissive:0xc3d9ff,
        emissiveIntensity:1.1
      });

      box(
        this.scene,
        2.0,0.60,0.45,
        lamp,
        side*(stageWidth/2+1),
        8,-1.8
      );

      const light = new THREE.SpotLight(
        0xc6e0ff,
        180,
        38,
        Math.PI/4,
        0.55,
        2
      );

      light.position.set(
        side*(stageWidth/2+1),
        8,3
      );

      light.target.position.set(0,1,0);

      this.scene.add(
        light,light.target
      );
    }

    this.confetti = new CeremonyConfetti(
      this.scene,
      this.quality.confetti,
      `${this.session.id}:confetti`
    );
  }

  buildPodium() {
    const result = createPodium(
      this.scene,
      this.session.podium
    );

    for (const definition of result.actors) {
      const actor = new CeremonyAthlete(
        this.scene,
        definition.row,
        definition.destination
      );

      this.actors.push(actor);

      const flag = new CeremonyFlag(
        this.scene,
        definition.row.country,
        new THREE.Vector3(
          definition.destination.x-0.9,
          0.22,
          -2.75
        ),
        this.flagTextures
      );

      this.flags.push({
        rank:definition.row.rank,
        flag
      });
    }

    this.trophy = createCeremonyTrophy(
      this.session.trophyType || 'champion'
    );

    this.trophy.position.set(
      0,0.50,2.6
    );

    this.trophy.scale.setScalar(1.1);

    this.trophy.visible = false;

    this.scene.add(this.trophy);

    const tableMaterial = material(0x254664);

    box(
      this.scene,
      1.4,0.55,1.15,
      tableMaterial,
      0,0.275,2.6
    );
  }

  resize() {
    if (
      !this.renderer ||
      !this.camera ||
      !this.host ||
      this.disposed
    ) return;

    const width = Math.max(
      1,this.host.clientWidth
    );

    const height = Math.max(
      1,this.host.clientHeight
    );

    this.renderer.setSize(
      width,height,false
    );

    this.camera.aspect = width/height;

    this.camera.updateProjectionMatrix();
  }

  update(dt,phase,progress,time) {
    if (this.disposed) return;

    this.actors.forEach((actor,index) => {
      const entranceProgress =
        phase === 'entrance'
          ? clamp(
              (progress-index*0.025)*1.2,
              0,1
            )
          : progress;

      actor.update(
        phase,
        entranceProgress,
        time
      );
    });

    let flagProgress = 0;

    if (phase === 'flags') {
      flagProgress = progress;

    } else if ([
      'celebration',
      'interview',
      'summary'
    ].includes(phase)) {
      flagProgress = 1;
    }

    this.flags.forEach(entry => {
      entry.flag.update(
        flagProgress,time
      );
    });

    if (this.trophy) {
      this.trophy.visible = [
        'medals','flags',
        'celebration','interview',
        'summary'
      ].includes(phase);

      if (this.trophy.visible) {
        this.trophy.rotation.y =
          time*0.25;
      }
    }

    this.confetti?.update(
      dt,
      time,
      phase === 'celebration'
    );

    this.cameraEngine?.update(
      dt,phase,time
    );

    this.renderer.render(
      this.scene,this.camera
    );
  }

  setCamera(mode) {
    return this.cameraEngine?.setMode(mode) ||
      false;
  }

  dispose() {
    if (this.disposed) return;

    this.disposed = true;

    this.resizeObserver?.disconnect();

    disposeScene(this.scene);

    if (this.renderer) {
      this.renderer.dispose();

      this.renderer.forceContextLoss?.();

      this.renderer.domElement.remove();
    }

    this.scene = null;
    this.renderer = null;
    this.camera = null;
    this.actors = [];
    this.flags = [];
  }
}


/* =========================================================
   18. AWARD CABINET

   Reads existing career and season awards.
   Does not grant duplicate medals or trophies.
========================================================= */

export class CeremonyAwardCabinet {

  constructor(manager) {
    this.manager = manager;
  }

  normalizeAward(item,source,index) {
    if (!item) return null;

    if (typeof item === 'string') {
      item = {name:item};
    }

    const rawType = text(
      item.medal ||
      item.type ||
      item.awardType ||
      item.category ||
      '',
      80
    );

    const label = text(
      item.name ||
      item.title ||
      item.eventName ||
      rawType ||
      'BWP AWARD',
      150
    );

    const combined =
      `${rawType} ${label}`.toLowerCase();

    let category = 'trophy';
    let type = 'champion';

    if (
      source === 'career-medals' ||
      ['gold','silver','bronze'].includes(rawType)
    ) {
      category = 'medal';

      type =
        ['gold','silver','bronze'].includes(rawType)
          ? rawType
          : medalType(number(item.rank,0)) ||
            (
              combined.includes('금메달')
                ? 'gold'
                : combined.includes('은메달')
                  ? 'silver'
                  : combined.includes('동메달')
                    ? 'bronze'
                    : null
            );

      if (!type) return null;

    } else if (
      own(CEREMONY_TROPHIES,rawType)
    ) {
      type = rawType;

      category =
        CEREMONY_TROPHIES[type].type === 'globe'
          ? 'globe'
          : 'trophy';

    } else if (
      combined.includes('globe') ||
      combined.includes('글로브') ||
      item.discipline === 'overall'
    ) {
      category = 'globe';

      type = ({
        sprint:'sprintGlobe',
        individual:'individualGlobe',
        pursuit:'pursuitGlobe',
        massStart:'massStartGlobe',
        overall:'overallGlobe'
      })[item.discipline] || 'overallGlobe';
    }

    const year = number(
      item.season ??
      item.year,
      0
    );

    const eventId = text(
      item.eventId ||
      item.competitionId ||
      item.raceId ||
      item.seriesId ||
      '',
      180
    );

    const id = text(
      item.id ||
      item.awardId ||
      `${source}:${index}:${year}:${type}:${label}`,
      220
    );

    const canonicalKey = eventId
      ? [
          category,
          type,
          year,
          eventId,
          item.discipline || ''
        ].join(':')
      : null;

    return {
      id,
      canonicalKey,
      name:label,
      category,
      type,
      year,
      eventId,
      source,
      fictional:true
    };
  }

  getAwards() {
    const career = this.manager.career;

    const season = this.manager.season;

    const legacy =
      call(career,'getLegacySummary') || {};

    const careerMedals =
      Array.isArray(career?.medals)
        ? career.medals
        : arr(legacy.medals);

    const careerTrophies =
      Array.isArray(career?.trophies)
        ? career.trophies
        : arr(legacy.trophies);

    const seasonTrophies = rowsOf(
      call(season,'getPlayerTrophies')
    );

    const groups = [
      ['career-medals',careerMedals],
      ['career-trophies',careerTrophies],
      ['season-trophies',seasonTrophies]
    ];

    const ids = new Set();
    const canonicalKeys = new Set();

    const awards = [];

    for (const [source,items] of groups) {
      items.forEach((item,index) => {
        const award = this.normalizeAward(
          item,source,index
        );

        if (!award) return;

        if (ids.has(award.id)) return;

        if (
          award.canonicalKey &&
          canonicalKeys.has(award.canonicalKey)
        ) return;

        ids.add(award.id);

        if (award.canonicalKey) {
          canonicalKeys.add(award.canonicalKey);
        }

        awards.push(award);
      });
    }

    return awards.sort(
      (a,b) => b.year-a.year
    ).slice(
      0,CEREMONY_CONFIG.maximumAwards
    );
  }

  getSummary() {
    const awards = this.getAwards();

    const medals = {
      gold:0,
      silver:0,
      bronze:0
    };

    let trophies = 0;
    let globes = 0;

    awards.forEach(award => {
      if (
        award.category === 'medal' &&
        own(medals,award.type)
      ) {
        medals[award.type]++;

      } else if (award.category === 'globe') {
        globes++;

      } else {
        trophies++;
      }
    });

    return {
      medals,
      trophies,
      globes,
      total:awards.length,
      awards,
      fictional:true
    };
  }

  getFilteredAwards(filters = {}) {
    return this.getAwards().filter(award => {
      if (
        filters.category &&
        award.category !== filters.category
      ) return false;

      if (
        filters.year &&
        award.year !== Number(filters.year)
      ) return false;

      if (
        filters.type &&
        award.type !== filters.type
      ) return false;

      return true;
    });
  }
}


/* =========================================================
   19. INTERVIEW SYSTEM
========================================================= */

export class CeremonyInterviewEngine {

  constructor(manager) {
    this.manager = manager;

    this.questionIndex = 0;
    this.answers = [];
    this.history = [];
  }

  begin() {
    this.questionIndex = 0;

    this.answers = [];
  }

  getQuestion() {
    return CEREMONY_INTERVIEWS[
      this.questionIndex
    ] || null;
  }

  isPlayerWinner() {
    return Boolean(
      this.manager.session?.podium.some(
        row => row.player && row.rank === 1
      )
    );
  }

  submit(answer) {
    if (
      this.manager.phase !== 'interview' ||
      !this.isPlayerWinner()
    ) return false;

    const question = this.getQuestion();

    const response = text(answer,500);

    if (!question || !response) return false;

    this.answers.push({
      questionId:question.id,
      question:question.question,
      answer:response
    });

    this.questionIndex++;

    if (!this.getQuestion()) {
      this.complete();
    }

    return true;
  }

  generateAIInterview() {
    const winner =
      this.manager.session?.podium.find(
        row => row.rank === 1
      );

    if (!winner) return [];

    const random = randomGenerator(
      `${this.manager.session.id}:${winner.id}`
    );

    return CEREMONY_INTERVIEWS.map(question => ({
      questionId:question.id,
      question:question.question,
      answer:question.answers[
        Math.floor(
          random()*question.answers.length
        )
      ]
    }));
  }

  complete() {
    const session = this.manager.session;

    if (!session) return false;

    const playerInterview =
      this.isPlayerWinner();

    const answers = playerInterview
      ? clone(this.answers)
      : this.generateAIInterview();

    if (!answers.length) return false;

    const winner = session.podium.find(
      row => row.rank === 1 && row.player
    ) || session.podium.find(
      row => row.rank === 1
    );

    const entry = {
      id:`interview:${session.id}`,
      ceremonyId:session.id,
      raceId:session.raceId,
      athleteId:winner?.id,
      athleteName:winner?.name,
      season:session.season,
      eventName:session.eventName,
      answers,
      simulated:!playerInterview,
      fictional:true
    };

    const previous = this.history.findIndex(
      row => row.id === entry.id
    );

    if (previous >= 0) {
      this.history[previous] = entry;

    } else {
      pushLimited(
        this.history,
        entry,
        CEREMONY_CONFIG.maximumInterviews
      );
    }

    this.manager.markDirty();

    this.manager.emit(
      'interview-completed',
      {interview:clone(entry)}
    );

    this.manager.setPhase('summary');

    return clone(entry);
  }

  getHistory() {
    return clone(this.history);
  }
}


/* =========================================================
   20. RESPONSIVE CEREMONY INTERFACE
========================================================= */

const CEREMONY_STYLES = `
.bwp-ceremony-overlay {
  position:fixed;
  inset:0;
  z-index:9000;
  background:#081522;
  color:#eef5ff;
  font-family:inherit;
  display:grid;
  grid-template-rows:auto minmax(0,1fr) auto;
  overflow:hidden;
}

.bwp-ceremony-overlay[hidden] {
  display:none !important;
}

.bwp-ceremony-overlay * {
  box-sizing:border-box;
}

.bwc-header {
  padding:14px 20px;
  background:linear-gradient(
    110deg,#1c4168,#10263d
  );
  border-bottom:1px solid #466784;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
}

.bwc-header h2 {
  font-size:clamp(18px,2.7vw,30px);
  margin:4px 0;
}

.bwc-overline {
  font-size:10px;
  font-weight:800;
  letter-spacing:.13em;
  color:#9ac6ed;
}

.bwc-muted {
  color:#a6bcd1;
  font-size:12px;
}

.bwc-main {
  position:relative;
  min-height:0;
  overflow:hidden;
}

.bwc-stage {
  position:absolute;
  inset:0;
}

.bwc-stage canvas {
  display:block;
  width:100%;
  height:100%;
}

.bwc-stage-label {
  position:absolute;
  top:14px;
  left:14px;
  border-left:3px solid #e7bd5d;
  background:#10263de8;
  padding:9px 14px;
  border-radius:5px;
  font-size:12px;
  font-weight:800;
  pointer-events:none;
}

.bwc-podium-strip {
  position:absolute;
  bottom:15px;
  left:50%;
  transform:translateX(-50%);
  width:min(880px,94%);
  display:flex;
  justify-content:center;
  gap:6px;
  overflow-x:auto;
  pointer-events:auto;
}

.bwc-winner-card {
  flex:1 0 110px;
  max-width:250px;
  padding:12px;
  text-align:center;
  background:#10263def;
  border:1px solid #587a97;
  border-top:3px solid #a9b8c8;
  border-radius:9px;
}

.bwc-winner-card.gold {
  border-top-color:#edc561;
}

.bwc-winner-card.silver {
  border-top-color:#d8e3ef;
}

.bwc-winner-card.bronze {
  border-top-color:#bc865b;
}

.bwc-winner-card strong {
  display:block;
  font-size:16px;
  margin:5px 0;
}

.bwc-flag {
  font-size:28px;
}

.bwc-footer {
  padding:12px 16px;
  background:#0d2136;
  border-top:1px solid #3b5770;
}

.bwc-actions {
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:center;
  gap:7px;
}

.bwp-ceremony-overlay button,
.bwp-ceremony-overlay select,
.bwp-ceremony-overlay textarea,
.bwc-entry-button {
  font:inherit;
  color:#edf6ff;
  background:#204663;
  border:1px solid #5b7c97;
  border-radius:7px;
  min-height:39px;
  padding:9px 12px;
}

.bwp-ceremony-overlay button,
.bwc-entry-button {
  cursor:pointer;
}

.bwp-ceremony-overlay button:hover,
.bwc-entry-button:hover {
  background:#306c99;
}

.bwp-ceremony-overlay button:focus-visible,
.bwp-ceremony-overlay select:focus-visible,
.bwp-ceremony-overlay textarea:focus-visible {
  outline:2px solid #b7dcff;
  outline-offset:2px;
}

.bwc-progress {
  height:5px;
  background:#30495f;
  border-radius:5px;
  overflow:hidden;
  margin-bottom:10px;
}

.bwc-progress i {
  display:block;
  height:100%;
  width:0%;
  background:#d8b35b;
}

.bwc-panel {
  position:absolute;
  left:50%;
  top:50%;
  transform:translate(-50%,-50%);
  width:min(800px,94%);
  max-height:90%;
  overflow:auto;
  padding:20px;
  background:#0e2238f5;
  border:1px solid #57738e;
  border-radius:13px;
  z-index:5;
}

.bwc-panel[hidden] {
  display:none;
}

.bwc-panel h3 {
  margin:0 0 12px;
}

.bwc-panel p {
  line-height:1.6;
}

.bwc-panel textarea {
  width:100%;
  min-height:100px;
  resize:vertical;
}

.bwc-grid {
  display:grid;
  grid-template-columns:
    repeat(auto-fit,minmax(min(100%,155px),1fr));
  gap:10px;
}

.bwc-card {
  background:#1b3550;
  padding:14px;
  border-radius:9px;
  display:grid;
  gap:7px;
}

.bwc-card strong {
  font-size:18px;
}

.bwc-scroll {
  overflow-x:auto;
}

.bwc-table {
  width:100%;
  border-collapse:collapse;
  font-size:13px;
}

.bwc-table th,
.bwc-table td {
  padding:10px;
  text-align:left;
  border-bottom:1px solid #38516b;
  white-space:nowrap;
}

.bwc-table th {
  color:#a9bed3;
  background:#203c56;
}

.bwc-fallback {
  min-height:100%;
  display:grid;
  place-items:center;
  padding:25px;
  background:linear-gradient(
    155deg,#476f93,#12273e
  );
  text-align:center;
}

.bwc-entry-button {
  margin:10px 5px;
}

@media(max-width:650px) {
  .bwc-header {
    padding:10px;
  }

  .bwc-winner-card {
    padding:8px;
  }

  .bwc-winner-card strong {
    font-size:12px;
  }

  .bwc-flag {
    font-size:23px;
  }

  .bwc-footer {
    padding:8px;
    padding-bottom:max(
      8px,env(safe-area-inset-bottom)
    );
  }

  .bwp-ceremony-overlay button,
  .bwp-ceremony-overlay select {
    min-height:44px;
    font-size:12px;
    padding:8px;
  }

  .bwc-panel {
    padding:12px;
  }
}

@media(prefers-reduced-motion:reduce) {
  .bwp-ceremony-overlay * {
    scroll-behavior:auto !important;
    transition:none !important;
    animation:none !important;
  }
}

@media print {
  .bwc-stage,
  .bwc-footer,
  .bwc-podium-strip,
  .bwc-panel button {
    display:none !important;
  }

  .bwc-panel {
    position:static;
    transform:none;
    width:100%;
    max-height:none;
    overflow:visible;
    background:white;
    color:black;
  }

  .bwp-ceremony-overlay {
    position:static;
    background:white;
    color:black;
  }
}
`;


/* =========================================================
   21. MAIN CEREMONY MANAGER
========================================================= */

export class BWPCeremony {

  constructor(options = {}) {
    this.api = options.api || null;

    this.race = options.race || null;
    this.career = options.career || null;
    this.season = options.season || null;
    this.roster = options.roster || null;
    this.broadcast = options.broadcast || null;
    this.audio = options.audio || null;
    this.ui = options.ui || null;
    this.world = options.world || null;

    this.venues =
      options.venues ||
      options.venueManager ||
      null;

    this.saveManager =
      options.saveManager || null;

    this.saveAdapter =
      options.saveAdapter || null;

    this.slotId = options.slotId || null;

    this.ownerId =
      this.career?.profile?.id ||
      options.ownerId ||
      'standalone';

    this.flagTextures =
      options.flagTextures || {};

    this.autoStart =
      options.autoStart === true;

    this.autoSave =
      options.autoSave !== false;

    this.quality = own(
      CEREMONY_QUALITY,
      options.quality
    ) ? options.quality : 'high';

    this.cameraMode = own(
      CEREMONY_CAMERAS,
      options.cameraMode
    ) ? options.cameraMode : 'auto';

    this.history = [];
    this.processedRaceIds = new Set();

    this.session = null;

    this.phaseIndex = 0;
    this.phase = 'intro';
    this.phaseElapsed = 0;
    this.totalElapsed = 0;

    this.playbackSpeed = 1;

    this.paused = false;
    this.active = false;

    this.crowdEnabled =
      options.crowdEnabled !== false;

    this.panel = null;

    this.scene = null;
    this.root = null;
    this.style = null;
    this.entry = null;

    this.frameId = null;
    this.previousFrame = null;

    this.previousFocus = null;
    this.previousOverflow = null;

    this.cabinet =
      new CeremonyAwardCabinet(this);

    this.interview =
      new CeremonyInterviewEngine(this);

    this.music =
      new CeremonyMusicEngine({
        volume:options.volume
      });

    this.abortController =
      new AbortController();

    this.saveTimer = null;
    this.savePromise = null;

    this.revision = 0;
    this.savedRevision = 0;

    this.initialized = false;
    this.disposed = false;

    this.lastError = null;

    this.tick = this.tick.bind(this);
  }

  initialize() {
    if (this.initialized || this.disposed) {
      return this;
    }

    if (typeof document !== 'undefined') {
      this.installStyles();

      this.createOverlay();

      this.bindEvents();

      this.mountResultsEntry();
    }

    this.initialized = true;

    return this;
  }

  getRace() {
    return this.race || this.career?.race;
  }

  isRaceActive() {
    return Boolean(
      call(this.getRace(),'isActive')
    );
  }

  getPlayerProfile() {
    return call(this.career,'getProfile') ||
      this.career?.profile ||
      null;
  }

  ensureOwner() {
    const profile = this.getPlayerProfile();

    if (
      !profile?.id ||
      profile.id === this.ownerId
    ) return true;

    if (this.savePromise) return false;

    this.close();

    clearTimeout(this.saveTimer);

    this.ownerId = profile.id;

    // The old save destination must not receive
    // another player's ceremony history.

    this.slotId = null;
    this.saveAdapter = null;

    this.history = [];
    this.processedRaceIds.clear();

    this.interview.history = [];
    this.interview.begin();

    this.revision = 0;
    this.savedRevision = 0;

    return true;
  }

  setModules(options = {}) {
    if (this.active || this.savePromise) {
      return false;
    }

    for (const key of [
      'api','race','career','season','roster',
      'broadcast','audio','ui','world','venues',
      'flagTextures'
    ]) {
      if (own(options,key)) {
        this[key] = options[key];
      }
    }

    return this.ensureOwner();
  }


  /* =======================================================
     22. RESULT AND EVENT CONNECTIONS
  ======================================================= */

  bindEvents() {
    const signal = this.abortController.signal;

    document.addEventListener(
      'bwp:race:race-finished',
      event => {
        const result =
          event.detail?.result ||
          call(this.getRace(),'getResults');

        if (result) {
          this.recordRaceResult(result);
        }

        this.mountResultsEntry();
      },
      {signal}
    );

    document.addEventListener(
      'bwp:screenchange',
      event => {
        const screen =
          event.detail?.screen ||
          call(this.api,'getScreen');

        if (screen === 'results') {
          this.mountResultsEntry();

          if (
            this.autoStart &&
            !this.active &&
            !this.isRaceActive()
          ) {
            const session = this.getLatestCeremony();

            if (session && !session.seen) {
              this.open(session.id);
            }
          }
        }
      },
      {signal}
    );

    document.addEventListener(
      'bwp:season:season-started',
      () => {
        this.emit('cabinet-updated',{
          cabinet:this.cabinet.getSummary()
        });
      },
      {signal}
    );

    for (const type of [
      'career-created',
      'career-restored'
    ]) {
      document.addEventListener(
        `bwp:career:${type}`,
        ()=>this.ensureOwner(),
        {signal}
      );
    }

    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden && this.active) {
          this.setPaused(true);
        }
      },
      {signal}
    );

    this.root.addEventListener(
      'click',
      event => {
        const target = event.target.closest(
          '[data-ceremony-action]'
        );

        if (!target) return;

        event.preventDefault();
        event.stopPropagation();

        this.handleAction(
          target.dataset.ceremonyAction,
          target.dataset
        );
      },
      {signal}
    );

    this.root.addEventListener(
      'change',
      event => {
        const target = event.target;

        switch (
          target.dataset.ceremonySetting
        ) {
          case 'camera':
            this.setCamera(target.value);
            break;

          case 'speed':
            this.setPlaybackSpeed(
              Number(target.value)
            );
            break;

          case 'volume':
            this.music.setVolume(
              Number(target.value)
            );
            this.markDirty();
            break;
        }
      },
      {signal}
    );

    this.root.addEventListener(
      'keydown',
      event => {
        if (!this.active &&
            this.root.hidden) return;

        if (event.key === 'Escape') {
          event.preventDefault();

          if (this.panel) {
            this.closePanel();

          } else {
            this.close();
          }

          return;
        }

        if (event.key !== 'Tab') return;

        const elements = [
          ...this.root.querySelectorAll(
            'button,select,textarea,input,[tabindex="0"]'
          )
        ].filter(element =>
          !element.disabled &&
          element.getClientRects().length > 0
        );

        if (!elements.length) return;

        const first = elements[0];
        const last = elements.at(-1);

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {
          event.preventDefault();
          last.focus();

        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      },
      {signal}
    );
  }

  recordRaceResult(result) {
    if (!this.ensureOwner()) return false;

    const session = normalizeCeremonyResult(
      result,
      {
        year:this.getPlayerProfile()?.currentYear,
        venue:call(
          this.venues,'getCurrentVenue'
        )
      }
    );

    if (!session) return false;

    if (
      this.processedRaceIds.has(session.raceId)
    ) return false;

    this.processedRaceIds.add(
      session.raceId
    );

    if (
      this.processedRaceIds.size >
      CEREMONY_CONFIG.maximumProcessedRaces
    ) {
      this.processedRaceIds.delete(
        this.processedRaceIds.values().next().value
      );
    }

    pushLimited(
      this.history,
      session,
      CEREMONY_CONFIG.maximumHistory
    );

    this.markDirty();

    this.emit('ceremony-available',{
      ceremony:clone(session)
    });

    return clone(session);
  }

  getLatestCeremony() {
    return this.history.at(-1) || null;
  }

  getCeremony(id) {
    return this.history.find(
      row => row.id === id ||
      row.raceId === id
    ) || null;
  }

  getHistory(filters = {}) {
    return this.history
      .filter(row => {
        if (
          filters.year &&
          row.season !== Number(filters.year)
        ) return false;

        if (
          filters.playerOnly &&
          !row.podium.some(athlete=>athlete.player)
        ) return false;

        return true;
      })
      .slice()
      .reverse()
      .map(clone);
  }


  /* =======================================================
     23. SEASON TROPHY CEREMONY

     Presentation only.
     Selects awards already found in the award cabinet.
  ======================================================= */

  openAwardCeremony(awardId) {
    if (
      this.isRaceActive() ||
      !this.ensureOwner()
    ) return false;

    const award = this.cabinet.getAwards()
      .find(row => row.id === awardId);

    const profile = this.getPlayerProfile();

    if (!award || !profile) return false;

    const id = `award-ceremony:${award.id}`;

    let session = this.getCeremony(id);

    if (!session) {
      session = {
        id,
        raceId:null,
        kind:'award',
        eventName:award.name,
        format:'season-award',
        season:
          award.year ||
          profile.currentYear,
        venueName:'BWP AWARDS ARENA',
        podium:[{
          id:profile.id,
          name:profile.name,
          country:profile.country,
          rank:award.category === 'medal'
            ? CEREMONY_MEDALS[award.type].rank
            : 1,
          medal:award.category === 'medal'
            ? award.type
            : 'gold',
          player:true,
          time:null,
          members:[]
        }],
        trophyType:
          award.category === 'medal'
            ? 'champion'
            : award.type,
        award,
        seen:false,
        skipped:false,
        createdAt:Date.now(),
        fictional:true
      };

      pushLimited(
        this.history,
        session,
        CEREMONY_CONFIG.maximumHistory
      );

      this.markDirty();
    }

    return this.open(session.id);
  }


  /* =======================================================
     24. OVERLAY AND RESULTS BUTTON
  ======================================================= */

  installStyles() {
    if (
      document.getElementById(
        'bwp-ceremony-style'
      )
    ) return;

    this.style =
      document.createElement('style');

    this.style.id = 'bwp-ceremony-style';

    this.style.textContent = CEREMONY_STYLES;

    document.head.append(this.style);
  }

  createOverlay() {
    const root =
      document.createElement('section');

    root.className =
      'bwp-ceremony-overlay';

    root.hidden = true;

    root.tabIndex = -1;

    root.setAttribute('role','dialog');
    root.setAttribute('aria-modal','true');

    root.setAttribute(
      'aria-label',
      'BWP 게임 시상식'
    );

    root.innerHTML = `
      <header class="bwc-header">
        <div>
          <span class="bwc-overline">
            BWP VICTORY CEREMONY
          </span>
          <h2 data-bwc="title">
            시상식
          </h2>
          <div class="bwc-muted"
            data-bwc="subtitle"></div>
        </div>

        ${button('닫기','close')}
      </header>

      <main class="bwc-main">
        <div class="bwc-stage"
          data-bwc="stage"></div>

        <div class="bwc-stage-label"
          data-bwc="phase">INTRO</div>

        <div class="bwc-podium-strip"
          data-bwc="podium"></div>

        <section class="bwc-panel"
          data-bwc="panel"
          hidden></section>
      </main>

      <footer class="bwc-footer">
        <div class="bwc-progress"
          role="progressbar"
          aria-label="시상식 진행률"
          aria-valuemin="0"
          aria-valuemax="100">
          <i data-bwc="progress"></i>
        </div>

        <div class="bwc-actions">
          ${button('재생/일시정지','pause')}
          ${button('다음 장면','next')}
          ${button('음악 재생','music')}
          ${button('카메라','camera-panel')}
          ${button('보관함','cabinet')}
          ${button('시상식 스킵','skip')}
        </div>
      </footer>
    `;

    document.body.append(root);

    this.root = root;
  }

  mountResultsEntry() {
    const host = document.getElementById(
      'results-content'
    );

    if (!host) return false;

    if (
      this.entry &&
      this.entry.parentElement === host
    ) return true;

    this.entry?.remove();

    const entry =
      document.createElement('button');

    entry.type = 'button';

    entry.className = 'bwc-entry-button';

    entry.textContent = '🏆 3D 시상식 보기';

    entry.addEventListener(
      'click',
      () => {
        if (!this.openLatest()) {
          this.notify(
            '표시할 시상식이 없습니다.'
          );
        }
      },
      {signal:this.abortController.signal}
    );

    host.append(entry);

    this.entry = entry;

    return true;
  }

  find(name) {
    return this.root?.querySelector(
      `[data-bwc="${name}"]`
    ) || null;
  }

  setText(name,value) {
    const element = this.find(name);

    if (element) {
      element.textContent =
        String(value ?? '');
    }
  }

  notify(message) {
    if (typeof this.api?.toast === 'function') {
      this.api.toast(message);

    } else {
      console.info('[BWP CEREMONY]',message);
    }
  }

  revealOverlay() {
    if (!this.root) return false;

    if (this.root.hidden) {
      this.previousFocus =
        document.activeElement;

      this.previousOverflow =
        document.body.style.overflow;

      document.body.style.overflow =
        'hidden';

      this.root.hidden = false;

      this.root.focus();
    }

    return true;
  }


  /* =======================================================
     25. OPEN / CLOSE CEREMONY
  ======================================================= */

  openLatest() {
    const latest = this.getLatestCeremony();

    return latest
      ? this.open(latest.id)
      : false;
  }

  open(id) {
    if (
      this.disposed ||
      this.isRaceActive() ||
      !this.ensureOwner()
    ) return false;

    const session = this.getCeremony(id);

    if (!session) return false;

    this.close();

    this.session = session;

    this.active = true;

    this.phaseIndex = 0;

    this.phase = 'intro';

    this.phaseElapsed = 0;
    this.totalElapsed = 0;

    this.paused = false;
    this.previousFrame = null;

    this.interview.begin();

    if (this.root) {
      this.revealOverlay();

      this.setText(
        'title',
        session.eventName
      );

      this.setText(
        'subtitle',
        `${session.season} 시즌 · ${session.venueName}`
      );

      this.renderPodium();

      this.initializeScene();

      this.renderPhase();

      this.startLoop();
    }

    this.emit('ceremony-started',{
      ceremony:clone(session)
    });

    return true;
  }

  initializeScene() {
    const host = this.find('stage');

    if (!host || !this.session) return false;

    this.scene?.dispose();

    host.replaceChildren();

    try {
      this.scene = new CeremonyScene({
        host,
        session:this.session,
        quality:this.quality,
        flagTextures:this.flagTextures
      });

      this.scene.initialize();

      this.scene.setCamera(
        this.cameraMode
      );

      this.lastError = null;

      return true;

    } catch (error) {
      this.scene?.dispose();

      this.scene = null;

      this.lastError = String(
        error.message || error
      );

      host.innerHTML = `
        <div class="bwc-fallback">
          <div>
            <h2>BWP VICTORY CEREMONY</h2>
            <p>🏆</p>
            <p>
              이 기기에서는 3D 시상식 대신
              간소화된 시상식이 표시됩니다.
            </p>
          </div>
        </div>
      `;

      return false;
    }
  }

  close() {
    this.stopLoop();

    this.music.stop();

    this.scene?.dispose();

    this.scene = null;

    const wasActive = this.active;

    this.active = false;
    this.paused = false;
    this.panel = null;

    if (this.root && !this.root.hidden) {
      this.root.hidden = true;

      if (this.previousOverflow !== null) {
        document.body.style.overflow =
          this.previousOverflow;
      }

      if (
        this.previousFocus?.isConnected &&
        typeof this.previousFocus.focus === 'function'
      ) {
        this.previousFocus.focus();
      }
    }

    this.previousOverflow = null;
    this.previousFocus = null;

    const panel = this.find('panel');

    if (panel) {
      panel.hidden = true;
      panel.replaceChildren();
    }

    const stage = this.find('stage');

    stage?.replaceChildren();

    this.session = null;

    if (wasActive) {
      this.emit('ceremony-closed');
    }

    return true;
  }


  /* =======================================================
     26. CEREMONY PHASE ENGINE
  ======================================================= */

  setPhase(id) {
    const index = CEREMONY_PHASES.findIndex(
      phase => phase.id === id
    );

    if (index < 0 || !this.active) {
      return false;
    }

    this.phaseIndex = index;

    this.phase = id;

    this.phaseElapsed = 0;

    this.panel = null;

    this.closePanel(false);

    if (id === 'celebration') {
      if (this.crowdEnabled) {
        call(
          this.audio,
          'playEvent',
          'crowd-reaction'
        );
      }
    }

    if (id === 'interview') {
      this.music.stop();

      // Season awards without a player winner
      // do not generate a winner interview.

      const winner = this.session.podium.some(
        row => row.rank === 1
      );

      if (!winner) {
        return this.setPhase('summary');
      }

      this.renderInterview();
    }

    if (id === 'summary') {
      this.finishCeremony(false);

      this.renderSummary();
    }

    this.renderPhase();

    this.emit('ceremony-phase',{
      phase:id,
      index
    });

    return true;
  }

  nextPhase() {
    if (!this.active) return false;

    if (this.phase === 'summary') {
      return this.close();
    }

    if (this.phase === 'interview') {
      if (this.interview.isPlayerWinner()) {
        return this.setPhase('summary');
      }

      return this.interview.complete();
    }

    const next =
      CEREMONY_PHASES[this.phaseIndex+1];

    return next
      ? this.setPhase(next.id)
      : this.setPhase('summary');
  }

  skip() {
    if (!this.active) return false;

    this.music.stop();

    this.finishCeremony(true);

    this.emit('ceremony-skipped',{
      ceremonyId:this.session?.id
    });

    return this.close();
  }

  finishCeremony(skipped = false) {
    if (!this.session) return false;

    const firstCompletion =
      !this.session.seen;

    this.session.seen = true;

    this.session.skipped = Boolean(skipped);

    if (!this.session.completedAt) {
      this.session.completedAt = Date.now();
    }

    this.markDirty();

    if (firstCompletion) {
      this.emit('ceremony-completed',{
        ceremony:clone(this.session),
        skipped,
        presentationOnly:true
      });
    }

    return true;
  }

  setPaused(paused) {
    this.paused = Boolean(paused);

    if (this.paused) {
      this.music.stop();
    }

    this.renderPhase();

    return this.paused;
  }

  setPlaybackSpeed(speed) {
    speed = Number(speed);

    if (
      !CEREMONY_CONFIG.playbackSpeeds
        .includes(speed)
    ) return false;

    this.playbackSpeed = speed;

    return true;
  }

  setCamera(mode) {
    if (!own(CEREMONY_CAMERAS,mode)) {
      return false;
    }

    this.cameraMode = mode;

    this.scene?.setCamera(mode);

    this.markDirty();

    return true;
  }

  getPhaseProgress() {
    const definition =
      CEREMONY_PHASES[this.phaseIndex];

    if (!definition?.duration) {
      return 1;
    }

    return clamp(
      this.phaseElapsed /
      definition.duration,
      0,1
    );
  }


  /* =======================================================
     27. INTERNAL RENDER LOOP

     Separate renderer.
     No changes to race simulation or game camera.
  ======================================================= */

  startLoop() {
    if (
      this.frameId !== null ||
      typeof requestAnimationFrame !== 'function'
    ) return;

    this.previousFrame = null;

    this.frameId =
      requestAnimationFrame(this.tick);
  }

  stopLoop() {
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);

      this.frameId = null;
    }

    this.previousFrame = null;
  }

  tick(now) {
    this.frameId = null;

    if (!this.active || this.disposed) {
      return;
    }

    const dt = this.previousFrame === null
      ? 1/60
      : clamp(
          (now-this.previousFrame)/1000,
          0,0.10
        );

    this.previousFrame = now;

    this.advance(dt);

    if (this.active) {
      this.frameId =
        requestAnimationFrame(this.tick);
    }
  }

  advance(dt) {
    if (!this.active) return;

    if (this.isRaceActive()) {
      this.close();
      return;
    }

    const panelPauses = [
      'camera',
      'cabinet',
      'hall',
      'history'
    ].includes(this.panel);

    const running =
      !this.paused &&
      !panelPauses;

    const elapsed = running
      ? clamp(dt,0,0.1)*this.playbackSpeed
      : 0;

    this.phaseElapsed += elapsed;

    this.totalElapsed += elapsed;

    this.scene?.update(
      elapsed,
      this.phase,
      this.getPhaseProgress(),
      this.totalElapsed
    );

    const progress =
      this.find('progress');

    if (progress) {
      const percent = Math.round(
        this.getPhaseProgress()*100
      );

      progress.style.width =
        `${percent}%`;

      progress.parentElement.setAttribute(
        'aria-valuenow',
        String(percent)
      );
    }

    const definition =
      CEREMONY_PHASES[this.phaseIndex];

    if (
      running &&
      definition?.duration != null &&
      this.phaseElapsed >= definition.duration
    ) {
      this.nextPhase();
    }
  }

  update(dt) {
    // Optional external game-loop integration.
    // Do not update twice when RAF is active.

    if (
      this.active &&
      this.frameId === null &&
      typeof requestAnimationFrame !== 'function'
    ) {
      this.advance(dt);
    }
  }


  /* =======================================================
     28. PODIUM AND MEDAL GRAPHICS
  ======================================================= */

  renderPodium() {
    const element = this.find('podium');

    if (!element || !this.session) return;

    element.innerHTML =
      this.session.podium.map(row => {
        const nation = country(row.country);

        return `
          <div class="bwc-winner-card ${esc(row.medal)}">
            <span class="bwc-muted">
              ${esc(
                this.session.kind === 'award'
                  ? 'AWARD RECIPIENT'
                  : CEREMONY_MEDALS[row.medal]?.name
              )}
            </span>

            <div class="bwc-flag">
              ${esc(nation.flag)}
            </div>

            <strong>${esc(row.name)}</strong>

            <span class="bwc-muted">
              ${esc(nation.name)}
            </span>

            <p>
              ${esc(
                row.time == null
                  ? ''
                  : formatTime(row.time)
              )}
            </p>

            ${row.members.length
              ? `<small class="bwc-muted">
                  ${esc(
                    row.members.map(member =>
                      member.name
                    ).filter(Boolean).join(' · ')
                  )}
                 </small>`
              : ''}
          </div>
        `;
      }).join('');
  }

  renderPhase() {
    const definition =
      CEREMONY_PHASES[this.phaseIndex];

    this.setText(
      'phase',
      `${definition?.name || '시상식'}${this.paused?' · PAUSED':''}`
    );

    const podium = this.find('podium');

    if (podium) {
      podium.hidden = [
        'interview','summary'
      ].includes(this.phase);
    }
  }


  /* =======================================================
     29. INTERVIEW GRAPHICS
  ======================================================= */

  renderInterview() {
    if (this.interview.isPlayerWinner()) {
      const question =
        this.interview.getQuestion();

      if (!question) {
        return this.setPhase('summary');
      }

      this.showPanel('interview',`
        <span class="bwc-overline">
          BWP SPORTS INTERVIEW
        </span>

        <h3>우승 인터뷰</h3>

        <p class="bwc-muted">
          질문 ${this.interview.questionIndex+1}
          / ${CEREMONY_INTERVIEWS.length}
        </p>

        <h4>${esc(question.question)}</h4>

        <div class="bwc-grid">
          ${question.answers.map(
            (answer,index) => `
              <div class="bwc-card">
                <p>${esc(answer)}</p>

                ${button(
                  '답변 선택',
                  'interview-answer',
                  {index}
                )}
              </div>
            `
          ).join('')}
        </div>

        <h4>직접 답변 작성</h4>

        <textarea
          data-bwc-interview-input
          maxlength="500"
          placeholder="게임 선수의 인터뷰 답변"
        ></textarea>

        <div class="bwc-actions">
          ${button('답변 제출','interview-submit')}
          ${button('인터뷰 종료','interview-skip')}
        </div>
      `);

    } else {
      const answers =
        this.interview.generateAIInterview();

      const winner =
        this.session?.podium.find(
          row => row.rank === 1
        );

      this.showPanel('interview',`
        <span class="bwc-overline">
          FICTIONAL WINNER INTERVIEW
        </span>

        <h3>${esc(winner?.name)} 우승 인터뷰</h3>

        <p class="bwc-muted">
          창작 게임 선수를 위한 자동 생성 대화입니다.
        </p>

        ${answers.map(row => `
          <div class="bwc-card"
            style="margin-bottom:9px">

            <strong>${esc(row.question)}</strong>

            <p>${esc(row.answer)}</p>
          </div>
        `).join('')}

        ${button('인터뷰 완료','interview-complete')}
      `);
    }

    return true;
  }


  /* =======================================================
     30. SUMMARY SCREEN
  ======================================================= */

  renderSummary() {
    if (!this.session) return false;

    const cabinet =
      this.cabinet.getSummary();

    this.showPanel('summary',`
      <span class="bwc-overline">
        CEREMONY COMPLETED
      </span>

      <h3>${esc(this.session.eventName)}</h3>

      <div class="bwc-scroll">
        <table class="bwc-table">
          <thead>
            <tr>
              <th>순위</th>
              <th>선수</th>
              <th>국가</th>
              <th>기록</th>
            </tr>
          </thead>

          <tbody>
            ${this.session.podium.map(row => `
              <tr>
                <td>${esc(row.rank)}</td>
                <td>${esc(row.name)}</td>
                <td>
                  ${esc(country(row.country).flag)}
                  ${esc(row.country)}
                </td>
                <td>${esc(formatTime(row.time))}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <h3 style="margin-top:20px">
        나의 커리어 수상 기록
      </h3>

      ${this.buildCabinetSummary(cabinet)}

      <p class="bwc-muted">
        수상 기록은 기존 커리어 및 시즌
        엔진의 데이터를 표시합니다.
      </p>

      <div class="bwc-actions">
        ${button('메달 보관함','cabinet')}
        ${button('명예의 전당','hall')}
        ${button('다시 보기','replay')}
        ${button('시상식 종료','close')}
      </div>
    `);

    return true;
  }


  /* =======================================================
     31. CAMERA SETTINGS PANEL
  ======================================================= */

  renderCameraPanel() {
    this.showPanel('camera',`
      <h3>시상식 연출 설정</h3>

      <label>
        시상식 카메라

        <select data-ceremony-setting="camera">
          ${Object.entries(CEREMONY_CAMERAS)
            .map(([id,label]) => `
              <option value="${esc(id)}"
                ${id===this.cameraMode?'selected':''}>
                ${esc(label)}
              </option>
            `).join('')}
        </select>
      </label>

      <p>
        <label>
          재생 속도

          <select data-ceremony-setting="speed">
            ${CEREMONY_CONFIG.playbackSpeeds
              .map(speed => `
                <option value="${speed}"
                  ${speed===this.playbackSpeed?'selected':''}>
                  ${speed}×
                </option>
              `).join('')}
          </select>
        </label>
      </p>

      <p>
        <label>
          음악 음량

          <input type="range"
            min="0" max="1" step="0.05"
            data-ceremony-setting="volume"
            value="${this.music.volume}"
          />
        </label>
      </p>

      <div class="bwc-actions">
        ${button(
          this.crowdEnabled
            ? '관중 응원 끄기'
            : '관중 응원 켜기',
          'crowd-toggle'
        )}

        ${button('시상식 복귀','close-panel')}
      </div>
    `);
  }


  /* =======================================================
     32. MEDAL AND TROPHY CABINET
  ======================================================= */

  buildCabinetSummary(summary) {
    return `
      <div class="bwc-grid">

        <div class="bwc-card">
          🥇 금메달
          <strong>${summary.medals.gold}</strong>
        </div>

        <div class="bwc-card">
          🥈 은메달
          <strong>${summary.medals.silver}</strong>
        </div>

        <div class="bwc-card">
          🥉 동메달
          <strong>${summary.medals.bronze}</strong>
        </div>

        <div class="bwc-card">
          🏆 트로피
          <strong>${summary.trophies}</strong>
        </div>

        <div class="bwc-card">
          ◈ 크리스털 글로브
          <strong>${summary.globes}</strong>
        </div>

      </div>
    `;
  }

  openCabinet(filters = {}) {
    if (
      !this.root ||
      this.isRaceActive() ||
      !this.ensureOwner()
    ) return false;

    this.revealOverlay();

    if (!this.active) {
      this.setText('title','BWP AWARD COLLECTION');

      this.setText(
        'subtitle',
        this.getPlayerProfile()?.name ||
        'BWP PLAYER'
      );
    }

    const summary =
      this.cabinet.getSummary();

    const awards =
      this.cabinet.getFilteredAwards(filters);

    this.showPanel('cabinet',`
      <span class="bwc-overline">
        MY TROPHY COLLECTION
      </span>

      <h3>메달 및 트로피 보관함</h3>

      ${this.buildCabinetSummary(summary)}

      <div class="bwc-actions"
        style="margin:15px 0">

        ${button(
          '전체',
          'cabinet-filter',
          {category:''}
        )}

        ${button(
          '메달',
          'cabinet-filter',
          {category:'medal'}
        )}

        ${button(
          '트로피',
          'cabinet-filter',
          {category:'trophy'}
        )}

        ${button(
          '글로브',
          'cabinet-filter',
          {category:'globe'}
        )}
      </div>

      <div class="bwc-grid">
        ${awards.slice(0,120).map(award => `
          <div class="bwc-card">

            <span style="font-size:32px">
              ${award.category === 'medal'
                ? ({
                    gold:'🥇',
                    silver:'🥈',
                    bronze:'🥉'
                  })[award.type]
                : award.category === 'globe'
                  ? '◈'
                  : '🏆'}
            </span>

            <strong>${esc(award.name)}</strong>

            <span class="bwc-muted">
              ${esc(award.year || '시즌 미정')}
            </span>

            ${button(
              '3D 시상식',
              'award-ceremony',
              {'award-id':award.id}
            )}
          </div>
        `).join('') || `
          <p class="bwc-muted">
            아직 등록된 수상 기록이 없습니다.
          </p>
        `}
      </div>

      <p class="bwc-muted">
        총 ${awards.length}개 수상 기록 ·
        화면에는 최대 120개 표시
      </p>

      <div class="bwc-actions">
        ${button('명예의 전당','hall')}
        ${button('시상식 기록','history')}
        ${button('수상 기록 내보내기','export')}
        ${button('인쇄','print')}
        ${button('닫기','close-panel')}
      </div>
    `);

    return true;
  }


  /* =======================================================
     33. HALL OF FAME
  ======================================================= */

  getHallOfFame(options = {}) {
    const data = call(
      this.roster,
      'getHallOfFame',
      {
        limit:50,
        ...options
      }
    );

    return rowsOf(data)
      .slice(0,100)
      .map((row,index) => ({
        id:text(row.id || row.athleteId),
        name:text(row.name,80),
        country:text(row.country,3),
        rank:
          row.hallOfFameRank ??
          index+1,
        peakOverall:
          row.peakOverall ??
          row.overall ??
          null,
        legacyScore:
          row.legacyScore ?? null,
        wins:
          row.statistics?.wins ??
          row.stats?.wins ??
          null,
        fictional:true
      }));
  }

  openHallOfFame() {
    if (
      !this.root ||
      this.isRaceActive() ||
      !this.ensureOwner()
    ) return false;

    this.revealOverlay();

    const hall = this.getHallOfFame();

    const legacy =
      call(this.career,'getLegacySummary') || {};

    const player = this.getPlayerProfile();

    if (!this.active) {
      this.setText(
        'title',
        'BWP HALL OF FAME'
      );

      this.setText(
        'subtitle',
        '세계 가상 선수 명예의 전당'
      );
    }

    this.showPanel('hall',`
      <span class="bwc-overline">
        GLOBAL HALL OF FAME
      </span>

      <h3>세계 명예의 전당</h3>

      <div class="bwc-scroll">
        <table class="bwc-table">
          <thead>
            <tr>
              <th>순위</th>
              <th>선수</th>
              <th>국가</th>
              <th>최고 OVR</th>
              <th>우승</th>
              <th>레거시 점수</th>
            </tr>
          </thead>

          <tbody>
            ${hall.map(row => `
              <tr>
                <td>${esc(row.rank)}</td>

                <td>${esc(row.name)}</td>

                <td>
                  ${esc(country(row.country).flag)}
                  ${esc(row.country)}
                </td>

                <td>${esc(row.peakOverall ?? '—')}</td>

                <td>${esc(row.wins ?? '—')}</td>

                <td>${esc(row.legacyScore ?? '—')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      ${!hall.length
        ? `<p class="bwc-muted">
            명예의 전당 데이터가 아직 없습니다.
           </p>`
        : ''}

      <h3 style="margin-top:18px">
        나의 레거시
      </h3>

      <div class="bwc-grid">
        <div class="bwc-card">
          선수
          <strong>${esc(player?.name || '—')}</strong>
        </div>

        <div class="bwc-card">
          통산 우승
          <strong>${esc(
            legacy.wins ??
            legacy.statistics?.wins ??
            this.career?.stats?.wins ??
            '—'
          )}</strong>
        </div>

        <div class="bwc-card">
          현재 상태
          <strong>
            ${player?.retired?'은퇴':'활동 중'}
          </strong>
        </div>
      </div>

      <div class="bwc-actions">
        ${button('수상 보관함','cabinet')}
        ${button('닫기','close-panel')}
      </div>
    `);

    return true;
  }


  /* =======================================================
     34. CEREMONY HISTORY SCREEN
  ======================================================= */

  openHistory() {
    if (
      !this.root ||
      this.isRaceActive() ||
      !this.ensureOwner()
    ) return false;

    this.revealOverlay();

    const history = this.getHistory();

    this.showPanel('history',`
      <h3>지난 시상식 다시 보기</h3>

      ${history.map(session => {
        const winner = session.podium.find(
          row=>row.rank===1
        );

        return `
          <div class="bwc-card"
            style="margin-bottom:9px">

            <strong>${esc(session.eventName)}</strong>

            <span class="bwc-muted">
              ${esc(session.season)} 시즌 ·
              ${esc(session.venueName)}
            </span>

            <p>
              우승 또는 수상 선수:
              ${esc(
                winner?.name ||
                session.podium[0]?.name ||
                '—'
              )}
            </p>

            ${button(
              '시상식 재생',
              'open-history-item',
              {'ceremony-id':session.id}
            )}
          </div>
        `;
      }).join('') || `
        <p class="bwc-muted">
          저장된 시상식이 없습니다.
        </p>
      `}

      <div class="bwc-actions">
        ${button('보관함','cabinet')}
        ${button('닫기','close-panel')}
      </div>
    `);

    return true;
  }


  /* =======================================================
     35. PANEL CONTROLLER
  ======================================================= */

  showPanel(name,html) {
    this.panel = name;

    const panel = this.find('panel');

    if (!panel) return false;

    panel.innerHTML = html;

    panel.hidden = false;

    return true;
  }

  closePanel(returnToPhase = true) {
    this.panel = null;

    const panel = this.find('panel');

    if (panel) {
      panel.hidden = true;

      panel.replaceChildren();
    }

    if (!returnToPhase) return true;

    if (!this.active) {
      return this.close();
    }

    if (this.phase === 'summary') {
      return this.renderSummary();
    }

    if (this.phase === 'interview') {
      return this.renderInterview();
    }

    return true;
  }


  /* =======================================================
     36. AUDIO CONTROLS
  ======================================================= */

  async toggleMusic() {
    if (this.music.playing) {
      this.music.stop();

      return true;
    }

    this.music.setEnabled(true);

    const type =
      this.session?.trophyType ||
      'champion';

    const theme =
      CEREMONY_TROPHIES[type]?.type === 'globe'
        ? 'globe'
        : 'victory';

    const played =
      await this.music.play(theme);

    if (!played) {
      this.notify(
        '현재 기기에서 시상식 음악을 재생할 수 없습니다.'
      );
    }

    return played;
  }

  applySettings(settings = {}) {
    if (
      settings.ceremonyQuality &&
      own(
        CEREMONY_QUALITY,
        settings.ceremonyQuality
      )
    ) {
      this.quality =
        settings.ceremonyQuality;
    }

    if (settings.ceremonyVolume != null) {
      this.music.setVolume(
        settings.ceremonyVolume
      );
    }

    if (settings.ceremonyMusic != null) {
      this.music.setEnabled(
        settings.ceremonyMusic
      );
    }

    if (settings.ceremonyCrowd != null) {
      this.crowdEnabled =
        Boolean(settings.ceremonyCrowd);
    }

    if (settings.ceremonyAutoStart != null) {
      this.autoStart =
        Boolean(settings.ceremonyAutoStart);
    }

    if (settings.ceremonyCamera) {
      this.setCamera(
        settings.ceremonyCamera
      );
    }

    this.markDirty();

    return true;
  }


  /* =======================================================
     37. PUBLIC ACTION ROUTER
  ======================================================= */

  handleAction(action,context = {}) {
    const data =
      context.dataset ||
      context.data ||
      context;

    action = String(action)
      .replace(/^ceremony-/,'');
 
    switch (action) {

      case 'open':
        return data.ceremonyId
          ? this.open(data.ceremonyId)
          : this.openLatest();

      case 'close':
        return this.close();

      case 'pause':
        return this.setPaused(!this.paused);

      case 'next':
        return this.nextPhase();

      case 'skip':
        return this.skip();

      case 'music':
        return this.toggleMusic();

      case 'camera-panel':
        return this.renderCameraPanel();

      case 'camera':
        return this.setCamera(data.mode);

      case 'speed':
        return this.setPlaybackSpeed(
          Number(data.speed)
        );

      case 'crowd-toggle':
        this.crowdEnabled =
          !this.crowdEnabled;

        this.markDirty();

        this.renderCameraPanel();

        return true;

      case 'replay': {
        const id = this.session?.id;

        return id ? this.open(id) : false;
      }

      case 'interview-answer': {
        const question =
          this.interview.getQuestion();

        const answer =
          question?.answers[
            Number(data.index)
          ];

        if (!answer) return false;

        const submitted =
          this.interview.submit(answer);

        if (
          submitted &&
          this.phase === 'interview'
        ) {
          this.renderInterview();
        }

        return submitted;
      }

      case 'interview-submit': {
        const input = this.root?.querySelector(
          '[data-bwc-interview-input]'
        );

        const submitted =
          this.interview.submit(input?.value);

        if (!submitted) {
          this.notify(
            '인터뷰 답변을 입력해주세요.'
          );

          return false;
        }

        if (this.phase === 'interview') {
          this.renderInterview();
        }

        return true;
      }

      case 'interview-complete':
        return this.interview.complete();

      case 'interview-skip':
        return this.setPhase('summary');

      case 'cabinet':
        return this.openCabinet();

      case 'cabinet-filter':
        return this.openCabinet({
          category:data.category
        });

      case 'award-ceremony':
        return this.openAwardCeremony(
          data.awardId
        );

      case 'hall':
        return this.openHallOfFame();

      case 'history':
        return this.openHistory();

      case 'open-history-item':
        return this.open(data.ceremonyId);

      case 'close-panel':
        return this.closePanel();

      case 'export':
        return this.downloadReport();

      case 'print':
        if (typeof window !== 'undefined') {
          window.print();
          return true;
        }

        return false;

      default:
        return false;
    }
  }


  /* =======================================================
     38. CEREMONY REPORT / EXPORT
  ======================================================= */

  getDashboard() {
    return {
      active:this.active,
      currentPhase:this.phase,
      phaseProgress:this.getPhaseProgress(),
      session:clone(this.session),
      camera:this.cameraMode,
      quality:this.quality,
      cabinet:this.cabinet.getSummary(),
      ceremonyCount:this.history.length,
      interviews:this.interview.getHistory(),
      hallOfFame:this.getHallOfFame(),
      fictional:true
    };
  }

  getReport() {
    return {
      format:'BWP_CEREMONY_REPORT',
      version:1,
      player:this.getPlayerProfile()?.name || null,
      cabinet:this.cabinet.getSummary(),
      ceremonies:this.getHistory(),
      interviews:this.interview.getHistory(),
      hallOfFame:this.getHallOfFame(),
      fictional:true
    };
  }

  exportJSON() {
    return JSON.stringify(
      this.getReport(),
      null,2
    );
  }

  downloadReport() {
    if (typeof document === 'undefined') {
      return false;
    }

    const blob = new Blob(
      [this.exportJSON()],
      {type:'application/json;charset=utf-8'}
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement('a');

    link.href = url;

    link.download =
      'BWP-AWARDS-AND-CEREMONY.json';

    document.body.append(link);

    link.click();

    link.remove();

    setTimeout(
      ()=>URL.revokeObjectURL(url),
      1000
    );

    return true;
  }


  /* =======================================================
     39. SAVE / RESTORE
  ======================================================= */

  getState() {
    return {
      format:'BWP_CEREMONY',
      version:1,
      ownerId:this.ownerId,
      history:clone(this.history),
      processedRaceIds:[
        ...this.processedRaceIds
      ],
      interviews:
        this.interview.getHistory(),

      settings:{
        quality:this.quality,
        cameraMode:this.cameraMode,
        musicVolume:this.music.volume,
        musicEnabled:this.music.enabled,
        crowdEnabled:this.crowdEnabled,
        autoStart:this.autoStart
      }
    };
  }

  restoreState(state = {}) {
    if (
      state.format !== 'BWP_CEREMONY' ||
      state.version !== 1 ||
      this.active ||
      this.savePromise
    ) return false;

    const profile =
      this.getPlayerProfile();

    if (
      profile?.id &&
      state.ownerId !== profile.id
    ) {
      this.lastError =
        '현재 선수와 시상식 저장 기록이 일치하지 않습니다.';

      return false;
    }

    clearTimeout(this.saveTimer);

    this.ownerId =
      state.ownerId || this.ownerId;

    this.history = arr(state.history)
      .filter(session =>
        session &&
        typeof session.id === 'string' &&
        Array.isArray(session.podium) &&
        session.podium.length > 0
      )
      .slice(-CEREMONY_CONFIG.maximumHistory)
      .map(session => ({
        ...clone(session),

        podium:session.podium
          .filter(row =>
            row &&
            row.id &&
            [1,2,3].includes(Number(row.rank))
          )
          .slice(
            0,CEREMONY_CONFIG.maximumPodiumTeams
          )
          .map(row => ({
            id:text(row.id),
            name:text(row.name,80),
            country:text(row.country,3),
            rank:Number(row.rank),
            medal:medalType(Number(row.rank)),
            player:Boolean(row.player),
            time:optionalNumber(row.time),
            members:arr(row.members).slice(0,8)
          })),

        trophyType:own(
          CEREMONY_TROPHIES,
          session.trophyType
        ) ? session.trophyType : 'champion',

        fictional:true
      }))
      .filter(session=>session.podium.length);

    this.processedRaceIds = new Set(
      arr(state.processedRaceIds)
        .map(String)
        .slice(
          -CEREMONY_CONFIG.maximumProcessedRaces
        )
    );

    this.interview.history =
      clone(
        arr(state.interviews).slice(
          -CEREMONY_CONFIG.maximumInterviews
        )
      );

    const settings = state.settings || {};

    this.quality = own(
      CEREMONY_QUALITY,
      settings.quality
    ) ? settings.quality : 'high';

    this.cameraMode = own(
      CEREMONY_CAMERAS,
      settings.cameraMode
    ) ? settings.cameraMode : 'auto';

    this.music.setVolume(
      settings.musicVolume ??
      CEREMONY_CONFIG.defaultVolume
    );

    this.music.setEnabled(
      settings.musicEnabled !== false
    );

    this.crowdEnabled =
      settings.crowdEnabled !== false;

    this.autoStart =
      settings.autoStart === true;

    this.savedRevision =
      this.revision;

    this.lastError = null;

    return true;
  }

  setSaveSlot(
    slotId,
    manager = this.saveManager
  ) {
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
      !this.autoSave ||
      (!this.saveAdapter && !this.slotId)
    ) return;

    clearTimeout(this.saveTimer);

    this.saveTimer = setTimeout(()=>{
      this.saveTimer = null;

      void this.flushSave();

    },CEREMONY_CONFIG.autosaveDelay);
  }

  async flushSave() {
    clearTimeout(this.saveTimer);

    if (
      this.savedRevision === this.revision
    ) return true;

    if (this.savePromise) {
      return this.savePromise;
    }

    const slotId = this.slotId;

    const manager = this.saveManager;

    const adapter = this.saveAdapter;

    if (
      typeof adapter !== 'function' &&
      (
        !slotId ||
        typeof manager?.updateSlot !== 'function'
      )
    ) {
      this.lastError =
        '시상식 저장 슬롯이 연결되지 않았습니다.';

      return false;
    }

    const task = Promise.resolve().then(
      async()=>{
        try {
          while (
            this.savedRevision !==
            this.revision
          ) {
            const revision = this.revision;

            const state = this.getState();

            let result;

            if (typeof adapter === 'function') {
              result = await adapter(state);

            } else {
              if (this.slotId !== slotId) {
                return false;
              }

              result = await manager.updateSlot(
                slotId,
                data => ({
                  ...data,
                  extensions:{
                    ...(data.extensions || {}),
                    ceremony:state
                  }
                })
              );
            }

            if (result === false) {
              return false;
            }

            this.savedRevision = revision;
          }

          this.lastError = null;

          return true;

        } catch (error) {
          this.lastError = String(
            error.message || error
          );

          return false;
        }
      }
    );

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
     40. EVENT DISPATCHER
  ======================================================= */

  emit(type,detail = {}) {
    if (typeof document === 'undefined') {
      return;
    }

    document.dispatchEvent(
      new CustomEvent(
        `bwp:ceremony:${type}`,
        {
          detail:{
            ceremonyId:
              this.session?.id || null,

            raceId:
              this.session?.raceId || null,

            ...detail
          }
        }
      )
    );
  }


  /* =======================================================
     41. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    return {
      version:CEREMONY_CONFIG.version,

      initialized:this.initialized,
      disposed:this.disposed,

      active:this.active,
      paused:this.paused,

      ownerId:this.ownerId,

      phase:this.phase,

      currentCeremony:
        this.session?.id || null,

      quality:this.quality,

      cameraMode:this.cameraMode,

      scene3D:Boolean(this.scene),

      medalModels:
        Object.keys(CEREMONY_MEDALS).length,

      trophyModels:
        Object.keys(CEREMONY_TROPHIES).length,

      countries:
        Object.keys(CEREMONY_COUNTRIES).length,

      ceremonyHistory:
        this.history.length,

      interviews:
        this.interview.history.length,

      processedRaces:
        this.processedRaceIds.size,

      musicPlaying:
        this.music.playing,

      audioSupported:Boolean(
        globalThis.AudioContext ||
        globalThis.webkitAudioContext
      ),

      savePending:
        this.revision !== this.savedRevision,

      lastError:this.lastError,

      integrations:{
        race:Boolean(this.getRace()),
        career:Boolean(this.career),
        season:Boolean(this.season),
        roster:Boolean(this.roster),
        broadcast:Boolean(this.broadcast),
        audio:Boolean(this.audio),
        ui:Boolean(this.ui),
        venues:Boolean(this.venues),

        save:Boolean(
          this.saveAdapter ||
          (this.saveManager && this.slotId)
        )
      }
    };
  }


  /* =======================================================
     42. RESOURCE CLEANUP
  ======================================================= */

  dispose() {
    if (this.disposed) return;

    this.close();

    this.disposed = true;

    this.initialized = false;

    clearTimeout(this.saveTimer);

    this.abortController.abort();

    this.music.dispose();

    this.root?.remove();

    this.style?.remove();

    this.entry?.remove();

    this.root = null;
    this.style = null;
    this.entry = null;

    this.scene = null;

    this.race = null;
    this.career = null;
    this.season = null;
    this.roster = null;
    this.broadcast = null;
    this.audio = null;
    this.ui = null;
    this.venues = null;
  }
}


/* =========================================================
   43. PUBLIC FACTORIES
========================================================= */

export function createCeremony(options = {}) {
  const manager = new BWPCeremony(options);

  try {
    return manager.initialize();

  } catch (error) {
    manager.dispose();

    throw error;
  }
}

export function createCeremonyManager(options = {}) {
  return createCeremony(options);
}

export function createCeremonyEngine(options = {}) {
  return createCeremony(options);
}

export function createAwardCeremony(options = {}) {
  return createCeremony(options);
}

export function getCeremonyConfig() {
  return clone(CEREMONY_CONFIG);
}

export function getCeremonyMedals() {
  return clone(CEREMONY_MEDALS);
}

export function getCeremonyTrophies() {
  return clone(CEREMONY_TROPHIES);
}

export function getCeremonyCameras() {
  return {...CEREMONY_CAMERAS};
}

export default createCeremony;


/* =========================================================
   BIATHLON WORLD PRO

   EVERY VICTORY HAS A STORY.
   EVERY MEDAL HAS A MEMORY.

   BUILD YOUR LEGACY.

   END OF FILE 29 / 37
========================================================= */
