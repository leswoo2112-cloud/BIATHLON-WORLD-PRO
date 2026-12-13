
/* =========================================================
   BIATHLON WORLD PRO
   FILE 15 / 37 - world/life.js

   3D OPEN WORLD & BRAND CONTRACT EDITION

   INTERIOR WORLD
   ATHLETE DAILY LIFE
   BRAND CONTRACT CENTER
   FREE EQUIPMENT SUPPORT
   SPONSOR NEGOTIATION
   MULTI BRAND CONTRACTS
   BRAND TRANSFER MARKET
   AI ATHLETE TRANSFERS
   EQUIPMENT TRIAL
   CONTRACT SIGNING
   PRESS CONFERENCE
   SMARTPHONE
   VIRTUAL ECONOMY
   LEISURE GAMES
   NPC INTEGRATION
   CAREER AUTOSAVE

   VERSION: 0.5.0
========================================================= */

import * as THREE from 'three';
import * as PlayerModule from './player.js';

/* =========================================================
   01. CONFIGURATION
========================================================= */

export const LIFE_CONFIG = Object.freeze({
  version: '0.5.0',

  interactionDistance: 2.8,
  entranceDistance: 5,

  interiorWidth: 18,
  interiorDepth: 20,
  interiorHeight: 4.2,

  collisionRadius: 0.4,

  startingMoney: 5000,
  currency: 'BWP',
  maxMoney: 999999999,

  maxTransactions: 500,
  maxActivityHistory: 300,
  maxContractHistory: 500,
  maxOffers: 80,

  autosaveDelay: 3,
  autosaveRetry: 15,
  autosaveInterval: 30,

  indoorHoursPerSecond: 1 / 60,

  seasonDays: 365,
  offerDurationDays: 30,
  offerIntervalDays: 30,

  maxInteriorNPCs: 8,
  maxDelta: 0.1
});

const YEAR_HOURS = LIFE_CONFIG.seasonDays * 24;

const EQUIPMENT_CATEGORIES = Object.freeze([
  'skis',
  'boots',
  'poles',
  'bindings',
  'goggles',
  'gloves'
]);

const CATEGORY_LABELS = Object.freeze({
  skis: '스키',
  boots: '부츠',
  poles: '폴',
  bindings: '바인딩',
  goggles: '고글',
  gloves: '장갑'
});


/* =========================================================
   02. BRAND DATABASE

   Fictional sponsorship opportunities.
   No actual commercial agreements.
========================================================= */

export const LIFE_BRANDS = Object.freeze({
  skis: [
    'Madshus', 'Fischer', 'Salomon',
    'Rossignol', 'Atomic'
  ],

  boots: [
    'Madshus', 'Fischer', 'Salomon',
    'Alpina', 'Rossignol'
  ],

  poles: [
    'Swix', 'LEKI', 'One Way',
    'KV+', 'Exel'
  ],

  bindings: [
    'Rottefella', 'Turnamic', 'Prolink'
  ],

  goggles: [
    'Oakley', 'Bliz', 'Julbo', 'Uvex'
  ],

  gloves: [
    'LillSport', 'Hestra', 'Swix', 'Roeckl'
  ]
});


const BRAND_COLORS = Object.freeze({
  Madshus: [0x171c23, 0xd23535],
  Fischer: [0x181c1f, 0xe1d235],
  Salomon: [0x164f96, 0xffffff],
  Rossignol: [0x253a75, 0xd64846],
  Atomic: [0xde3c37, 0xffffff],
  Alpina: [0x252a31, 0xe23938],
  Swix: [0x242831, 0xe94747],
  LEKI: [0x232831, 0xe6c443],
  'One Way': [0x202831, 0xee7c35],
  'KV+': [0x252525, 0x43d0b2]
});


/* =========================================================
   03. CONTRACT LEVELS

   All values are fictional game balancing parameters.
========================================================= */

export const CONTRACT_TIERS = Object.freeze({

  TEAM: {
    label: '팀 기본 지원',
    threshold: 0,
    annual: 0,
    equipment: 1,
    years: 1,
    winBonus: 0,
    medalBonus: 0
  },

  JUNIOR: {
    label: '주니어 계약',
    threshold: 15,
    annual: 1500,
    equipment: 2,
    years: 1,
    winBonus: 150,
    medalBonus: 60
  },

  DEVELOPMENT: {
    label: '성장 지원 계약',
    threshold: 30,
    annual: 4000,
    equipment: 3,
    years: 2,
    winBonus: 400,
    medalBonus: 160
  },

  PRO: {
    label: '프로 계약',
    threshold: 50,
    annual: 12000,
    equipment: 6,
    years: 2,
    winBonus: 1200,
    medalBonus: 500
  },

  ELITE: {
    label: '엘리트 계약',
    threshold: 70,
    annual: 25000,
    equipment: 10,
    years: 3,
    winBonus: 2500,
    medalBonus: 1000
  },

  SIGNATURE: {
    label: '시그니처 계약',
    threshold: 85,
    annual: 50000,
    equipment: 14,
    years: 4,
    winBonus: 4000,
    medalBonus: 1800
  },

  LEGEND: {
    label: '레전드 계약',
    threshold: 95,
    annual: 80000,
    equipment: 18,
    years: 5,
    winBonus: 6000,
    medalBonus: 2500
  }
});


/* =========================================================
   04. FACILITY DATABASE

   equipment-shop remains an outdoor compatibility ID.
   Its gameplay function is now the brand contract center.
========================================================= */

export const LIFE_FACILITIES = Object.freeze({

  hotel: {
    name: 'ATHLETE HOTEL',
    label: '선수촌 호텔 및 숙소',
    theme: 'hotel',
    color: 0x385575,
    roles: ['staff']
  },

  restaurant: {
    name: 'ATHLETE RESTAURANT',
    label: '선수촌 식당',
    theme: 'restaurant',
    color: 0x986c43,
    roles: ['staff', 'athlete', 'athlete']
  },

  'brand-center': {
    name: 'GLOBAL BRAND CONTRACT CENTER',
    label: '글로벌 브랜드 계약 센터',
    theme: 'brand',
    color: 0x286db1,
    roles: ['sponsor', 'service']
  },

  science: {
    name: 'SPORTS SCIENCE CENTER',
    label: '스포츠과학센터',
    theme: 'science',
    color: 0x388ba3,
    roles: ['analyst']
  },

  service: {
    name: 'SKI SERVICE ROOM',
    label: '스키 서비스룸',
    theme: 'service',
    color: 0x4a6b82,
    roles: ['service']
  },

  'team-office': {
    name: 'NATIONAL TEAM OFFICE',
    label: '국가대표팀 사무실',
    theme: 'office',
    color: 0x244b78,
    roles: ['headCoach', 'coach', 'analyst', 'athlete']
  },

  'athlete-village': {
    name: 'ATHLETE COMMUNITY CENTER',
    label: '선수촌 커뮤니티센터',
    theme: 'leisure',
    color: 0x3f8975,
    roles: ['athlete', 'staff']
  },

  stadium: {
    name: 'STADIUM LOUNGE',
    label: '경기장 선수 라운지',
    theme: 'stadium',
    color: 0x365b83,
    roles: ['athlete', 'coach']
  },

  museum: {
    name: 'WINTER SPORTS MUSEUM',
    label: '동계스포츠 박물관',
    theme: 'museum',
    color: 0x9d854d,
    roles: ['staff', 'spectator']
  },

  'media-center': {
    name: 'MEDIA & BROADCAST CENTER',
    label: '미디어센터',
    theme: 'media',
    color: 0x405779,
    roles: ['reporter', 'reporter']
  }
});


const FACILITY_ALIASES = {
  'equipment-shop': 'brand-center'
};

function facilityID(id) {
  return FACILITY_ALIASES[id] || id;
}

function outdoorFacilityID(id) {
  return id === 'brand-center'
    ? 'equipment-shop'
    : id;
}


/* =========================================================
   05. DAILY LIFE DATABASE
========================================================= */

export const LIFE_MEALS = Object.freeze([
  {
    id: 'breakfast',
    name: '호텔 조식',
    price: 35,
    description: '빵, 달걀, 과일, 음료'
  },
  {
    id: 'korean-meal',
    name: '한식 정식',
    price: 50,
    description: '밥, 국, 반찬'
  },
  {
    id: 'pasta',
    name: '파스타 세트',
    price: 45,
    description: '파스타, 샐러드'
  },
  {
    id: 'sandwich',
    name: '샌드위치 세트',
    price: 30,
    description: '샌드위치와 음료'
  },
  {
    id: 'team-dinner',
    name: '팀 저녁 식사',
    price: 60,
    description: '팀원들과 함께하는 식사'
  },
  {
    id: 'juice',
    name: '과일주스',
    price: 10,
    description: '게임 속 음료'
  }
]);


export const LIFE_DEFAULT_SCHEDULE = Object.freeze([
  [7, '아침 식사', 'restaurant'],
  [9, '팀 일정 및 훈련', 'stadium'],
  [12, '점심 식사', 'restaurant'],
  [13, '휴식 및 자유시간', 'hotel'],
  [15, '경기 데이터 확인', 'science'],
  [16, '장비 및 후원 일정', 'brand-center'],
  [17, '팀 활동', 'team-office'],
  [18, '저녁 식사', 'restaurant'],
  [20, '개인 자유시간', 'athlete-village'],
  [22, '숙소 휴식', 'hotel']
]);


export const LIFE_LEISURE_GAMES = Object.freeze({
  basketball: {
    label: '농구 챌린지',
    rounds: 5,
    cycle: 1.6,
    maxScore: 15
  },

  bowling: {
    label: '볼링 챌린지',
    rounds: 5,
    cycle: 2.1,
    maxScore: 50
  },

  tableTennis: {
    label: '탁구 챌린지',
    rounds: 5,
    cycle: 1.2,
    maxScore: 10
  }
});


/* =========================================================
   06. UTILITIES
========================================================= */

const clamp = (value, min, max) => {
  const n = Number(value);

  return Number.isFinite(n)
    ? Math.max(min, Math.min(max, n))
    : min;
};

const integer = (value, min, max) =>
  Math.round(clamp(value, min, max));

const money = value =>
  integer(value, 0, LIFE_CONFIG.maxMoney);

const text = (value, limit = 400) =>
  String(value ?? '').trim().slice(0, limit);

const copy = value =>
  JSON.parse(JSON.stringify(value));

const validPosition = p =>
  Boolean(
    p &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    Number.isFinite(p.z)
  );

const vec = p =>
  new THREE.Vector3(p.x, p.y, p.z);

const plain = p => ({
  x: p.x,
  y: p.y,
  z: p.z
});

const distanceXZ = (a, b) =>
  Math.hypot(a.x - b.x, a.z - b.z);

const normalizeBrand = value =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const sameBrand = (a, b) =>
  normalizeBrand(a) === normalizeBrand(b);

function pushBounded(array, entry, max) {
  array.push(entry);

  if (array.length > max) {
    array.splice(0, array.length - max);
  }

  return entry;
}

function formatMoney(value) {
  return `${money(value).toLocaleString('ko-KR')} BWP`;
}

function formatClock(totalHours) {
  const t = Math.max(0, Number(totalHours) || 0);

  const day = Math.floor(t / 24) + 1;
  const minute = Math.floor((t % 24) * 60);

  const h = Math.floor(minute / 60);
  const m = minute % 60;

  return (
    `${day}일차 ` +
    `${String(h).padStart(2, '0')}:` +
    `${String(m).padStart(2, '0')}`
  );
}

function equipmentKey(category, id) {
  return `${category}:${id}`;
}

function seededRandom(seed) {
  let state = seed >>> 0;

  return () => {
    state = (
      Math.imul(state, 1664525) + 1013904223
    ) >>> 0;

    return state / 4294967296;
  };
}

function safeColor(value, fallback) {
  if (typeof value === 'number') return value;

  if (
    typeof value === 'string' &&
    /^#[0-9a-f]{6}$/i.test(value)
  ) return value;

  return fallback;
}

function disposeTree(root) {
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
      : [object.material];

    for (const material of list) {
      if (!material) continue;

      materials.add(material);

      for (const value of Object.values(material)) {
        if (value?.isTexture) textures.add(value);
      }
    }
  });

  root.removeFromParent();

  textures.forEach(v => v.dispose());
  materials.forEach(v => v.dispose());
  geometries.forEach(v => v.dispose());
}


/* =========================================================
   07. EQUIPMENT CATALOG ADAPTER

   Uses player.js equipment when available.
   Adds generic fictional variants as a fallback.
========================================================= */

export class LifeEquipmentCatalog {

  constructor(player) {
    this.categories = {};

    const supplied =
      PlayerModule.EQUIPMENT_CATALOG || {};

    const equipped =
      player?.getEquipment?.() || {};

    for (const category of EQUIPMENT_CATEGORIES) {

      const rows = Array.isArray(supplied[category])
        ? supplied[category]
        : [];

      this.categories[category] = rows
        .filter(item => item && item.id)
        .map(item => ({
          ...item,
          id: String(item.id),
          category
        }));

      const current = equipped[category];

      if (
        current &&
        typeof current === 'object' &&
        current.id &&
        !this.find(category, current.id)
      ) {
        this.categories[category].push({
          ...current,
          category
        });
      }

      for (const brand of LIFE_BRANDS[category]) {

        const exists = this.categories[category]
          .some(item => sameBrand(item.brand, brand));

        if (exists) continue;

        const colors =
          BRAND_COLORS[brand] ||
          [0x26394b, 0x72b5df];

        this.categories[category].push({
          id: `bwp-${category}-${normalizeBrand(brand)}`,

          category,
          brand,

          model: 'BWP TEAM SERIES',

          color: colors[0],
          accent: colors[1],

          fictional: true
        });
      }
    }
  }

  list(category, brand = null) {
    const rows = this.categories[category] || [];

    return brand
      ? rows.filter(item => sameBrand(item.brand, brand))
      : rows;
  }

  find(category, id) {
    return this.list(category)
      .find(item => item.id === id) || null;
  }

  brands(category) {
    return [...new Set(
      this.list(category)
        .map(item => item.brand)
        .filter(Boolean)
    )];
  }

  getTeamItem(category) {
    return this.list(category)[0] || null;
  }

  compatibility(category, item, equipped = {}) {

    /*
       Only check compatibility if the equipment catalog
       explicitly supplies matching system metadata.
    */

    const system = item?.bindingSystem || item?.system;

    if (!system) {
      return {
        ok: true,
        verified: false,
        message: '호환성 데이터 미등록'
      };
    }

    const otherCategory =
      category === 'boots'
        ? 'bindings'
        : category === 'bindings'
          ? 'boots'
          : null;

    if (!otherCategory) {
      return { ok: true, verified: false };
    }

    const other = equipped[otherCategory];

    const otherSystem =
      other?.bindingSystem || other?.system;

    if (!otherSystem) {
      return { ok: true, verified: false };
    }

    return {
      ok: system === otherSystem,
      verified: true,
      message: system === otherSystem
        ? '게임 장비 호환'
        : '장비 시스템이 서로 다릅니다.'
    };
  }
}


/* =========================================================
   08. VIRTUAL ECONOMY

   Equipment cannot be purchased.
   Inventory is supplied through teams and contracts.
========================================================= */

export class LifeEconomy {

  constructor(manager, options = {}) {
    this.manager = manager;

    this.balance = money(
      options.balance ?? LIFE_CONFIG.startingMoney
    );

    this.transactions = [];
    this.inventory = new Map();

    this.nextId = 1;
    this.totalIncome = 0;
    this.totalExpenses = 0;
  }

  canAfford(amount) {
    return Number.isFinite(amount) &&
      amount >= 0 &&
      this.balance >= money(amount);
  }

  transaction(type, amount, description, metadata = {}) {

    if (!['income', 'expense'].includes(type)) {
      return null;
    }

    if (!Number.isFinite(amount) || amount < 0) {
      return null;
    }

    amount = money(amount);

    if (type === 'expense' && !this.canAfford(amount)) {
      return null;
    }

    const before = this.balance;

    this.balance = type === 'income'
      ? money(this.balance + amount)
      : money(this.balance - amount);

    const actual = Math.abs(this.balance - before);

    if (type === 'income') {
      this.totalIncome += actual;
    } else {
      this.totalExpenses += actual;
    }

    const entry = pushBounded(
      this.transactions,
      {
        id: `transaction-${this.nextId++}`,
        type,
        amount: actual,
        balance: this.balance,
        description: text(description, 160),
        time: this.manager.clock,
        metadata: {
          category: text(metadata.category, 60),
          itemId: text(metadata.itemId, 100)
        }
      },
      LIFE_CONFIG.maxTransactions
    );

    this.manager.markDirty();

    this.manager.emit('transaction', entry);

    return copy(entry);
  }

  earn(amount, description = '게임 보상') {
    return this.transaction(
      'income', amount, description
    );
  }

  spend(amount, description, metadata = {}) {
    return this.transaction(
      'expense', amount, description, metadata
    );
  }

  hasItem(category, id) {
    return this.inventory.has(
      equipmentKey(category, id)
    );
  }

  registerEquipment(
    category,
    id,
    source = 'team',
    quantity = 1
  ) {
    const item = this.manager.catalog.find(category, id);

    if (!item) return false;

    const key = equipmentKey(category, id);

    const previous = this.inventory.get(key);

    if (previous) {

      previous.quantity = integer(
        previous.quantity + quantity, 1, 999
      );

      previous.condition = 100;

      previous.source = text(source, 80);

    } else {

      this.inventory.set(key, {
        key,
        category,
        id,
        source: text(source, 80),
        quantity: integer(quantity, 1, 999),
        condition: 100,
        acquiredAt: this.manager.clock
      });
    }

    this.manager.markDirty();

    return true;
  }

  getInventory() {
    return [...this.inventory.values()]
      .map(entry => ({
        ...entry,
        item: this.manager.catalog.find(
          entry.category, entry.id
        )
      }))
      .filter(entry => entry.item);
  }

  getState() {
    return copy({
      balance: this.balance,
      totalIncome: this.totalIncome,
      totalExpenses: this.totalExpenses,
      nextId: this.nextId,
      inventory: [...this.inventory.values()],
      transactions: this.transactions
    });
  }

  restoreState(state = {}) {

    this.balance = money(
      state.balance ?? LIFE_CONFIG.startingMoney
    );

    this.totalIncome = money(state.totalIncome || 0);
    this.totalExpenses = money(state.totalExpenses || 0);

    this.nextId = integer(
      state.nextId ?? 1, 1, Number.MAX_SAFE_INTEGER
    );

    this.transactions = Array.isArray(state.transactions)
      ? state.transactions.slice(-LIFE_CONFIG.maxTransactions)
      : [];

    this.inventory.clear();

    const rows = Array.isArray(state.inventory)
      ? state.inventory.slice(0, 500)
      : [];

    for (const entry of rows) {

      if (
        !entry ||
        !this.manager.catalog.find(entry.category, entry.id)
      ) continue;

      const key = equipmentKey(
        entry.category, entry.id
      );

      this.inventory.set(key, {
        key,
        category: entry.category,
        id: entry.id,
        quantity: integer(entry.quantity ?? 1, 1, 999),
        condition: clamp(entry.condition ?? 100, 0, 100),
        source: text(entry.source || 'legacy', 80),
        acquiredAt: Number(entry.acquiredAt) || 0
      });
    }
  }
}


/* =========================================================
   09. BRAND CONTRACT ENGINE
========================================================= */

export class LifeContractEngine {

  constructor(manager) {
    this.manager = manager;

    this.contracts = [];
    this.offers = [];
    this.history = [];

    this.aiContracts = [];
    this.aiHistory = [];

    this.notifications = [];

    this.brandInterest = {};
    this.brandLoyalty = {};

    this.processedRaceIds = [];

    this.nextId = 1;

    this.lastSeason =
      this.getSeasonIndex();

    this.nextMarketAt = manager.clock;

    this.reputation = 20;

    this.stats = {
      starts: 0,
      wins: 0,
      medals: 0,
      teamContribution: 0
    };

    this.pendingAnnouncement = null;
  }

  getSeasonIndex() {
    return Math.floor(
      this.manager.clock / YEAR_HOURS
    );
  }

  getCareerRating() {

    const external =
      this.manager.getCareerContext();

    const overall = clamp(
      external.overall ?? 40, 0, 100
    );

    const reputation = clamp(
      external.reputation ?? this.reputation, 0, 100
    );

    const contribution = clamp(
      external.teamContribution ??
      this.stats.teamContribution,
      0, 100
    );

    const experience = clamp(
      this.stats.starts * 1.2, 0, 100
    );

    const results = clamp(
      this.stats.wins * 5 +
      this.stats.medals * 2,
      0, 100
    );

    return Math.round(
      overall * 0.30 +
      reputation * 0.30 +
      contribution * 0.10 +
      experience * 0.15 +
      results * 0.15
    );
  }

  getEligibleTier() {
    const rating = this.getCareerRating();

    return Object.keys(CONTRACT_TIERS)
      .filter(id =>
        rating >= CONTRACT_TIERS[id].threshold
      )
      .at(-1) || 'TEAM';
  }

  getActiveContracts() {
    return this.contracts.filter(contract =>
      contract.status === 'active' &&
      contract.endAt > this.manager.clock
    );
  }

  getActiveContract(category) {

    return this.getActiveContracts()
      .find(contract =>
        contract.categories.includes(category)
      ) || null;
  }

  getOffers() {
    return this.offers.filter(offer =>
      ['pending', 'negotiated'].includes(offer.status) &&
      offer.expiresAt > this.manager.clock
    );
  }

  getOffer(id) {
    return this.offers.find(
      offer => offer.id === id
    ) || null;
  }

  getContract(id) {
    return this.contracts.find(
      contract => contract.id === id
    ) || null;
  }

  getConflicts(categories, excludeId = null) {

    return this.getActiveContracts()
      .filter(contract =>
        contract.id !== excludeId &&
        contract.categories.some(category =>
          categories.includes(category)
        )
      );
  }

  isBrandAllowed(category, brand) {

    const contract =
      this.getActiveContract(category);

    return !contract ||
      !contract.exclusive ||
      sameBrand(contract.brand, brand);
  }

  createOffer(options = {}) {

    this.expireOffers();

    if (this.getOffers().length >= LIFE_CONFIG.maxOffers) {
      return null;
    }

    const brand = text(options.brand, 40);

    const categories = [
      ...new Set(options.categories || [])
    ].filter(category =>
      EQUIPMENT_CATEGORIES.includes(category) &&
      this.manager.catalog
        .list(category, brand).length > 0
    );

    if (!brand || !categories.length) return null;

    const tier = Object.hasOwn(
      CONTRACT_TIERS, options.tier
    )
      ? options.tier
      : this.getEligibleTier();

    const base = CONTRACT_TIERS[tier];

    const duplicate = this.getOffers().find(offer =>
      sameBrand(offer.brand, brand) &&
      offer.categories.length === categories.length &&
      offer.categories.every(category =>
        categories.includes(category)
      ) &&
      offer.type === (options.type || 'new')
    );

    if (duplicate) return copy(duplicate);

    const quantity = Object.fromEntries(
      categories.map(category => [
        category,
        integer(
          options.quantity?.[category] ??
          base.equipment,
          1, 50
        )
      ])
    );

    const offer = {
      id: `offer-${this.nextId++}`,

      brand,
      categories,
      tier,

      type: [
        'new', 'renewal', 'transfer', 'return'
      ].includes(options.type)
        ? options.type
        : 'new',

      renewalContractId:
        options.renewalContractId || null,

      years: integer(
        options.years ?? base.years, 1, 5
      ),

      annual: money(options.annual ?? base.annual),

      winBonus: money(
        options.winBonus ?? base.winBonus
      ),

      medalBonus: money(
        options.medalBonus ?? base.medalBonus
      ),

      quantity,

      exclusive: options.exclusive !== false,

      serviceSupport:
        options.serviceSupport ??
        ['PRO', 'ELITE', 'SIGNATURE', 'LEGEND']
          .includes(tier),

      prototypeAccess:
        ['ELITE', 'SIGNATURE', 'LEGEND']
          .includes(tier),

      promotionalEvents:
        integer(options.promotionalEvents ?? 2, 0, 12),

      negotiationRounds: 0,

      createdAt: this.manager.clock,

      expiresAt:
        this.manager.clock +
        LIFE_CONFIG.offerDurationDays * 24,

      status: 'pending'
    };

    offer.originalTerms = {
      annual: offer.annual,
      years: offer.years,
      quantity: { ...offer.quantity },
      winBonus: offer.winBonus,
      medalBonus: offer.medalBonus
    };

    pushBounded(
      this.offers,
      offer,
      LIFE_CONFIG.maxOffers * 3
    );

    this.notify(
      `${brand} 브랜드 계약 제안`,
      `${CONTRACT_TIERS[tier].label} · ` +
      `${categories.map(v => CATEGORY_LABELS[v]).join(', ')}`,
      'offer',
      offer.id
    );

    this.manager.markDirty();

    this.manager.emit('contract-offer', copy(offer));

    return copy(offer);
  }


  /* =======================================================
     10. AUTOMATIC OFFER GENERATION
  ======================================================= */

  generateMarketOffers(force = false) {

    const now = this.manager.clock;

    if (!force && now < this.nextMarketAt) {
      return [];
    }

    this.nextMarketAt =
      now + LIFE_CONFIG.offerIntervalDays * 24;

    const tier = this.getEligibleTier();

    if (tier === 'TEAM') return [];

    const generated = [];

    const random = this.manager.random;

    for (const category of EQUIPMENT_CATEGORIES) {

      const current = this.getActiveContract(category);

      const brands = this.manager.catalog.brands(category)
        .filter(brand =>
          !current || !sameBrand(current.brand, brand)
        );

      if (!brands.length) continue;

      const probability = current ? 0.35 : 0.72;

      if (!force && random() > probability) continue;

      const brand =
        brands[Math.floor(random() * brands.length)];

      const previous = this.history.some(row =>
        row.brand === brand &&
        row.categories?.includes(category)
      );

      const offer = this.createOffer({
        brand,
        categories: [category],
        tier,
        type: current
          ? 'transfer'
          : previous
            ? 'return'
            : 'new'
      });

      if (offer) generated.push(offer);

      if (generated.length >= 4) break;
    }

    this.manager.markDirty();

    return generated;
  }

  requestBrandMeeting(brand, category) {

    if (this.manager.facilityId !== 'brand-center') {
      return null;
    }

    if (
      !this.manager.catalog.list(category, brand).length
    ) return null;

    const tier = this.getEligibleTier();

    if (tier === 'TEAM') {
      this.manager.notify(
        '현재는 팀 기본 지원 단계입니다.'
      );

      return null;
    }

    const existing = this.getActiveContract(category);

    if (existing && sameBrand(existing.brand, brand)) {
      return this.requestRenewal(existing.id);
    }

    return this.createOffer({
      brand,
      categories: [category],
      tier,
      type: existing ? 'transfer' : 'new'
    });
  }


  /* =======================================================
     11. CONTRACT NEGOTIATION
  ======================================================= */

  negotiate(id, requested = {}) {

    const offer = this.getOffer(id);

    if (
      !offer ||
      !this.getOffers().includes(offer)
    ) {
      return { ok: false, reason: '유효하지 않은 제안입니다.' };
    }

    if (this.manager.facilityId !== 'brand-center') {
      return {
        ok: false,
        reason: '브랜드 계약 센터에서 협상해 주세요.'
      };
    }

    if (offer.negotiationRounds >= 5) {
      return {
        ok: false,
        reason: '현재 제안의 협상 횟수를 모두 사용했습니다.'
      };
    }

    offer.negotiationRounds++;

    const original = offer.originalTerms;

    const annual = money(
      requested.annual ?? offer.annual
    );

    const years = integer(
      requested.years ?? offer.years, 1, 5
    );

    const winBonus = money(
      requested.winBonus ?? offer.winBonus
    );

    const medalBonus = money(
      requested.medalBonus ?? offer.medalBonus
    );

    const quantities = Object.fromEntries(
      offer.categories.map(category => [
        category,
        integer(
          requested.quantity?.[category] ??
          offer.quantity[category],
          1, 50
        )
      ])
    );

    const loyalty = clamp(
      this.brandLoyalty[offer.brand] || 0,
      0, 100
    );

    const bargainingPower =
      1.10 +
      this.getCareerRating() / 250 +
      loyalty / 500;

    const annualLimit =
      Math.round(original.annual * bargainingPower);

    const bonusLimit = 1.25;

    let accepted =
      annual <= annualLimit &&
      years <= Math.min(5, original.years + 1) &&
      winBonus <= original.winBonus * bonusLimit &&
      medalBonus <= original.medalBonus * bonusLimit;

    for (const category of offer.categories) {
      if (
        quantities[category] >
        original.quantity[category] + 2
      ) {
        accepted = false;
      }
    }

    if (accepted) {

      Object.assign(offer, {
        annual,
        years,
        winBonus,
        medalBonus,
        quantity: quantities,
        status: 'negotiated'
      });

    } else {

      offer.annual = Math.min(annual, annualLimit);

      offer.years = Math.min(
        years, original.years + 1, 5
      );

      offer.winBonus = Math.min(
        winBonus,
        Math.round(original.winBonus * bonusLimit)
      );

      offer.medalBonus = Math.min(
        medalBonus,
        Math.round(original.medalBonus * bonusLimit)
      );

      for (const category of offer.categories) {

        offer.quantity[category] = Math.min(
          quantities[category],
          original.quantity[category] + 2
        );
      }

      offer.status = 'negotiated';
    }

    this.recordHistory('negotiation', offer);

    this.manager.markDirty();

    return {
      ok: true,
      accepted,
      counterOffer: !accepted,
      offer: copy(offer),
      message: accepted
        ? '브랜드가 역제안을 수락했습니다.'
        : '브랜드가 수정 계약 조건을 제안했습니다.'
    };
  }


  /* =======================================================
     12. CONTRACT TERMINATION
  ======================================================= */

  getTerminationFee(contractId) {

    const contract = this.getContract(contractId);

    if (
      !contract ||
      contract.status !== 'active'
    ) return 0;

    const remaining = Math.max(
      0,
      contract.endAt - this.manager.clock
    );

    const years = remaining / YEAR_HOURS;

    return money(
      contract.annual * years * 0.25
    );
  }

  terminateContract(id, options = {}) {

    const contract = this.getContract(id);

    if (
      !contract ||
      contract.status !== 'active' ||
      contract.endAt <= this.manager.clock
    ) return false;

    if (!options.confirmed) return false;

    const fee = this.getTerminationFee(id);

    if (!this.manager.economy.canAfford(fee)) {
      this.manager.notify('가상 계약 해지 비용이 부족합니다.');
      return false;
    }

    if (
      fee > 0 &&
      !this.manager.economy.spend(
        fee,
        `${contract.brand} 계약 해지`
      )
    ) return false;

    this.closeContract(
      contract,
      'terminated',
      options.reason || 'player-request'
    );

    this.manager.reconcileEquipment();

    return true;
  }

  closeContract(contract, status, reason = '') {

    contract.status = status;
    contract.closedAt = this.manager.clock;
    contract.closeReason = reason;

    if (status === 'expired' || status === 'renewed') {

      this.brandLoyalty[contract.brand] = clamp(
        (this.brandLoyalty[contract.brand] || 0) + 10,
        0, 100
      );
    }

    this.recordHistory(status, contract);

    this.manager.markDirty();
  }


  /* =======================================================
     13. CONTRACT SIGNING & BRAND TRANSFER
  ======================================================= */

  signOffer(id, options = {}) {

    const offer = this.getOffer(id);

    if (
      !offer ||
      !this.getOffers().includes(offer)
    ) {
      return {
        ok: false,
        reason: '만료되었거나 유효하지 않은 계약입니다.'
      };
    }

    if (this.manager.facilityId !== 'brand-center') {
      return {
        ok: false,
        reason: '3D 브랜드 계약 센터를 방문해 주세요.'
      };
    }

    if (!options.confirmed) {
      return {
        ok: false,
        reason: '계약서 확인 및 서명이 필요합니다.'
      };
    }

    const conflicts = this.getConflicts(
      offer.categories
    );

    const transfers = conflicts.filter(contract =>
      !sameBrand(contract.brand, offer.brand)
    );

    const renewals = conflicts.filter(contract =>
      sameBrand(contract.brand, offer.brand)
    );

    /*
       Multi-category contracts are treated as a whole.
       Splitting one requires a separate amended agreement.
    */

    for (const contract of conflicts) {

      const partial =
        contract.categories.some(category =>
          !offer.categories.includes(category)
        );

      if (partial) {
        return {
          ok: false,
          reason:
            '기존 복수 부문 계약 전체를 포함하는 제안이 필요합니다.'
        };
      }
    }

    if (transfers.length && !options.allowTransfer) {
      return {
        ok: false,
        reason: '기존 브랜드 이적 확인이 필요합니다.'
      };
    }

    const transferFee = transfers.reduce(
      (sum, contract) =>
        sum + this.getTerminationFee(contract.id),
      0
    );

    if (
      !this.manager.economy.canAfford(transferFee)
    ) {
      return {
        ok: false,
        reason: '기존 계약 해지 비용이 부족합니다.'
      };
    }

    this.manager.endEquipmentTrial();

    if (transferFee > 0) {

      const payment = this.manager.economy.spend(
        transferFee,
        '브랜드 이적 계약 종료 비용'
      );

      if (!payment) {
        return {
          ok: false,
          reason: '이적 비용 처리에 실패했습니다.'
        };
      }
    }

    const previousBrands = conflicts.map(
      contract => contract.brand
    );

    for (const contract of transfers) {
      this.closeContract(
        contract,
        'transferred',
        `transfer-to-${offer.brand}`
      );
    }

    for (const contract of renewals) {
      this.closeContract(
        contract,
        'renewed',
        'new-agreement'
      );
    }

    const now = this.manager.clock;

    const renewalEnd = renewals.length
      ? Math.max(
          now,
          ...renewals.map(contract => contract.endAt)
        )
      : now;

    const contract = {
      id: `contract-${this.nextId++}`,

      offerId: offer.id,

      brand: offer.brand,
      categories: [...offer.categories],
      tier: offer.tier,

      annual: offer.annual,
      winBonus: offer.winBonus,
      medalBonus: offer.medalBonus,

      quantity: { ...offer.quantity },

      years: offer.years,

      exclusive: offer.exclusive,
      serviceSupport: offer.serviceSupport,
      prototypeAccess: offer.prototypeAccess,

      promotionalEvents: offer.promotionalEvents,

      signedAt: now,
      startAt: now,

      endAt:
        renewalEnd + offer.years * YEAR_HOURS,

      nextAnnualPaymentAt:
        renewals.length
          ? renewalEnd
          : now + YEAR_HOURS,

      nextEquipmentAt:
        renewals.length
          ? renewalEnd
          : now + YEAR_HOURS,

      supportRemaining: renewals.length
        ? Object.fromEntries(
            offer.categories.map(category => [category, 0])
          )
        : { ...offer.quantity },

      previousBrands,

      status: 'active',

      signed: true
    };

    this.contracts.push(contract);

    offer.status = 'signed';

    if (!renewals.length) {
      this.manager.economy.earn(
        contract.annual,
        `${contract.brand} 연간 후원금`
      );
    }

    const action = transfers.length
      ? 'transfer'
      : renewals.length
        ? 'renewal'
        : 'signed';

    this.recordHistory(action, contract);

    this.pendingAnnouncement = {
      contractId: contract.id,
      brand: contract.brand,
      previousBrands,
      type: action,
      time: now
    };

    this.notify(
      `${contract.brand} 계약 체결`,
      '서비스룸에서 지원 장비를 확인하세요.',
      action,
      contract.id
    );

    this.manager.addNews(
      'brand-contract',
      `${contract.brand} 신규 계약`,
      previousBrands.length
        ? `${previousBrands.join(', ')} 계약을 변경했습니다.`
        : `${contract.brand}와 가상 후원 계약을 체결했습니다.`
    );

    this.manager.reconcileEquipment();

    this.manager.markDirty();

    this.manager.emit('contract-signed', {
      ...copy(contract),
      transferFee
    });

    return {
      ok: true,
      contract: copy(contract),
      transferFee
    };
  }


  /* =======================================================
     14. RENEWAL & REJECTION
  ======================================================= */

  requestRenewal(id) {

    const contract = this.getContract(id);

    if (
      !contract ||
      !['active', 'expired'].includes(contract.status)
    ) return null;

    const remaining = contract.endAt - this.manager.clock;

    if (
      contract.status === 'active' &&
      remaining > 120 * 24
    ) {

      this.manager.notify(
        '게임 내 재계약 협상 기간은 만료 120일 전부터입니다.'
      );

      return null;
    }

    const tier = this.getEligibleTier();

    const currentTier =
      CONTRACT_TIERS[contract.tier];

    const nextTier = CONTRACT_TIERS[tier];

    return this.createOffer({
      brand: contract.brand,
      categories: contract.categories,

      tier: nextTier.threshold >= currentTier.threshold
        ? tier
        : contract.tier,

      type: 'renewal',
      renewalContractId: contract.id,

      annual: Math.round(contract.annual * 1.08)
    });
  }

  rejectOffer(id) {

    const offer = this.getOffer(id);

    if (!offer || !this.getOffers().includes(offer)) {
      return false;
    }

    offer.status = 'rejected';

    this.recordHistory('offer-rejected', offer);

    this.manager.markDirty();

    return true;
  }

  expireOffers() {

    for (const offer of this.offers) {

      if (
        ['pending', 'negotiated'].includes(offer.status) &&
        offer.expiresAt <= this.manager.clock
      ) {
        offer.status = 'expired';
      }
    }
  }


  /* =======================================================
     15. FREE EQUIPMENT SUPPORT
  ======================================================= */

  claimEquipment(contractId, category, itemId) {

    if (this.manager.facilityId !== 'service') {
      return {
        ok: false,
        reason: '서비스룸에서 지원 장비를 수령할 수 있습니다.'
      };
    }

    const contract = this.getContract(contractId);

    if (
      !contract ||
      !this.getActiveContracts().includes(contract) ||
      !contract.categories.includes(category)
    ) {
      return {
        ok: false,
        reason: '활성화된 장비 계약이 없습니다.'
      };
    }

    const item = this.manager.catalog.find(
      category, itemId
    );

    if (
      !item ||
      !sameBrand(item.brand, contract.brand)
    ) {
      return {
        ok: false,
        reason: '계약 브랜드 장비만 지원받을 수 있습니다.'
      };
    }

    if ((contract.supportRemaining[category] || 0) <= 0) {
      return {
        ok: false,
        reason: '이번 계약 연도의 장비 지원 수량을 모두 사용했습니다.'
      };
    }

    const registered = this.manager.economy.registerEquipment(
      category,
      itemId,
      contract.id,
      1
    );

    if (!registered) {
      return {
        ok: false,
        reason: '장비 등록에 실패했습니다.'
      };
    }

    contract.supportRemaining[category]--;

    this.recordHistory('equipment-support', contract, {
      category,
      itemId
    });

    this.manager.recordActivity(
      'equipment-support',
      `${contract.brand} ${item.model}`,
      { category, itemId }
    );

    this.manager.markDirty();

    return {
      ok: true,
      item: { ...item },
      remaining: contract.supportRemaining[category]
    };
  }


  /* =======================================================
     16. ANNUAL PAYMENTS & CONTRACT EXPIRATION
  ======================================================= */

  updateContracts() {

    let changed = false;

    const now = this.manager.clock;

    this.expireOffers();

    for (const contract of this.contracts) {

      if (contract.status !== 'active') continue;

      let guard = 0;

      while (
        contract.nextAnnualPaymentAt <= now &&
        contract.nextAnnualPaymentAt < contract.endAt &&
        guard++ < 6
      ) {

        this.manager.economy.earn(
          contract.annual,
          `${contract.brand} 연간 후원금`
        );

        contract.nextAnnualPaymentAt += YEAR_HOURS;

        changed = true;
      }

      guard = 0;

      while (
        contract.nextEquipmentAt <= now &&
        contract.nextEquipmentAt < contract.endAt &&
        guard++ < 6
      ) {

        contract.supportRemaining = {
          ...contract.quantity
        };

        contract.nextEquipmentAt += YEAR_HOURS;

        this.notify(
          `${contract.brand} 장비 지원 갱신`,
          '새 계약 연도의 장비를 수령할 수 있습니다.',
          'equipment-support',
          contract.id
        );

        changed = true;
      }

      if (now >= contract.endAt) {

        this.closeContract(
          contract, 'expired', 'contract-end'
        );

        this.notify(
          `${contract.brand} 계약 만료`,
          '재계약 또는 다른 브랜드와 협상할 수 있습니다.',
          'expired',
          contract.id
        );

        changed = true;

      } else if (
        contract.endAt - now <= 120 * 24 &&
        !contract.renewalNotified
      ) {

        contract.renewalNotified = true;

        this.requestRenewal(contract.id);

        changed = true;
      }
    }

    if (changed) {

      this.manager.reconcileEquipment();

      this.manager.markDirty();
    }
  }


  /* =======================================================
     17. RACE RESULTS & SPONSOR BONUSES
  ======================================================= */

  onRaceResult(result = {}) {

    const rank = Number(result.rank);

    const raceId = text(
      result.id || result.raceId, 100
    );

    if (!raceId || !Number.isInteger(rank) || rank < 1) {
      return false;
    }

    if (this.processedRaceIds.includes(raceId)) {
      return false;
    }

    this.processedRaceIds.push(raceId);

    this.stats.starts++;

    if (rank === 1) this.stats.wins++;
    if (rank <= 3) this.stats.medals++;

    this.reputation = clamp(
      this.reputation +
      (rank === 1 ? 5 : rank <= 3 ? 3 : 1),
      0, 100
    );

    for (const contract of this.getActiveContracts()) {

      const bonus = rank === 1
        ? contract.winBonus
        : rank <= 3
          ? contract.medalBonus
          : 0;

      if (bonus > 0) {

        this.manager.economy.earn(
          bonus,
          `${contract.brand} 경기 성적 보너스`
        );
      }

      this.brandInterest[contract.brand] = clamp(
        (this.brandInterest[contract.brand] || 30) +
        (rank <= 3 ? 4 : 1),
        0, 100
      );
    }

    this.manager.applyEquipmentWear(2);

    this.manager.markDirty();

    return true;
  }


  /* =======================================================
     18. AI ATHLETE BRAND CONTRACTS
  ======================================================= */

  initializeAIContracts() {

    const athletes = this.manager.npc
      ?.getNPCsByRole?.('athlete') || [];

    for (const athlete of athletes) {

      if (athlete.raceAthlete) continue;

      for (const category of EQUIPMENT_CATEGORIES) {

        const existing = this.aiContracts.some(row =>
          row.athleteId === athlete.id &&
          row.category === category
        );

        if (existing) continue;

        const brands =
          this.manager.catalog.brands(category);

        if (!brands.length) continue;

        const brand = brands[
          Math.floor(
            this.manager.random() * brands.length
          )
        ];

        this.aiContracts.push({
          athleteId: athlete.id,
          name: athlete.name,
          country: athlete.country,
          category,
          brand,

          tier: 'DEVELOPMENT',

          startSeason: this.getSeasonIndex(),

          endSeason:
            this.getSeasonIndex() +
            1 + Math.floor(this.manager.random() * 3),

          status: 'active'
        });
      }
    }
  }

  simulateAITransfers(season) {

    this.initializeAIContracts();

    const moved = [];

    for (const row of this.aiContracts) {

      if (season < row.endSeason) continue;

      const brands = this.manager.catalog
        .brands(row.category);

      if (!brands.length) continue;

      const previousBrand = row.brand;

      const renew =
        this.manager.random() < 0.60;

      const candidates = brands.filter(
        brand => !sameBrand(brand, previousBrand)
      );

      if (!renew && candidates.length) {

        row.brand = candidates[
          Math.floor(
            this.manager.random() * candidates.length
          )
        ];
      }

      row.startSeason = season;

      row.endSeason =
        season +
        1 + Math.floor(this.manager.random() * 4);

      const entry = {
        athleteId: row.athleteId,
        name: row.name,
        country: row.country,
        category: row.category,

        from: previousBrand,
        to: row.brand,

        season,

        type: sameBrand(previousBrand, row.brand)
          ? 'renewal'
          : 'transfer'
      };

      pushBounded(
        this.aiHistory,
        entry,
        LIFE_CONFIG.maxContractHistory
      );

      if (entry.type === 'transfer') {

        moved.push(entry);

        this.manager.addNews(
          'ai-transfer',
          `${row.name} 브랜드 이적`,
          `${CATEGORY_LABELS[row.category]}: ` +
          `${previousBrand} → ${row.brand}`
        );
      }
    }

    this.applyAIEquipment();

    this.manager.markDirty();

    this.manager.emit('ai-transfer-market', {
      season,
      transfers: moved
    });

    return moved;
  }

  applyAIEquipment() {

    for (const row of this.aiContracts) {

      const npc = this.manager.npc?.getNPC(
        row.athleteId
      );

      const item = this.manager.catalog
        .list(row.category, row.brand)[0];

      if (!npc || !item) continue;

      this.manager.applyActorEquipment(
        npc.actor,
        row.category,
        item
      );
    }
  }

  getBrandRoster(brand) {

    const ai = this.aiContracts
      .filter(row => sameBrand(row.brand, brand))
      .map(row => ({
        ...row,
        player: false
      }));

    const own = this.getActiveContracts()
      .filter(contract => sameBrand(contract.brand, brand))
      .flatMap(contract =>
        contract.categories.map(category => ({
          athleteId:
            this.manager.player.profile?.id || 'player',

          name:
            this.manager.player.profile?.name || 'PLAYER',

          country:
            this.manager.player.profile?.country || 'KOR',

          category,
          brand: contract.brand,
          tier: contract.tier,
          player: true
        }))
      );

    return [...own, ...ai];
  }

  update() {

    this.updateContracts();

    this.generateMarketOffers();

    const season = this.getSeasonIndex();

    if (season > this.lastSeason) {

      this.simulateAITransfers(season);

      this.lastSeason = season;
    }
  }


  /* =======================================================
     19. NOTIFICATIONS & HISTORY
  ======================================================= */

  notify(title, message, type, refId = null) {

    const notification = pushBounded(
      this.notifications,
      {
        id: `notification-${this.nextId++}`,
        title: text(title, 140),
        message: text(message, 300),
        type,
        refId,
        time: this.manager.clock,
        read: false
      },
      200
    );

    this.manager.notify(title);

    this.manager.emit(
      'contract-notification',
      copy(notification)
    );

    this.manager.markDirty();
  }

  getUnreadCount() {
    return this.notifications
      .filter(item => !item.read).length;
  }

  markNotificationsRead() {

    for (const item of this.notifications) {
      item.read = true;
    }

    this.manager.markDirty();
  }

  recordHistory(type, item, details = {}) {

    pushBounded(
      this.history,
      {
        id: `history-${this.nextId++}`,

        type,
        brand: item.brand,
        tier: item.tier,

        categories: [...(item.categories || [])],

        previousBrands: [...(item.previousBrands || [])],

        annual: money(item.annual || 0),

        time: this.manager.clock,

        referenceId: item.id,

        details: copy(details)
      },
      LIFE_CONFIG.maxContractHistory
    );
  }


  /* =======================================================
     20. CONTRACT SAVE & RESTORE
  ======================================================= */

  getState() {

    return copy({
      contracts: this.contracts,
      offers: this.offers,
      history: this.history,

      aiContracts: this.aiContracts,
      aiHistory: this.aiHistory,

      notifications: this.notifications,

      brandInterest: this.brandInterest,
      brandLoyalty: this.brandLoyalty,

      processedRaceIds: this.processedRaceIds,

      nextId: this.nextId,
      lastSeason: this.lastSeason,
      nextMarketAt: this.nextMarketAt,

      reputation: this.reputation,
      stats: this.stats,

      pendingAnnouncement: this.pendingAnnouncement
    });
  }

  restoreState(state = {}) {

    const list = (value, max) =>
      Array.isArray(value) ? copy(value.slice(-max)) : [];

    const validAgreement = item =>
      item &&
      typeof item.id === 'string' &&
      typeof item.brand === 'string' &&
      Object.hasOwn(CONTRACT_TIERS, item.tier) &&
      Array.isArray(item.categories) &&
      item.categories.length > 0 &&
      item.categories.every(category =>
        EQUIPMENT_CATEGORIES.includes(category)
      );

    this.contracts = list(
      state.contracts, 500
    ).filter(item =>
      validAgreement(item) &&
      Number.isFinite(item.endAt) &&
      Number.isFinite(item.nextAnnualPaymentAt) &&
      Number.isFinite(item.nextEquipmentAt)
    );

    this.offers = list(
      state.offers, 240
    ).filter(item =>
      validAgreement(item) &&
      Number.isFinite(item.expiresAt) &&
      item.originalTerms
    );

    this.history = list(
      state.history, LIFE_CONFIG.maxContractHistory
    );

    this.aiContracts = list(
      state.aiContracts, 3000
    ).filter(item =>
      item &&
      typeof item.athleteId === 'string' &&
      EQUIPMENT_CATEGORIES.includes(item.category)
    );

    this.aiHistory = list(
      state.aiHistory, LIFE_CONFIG.maxContractHistory
    );

    this.notifications = list(
      state.notifications, 200
    );

    this.processedRaceIds = list(
      state.processedRaceIds, 20000
    );

    this.brandInterest = {
      ...(state.brandInterest || {})
    };

    this.brandLoyalty = {
      ...(state.brandLoyalty || {})
    };

    this.nextId = integer(
      state.nextId ?? 1,
      1, Number.MAX_SAFE_INTEGER
    );

    this.lastSeason = integer(
      state.lastSeason ?? this.getSeasonIndex(),
      0, Number.MAX_SAFE_INTEGER
    );

    this.nextMarketAt =
      Number.isFinite(state.nextMarketAt)
        ? state.nextMarketAt
        : this.manager.clock;

    this.reputation = clamp(
      state.reputation ?? 20, 0, 100
    );

    for (const key of Object.keys(this.stats)) {

      this.stats[key] = Math.max(
        0, Number(state.stats?.[key]) || 0
      );
    }

    this.pendingAnnouncement =
      state.pendingAnnouncement || null;
  }
}


/* =========================================================
   21. 3D GEOMETRY FACTORY
========================================================= */

function material(color, roughness = 0.75) {

  return new THREE.MeshStandardMaterial({
    color,
    roughness
  });
}

function mesh(geometry, mat, parent, x = 0, y = 0, z = 0) {

  const object = new THREE.Mesh(geometry, mat);

  object.position.set(x, y, z);

  object.castShadow = true;
  object.receiveShadow = true;

  parent.add(object);

  return object;
}

function box(
  parent, w, h, d, color,
  x = 0, y = 0, z = 0
) {

  return mesh(
    new THREE.BoxGeometry(w, h, d),
    material(color),
    parent, x, y, z
  );
}

function sphere(
  parent, radius, color,
  x = 0, y = 0, z = 0
) {

  return mesh(
    new THREE.SphereGeometry(radius, 20, 14),
    material(color),
    parent, x, y, z
  );
}

function cylinder(
  parent, top, bottom, height,
  color, x = 0, y = 0, z = 0
) {

  return mesh(
    new THREE.CylinderGeometry(top, bottom, height, 20),
    material(color),
    parent, x, y, z
  );
}

function textTexture(value) {

  const canvas = document.createElement('canvas');

  canvas.width = 1024;
  canvas.height = 256;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#14263b';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px sans-serif';

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillText(
    String(value),
    512, 128, 960
  );

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

function sign(parent, value, x, y, z, w = 4, h = 1) {

  return mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: textTexture(value),
      side: THREE.DoubleSide
    }),
    parent, x, y, z
  );
}


/* =========================================================
   22. 3D INTERIOR ENGINE
========================================================= */

export class LifeInterior {

  constructor(manager, id) {

    this.manager = manager;

    this.facilityId = facilityID(id);

    this.definition = LIFE_FACILITIES[this.facilityId];

    this.root = new THREE.Group();

    this.root.name = `BWP_INTERIOR_${id}`;

    this.width = LIFE_CONFIG.interiorWidth;
    this.depth = LIFE_CONFIG.interiorDepth;
    this.height = LIFE_CONFIG.interiorHeight;

    this.obstacles = [];
    this.collisionObjects = [];

    this.buildings = new Map();

    this.zones = [];
    this.leisureProps = {};

    this.equipmentDisplay = null;

    this.spawn = new THREE.Vector3(
      0, 0.1, this.depth / 2 - 1.8
    );

    manager.scene.add(this.root);

    try {
      this.buildRoom();
      this.buildFacility();
    } catch (error) {
      this.dispose();
      throw error;
    }
  }

  get hour() {
    return this.manager.clock % 24;
  }

  get day() {
    return Math.floor(this.manager.clock / 24) + 1;
  }

  getHeightAt() {
    return 0;
  }

  getSpawn() {
    return this.spawn.clone();
  }

  getLocation(id) {

    if (facilityID(id) !== this.facilityId) {
      return null;
    }

    return {
      id,
      name: this.definition.label,
      position: new THREE.Vector3(0, 0.1, 0)
    };
  }

  getEnvironmentInfo() {
    return {
      weather: 'indoor',
      weatherLabel: '실내',
      hour: this.hour,
      day: this.day
    };
  }

  isWalkable(x, z, radius = LIFE_CONFIG.collisionRadius) {

    if (
      Math.abs(x) > this.width / 2 - radius - 0.2 ||
      Math.abs(z) > this.depth / 2 - radius - 0.2
    ) return false;

    return !this.obstacles.some(o =>
      x + radius > o.minX &&
      x - radius < o.maxX &&
      z + radius > o.minZ &&
      z - radius < o.maxZ
    );
  }

  resolveWalkPosition(previous, desired, radius = 0.4) {

    const next = vec(previous);

    if (this.isWalkable(desired.x, next.z, radius)) {
      next.x = desired.x;
    }

    if (this.isWalkable(next.x, desired.z, radius)) {
      next.z = desired.z;
    }

    next.y = 0.1;

    return next;
  }

  nearestFreePosition(x, z) {

    if (this.isWalkable(x, z)) {
      return new THREE.Vector3(x, 0.1, z);
    }

    for (let r = 0.5; r <= 8; r += 0.5) {

      for (let i = 0; i < 16; i++) {

        const a = i / 16 * Math.PI * 2;

        const px = x + Math.cos(a) * r;
        const pz = z + Math.sin(a) * r;

        if (this.isWalkable(px, pz)) {

          return new THREE.Vector3(px, 0.1, pz);
        }
      }
    }

    return this.spawn.clone();
  }

  addObstacle(x, z, w, d, object = null) {

    this.obstacles.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2
    });

    if (object) this.collisionObjects.push(object);
  }

  furniture(w, h, d, color, x, y, z) {

    const object = box(
      this.root, w, h, d, color, x, y, z
    );

    this.addObstacle(x, z, w, d, object);

    return object;
  }

  addZone(id, label, x, z, action, radius = 2.5) {

    const point = this.nearestFreePosition(x, z);

    const group = new THREE.Group();

    group.position.set(point.x, 0.035, point.z);

    this.root.add(group);

    const ring = mesh(
      new THREE.RingGeometry(0.55, 0.72, 40),
      new THREE.MeshBasicMaterial({
        color: 0x65c8ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85
      }),
      group
    );

    ring.rotation.x = -Math.PI / 2;

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textTexture(label)
      })
    );

    sprite.position.y = 1.05;
    sprite.scale.set(3, 0.75, 1);

    group.add(sprite);

    this.zones.push({
      id,
      label,
      action,
      radius,
      position: point,
      group
    });
  }

  getNearestZone(position) {

    return this.zones
      .map(zone => ({
        ...zone,
        distance: distanceXZ(position, zone.position)
      }))
      .filter(zone => zone.distance <= zone.radius)
      .sort((a, b) => a.distance - b.distance)[0] || null;
  }

  buildRoom() {

    box(
      this.root,
      this.width, 0.18, this.depth,
      0xaebbc5, 0, -0.09, 0
    );

    const grid = new THREE.GridHelper(
      this.width, 12, 0x8c9ba7, 0x9eabb6
    );

    grid.position.y = 0.006;

    this.root.add(grid);

    const wallColor = 0xe1e8ed;

    const walls = [
      box(
        this.root, this.width, this.height, 0.2,
        wallColor, 0, this.height / 2, -10
      ),

      box(
        this.root, 0.2, this.height, this.depth,
        wallColor, -9, this.height / 2, 0
      ),

      box(
        this.root, 0.2, this.height, this.depth,
        wallColor, 9, this.height / 2, 0
      ),

      box(
        this.root, 7.5, this.height, 0.2,
        wallColor, -5.25, this.height / 2, 10
      ),

      box(
        this.root, 7.5, this.height, 0.2,
        wallColor, 5.25, this.height / 2, 10
      )
    ];

    this.collisionObjects.push(...walls);

    box(
      this.root,
      this.width, 0.12, this.depth,
      0xeaf0f4, 0, this.height + 0.06, 0
    );

    box(
      this.root,
      this.width - 0.4, 0.5, 0.08,
      this.definition.color, 0, 2.9, -9.85
    );

    sign(
      this.root,
      this.definition.name,
      0, 3.45, -9.8, 13, 1.1
    );

    box(
      this.root, 2.8, 3.1, 0.14,
      0x31475c, 0, 1.55, 9.85
    );

    sign(
      this.root, 'EXIT',
      0, 3.5, 9.65, 2.2, 0.55
    ).rotation.y = Math.PI;

    this.addZone(
      'exit', '건물 나가기',
      0, 8.5, 'exit', 1.8
    );

    this.root.add(
      new THREE.AmbientLight(0xdceaff, 1.6)
    );

    const light = new THREE.DirectionalLight(
      0xffffff, 2
    );

    light.position.set(3, 10, 5);

    this.root.add(light);

    for (const x of [-5, 0, 5]) {

      for (const z of [-5, 4]) {

        mesh(
          new THREE.BoxGeometry(2.4, 0.07, 0.7),
          new THREE.MeshBasicMaterial({
            color: 0xf8fcff
          }),
          this.root,
          x, this.height - 0.08, z
        );
      }
    }
  }

  desk(x, z, w = 3, color = 0x79624b) {

    this.furniture(
      w, 0.13, 1.15,
      color, x, 0.9, z
    );

    for (const side of [-1, 1]) {

      box(
        this.root, 0.14, 0.85, 1,
        0x374651,
        x + side * (w / 2 - 0.12),
        0.43, z
      );
    }
  }

  chair(x, z, rotation = 0) {

    const group = new THREE.Group();

    group.position.set(x, 0, z);
    group.rotation.y = rotation;

    this.root.add(group);

    box(group, 0.65, 0.12, 0.65, 0x38566d, 0, 0.5, 0);

    box(group, 0.65, 0.65, 0.12, 0x38566d, 0, 0.85, -0.28);

    for (const dx of [-0.23, 0.23]) {

      for (const dz of [-0.23, 0.23]) {

        box(
          group, 0.07, 0.48, 0.07,
          0x485760, dx, 0.24, dz
        );
      }
    }

    this.addObstacle(x, z, 0.65, 0.65, group);
  }

  sofa(x, z) {

    this.furniture(
      3.1, 0.55, 1.05,
      0x405e79, x, 0.3, z
    );

    box(
      this.root,
      3.1, 0.75, 0.22,
      0x405e79, x, 0.85, z - 0.42
    );
  }

  monitor(x, y, z, label) {

    box(
      this.root, 1.1, 0.65, 0.10,
      0x263543, x, y, z
    );

    sign(
      this.root, label,
      x, y, z + 0.057,
      1.0, 0.55
    );

    box(
      this.root, 0.12, 0.35, 0.12,
      0x3a4753, x, y - 0.45, z
    );
  }

  buildFacility() {

    switch (this.definition.theme) {

      case 'hotel':
        this.buildHotel();
        break;

      case 'restaurant':
        this.buildRestaurant();
        break;

      case 'brand':
        this.buildBrandCenter();
        break;

      case 'science':
        this.buildScience();
        break;

      case 'service':
        this.buildService();
        break;

      case 'office':
        this.buildOffice();
        break;

      case 'leisure':
        this.buildLeisure();
        break;

      case 'media':
        this.buildMedia();
        break;

      case 'museum':
        this.buildMuseum();
        break;

      default:
        this.buildStadium();
    }
  }


  /* =======================================================
     23. HOTEL & RESTAURANT
  ======================================================= */

  buildHotel() {

    this.desk(-5, -6, 4);

    this.monitor(-5, 1.4, -6.2, 'RECEPTION');

    this.sofa(-5, 3);

    this.addZone(
      'reception', '호텔 안내',
      -5, -4.5, 'hotel-info'
    );

    this.furniture(
      2.1, 0.45, 3.2,
      0x695540, 4.5, 0.24, -5.5
    );

    box(
      this.root,
      2, 0.22, 3.1,
      0xf1f4f7, 4.5, 0.58, -5.5
    );

    box(
      this.root,
      1.95, 0.10, 2.1,
      0x547caa, 4.5, 0.75, -5.05
    );

    box(
      this.root,
      1.5, 0.18, 0.55,
      0xffffff, 4.5, 0.76, -6.65
    );

    this.addZone(
      'bed', '개인 숙소 · 휴식',
      2.8, -5.3, 'rest'
    );

    this.desk(5, 2.5);

    this.monitor(5, 1.4, 2.2, 'MY CAREER');

    this.chair(5, 3.7, Math.PI);

    this.addZone(
      'schedule', '개인 일정',
      3, 2.8, 'schedule'
    );
  }

  buildRestaurant() {

    this.furniture(
      12, 1.05, 1.35,
      0xa28b6c, 0, 0.53, -7.3
    );

    sign(
      this.root,
      'BREAKFAST · LUNCH · DINNER',
      0, 2.1, -8.8, 10, 0.85
    );

    for (let i = 0; i < 7; i++) {

      box(
        this.root, 1.3, 0.12, 0.8,
        0xd5dce2,
        -4.8 + i * 1.6, 1.13, -7.3
      );
    }

    this.addZone(
      'meal', '식사 메뉴',
      0, -5.8, 'restaurant'
    );

    for (const x of [-5, 5]) {

      for (const z of [-1, 4]) {

        this.desk(x, z, 2.6);

        this.chair(x - 0.7, z + 1.1, Math.PI);
        this.chair(x + 0.7, z + 1.1, Math.PI);

        this.chair(x - 0.7, z - 1.1);
        this.chair(x + 0.7, z - 1.1);
      }
    }

    this.addZone(
      'team-meal', '팀원과 식사',
      0, 2, 'team-meal'
    );
  }


  /* =======================================================
     24. GLOBAL BRAND CONTRACT CENTER
  ======================================================= */

  buildBrandCenter() {

    const brands = LIFE_BRANDS.skis;

    for (let i = 0; i < brands.length; i++) {

      const x = -6.4 + i * 3.2;

      const colors =
        BRAND_COLORS[brands[i]] ||
        [0x253a4d, 0xffffff];

      box(
        this.root, 2.75, 2.7, 0.14,
        0x2b3d50, x, 1.35, -9.55
      );

      sign(
        this.root,
        brands[i].toUpperCase(),
        x, 2.95, -9.35,
        2.7, 0.55
      );

      for (const side of [-1, 1]) {

        box(
          this.root, 0.11, 1.95, 0.05,
          colors[0],
          x + side * 0.18, 1.3, -9.2
        );

        box(
          this.root, 0.12, 0.5, 0.06,
          colors[1],
          x + side * 0.18, 1.9, -9.15
        );
      }
    }

    this.furniture(
      3.4, 0.55, 3,
      0x30475d, 0, 0.28, -3.2
    );

    this.equipmentDisplay = new THREE.Group();

    this.equipmentDisplay.position.set(0, 0.65, -3.2);

    this.root.add(this.equipmentDisplay);

    const first =
      this.manager.catalog.list('skis')[0];

    if (first) this.showEquipment('skis', first.id);

    this.addZone(
      'equipment-test', '장비 전시 및 테스트',
      0, -0.7, 'equipment-test'
    );

    this.desk(-5.5, 3, 3.5);

    this.monitor(
      -5.5, 1.4, 2.7,
      'TRANSFER MARKET'
    );

    this.addZone(
      'market', '브랜드 이적 시장',
      -5.5, 5, 'transfer-market'
    );

    this.desk(5.3, 3, 3.8);

    this.chair(5.3, 1.6);

    this.chair(5.3, 4.4, Math.PI);

    this.monitor(
      5.3, 1.4, 2.7,
      'CONTRACT DESK'
    );

    this.addZone(
      'contract-signing', '계약 협상 및 서명',
      3.3, 5, 'contracts'
    );

    this.addZone(
      'brand-meeting', '브랜드 담당자 면담',
      4.8, -3.7, 'npc-role:sponsor'
    );

    this.addZone(
      'brand-roster', '브랜드별 선수 명단',
      -5, -3.7, 'brand-roster'
    );
  }

  showEquipment(category, id) {

    const item = this.manager.catalog.find(
      category, id
    );

    if (!item || !this.equipmentDisplay) return false;

    for (const child of [
      ...this.equipmentDisplay.children
    ]) {
      disposeTree(child);
    }

    const group = new THREE.Group();

    this.equipmentDisplay.add(group);

    const color = safeColor(item.color, 0x273847);

    const accent = safeColor(item.accent, 0x72b5df);

    if (category === 'skis') {

      for (const side of [-1, 1]) {

        box(
          group, 0.12, 0.05, 1.95,
          color, side * 0.19, 0.15, 0
        );

        box(
          group, 0.13, 0.055, 0.5,
          accent, side * 0.19, 0.18, 0.65
        );
      }

    } else if (category === 'boots') {

      for (const side of [-1, 1]) {

        const boot = sphere(
          group, 1, color,
          side * 0.33, 0.33, 0
        );

        boot.scale.set(0.27, 0.25, 0.49);

        box(
          group, 0.37, 0.13, 0.42,
          accent,
          side * 0.33, 0.47, 0
        );

        box(
          group, 0.4, 0.07, 0.85,
          0x20262b,
          side * 0.33, 0.08, 0
        );
      }

    } else if (category === 'poles') {

      for (const side of [-1, 1]) {

        cylinder(
          group, 0.018, 0.012, 1.42,
          color, side * 0.23, 0.76, 0
        );

        cylinder(
          group, 0.035, 0.027, 0.22,
          accent, side * 0.23, 1.43, 0
        );
      }

    } else if (category === 'goggles') {

      const frame = sphere(
        group, 1, color, 0, 0.25, 0
      );

      frame.scale.set(0.65, 0.23, 0.22);

      const lens = sphere(
        group, 1, accent, 0, 0.25, 0.14
      );

      lens.scale.set(0.58, 0.18, 0.13);

    } else if (category === 'gloves') {

      for (const side of [-1, 1]) {

        const glove = sphere(
          group, 1, color,
          side * 0.3, 0.25, 0
        );

        glove.scale.set(0.23, 0.16, 0.37);
      }

    } else {

      box(group, 0.5, 0.17, 0.9, color, 0, 0.14, 0);

      box(group, 0.4, 0.2, 0.25, accent, 0, 0.25, 0.3);
    }

    sign(
      group,
      `${item.brand} ${item.model}`,
      0, 1.7, 0, 3, 0.7
    );

    return true;
  }


  /* =======================================================
     25. SERVICE & SCIENCE FACILITIES
  ======================================================= */

  buildService() {

    for (const x of [-5, 0, 5]) {

      this.desk(x, -6, 3.8, 0x657887);

      for (const side of [-1, 1]) {

        box(
          this.root, 0.12, 0.05, 1.9,
          0x243242,
          x + side * 0.2, 1.02, -6
        );
      }

      this.monitor(
        x, 1.6, -6.4,
        'TEAM SERVICE'
      );
    }

    this.addZone(
      'support', '계약 장비 수령',
      0, -4.2, 'claim-equipment'
    );

    this.addZone(
      'service', '장비 상태 및 관리',
      -4.5, 2, 'service'
    );

    this.addZone(
      'inventory', '보유 장비',
      4.5, 2, 'inventory'
    );

    this.addZone(
      'consultation', '서비스팀 상담',
      0, 4, 'npc-role:service'
    );
  }

  buildScience() {

    for (const x of [-5.5, 0, 5.5]) {

      this.desk(x, -6.5, 3.8, 0xc2ced8);

      this.monitor(
        x - 0.6, 1.4, -6.7,
        'RACE DATA'
      );

      this.monitor(
        x + 0.6, 1.4, -6.7,
        'ANALYSIS'
      );

      this.chair(x, -5.3, Math.PI);
    }

    this.furniture(
      4.5, 0.16, 3,
      0x263f52, -4, 0.08, 2
    );

    this.addZone(
      'analysis', '게임 경기 분석',
      0, -4, 'analysis'
    );

    this.addZone(
      'records', '개인 경기 기록',
      -1, 5, 'records'
    );

    this.addZone(
      'analyst', '스포츠과학팀 상담',
      4.5, 2, 'npc-role:analyst'
    );
  }


  /* =======================================================
     26. TEAM OFFICE & PRESS CENTER
  ======================================================= */

  buildOffice() {

    this.furniture(
      6.5, 0.16, 2.3,
      0x6e5946, 0, 0.95, -3
    );

    for (const x of [-2.3, 0, 2.3]) {

      this.chair(x, -1.2, Math.PI);
      this.chair(x, -4.8);
    }

    sign(
      this.root,
      'NATIONAL TEAM MEETING',
      0, 2.2, -9.65, 10, 1.5
    );

    this.desk(5.5, 4.5);

    this.monitor(
      5.5, 1.4, 4.2,
      'TEAM MANAGEMENT'
    );

    this.addZone(
      'meeting', '팀 회의',
      0, 0.5, 'team-meeting'
    );

    this.addZone(
      'coach', '감독 면담',
      3.8, 4, 'npc-role:headCoach'
    );

    this.addZone(
      'schedule', '팀 일정',
      -4.5, 4, 'schedule'
    );
  }

  buildMedia() {

    this.furniture(
      7, 0.9, 1.3,
      0x244765, 0, 0.45, -6.2
    );

    sign(
      this.root,
      'BWP PRESS CONFERENCE',
      0, 2.65, -9.65, 11, 1.8
    );

    for (const x of [-2.2, 0, 2.2]) {

      this.chair(x, -7.5);

      cylinder(
        this.root, 0.035, 0.05, 0.4,
        0x333d45, x, 1.1, -6.1
      );
    }

    for (const x of [-4, -2, 2, 4]) {

      for (const z of [-1, 2]) {
        this.chair(x, z);
      }
    }

    this.addZone(
      'interview', '기자 인터뷰',
      0, -3.5, 'npc-role:reporter'
    );

    this.addZone(
      'announcement', '브랜드 계약 발표',
      0, 4, 'brand-announcement'
    );

    this.addZone(
      'press', '기자회견',
      3, 4.5, 'press-conference'
    );
  }


  /* =======================================================
     27. LEISURE & MUSEUM
  ======================================================= */

  buildLeisure() {

    box(
      this.root, 7.2, 0.06, 6.7,
      0xbb9268, -4.7, 0.04, -5.5
    );

    box(
      this.root, 0.12, 3.1, 0.12,
      0x536372, -4.7, 1.55, -9
    );

    box(
      this.root, 1.8, 1, 0.1,
      0xe8edf2, -4.7, 3.35, -8.8
    );

    const hoop = mesh(
      new THREE.TorusGeometry(0.27, 0.028, 12, 32),
      material(0xe46638),
      this.root, -4.7, 3, -8.4
    );

    hoop.rotation.x = Math.PI / 2;

    this.leisureProps.basketball = {
      start: new THREE.Vector3(-4.7, 1.3, -3.2),
      target: new THREE.Vector3(-4.7, 3, -8.4),
      radius: 0.12,
      color: 0xc87c42
    };

    this.addZone(
      'basketball', '농구 챌린지',
      -4.7, -1.5, 'leisure:basketball'
    );

    box(
      this.root, 3.5, 0.07, 8,
      0xc29a64, 4.8, 0.04, -4.5
    );

    const pins = [];

    for (let row = 0; row < 4; row++) {

      for (let i = 0; i <= row; i++) {

        const pin = cylinder(
          this.root, 0.065, 0.1, 0.39,
          0xf5f6f8,
          4.8 + (i - row / 2) * 0.28,
          0.23,
          -8 + row * 0.27
        );

        pins.push(pin);
      }
    }

    this.leisureProps.bowling = {
      start: new THREE.Vector3(4.8, 0.15, -1.2),
      target: new THREE.Vector3(4.8, 0.15, -8.1),
      radius: 0.15,
      color: 0x337abb,
      pins
    };

    this.addZone(
      'bowling', '볼링 챌린지',
      4.8, 0.8, 'leisure:bowling'
    );

    this.furniture(
      2.8, 0.12, 1.55,
      0x28694f, 0, 0.76, 5
    );

    box(
      this.root, 0.04, 0.18, 1.55,
      0xd9e5ee, 0, 0.91, 5
    );

    this.leisureProps.tableTennis = {
      start: new THREE.Vector3(-1.4, 1.1, 5),
      target: new THREE.Vector3(1.4, 0.94, 5),
      radius: 0.055,
      color: 0xf5f5f5
    };

    this.addZone(
      'table-tennis', '탁구 챌린지',
      0, 3.2, 'leisure:tableTennis'
    );
  }

  buildMuseum() {

    const labels = [
      'WORLD CUP',
      'CHAMPIONSHIP',
      'JUNIOR CUP',
      'LEGACY'
    ];

    for (let i = 0; i < labels.length; i++) {

      const x = -6 + i * 4;

      this.furniture(
        1.8, 0.85, 1.8,
        0x52677a, x, 0.43, -5.5
      );

      cylinder(
        this.root, 0.25, 0.15, 0.5,
        0xd4af49, x, 1.13, -5.5
      );

      sphere(
        this.root, 0.3, 0xe5c46c,
        x, 1.5, -5.5
      );

      sign(
        this.root, labels[i],
        x, 2.1, -5.5, 3, 0.6
      );
    }

    this.addZone(
      'legacy', '커리어 기록',
      0, 4, 'records'
    );

    this.addZone(
      'exhibition', '스포츠 역사 전시',
      0, -2, 'museum'
    );
  }

  buildStadium() {

    this.sofa(-4, -4);
    this.sofa(4, -4);

    this.desk(0, 1, 5);

    this.monitor(
      0, 1.45, 0.8,
      'RACE SCHEDULE'
    );

    this.addZone(
      'schedule', '대회 일정',
      0, 3, 'schedule'
    );

    this.addZone(
      'coach', '코치와 대화',
      0, -2, 'npc-role:coach'
    );
  }

  update(dt) {

    if (this.equipmentDisplay) {
      this.equipmentDisplay.rotation.y += dt * 0.35;
    }

    for (const zone of this.zones) {

      zone.group.visible = distanceXZ(
        zone.position,
        this.manager.player.position
      ) <= 12;
    }
  }

  dispose() {

    disposeTree(this.root);

    this.zones = [];
    this.obstacles = [];
    this.collisionObjects = [];
  }
}


/* =========================================================
   28. OVERLAY UI ENGINE
========================================================= */

export class LifeUI {

  constructor(manager) {

    this.manager = manager;

    this.root = null;
    this.content = null;
    this.title = null;

    this.opened = false;
    this.kind = null;

    this.miniHUD = null;
  }

  getParent() {

    return this.manager.api?.dom?.viewport ||
      document.getElementById('viewport') ||
      document.body;
  }

  create() {

    if (this.root) return;

    const root = document.createElement('section');

    root.id = 'bwp-life-panel';

    Object.assign(root.style, {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',

      width: 'min(94%, 760px)',
      maxHeight: '82%',

      overflowY: 'auto',
      boxSizing: 'border-box',

      padding: '18px',

      background: 'rgba(13, 28, 45, 0.95)',
      color: '#eef6fc',

      border: '1px solid #6385a4',
      borderRadius: '14px',

      zIndex: '75',

      fontFamily: 'system-ui, sans-serif'
    });

    const title = document.createElement('h2');

    title.style.color = '#9ed5ff';
    title.style.fontSize = '20px';

    const close = this.createButton(
      '닫기',
      () => this.close()
    );

    const header = document.createElement('div');

    Object.assign(header.style, {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '10px'
    });

    header.append(title, close);

    const content = document.createElement('div');

    Object.assign(content.style, {
      display: 'grid',
      gap: '10px'
    });

    root.append(header, content);

    root.hidden = true;

    for (const name of [
      'keydown', 'keyup',
      'pointerdown', 'pointerup'
    ]) {
      root.addEventListener(
        name,
        event => event.stopPropagation()
      );
    }

    const parent = this.getParent();

    if (parent === document.body) {
      root.style.position = 'fixed';
    }

    parent.append(root);

    this.root = root;
    this.title = title;
    this.content = content;
  }

  createButton(label, action = null, disabled = false) {

    const button = document.createElement('button');

    button.type = 'button';

    button.textContent = label;
    button.disabled = disabled;

    Object.assign(button.style, {
      background: '#254b6d',
      color: '#fff',
      border: '1px solid #678aab',
      borderRadius: '8px',
      padding: '10px 12px',
      cursor: disabled ? 'default' : 'pointer',
      fontSize: '13px'
    });

    if (action) {

      button.addEventListener(
        'click',
        event => {
          event.preventDefault();
          action();
        }
      );
    }

    return button;
  }

  open(title, builder, kind = 'facility') {

    this.create();

    if (kind !== 'phone') {
      this.manager.phoneVisual.hide();
    }

    this.kind = kind;
    this.opened = true;

    this.title.textContent = title;

    this.content.replaceChildren();

    builder(this.content);

    this.root.hidden = false;

    this.manager.inputController?.reset?.();
  }

  close() {

    this.opened = false;
    this.kind = null;

    if (this.root) this.root.hidden = true;

    this.manager.phoneVisual.hide();

    this.manager.inputController?.reset?.();
  }

  heading(parent, value) {

    const node = document.createElement('h3');

    node.textContent = value;
    node.style.margin = '6px 0';

    parent.append(node);

    return node;
  }

  paragraph(parent, value) {

    const node = document.createElement('p');

    node.textContent = value;

    Object.assign(node.style, {
      margin: '4px 0',
      fontSize: '14px',
      lineHeight: '1.55'
    });

    parent.append(node);

    return node;
  }

  section(parent, title, body = '') {

    const card = document.createElement('div');

    Object.assign(card.style, {
      background: '#1b344c',
      border: '1px solid #405e78',
      borderRadius: '10px',
      padding: '12px',
      display: 'grid',
      gap: '7px'
    });

    this.heading(card, title);

    if (body) this.paragraph(card, body);

    parent.append(card);

    return card;
  }

  button(parent, label, action, disabled = false) {

    const button = this.createButton(
      label, action, disabled
    );

    parent.append(button);

    return button;
  }

  field(parent, label, value, min, max) {

    const wrapper = document.createElement('label');

    wrapper.style.display = 'grid';
    wrapper.style.gap = '5px';

    wrapper.textContent = label;

    const input = document.createElement('input');

    input.type = 'number';
    input.min = String(min);
    input.max = String(max);
    input.value = String(value);

    Object.assign(input.style, {
      background: '#203b54',
      color: '#fff',
      border: '1px solid #6586a2',
      borderRadius: '7px',
      padding: '9px'
    });

    wrapper.append(input);

    parent.append(wrapper);

    return input;
  }

  showMiniGame(data) {

    if (!this.miniHUD) {

      const root = document.createElement('div');

      Object.assign(root.style, {
        position: 'absolute',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',

        width: 'min(88%, 480px)',

        padding: '12px',

        background: '#14283eea',
        color: '#fff',

        borderRadius: '12px',
        zIndex: '78',

        display: 'grid',
        gap: '10px'
      });

      const title = document.createElement('strong');

      const track = document.createElement('div');

      Object.assign(track.style, {
        position: 'relative',
        background: '#3a5269',
        height: '22px',
        borderRadius: '6px',
        overflow: 'hidden'
      });

      const target = document.createElement('div');

      Object.assign(target.style, {
        position: 'absolute',
        left: '40%',
        width: '20%',
        height: '100%',
        background: '#6aa989'
      });

      const marker = document.createElement('div');

      Object.assign(marker.style, {
        position: 'absolute',
        width: '5px',
        height: '100%',
        background: '#ffffff'
      });

      track.append(target, marker);

      const action = this.createButton(
        '타이밍 입력',
        () => this.manager.leisure.action()
      );

      const cancel = this.createButton(
        '종료',
        () => this.manager.leisure.stop()
      );

      root.append(title, track, action, cancel);

      this.getParent().append(root);

      this.miniHUD = {
        root, title, marker, action
      };
    }

    this.miniHUD.root.hidden = false;

    this.miniHUD.title.textContent =
      `${data.title} · ${data.round}/${data.rounds} · ${data.score}점`;

    this.miniHUD.marker.style.left =
      `calc(${data.marker * 100}% - 2px)`;

    this.miniHUD.action.disabled = data.busy;
  }

  hideMiniGame() {

    if (this.miniHUD) {
      this.miniHUD.root.hidden = true;
    }
  }

  dispose() {

    this.root?.remove();
    this.miniHUD?.root.remove();

    this.root = null;
    this.miniHUD = null;
    this.opened = false;
  }
}


/* =========================================================
   29. 3D LEISURE GAME ENGINE
========================================================= */

export class LifeLeisureGame {

  constructor(manager) {

    this.manager = manager;
    this.active = false;

    this.type = null;

    this.elapsed = 0;
    this.round = 0;
    this.score = 0;

    this.results = [];
    this.bestScores = {};

    this.marker = 0.5;

    this.ball = null;
    this.flight = null;
  }

  start(type) {

    const definition = LIFE_LEISURE_GAMES[type];

    const props =
      this.manager.interior?.leisureProps[type];

    if (!definition || !props || this.active) {
      return false;
    }

    this.type = type;
    this.definition = definition;
    this.props = props;

    this.active = true;

    this.elapsed = 0;
    this.round = 0;
    this.score = 0;

    this.marker = 0;
    this.flight = null;
    this.results = [];

    this.ball = sphere(
      this.manager.interior.root,
      props.radius,
      props.color,
      props.start.x,
      props.start.y,
      props.start.z
    );

    this.manager.ui.close();

    this.renderHUD();

    return true;
  }

  action() {

    if (!this.active || this.flight) return false;

    const accuracy = clamp(
      1 - Math.abs(this.marker - 0.5) * 2,
      0, 1
    );

    let points;

    if (this.type === 'basketball') {

      points = accuracy >= 0.82
        ? 3
        : accuracy >= 0.48
          ? 2 : 0;

    } else if (this.type === 'bowling') {

      points = Math.round(accuracy * 10);

    } else {

      points = accuracy >= 0.78
        ? 2
        : accuracy >= 0.43
          ? 1 : 0;
    }

    this.flight = {
      time: 0,
      duration: this.type === 'bowling' ? 1.5 : 0.85,
      accuracy,
      points
    };

    return true;
  }

  update(dt) {

    if (!this.active) return;

    if (!this.flight) {

      this.elapsed += dt;

      this.marker = (
        Math.sin(
          this.elapsed /
          this.definition.cycle *
          Math.PI * 2 - Math.PI / 2
        ) + 1
      ) / 2;

      this.renderHUD();

      return;
    }

    const flight = this.flight;

    flight.time += dt;

    const t = clamp(
      flight.time / flight.duration, 0, 1
    );

    const target = this.props.target.clone();

    target.x += (1 - flight.accuracy) * 1.2;

    this.ball.position
      .copy(this.props.start)
      .lerp(target, t);

    if (this.type !== 'bowling') {

      this.ball.position.y += Math.sin(t * Math.PI) *
        (this.type === 'basketball' ? 1.4 : 0.35);
    }

    this.ball.rotation.x += dt * 7;

    if (t < 1) return;

    if (this.props.pins) {

      this.props.pins.forEach((pin, i) => {
        pin.rotation.z =
          i < flight.points ? 1.4 : 0;
      });
    }

    this.score += flight.points;

    this.results.push({
      round: ++this.round,
      points: flight.points
    });

    this.flight = null;

    if (this.round >= this.definition.rounds) {

      this.finish();

    } else {

      this.ball.position.copy(this.props.start);

      this.elapsed = 0;

      this.renderHUD();
    }
  }

  renderHUD() {

    this.manager.ui.showMiniGame({
      title: this.definition.label,
      round: this.round + 1,
      rounds: this.definition.rounds,
      score: this.score,
      marker: this.marker,
      busy: Boolean(this.flight)
    });
  }

  finish() {

    const result = {
      type: this.type,
      score: this.score,
      maxScore: this.definition.maxScore,
      rounds: copy(this.results)
    };

    this.bestScores[this.type] = Math.max(
      this.bestScores[this.type] || 0,
      this.score
    );

    this.manager.recordActivity(
      `leisure:${this.type}`,
      this.definition.label,
      result
    );

    this.stop();

    this.manager.ui.open(
      '여가 활동 결과',
      panel => {

        this.manager.ui.heading(
          panel,
          `${result.score} / ${result.maxScore}점`
        );

        for (const round of result.rounds) {

          this.manager.ui.paragraph(
            panel,
            `${round.round}라운드 · ${round.points}점`
          );
        }
      }
    );

    this.manager.emit('leisure-result', result);
  }

  stop() {

    this.active = false;
    this.flight = null;

    disposeTree(this.ball);

    this.ball = null;

    if (this.props?.pins) {

      for (const pin of this.props.pins) {
        pin.rotation.z = 0;
      }
    }

    this.manager.ui.hideMiniGame();
  }

  getState() {

    return {
      bestScores: { ...this.bestScores }
    };
  }

  restoreState(data = {}) {

    for (const [id, definition] of Object.entries(
      LIFE_LEISURE_GAMES
    )) {

      this.bestScores[id] = clamp(
        data.bestScores?.[id] ?? 0,
        0, definition.maxScore
      );
    }
  }
}


/* =========================================================
   30. 3D SMARTPHONE MODEL
========================================================= */

export class LifePhoneVisual {

  constructor(manager) {
    this.manager = manager;
    this.model = null;
  }

  show() {

    this.hide();

    const player = this.manager.player;

    if (!player?.model) return;

    const group = new THREE.Group();

    group.name = 'BWP_SMARTPHONE';

    box(group, 0.078, 0.158, 0.013, 0x10151a);

    mesh(
      new THREE.PlaneGeometry(0.069, 0.145),
      new THREE.MeshBasicMaterial({
        color: 0x55a8dc
      }),
      group, 0, 0, 0.007
    );

    const hand =
      player.rig?.root?.getObjectByName('HAND_R');

    if (hand) {

      hand.add(group);

      group.position.set(0.02, -0.05, 0.045);

    } else {

      player.model.add(group);

      group.position.set(0.28, 1.25, 0.3);
    }

    group.rotation.x = -0.55;

    this.model = group;
  }

  hide() {

    disposeTree(this.model);

    this.model = null;
  }
}


/* =========================================================
   31. SMARTPHONE APPLICATIONS
========================================================= */

export class LifeSmartphone {

  constructor(manager) {

    this.manager = manager;

    this.page = 'home';
    this.waypoint = null;
  }

  open(page = 'home') {

    if (
      this.manager.npc?.isInteractionActive() ||
      this.manager.activity ||
      this.manager.leisure.active ||
      this.manager.player.isSkiing?.()
    ) return false;

    this.page = page;

    this.manager.ui.open(
      `BWP PHONE · ${formatClock(this.manager.clock)}`,
      panel => this.render(panel, page),
      'phone'
    );

    this.manager.phoneVisual.show();

    return true;
  }

  render(panel, page) {

    const ui = this.manager.ui;

    if (page !== 'home') {

      ui.button(
        panel, '← 홈 화면',
        () => this.open('home')
      );
    }

    switch (page) {

      case 'contacts':
        this.renderContacts(panel);
        break;

      case 'messages':
        this.renderMessages(panel);
        break;

      case 'map':
        this.renderMap(panel);
        break;

      case 'schedule':
        this.manager.renderSchedule(panel);
        break;

      case 'appointments':
        this.renderAppointments(panel);
        break;

      case 'wallet':
        this.manager.renderWallet(panel);
        break;

      case 'inventory':
        this.manager.renderInventory(panel);
        break;

      case 'records':
        this.manager.renderRecords(panel);
        break;

      case 'contracts':
        this.manager.renderContracts(panel, false);
        break;

      case 'market':
        this.manager.renderMarket(panel, false);
        break;

      case 'notifications':
        this.renderNotifications(panel);
        break;

      case 'history':
        this.manager.renderContractHistory(panel);
        break;

      case 'news':
        this.renderNews(panel);
        break;

      default:
        this.renderHome(panel);
    }
  }

  renderHome(panel) {

    const manager = this.manager;
    const ui = manager.ui;

    ui.heading(
      panel,
      manager.player.profile?.name || 'PLAYER'
    );

    ui.paragraph(
      panel,
      `잔액: ${formatMoney(manager.economy.balance)}`
    );

    const apps = [

      ['contacts', '연락처 · 전화'],

      [
        'messages',
        `문자 (${manager.npc?.getUnreadMessageCount?.() || 0})`
      ],

      ['map', '지도'],
      ['schedule', '일정'],
      ['appointments', '약속'],
      ['wallet', '지갑'],
      ['inventory', '장비'],
      ['records', '기록'],
      ['contracts', '내 브랜드 계약'],
      ['market', '브랜드 이적 시장'],

      [
        'notifications',
        `계약 알림 (${manager.contracts.getUnreadCount()})`
      ],

      ['history', '계약 이력'],
      ['news', '이적 뉴스']
    ];

    const grid = document.createElement('div');

    Object.assign(grid.style, {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
      gap: '8px'
    });

    for (const [id, label] of apps) {

      ui.button(grid, label, () => this.open(id));
    }

    panel.append(grid);
  }

  renderContacts(panel) {

    const ui = this.manager.ui;

    for (const contact of (
      this.manager.npc?.getContacts?.() || []
    )) {

      const card = ui.section(
        panel,
        contact.name,
        `${contact.country} · ${contact.role}`
      );

      ui.button(card, '게임 속 전화 걸기', () => {

        ui.close();

        if (!this.manager.npc.callNPC(contact.id)) {
          this.manager.notify('현재 통화할 수 없습니다.');
        }
      });

      ui.button(
        card,
        '문자 보내기',
        () => this.openMessageThread(contact.id)
      );
    }
  }

  renderMessages(panel) {

    const ui = this.manager.ui;

    const messages =
      this.manager.npc?.getMessages?.() || [];

    for (const contact of (
      this.manager.npc?.getContacts?.() || []
    )) {

      const last = messages
        .filter(row => row.npcId === contact.id)
        .at(-1);

      const card = ui.section(
        panel,
        contact.name,
        last?.text || '아직 대화 기록이 없습니다.'
      );

      ui.button(
        card, '대화 보기',
        () => this.openMessageThread(contact.id)
      );
    }
  }

  openMessageThread(npcId) {

    const npc = this.manager.npc?.getNPC(npcId);

    if (!npc) return;

    this.manager.npc.phone?.markRead(npcId);

    const ui = this.manager.ui;

    ui.open(
      `BWP MESSAGE · ${npc.name}`,
      panel => {

        ui.button(
          panel, '← 문자 목록',
          () => this.open('messages')
        );

        const rows =
          this.manager.npc.getMessages(npcId);

        for (const row of rows.slice(-40)) {

          ui.paragraph(
            panel,
            `${row.direction === 'outgoing'
              ? '나'
              : npc.name}: ${row.text}`
          );
        }

        const form = document.createElement('form');

        form.style.display = 'flex';
        form.style.gap = '8px';

        const input = document.createElement('input');

        input.maxLength = 400;
        input.placeholder = '게임 속 NPC에게 문자 보내기';

        input.style.flex = '1';
        input.style.minWidth = '0';

        const send = ui.createButton('전송');

        send.type = 'submit';

        form.addEventListener('submit', event => {

          event.preventDefault();

          const value = text(input.value, 400);

          if (!value) return;

          this.manager.npc.sendMessage(npcId, value);

          this.manager.markDirty();

          this.openMessageThread(npcId);
        });

        form.append(input, send);
        panel.append(form);
      },
      'phone'
    );

    this.manager.phoneVisual.show();
  }

  renderMap(panel) {

    const canvas = document.createElement('canvas');

    canvas.width = 720;
    canvas.height = 460;

    canvas.style.width = '100%';
    canvas.style.borderRadius = '10px';

    const ctx = canvas.getContext('2d');

    const locations = Object.keys(LIFE_FACILITIES)
      .map(id => ({
        id,
        name: LIFE_FACILITIES[id].label,
        position: this.manager.getFacilityPosition(id)
      }))
      .filter(row => validPosition(row.position));

    const player = this.manager.interior
      ? this.manager.outdoorState.position
      : this.manager.player.position;

    const points = [
      ...locations.map(row => row.position),
      player
    ];

    const minX = Math.min(...points.map(p => p.x)) - 30;
    const maxX = Math.max(...points.map(p => p.x)) + 30;

    const minZ = Math.min(...points.map(p => p.z)) - 30;
    const maxZ = Math.max(...points.map(p => p.z)) + 30;

    const scale = Math.min(
      640 / (maxX - minX),
      360 / (maxZ - minZ)
    );

    const project = p => ({
      x: 40 + (p.x - minX) * scale,
      y: 60 + (p.z - minZ) * scale
    });

    ctx.fillStyle = '#dce7ef';
    ctx.fillRect(0, 0, 720, 460);

    ctx.fillStyle = '#294761';
    ctx.font = 'bold 24px sans-serif';

    ctx.fillText('BWP ATHLETE VILLAGE', 24, 34);

    locations.forEach((row, i) => {

      const p = project(row.position);

      ctx.beginPath();
      ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);

      ctx.fillStyle = this.waypoint === row.id
        ? '#d28735'
        : '#315f85';

      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';

      ctx.fillText(String(i + 1), p.x, p.y + 4);
    });

    const current = project(player);

    ctx.beginPath();

    ctx.arc(current.x, current.y, 8, 0, Math.PI * 2);

    ctx.fillStyle = '#279d68';
    ctx.fill();

    const target = locations.find(
      row => row.id === this.waypoint
    );

    if (target) {

      const p = project(target.position);

      ctx.beginPath();
      ctx.setLineDash([7, 5]);

      ctx.moveTo(current.x, current.y);
      ctx.lineTo(p.x, p.y);

      ctx.strokeStyle = '#d28735';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.setLineDash([]);
    }

    panel.append(canvas);

    locations.forEach((row, i) => {

      this.manager.ui.button(
        panel,
        `${i + 1}. ${row.name}`,
        () => {

          this.waypoint = row.id;

          this.manager.markDirty();

          this.manager.emit('waypoint', {
            id: row.id,
            position: plain(row.position)
          });

          this.open('map');
        }
      );
    });

    this.manager.ui.paragraph(
      panel,
      '점선은 목적지 방향이며 실제 보행 경로는 아닙니다.'
    );

    this.manager.ui.button(
      panel,
      '목적지 초기화',
      () => {

        this.waypoint = null;

        this.manager.markDirty();

        this.open('map');
      }
    );
  }

  renderAppointments(panel) {

    const ui = this.manager.ui;

    const rows =
      this.manager.npc?.getAppointments?.() || [];

    if (!rows.length) {

      ui.paragraph(panel, '등록된 약속이 없습니다.');
    }

    for (const item of rows) {

      const card = ui.section(
        panel,
        item.title,
        `${formatClock(item.dueAt)} · ${item.status}`
      );

      ui.button(card, '목적지 표시', () => {

        this.waypoint = facilityID(item.locationId);

        this.manager.markDirty();

        this.open('map');
      });

      if (item.status === 'due') {

        ui.button(card, '약속 완료', () => {

          const success =
            this.manager.npc.completeAppointment(item.id);

          this.manager.notify(
            success
              ? '약속 완료'
              : '약속 장소와 참가자를 확인해 주세요.'
          );

          this.open('appointments');
        });
      }

      if (['scheduled', 'due'].includes(item.status)) {

        ui.button(card, '약속 취소', () => {

          this.manager.npc.cancelAppointment(item.id);

          this.manager.markDirty();

          this.open('appointments');
        });
      }
    }
  }

  renderNotifications(panel) {

    const engine = this.manager.contracts;

    for (const row of [...engine.notifications].reverse()) {

      this.manager.ui.section(
        panel,
        row.title,
        `${formatClock(row.time)} · ${row.message}`
      );
    }

    engine.markNotificationsRead();
  }

  renderNews(panel) {

    if (!this.manager.news.length) {

      this.manager.ui.paragraph(
        panel, '새로운 뉴스가 없습니다.'
      );
    }

    for (const row of [...this.manager.news].reverse()) {

      this.manager.ui.section(
        panel,
        row.title,
        `${formatClock(row.time)} · ${row.text}`
      );
    }
  }
}


/* =========================================================
   32. MAIN LIFE CONTROLLER
========================================================= */

export class BWPLife {

  constructor(options = {}) {

    this.api = options.api || null;

    this.world = options.world;
    this.player = options.player;

    if (!this.world || !this.player) {
      throw new Error('world와 player가 필요합니다.');
    }

    this.scene = options.scene || this.world.scene;

    if (!this.scene) {
      throw new Error('Three.js Scene이 필요합니다.');
    }

    this.cameraController =
      options.cameraController || null;

    this.npc =
      options.npcManager || null;

    this.inputController =
      options.inputController || null;

    this.saveManager =
      options.saveManager || null;

    this.slotId = options.slotId || null;

    this.saveAdapter =
      typeof options.saveAdapter === 'function'
        ? options.saveAdapter
        : null;

    this.recordsProvider =
      options.recordsProvider || (() => []);

    this.careerProvider =
      options.careerProvider || (() => ({}));

    this.settings = {
      ...(this.api?.getSettings?.() || {}),
      ...(options.settings || {})
    };

    this.random = seededRandom(
      options.seed ?? 2027
    );

    this.clock = this.readOutdoorClock();

    this.elapsed = 0;

    this.interior = null;
    this.facilityId = null;

    this.outdoorState = null;

    this.indoorNPCs = new Map();
    this.hiddenNPCs = new Map();

    this.activity = null;
    this.activityHistory = [];

    this.mealHistory = [];
    this.news = [];

    this.teamEquipment = {};

    this.equipmentTrial = null;
    this.signingVisual = null;

    this.lastInteraction = false;

    this.dirty = false;
    this.dirtyRevision = 0;
    this.saveTimer = 0;
    this.saveInFlight = null;

    this.periodicSaveTimer =
      LIFE_CONFIG.autosaveInterval;

    this.contractUpdateTimer = 0;

    this.initialized = false;
    this.disposed = false;

    this.aborter = new AbortController();

    this.catalog = new LifeEquipmentCatalog(this.player);

    this.economy = new LifeEconomy(this, {
      balance: options.balance
    });

    this.contracts = new LifeContractEngine(this);

    this.ui = new LifeUI(this);

    this.phoneVisual = new LifePhoneVisual(this);

    this.phone = new LifeSmartphone(this);

    this.leisure = new LifeLeisureGame(this);

    this.registerStartingEquipment();
  }

  initialize() {

    if (this.initialized) return this;

    const signal = this.aborter.signal;

    this.contracts.initializeAIContracts();

    document.addEventListener(
      'keydown',
      event => {

        if (
          this.disposed ||
          event.repeat ||
          (
            this.api?.getScreen &&
            this.api.getScreen() !== 'world'
          )
        ) return;

        if (
          event.target instanceof Element &&
          event.target.closest(
            'input,textarea,select,[contenteditable="true"]'
          )
        ) return;

        if (event.code === 'KeyP') {

          event.preventDefault();

          this.togglePhone();
        }

        if (event.code === 'Escape') {

          if (this.ui.opened) {

            this.ui.close();

          } else if (this.leisure.active) {

            this.leisure.stop();

          } else if (this.equipmentTrial) {

            this.endEquipmentTrial();
          }
        }

        if (
          event.code === 'Space' &&
          this.leisure.active
        ) {

          event.preventDefault();

          this.leisure.action();
        }
      },
      { signal }
    );

    document.addEventListener(
      'bwp:settingschange',
      event => this.applySettings(event.detail || {}),
      { signal }
    );

    document.addEventListener(
      'bwp:screenchange',
      event => {

        if (event.detail?.current === 'world') return;

        this.ui.close();
        this.leisure.stop();

        this.endEquipmentTrial();

        this.npc?.endConversation?.();

        this.markDirty();

        void this.flushAutosave();
      },
      { signal }
    );

    for (const name of [
      'dialogue',
      'message',
      'appointment-created',
      'appointment-completed',
      'appointment-cancelled',
      'career-choice',
      'career-event',
      'conversation-end',
      'history-cleared'
    ]) {

      document.addEventListener(
        `bwp:npc:${name}`,
        () => this.markDirty(),
        { signal }
      );
    }

    window.addEventListener(
      'pagehide',
      () => {
        this.markDirty();
        void this.flushAutosave();
      },
      { signal }
    );

    this.initialized = true;

    return this;
  }

  getCareerContext() {

    try {
      return this.careerProvider() || {};
    } catch {
      return {};
    }
  }


  /* =======================================================
     33. GAME CLOCK
  ======================================================= */

  readOutdoorClock() {

    return (
      (Math.max(1, Number(this.world.day) || 1) - 1) * 24 +
      clamp(this.world.hour ?? 10, 0, 23.99999)
    );
  }

  advanceTime(hours) {

    this.clock += clamp(hours, 0, YEAR_HOURS * 5);

    if (!this.interior) {
      this.syncOutdoorClock();
    }

    this.contracts.update();

    this.markDirty();

    return this.clock;
  }

  syncOutdoorClock() {

    this.world.day = Math.floor(this.clock / 24) + 1;

    this.world.setTime?.(this.clock % 24);
  }


  /* =======================================================
     34. TEAM EQUIPMENT & ACTOR ADAPTER
  ======================================================= */

  registerStartingEquipment() {

    const equipped =
      this.player.getEquipment?.() || {};

    for (const category of EQUIPMENT_CATEGORIES) {

      const item = equipped[category]?.id
        ? this.catalog.find(category, equipped[category].id)
        : null;

      const selected =
        item || this.catalog.getTeamItem(category);

      if (!selected) continue;

      this.teamEquipment[category] = selected.id;

      if (!this.economy.hasItem(category, selected.id)) {

        this.economy.registerEquipment(
          category,
          selected.id,
          'team',
          1
        );
      }
    }
  }

  applyActorEquipment(actor, category, item) {

    if (
      !actor ||
      !item ||
      !EQUIPMENT_CATEGORIES.includes(category)
    ) return false;

    try {

      if (typeof actor.equipItem === 'function') {

        const result = actor.equipItem(category, item.id);

        if (result === true) return true;

        const equipped =
          actor.getEquipment?.()[category];

        if (equipped?.id === item.id) return true;
      }

      if (typeof actor.setEquipment === 'function') {

        actor.setEquipment({
          ...(actor.getEquipment?.() || {}),
          [category]: { ...item }
        });

        return actor.getEquipment?.()[category]?.id === item.id;
      }

      return false;

    } catch (error) {

      console.warn('[BWP LIFE] Equipment adapter:', error);

      return false;
    }
  }

  equipEquipment(category, id) {

    const item = this.catalog.find(category, id);

    if (
      !item ||
      !this.economy.hasItem(category, id)
    ) return false;

    if (
      !this.contracts.isBrandAllowed(category, item.brand)
    ) {

      this.notify(
        '현재 독점 계약과 다른 브랜드입니다.'
      );

      return false;
    }

    const compatible = this.catalog.compatibility(
      category,
      item,
      this.player.getEquipment?.() || {}
    );

    if (!compatible.ok) {

      this.notify(compatible.message);

      return false;
    }

    this.endEquipmentTrial();

    if (!this.applyActorEquipment(
      this.player, category, item
    )) {

      this.notify(
        'player.js 장비 모델 연결을 확인해 주세요.'
      );

      return false;
    }

    this.npc?.notifyCareerEvent?.(
      'equipmentChanged',
      { category, id }
    );

    this.recordActivity(
      'equipment-equipped',
      `${item.brand} ${item.model}`,
      { category, id }
    );

    this.markDirty();

    return true;
  }

  reconcileEquipment() {

    const equipped =
      this.player.getEquipment?.() || {};

    for (const category of EQUIPMENT_CATEGORIES) {

      const item = equipped[category];

      if (!item) continue;

      const active =
        this.contracts.getActiveContract(category);

      if (!active) continue;

      if (
        !active.exclusive ||
        sameBrand(active.brand, item.brand)
      ) continue;

      const supported = this.economy.getInventory()
        .find(row =>
          row.category === category &&
          sameBrand(row.item.brand, active.brand)
        );

      if (supported) {

        this.applyActorEquipment(
          this.player, category, supported.item
        );

      } else {

        /*
           Team equipment remains temporary until
           the new sponsor equipment is collected.
        */

        const teamItem = this.catalog.find(
          category,
          this.teamEquipment[category]
        );

        if (teamItem) {
          this.applyActorEquipment(
            this.player, category, teamItem
          );
        }
      }
    }

    this.markDirty();
  }


  /* =======================================================
     35. EQUIPMENT TRIAL

     Temporary 3D preview only.
     Does not grant permanent ownership.
  ======================================================= */

  startEquipmentTrial(category, id) {

    if (this.facilityId !== 'brand-center') return false;

    const item = this.catalog.find(category, id);

    if (!item) return false;

    this.endEquipmentTrial();

    const original =
      this.player.getEquipment?.()[category];

    if (!original) return false;

    this.equipmentTrial = {
      category,
      original: copy(original),
      item: copy(item),
      expiresAt: this.elapsed + 30
    };

    this.interior.showEquipment(category, id);

    const success = this.applyActorEquipment(
      this.player, category, item
    );

    if (!success) {

      this.endEquipmentTrial();

      this.notify('3D 전시 모델만 사용할 수 있습니다.');

      return false;
    }

    this.ui.close();

    this.notify('장비 외형 테스트 · 30초 후 자동 복원');

    this.emit('equipment-trial-start', {
      category,
      id
    });

    return true;
  }

  endEquipmentTrial() {

    if (!this.equipmentTrial) return;

    const trial = this.equipmentTrial;

    this.equipmentTrial = null;

    this.applyActorEquipment(
      this.player,
      trial.category,
      trial.original
    );

    this.emit('equipment-trial-end', {
      category: trial.category
    });
  }


  /* =======================================================
     36. FACILITY ENTRY & EXIT
  ======================================================= */

  getFacilityPosition(id) {

    const canonical = facilityID(id);

    if (!LIFE_FACILITIES[canonical]) return null;

    const original = outdoorFacilityID(canonical);

    const location =
      this.world.getLocation?.(original);

    const position =
      location?.position ||
      this.world.getSpawn?.(original);

    return validPosition(position)
      ? vec(position)
      : null;
  }

  getNearbyFacility() {

    if (this.interior) return null;

    return Object.entries(LIFE_FACILITIES)
      .map(([id, definition]) => {

        const position = this.getFacilityPosition(id);

        return {
          id,
          definition,
          position,
          distance: position
            ? distanceXZ(position, this.player.position)
            : Infinity
        };
      })
      .filter(row =>
        row.distance <= LIFE_CONFIG.entranceDistance
      )
      .sort((a, b) => a.distance - b.distance)[0] || null;
  }

  enterFacility(id, options = {}) {

    id = facilityID(id);

    if (
      this.disposed ||
      this.interior ||
      !LIFE_FACILITIES[id] ||
      this.player.isSkiing?.() ||
      this.npc?.isInteractionActive()
    ) return false;

    const entrance = this.getFacilityPosition(id);

    if (!entrance) return false;

    if (
      options.force !== true &&
      distanceXZ(
        entrance, this.player.position
      ) > LIFE_CONFIG.entranceDistance
    ) {

      this.notify('시설 입구로 이동해 주세요.');

      return false;
    }

    this.ui.close();

    this.clock = this.readOutdoorClock();

    this.outdoorState = {

      position: this.player.position.clone(),

      heading: this.player.heading || 0,
      mode: this.player.mode,

      background: this.scene.background,
      fog: this.scene.fog,

      worldVisible: this.world.root?.visible ?? true,

      cameraState:
        this.cameraController?.getState?.() || null,

      collisionObjects: [
        ...(this.cameraController?.collisionObjects || [])
      ],

      npcWorld: this.npc?.world || null,

      npcNavigationWorld:
        this.npc?.navigation?.world || null
    };

    try {

      this.interior = new LifeInterior(this, id);

      this.facilityId = id;

      if (this.world.root) {
        this.world.root.visible = false;
      }

      this.scene.background = new THREE.Color(0xdbe5ed);

      this.scene.fog = null;

      this.player.setWorld(this.interior);

      this.player.setMode('free-life');

      this.player.teleport(this.interior.getSpawn());

      this.player.heading = Math.PI;

      this.player.model.rotation.y = Math.PI;

      this.cameraController?.setWorld(this.interior);

      this.cameraController?.setCollisionObjects(
        this.interior.collisionObjects
      );

      this.cameraController?.setTarget(
        this.player, { snap: false }
      );

      this.cameraController?.setMode(
        'close', { snap: true }
      );

      this.prepareInteriorNPCs();

      this.inputController?.reset?.();

      this.recordActivity(
        'enter-facility',
        LIFE_FACILITIES[id].label,
        { facilityId: id }
      );

      this.emit('facility-enter', { id });

      return true;

    } catch (error) {

      console.error('[BWP LIFE] Interior:', error);

      this.restoreOutdoor();

      this.notify('시설을 불러오지 못했습니다.');

      return false;
    }
  }


  /* =======================================================
     37. INDOOR NPC MANAGEMENT
  ======================================================= */

  prepareInteriorNPCs() {

    if (!this.npc || !this.interior) return;

    const all = this.npc.getAllNPCs();

    const selected = [];

    const appointments =
      this.npc.getAppointments?.() || [];

    for (const appointment of appointments) {

      if (
        appointment.status !== 'due' ||
        facilityID(appointment.locationId) !== this.facilityId
      ) continue;

      for (const id of appointment.participants) {

        const npc = this.npc.getNPC(id);

        if (
          npc &&
          !npc.raceAthlete &&
          !selected.includes(npc)
        ) {
          selected.push(npc);
        }
      }
    }

    for (const role of LIFE_FACILITIES[this.facilityId].roles) {

      const npc = all.find(row =>
        row.role === role &&
        !row.raceAthlete &&
        !selected.includes(row)
      );

      if (npc) selected.push(npc);
    }

    for (const npc of all) {

      this.hiddenNPCs.set(
        npc.id, npc.model.visible
      );

      npc.actor.setVisible(false);
    }

    this.npc.world = this.interior;

    if (this.npc.navigation) {
      this.npc.navigation.world = this.interior;
    }

    const occupants = selected.slice(
      0, LIFE_CONFIG.maxInteriorNPCs
    );

    occupants.forEach((npc, index) => {

      this.indoorNPCs.set(npc.id, {

        position: npc.position.clone(),
        heading: npc.heading,

        speed: npc.speed,
        gait: npc.gait,

        locationId: npc.locationId,
        activity: npc.activity,

        destination: npc.destination?.clone() || null,

        route: (npc.route || []).map(point => point.clone()),

        routeIndex: npc.routeIndex,
        scheduleIndex: npc.scheduleIndex,

        world: npc.world,
        actorWorld: npc.actor.world
      });

      const position = this.interior.nearestFreePosition(
        -4 + index % 3 * 4,
        1 + Math.floor(index / 3) * 2
      );

      npc.world = this.interior;

      npc.actor.setWorld(this.interior);

      npc.actor.teleport(position);

      npc.position.copy(position);

      npc.speed = 0;
      npc.gait = 'idle';

      npc.locationId = this.facilityId;

      npc.activity =
        LIFE_FACILITIES[this.facilityId].label;

      npc.destination = null;

      npc.actor.setVisible(true);

      npc.facePosition(this.player.position);

      npc.syncAnimation(0);
    });
  }

  updateInteriorNPCs(dt) {

    if (!this.npc || !this.interior) return;

    this.npc.elapsed += dt;

    this.npc.updateClock?.({
      hour: this.clock % 24,
      day: Math.floor(this.clock / 24) + 1
    });

    for (const id of this.indoorNPCs.keys()) {

      const npc = this.npc.getNPC(id);

      if (!npc) continue;

      npc.speed = 0;
      npc.gait = 'idle';

      npc.updateLOD(
        this.cameraController?.camera.position ||
        this.player.position
      );

      npc.actor.setVisible(true);

      npc.syncAnimation(dt);
    }

    if (this.npc.isInteractionActive()) {
      this.npc.updateConversation(dt);
    }
  }

  restoreInteriorNPCs() {

    if (!this.npc) return;

    this.npc.endConversation?.();

    for (const [id, state] of this.indoorNPCs) {

      const npc = this.npc.getNPC(id);

      if (!npc) continue;

      npc.actor.setWorld(state.actorWorld || this.world);

      npc.actor.teleport(state.position);

      npc.world = state.world || this.world;

      npc.heading = state.heading;
      npc.actor.heading = state.heading;

      npc.model.rotation.y = state.heading;

      npc.speed = state.speed;
      npc.gait = state.gait;

      npc.locationId = state.locationId;
      npc.activity = state.activity;

      npc.destination = state.destination;

      npc.route = state.route;
      npc.routeIndex = state.routeIndex;

      npc.scheduleIndex = -1;

      npc.syncAnimation(0);
    }

    this.npc.world =
      this.outdoorState?.npcWorld || this.world;

    if (this.npc.navigation) {

      this.npc.navigation.world =
        this.outdoorState?.npcNavigationWorld ||
        this.world;
    }

    for (const [id, visible] of this.hiddenNPCs) {

      this.npc.getNPC(id)?.actor.setVisible(visible);
    }

    this.indoorNPCs.clear();
    this.hiddenNPCs.clear();
  }

  exitFacility() {

    if (!this.interior) return false;

    const id = this.facilityId;

    this.ui.close();
    this.leisure.stop();

    this.endEquipmentTrial();

    this.activity = null;

    this.restoreOutdoor();

    this.recordActivity(
      'exit-facility',
      LIFE_FACILITIES[id].label,
      { facilityId: id }
    );

    this.emit('facility-exit', { id });

    return true;
  }

  restoreOutdoor() {

    const state = this.outdoorState;

    this.restoreInteriorNPCs();

    this.clearSigningVisual();

    this.interior?.dispose();

    this.interior = null;
    this.facilityId = null;

    if (!state) return;

    if (this.world.root) {
      this.world.root.visible = state.worldVisible;
    }

    this.scene.background = state.background;
    this.scene.fog = state.fog;

    this.syncOutdoorClock();

    this.player.setWorld(this.world);

    this.player.setMode(
      state.mode === 'walk' ? 'walk' : 'free-life'
    );

    this.player.teleport(state.position);

    this.player.heading = state.heading;
    this.player.model.rotation.y = state.heading;

    this.cameraController?.setWorld(this.world);

    this.cameraController?.setCollisionObjects(
      state.collisionObjects
    );

    if (state.cameraState) {

      this.cameraController?.restoreState(
        state.cameraState
      );

    } else {

      this.cameraController?.setMode(
        'third', { snap: true }
      );
    }

    this.outdoorState = null;

    this.inputController?.reset?.();
  }


  /* =======================================================
     38. INTERACTION SYSTEM
  ======================================================= */

  getNearbyIndoorNPC() {

    if (!this.interior || !this.npc) return null;

    return [...this.indoorNPCs.keys()]
      .map(id => this.npc.getNPC(id))
      .filter(Boolean)
      .map(npc => ({
        npc,
        distance: distanceXZ(
          npc.position, this.player.position
        )
      }))
      .filter(row => row.distance <= 3.5)
      .sort((a, b) => a.distance - b.distance)[0] || null;
  }

  getInteractionPrompt() {

    if (
      this.ui.opened ||
      this.activity ||
      this.leisure.active ||
      this.npc?.isInteractionActive() ||
      this.player.isSkiing?.()
    ) return null;

    if (this.interior) {

      const zone = this.interior.getNearestZone(
        this.player.position
      );

      const npc = this.getNearbyIndoorNPC();

      if (
        npc &&
        (!zone || npc.distance < zone.distance)
      ) {
        return {
          type: 'npc',
          id: npc.npc.id,
          text: `F · ${npc.npc.name}와 대화`
        };
      }

      return zone
        ? {
            type: 'zone',
            id: zone.id,
            action: zone.action,
            text: `F · ${zone.label}`
          }
        : null;
    }

    const npc = this.npc?.getNearestNPC?.();

    const facility = this.getNearbyFacility();

    if (
      npc &&
      (!facility || npc.distance < facility.distance)
    ) {

      return {
        type: 'npc',
        id: npc.npc.id,
        text: `F · ${npc.npc.name}와 대화`
      };
    }

    return facility
      ? {
          type: 'facility',
          id: facility.id,
          text: `F · ${facility.definition.label} 입장`
        }
      : null;
  }

  updatePrompt() {

    const element =
      document.getElementById('interaction-prompt');

    if (!element) return;

    const prompt = this.getInteractionPrompt();

    element.textContent = prompt?.text || '';

    element.hidden = !prompt;
  }

  interact() {

    if (
      this.ui.opened ||
      this.activity ||
      this.npc?.isInteractionActive()
    ) return false;

    if (this.leisure.active) {
      return this.leisure.action();
    }

    const prompt = this.getInteractionPrompt();

    if (!prompt) return false;

    if (prompt.type === 'facility') {
      return this.enterFacility(prompt.id);
    }

    if (prompt.type === 'npc') {
      return this.openNPCDialogue(prompt.id);
    }

    return this.handleZoneAction(prompt.action);
  }

  handleZoneAction(action) {

    if (!this.interior) return false;

    if (action === 'exit') return this.exitFacility();

    if (action.startsWith('npc-role:')) {

      return this.openRoleDialogue(
        action.split(':')[1]
      );
    }

    if (action.startsWith('leisure:')) {

      return this.leisure.start(
        action.split(':')[1]
      );
    }

    switch (action) {

      case 'hotel-info':
        this.openHotel();
        break;

      case 'rest':
        this.openRest();
        break;

      case 'restaurant':
        this.openRestaurant();
        break;

      case 'contracts':
        this.openContracts();
        break;

      case 'transfer-market':
        this.openMarket();
        break;

      case 'equipment-test':
        this.openEquipmentTest();
        break;

      case 'claim-equipment':
        this.openEquipmentSupport();
        break;

      case 'brand-roster':
        this.openBrandRoster();
        break;

      case 'inventory':
        this.openInventory();
        break;

      case 'service':
        this.openService();
        break;

      case 'analysis':
        this.openScience();
        break;

      case 'team-meeting':
        return this.startTeamMeeting();

      case 'team-meal':
        return this.startTeamMeal();

      case 'press-conference':
        return this.startPressConference();

      case 'brand-announcement':
        return this.announceContract();

      case 'schedule':
        this.ui.open(
          'DAILY SCHEDULE',
          panel => this.renderSchedule(panel)
        );
        break;

      case 'records':
        this.ui.open(
          'CAREER RECORDS',
          panel => this.renderRecords(panel)
        );
        break;

      case 'museum':
        this.openMuseum();
        break;

      default:
        return false;
    }

    return true;
  }


  /* =======================================================
     39. 3D NPC CONVERSATIONS
  ======================================================= */

  openNPCDialogue(id) {

    if (!this.npc) return false;

    if (this.interior && !this.indoorNPCs.has(id)) {
      return false;
    }

    this.ui.close();

    return this.npc.openDialogue(id);
  }

  nearbyRoleMembers(roles, radius = 8) {

    return [...this.indoorNPCs.keys()]
      .map(id => this.npc?.getNPC(id))
      .filter(npc =>
        npc &&
        roles.includes(npc.role) &&
        distanceXZ(
          npc.position,
          this.player.position
        ) <= radius
      );
  }

  openRoleDialogue(role) {

    const npc = this.nearbyRoleMembers([role], 3.5)[0];

    if (!npc) {

      this.notify('담당자에게 가까이 이동해 주세요.');

      return false;
    }

    return this.openNPCDialogue(npc.id);
  }

  startGroup(roles, topic) {

    const members = this.nearbyRoleMembers(roles);

    if (!members.length) {

      this.notify('주변에 대화 참가자가 없습니다.');

      return false;
    }

    this.ui.close();

    return this.npc.startGroupConversation(
      members.map(npc => npc.id),
      topic
    );
  }

  startTeamMeeting() {

    if (this.facilityId !== 'team-office') return false;

    const started = this.startGroup(
      ['headCoach', 'coach', 'athlete', 'analyst'],
      'meeting'
    );

    if (started) {
      this.recordActivity('team-meeting', '팀 회의');
    }

    return started;
  }

  startTeamMeal() {

    if (this.facilityId !== 'restaurant') return false;

    return this.startGroup(
      ['athlete', 'coach'],
      'food'
    );
  }

  startPressConference() {

    if (this.facilityId !== 'media-center') return false;

    return this.startGroup(
      ['reporter'], 'interview'
    );
  }


  /* =======================================================
     40. CONTRACT DASHBOARD
  ======================================================= */

  openContracts() {

    this.ui.open(
      'BRAND CONTRACTS',
      panel => this.renderContracts(
        panel,
        this.facilityId === 'brand-center'
      )
    );
  }

  renderContracts(panel, editable = false) {

    const engine = this.contracts;

    this.ui.heading(
      panel,
      `계약 등급 · ${engine.getEligibleTier()}`
    );

    this.ui.paragraph(
      panel,
      `브랜드 평가 점수: ${engine.getCareerRating()}/100`
    );

    const rows = engine.getActiveContracts();

    if (!rows.length) {

      this.ui.paragraph(
        panel,
        '현재 개인 계약 없음 · 팀 기본 장비 지원'
      );
    }

    for (const contract of rows) {

      const card = this.ui.section(
        panel,
        `${contract.brand} · ${contract.tier}`,
        contract.categories
          .map(category => CATEGORY_LABELS[category])
          .join(', ')
      );

      this.ui.paragraph(
        card,
        `연간 후원금: ${formatMoney(contract.annual)}`
      );

      this.ui.paragraph(
        card,
        `계약 만료: ${formatClock(contract.endAt)}`
      );

      this.ui.paragraph(
        card,
        `독점 계약: ${contract.exclusive ? '예' : '아니오'}`
      );

      for (const category of contract.categories) {

        this.ui.paragraph(
          card,
          `${CATEGORY_LABELS[category]} 지원 잔여: ` +
          `${contract.supportRemaining[category] || 0}`
        );
      }

      if (editable) {

        this.ui.button(
          card, '재계약 협상',
          () => {

            const offer = engine.requestRenewal(contract.id);

            if (offer) this.openOffer(offer.id);
          }
        );

        this.ui.button(
          card,
          '계약 해지 조건 확인',
          () => this.openTermination(contract.id)
        );
      }
    }

    this.ui.button(
      panel,
      '브랜드 이적 제안',
      () => this.openMarket()
    );

    this.ui.button(
      panel,
      '전체 계약 이력',
      () => this.ui.open(
        'CONTRACT HISTORY',
        content => this.renderContractHistory(content)
      )
    );
  }


  /* =======================================================
     41. TRANSFER MARKET UI
  ======================================================= */

  openMarket() {

    this.ui.open(
      'GLOBAL BRAND TRANSFER MARKET',
      panel => this.renderMarket(
        panel,
        this.facilityId === 'brand-center'
      )
    );
  }

  renderMarket(panel, editable = false) {

    const engine = this.contracts;

    const offers = engine.getOffers();

    this.ui.heading(panel, '신규 계약 및 이적 제안');

    if (!offers.length) {

      this.ui.paragraph(
        panel,
        '현재 받은 계약 제안이 없습니다.'
      );
    }

    for (const offer of offers) {

      const current = engine.getConflicts(offer.categories);

      const card = this.ui.section(
        panel,
        `${offer.brand} · ${offer.tier}`,
        current.length
          ? `${current.map(row => row.brand).join(', ')} → ${offer.brand}`
          : '신규 브랜드 계약'
      );

      this.ui.paragraph(
        card,
        offer.categories
          .map(category => CATEGORY_LABELS[category])
          .join(', ')
      );

      this.ui.paragraph(
        card,
        `${offer.years}년 · 연간 ${formatMoney(offer.annual)}`
      );

      if (current.length) {

        this.ui.paragraph(
          card,
          `현재 연간 지원: ${formatMoney(
            current.reduce((sum, row) => sum + row.annual, 0)
          )}`
        );
      }

      this.ui.paragraph(
        card,
        `제안 유효 기간: ${formatClock(offer.expiresAt)}`
      );

      this.ui.button(
        card,
        '계약 조건 비교',
        () => this.openOffer(offer.id)
      );
    }

    if (!editable) {

      this.ui.button(
        panel,
        '브랜드 센터 위치 표시',
        () => {

          this.phone.waypoint = 'brand-center';

          this.markDirty();

          this.phone.open('map');
        }
      );

      return;
    }

    this.ui.heading(panel, '브랜드 직접 상담');

    for (const category of EQUIPMENT_CATEGORIES) {

      const card = this.ui.section(
        panel,
        CATEGORY_LABELS[category]
      );

      for (const brand of this.catalog.brands(category)) {

        this.ui.button(
          card,
          `${brand} 상담 요청`,
          () => {

            const offer = engine.requestBrandMeeting(
              brand, category
            );

            if (offer) this.openOffer(offer.id);
          }
        );
      }
    }
  }


  /* =======================================================
     42. OFFER DETAIL & NEGOTIATION UI
  ======================================================= */

  openOffer(id) {

    const offer = this.contracts.getOffer(id);

    if (
      !offer ||
      !this.contracts.getOffers().includes(offer)
    ) return;

    this.ui.open(
      `${offer.brand.toUpperCase()} CONTRACT`,
      panel => {

        const engine = this.contracts;

        const editable =
          this.facilityId === 'brand-center';

        this.ui.heading(
          panel,
          CONTRACT_TIERS[offer.tier].label
        );

        this.ui.paragraph(
          panel,
          `계약 기간: ${offer.years}년`
        );

        this.ui.paragraph(
          panel,
          `연간 후원금: ${formatMoney(offer.annual)}`
        );

        this.ui.paragraph(
          panel,
          `우승 보너스: ${formatMoney(offer.winBonus)}`
        );

        this.ui.paragraph(
          panel,
          `메달 보너스: ${formatMoney(offer.medalBonus)}`
        );

        this.ui.paragraph(
          panel,
          `전담 서비스: ${offer.serviceSupport ? '지원' : '미지원'}`
        );

        this.ui.paragraph(
          panel,
          `신제품 테스트: ${offer.prototypeAccess ? '지원' : '미지원'}`
        );

        for (const category of offer.categories) {

          this.ui.paragraph(
            panel,
            `${CATEGORY_LABELS[category]}: ` +
            `연간 ${offer.quantity[category]}세트 지원`
          );
        }

        const conflicts = engine.getConflicts(
          offer.categories
        );

        const transferFee = conflicts
          .filter(row => !sameBrand(row.brand, offer.brand))
          .reduce(
            (sum, row) =>
              sum + engine.getTerminationFee(row.id),
            0
          );

        if (conflicts.length) {

          const comparison = this.ui.section(
            panel,
            '현재 계약과 비교'
          );

          for (const row of conflicts) {

            this.ui.paragraph(
              comparison,
              `${row.brand} · ${row.tier} · ` +
              `연간 ${formatMoney(row.annual)}`
            );
          }

          this.ui.paragraph(
            comparison,
            `예상 중도 이적 비용: ${formatMoney(transferFee)}`
          );
        }

        if (editable) {

          this.ui.button(
            panel,
            '계약 조건 협상',
            () => this.openNegotiation(id)
          );

          this.ui.button(
            panel,
            '3D 계약서 확인 및 서명',
            () => this.openSigning(id)
          );
        }

        this.ui.button(
          panel,
          '제안 거절',
          () => {

            engine.rejectOffer(id);

            this.openMarket();
          }
        );

        this.ui.button(
          panel,
          '이적 시장 돌아가기',
          () => this.openMarket()
        );
      }
    );
  }

  openNegotiation(id) {

    const offer = this.contracts.getOffer(id);

    if (!offer || this.facilityId !== 'brand-center') {
      return;
    }

    this.ui.open(
      'CONTRACT NEGOTIATION',
      panel => {

        this.ui.heading(
          panel,
          `${offer.brand} 역제안`
        );

        const annual = this.ui.field(
          panel, '연간 후원금 BWP',
          offer.annual, 0, LIFE_CONFIG.maxMoney
        );

        const years = this.ui.field(
          panel, '계약 기간',
          offer.years, 1, 5
        );

        const winBonus = this.ui.field(
          panel, '우승 보너스',
          offer.winBonus, 0, LIFE_CONFIG.maxMoney
        );

        const medalBonus = this.ui.field(
          panel, '메달 보너스',
          offer.medalBonus, 0, LIFE_CONFIG.maxMoney
        );

        const quantityFields = {};

        for (const category of offer.categories) {

          quantityFields[category] = this.ui.field(
            panel,
            `${CATEGORY_LABELS[category]} 지원 수량`,
            offer.quantity[category],
            1, 50
          );
        }

        this.ui.paragraph(
          panel,
          `협상 횟수: ${offer.negotiationRounds}/5`
        );

        this.ui.button(
          panel,
          '브랜드에 역제안 제출',
          () => {

            const quantity = Object.fromEntries(
              Object.entries(quantityFields).map(
                ([category, input]) => [
                  category, Number(input.value)
                ]
              )
            );

            const result = this.contracts.negotiate(id, {
              annual: Number(annual.value),
              years: Number(years.value),
              winBonus: Number(winBonus.value),
              medalBonus: Number(medalBonus.value),
              quantity
            });

            this.notify(
              result.message ||
              result.reason ||
              '협상 완료'
            );

            this.openOffer(id);
          }
        );
      }
    );
  }


  /* =======================================================
     43. CONTRACT SIGNING CEREMONY
  ======================================================= */

  openSigning(id) {

    const offer = this.contracts.getOffer(id);

    if (!offer || this.facilityId !== 'brand-center') {
      return;
    }

    this.ui.open(
      'ATHLETE SPONSORSHIP AGREEMENT',
      panel => {

        this.ui.heading(
          panel,
          `${offer.brand} · ${offer.tier}`
        );

        this.ui.paragraph(
          panel,
          `${offer.years}년 계약 · ${formatMoney(offer.annual)}/년`
        );

        this.ui.paragraph(
          panel,
          `계약 부문: ${offer.categories
            .map(category => CATEGORY_LABELS[category])
            .join(', ')}`
        );

        this.ui.paragraph(
          panel,
          '서명하면 게임 내부 계약이 등록됩니다. 실제 법적 계약은 아닙니다.'
        );

        const label = document.createElement('label');

        const checkbox = document.createElement('input');

        checkbox.type = 'checkbox';

        label.append(
          checkbox,
          document.createTextNode(
            ' 계약 조건 및 기존 계약 변경 사항을 확인했습니다.'
          )
        );

        panel.append(label);

        this.ui.button(
          panel,
          '계약서 서명',
          () => {

            if (!checkbox.checked) {

              this.notify('계약 조건을 확인해 주세요.');

              return;
            }

            const result = this.contracts.signOffer(id, {
              confirmed: true,
              allowTransfer: true
            });

            if (!result.ok) {

              this.notify(result.reason);

              return;
            }

            this.ui.close();

            this.playSigningCeremony(result.contract);
          }
        );

        this.ui.button(
          panel, '계약 조건 다시 확인',
          () => this.openOffer(id)
        );
      }
    );
  }

  playSigningCeremony(contract) {

    if (!this.interior) return;

    this.clearSigningVisual();

    const group = new THREE.Group();

    const p = this.player.position;

    group.position.set(
      p.x, 1.2, p.z - 1.6
    );

    this.interior.root.add(group);

    box(
      group, 1.5, 0.07, 0.95,
      0xf4f6f8
    );

    sign(
      group,
      `${contract.brand} · SIGNED`,
      0, 0.65, 0,
      3.8, 0.95
    );

    this.signingVisual = {
      group,
      expiresAt: this.elapsed + 12
    };

    this.recordActivity(
      'contract-signing',
      `${contract.brand} 계약 체결식`,
      { contractId: contract.id }
    );

    this.npc?.notifyCareerEvent?.(
      'sponsorOffer',
      { brand: contract.brand }
    );

    const representatives =
      this.nearbyRoleMembers(['sponsor'], 3.5);

    if (representatives.length) {

      this.npc.startConversation(
        [representatives[0].id],
        { topic: 'contract' }
      );
    }

    this.emit('contract-ceremony', {
      contract: copy(contract)
    });

    this.notify(
      '계약 체결 완료 · 서비스룸 장비 수령 가능'
    );
  }

  clearSigningVisual() {

    if (!this.signingVisual) return;

    disposeTree(this.signingVisual.group);

    this.signingVisual = null;
  }

  announceContract() {

    if (this.facilityId !== 'media-center') return false;

    const announcement =
      this.contracts.pendingAnnouncement;

    if (!announcement) {

      this.notify('발표할 신규 계약이 없습니다.');

      return false;
    }

    const started = this.startPressConference();

    if (!started) return false;

    this.addNews(
      'official-transfer',
      `${announcement.brand} 공식 계약 발표`,
      announcement.previousBrands.length
        ? `${announcement.previousBrands.join(', ')}에서 ` +
          `${announcement.brand}로 계약을 변경했습니다.`
        : `${announcement.brand} 신규 계약을 공식 발표했습니다.`
    );

    this.recordActivity(
      'brand-announcement',
      `${announcement.brand} 기자회견`,
      announcement
    );

    this.contracts.pendingAnnouncement = null;

    this.markDirty();

    return true;
  }

  openTermination(id) {

    const contract = this.contracts.getContract(id);

    if (!contract) return;

    this.ui.open(
      'CONTRACT TERMINATION',
      panel => {

        this.ui.heading(
          panel,
          `${contract.brand} 계약 해지`
        );

        this.ui.paragraph(
          panel,
          `가상 해지 비용: ${formatMoney(
            this.contracts.getTerminationFee(id)
          )}`
        );

        this.ui.button(
          panel,
          '중도 계약 해지 확정',
          () => {

            const success =
              this.contracts.terminateContract(
                id, { confirmed: true }
              );

            this.notify(
              success
                ? '계약이 종료되었습니다.'
                : '계약을 해지할 수 없습니다.'
            );

            this.openContracts();
          }
        );

        this.ui.button(
          panel, '취소',
          () => this.openContracts()
        );
      }
    );
  }


  /* =======================================================
     44. FREE EQUIPMENT RECEIVING UI
  ======================================================= */

  openEquipmentSupport() {

    if (this.facilityId !== 'service') return;

    this.ui.open(
      'TEAM & SPONSOR EQUIPMENT SUPPORT',
      panel => {

        const contracts =
          this.contracts.getActiveContracts();

        if (!contracts.length) {

          this.ui.paragraph(
            panel,
            '현재는 소속팀 기본 장비를 지원받습니다.'
          );
        }

        for (const contract of contracts) {

          for (const category of contract.categories) {

            const remaining =
              contract.supportRemaining[category] || 0;

            const card = this.ui.section(
              panel,
              `${contract.brand} · ${CATEGORY_LABELS[category]}`,
              `지원 잔여: ${remaining}세트`
            );

            for (const item of this.catalog.list(
              category, contract.brand
            )) {

              this.ui.button(
                card,
                `${item.model} · 무상 수령`,
                () => {

                  const result =
                    this.contracts.claimEquipment(
                      contract.id,
                      category,
                      item.id
                    );

                  this.notify(
                    result.ok
                      ? '지원 장비를 수령했습니다.'
                      : result.reason
                  );

                  this.openEquipmentSupport();
                },
                remaining <= 0
              );
            }
          }
        }

        this.ui.button(
          panel,
          '팀 기본 장비 확인',
          () => this.openInventory()
        );
      }
    );
  }

  openEquipmentTest(
    category = 'skis',
    selectedId = null
  ) {

    if (this.facilityId !== 'brand-center') return;

    const items = this.catalog.list(category);

    const selected = items.find(
      item => item.id === selectedId
    ) || items[0];

    if (!selected) return;

    this.interior.showEquipment(category, selected.id);

    this.ui.open(
      'BRAND EQUIPMENT LAB',
      panel => {

        this.ui.heading(
          panel,
          `${selected.brand} ${selected.model}`
        );

        this.ui.paragraph(
          panel,
          '전시 및 임시 외형 테스트이며 구매 기능은 없습니다.'
        );

        for (const key of EQUIPMENT_CATEGORIES) {

          this.ui.button(
            panel,
            CATEGORY_LABELS[key],
            () => this.openEquipmentTest(key)
          );
        }

        this.ui.button(
          panel,
          '3D 캐릭터 임시 착용',
          () => this.startEquipmentTrial(
            category, selected.id
          )
        );

        for (const item of items) {

          this.ui.button(
            panel,
            `${item.brand} ${item.model}`,
            () => this.openEquipmentTest(
              category, item.id
            )
          );
        }
      }
    );
  }


  /* =======================================================
     45. INVENTORY & SERVICE
  ======================================================= */

  openInventory() {

    this.ui.open(
      'MY EQUIPMENT',
      panel => this.renderInventory(panel)
    );
  }

  renderInventory(panel) {

    const equipped =
      this.player.getEquipment?.() || {};

    for (const entry of this.economy.getInventory()) {

      const active =
        equipped[entry.category]?.id === entry.id;

      const allowed =
        this.contracts.isBrandAllowed(
          entry.category,
          entry.item.brand
        );

      const card = this.ui.section(
        panel,

        `${entry.item.brand} ${entry.item.model}`,

        `${CATEGORY_LABELS[entry.category]} · ` +
        `보유 ${entry.quantity}세트 · ` +
        `게임 장비 상태 ${Math.round(entry.condition)}%`
      );

      this.ui.paragraph(
        card,
        `지급 출처: ${entry.source === 'team'
          ? '소속팀'
          : '계약 및 기존 지원'}`
      );

      this.ui.button(
        card,

        active
          ? '현재 장착 중'
          : allowed
            ? '장착하기'
            : '독점 계약으로 장착 제한',

        () => {

          this.equipEquipment(
            entry.category, entry.id
          );

          this.openInventory();
        },

        active || !allowed
      );
    }
  }

  openService() {

    if (this.facilityId !== 'service') return;

    this.ui.open(
      'SKI SERVICE ROOM',
      panel => {

        const equipped =
          this.player.getEquipment?.() || {};

        for (const category of EQUIPMENT_CATEGORIES) {

          const item = equipped[category];

          if (!item) continue;

          const entry = this.economy.inventory.get(
            equipmentKey(category, item.id)
          );

          if (!entry) continue;

          const contract =
            this.contracts.getActiveContract(category);

          const sponsored = Boolean(
            contract?.serviceSupport &&
            sameBrand(contract.brand, item.brand)
          );

          const card = this.ui.section(
            panel,
            `${item.brand} ${item.model}`,
            `상태 ${Math.round(entry.condition)}%`
          );

          this.ui.button(
            card,
            sponsored
              ? '브랜드 전담 서비스 · 무상 관리'
              : '팀 기본 서비스 · 무상 관리',
            () => {

              this.serviceEquipment(category);

              this.openService();
            },
            entry.condition >= 100
          );
        }
      }
    );
  }

  serviceEquipment(category) {

    if (this.facilityId !== 'service') return false;

    const item =
      this.player.getEquipment?.()[category];

    if (!item) return false;

    const entry = this.economy.inventory.get(
      equipmentKey(category, item.id)
    );

    if (!entry) return false;

    entry.condition = 100;

    this.recordActivity(
      'equipment-service',
      `${item.brand} ${item.model}`
    );

    this.notify('게임 장비 관리 완료');

    this.markDirty();

    return true;
  }

  applyEquipmentWear(amount = 1) {

    const wear = clamp(amount, 0, 20);

    const equipped =
      this.player.getEquipment?.() || {};

    for (const category of EQUIPMENT_CATEGORIES) {

      const item = equipped[category];

      if (!item) continue;

      const entry = this.economy.inventory.get(
        equipmentKey(category, item.id)
      );

      if (entry) {

        entry.condition = clamp(
          entry.condition - wear, 0, 100
        );
      }
    }

    this.markDirty();
  }


  /* =======================================================
     46. BRAND ROSTER & CONTRACT HISTORY
  ======================================================= */

  openBrandRoster(brand = 'Madshus') {

    this.ui.open(
      'GLOBAL BRAND ROSTER',
      panel => {

        const brands = [...new Set(
          Object.values(LIFE_BRANDS).flat()
        )];

        this.ui.heading(panel, brand);

        const roster =
          this.contracts.getBrandRoster(brand);

        for (const row of roster) {

          this.ui.section(
            panel,
            `${row.name}${row.player ? ' · PLAYER' : ''}`,
            `${row.country} · ${CATEGORY_LABELS[row.category]} · ${row.tier}`
          );
        }

        if (!roster.length) {

          this.ui.paragraph(
            panel,
            '현재 등록된 계약 선수가 없습니다.'
          );
        }

        for (const name of brands) {

          this.ui.button(
            panel,
            name,
            () => this.openBrandRoster(name)
          );
        }
      }
    );
  }

  renderContractHistory(panel) {

    const labels = {
      signed: '신규 계약',
      renewal: '재계약',
      renewed: '이전 계약 갱신',
      transfer: '브랜드 이적',
      transferred: '이전 계약 종료',
      terminated: '계약 해지',
      expired: '계약 만료',
      negotiation: '계약 협상',
      'equipment-support': '장비 지원',
      'offer-rejected': '제안 거절'
    };

    for (const row of [...this.contracts.history].reverse()) {

      this.ui.section(
        panel,
        `${row.brand} · ${labels[row.type] || row.type}`,
        `${formatClock(row.time)} · ` +
        `${row.categories.map(v => CATEGORY_LABELS[v]).join(', ')}`
      );
    }

    this.ui.heading(panel, 'AI 선수 이적 이력');

    for (const row of [...this.contracts.aiHistory]
      .reverse().slice(0, 50)) {

      this.ui.section(
        panel,
        row.name,
        `${row.from} → ${row.to} · 시즌 ${row.season + 1}`
      );
    }
  }


  /* =======================================================
     47. HOTEL & FOOD
  ======================================================= */

  openHotel() {

    this.ui.open(
      'ATHLETE HOTEL',
      panel => {

        this.ui.paragraph(
          panel,
          `현재 시간: ${formatClock(this.clock)}`
        );

        this.ui.paragraph(
          panel,
          '개인 숙소, 휴식 공간 및 일정 확인 기능을 이용할 수 있습니다.'
        );

        this.ui.button(
          panel, '오늘 일정',
          () => this.ui.open(
            'DAILY SCHEDULE',
            content => this.renderSchedule(content)
          )
        );
      }
    );
  }

  openRest() {

    if (this.facilityId !== 'hotel') return;

    this.ui.open(
      'PRIVATE ROOM',
      panel => {

        for (const hours of [1, 3, 8]) {

          this.ui.button(
            panel,
            `${hours}시간 휴식`,
            () => this.beginActivity({
              id: 'rest',
              label: '숙소 휴식',
              duration: 2,
              advanceHours: hours
            })
          );
        }
      }
    );
  }

  openRestaurant() {

    if (this.facilityId !== 'restaurant') return;

    this.ui.open(
      'ATHLETE RESTAURANT',
      panel => {

        this.ui.paragraph(
          panel,
          `잔액: ${formatMoney(this.economy.balance)}`
        );

        for (const meal of LIFE_MEALS) {

          const card = this.ui.section(
            panel, meal.name, meal.description
          );

          this.ui.button(
            card,
            `${formatMoney(meal.price)} · 주문`,
            () => this.buyMeal(meal.id),
            !this.economy.canAfford(meal.price)
          );
        }
      }
    );
  }

  buyMeal(id) {

    if (
      this.facilityId !== 'restaurant' ||
      this.activity ||
      this.leisure.active ||
      this.npc?.isInteractionActive()
    ) return false;

    const meal = LIFE_MEALS.find(row => row.id === id);

    if (!meal) return false;

    if (!this.economy.spend(
      meal.price, meal.name, { category: 'meal', itemId: id }
    )) return false;

    pushBounded(
      this.mealHistory,
      {
        id,
        name: meal.name,
        time: this.clock
      },
      100
    );

    return this.beginActivity({
      id: 'meal',
      label: meal.name,
      duration: 2,
      advanceHours: 0.35
    });
  }

  beginActivity(options = {}) {

    if (
      !this.interior ||
      this.activity ||
      this.leisure.active ||
      this.npc?.isInteractionActive()
    ) return false;

    this.ui.close();

    this.activity = {

      id: text(options.id, 60),
      label: text(options.label, 100),

      elapsed: 0,

      duration: clamp(
        options.duration ?? 2, 0.5, 30
      ),

      advanceHours: clamp(
        options.advanceHours ?? 0, 0, 24
      )
    };

    this.player.speed = 0;
    this.player.gait = 'idle';

    this.inputController?.reset?.();

    this.emit('activity-start', {
      ...this.activity
    });

    return true;
  }

  updateActivity(dt) {

    if (!this.activity) return;

    this.activity.elapsed += dt;

    if (
      this.activity.elapsed < this.activity.duration
    ) return;

    const activity = this.activity;

    this.activity = null;

    this.advanceTime(activity.advanceHours);

    this.recordActivity(
      activity.id, activity.label
    );

    this.notify(`${activity.label} 완료`);

    this.emit('activity-completed', activity);
  }


  /* =======================================================
     48. SPORTS SCIENCE & RECORDS
  ======================================================= */

  getRecords() {

    try {

      const records = this.recordsProvider();

      return Array.isArray(records) ? records : [];

    } catch {
      return [];
    }
  }

  renderRecords(panel) {

    const records = this.getRecords();

    if (!records.length) {

      this.ui.paragraph(
        panel,
        '아직 연결된 경기 기록이 없습니다.'
      );
    }

    for (const row of records.slice(-50).reverse()) {

      if (!row) continue;

      const rank = Number.isFinite(row.rank)
        ? `${row.rank}위`
        : '순위 없음';

      const time = Number.isFinite(row.finishTime)
        ? `${row.finishTime.toFixed(2)}초`
        : '기록 없음';

      this.ui.section(
        panel,
        text(row.name || row.eventName || '경기', 100),
        `${rank} · ${time}`
      );
    }
  }

  openScience() {

    this.ui.open(
      'SPORTS SCIENCE CENTER',
      panel => {

        const records = this.getRecords();

        this.ui.paragraph(
          panel,
          '게임 경기 데이터 분석이며 실제 의학적 검사가 아닙니다.'
        );

        this.ui.section(
          panel,
          '등록된 경기 기록',
          `${records.length}개`
        );

        const groups = new Map();

        for (const row of records) {

          if (
            !row?.courseId ||
            !Number.isFinite(row.finishTime) ||
            row.finishTime <= 0 ||
            !Number.isFinite(row.distance)
          ) continue;

          const key =
            `${row.courseId}:${row.distance}`;

          if (!groups.has(key)) groups.set(key, []);

          groups.get(key).push(row);
        }

        for (const [key, rows] of groups) {

          if (rows.length < 2) continue;

          const best = Math.min(
            ...rows.map(row => row.finishTime)
          );

          const recent = rows.at(-1).finishTime;

          this.ui.section(
            panel,
            key,
            `최고 ${best.toFixed(2)}초 · ` +
            `최근 ${recent.toFixed(2)}초`
          );
        }

        this.ui.button(
          panel,
          '전체 경기 기록',
          () => this.ui.open(
            'CAREER RECORDS',
            content => this.renderRecords(content)
          )
        );
      }
    );
  }


  /* =======================================================
     49. SCHEDULE / WALLET / MUSEUM
  ======================================================= */

  renderSchedule(panel) {

    this.ui.heading(panel, formatClock(this.clock));

    for (const [hour, label, id] of LIFE_DEFAULT_SCHEDULE) {

      const card = this.ui.section(
        panel,
        `${String(hour).padStart(2, '0')}:00 · ${label}`,
        LIFE_FACILITIES[id]?.label || id
      );

      this.ui.button(
        card, '목적지 표시',
        () => {

          this.phone.waypoint = id;

          this.markDirty();

          this.phone.open('map');
        }
      );
    }

    for (const row of (
      this.npc?.getAppointments?.() || []
    )) {

      if (['scheduled', 'due'].includes(row.status)) {

        this.ui.section(
          panel,
          row.title,
          formatClock(row.dueAt)
        );
      }
    }
  }

  renderWallet(panel) {

    this.ui.heading(
      panel,
      formatMoney(this.economy.balance)
    );

    this.ui.paragraph(
      panel,
      `총수입: ${formatMoney(this.economy.totalIncome)}`
    );

    this.ui.paragraph(
      panel,
      `총지출: ${formatMoney(this.economy.totalExpenses)}`
    );

    this.ui.paragraph(
      panel,
      'BWP는 실제 현금으로 구매하거나 환전할 수 없는 게임 화폐입니다.'
    );

    for (const row of this.economy.transactions
      .slice(-40).reverse()) {

      this.ui.section(
        panel,
        row.description,
        `${row.type === 'income' ? '+' : '-'} ` +
        `${formatMoney(row.amount)} · ${formatClock(row.time)}`
      );
    }
  }

  openMuseum() {

    this.ui.open(
      'WINTER SPORTS MUSEUM',
      panel => {

        this.ui.section(
          panel,
          'WORLD CUP',
          '게임 속 월드컵 기록 전시'
        );

        this.ui.section(
          panel,
          'CHAMPIONSHIP',
          '선수권 대회 기록'
        );

        this.ui.section(
          panel,
          'MY LEGACY',
          '커리어 및 브랜드 계약 기록'
        );

        this.renderContractHistory(panel);
      }
    );
  }


  /* =======================================================
     50. CAREER INTEGRATION
  ======================================================= */

  addNews(type, title, message) {

    pushBounded(
      this.news,
      {
        type: text(type, 60),
        title: text(title, 140),
        text: text(message, 500),
        time: this.clock
      },
      200
    );

    this.markDirty();

    this.emit('news', {
      type, title, message
    });
  }

  notifyCareerEvent(type, data = {}) {

    if (
      ['raceWin', 'medal', 'raceCompleted'].includes(type) &&
      (data.id || data.raceId) &&
      Number.isInteger(data.rank)
    ) {

      this.contracts.onRaceResult(data);
    }

    if (type === 'seasonStart') {

      this.contracts.update();

      this.contracts.generateMarketOffers(true);
    }

    this.addNews(
      type,
      data.title || type,
      data.text || '새로운 커리어 소식입니다.'
    );

    this.npc?.notifyCareerEvent?.(type, data);

    this.markDirty();

    return true;
  }

  grantReward(amount, title = '커리어 보상') {

    return this.economy.earn(amount, title);
  }

  recordActivity(type, label, details = {}) {

    const row = pushBounded(
      this.activityHistory,
      {
        type,
        label: text(label, 120),
        details: copy(details),
        facilityId: this.facilityId,
        time: this.clock
      },
      LIFE_CONFIG.maxActivityHistory
    );

    this.markDirty();

    this.emit('activity', row);

    return row;
  }


  /* =======================================================
     51. SMARTPHONE PUBLIC API
  ======================================================= */

  togglePhone() {

    if (
      this.ui.opened &&
      this.ui.kind === 'phone'
    ) {

      this.ui.close();

      return true;
    }

    return this.phone.open('home');
  }

  openPhone(page = 'home') {
    return this.phone.open(page);
  }

  getWaypoint() {

    const id = this.phone.waypoint;

    if (!id) return null;

    const position = this.getFacilityPosition(id);

    if (!position) return null;

    const origin = this.interior
      ? this.outdoorState.position
      : this.player.position;

    return {
      id,
      position,
      distance: distanceXZ(origin, position)
    };
  }


  /* =======================================================
     52. MAIN GAME LOOP
  ======================================================= */

  isMovementLocked() {

    return Boolean(
      this.ui.opened ||
      this.activity ||
      this.leisure.active ||
      this.npc?.isInteractionActive()
    );
  }

  update(dt, frame = {}) {

    if (this.disposed || frame.paused) return;

    dt = clamp(dt, 0, LIFE_CONFIG.maxDelta);

    this.elapsed += dt;

    if (this.interior) {

      this.clock += dt *
        LIFE_CONFIG.indoorHoursPerSecond;

    } else {

      this.clock = this.readOutdoorClock();
    }

    const control =
      frame.input ||
      this.inputController?.sample?.() ||
      {};

    const pressed = Boolean(control.interact);

    if (pressed && !this.lastInteraction) {
      this.interact();
    }

    this.lastInteraction = pressed;

    if (
      this.equipmentTrial &&
      this.elapsed >= this.equipmentTrial.expiresAt
    ) {

      this.endEquipmentTrial();
    }

    if (
      this.signingVisual &&
      this.elapsed >= this.signingVisual.expiresAt
    ) {

      this.clearSigningVisual();
    }

    const locked = this.isMovementLocked();

    if (
      frame.drivePlayer !== false &&
      !this.player.isSkiing?.()
    ) {

      if (!locked) {

        this.player.updateFreeLife(
          dt,
          control,
          this.cameraController?.getMovementYaw?.() || 0
        );

      } else {

        this.player.speed = 0;
        this.player.gait = 'idle';

        this.player.updateAnimation(dt);
      }
    }

    if (
      frame.driveCamera !== false &&
      !this.npc?.isInteractionActive()
    ) {

      this.cameraController?.update(dt, {
        input: locked ? {} : control
      });
    }

    if (this.interior) {

      this.interior.update(dt);

      this.updateInteriorNPCs(dt);

    } else if (frame.driveNPC !== false) {

      this.npc?.update(dt, {
        hour: this.world.hour,
        day: this.world.day,
        playerPosition: this.player.position,
        camera: this.cameraController?.camera
      });
    }

    this.updateActivity(dt);

    this.leisure.update(dt);

    this.updatePrompt();

    this.contractUpdateTimer += dt;

    if (this.contractUpdateTimer >= 1) {

      this.contractUpdateTimer = 0;

      this.contracts.update();
    }

    this.periodicSaveTimer -= dt;

    if (this.periodicSaveTimer <= 0) {

      this.periodicSaveTimer =
        LIFE_CONFIG.autosaveInterval;

      if (!this.dirty) this.markDirty();
    }

    if (this.dirty) {

      this.saveTimer -= dt;

      if (
        this.saveTimer <= 0 &&
        !this.saveInFlight
      ) {

        void this.flushAutosave();
      }
    }
  }


  /* =======================================================
     53. ACTION ROUTER
  ======================================================= */

  handleAction(action, context = {}) {

    switch (action) {

      case 'phone':
        return this.togglePhone();

      case 'map':
        return this.openPhone('map');

      case 'inventory':
        this.openInventory();
        return true;

      case 'interact':
        return this.interact();

      case 'enter-facility':
        return this.enterFacility(
          context.dataset?.facilityId
        );

      case 'exit-facility':
        return this.exitFacility();

      case 'contracts':
        this.openContracts();
        return true;

      case 'transfer-market':
        this.openMarket();
        return true;

      case 'brand-roster':
        this.openBrandRoster();
        return true;

      case 'life-wallet':
        return this.openPhone('wallet');

      case 'life-schedule':
        return this.openPhone('schedule');

      case 'life-save':
        this.markDirty();
        void this.flushAutosave();
        return true;

      default:
        return false;
    }
  }


  /* =======================================================
     54. AUTOSAVE ENGINE
  ======================================================= */

  markDirty() {

    if (!this.dirty) {
      this.saveTimer = LIFE_CONFIG.autosaveDelay;
    }

    this.dirty = true;

    this.dirtyRevision++;
  }

  setSaveSlot(slotId, manager = this.saveManager) {

    this.slotId = slotId;
    this.saveManager = manager;

    this.markDirty();
  }

  setSaveAdapter(adapter) {

    this.saveAdapter =
      typeof adapter === 'function'
        ? adapter
        : null;
  }

  async flushAutosave() {

    if (!this.dirty) return true;

    if (this.saveInFlight) return this.saveInFlight;

    const configured =
      this.saveAdapter ||
      (
        this.slotId &&
        typeof this.saveManager?.updateSlot === 'function'
      );

    if (!configured) {

      this.saveTimer = LIFE_CONFIG.autosaveRetry;

      return false;
    }

    const revision = this.dirtyRevision;

    const snapshot = this.getSaveSnapshot();

    const task = Promise.resolve().then(async () => {

      try {

        if (this.saveAdapter) {

          const result = await this.saveAdapter(snapshot);

          if (result === false) {
            throw new Error('저장 어댑터 실패');
          }

        } else {

          await this.saveManager.updateSlot(
            this.slotId,
            data => ({
              ...data,

              extensions: {
                ...(data.extensions || {}),

                life: snapshot.life,
                npc: snapshot.npc
              }
            })
          );
        }

        if (revision === this.dirtyRevision) {
          this.dirty = false;
        }

        this.emit('autosave-completed', { revision });

        return true;

      } catch (error) {

        this.dirty = true;

        this.saveTimer = LIFE_CONFIG.autosaveRetry;

        this.emit('autosave-failed', {
          message: String(error.message || error)
        });

        return false;
      }
    });

    this.saveInFlight = task;

    try {
      return await task;
    } finally {
      this.saveInFlight = null;
    }
  }


  /* =======================================================
     55. SAVE SNAPSHOT
  ======================================================= */

  getSaveSnapshot() {

    const npcState =
      this.npc?.getState?.() || null;

    if (npcState?.npcs && this.interior) {

      for (const saved of npcState.npcs) {

        const original =
          this.indoorNPCs.get(saved.id);

        if (!original) continue;

        saved.position = plain(original.position);
        saved.heading = original.heading;

        saved.locationId = original.locationId;
        saved.activity = original.activity;
      }
    }

    return {
      life: this.getState(),
      npc: npcState
    };
  }

  getState() {

    const position = this.interior
      ? this.outdoorState.position
      : this.player.position;

    const equipment = copy(
      this.player.getEquipment?.() || {}
    );

    if (this.equipmentTrial) {

      equipment[this.equipmentTrial.category] =
        copy(this.equipmentTrial.original);
    }

    return {

      format: 'BWP_OPEN_WORLD_LIFE',

      version: 2,

      clock: this.clock,

      position: plain(position),

      heading: this.interior
        ? this.outdoorState.heading
        : this.player.heading || 0,

      facilityId: this.facilityId,

      equipment,

      teamEquipment: { ...this.teamEquipment },

      economy: this.economy.getState(),

      contracts: this.contracts.getState(),

      activityHistory: copy(this.activityHistory),

      mealHistory: copy(this.mealHistory),

      news: copy(this.news),

      leisure: this.leisure.getState(),

      phone: {
        waypoint: this.phone.waypoint
      }
    };
  }


  /* =======================================================
     56. RESTORE & VERSION MIGRATION
  ======================================================= */

  restoreState(state = {}, npcState = null) {

    if (
      state.format !== 'BWP_OPEN_WORLD_LIFE' ||
      ![1, 2].includes(state.version)
    ) return false;

    this.endEquipmentTrial();

    if (this.interior) this.exitFacility();

    this.economy.restoreState(state.economy || {});

    if (Number.isFinite(state.clock)) {

      this.clock = Math.max(0, state.clock);

      this.syncOutdoorClock();
    }

    this.activityHistory =
      Array.isArray(state.activityHistory)
        ? state.activityHistory.slice(
            -LIFE_CONFIG.maxActivityHistory
          )
        : [];

    this.mealHistory = Array.isArray(state.mealHistory)
      ? state.mealHistory.slice(-100)
      : [];

    this.news = Array.isArray(state.news)
      ? state.news.slice(-200)
      : [];

    this.leisure.restoreState(state.leisure || {});

    this.phone.waypoint = Object.hasOwn(
      LIFE_FACILITIES,
      facilityID(state.phone?.waypoint)
    )
      ? facilityID(state.phone.waypoint)
      : null;

    if (state.equipment) {

      for (const category of EQUIPMENT_CATEGORIES) {

        const item = state.equipment[category];

        if (item) {

          this.applyActorEquipment(
            this.player, category, item
          );
        }
      }
    }

    this.registerStartingEquipment();

    if (state.teamEquipment) {

      for (const category of EQUIPMENT_CATEGORIES) {

        const id = state.teamEquipment[category];

        if (this.catalog.find(category, id)) {
          this.teamEquipment[category] = id;
        }
      }
    }

    if (npcState) {

      this.npc?.restoreState?.(npcState);
    }

    if (state.version === 2) {

      this.contracts.restoreState(
        state.contracts || {}
      );
    }

    this.contracts.initializeAIContracts();

    this.contracts.applyAIEquipment();

    this.contracts.update();

    this.reconcileEquipment();

    if (validPosition(state.position)) {

      this.player.setWorld(this.world);

      this.player.setMode('free-life');

      this.player.teleport(state.position);
    }

    if (Number.isFinite(state.heading)) {

      this.player.heading = state.heading;

      this.player.model.rotation.y = state.heading;
    }

    this.cameraController?.snapToTarget?.();

    this.markDirty();

    this.emit('restore', {
      previousFacility: facilityID(state.facilityId)
    });

    return true;
  }


  /* =======================================================
     57. SETTINGS & DIAGNOSTICS
  ======================================================= */

  applySettings(settings = {}) {

    this.settings = {
      ...this.settings,
      ...settings
    };

    this.player.applySettings?.(this.settings);

    this.interior?.root.traverse(object => {

      if (!object.isMesh) return;

      object.castShadow =
        this.settings.shadows !== false;

      object.receiveShadow =
        this.settings.shadows !== false;
    });
  }

  getDiagnostics() {

    return {

      version: LIFE_CONFIG.version,

      location: this.facilityId || 'outdoor',

      initialized: this.initialized,
      disposed: this.disposed,

      clock: formatClock(this.clock),

      indoorNPCs: this.indoorNPCs.size,

      balance: this.economy.balance,

      inventory: this.economy.inventory.size,

      sponsorRating: this.contracts.getCareerRating(),

      activeContracts:
        this.contracts.getActiveContracts().length,

      contractOffers:
        this.contracts.getOffers().length,

      contractHistory:
        this.contracts.history.length,

      aiContracts:
        this.contracts.aiContracts.length,

      aiTransfers:
        this.contracts.aiHistory.filter(
          row => row.type === 'transfer'
        ).length,

      unreadContractNotifications:
        this.contracts.getUnreadCount(),

      equipmentTrial:
        this.equipmentTrial?.item.id || null,

      activity: this.activity?.id || null,

      phoneOpen:
        this.ui.opened && this.ui.kind === 'phone',

      autosavePending: this.dirty,

      autosaveConfigured: Boolean(
        this.saveAdapter ||
        (this.saveManager && this.slotId)
      )
    };
  }

  notify(message, type = 'info') {

    if (this.api?.toast) {

      this.api.toast(message, type);

    } else {

      console.info('[BWP LIFE]', message);
    }
  }

  emit(type, detail = {}) {

    document.dispatchEvent(
      new CustomEvent(
        `bwp:life:${type}`,
        { detail }
      )
    );
  }


  /* =======================================================
     58. RESOURCE CLEANUP
  ======================================================= */

  dispose() {

    if (this.disposed) return;

    this.endEquipmentTrial();

    this.ui.close();
    this.leisure.stop();

    this.npc?.endConversation?.();

    if (this.interior) {

      this.restoreOutdoor();
    }

    this.clearSigningVisual();

    this.phoneVisual.hide();

    this.ui.dispose();

    this.aborter.abort();

    this.disposed = true;

    this.initialized = false;

    this.activity = null;

    this.indoorNPCs.clear();
    this.hiddenNPCs.clear();
  }
}


/* =========================================================
   59. PUBLIC FACTORY
========================================================= */

export function createLife(options = {}) {

  const life = new BWPLife(options);

  try {

    return life.initialize();

  } catch (error) {

    life.dispose();

    throw error;
  }
}


/* =========================================================
   60. PUBLIC CATALOG API
========================================================= */

export function getLifeFacilities() {

  return Object.entries(LIFE_FACILITIES)
    .map(([id, definition]) => ({
      id,
      ...definition,
      roles: [...definition.roles]
    }));
}

export function getLifeMeals() {

  return LIFE_MEALS.map(item => ({ ...item }));
}

export function getLifeLeisureGames() {

  return Object.entries(LIFE_LEISURE_GAMES)
    .map(([id, definition]) => ({
      id,
      ...definition
    }));
}

export function getLifeBrands() {

  return copy(LIFE_BRANDS);
}

export function getContractTiers() {

  return Object.entries(CONTRACT_TIERS)
    .map(([id, tier]) => ({
      id,
      ...tier
    }));
}


/* =========================================================
   BIATHLON WORLD PRO

   YOUR RACE.
   YOUR TEAM.
   YOUR BRAND.
   YOUR WORLD.
   YOUR LEGACY.

   END OF FILE 15 / 37
========================================================= */
