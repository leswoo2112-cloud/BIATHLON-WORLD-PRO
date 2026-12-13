
/* =========================================================
   BIATHLON WORLD PRO
   FILE 23 / 37 - career/rules.js

   COMPETITION RULES SYSTEM PRO
   VERSION: 0.7.0

   AGE GROUP RULES
   MEN / WOMEN / MIXED
   COMPETITION DISTANCES
   START ORDER
   PURSUIT START GAPS
   NATIONAL QUOTAS
   RELAY TEAM VALIDATION
   NATIONAL TEAM ELIGIBILITY
   ABSTRACT RHYTHM CHALLENGE RULES
   GAME PENALTIES
   DNF / DNS / DSQ
   JOINT CLASSIFICATION
   STEWARD DECISIONS
   APPEAL RECORDS
   CUSTOM COMPETITION RULES
   SAVE / RESTORE

   All rules are fictional BWP game rules.
   They are not official federation regulations.
========================================================= */

import {
  CAREER_COUNTRIES,
  CAREER_AGE_GROUPS,
  CAREER_TIERS,
  getCareerAgeGroup
} from './career.js';

import {
  getSeasonPoints
} from './season.js';


/* =========================================================
   01. MAIN CONFIGURATION
========================================================= */

export const RULES_CONFIG = Object.freeze({
  version: '0.7.0',

  maximumCompetitors: 48,
  minimumCompetitors: 2,

  maximumLaps: 12,
  maximumRaceTime: 7200,

  maximumPursuitGap: 120,

  defaultCheckpointInterval: 100,

  timingPrecision: 3,

  defaultJointRanks: true,

  defaultRhythmPenalty: 3,

  maximumRhythmPenalty: 60,

  maximumCustomRules: 100,

  maximumDecisionHistory: 1000,

  maximumAppealHistory: 500,

  maximumAuditHistory: 2000,

  storageKey: 'bwp.rules.v1'
});


/* =========================================================
   02. GAME RACE FORMATS
========================================================= */

export const RULE_FORMATS = Object.freeze({

  sprint: {
    id: 'sprint',
    name: '스프린트',
    startType: 'individual',
    defaultLaps: 2,
    legs: 1,
    startInterval: 15,
    teamEvent: false,
    mixed: false
  },

  individual: {
    id: 'individual',
    name: '개인 경기',
    startType: 'individual',
    defaultLaps: 3,
    legs: 1,
    startInterval: 20,
    teamEvent: false,
    mixed: false
  },

  pursuit: {
    id: 'pursuit',
    name: '추적 경기',
    startType: 'pursuit',
    defaultLaps: 3,
    legs: 1,
    startInterval: 0,
    teamEvent: false,
    mixed: false
  },

  massStart: {
    id: 'massStart',
    name: '동시출발',
    startType: 'mass',
    defaultLaps: 3,
    legs: 1,
    startInterval: 0,
    teamEvent: false,
    mixed: false
  },

  relay: {
    id: 'relay',
    name: '계주',
    startType: 'mass',
    defaultLaps: 2,
    legs: 4,
    startInterval: 0,
    teamEvent: true,
    mixed: false
  },

  mixedRelay: {
    id: 'mixedRelay',
    name: '혼성계주',
    startType: 'mass',
    defaultLaps: 2,
    legs: 4,
    startInterval: 0,
    teamEvent: true,
    mixed: true
  },

  singleMixedRelay: {
    id: 'singleMixedRelay',
    name: '싱글 혼성계주',
    startType: 'mass',
    defaultLaps: 2,
    legs: 2,
    startInterval: 0,
    teamEvent: true,
    mixed: true
  },

  training: {
    id: 'training',
    name: '자유 연습',
    startType: 'individual',
    defaultLaps: 2,
    legs: 1,
    startInterval: 10,
    teamEvent: false,
    mixed: false
  }

});


/* =========================================================
   03. GAME DISTANCE DATABASE

   Unit: meters.

   Relay distances are PER TEAM MEMBER.
   Distances are nominal game targets, not official
   competition distances.

   Actual distance depends on loaded course geometry.
========================================================= */

export const RULE_DISTANCES = Object.freeze({

  youth: {

    male: {
      sprint: 2400,
      individual: 3600,
      pursuit: 3000,
      massStart: 3000,
      relay: 1600,
      mixedRelay: 1600,
      singleMixedRelay: 1600,
      training: 1600
    },

    female: {
      sprint: 2000,
      individual: 3000,
      pursuit: 2400,
      massStart: 2400,
      relay: 1600,
      mixedRelay: 1600,
      singleMixedRelay: 1600,
      training: 1600
    }

  },

  junior: {

    male: {
      sprint: 4000,
      individual: 6000,
      pursuit: 4800,
      massStart: 4800,
      relay: 2400,
      mixedRelay: 2400,
      singleMixedRelay: 2400,
      training: 2400
    },

    female: {
      sprint: 3200,
      individual: 4800,
      pursuit: 4000,
      massStart: 4000,
      relay: 2400,
      mixedRelay: 2400,
      singleMixedRelay: 2400,
      training: 2400
    }

  },

  senior: {

    male: {
      sprint: 6400,
      individual: 9600,
      pursuit: 7200,
      massStart: 8000,
      relay: 3200,
      mixedRelay: 3200,
      singleMixedRelay: 3200,
      training: 3200
    },

    female: {
      sprint: 4800,
      individual: 7200,
      pursuit: 5600,
      massStart: 6400,
      relay: 3200,
      mixedRelay: 3200,
      singleMixedRelay: 3200,
      training: 2400
    }

  }

});


/* =========================================================
   04. COMPETITION PROFILES
========================================================= */

export const RULE_COMPETITION_PROFILES = Object.freeze({

  regional: {
    name: '지역대회',
    maximumCompetitors: 16,
    minimumTier: 'club',
    nationalQuota: 16,
    hostQuota: 16,
    domestic: true
  },

  domestic: {
    name: '국내대회',
    maximumCompetitors: 24,
    minimumTier: 'club',
    nationalQuota: 24,
    hostQuota: 24,
    domestic: true
  },

  selection: {
    name: '대표팀 선발전',
    maximumCompetitors: 24,
    minimumTier: 'club',
    nationalQuota: 24,
    hostQuota: 24,
    domestic: true
  },

  continental: {
    name: '대륙 선수권',
    maximumCompetitors: 32,
    minimumTier: 'youthNational',
    nationalQuota: 4,
    hostQuota: 6,
    domestic: false
  },

  juniorCup: {
    name: '국제 주니어컵',
    maximumCompetitors: 32,
    minimumTier: 'juniorNational',
    nationalQuota: 4,
    hostQuota: 5,
    domestic: false
  },

  internationalCup: {
    name: '국제컵',
    maximumCompetitors: 40,
    minimumTier: 'development',
    nationalQuota: 5,
    hostQuota: 6,
    domestic: false
  },

  worldCup: {
    name: '월드컵',
    maximumCompetitors: 40,
    minimumTier: 'national',
    nationalQuota: 5,
    hostQuota: 6,
    domestic: false
  },

  worldChampionship: {
    name: '세계선수권',
    maximumCompetitors: 48,
    minimumTier: 'national',
    nationalQuota: 5,
    hostQuota: 6,
    domestic: false
  },

  winterGames: {
    name: '세계 동계 스포츠 대회',
    maximumCompetitors: 48,
    minimumTier: 'national',
    nationalQuota: 4,
    hostQuota: 5,
    domestic: false
  },

  custom: {
    name: '사용자 정의 대회',
    maximumCompetitors: 48,
    minimumTier: 'club',
    nationalQuota: 48,
    hostQuota: 48,
    domestic: false
  },

  training: {
    name: '자유 연습',
    maximumCompetitors: 16,
    minimumTier: 'club',
    nationalQuota: 16,
    hostQuota: 16,
    domestic: false
  }

});


/* =========================================================
   05. COUNTRY QUOTA PROFILES

   Fictional competition-entry allowances.
========================================================= */

export const RULE_COUNTRY_QUOTAS = Object.freeze({

  KOR: 3,
  NOR: 6,
  FRA: 6,
  SWE: 6,
  GER: 6,
  ITA: 5,
  FIN: 5,
  AUT: 5,
  SUI: 5,
  CZE: 5,
  JPN: 3,
  USA: 4,
  CAN: 4,
  POL: 4,
  EST: 3,
  LAT: 3,
  LTU: 3,
  UKR: 4,
  SLO: 4,
  SVK: 3,
  BEL: 3,
  ROU: 3,
  KAZ: 3,
  AUS: 2

});


/* =========================================================
   06. COMPETITOR STATUSES
========================================================= */

export const RULE_STATUSES = Object.freeze({

  WAITING: 'waiting',

  RACING: 'racing',

  FINISHED: 'finished',

  DNF: 'dnf',

  DNS: 'dns',

  DSQ: 'dsq'

});


export const RULE_STATUS_LABELS = Object.freeze({

  waiting: '출발 대기',

  racing: '경기 진행 중',

  finished: '완주',

  dnf: '경기 중 기권',

  dns: '미출발',

  dsq: '실격'

});


/* =========================================================
   07. VIRTUAL STEWARD DECISIONS
========================================================= */

export const RULE_DECISIONS = Object.freeze({

  warning: {
    label: '경고',
    status: null
  },

  withdrawal: {
    label: '경기 중 기권',
    status: 'dnf'
  },

  notStarted: {
    label: '미출발',
    status: 'dns'
  },

  ineligible: {
    label: '출전 자격 미충족',
    status: 'dsq'
  },

  invalidCourse: {
    label: '게임 코스 규칙 위반',
    status: 'dsq'
  },

  invalidRoster: {
    label: '팀 구성 규칙 위반',
    status: 'dsq'
  },

  invalidResult: {
    label: '게임 기록 무효',
    status: 'dsq'
  }

});


/* =========================================================
   08. UTILITIES
========================================================= */

const own = (object, key) =>
  Object.hasOwn(object, key);

const copy = value =>

  value === undefined

    ? undefined

    : JSON.parse(JSON.stringify(value));

const finite = (value, fallback = 0) => {

  if (value === undefined || value === null) {
    return fallback;
  }

  const number = Number(value);

  return Number.isFinite(number)

    ? number

    : fallback;
};

const clamp = (value, min, max) =>

  Math.max(min, Math.min(max, finite(value, min)));

const integer = (value, min, max) =>

  Math.round(clamp(value, min, max));

const text = (value, max = 150) =>

  String(value ?? '').trim().slice(0, max);

const secondsToMs = value =>

  Number.isFinite(value)

    ? Math.round(value * 1000)

    : null;

const msToSeconds = value =>

  Number.isFinite(value)

    ? value / 1000

    : null;

const round = (value, precision = 3) => {

  const scale = 10 ** precision;

  return Math.round(value * scale) / scale;
};

function boundedPush(array, value, maximum) {

  array.push(value);

  if (array.length > maximum) {

    array.splice(0, array.length - maximum);
  }
}

function makeId(prefix) {

  const id =

    globalThis.crypto?.randomUUID?.() ||

    `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  return `${prefix}-${id}`;
}

function safeCall(callback, ...args) {

  if (typeof callback !== 'function') {

    return undefined;
  }

  try {

    return callback(...args);

  } catch (error) {

    console.warn('[BWP RULES]', error);

    return undefined;
  }
}

function hash(value) {

  let result = 2166136261;

  for (const char of String(value)) {

    result ^= char.charCodeAt(0);

    result = Math.imul(result, 16777619);
  }

  return result >>> 0;
}

function createRandom(seed) {

  let state = hash(seed) || 1;

  return () => {

    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;

    return (state >>> 0) / 4294967296;
  };
}

function shuffle(array, seed) {

  const random = createRandom(seed);

  const values = [...array];

  for (let index = values.length - 1; index > 0; index--) {

    const selected = Math.floor(random() * (index + 1));

    [values[index], values[selected]] =

      [values[selected], values[index]];
  }

  return values;
}

export function normalizeRuleFormat(value) {

  const aliases = {

    'mass-start': 'massStart',

    'mixed-relay': 'mixedRelay',

    'single-mixed-relay': 'singleMixedRelay'
  };

  const key = String(value || 'sprint');

  const result = aliases[key] || key;

  return own(RULE_FORMATS, result)

    ? result

    : 'sprint';
}

function normalizeAgeGroup(value) {

  return own(CAREER_AGE_GROUPS, value)

    ? value

    : 'senior';
}

function normalizeGender(value) {

  const key = String(value || '').toLowerCase();

  if (['female', 'women', 'f'].includes(key)) {

    return 'female';
  }

  if (key === 'mixed') return 'mixed';

  if (['male', 'men', 'm'].includes(key)) {

    return 'male';
  }

  return 'open';
}

function normalizeCountry(value) {

  const country = String(value || '').toUpperCase();

  return own(CAREER_COUNTRIES, country)

    ? country

    : null;
}

function normalizeLevel(value) {

  return own(RULE_COMPETITION_PROFILES, value)

    ? value

    : 'custom';
}

function getTierOrder(value) {

  return CAREER_TIERS[value]?.order ?? 0;
}

function validRank(value) {

  return Number.isInteger(value) && value > 0;
}


/* =========================================================
   09. DISTANCE ENGINE
========================================================= */

export class RuleDistanceEngine {

  getDistance(options = {}) {

    const group = normalizeAgeGroup(options.ageGroup);

    const format = normalizeRuleFormat(options.format);

    const definition = RULE_FORMATS[format];

    const gender = normalizeGender(options.gender);

    const distances = RULE_DISTANCES[group];

    let distance;

    if (definition.mixed || gender === 'mixed') {

      distance = Math.round(

        (

          distances.male[format] +

          distances.female[format]

        ) / 2
      );

    } else {

      distance = distances[

        gender === 'female' ? 'female' : 'male'

      ][format];
    }

    if (Number.isFinite(options.customDistance)) {

      distance = integer(

        options.customDistance,

        400,

        20000
      );
    }

    return {

      ageGroup: group,

      gender,

      format,

      distancePerLeg: distance,

      legs: definition.legs,

      totalDistance: distance * definition.legs,

      unit: 'm',

      nominal: true,

      gameRules: true
    };
  }

  calculateCoursePlan(options = {}) {

    const distance = this.getDistance(options);

    const definition = RULE_FORMATS[distance.format];

    const courseLength = finite(options.courseLength, null);

    let laps = definition.defaultLaps;

    if (courseLength !== null && courseLength > 0) {

      laps = integer(

        distance.distancePerLeg / courseLength,

        1,

        RULES_CONFIG.maximumLaps
      );
    }

    if (Number.isFinite(options.customLaps)) {

      laps = integer(

        options.customLaps,

        1,

        RULES_CONFIG.maximumLaps
      );
    }

    const actualLegDistance =

      courseLength > 0

        ? courseLength * laps

        : null;

    const actualDistance =

      actualLegDistance === null

        ? null

        : actualLegDistance * definition.legs;

    return {

      ...distance,

      laps,

      courseLength,

      actualLegDistance,

      actualDistance,

      difference:

        actualDistance === null

          ? null

          : actualDistance - distance.totalDistance,

      exactDistance:

        actualDistance !== null &&

        Math.abs(actualDistance - distance.totalDistance) < 0.01,

      estimated: true
    };
  }

  getDistanceTable(ageGroup = 'senior') {

    const group = normalizeAgeGroup(ageGroup);

    return Object.values(RULE_FORMATS).map(format => ({

      format: format.id,

      name: format.name,

      male: this.getDistance({

        ageGroup: group,

        gender: 'male',

        format: format.id
      }),

      female: this.getDistance({

        ageGroup: group,

        gender: 'female',

        format: format.id
      })
    }));
  }
}


/* =========================================================
   10. NATIONAL QUOTA ENGINE
========================================================= */

export class NationalQuotaEngine {

  getQuota(country, options = {}) {

    const nation = normalizeCountry(country);

    if (!nation) return 0;

    const level = normalizeLevel(options.level);

    const profile = RULE_COMPETITION_PROFILES[level];

    const format = RULE_FORMATS[

      normalizeRuleFormat(options.format)
    ];

    if (profile.domestic) {

      return nation === normalizeCountry(options.country)

        ? profile.maximumCompetitors

        : 0;
    }

    if (

      options.continent &&

      CAREER_COUNTRIES[nation].continent !== options.continent

    ) return 0;

    if (format.teamEvent && level !== 'custom') {

      return 1;
    }

    if (level === 'custom' || level === 'training') {

      return profile.nationalQuota;
    }

    let quota = Math.min(

      RULE_COUNTRY_QUOTAS[nation] || 2,

      profile.nationalQuota
    );

    if (nation === options.hostCountry) {

      quota = Math.min(

        quota + 1,

        profile.hostQuota
      );
    }

    if (Number.isFinite(options.quotaOverride)) {

      quota = integer(options.quotaOverride, 1, 48);
    }

    return quota;
  }

  getQuotaTable(options = {}) {

    return Object.values(CAREER_COUNTRIES).map(country => ({

      country: country.code,

      name: country.name,

      quota: this.getQuota(country.code, options),

      host: country.code === options.hostCountry
    }));
  }

  validateRoster(roster, options = {}) {

    const entries = Array.isArray(roster) ? roster : [];

    const counts = new Map();

    const usedIds = new Set();

    const violations = [];

    for (const entrant of entries) {

      const id = String(entrant?.id || '');

      const country = normalizeCountry(entrant?.country);

      if (!id || usedIds.has(id)) {

        violations.push({

          type: 'duplicate-or-invalid-id',

          entrantId: id
        });

        continue;
      }

      usedIds.add(id);

      if (!country) {

        violations.push({

          type: 'invalid-country',

          entrantId: id
        });

        continue;
      }

      const count = (counts.get(country) || 0) + 1;

      counts.set(country, count);

      const quota = this.getQuota(country, options);

      if (count > quota) {

        violations.push({

          type: 'national-quota-exceeded',

          entrantId: id,

          country,

          count,

          quota
        });
      }
    }

    return {

      valid: violations.length === 0,

      violations,

      counts: Object.fromEntries(counts)
    };
  }

  applyQuotas(roster, options = {}) {

    const accepted = [];

    const rejected = [];

    const counts = new Map();

    const usedIds = new Set();

    const maximum = integer(

      options.maximumCompetitors ??

      RULES_CONFIG.maximumCompetitors,

      2,

      RULES_CONFIG.maximumCompetitors
    );

    for (const entrant of roster || []) {

      const id = String(entrant?.id || '');

      const country = normalizeCountry(entrant?.country);

      let reason = null;

      if (!id || usedIds.has(id)) {

        reason = 'duplicate-or-invalid-id';

      } else if (!country) {

        reason = 'invalid-country';

      } else if (accepted.length >= maximum) {

        reason = 'maximum-competitors';

      } else if (

        (counts.get(country) || 0) >=

        this.getQuota(country, options)

      ) {

        reason = 'national-quota-exceeded';
      }

      if (reason) {

        rejected.push({

          entrant: copy(entrant),

          reason
        });

        continue;
      }

      usedIds.add(id);

      counts.set(country, (counts.get(country) || 0) + 1);

      accepted.push(copy(entrant));
    }

    return {

      accepted,

      rejected,

      counts: Object.fromEntries(counts)
    };
  }
}


/* =========================================================
   11. START ORDER ENGINE
========================================================= */

export class RuleStartOrderEngine {

  createStartOrder(entrants = [], options = {}) {

    const format = normalizeRuleFormat(options.format);

    const definition = RULE_FORMATS[format];

    const mode = options.mode || 'random';

    const seed = options.seed || 'bwp-start-order';

    const unique = new Map();

    for (const entrant of entrants) {

      if (entrant?.id) {

        unique.set(String(entrant.id), entrant);
      }
    }

    let ordered = [...unique.values()];

    if (mode === 'random') {

      ordered = shuffle(ordered, seed);

    } else if (mode === 'ranking') {

      ordered.sort((a, b) =>

        finite(a.rank, Infinity) -

        finite(b.rank, Infinity) ||

        String(a.id).localeCompare(String(b.id))
      );

    } else if (mode === 'reverse-ranking') {

      ordered.sort((a, b) =>

        finite(b.rank, 0) -

        finite(a.rank, 0) ||

        String(a.id).localeCompare(String(b.id))
      );

    } else if (mode === 'rating') {

      ordered.sort((a, b) =>

        finite(b.rating) -

        finite(a.rating)
      );

    } else if (mode === 'bib') {

      ordered.sort((a, b) =>

        finite(a.bib, 999) -

        finite(b.bib, 999)
      );
    }

    const interval = definition.startType === 'individual'

      ? clamp(

          options.startInterval ?? definition.startInterval,

          1,

          60
        )

      : 0;

    return ordered.map((entrant, index) => ({

      id: entrant.id,

      name: entrant.name,

      country: entrant.country,

      bib: index + 1,

      startPosition: index + 1,

      startDelay:

        definition.startType === 'individual'

          ? index * interval

          : 0,

      player: Boolean(entrant.player),

      requiresPursuitResults:

        definition.startType === 'pursuit'
    }));
  }


  /* -------------------------------------------------------
     PURSUIT START GAPS

     Uses the previous game's official classification.
     Only valid finishers are eligible.
  ------------------------------------------------------- */

  createPursuitStartList(previousResults, options = {}) {

    const rows = Array.isArray(previousResults)

      ? previousResults

      : previousResults?.rows || [];

    const maximum = integer(

      options.maximumCompetitors ?? 40,

      2,

      RULES_CONFIG.maximumCompetitors
    );

    const maxGap = clamp(

      options.maximumGap ??

      RULES_CONFIG.maximumPursuitGap,

      1,

      RULES_CONFIG.maximumPursuitGap
    );

    const qualified = rows.filter(row =>

      row.status === 'finished' &&

      validRank(row.rank) &&

      Number.isFinite(row.officialTime) &&

      row.officialTime >= 0
    ).sort((a, b) =>

      a.officialTime - b.officialTime ||

      a.rank - b.rank
    );

    const unique = new Map();

    for (const row of qualified) {

      if (!unique.has(row.id)) {

        unique.set(row.id, row);
      }
    }

    const selected = [...unique.values()].slice(0, maximum);

    if (!selected.length) {

      return {
        valid: false,
        startList: [],
        pursuitGaps: {},
        reason: '이전 경기의 유효한 결과가 없습니다.'
      };
    }

    const leaderTime = selected[0].officialTime;

    const startList = selected.map((row, index) => {

      const originalGap = round(

        Math.max(0, row.officialTime - leaderTime)
      );

      const startDelay = Math.min(originalGap, maxGap);

      return {

        id: row.id,

        name: row.name,

        country: row.country,

        bib: index + 1,

        previousRank: row.rank,

        previousTime: row.officialTime,

        originalGap,

        startDelay,

        gapLimited: originalGap > maxGap,

        player: Boolean(row.player)
      };
    });

    return {

      valid: startList.length >= 2,

      leaderTime,

      startList,

      pursuitGaps: Object.fromEntries(

        startList.map(row => [

          row.id,

          row.startDelay
        ])
      ),

      maximumGap: maxGap,

      gameRules: true
    };
  }
}


/* =========================================================
   12. RELAY TEAM ENGINE
========================================================= */

export class RelayRuleEngine {

  getTeamRequirements(format, gender = 'open') {

    const id = normalizeRuleFormat(format);

    const definition = RULE_FORMATS[id];

    if (!definition.teamEvent) return null;

    return {

      format: id,

      name: definition.name,

      memberCount: definition.legs,

      mixed: definition.mixed,

      requiredMale: definition.mixed

        ? definition.legs / 2

        : gender === 'male'

          ? definition.legs

          : null,

      requiredFemale: definition.mixed

        ? definition.legs / 2

        : gender === 'female'

          ? definition.legs

          : null,

      gameRules: true
    };
  }

  validateTeam(team, options = {}) {

    const format = normalizeRuleFormat(options.format);

    const gender = normalizeGender(options.gender);

    const requirements = this.getTeamRequirements(

      format,

      gender
    );

    if (!requirements) {

      return {

        valid: false,

        errors: ['계주 종목이 아닙니다.']
      };
    }

    const members = Array.isArray(team?.members)

      ? team.members

      : [];

    const errors = [];

    const ids = new Set();

    let male = 0;

    let female = 0;

    if (members.length !== requirements.memberCount) {

      errors.push(

        `${requirements.memberCount}명의 팀원이 필요합니다.`
      );
    }

    for (const member of members) {

      if (!member?.id || ids.has(member.id)) {

        errors.push('선수 ID 누락 또는 중복 선수가 있습니다.');

        continue;
      }

      ids.add(member.id);

      const memberGender = normalizeGender(

        member.gender || member.profile?.gender
      );

      if (memberGender === 'male') male++;

      if (memberGender === 'female') female++;

      if (

        normalizeCountry(member.country) !==

        normalizeCountry(team.country)

      ) {

        errors.push('같은 국가 소속으로 팀을 구성해야 합니다.');
      }

      if (

        Number.isFinite(member.age) &&

        getCareerAgeGroup(member.age) !==

        normalizeAgeGroup(options.ageGroup)

      ) {

        errors.push('팀원의 참가 연령 구분이 다릅니다.');
      }
    }

    if (

      requirements.requiredMale !== null &&

      male !== requirements.requiredMale

    ) {

      errors.push('남자 팀원 구성 조건이 충족되지 않았습니다.');
    }

    if (

      requirements.requiredFemale !== null &&

      female !== requirements.requiredFemale

    ) {

      errors.push('여자 팀원 구성 조건이 충족되지 않았습니다.');
    }

    return {

      valid: errors.length === 0,

      errors,

      teamId: team?.id || null,

      country: team?.country || null,

      memberCount: members.length,

      male,

      female,

      requirements
    };
  }

  validateAllTeams(teams = [], options = {}) {

    const results = teams.map(team =>

      this.validateTeam(team, options)
    );

    const globalIds = new Set();

    const duplicates = [];

    for (const team of teams) {

      for (const member of team.members || []) {

        if (globalIds.has(member.id)) {

          duplicates.push(member.id);
        }

        globalIds.add(member.id);
      }
    }

    return {

      valid:

        results.every(row => row.valid) &&

        duplicates.length === 0,

      teams: results,

      duplicateAthletes: [...new Set(duplicates)]
    };
  }

  getLegOrder(team) {

    return (team?.members || []).map((member, index) => ({

      leg: index + 1,

      athleteId: member.id,

      name: member.name,

      country: member.country || team.country,

      gender: member.gender || null
    }));
  }
}


/* =========================================================
   13. CAREER ELIGIBILITY ENGINE
========================================================= */

export class RuleEligibilityEngine {

  constructor(manager) {

    this.manager = manager;
  }

  getRequirements(event = {}) {

    const level = normalizeLevel(event.level);

    const ageGroup = normalizeAgeGroup(event.ageGroup);

    const profile = RULE_COMPETITION_PROFILES[level];

    let minimumTier =

      event.minimumTier || profile.minimumTier;

    if (level === 'continental') {

      minimumTier =

        ageGroup === 'youth'

          ? 'youthNational'

          : ageGroup === 'junior'

            ? 'juniorNational'

            : 'development';
    }

    return {

      level,

      ageGroup,

      minimumTier,

      minimumTierName:

        CAREER_TIERS[minimumTier]?.name || minimumTier,

      minimumWorldPoints:

        Math.max(0, finite(event.minimumWorldPoints)),

      maximumCompetitors: profile.maximumCompetitors,

      domestic: event.domestic ?? profile.domestic,

      country: event.country || null,

      continent: event.continent || null,

      gameRules: true
    };
  }

  evaluateAthlete(athlete, event = {}, statistics = {}) {

    const requirements = this.getRequirements(event);

    const reasons = [];

    if (!athlete) {

      return {

        allowed: false,

        reasons: ['선수 정보가 없습니다.'],

        requirements
      };
    }

    if (

      athlete.retired ||

      (

        athlete.profession &&

        athlete.profession !== 'athlete'

      )

    ) {

      reasons.push('현재 선수 커리어가 아닙니다.');
    }

    const age = finite(athlete.age, 21);

    const group = getCareerAgeGroup(age);

    const tier = athlete.tier || 'club';

    const seniorChallenge =

      group === 'junior' &&

      age >= 19 &&

      requirements.ageGroup === 'senior' &&

      (

        requirements.domestic ||

        getTierOrder(tier) >= getTierOrder('development')

      );

    if (

      group !== requirements.ageGroup &&

      !seniorChallenge

    ) {

      reasons.push('참가 연령 조건이 다릅니다.');
    }

    if (

      requirements.domestic &&

      requirements.country &&

      athlete.country !== requirements.country

    ) {

      reasons.push('다른 국가의 국내대회입니다.');
    }

    if (

      requirements.continent &&

      CAREER_COUNTRIES[athlete.country]?.continent !==

      requirements.continent

    ) {

      reasons.push('대륙별 참가 자격이 다릅니다.');
    }

    if (

      getTierOrder(tier) <

      getTierOrder(requirements.minimumTier)

    ) {

      reasons.push(

        `${requirements.minimumTierName} 등급이 필요합니다.`
      );
    }

    if (

      finite(statistics.worldPoints) <

      requirements.minimumWorldPoints

    ) {

      reasons.push(

        `월드 포인트 ${requirements.minimumWorldPoints}점이 필요합니다.`
      );
    }

    return {

      allowed: reasons.length === 0,

      reasons,

      requirements,

      gameRules: true
    };
  }

  getNationalSelectionRequirements() {

    const career = this.manager.career;

    const athlete = career?.profile;

    if (!athlete) return null;

    /*
       career.js remains authoritative for actual
       promotion decisions within the game.
    */

    return safeCall(

      career.selection?.getRequirements?.bind(career.selection),

      athlete.country,

      getCareerAgeGroup(athlete.age)
    ) || null;
  }

  getNationalSelectionEvaluation() {

    const career = this.manager.career;

    const season = this.manager.season;

    return {

      requirements: this.getNationalSelectionRequirements(),

      evaluation:

        safeCall(

          career?.evaluateSelection?.bind(career),

          false

        ) || null,

      window:

        safeCall(

          season?.selection?.getWindow?.bind(season.selection)

        ) || null
    };
  }
}


/* =========================================================
   14. ABSTRACT RHYTHM GAME PENALTY ENGINE

   This module does not implement weapons, aiming,
   firing or real-world training.
========================================================= */

export class RhythmPenaltyRuleEngine {

  calculate(result = {}, options = {}) {

    const total = integer(result.total ?? 5, 1, 100);

    const correct = integer(result.correct ?? 0, 0, total);

    const misses = total - correct;

    const secondsPerMiss = clamp(

      options.penaltySeconds ??

      RULES_CONFIG.defaultRhythmPenalty,

      0,

      RULES_CONFIG.maximumRhythmPenalty
    );

    return {

      challengeType: 'abstract-rhythm',

      total,

      correct,

      misses,

      accuracy: round(correct / total * 100),

      secondsPerMiss,

      expectedPenalty: round(misses * secondsPerMiss),

      virtual: true
    };
  }

  audit(result, options = {}) {

    const expected = this.calculate(result, options);

    const actual = finite(result.penalty, null);

    return {

      ...expected,

      actualPenalty: actual,

      consistent:

        actual !== null &&

        Math.abs(actual - expected.expectedPenalty) < 0.001,

      /*
         Audit only: race.js applies the actual penalty.
         Never add a second penalty from this module.
      */

      auditOnly: true
    };
  }

  getFormatRules(options = {}) {

    return {

      enabled: options.rhythmEnabled !== false,

      challengeType: 'abstract-rhythm',

      rounds: 5,

      penaltyType: 'time',

      secondsPerMiss: clamp(

        options.penaltySeconds ??

        RULES_CONFIG.defaultRhythmPenalty,

        0,

        RULES_CONFIG.maximumRhythmPenalty
      ),

      actualPenaltyOwner: 'race.js'
    };
  }
}


/* =========================================================
   15. CUSTOM RULE VALIDATION
========================================================= */

export class CustomRuleDatabase {

  constructor() {

    this.rules = new Map();
  }

  normalize(input = {}) {

    const format = normalizeRuleFormat(input.format);

    const definition = RULE_FORMATS[format];

    const startOrderModes = [

      'random',

      'ranking',

      'reverse-ranking',

      'rating',

      'bib'
    ];

    return {

      id: text(input.id || makeId('custom-rule'), 150),

      name: text(input.name || 'BWP CUSTOM RACE'),

      format,

      ageGroup: normalizeAgeGroup(input.ageGroup),

      gender: definition.mixed

        ? 'mixed'

        : normalizeGender(input.gender),

      maximumCompetitors: integer(

        input.maximumCompetitors ?? 24,

        2,

        RULES_CONFIG.maximumCompetitors
      ),

      customDistance: integer(

        input.customDistance ?? 3200,

        400,

        20000
      ),

      customLaps:

        input.customLaps == null

          ? null

          : integer(input.customLaps, 1, RULES_CONFIG.maximumLaps),

      startInterval:

        definition.startType === 'individual'

          ? integer(

              input.startInterval ?? definition.startInterval,

              1,

              60
            )

          : 0,

      maximumPursuitGap: integer(

        input.maximumPursuitGap ??

        RULES_CONFIG.maximumPursuitGap,

        1,

        RULES_CONFIG.maximumPursuitGap
      ),

      startOrderMode:

        startOrderModes.includes(input.startOrderMode)

          ? input.startOrderMode

          : 'random',

      checkpointInterval: integer(

        input.checkpointInterval ??

        RULES_CONFIG.defaultCheckpointInterval,

        25,

        500
      ),

      maxRaceTime: integer(

        input.maxRaceTime ?? RULES_CONFIG.maximumRaceTime,

        60,

        RULES_CONFIG.maximumRaceTime
      ),

      rhythmEnabled: input.rhythmEnabled !== false,

      penaltySeconds: clamp(

        input.penaltySeconds ??

        RULES_CONFIG.defaultRhythmPenalty,

        0,

        RULES_CONFIG.maximumRhythmPenalty
      ),

      allowJointRanks: input.allowJointRanks !== false,

      quotaOverride:

        input.quotaOverride == null

          ? null

          : integer(input.quotaOverride, 1, 48),

      recordsEnabled: false,

      createdAt:

        input.createdAt || new Date().toISOString(),

      gameRules: true
    };
  }

  create(input) {

    if (this.rules.size >= RULES_CONFIG.maximumCustomRules) {

      return null;
    }

    const rule = this.normalize(input);

    if (this.rules.has(rule.id)) {

      rule.id = makeId('custom-rule');
    }

    this.rules.set(rule.id, rule);

    return copy(rule);
  }

  update(id, updates = {}) {

    const previous = this.rules.get(String(id));

    if (!previous) return null;

    const next = this.normalize({

      ...previous,

      ...updates,

      id: previous.id,

      createdAt: previous.createdAt
    });

    this.rules.set(next.id, next);

    return copy(next);
  }

  get(id) {

    const rule = this.rules.get(String(id));

    return rule ? copy(rule) : null;
  }

  list() {

    return [...this.rules.values()].map(copy);
  }

  remove(id) {

    return this.rules.delete(String(id));
  }

  restoreState(rows) {

    this.rules.clear();

    if (!Array.isArray(rows)) return false;

    for (const row of rows.slice(0, RULES_CONFIG.maximumCustomRules)) {

      if (!row || !row.id) continue;

      const rule = this.normalize(row);

      this.rules.set(rule.id, rule);
    }

    return true;
  }
}


/* =========================================================
   16. FINAL CLASSIFICATION ENGINE
========================================================= */

export class RuleClassificationEngine {

  calculateOfficialTime(row, format) {

    if (row.status !== 'finished') return null;

    if (Number.isFinite(row.officialTime)) {

      return secondsToMs(row.officialTime);
    }

    if (!Number.isFinite(row.finishTime)) return null;

    const penalty = Math.max(

      0,

      finite(row.penaltySeconds)
    );

    const startDelay = format === 'pursuit'

      ? Math.max(0, finite(row.startDelay))

      : 0;

    return secondsToMs(

      row.finishTime + penalty + startDelay
    );
  }

  classify(rows = [], options = {}) {

    const format = normalizeRuleFormat(options.format);

    const jointRanks = options.allowJointRanks !== false;

    const decisions = options.decisions || new Map();

    const valid = [];

    const invalid = [];

    for (const source of rows) {

      const row = copy(source);

      const decision = decisions.get(String(row.id));

      if (decision?.status) {

        row.originalStatus = row.status;

        row.status = decision.status;

        row.stewardDecision = decision.id;
      }

      const officialMs = this.calculateOfficialTime(

        row,

        format
      );

      if (

        row.status === 'finished' &&

        officialMs !== null &&

        officialMs >= 0

      ) {

        valid.push({

          ...row,

          officialMs
        });

      } else {

        invalid.push({

          ...row,

          status:

            row.status === 'finished'

              ? 'dnf'

              : row.status,

          rank: null,

          gap: null,

          officialTime: null,

          points: 0,

          jointRank: false
        });
      }
    }

    valid.sort((a, b) =>

      a.officialMs - b.officialMs ||

      finite(a.bib, 999) - finite(b.bib, 999) ||

      String(a.id).localeCompare(String(b.id))
    );

    const leaderTime = valid[0]?.officialMs ?? null;

    let previousTime = null;

    let previousRank = null;

    const ranked = valid.map((row, index) => {

      const equal =

        previousTime !== null &&

        row.officialMs === previousTime;

      const rank =

        jointRanks && equal

          ? previousRank

          : index + 1;

      previousTime = row.officialMs;

      previousRank = rank;

      return {

        ...row,

        rank,

        officialTime: msToSeconds(row.officialMs),

        gap: msToSeconds(row.officialMs - leaderTime),

        points:

          options.pointsEnabled === false

            ? 0

            : getSeasonPoints(rank),

        jointRank:

          jointRanks &&

          (

            valid[index - 1]?.officialMs === row.officialMs ||

            valid[index + 1]?.officialMs === row.officialMs

          )
      };
    });

    const statusOrder = {

      dnf: 0,

      dns: 1,

      dsq: 2
    };

    invalid.sort((a, b) =>

      (statusOrder[a.status] ?? 3) -

      (statusOrder[b.status] ?? 3)
    );

    return [...ranked, ...invalid];
  }
}


/* =========================================================
   17. STEWARD DECISION DATABASE
========================================================= */

export class RuleStewardEngine {

  constructor(manager) {

    this.manager = manager;

    this.decisions = new Map();

    this.history = [];

    this.appeals = [];
  }

  issue(competitorId, type, reason = '') {

    const manager = this.manager;

    const race = manager.race;

    const id = String(competitorId || '');

    const definition = RULE_DECISIONS[type];

    if (

      !id ||

      !definition ||

      manager.classificationLocked ||

      !manager.activeRules ||

      !race

    ) return null;

    const competitor = race.getCompetitor?.(id);

    if (!competitor) return null;

    if (

      type === 'notStarted' &&

      competitor.status !== 'waiting'

    ) return null;

    if (

      type === 'withdrawal' &&

      competitor.status !== 'racing'

    ) return null;

    const previous = this.decisions.get(id);

    if (previous && previous.active && previous.status) {

      return null;
    }

    const decision = {

      id: makeId('steward'),

      raceId: race.id,

      competitorId: id,

      competitorName: competitor.name,

      type,

      label: definition.label,

      status: definition.status,

      reason: text(reason || definition.label, 300),

      active: true,

      raceClock: round(finite(race.elapsed)),

      createdAt: new Date().toISOString()
    };

    if (definition.status) {

      this.decisions.set(id, decision);
    }

    boundedPush(

      this.history,

      copy(decision),

      RULES_CONFIG.maximumDecisionHistory
    );

    manager.emit('steward-decision', copy(decision));

    return copy(decision);
  }

  withdrawDecision(decisionId, reason = '') {

    if (this.manager.classificationLocked) return false;

    const decision = [...this.decisions.values()].find(

      row => row.id === decisionId
    );

    if (!decision || !decision.active) return false;

    decision.active = false;

    decision.withdrawReason = text(reason, 300);

    this.decisions.delete(decision.competitorId);

    boundedPush(

      this.history,

      {

        ...copy(decision),

        action: 'withdrawn'
      },

      RULES_CONFIG.maximumDecisionHistory
    );

    this.manager.emit('decision-withdrawn', copy(decision));

    return true;
  }

  submitAppeal(decisionId, explanation = '') {

    const decision = this.history.find(

      row => row.id === decisionId
    );

    if (!decision) return null;

    if (

      this.appeals.some(row =>

        row.decisionId === decisionId &&

        row.status === 'pending'

      )

    ) return null;

    const appeal = {

      id: makeId('appeal'),

      decisionId,

      raceId: decision.raceId,

      competitorId: decision.competitorId,

      explanation: text(explanation, 500),

      status: 'pending',

      submittedAt: new Date().toISOString(),

      postRace: this.manager.classificationLocked
    };

    boundedPush(

      this.appeals,

      appeal,

      RULES_CONFIG.maximumAppealHistory
    );

    this.manager.emit('appeal-submitted', copy(appeal));

    return copy(appeal);
  }

  resolveAppeal(id, approved, reason = '') {

    const appeal = this.appeals.find(row => row.id === id);

    if (!appeal || appeal.status !== 'pending') {

      return false;
    }

    /*
       Finalized race results remain immutable here.
       A post-race amendment would need a transactional
       career and season correction system.
    */

    if (this.manager.classificationLocked || appeal.postRace) {

      return false;
    }

    if (approved) {

      if (!this.withdrawDecision(appeal.decisionId, reason)) {

        return false;
      }
    }

    appeal.status = approved ? 'approved' : 'rejected';

    appeal.resolution = text(reason, 300);

    appeal.resolvedAt = new Date().toISOString();

    this.manager.emit('appeal-resolved', copy(appeal));

    return true;
  }

  getActiveDecisions() {

    return new Map(

      [...this.decisions.entries()].filter(

        ([, row]) => row.active
      )
    );
  }

  resetRace() {

    this.decisions.clear();
  }
}


/* =========================================================
   18. MAIN COMPETITION RULES CONTROLLER
========================================================= */

export class BWPRules {

  constructor(options = {}) {

    this.api = options.api || null;

    this.race = null;

    this.career = options.career || null;

    this.season = options.season || null;

    this.world = options.world || null;

    this.timing = options.timing || null;

    this.arcade = options.arcade || null;

    this.saveManager = options.saveManager || null;

    this.slotId = options.slotId || null;

    this.saveAdapter = options.saveAdapter || null;

    this.settings = {

      autoApplyDistance: true,

      enforceQuotas: true,

      enforceRelayValidation: true,

      allowJointRanks: true,

      ...options.settings
    };

    this.distances = new RuleDistanceEngine();

    this.quotas = new NationalQuotaEngine();

    this.startOrders = new RuleStartOrderEngine();

    this.relays = new RelayRuleEngine();

    this.eligibility = new RuleEligibilityEngine(this);

    this.rhythm = new RhythmPenaltyRuleEngine();

    this.classification = new RuleClassificationEngine();

    this.customRules = new CustomRuleDatabase();

    this.steward = new RuleStewardEngine(this);

    this.activeRules = null;

    this.activeRaceId = null;

    this.lastClassification = null;

    this.lastValidation = null;

    this.lastPursuitSource = null;

    this.penaltyAudits = [];

    this.auditHistory = [];

    this.classificationLocked = false;

    this.originalRaceMethods = null;

    this.lastError = null;

    this.initialized = false;

    this.disposed = false;

    this.abortController = new AbortController();

    if (options.race) {

      this.attachRace(options.race);
    }
  }


  /* =======================================================
     19. INITIALIZATION
  ======================================================= */

  initialize() {

    if (this.initialized || this.disposed) {

      return this;
    }

    if (typeof document !== 'undefined') {

      const signal = this.abortController.signal;

      document.addEventListener(

        'bwp:race:race-finished',

        event => {

          const result = event.detail?.results;

          if (!result) return;

          const id = result.raceId || result.id;

          if (id !== this.activeRaceId) return;

          this.captureFinalResult(result);
        },

        { signal }
      );

      document.addEventListener(

        'bwp:arcade:challenge-completed',

        event => {

          const result = event.detail?.result;

          if (!result || !this.activeRules) return;

          if (result.raceId !== this.activeRaceId) return;

          this.auditRhythmResult(result);
        },

        { signal }
      );

      document.addEventListener(

        'bwp:race:race-cancelled',

        event => {

          if (event.detail?.raceId !== this.activeRaceId) return;

          this.classificationLocked = true;

          this.recordAudit('race-cancelled');
        },

        { signal }
      );
    }

    this.initialized = true;

    return this;
  }


  /* =======================================================
     20. RACE ENGINE CONNECTION

     Attach after race-ai.js, timing.js and arcade-event.js
     have initialized in the final core/game.js.

     Preserve existing wrappers and callbacks.
  ======================================================= */

  attachRace(race) {

    if (!race || this.disposed) return false;

    if (this.race === race) return true;

    if (race.isActive?.()) return false;

    this.detachRace();

    this.race = race;

    this.world = race.world || this.world;

    this.timing = race.timing || this.timing;

    this.arcade = race.rhythm || this.arcade;

    this.api = race.api || this.api;

    const manager = this;

    const original = {

      prepare: race.prepare,

      buildResults: race.buildResults
    };

    const wrapped = {};

    if (typeof original.prepare === 'function') {

      wrapped.prepare = function (options = {}) {

        return manager.prepareRace(

          options,

          original.prepare
        );
      };

      race.prepare = wrapped.prepare;
    }

    if (typeof original.buildResults === 'function') {

      wrapped.buildResults = function (...args) {

        const results = original.buildResults.apply(

          race,

          args
        );

        if (

          !manager.activeRules ||

          !Array.isArray(results?.rows)

        ) return results;

        return manager.applyClassification(results);
      };

      race.buildResults = wrapped.buildResults;
    }

    this.originalRaceMethods = {

      original,

      wrapped
    };

    return true;
  }

  detachRace() {

    if (!this.race) return;

    const race = this.race;

    const methods = this.originalRaceMethods;

    if (methods) {

      for (const name of Object.keys(methods.wrapped)) {

        if (race[name] === methods.wrapped[name]) {

          race[name] = methods.original[name];
        }
      }
    }

    this.originalRaceMethods = null;

    this.race = null;
  }

  setCareer(career) {

    this.career = career;
  }

  setSeason(season) {

    this.season = season;
  }

  setTiming(timing) {

    this.timing = timing;
  }

  setArcade(arcade) {

    this.arcade = arcade;
  }


  /* =======================================================
     21. COMPETITION CONTEXT
  ======================================================= */

  resolveContext(options = {}) {

    const activeCompetition = this.career?.activeCompetition;

    const athlete = this.career?.profile;

    const scheduled = activeCompetition?.seasonEventKey

      ? this.season?.calendar?.getEvent?.(

          activeCompetition.seasonEventKey

        )

      : null;

    const competition =

      options.competition ||

      scheduled ||

      activeCompetition ||

      {};

    const format = normalizeRuleFormat(

      options.format || competition.format
    );

    const definition = RULE_FORMATS[format];

    const player = this.race?.player;

    const ageGroup = normalizeAgeGroup(

      options.ageGroup ||

      competition.ageGroup ||

      getCareerAgeGroup(athlete?.age ?? 21)
    );

    const gender = definition.mixed

      ? 'mixed'

      : normalizeGender(

          options.gender ||

          competition.gender ||

          athlete?.gender ||

          player?.profile?.gender
        );

    return {

      competitionId: competition.id || null,

      name:

        options.eventName ||

        competition.name ||

        definition.name,

      format,

      ageGroup,

      gender,

      level: normalizeLevel(

        options.level ||

        competition.level ||

        (format === 'training' ? 'training' : 'custom')
      ),

      country:

        normalizeCountry(

          competition.country ||

          options.country ||

          athlete?.country ||

          player?.profile?.country

        ) || 'KOR',

      hostCountry:

        normalizeCountry(

          options.hostCountry ||

          competition.hostCountry

        ),

      continent: competition.continent || null,

      domestic: competition.domestic,

      minimumTier: competition.minimumTier,

      minimumWorldPoints: competition.minimumWorldPoints,

      season: options.season || athlete?.currentYear || null,

      gameRules: true
    };
  }


  /* =======================================================
     22. RULE PROFILE GENERATION
  ======================================================= */

  createRuleProfile(options = {}) {

    const custom = options.customRuleId

      ? this.customRules.get(options.customRuleId)

      : null;

    const input = {

      ...options,

      ...(custom || {})
    };

    const context = this.resolveContext(input);

    const definition = RULE_FORMATS[context.format];

    const competition =

      RULE_COMPETITION_PROFILES[context.level];

    const courseLength = finite(

      this.race?.world?.course?.length ??

      this.world?.course?.length,

      null
    );

    const distance = this.distances.calculateCoursePlan({

      ageGroup: context.ageGroup,

      gender: context.gender,

      format: context.format,

      courseLength,

      customDistance: input.customDistance,

      customLaps:

        input.customLaps ??

        (

          Number.isFinite(input.laps)

            ? input.laps

            : undefined

        )
    });

    const maximumCompetitors = integer(

      input.maximumCompetitors ??

      input.competitorCount ??

      competition.maximumCompetitors,

      2,

      competition.maximumCompetitors
    );

    return {

      ...context,

      id: makeId('race-rule'),

      customRuleId: custom?.id || null,

      startType: definition.startType,

      teamEvent: definition.teamEvent,

      mixed: definition.mixed,

      legs: definition.legs,

      laps: distance.laps,

      distance,

      maximumCompetitors,

      startInterval:

        definition.startType === 'individual'

          ? clamp(

              input.startInterval ?? definition.startInterval,

              1,

              60
            )

          : 0,

      startOrderMode:

        input.startOrderMode || 'random',

      maximumPursuitGap: clamp(

        input.maximumPursuitGap ??

        RULES_CONFIG.maximumPursuitGap,

        1,

        RULES_CONFIG.maximumPursuitGap
      ),

      checkpointInterval: integer(

        input.checkpointInterval ??

        RULES_CONFIG.defaultCheckpointInterval,

        25,

        500
      ),

      maxRaceTime: integer(

        input.maxRaceTime ??

        RULES_CONFIG.maximumRaceTime,

        60,

        RULES_CONFIG.maximumRaceTime
      ),

      rhythm: this.rhythm.getFormatRules(input),

      quotaOverride:

        Number.isFinite(input.quotaOverride)

          ? integer(input.quotaOverride, 1, 48)

          : null,

      allowJointRanks:

        input.allowJointRanks ??

        this.settings.allowJointRanks,

      pointsEnabled:

        context.format !== 'training' && !custom,

      recordsEnabled:

        context.format !== 'training' &&

        !custom &&

        input.recordsEnabled !== false,

      gameRules: true
    };
  }


  /* =======================================================
     23. PRE-RACE VALIDATION
  ======================================================= */

  validateCompetition(options = {}, rules = null) {

    const profile = rules || this.createRuleProfile(options);

    const errors = [];

    const warnings = [];

    if (

      options.customRuleId &&

      !this.customRules.get(options.customRuleId)

    ) {

      errors.push('사용자 정의 규칙을 찾을 수 없습니다.');
    }

    if (

      profile.customRuleId &&

      this.career?.activeCompetition

    ) {

      errors.push('공식 커리어 대회에는 커스텀 규칙을 적용할 수 없습니다.');
    }

    if (

      profile.mixed &&

      profile.gender !== 'mixed'

    ) {

      errors.push('혼성 경기 설정이 올바르지 않습니다.');
    }

    if (

      this.career?.profile &&

      this.career.activeCompetition

    ) {

      const eligibility = this.eligibility.evaluateAthlete(

        this.career.profile,

        profile,

        this.career.seasonStats || {}
      );

      if (!eligibility.allowed) {

        errors.push(...eligibility.reasons);
      }
    }

    if (

      profile.distance.actualDistance !== null &&

      !profile.distance.exactDistance

    ) {

      warnings.push(

        '현재 코스 길이로 인해 기준 거리와 실제 경기 거리가 다를 수 있습니다.'
      );
    }

    if (profile.teamEvent) {

      const teams = [];

      if (Array.isArray(options.playerMembers)) {

        teams.push({

          id: 'player-team',

          country: profile.country,

          members: options.playerMembers
        });
      }

      for (const row of options.roster || []) {

        if (Array.isArray(row.members)) {

          teams.push(row);
        }
      }

      if (teams.length) {

        const relay = this.relays.validateAllTeams(

          teams,

          profile
        );

        if (!relay.valid) {

          const messages = relay.teams.flatMap(

            team => team.errors
          );

          if (relay.duplicateAthletes.length) {

            messages.push('서로 다른 팀에 중복 등록된 선수가 있습니다.');
          }

          if (this.settings.enforceRelayValidation) {

            errors.push(...messages);

          } else {

            warnings.push(...messages);
          }
        }

      } else {

        warnings.push(

          '계주 명단은 기존 경기 엔진에서 생성되므로 사전 검증할 수 없습니다.'
        );
      }
    }

    return {

      valid: errors.length === 0,

      errors: [...new Set(errors)],

      warnings: [...new Set(warnings)],

      rules: copy(profile)
    };
  }


  /* =======================================================
     24. ROSTER ADAPTATION
  ======================================================= */

  prepareRoster(options, rules) {

    if (!Array.isArray(options.roster)) {

      return {

        roster: undefined,

        rejected: [],

        deferred: true
      };
    }

    const player = this.career?.profile ||

      this.race?.player?.profile ||

      {};

    const playerEntry = {

      id: player.id || 'player',

      name: options.playerName || player.name || 'PLAYER',

      country: rules.country,

      gender: rules.gender,

      player: true
    };

    const supplied = options.roster.filter(row =>

      row &&

      !row.player &&

      row.id !== playerEntry.id
    );

    if (

      !this.settings.enforceQuotas ||

      rules.level === 'custom'

    ) {

      return {

        roster: supplied.slice(0, rules.maximumCompetitors - 1),

        rejected: [],

        deferred: false
      };
    }

    /*
       Reserve the player's national quota first.
    */

    const checked = this.quotas.applyQuotas(

      [playerEntry, ...supplied],

      rules
    );

    return {

      roster: checked.accepted.filter(row => !row.player),

      rejected: checked.rejected,

      deferred: false,

      playerAccepted:

        checked.accepted.some(row => row.player)
    };
  }


  /* =======================================================
     25. RACE PREPARATION
  ======================================================= */

  prepareRace(options, originalPrepare) {

    if (

      this.disposed ||

      this.race?.isActive?.()

    ) return false;

    const rules = this.createRuleProfile(options);

    const validation = this.validateCompetition(

      options,

      rules
    );

    this.lastValidation = validation;

    if (!validation.valid) {

      this.lastError = validation.errors.join(' / ');

      this.notify(this.lastError, 'warning');

      return false;
    }

    const roster = this.prepareRoster(options, rules);

    if (roster.playerAccepted === false) {

      this.lastError = '플레이어의 국가별 출전권이 없습니다.';

      this.notify(this.lastError, 'warning');

      return false;
    }

    if (

      Array.isArray(roster.roster) &&

      !roster.roster.length &&

      rules.format !== 'training'

    ) {

      this.lastError = '출전 가능한 상대 선수가 없습니다.';

      return false;
    }

    const preparedOptions = {

      ...options,

      format: rules.format,

      eventName: rules.name,

      competitorCount:

        Array.isArray(roster.roster)

          ? roster.roster.length + 1

          : rules.maximumCompetitors,

      startInterval: rules.startInterval,

      checkpointInterval: rules.checkpointInterval,

      maxRaceTime: rules.maxRaceTime,

      rhythmEnabled: rules.rhythm.enabled,

      rewardEnabled:

        rules.customRuleId || rules.format === 'training'

          ? false

          : options.rewardEnabled
    };

    if (Array.isArray(roster.roster)) {

      preparedOptions.roster = roster.roster;
    }

    if (this.settings.autoApplyDistance || rules.customRuleId) {

      preparedOptions.laps = rules.laps;
    }


    /* Pursuit race preparation */

    if (rules.format === 'pursuit') {

      if (options.previousResults) {

        const pursuit = this.startOrders.createPursuitStartList(

          options.previousResults,

          {

            maximumCompetitors: rules.maximumCompetitors,

            maximumGap: rules.maximumPursuitGap
          }
        );

        if (!pursuit.valid) {

          this.lastError = pursuit.reason ||

            '추적 경기 출발 명단이 부족합니다.';

          return false;
        }

        preparedOptions.pursuitGaps = pursuit.pursuitGaps;

        preparedOptions.startOrder = pursuit.startList.map(

          row => row.id
        );

        const qualifiedIds = new Set(

          pursuit.startList.map(row => row.id)
        );

        const playerId =

          this.career?.profile?.id ||

          this.race?.player?.profile?.id;

        const playerQualified = pursuit.startList.some(row =>

          row.player || row.id === playerId
        );

        if (!playerQualified) {

          this.lastError = '플레이어가 추적 경기 출전권을 획득하지 못했습니다.';

          return false;
        }

        if (Array.isArray(preparedOptions.roster)) {

          preparedOptions.roster = preparedOptions.roster.filter(

            row => qualifiedIds.has(row.id)
          );

        } else {

          preparedOptions.roster = pursuit.startList

            .filter(row => !row.player && row.id !== playerId)

            .map(row => {

              const ai = this.race?.raceAI;

              const athlete = safeCall(

                ai?.getAthlete?.bind(ai),

                row.id
              );

              return {

                id: row.id,

                name: row.name,

                country: row.country,

                gender: rules.gender,

                rating: finite(

                  athlete?.attributes?.overall ??

                  athlete?.overall,

                  75
                )
              };
            });
        }

        if (!preparedOptions.roster.length) {

          this.lastError = '추적 경기 상대 명단이 비어 있습니다.';

          return false;
        }

        preparedOptions.competitorCount =

          preparedOptions.roster.length + 1;

        this.lastPursuitSource = copy(pursuit);

      } else if (options.pursuitGaps) {

        preparedOptions.pursuitGaps = Object.fromEntries(

          Object.entries(options.pursuitGaps).map(

            ([id, gap]) => [

              id,

              clamp(gap, 0, rules.maximumPursuitGap)
            ]
          )
        );

      } else {

        this.lastError = '추적 경기에는 이전 경기 결과 또는 출발 시간차가 필요합니다.';

        this.notify(this.lastError, 'warning');

        return false;
      }
    }


    /* Save previous module settings for rollback */

    const timing = this.race?.timing || this.timing;

    const arcade = this.race?.rhythm || this.arcade;

    const previousJointRanks = timing?.applyJointRanks;

    const previousPenalty = arcade?.penaltySeconds;

    if (timing) {

      timing.applyJointRanks = rules.allowJointRanks;
    }

    if (typeof arcade?.setPenaltySeconds === 'function') {

      const applied = arcade.setPenaltySeconds(

        rules.rhythm.secondsPerMiss
      );

      if (applied === false) {

        if (timing) timing.applyJointRanks = previousJointRanks;

        this.lastError = '리듬 게임 규칙을 변경하지 못했습니다.';

        return false;
      }
    }

    this.activeRules = rules;

    this.activeRaceId = options.id || null;

    this.classificationLocked = false;

    this.lastClassification = null;

    this.penaltyAudits = [];

    this.steward.resetRace();

    let started;

    try {

      started = originalPrepare.call(

        this.race,

        preparedOptions
      );

    } catch (error) {

      this.lastError = String(error.message || error);

      started = false;
    }

    if (started === false || started == null) {

      if (timing) {

        timing.applyJointRanks = previousJointRanks;
      }

      if (

        Number.isFinite(previousPenalty) &&

        typeof arcade?.setPenaltySeconds === 'function'

      ) {

        arcade.setPenaltySeconds(previousPenalty);
      }

      this.activeRules = null;

      this.activeRaceId = null;

      return false;
    }

    this.activeRaceId = this.race.id;

    const actualDistance = finite(

      this.race.totalDistance,

      null
    );

    if (actualDistance !== null) {

      this.activeRules.distance.actualDistance =

        actualDistance;

      this.activeRules.distance.estimated = false;

      this.activeRules.distance.difference =

        actualDistance -

        this.activeRules.distance.totalDistance;

      this.activeRules.distance.exactDistance =

        Math.abs(

          this.activeRules.distance.difference

        ) < 0.01;
    }

    if (timing?.metadata) {

      timing.metadata.recordsEnabled = rules.recordsEnabled;

      timing.metadata.category = rules.gender;

      timing.metadata.ruleKey = JSON.stringify([

        'bwp-rules-v0.7',

        timing.metadata.ruleKey || '',

        rules.ageGroup,

        rules.gender,

        rules.rhythm.enabled,

        rules.rhythm.secondsPerMiss,

        rules.laps,

        rules.allowJointRanks
      ]);
    }

    this.lastError = null;

    this.recordAudit('race-prepared', {

      raceId: this.activeRaceId,

      rules: copy(rules),

      rejectedEntrants: roster.rejected,

      warnings: validation.warnings
    });

    this.emit('race-rules-applied', {

      rules: copy(this.activeRules)
    });

    return started;
  }


  /* =======================================================
     26. OFFICIAL GAME CLASSIFICATION
  ======================================================= */

  applyClassification(results) {

    if (

      !this.activeRules ||

      !Array.isArray(results?.rows)

    ) return results;

    if (

      this.classificationLocked &&

      this.lastClassification?.raceId ===

        (results.raceId || results.id)

    ) {

      return copy(this.lastClassification);
    }

    const rows = this.classification.classify(

      results.rows,

      {

        format: this.activeRules.format,

        allowJointRanks: this.activeRules.allowJointRanks,

        pointsEnabled: this.activeRules.pointsEnabled,

        decisions: this.steward.getActiveDecisions()
      }
    );

    results.rows = rows;

    results.player = rows.find(row => row.player) || null;

    results.rank = results.player?.rank ?? null;

    results.officialTime = results.player?.officialTime ?? null;

    results.penaltySeconds = results.player?.penaltySeconds ?? 0;

    const winner = rows.find(row => row.rank === 1);

    results.winner = winner

      ? {

          id: winner.id,

          name: winner.name,

          country: winner.country,

          time: winner.officialTime
        }

      : null;

    results.jointWinners = rows.filter(row => row.rank === 1)

      .map(row => ({

        id: row.id,

        name: row.name,

        country: row.country,

        time: row.officialTime
      }));

    results.ruleMetadata = copy(this.activeRules);

    results.stewardDecisions = [

      ...this.steward.getActiveDecisions().values()

    ].map(copy);

    results.gameRules = true;

    this.lastClassification = copy(results);

    this.classificationLocked = true;

    this.recordAudit('classification-finalized', {

      winner: results.winner,

      finishers: rows.filter(row => row.status === 'finished').length,

      disqualifications: rows.filter(row => row.status === 'dsq').length
    });

    return results;
  }

  captureFinalResult(results) {

    this.lastClassification = copy(results);

    this.classificationLocked = true;

    this.emit('official-classification', {

      results: copy(results)
    });

    return true;
  }


  /* =======================================================
     27. RHYTHM RESULT AUDIT
  ======================================================= */

  auditRhythmResult(result) {

    if (!this.activeRules) return null;

    const exists = this.penaltyAudits.some(row =>

      row.competitorId === result.competitorId &&

      row.raceId === result.raceId

    );

    if (exists) return null;

    const audit = {

      ...this.rhythm.audit(result, {

        penaltySeconds: this.activeRules.rhythm.secondsPerMiss
      }),

      raceId: result.raceId,

      competitorId: result.competitorId,

      player: Boolean(result.player)
    };

    boundedPush(this.penaltyAudits, audit, 500);

    if (!audit.consistent) {

      this.recordAudit('penalty-mismatch', audit);
    }

    this.emit('rhythm-audit', copy(audit));

    return copy(audit);
  }


  /* =======================================================
     28. START LIST & PURSUIT PUBLIC API
  ======================================================= */

  getStartList() {

    const rows = this.race?.getStartList?.();

    if (Array.isArray(rows)) {

      return rows.map(row => ({

        ...copy(row),

        scheduledStart: row.startDelay ?? null
      }));
    }

    return [];
  }

  generateStartOrder(entrants, options = {}) {

    return this.startOrders.createStartOrder(

      entrants,

      options
    );
  }

  generatePursuitStartList(previousResults, options = {}) {

    return this.startOrders.createPursuitStartList(

      previousResults,

      options
    );
  }

  getLastPursuitSource() {

    return copy(this.lastPursuitSource);
  }


  /* =======================================================
     29. NATIONAL ENTRY API
  ======================================================= */

  getNationalQuotas(options = {}) {

    return this.quotas.getQuotaTable({

      ...(this.activeRules || {}),

      ...options
    });
  }

  checkEligibility(event, athlete = null) {

    return this.eligibility.evaluateAthlete(

      athlete || this.career?.profile,

      event,

      this.career?.seasonStats || {}
    );
  }

  getSelectionRules() {

    return this.eligibility.getNationalSelectionEvaluation();
  }

  getRelayRules(format, gender) {

    return this.relays.getTeamRequirements(format, gender);
  }

  validateRelayTeam(team, options = {}) {

    return this.relays.validateTeam(team, options);
  }


  /* =======================================================
     30. STEWARD PUBLIC API
  ======================================================= */

  issueDecision(competitorId, type, reason = '') {

    return this.steward.issue(

      competitorId,

      type,

      reason
    );
  }

  requestWithdrawal(competitorId, reason = '게임 경기 기권') {

    return this.issueDecision(

      competitorId,

      'withdrawal',

      reason
    );
  }

  issueDisqualification(competitorId, reason = '') {

    return this.issueDecision(

      competitorId,

      'invalidResult',

      reason
    );
  }

  submitAppeal(decisionId, explanation) {

    return this.steward.submitAppeal(

      decisionId,

      explanation
    );
  }

  resolveAppeal(appealId, approved, reason = '') {

    return this.steward.resolveAppeal(

      appealId,

      approved,

      reason
    );
  }

  getDecisionHistory() {

    return copy(this.steward.history);
  }

  getAppeals() {

    return copy(this.steward.appeals);
  }


  /* =======================================================
     31. CUSTOM COMPETITION PUBLIC API
  ======================================================= */

  createCustomRule(options) {

    if (this.race?.isActive?.()) return null;

    const rule = this.customRules.create(options);

    if (rule) {

      this.recordAudit('custom-rule-created', rule);
    }

    return rule;
  }

  updateCustomRule(id, options) {

    if (this.race?.isActive?.()) return null;

    const rule = this.customRules.update(id, options);

    if (rule) {

      this.recordAudit('custom-rule-updated', rule);
    }

    return rule;
  }

  deleteCustomRule(id) {

    if (this.race?.isActive?.()) return false;

    return this.customRules.remove(id);
  }

  getCustomRules() {

    return this.customRules.list();
  }

  startCustomRace(id, options = {}) {

    const rule = this.customRules.get(id);

    if (

      !rule ||

      !this.race ||

      this.race.isActive?.() ||

      this.career?.activeCompetition

    ) return false;

    return this.race.prepare({

      ...options,

      customRuleId: id,

      format: rule.format,

      eventName: rule.name,

      rewardEnabled: false,

      recordsEnabled: false
    });
  }


  /* =======================================================
     32. COMPETITION REPORT
  ======================================================= */

  getRuleReport() {

    return {

      raceId: this.activeRaceId,

      rules: copy(this.activeRules),

      validation: copy(this.lastValidation),

      startList: this.getStartList(),

      classificationLocked: this.classificationLocked,

      classification: copy(this.lastClassification),

      activeDecisions: [

        ...this.steward.getActiveDecisions().values()

      ].map(copy),

      penaltyAudits: copy(this.penaltyAudits),

      nationalQuotas: this.getNationalQuotas(),

      gameRules: true
    };
  }

  getDistanceTable(ageGroup) {

    return this.distances.getDistanceTable(ageGroup);
  }

  getDashboard() {

    return {

      activeRace: this.getRuleReport(),

      ageGroups: copy(CAREER_AGE_GROUPS),

      formats: copy(RULE_FORMATS),

      competitionProfiles: copy(RULE_COMPETITION_PROFILES),

      countryQuotas: { ...RULE_COUNTRY_QUOTAS },

      customRules: this.getCustomRules(),

      selection: this.getSelectionRules(),

      decisions: this.getDecisionHistory(),

      appeals: this.getAppeals(),

      auditHistory: copy(this.auditHistory.slice(-30))
    };
  }


  /* =======================================================
     33. AUDIT LOG
  ======================================================= */

  recordAudit(type, detail = {}) {

    boundedPush(

      this.auditHistory,

      {

        id: makeId('rule-audit'),

        type,

        raceId: this.activeRaceId,

        detail: copy(detail),

        createdAt: new Date().toISOString()
      },

      RULES_CONFIG.maximumAuditHistory
    );
  }

  getAuditHistory(filters = {}) {

    return this.auditHistory.filter(row => {

      if (

        filters.raceId &&

        filters.raceId !== row.raceId

      ) return false;

      if (

        filters.type &&

        filters.type !== row.type

      ) return false;

      return true;

    }).map(copy);
  }


  /* =======================================================
     34. SAVE STATE
  ======================================================= */

  getState() {

    return {

      format: 'BWP_COMPETITION_RULES',

      version: 1,

      settings: copy(this.settings),

      customRules: this.customRules.list(),

      decisionHistory: copy(this.steward.history),

      appeals: copy(this.steward.appeals),

      auditHistory: copy(this.auditHistory)
    };
  }

  restoreState(state = {}) {

    if (

      state.format !== 'BWP_COMPETITION_RULES' ||

      state.version !== 1 ||

      this.race?.isActive?.()

    ) return false;

    this.applySettings(state.settings || {});

    this.customRules.restoreState(state.customRules || []);

    const restoreArray = (rows, maximum) =>

      Array.isArray(rows)

        ? copy(rows.slice(-maximum))

        : [];

    this.steward.history = restoreArray(

      state.decisionHistory,

      RULES_CONFIG.maximumDecisionHistory
    );

    this.steward.appeals = restoreArray(

      state.appeals,

      RULES_CONFIG.maximumAppealHistory
    );

    this.auditHistory = restoreArray(

      state.auditHistory,

      RULES_CONFIG.maximumAuditHistory
    );

    this.activeRules = null;

    this.activeRaceId = null;

    this.lastClassification = null;

    this.classificationLocked = true;

    this.steward.resetRace();

    this.emit('rules-restored');

    return true;
  }


  /* =======================================================
     35. PERSISTENT SAVE CONNECTION
  ======================================================= */

  setSaveSlot(slotId, manager = this.saveManager) {

    this.slotId = slotId;

    this.saveManager = manager;
  }

  async flushSave() {

    const snapshot = this.getState();

    try {

      if (typeof this.saveAdapter === 'function') {

        const saved = await this.saveAdapter(snapshot);

        return saved !== false;
      }

      if (

        this.slotId &&

        typeof this.saveManager?.updateSlot === 'function'

      ) {

        await this.saveManager.updateSlot(

          this.slotId,

          data => ({

            ...data,

            extensions: {

              ...(data.extensions || {}),

              rules: snapshot
            }
          })
        );

        return true;
      }

      this.lastError = '규칙 저장 슬롯이 연결되지 않았습니다.';

      return false;

    } catch (error) {

      this.lastError = String(error.message || error);

      return false;
    }
  }

  saveLocal(key = RULES_CONFIG.storageKey) {

    if (typeof localStorage === 'undefined') return false;

    try {

      localStorage.setItem(

        String(key),

        JSON.stringify(this.getState())
      );

      return true;

    } catch (error) {

      this.lastError = String(error.message || error);

      return false;
    }
  }

  loadLocal(key = RULES_CONFIG.storageKey) {

    if (typeof localStorage === 'undefined') return false;

    try {

      const value = localStorage.getItem(String(key));

      return value

        ? this.restoreState(JSON.parse(value))

        : false;

    } catch {

      return false;
    }
  }


  /* =======================================================
     36. SETTINGS
  ======================================================= */

  applySettings(settings = {}) {

    for (const key of [

      'autoApplyDistance',

      'enforceQuotas',

      'enforceRelayValidation',

      'allowJointRanks'

    ]) {

      if (typeof settings[key] === 'boolean') {

        this.settings[key] = settings[key];
      }
    }

    return copy(this.settings);
  }


  /* =======================================================
     37. ACTION ROUTER
  ======================================================= */

  handleAction(action, context = {}) {

    const data = context.dataset || {};

    switch (action) {

      case 'rules-dashboard':

        this.emit('show-dashboard', {

          dashboard: this.getDashboard()
        });

        return true;

      case 'rules-distances':

        this.emit('show-distances', {

          rows: this.getDistanceTable(data.ageGroup)
        });

        return true;

      case 'rules-quotas':

        this.emit('show-quotas', {

          rows: this.getNationalQuotas({

            level: data.level,

            country: data.country,

            hostCountry: data.hostCountry
          })
        });

        return true;

      case 'rules-start-list':

        this.emit('show-start-list', {

          rows: this.getStartList()
        });

        return true;

      case 'rules-selection':

        this.emit('show-selection-rules', {

          selection: this.getSelectionRules()
        });

        return true;

      case 'rules-relay':

        this.emit('show-relay-rules', {

          requirements: this.getRelayRules(

            data.format,

            data.gender
          )
        });

        return true;

      case 'rules-classification':

        this.emit('show-classification', {

          results: copy(this.lastClassification)
        });

        return true;

      case 'rules-custom':

        this.emit('show-custom-rules', {

          rules: this.getCustomRules()
        });

        return true;

      case 'rules-custom-start':

        return this.startCustomRace(data.ruleId);

      case 'rules-custom-delete':

        return data.confirmed === 'true' &&

          this.deleteCustomRule(data.ruleId);

      case 'rules-steward-history':

        this.emit('show-steward-history', {

          decisions: this.getDecisionHistory(),

          appeals: this.getAppeals()
        });

        return true;

      case 'rules-report':

        this.emit('show-report', {

          report: this.getRuleReport()
        });

        return true;

      case 'rules-save':

        void this.flushSave();

        return true;

      default:

        return false;
    }
  }


  /* =======================================================
     38. EVENTS
  ======================================================= */

  notify(message, type = 'info') {

    this.api?.toast?.(String(message), type);
  }

  emit(type, detail = {}) {

    if (typeof document === 'undefined') return;

    document.dispatchEvent(

      new CustomEvent(

        `bwp:rules:${type}`,

        {

          detail: {

            raceId: this.activeRaceId,

            ...detail
          }
        }
      )
    );
  }


  /* =======================================================
     39. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    return {

      version: RULES_CONFIG.version,

      initialized: this.initialized,

      disposed: this.disposed,

      activeRaceId: this.activeRaceId,

      format: this.activeRules?.format || null,

      ageGroup: this.activeRules?.ageGroup || null,

      gender: this.activeRules?.gender || null,

      countries: Object.keys(CAREER_COUNTRIES).length,

      supportedFormats: Object.keys(RULE_FORMATS).length,

      ageGroups: Object.keys(RULE_DISTANCES).length,

      competitionProfiles:

        Object.keys(RULE_COMPETITION_PROFILES).length,

      customRules: this.customRules.rules.size,

      activeDecisions: this.steward.decisions.size,

      decisionHistory: this.steward.history.length,

      appeals: this.steward.appeals.length,

      penaltyAudits: this.penaltyAudits.length,

      classificationLocked: this.classificationLocked,

      lastError: this.lastError,

      integrations: {

        race: Boolean(this.race),

        career: Boolean(this.career),

        season: Boolean(this.season),

        world: Boolean(this.world),

        timing: Boolean(this.race?.timing || this.timing),

        arcade: Boolean(this.race?.rhythm || this.arcade),

        save: Boolean(

          this.saveAdapter ||

          (this.saveManager && this.slotId)
        )
      }
    };
  }


  /* =======================================================
     40. CLEANUP
  ======================================================= */

  dispose() {

    if (this.disposed) return;

    this.abortController.abort();

    this.detachRace();

    this.steward.resetRace();

    this.activeRules = null;

    this.activeRaceId = null;

    this.career = null;

    this.season = null;

    this.world = null;

    this.timing = null;

    this.arcade = null;

    this.initialized = false;

    this.disposed = true;
  }
}


/* =========================================================
   41. PUBLIC FACTORIES
========================================================= */

export function createRules(options = {}) {

  const manager = new BWPRules(options);

  try {

    return manager.initialize();

  } catch (error) {

    manager.dispose();

    throw error;
  }
}

export function createRulesEngine(options = {}) {

  return createRules(options);
}

export function createCompetitionRules(options = {}) {

  return createRules(options);
}


/* =========================================================
   42. PUBLIC CONFIGURATION
========================================================= */

export function getRulesConfig() {

  return { ...RULES_CONFIG };
}

export function getRuleFormats() {

  return copy(RULE_FORMATS);
}

export function getRuleDistances() {

  return copy(RULE_DISTANCES);
}

export function getCompetitionProfiles() {

  return copy(RULE_COMPETITION_PROFILES);
}

export function getCountryQuotas() {

  return { ...RULE_COUNTRY_QUOTAS };
}

export function getRuleStatuses() {

  return { ...RULE_STATUS_LABELS };
}

export function getStewardDecisions() {

  return copy(RULE_DECISIONS);
}

export default createRules;


/* =========================================================
   BIATHLON WORLD PRO

   EVERY ATHLETE.
   EVERY NATION.
   FAIR COMPETITION.

   END OF FILE 23 / 37
========================================================= */
