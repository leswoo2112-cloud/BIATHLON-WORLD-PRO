
/* =========================================================
   BIATHLON WORLD PRO
   FILE 21 / 37 - career/career.js

   ATHLETE CAREER SYSTEM PRO

   ATHLETE CREATION
   NATIONAL DOMESTIC COMPETITIONS
   YOUTH / JUNIOR / SENIOR CAREER
   NATIONAL TEAM SELECTION
   INTERNATIONAL COMPETITIONS
   ATHLETE DEVELOPMENT
   EXPERIENCE & LEVEL
   REPUTATION & POPULARITY
   FICTIONAL BRAND CONTRACT CONNECTION
   RIVALRIES
   MEDALS & TROPHIES
   ACHIEVEMENTS
   RETIREMENT
   PROFESSIONAL CAREER TRANSITION
   3D OPEN WORLD CONNECTION
   CAREER RECORDS
   AUTOSAVE

   VERSION: 0.7.0

   All competition and selection rules are fictional
   rules created for this sports game.
========================================================= */

import { AI_COUNTRIES } from '../race/race-ai.js';


/* =========================================================
   01. CONFIGURATION
========================================================= */

export const CAREER_CONFIG = Object.freeze({
  version: '0.7.0',
  defaultSeason: 2027,

  minimumAge: 13,
  maximumStartingAge: 35,
  retirementAge: 45,

  maximumLevel: 100,
  maximumAttribute: 99,

  maximumReputation: 100,
  maximumPopularity: 100,

  maxRaceHistory: 2000,
  maxProcessedRaces: 20000,
  maxNews: 300,
  maxSeasonHistory: 60,
  maxCareerHistory: 1000,

  autosaveDelay: 2000,

  storageKey: 'bwp.career.v1'
});


/* =========================================================
   02. AGE GROUPS
========================================================= */

export const CAREER_AGE_GROUPS = Object.freeze({

  youth: {
    name: '유소년',
    minimumAge: 13,
    maximumAge: 15
  },

  junior: {
    name: '주니어',
    minimumAge: 16,
    maximumAge: 20
  },

  senior: {
    name: '성인',
    minimumAge: 21,
    maximumAge: 45
  }

});


/* =========================================================
   03. CAREER TIERS
========================================================= */

export const CAREER_TIERS = Object.freeze({

  club: {
    name: '지역 소속 선수',
    order: 0
  },

  regional: {
    name: '지역 대표 선수',
    order: 1
  },

  youthNational: {
    name: '유소년 대표',
    order: 2
  },

  juniorNational: {
    name: '청소년 대표',
    order: 3
  },

  development: {
    name: '국가대표 후보팀',
    order: 4
  },

  national: {
    name: '국가대표',
    order: 5
  },

  worldElite: {
    name: '세계 정상급 선수',
    order: 6
  },

  legend: {
    name: '레전드 선수',
    order: 7
  }

});


/* =========================================================
   04. CAREER PROFESSIONS
========================================================= */

export const CAREER_PROFESSIONS = Object.freeze({

  athlete: {
    name: '운동선수',
    minimumAge: 13,
    retiredOnly: false
  },

  coach: {
    name: '코치',
    minimumAge: 21,
    retiredOnly: true
  },

  headCoach: {
    name: '감독',
    minimumAge: 25,
    retiredOnly: true
  },

  analyst: {
    name: '전력분석관',
    minimumAge: 21,
    retiredOnly: true
  },

  service: {
    name: '장비 서비스 담당자',
    minimumAge: 21,
    retiredOnly: true
  },

  academyDirector: {
    name: '선수 육성 아카데미 감독',
    minimumAge: 25,
    retiredOnly: true
  },

  teamManager: {
    name: '대표팀 운영 책임자',
    minimumAge: 25,
    retiredOnly: true
  },

  brandAmbassador: {
    name: '브랜드 홍보대사',
    minimumAge: 21,
    retiredOnly: true
  },

  commentator: {
    name: '스포츠 해설위원',
    minimumAge: 21,
    retiredOnly: true
  },

  eventDirector: {
    name: '대회 운영 책임자',
    minimumAge: 25,
    retiredOnly: true
  }

});


/* =========================================================
   05. COUNTRY DATABASE

   Independent fictional domestic competition systems.
========================================================= */

const COUNTRY_DETAILS = {

  KOR: ['대한민국', '아시아', 'KOREA', 72],
  NOR: ['노르웨이', '유럽', 'NORWAY', 90],
  FRA: ['프랑스', '유럽', 'FRANCE', 88],
  SWE: ['스웨덴', '유럽', 'SWEDEN', 87],
  GER: ['독일', '유럽', 'GERMANY', 86],
  ITA: ['이탈리아', '유럽', 'ITALY', 84],
  FIN: ['핀란드', '유럽', 'FINLAND', 82],
  AUT: ['오스트리아', '유럽', 'AUSTRIA', 82],
  SUI: ['스위스', '유럽', 'SWITZERLAND', 80],
  CZE: ['체코', '유럽', 'CZECHIA', 80],
  JPN: ['일본', '아시아', 'JAPAN', 74],
  USA: ['미국', '북아메리카', 'USA', 76],
  CAN: ['캐나다', '북아메리카', 'CANADA', 76],
  POL: ['폴란드', '유럽', 'POLAND', 75],
  EST: ['에스토니아', '유럽', 'ESTONIA', 74],
  LAT: ['라트비아', '유럽', 'LATVIA', 73],
  LTU: ['리투아니아', '유럽', 'LITHUANIA', 72],
  UKR: ['우크라이나', '유럽', 'UKRAINE', 78],
  SLO: ['슬로베니아', '유럽', 'SLOVENIA', 76],
  SVK: ['슬로바키아', '유럽', 'SLOVAKIA', 73],
  BEL: ['벨기에', '유럽', 'BELGIUM', 71],
  ROU: ['루마니아', '유럽', 'ROMANIA', 70],
  KAZ: ['카자흐스탄', '아시아', 'KAZAKHSTAN', 73],
  AUS: ['호주', '오세아니아', 'AUSTRALIA', 68]

};


export const CAREER_COUNTRIES = Object.freeze(

  Object.fromEntries(

    Object.entries(COUNTRY_DETAILS).map(
      ([code, row]) => [

        code,

        Object.freeze({

          code,

          name: row[0],

          continent: row[1],

          englishName: row[2],

          gameLeagueRating: row[3],

          federation: `${row[0]} BWP 연맹`,

          nationalTeam: `${row[0]} 대표팀`,

          juniorTeam: `${row[0]} 청소년 대표팀`,

          developmentTeam: `${row[0]} 대표 후보팀`

        })
      ]
    )
  )
);


/* =========================================================
   06. GAME COMPETITION LEVELS
========================================================= */

export const CAREER_COMPETITION_LEVELS = Object.freeze({

  regional: {
    name: '지역대회',
    prestige: 0.5,
    experience: 70
  },

  domestic: {
    name: '국내대회',
    prestige: 1,
    experience: 120
  },

  selection: {
    name: '대표팀 선발전',
    prestige: 1.3,
    experience: 160
  },

  continental: {
    name: '대륙 선수권',
    prestige: 1.7,
    experience: 220
  },

  juniorCup: {
    name: '국제 주니어컵',
    prestige: 1.8,
    experience: 250
  },

  internationalCup: {
    name: '국제컵',
    prestige: 2.2,
    experience: 300
  },

  worldCup: {
    name: '월드컵',
    prestige: 3,
    experience: 400
  },

  worldChampionship: {
    name: '세계선수권',
    prestige: 4,
    experience: 600
  },

  winterGames: {
    name: '세계 동계 스포츠 대회',
    prestige: 5,
    experience: 900
  }

});


/* =========================================================
   07. ATHLETE ATTRIBUTES
========================================================= */

export const CAREER_ATTRIBUTES = Object.freeze({

  speed: '스피드',
  acceleration: '가속력',
  endurance: '지구력',
  technique: '스키 기술',
  uphill: '오르막 게임 능력',
  downhill: '내리막 게임 능력',
  cornering: '코너링',
  consistency: '경기 안정성',
  raceIntelligence: '경기 운영',
  finishing: '후반 경기력',
  teamwork: '팀워크',
  adaptability: '환경 적응',
  rhythm: '리듬 게임 능력'

});


const ATTRIBUTE_WEIGHTS = {

  speed: 0.13,
  acceleration: 0.08,
  endurance: 0.13,
  technique: 0.13,
  uphill: 0.07,
  downhill: 0.05,
  cornering: 0.07,
  consistency: 0.07,
  raceIntelligence: 0.07,
  finishing: 0.06,
  teamwork: 0.04,
  adaptability: 0.04,
  rhythm: 0.06

};


/* =========================================================
   08. ACHIEVEMENT DATABASE
========================================================= */

export const CAREER_ACHIEVEMENTS = Object.freeze({

  firstRace: {
    name: '첫 번째 출발',
    description: '첫 공식 경기 참가',
    xp: 50
  },

  firstFinish: {
    name: '첫 번째 결승선',
    description: '첫 공식 경기 완주',
    xp: 100
  },

  firstMedal: {
    name: '첫 번째 시상대',
    description: '첫 게임 메달 획득',
    xp: 150
  },

  firstWin: {
    name: '첫 번째 우승',
    description: '첫 공식 경기 우승',
    xp: 200
  },

  domesticChampion: {
    name: '국내 챔피언',
    description: '국내 선수권 우승',
    xp: 300
  },

  juniorRepresentative: {
    name: '국가를 대표하다',
    description: '청소년 대표 선발',
    xp: 300
  },

  developmentTeam: {
    name: '새로운 도전',
    description: '국가대표 후보팀 선발',
    xp: 400
  },

  nationalTeam: {
    name: '국가대표의 꿈',
    description: '국가대표 선발',
    xp: 500
  },

  internationalDebut: {
    name: '세계로 향하다',
    description: '첫 국제대회 참가',
    xp: 200
  },

  internationalMedal: {
    name: '국제무대의 시상대',
    description: '국제대회 메달 획득',
    xp: 400
  },

  worldCupWin: {
    name: 'WORLD CUP WINNER',
    description: '월드컵 경기 우승',
    xp: 700
  },

  worldChampion: {
    name: 'WORLD CHAMPION',
    description: '세계선수권 우승',
    xp: 1000
  },

  winterChampion: {
    name: 'WINTER GAMES CHAMPION',
    description: '세계 동계 스포츠 대회 우승',
    xp: 1500
  },

  veteran: {
    name: '베테랑',
    description: '공식 경기 100회 완주',
    xp: 500
  },

  tenWins: {
    name: '10 WINS',
    description: '공식 경기 10회 우승',
    xp: 500
  },

  fiftyWins: {
    name: '50 WINS',
    description: '공식 경기 50회 우승',
    xp: 1500
  },

  perfectRhythm: {
    name: 'PERFECT RHYTHM',
    description: '리듬 챌린지 전 라운드 PERFECT',
    xp: 100
  },

  legend: {
    name: 'LEGEND',
    description: '레전드 커리어 등급 달성',
    xp: 2000
  },

  nextChapter: {
    name: '두 번째 커리어',
    description: '은퇴 후 새로운 직업 선택',
    xp: 100
  }

});


/* =========================================================
   09. UTILITIES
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

  return Number.isFinite(n) ? n : fallback;
};

const copy = value =>
  JSON.parse(JSON.stringify(value));

const text = (value, max = 100) =>
  String(value ?? '').trim().slice(0, max);

const own = (object, key) =>
  Object.hasOwn(object, key);

function boundedPush(array, value, maximum) {

  array.push(value);

  if (array.length > maximum) {

    array.splice(0, array.length - maximum);
  }
}

function normalizeCountry(country) {

  const code = String(country || 'KOR').toUpperCase();

  return own(CAREER_COUNTRIES, code)
    ? code
    : 'KOR';
}

function normalizeGender(value) {

  return ['female', 'women', 'f'].includes(
    String(value || '').toLowerCase()
  )
    ? 'female'
    : 'male';
}

function normalizeSeason(value, fallback = 2027) {

  const match = String(value ?? '').match(/^\d{4}/);

  return match

    ? Math.round(clamp(Number(match[0]), 1900, 2200))

    : fallback;
}

function createId(prefix = 'bwp') {

  const randomId =
    globalThis.crypto?.randomUUID?.() ||

    `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;

  return `${prefix}-${randomId}`;
}

function safeCall(callback, ...args) {

  if (typeof callback !== 'function') {
    return undefined;
  }

  try {

    return callback(...args);

  } catch (error) {

    console.warn('[BWP CAREER]', error);

    return undefined;
  }
}

export function getCareerAgeGroup(age) {

  if (age <= 15) return 'youth';

  if (age <= 20) return 'junior';

  return 'senior';
}

function getTierOrder(tier) {

  return CAREER_TIERS[tier]?.order ?? 0;
}

function isInternational(level) {

  return ![
    'regional',
    'domestic',
    'selection'
  ].includes(level);
}


/* =========================================================
   10. NATIONAL DOMESTIC COMPETITION GENERATOR

   Every country has its own domestic championship,
   domestic cup, regional league and selection event.
========================================================= */

export function createDomesticCompetitions(
  countryCode,
  season = 2027,
  ageGroup = 'senior'
) {

  const country = normalizeCountry(countryCode);

  const nation = CAREER_COUNTRIES[country];

  const year = normalizeSeason(season);

  const group = own(CAREER_AGE_GROUPS, ageGroup)
    ? ageGroup
    : 'senior';

  const ageLabel = CAREER_AGE_GROUPS[group].name;

  const prefix = `${year}-${country}-${group}`;

  const make = (
    suffix,
    name,
    level,
    month,
    format,
    options = {}
  ) => ({

    id: `${prefix}-${suffix}`,

    seriesId: `${country}-${group}-${suffix}`,

    name,

    country,

    hostCountry: country,

    season: year,

    month,

    ageGroup: group,

    level,

    format,

    domestic: true,

    selectionEvent: false,

    championship: false,

    competitorCount: 16,

    gameRules: true,

    ...options
  });

  const competitions = [

    make(

      'regional-opening',

      `${nation.name} ${ageLabel} 지역 리그 개막전`,

      'regional',

      11,

      'sprint',

      {
        competitorCount: 12
      }
    ),

    make(

      'national-cup-1',

      `${nation.name} ${ageLabel} 국내컵 1차`,

      'domestic',

      12,

      'sprint'
    ),

    make(

      'national-cup-2',

      `${nation.name} ${ageLabel} 국내컵 2차`,

      'domestic',

      1,

      'individual'
    ),

    make(

      'national-championship',

      `${nation.name} ${ageLabel} 전국선수권`,

      'domestic',

      1,

      'massStart',

      {
        championship: true,

        competitorCount: 20
      }
    ),

    make(

      'national-selection',

      `${nation.name} ${ageLabel} 대표팀 선발전`,

      'selection',

      2,

      'individual',

      {
        selectionEvent: true,

        competitorCount: 20
      }
    ),

    make(

      'national-cup-final',

      `${nation.name} ${ageLabel} 국내컵 파이널`,

      'domestic',

      3,

      'massStart'
    )

  ];

  if (country === 'KOR') {

    competitions.splice(

      3,

      0,

      make(

        'korea-winter-festival',

        `대한민국 ${ageLabel} 전국동계 스포츠대회`,

        'domestic',

        2,

        'sprint',

        {
          championship: true,

          competitorCount: 20
        }
      ),

      make(

        'korea-federation-cup',

        `대한민국 ${ageLabel} 연맹컵`,

        'domestic',

        1,

        'individual'
      )
    );
  }

  const monthOrder = month =>
    month >= 10 ? month - 10 : month + 2;

  return competitions.sort(

    (a, b) => monthOrder(a.month) - monthOrder(b.month)
  );
}


/* =========================================================
   11. INTERNATIONAL COMPETITION GENERATOR
========================================================= */

export function createInternationalCompetitions(
  countryCode,
  season = 2027
) {

  const country = normalizeCountry(countryCode);

  const nation = CAREER_COUNTRIES[country];

  const year = normalizeSeason(season);

  const make = (
    id,
    name,
    level,
    ageGroup,
    month,
    format,
    minimumTier,
    extra = {}
  ) => ({

    id: `${year}-${id}`,

    seriesId: id,

    name,

    season: year,

    month,

    level,

    ageGroup,

    format,

    minimumTier,

    domestic: false,

    championship: false,

    competitorCount: 24,

    gameRules: true,

    ...extra
  });

  const competitions = [

    make(
      `youth-${nation.continent}`,
      `${nation.continent} 유소년 챔피언십`,
      'continental',
      'youth',
      2,
      'sprint',
      'youthNational',
      {
        championship: true,
        continent: nation.continent
      }
    ),

    make(
      'junior-cup-1',
      'BWP 국제 주니어컵 1차',
      'juniorCup',
      'junior',
      12,
      'sprint',
      'juniorNational'
    ),

    make(
      'junior-cup-2',
      'BWP 국제 주니어컵 2차',
      'juniorCup',
      'junior',
      1,
      'individual',
      'juniorNational'
    ),

    make(
      `junior-${nation.continent}`,
      `${nation.continent} 주니어 선수권`,
      'continental',
      'junior',
      2,
      'massStart',
      'juniorNational',
      {
        championship: true,
        continent: nation.continent
      }
    ),

    make(
      'junior-world-championship',
      'BWP 세계 주니어 선수권',
      'juniorCup',
      'junior',
      3,
      'massStart',
      'juniorNational',
      {
        championship: true,
        competitorCount: 32
      }
    ),

    make(
      'international-cup-1',
      'BWP 국제컵 1차',
      'internationalCup',
      'senior',
      12,
      'sprint',
      'development'
    ),

    make(
      'international-cup-2',
      'BWP 국제컵 2차',
      'internationalCup',
      'senior',
      1,
      'individual',
      'development'
    ),

    make(
      'world-cup-1',
      'BWP WORLD CUP 1',
      'worldCup',
      'senior',
      12,
      'sprint',
      'national',
      {
        competitorCount: 32
      }
    ),

    make(
      'world-cup-2',
      'BWP WORLD CUP 2',
      'worldCup',
      'senior',
      1,
      'massStart',
      'national',
      {
        competitorCount: 32
      }
    ),

    make(
      'world-cup-3',
      'BWP WORLD CUP 3',
      'worldCup',
      'senior',
      2,
      'individual',
      'national',
      {
        competitorCount: 40
      }
    ),

    make(
      'world-cup-final',
      'BWP WORLD CUP FINAL',
      'worldCup',
      'senior',
      3,
      'massStart',
      'national',
      {
        competitorCount: 40
      }
    ),

    make(
      'world-championship',
      'BWP WORLD CHAMPIONSHIP',
      'worldChampionship',
      'senior',
      2,
      'massStart',
      'national',
      {
        championship: true,
        competitorCount: 40,
        minimumWorldPoints: 100
      }
    )

  ];

  if (year % 4 === 2) {

    competitions.push(

      make(

        'winter-games',

        'BWP GLOBAL WINTER GAMES',

        'winterGames',

        'senior',

        2,

        'massStart',

        'national',

        {

          championship: true,

          competitorCount: 48,

          minimumWorldPoints: 200
        }
      )
    );
  }

  return competitions;
}


/* =========================================================
   12. ATTRIBUTE DEVELOPMENT
========================================================= */

export class CareerAttributeEngine {

  constructor(values = {}, base = 60) {

    this.values = {};

    for (const key of Object.keys(CAREER_ATTRIBUTES)) {

      this.values[key] = Math.round(

        clamp(

          finite(values[key], base),

          30,

          CAREER_CONFIG.maximumAttribute
        )
      );
    }
  }

  getOverall() {

    let total = 0;

    for (const [key, weight] of Object.entries(
      ATTRIBUTE_WEIGHTS
    )) {

      total += this.values[key] * weight;
    }

    return Math.round(total);
  }

  upgrade(key, points = 1) {

    if (!own(this.values, key)) return 0;

    const amount = Math.floor(

      clamp(points, 0, 20)
    );

    const before = this.values[key];

    this.values[key] = Math.min(

      CAREER_CONFIG.maximumAttribute,

      before + amount
    );

    return this.values[key] - before;
  }

  getState() {

    return { ...this.values };
  }

  getRadarData() {

    return [

      {
        name: '스피드',
        value: this.values.speed
      },

      {
        name: '지구력',
        value: this.values.endurance
      },

      {
        name: '기술',
        value: this.values.technique
      },

      {
        name: '경기 운영',
        value: this.values.raceIntelligence
      },

      {
        name: '안정성',
        value: this.values.consistency
      },

      {
        name: '적응력',
        value: this.values.adaptability
      }
    ];
  }

}


/* =========================================================
   13. EXPERIENCE & LEVEL
========================================================= */

export function getCareerLevelThreshold(level) {

  const n = Math.max(

    1,

    Math.floor(finite(level, 1))
  );

  return Math.round(

    120 * (n - 1) ** 1.65
  );
}


export function calculateCareerLevel(experience) {

  const xp = Math.max(0, finite(experience));

  let level = 1;

  while (

    level < CAREER_CONFIG.maximumLevel &&

    xp >= getCareerLevelThreshold(level + 1)

  ) {

    level++;
  }

  return level;
}


/* =========================================================
   14. NATIONAL TEAM SELECTION

   Fictional selection rules, not actual regulations.
========================================================= */

export class NationalSelectionEngine {

  constructor(career) {

    this.career = career;
  }

  getRequirements(countryCode, ageGroup) {

    const country = CAREER_COUNTRIES[
      normalizeCountry(countryCode)
    ];

    const difficulty = Math.round(

      (country.gameLeagueRating - 70) * 0.35
    );

    return {

      regional: {

        minimumOverall: 45,

        minimumDomesticPoints: 60,

        maximumTrialRank: null
      },

      youthNational: {

        minimumOverall: 56 + difficulty,

        minimumDomesticPoints: 120,

        maximumTrialRank: 5
      },

      juniorNational: {

        minimumOverall: 62 + difficulty,

        minimumDomesticPoints: 180,

        maximumTrialRank: 4
      },

      development: {

        minimumOverall: 68 + difficulty,

        minimumDomesticPoints: 220,

        maximumTrialRank: 5
      },

      national: {

        minimumOverall: 76 + difficulty,

        minimumDomesticPoints: 260,

        minimumInternationalPoints: 120,

        maximumTrialRank: 3
      },

      ageGroup,

      country: country.code,

      gameRules: true
    };
  }

  evaluate() {

    const career = this.career;

    if (!career.profile || career.profile.retired) {

      return null;
    }

    const profile = career.profile;

    const stats = career.seasonStats;

    const group = getCareerAgeGroup(profile.age);

    const requirements = this.getRequirements(

      profile.country,

      group
    );

    const overall = career.attributes.getOverall();

    const currentTrial = stats.bestSelectionRank;

    const eligible = requirement => {

      if (overall < requirement.minimumOverall) {

        return false;
      }

      if (

        stats.domesticPoints <
        requirement.minimumDomesticPoints

      ) return false;

      if (

        requirement.maximumTrialRank !== null &&

        (

          !Number.isInteger(currentTrial) ||

          currentTrial > requirement.maximumTrialRank

        )

      ) return false;

      if (

        stats.internationalPoints <

        (requirement.minimumInternationalPoints || 0)

      ) return false;

      return true;
    };

    let proposedTier = 'club';

    if (eligible(requirements.regional)) {

      proposedTier = 'regional';
    }

    if (

      group === 'youth' &&

      eligible(requirements.youthNational)

    ) {

      proposedTier = 'youthNational';
    }

    if (

      group === 'junior' &&

      eligible(requirements.juniorNational)

    ) {

      proposedTier = 'juniorNational';
    }

    if (

      profile.age >= 19 &&

      eligible(requirements.development)

    ) {

      proposedTier = 'development';
    }

    if (

      profile.age >= 21 &&

      eligible(requirements.national)

    ) {

      proposedTier = 'national';
    }

    if (

      getTierOrder(profile.tier) >=
        getTierOrder('national') &&

      career.stats.worldCupWins >= 3 &&

      overall >= 88

    ) {

      proposedTier = 'worldElite';
    }

    if (

      career.stats.wins >= 50 &&

      career.stats.worldTitles >= 3 &&

      career.stats.winterTitles >= 1

    ) {

      proposedTier = 'legend';
    }

    return {

      country: profile.country,

      ageGroup: group,

      currentTier: profile.tier,

      proposedTier,

      overall,

      domesticPoints: stats.domesticPoints,

      internationalPoints: stats.internationalPoints,

      trialRank: currentTrial,

      requirements: copy(requirements),

      promotionAvailable:

        getTierOrder(proposedTier) >
        getTierOrder(profile.tier),

      gameRules: true
    };
  }

}


/* =========================================================
   15. STATISTICS FACTORIES
========================================================= */

function createCareerStatistics() {

  return {

    starts: 0,

    finishes: 0,

    wins: 0,

    podiums: 0,

    top10: 0,

    dnfs: 0,

    domesticWins: 0,

    internationalWins: 0,

    worldCupWins: 0,

    worldTitles: 0,

    winterTitles: 0,

    gold: 0,

    silver: 0,

    bronze: 0,

    totalDistance: 0,

    totalRaceTime: 0,

    totalPenalty: 0,

    rhythmAttempts: 0,

    rhythmSuccesses: 0,

    rhythmPerfects: 0,

    bestRank: null
  };
}


function createSeasonStatistics() {

  return {

    starts: 0,

    finishes: 0,

    wins: 0,

    podiums: 0,

    domesticPoints: 0,

    internationalPoints: 0,

    worldPoints: 0,

    bestSelectionRank: null,

    gold: 0,

    silver: 0,

    bronze: 0
  };
}


/* =========================================================
   16. MAIN CAREER CONTROLLER
========================================================= */

export class BWPCareer {

  constructor(options = {}) {

    this.api = options.api || null;

    this.race = null;

    this.world = options.world || null;

    this.player = options.player || null;

    this.life = options.life || null;

    this.skiing = options.skiing || null;

    this.raceAI = options.raceAI || null;

    this.timing = options.timing || null;

    this.arcade = options.arcade || null;

    this.npcManager = options.npcManager || null;

    this.saveManager = options.saveManager || null;

    this.slotId = options.slotId || null;

    this.saveAdapter = options.saveAdapter || null;

    this.brandAdapter = options.brandAdapter || null;

    this.profile = null;

    this.attributes = new CareerAttributeEngine();

    this.stats = createCareerStatistics();

    this.seasonStats = createSeasonStatistics();

    this.selection = new NationalSelectionEngine(this);

    this.medals = [];

    this.trophies = [];

    this.achievements = [];

    this.raceHistory = [];

    this.seasonHistory = [];

    this.careerHistory = [];

    this.news = [];

    this.processedRaceIds = new Set();

    this.completedCompetitions = new Set();

    this.activeCompetition = null;

    this.pendingCompetition = null;

    this.saveRevision = 0;

    this.savedRevision = 0;

    this.saveTimer = null;

    this.savePromise = null;

    this.lastSaveError = null;

    this.autoSave = options.autoSave !== false;

    this.allowExternalResults =
      options.allowExternalResults === true;

    this.disposed = false;

    this.initialized = false;

    this.originalRaceMethods = null;

    this.abortController = new AbortController();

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

        'bwp:race:race-finished',

        event => {

          const results = event.detail?.results;

          if (!results) return;

          if (

            this.race &&

            this.race.id !== results.raceId

          ) return;

          this.recordRaceResult(results);
        },

        { signal }
      );

      document.addEventListener(

        'bwp:race:race-cancelled',

        event => {

          if (

            event.detail?.raceId ===

            this.activeCompetition?.raceId

          ) {

            this.activeCompetition = null;

            this.markDirty();
          }
        },

        { signal }
      );

      globalThis.addEventListener?.(

        'pagehide',

        () => {

          void this.flushSave();
        },

        { signal }
      );
    }

    this.initialized = true;

    return this;
  }


  /* =======================================================
     18. RACE ENGINE CONNECTION
  ======================================================= */

  attachRace(race) {

    if (!race || this.disposed) return false;

    if (this.race === race) return true;

    this.detachRace();

    this.race = race;

    this.world = race.world || this.world;

    this.player = race.player || this.player;

    this.life = race.life || this.life;

    this.skiing = race.skiing || this.skiing;

    this.raceAI = race.raceAI || this.raceAI;

    this.timing = race.timing || this.timing;

    this.arcade = race.rhythm || this.arcade;

    this.npcManager =
      race.npcManager || this.npcManager;

    const original = race.onResult;

    const manager = this;

    const wrapped = function (result) {

      safeCall(

        original?.bind(race),

        result
      );

      manager.recordRaceResult(result);
    };

    race.onResult = wrapped;

    this.originalRaceMethods = {

      original,

      wrapped
    };

    return true;
  }

  detachRace() {

    if (!this.race) return;

    const methods = this.originalRaceMethods;

    if (

      methods &&

      this.race.onResult === methods.wrapped

    ) {

      this.race.onResult = methods.original;
    }

    this.originalRaceMethods = null;

    this.race = null;
  }


  /* =======================================================
     19. ATHLETE CREATION
  ======================================================= */

  createAthlete(options = {}) {

    if (this.race?.isActive?.()) {

      return null;
    }

    if (this.profile && options.replace !== true) {

      return null;
    }

    const country = normalizeCountry(options.country);

    const nation = CAREER_COUNTRIES[country];

    const age = Math.round(

      clamp(

        finite(options.age, 16),

        CAREER_CONFIG.minimumAge,

        CAREER_CONFIG.maximumStartingAge
      )
    );

    const season = normalizeSeason(options.season);

    const mode = options.mode === 'pro-career'
      ? 'pro-career'
      : 'my-career';

    const startingOverall =

      mode === 'pro-career'

        ? 75

        : age <= 15

          ? 48

          : age <= 20

            ? 56

            : 62;

    this.resetCareerData();

    this.profile = {

      id: createId('career-athlete'),

      name: text(options.name || 'PLAYER', 60),

      country,

      gender: normalizeGender(options.gender),

      age,

      ageGroup: getCareerAgeGroup(age),

      careerStartYear: season,

      currentYear: season,

      mode,

      profession: 'athlete',

      tier: 'club',

      team: text(

        options.team ||

        `${nation.name} 스포츠클럽`,

        80
      ),

      school: text(options.school, 80),

      experience: 0,

      level: 1,

      skillPoints: 0,

      reputation: 0,

      popularity: 0,

      retired: false,

      retirementYear: null,

      createdAt: new Date().toISOString()
    };

    this.attributes = new CareerAttributeEngine(

      {},

      startingOverall
    );

    this.recordCareerEvent(

      'career-created',

      {

        name: this.profile.name,

        country,

        age,

        season
      }
    );

    this.addNews(

      '선수 커리어 시작',

      `${this.profile.name} 선수가 ${nation.name}에서 데뷔합니다.`

    );

    this.syncPlayer();

    this.markDirty();

    this.emit('career-created', {

      athlete: this.getProfile()
    });

    return this.getProfile();
  }


  /* =======================================================
     20. PLAYER PROFILE SYNCHRONIZATION
  ======================================================= */

  syncPlayer() {

    if (!this.profile) return false;

    const player = this.race?.player || this.player;

    if (!player) return false;

    safeCall(

      player.setProfile?.bind(player),

      {

        id: this.profile.id,

        name: this.profile.name,

        country: this.profile.country,

        gender: this.profile.gender,

        season:

          `${this.profile.currentYear}-` +

          `${this.profile.currentYear + 1}`
      }
    );

    return true;
  }


  getProfile() {

    if (!this.profile) return null;

    return {

      ...copy(this.profile),

      ageGroup:

        getCareerAgeGroup(this.profile.age),

      ageGroupName:

        CAREER_AGE_GROUPS[
          getCareerAgeGroup(this.profile.age)
        ].name,

      countryName:

        CAREER_COUNTRIES[this.profile.country].name,

      tierName:

        CAREER_TIERS[this.profile.tier].name,

      overall:

        this.attributes.getOverall(),

      attributes:

        this.attributes.getState()
    };
  }


  /* =======================================================
     21. TEAM MANAGEMENT
  ======================================================= */

  changeTeam(team) {

    if (

      !this.profile ||

      this.profile.retired ||

      this.race?.isActive?.()

    ) return false;

    const next = text(team, 80);

    if (!next || next === this.profile.team) {

      return false;
    }

    const previous = this.profile.team;

    this.profile.team = next;

    this.recordCareerEvent(

      'team-transfer',

      {
        previous,
        team: next
      }
    );

    this.addNews(

      '소속팀 이적',

      `${this.profile.name}: ${previous} → ${next}`

    );

    this.markDirty();

    return true;
  }


  /* =======================================================
     22. NATIONAL LEAGUE CALENDAR
  ======================================================= */

  getDomesticCompetitions(country = null) {

    if (!this.profile) return [];

    return createDomesticCompetitions(

      country || this.profile.country,

      this.profile.currentYear,

      getCareerAgeGroup(this.profile.age)
    );
  }

  getInternationalCompetitions() {

    if (!this.profile) return [];

    return createInternationalCompetitions(

      this.profile.country,

      this.profile.currentYear
    );
  }

  getCompetitionCalendar(options = {}) {

    if (!this.profile) return [];

    let competitions = [

      ...this.getDomesticCompetitions(),

      ...this.getInternationalCompetitions()
    ];

    if (this.profile.age >= 19 && this.profile.age <= 20) {

      competitions.push(

        ...createDomesticCompetitions(

          this.profile.country,

          this.profile.currentYear,

          'senior'
        )
      );
    }

    const calendar = competitions.map(event => ({

      ...event,

      completed:

        this.completedCompetitions.has(event.id),

      eligibility:

        this.getEligibility(event)
    }));

    const monthOrder = month =>
      month >= 10 ? month - 10 : month + 2;

    calendar.sort(

      (a, b) =>

        monthOrder(a.month) -

        monthOrder(b.month)
    );

    return options.availableOnly

      ? calendar.filter(row => row.eligibility.allowed)

      : calendar;
  }

  getCompetition(id) {

    return this.getCompetitionCalendar()

      .find(event => event.id === id) || null;
  }


  /* =======================================================
     23. COMPETITION ELIGIBILITY
  ======================================================= */

  getEligibility(event) {

    const reasons = [];

    const profile = this.profile;

    if (!profile || !event) {

      return {

        allowed: false,

        reasons: ['선수를 먼저 생성하세요.']
      };
    }

    if (profile.retired || profile.profession !== 'athlete') {

      reasons.push('현재 선수 커리어가 아닙니다.');
    }

    if (event.season !== profile.currentYear) {

      reasons.push('현재 시즌의 대회가 아닙니다.');
    }

    if (

      this.completedCompetitions.has(event.id)

    ) {

      reasons.push('이미 참가한 대회입니다.');
    }

    if (

      event.domestic &&

      event.country !== profile.country

    ) {

      reasons.push('선택한 국가의 국내대회만 참가할 수 있습니다.');
    }

    const group = getCareerAgeGroup(profile.age);

    const seniorChallenge =

      profile.age >= 19 &&

      event.ageGroup === 'senior' &&

      group === 'junior' &&

      (

        event.domestic ||

        getTierOrder(profile.tier) >=
          getTierOrder('development')

      );

    if (

      event.ageGroup !== group &&

      !seniorChallenge

    ) {

      reasons.push('참가 연령 구분이 다릅니다.');
    }

    if (

      event.minimumTier &&

      getTierOrder(profile.tier) <
        getTierOrder(event.minimumTier)

    ) {

      reasons.push(

        `${CAREER_TIERS[event.minimumTier].name} 등급 필요`
      );
    }

    if (

      event.minimumWorldPoints &&

      this.seasonStats.worldPoints <
        event.minimumWorldPoints

    ) {

      reasons.push(

        `월드 포인트 ${event.minimumWorldPoints}점 필요`
      );
    }

    return {

      allowed: reasons.length === 0,

      reasons,

      gameRules: true
    };
  }


  /* =======================================================
     24. NATIONAL & INTERNATIONAL OPPONENT ROSTERS
  ======================================================= */

  createCompetitionRoster(event) {

    const ai = this.race?.raceAI || this.raceAI;

    const count = Math.max(

      0,

      Math.min(47, event.competitorCount - 1)
    );

    const country = this.profile.country;

    const gender = this.profile.gender;

    let countries = Object.keys(AI_COUNTRIES);

    if (event.domestic) {

      countries = [country];

    } else if (event.continent) {

      countries = countries.filter(code =>

        CAREER_COUNTRIES[code]?.continent ===
          event.continent
      );
    }

    const roster = [];

    const usedIds = new Set();

    const add = row => {

      if (

        !row ||

        !row.id ||

        usedIds.has(row.id) ||

        row.id === this.profile.id ||

        !countries.includes(row.country)

      ) return;

      usedIds.add(row.id);

      roster.push({

        ...row,

        gender,

        player: false
      });
    };

    /*
       Senior competitions can use the persistent
       world athlete database from race-ai.js.
    */

    if (

      event.ageGroup === 'senior' &&

      typeof ai?.createRaceRoster === 'function'

    ) {

      const supplied = ai.createRaceRoster({

        count,

        format: event.format,

        countries,

        gender,

        playerCountry: country,

        playerId: this.profile.id
      });

      for (const row of supplied) {

        add(row);
      }
    }

    /*
       Fictional youth and junior opponents, or
       supplemental domestic competitors.

       These profiles do not represent real people.
    */

    for (

      let index = 0;

      roster.length < count;

      index++

    ) {

      const code = countries[

        index % Math.max(1, countries.length)

      ] || country;

      const nation = CAREER_COUNTRIES[code];

      const base =

        event.ageGroup === 'youth'

          ? 50

          : event.ageGroup === 'junior'

            ? 61

            : nation.gameLeagueRating;

      const rating = Math.round(

        clamp(

          base + Math.sin(index * 2.7) * 8,

          35,

          98
        )
      );

      const name =

        `${nation.englishName} ${event.ageGroup.toUpperCase()} ${index + 1}`;

      const id =

        `bwp-${event.ageGroup}-${code}-${gender}-${index + 1}`;

      add({

        id,

        name,

        country: code,

        gender,

        rating,

        profile: {

          id,

          name,

          country: code,

          gender
        }
      });
    }

    return roster.slice(0, count);
  }


  /* =======================================================
     25. START CAREER COMPETITION
  ======================================================= */

  startCompetition(competitionId, options = {}) {

    if (

      !this.profile ||

      !this.race ||

      this.race.isActive?.() ||

      this.activeCompetition

    ) return false;

    const event = this.getCompetition(competitionId);

    if (!event) return false;

    const eligibility = this.getEligibility(event);

    if (!eligibility.allowed) {

      this.notify(

        eligibility.reasons.join(' / '),

        'warning'
      );

      return false;
    }

    const raceId = createId('career-race');

    this.activeCompetition = {

      ...copy(event),

      raceId,

      startedAt: new Date().toISOString()
    };

    this.syncPlayer();

    try {

      const started = this.race.prepare({

        ...options,

        id: raceId,

        format: event.format,

        eventName: event.name,

        season:

          `${this.profile.currentYear}-` +

          `${this.profile.currentYear + 1}`,

        competitorCount: event.competitorCount,

        roster: this.createCompetitionRoster(event),

        playerName: this.profile.name,

        playerRating: this.attributes.getOverall(),

        gender: this.profile.gender,

        countries:

          event.domestic

            ? [this.profile.country]

            : undefined,

        rewardEnabled: true
      });

      if (!started) {

        this.activeCompetition = null;

        return false;
      }

      this.markDirty();

      this.emit('competition-started', {

        competition: copy(this.activeCompetition)
      });

      return true;

    } catch (error) {

      this.activeCompetition = null;

      this.notify('경기를 시작하지 못했습니다.', 'error');

      console.error('[BWP CAREER]', error);

      return false;
    }
  }


  /* =======================================================
     26. EXPERIENCE SYSTEM
  ======================================================= */

  addExperience(amount, reason = 'career') {

    if (!this.profile) return 0;

    const xp = Math.round(

      clamp(amount, 0, 10000)
    );

    const oldLevel = this.profile.level;

    this.profile.experience += xp;

    this.profile.level = calculateCareerLevel(

      this.profile.experience
    );

    const gainedLevels =

      this.profile.level - oldLevel;

    if (gainedLevels > 0) {

      this.profile.skillPoints += gainedLevels * 3;

      this.emit('level-up', {

        previousLevel: oldLevel,

        level: this.profile.level,

        skillPoints: this.profile.skillPoints
      });

      this.notify(

        `LEVEL UP! ${this.profile.level}레벨`,

        'success'
      );
    }

    this.emit('experience-gained', {

      experience: xp,

      reason,

      total: this.profile.experience
    });

    this.markDirty();

    return xp;
  }

  upgradeAttribute(attribute, points = 1) {

    if (!this.profile) return false;

    if (!own(CAREER_ATTRIBUTES, attribute)) {

      return false;
    }

    if (this.race?.isActive?.()) return false;

    const available = this.profile.skillPoints;

    const amount = Math.min(

      available,

      Math.floor(clamp(points, 0, 20))
    );

    if (amount <= 0) return false;

    const used = this.attributes.upgrade(

      attribute,

      amount
    );

    if (!used) return false;

    this.profile.skillPoints -= used;

    this.markDirty();

    this.emit('attribute-upgraded', {

      attribute,

      value: this.attributes.values[attribute],

      overall: this.attributes.getOverall()
    });

    return true;
  }


  /* =======================================================
     27. RACE POINTS
========================================================= */

  calculateRacePoints(rank, level) {

    if (!Number.isInteger(rank) || rank < 1) {

      return 0;
    }

    const prestige =

      CAREER_COMPETITION_LEVELS[level]?.prestige || 1;

    const basic = Math.max(

      0,

      100 - (rank - 1) * 4
    );

    return Math.round(basic * prestige);
  }


  /* =======================================================
     28. RACE RESULT PROCESSING
========================================================= */

  recordRaceResult(results = {}) {

    if (!this.profile || this.profile.retired) {

      return false;
    }

    const raceId = String(

      results.raceId || results.id || ''
    );

    if (

      !raceId ||

      this.processedRaceIds.has(raceId)

    ) return false;

    const player =

      results.player ||

      results.rows?.find(row => row.player);

    if (!player) return false;

    if (player.id !== this.profile.id) {

      return false;
    }

    const competition = this.activeCompetition;

    const matchesCompetition =

      competition?.raceId === raceId;

    if (

      !matchesCompetition &&

      !this.allowExternalResults

    ) {

      return false;
    }

    const training = results.format === 'training';

    const event = matchesCompetition

      ? competition

      : {

          id: raceId,

          name: results.eventName || '자유 경기',

          level: 'domestic',

          domestic: true,

          championship: false,

          selectionEvent: false,

          external: true
        };

    this.processedRaceIds.add(raceId);

    while (

      this.processedRaceIds.size >
        CAREER_CONFIG.maxProcessedRaces

    ) {

      this.processedRaceIds.delete(

        this.processedRaceIds.values().next().value
      );
    }

    const finished =

      player.status === 'finished' &&

      Number.isInteger(player.rank);

    const rank = finished ? player.rank : null;

    const record = {

      raceId,

      competitionId: event.id,

      eventName: event.name,

      season: this.profile.currentYear,

      country: this.profile.country,

      ageGroup: getCareerAgeGroup(this.profile.age),

      level: event.level,

      format: results.format,

      courseId: results.courseId || null,

      courseName: results.courseName || null,

      rank,

      status: player.status,

      finishTime:

        finite(player.finishTime, null),

      officialTime:

        finite(player.officialTime, null),

      penaltySeconds:

        Math.max(0, finite(player.penaltySeconds)),

      distance:

        Math.max(0, finite(player.distance)),

      completedAt:

        results.completedAt ||

        new Date().toISOString(),

      training,

      external: Boolean(event.external)
    };

    boundedPush(

      this.raceHistory,

      record,

      CAREER_CONFIG.maxRaceHistory
    );

    if (matchesCompetition) {

      this.completedCompetitions.add(event.id);

      this.activeCompetition = null;
    }

    if (training || event.external) {

      this.markDirty();

      return true;
    }

    this.stats.starts++;

    this.seasonStats.starts++;

    this.unlockAchievement('firstRace');

    if (!finished) {

      this.stats.dnfs++;

      this.addExperience(20, 'race-participation');

      this.markDirty();

      return true;
    }

    this.stats.finishes++;

    this.seasonStats.finishes++;

    this.stats.totalDistance += record.distance;

    this.stats.totalRaceTime +=

      finite(record.finishTime);

    this.stats.totalPenalty += record.penaltySeconds;

    this.stats.bestRank = this.stats.bestRank === null

      ? rank

      : Math.min(this.stats.bestRank, rank);

    if (rank <= 10) {

      this.stats.top10++;
    }

    const points = this.calculateRacePoints(

      rank,

      event.level
    );

    if (event.domestic) {

      this.seasonStats.domesticPoints += points;

    } else {

      this.seasonStats.internationalPoints += points;

      this.unlockAchievement('internationalDebut');
    }

    if (

      ['worldCup', 'worldChampionship', 'winterGames']

        .includes(event.level)

    ) {

      this.seasonStats.worldPoints += points;
    }

    if (event.selectionEvent) {

      const old = this.seasonStats.bestSelectionRank;

      this.seasonStats.bestSelectionRank = old === null

        ? rank

        : Math.min(old, rank);
    }

    if (rank === 1) {

      this.stats.wins++;

      this.seasonStats.wins++;

      if (event.domestic) {

        this.stats.domesticWins++;

      } else {

        this.stats.internationalWins++;
      }

      if (event.level === 'worldCup') {

        this.stats.worldCupWins++;

        this.unlockAchievement('worldCupWin');
      }

      if (event.level === 'worldChampionship') {

        this.stats.worldTitles++;

        this.unlockAchievement('worldChampion');
      }

      if (event.level === 'winterGames') {

        this.stats.winterTitles++;

        this.unlockAchievement('winterChampion');
      }

      if (event.domestic && event.championship) {

        this.unlockAchievement('domesticChampion');
      }

      if (event.championship) {

        this.addTrophy(event, record);
      }

      this.unlockAchievement('firstWin');
    }

    if (rank <= 3) {

      this.stats.podiums++;

      this.seasonStats.podiums++;

      this.awardMedal(event, record);

      this.unlockAchievement('firstMedal');

      if (isInternational(event.level)) {

        this.unlockAchievement('internationalMedal');
      }
    }

    for (const rhythm of player.rhythmResults || []) {

      this.stats.rhythmAttempts += Math.max(

        0,

        finite(rhythm.total)
      );

      this.stats.rhythmSuccesses += Math.max(

        0,

        finite(rhythm.correct)
      );

      this.stats.rhythmPerfects += Math.max(

        0,

        finite(rhythm.perfect)
      );

      if (

        rhythm.total > 0 &&

        rhythm.perfect === rhythm.total

      ) {

        this.unlockAchievement('perfectRhythm');
      }
    }

    const levelConfig =

      CAREER_COMPETITION_LEVELS[event.level];

    const experience =

      (levelConfig?.experience || 100) +

      Math.round(points * 0.75);

    this.addExperience(experience, 'race-result');

    this.profile.reputation = clamp(

      this.profile.reputation +

      points * 0.012,

      0,

      100
    );

    this.profile.popularity = clamp(

      this.profile.popularity +

      (

        rank === 1

          ? 2.5

          : rank <= 3

            ? 1.5

            : 0.3

      ) * (levelConfig?.prestige || 1),

      0,

      100
    );

    this.unlockAchievement('firstFinish');

    if (this.stats.finishes >= 100) {

      this.unlockAchievement('veteran');
    }

    if (this.stats.wins >= 10) {

      this.unlockAchievement('tenWins');
    }

    if (this.stats.wins >= 50) {

      this.unlockAchievement('fiftyWins');
    }

    this.evaluateSelection(true);

    /*
       Brand performance bonuses are already delivered
       by race.js through life.notifyCareerEvent().

       Do not issue another bonus here.
    */

    this.addNews(

      `${event.name} 경기 결과`,

      `${this.profile.name} 선수 ${rank}위 · ${points}포인트 획득`

    );

    this.markDirty();

    this.emit('career-race-recorded', {

      record: copy(record),

      points,

      experience,

      athlete: this.getProfile()
    });

    return true;
  }


  /* =======================================================
     29. MEDALS & TROPHIES
  ======================================================= */

  awardMedal(event, record) {

    const type =

      record.rank === 1

        ? 'gold'

        : record.rank === 2

          ? 'silver'

          : 'bronze';

    this.stats[type]++;

    this.seasonStats[type]++;

    const medal = {

      id: `${record.raceId}-${type}`,

      type,

      rank: record.rank,

      name: event.name,

      season: this.profile.currentYear,

      level: event.level,

      country: this.profile.country,

      raceId: record.raceId
    };

    boundedPush(this.medals, medal, 5000);

    this.emit('medal-awarded', copy(medal));

    return medal;
  }

  addTrophy(event, record) {

    const trophy = {

      id: `${record.raceId}-trophy`,

      name: `${event.name} 챔피언 트로피`,

      season: this.profile.currentYear,

      raceId: record.raceId,

      level: event.level
    };

    boundedPush(this.trophies, trophy, 1000);

    this.emit('trophy-awarded', copy(trophy));

    return trophy;
  }


  /* =======================================================
     30. ACHIEVEMENTS
  ======================================================= */

  unlockAchievement(id) {

    if (

      !this.profile ||

      !own(CAREER_ACHIEVEMENTS, id) ||

      this.achievements.some(row => row.id === id)

    ) return false;

    const achievement = {

      id,

      ...CAREER_ACHIEVEMENTS[id],

      season: this.profile.currentYear,

      unlockedAt: new Date().toISOString()
    };

    this.achievements.push(achievement);

    this.addExperience(

      achievement.xp,

      `achievement:${id}`
    );

    this.emit(

      'achievement-unlocked',

      copy(achievement)
    );

    return true;
  }

  getAchievements() {

    return Object.entries(CAREER_ACHIEVEMENTS)

      .map(([id, definition]) => ({

        id,

        ...definition,

        unlocked:

          this.achievements.some(row => row.id === id)
      }));
  }


  /* =======================================================
     31. NATIONAL TEAM PROMOTION
  ======================================================= */

  evaluateSelection(autoPromote = false) {

    const result = this.selection.evaluate();

    if (!result) return null;

    if (autoPromote && result.promotionAvailable) {

      this.promoteAthlete(result.proposedTier);
    }

    return result;
  }

  promoteAthlete(tier) {

    if (

      !this.profile ||

      !own(CAREER_TIERS, tier)

    ) return false;

    const evaluation = this.selection.evaluate();

    if (

      !evaluation ||

      getTierOrder(tier) >
        getTierOrder(evaluation.proposedTier) ||

      getTierOrder(tier) <=
        getTierOrder(this.profile.tier)

    ) return false;

    const previous = this.profile.tier;

    this.profile.tier = tier;

    const nation = CAREER_COUNTRIES[
      this.profile.country
    ];

    if (tier === 'youthNational') {

      this.profile.team = `${nation.name} 유소년 대표팀`;

    } else if (tier === 'juniorNational') {

      this.profile.team = nation.juniorTeam;

      this.unlockAchievement('juniorRepresentative');

    } else if (tier === 'development') {

      this.profile.team = nation.developmentTeam;

      this.unlockAchievement('developmentTeam');

    } else if (getTierOrder(tier) >= 5) {

      this.profile.team = nation.nationalTeam;

      this.unlockAchievement('nationalTeam');
    }

    if (tier === 'legend') {

      this.unlockAchievement('legend');
    }

    this.recordCareerEvent(

      'career-promotion',

      {
        previous,

        tier
      }
    );

    this.addNews(

      '대표팀 선발 및 커리어 승격',

      `${this.profile.name} 선수 · ${CAREER_TIERS[tier].name}`

    );

    safeCall(

      this.npcManager?.notifyCareerEvent?.bind(
        this.npcManager
      ),

      'teamSelected',

      {
        tier,

        team: this.profile.team
      }
    );

    this.markDirty();

    this.emit('career-promoted', {

      previous,

      tier,

      athlete: this.getProfile()
    });

    return true;
  }


  /* =======================================================
     32. BRAND CONTRACT CONNECTION

     life.js owns virtual contracts and equipment.
     Career.js does not create a duplicate economy.
========================================================= */

  getBrandContracts() {

    if (!this.profile) return [];

    const life = this.race?.life || this.life;

    if (typeof this.brandAdapter?.list === 'function') {

      return copy(

        safeCall(

          this.brandAdapter.list.bind(this.brandAdapter),

          this.profile.id

        ) || []
      );
    }

    const state = safeCall(

      life?.getState?.bind(life)
    );

    const contracts =

      state?.contracts ||

      state?.brandContracts ||

      life?.contracts;

    if (Array.isArray(contracts)) {

      return copy(contracts);
    }

    if (Array.isArray(contracts?.active)) {

      return copy(contracts.active);
    }

    if (Array.isArray(contracts?.contracts)) {

      return copy(contracts.contracts);
    }

    return [];
  }

  getBrandTransferMarket(brand = null) {

    const ai = this.race?.raceAI || this.raceAI;

    return {

      brand,

      history: safeCall(

        ai?.getTransferHistory?.bind(ai)

      ) || [],

      athletes: brand

        ? safeCall(

            ai?.getBrandRoster?.bind(ai),

            brand

          ) || []

        : []
    };
  }

  openBrandCenter() {

    if (

      !this.profile ||

      this.race?.isActive?.()

    ) return false;

    const life = this.race?.life || this.life;

    if (!life) return false;

    const locationId =

      this.world?.getLocation?.('brand-center')

        ? 'brand-center'

        : 'equipment-shop';

    const result = safeCall(

      life.enterFacility?.bind(life),

      locationId
    );

    this.emit('brand-center-requested', {

      athleteId: this.profile.id,

      locationId,

      entered: result === true
    });

    return result === true;
  }

  async requestBrandAction(action, payload = {}) {

    /*
       Optional adapter for the final unified
       fictional brand contract catalog.
    */

    const allowed = [

      'negotiate',

      'accept',

      'renew',

      'terminate',

      'transfer',

      'equipment-test'
    ];

    if (

      !allowed.includes(action) ||

      !this.profile ||

      this.race?.isActive?.()

    ) return false;

    if (typeof this.brandAdapter?.execute !== 'function') {

      this.emit('brand-action-requested', {

        action,

        payload: copy(payload)
      });

      return false;
    }

    const result = await this.brandAdapter.execute({

      action,

      athleteId: this.profile.id,

      payload: copy(payload)
    });

    if (result !== false) {

      this.markDirty();
    }

    return result;
  }


  /* =======================================================
     33. RIVALRY CONNECTION
  ======================================================= */

  getRivals() {

    if (!this.profile) return [];

    const ai = this.race?.raceAI || this.raceAI;

    return safeCall(

      ai?.getRivals?.bind(ai),

      this.profile.id

    ) || [];
  }

  getMainRival() {

    return this.getRivals()[0] || null;
  }


  /* =======================================================
     34. NATIONAL & WORLD RANKINGS
========================================================= */

  getDomesticRanking() {

    if (!this.profile) return [];

    const ai = this.race?.raceAI || this.raceAI;

    const ranking = safeCall(

      ai?.getWorldRanking?.bind(ai),

      {

        country: this.profile.country,

        gender: this.profile.gender
      }

    ) || [];

    /*
       Existing AI points are global game ranking data.
       Do not mislabel them as domestic-only points.
       Domestic results are tracked separately below.
    */

    return {

      country: this.profile.country,

      playerDomesticPoints:
        this.seasonStats.domesticPoints,

      playerDomesticRank: null,

      nationalAthleteRatings: ranking.map(row => ({

        id: row.id,

        name: row.name,

        country: row.country,

        overall: row.overall
      })),

      domesticResults: this.raceHistory.filter(row =>

        ['regional', 'domestic', 'selection']
          .includes(row.level)
      )
    };
  }

  getWorldRanking() {

    if (!this.profile) return [];

    const ai = this.race?.raceAI || this.raceAI;

    return safeCall(

      ai?.getWorldRanking?.bind(ai),

      {
        gender: this.profile.gender
      }

    ) || [];
  }


  /* =======================================================
     35. SEASON TRANSITION
  ======================================================= */

  advanceSeason() {

    if (

      !this.profile ||

      this.race?.isActive?.() ||

      this.activeCompetition

    ) return false;

    const previousYear = this.profile.currentYear;

    const oldGroup = getCareerAgeGroup(this.profile.age);

    boundedPush(

      this.seasonHistory,

      {

        season: previousYear,

        age: this.profile.age,

        tier: this.profile.tier,

        team: this.profile.team,

        overall: this.attributes.getOverall(),

        statistics: copy(this.seasonStats)
      },

      CAREER_CONFIG.maxSeasonHistory
    );

    this.profile.currentYear++;

    this.profile.age++;

    this.profile.ageGroup = getCareerAgeGroup(

      this.profile.age
    );

    const newGroup = this.profile.ageGroup;

    if (oldGroup !== newGroup && !this.profile.retired) {

      if (this.profile.tier === 'youthNational') {

        this.profile.tier = 'regional';

        this.profile.team =

          `${CAREER_COUNTRIES[this.profile.country].name} 주니어클럽`;
      }

      if (this.profile.tier === 'juniorNational') {

        this.profile.tier = 'regional';

        this.profile.team =

          `${CAREER_COUNTRIES[this.profile.country].name} 성인팀`;
      }
    }

    this.seasonStats = createSeasonStatistics();

    this.completedCompetitions.clear();

    this.pendingCompetition = null;

    const ai = this.race?.raceAI || this.raceAI;

    safeCall(

      ai?.advanceSeason?.bind(ai),

      this.profile.currentYear
    );

    if (

      !this.profile.retired &&

      this.profile.age >= CAREER_CONFIG.retirementAge

    ) {

      this.retire({

        confirmed: true,

        reason: 'game-career-age-limit'
      });
    }

    this.syncPlayer();

    this.recordCareerEvent(

      'new-season',

      {

        previousYear,

        season: this.profile.currentYear,

        age: this.profile.age
      }
    );

    this.addNews(

      '새로운 시즌',

      `${this.profile.currentYear}-${this.profile.currentYear + 1} 시즌 시작`

    );

    safeCall(

      this.npcManager?.notifyCareerEvent?.bind(
        this.npcManager
      ),

      'seasonStart',

      {
        season: this.profile.currentYear
      }
    );

    this.markDirty();

    this.emit('season-advanced', {

      athlete: this.getProfile()
    });

    return true;
  }


  /* =======================================================
     36. RETIREMENT
  ======================================================= */

  retire(options = {}) {

    if (

      !this.profile ||

      this.profile.retired ||

      this.race?.isActive?.() ||

      options.confirmed !== true

    ) return false;

    this.profile.retired = true;

    this.profile.retirementYear =

      this.profile.currentYear;

    this.activeCompetition = null;

    this.recordCareerEvent(

      'retirement',

      {

        age: this.profile.age,

        season: this.profile.currentYear,

        reason: options.reason || 'player-decision',

        statistics: copy(this.stats)
      }
    );

    this.addNews(

      '선수 커리어 은퇴',

      `${this.profile.name} 선수가 선수 생활을 마칩니다.`

    );

    safeCall(

      this.npcManager?.notifyCareerEvent?.bind(
        this.npcManager
      ),

      'retirement',

      {
        name: this.profile.name
      }
    );

    this.markDirty();

    this.emit('athlete-retired', {

      legacy: this.getLegacySummary(),

      professions: this.getAvailableProfessions()
    });

    return true;
  }


  /* =======================================================
     37. POST-RETIREMENT PROFESSIONS
  ======================================================= */

  getAvailableProfessions() {

    if (!this.profile) return [];

    return Object.entries(CAREER_PROFESSIONS)

      .filter(([id]) => id !== 'athlete')

      .map(([id, profession]) => {

        const ageEligible =

          this.profile.age >= profession.minimumAge;

        const retiredEligible =

          !profession.retiredOnly ||

          this.profile.retired;

        return {

          id,

          ...profession,

          available: ageEligible && retiredEligible
        };
      });
  }

  changeProfession(professionId) {

    if (

      !this.profile ||

      this.race?.isActive?.()

    ) return false;

    const profession = this.getAvailableProfessions()

      .find(row => row.id === professionId);

    if (!profession?.available) return false;

    const previous = this.profile.profession;

    this.profile.profession = professionId;

    this.unlockAchievement('nextChapter');

    this.recordCareerEvent(

      'profession-changed',

      {
        previous,

        profession: professionId
      }
    );

    this.addNews(

      '새로운 커리어',

      `${this.profile.name} · ${profession.name}`

    );

    this.markDirty();

    this.emit('profession-changed', {

      previous,

      profession: professionId
    });

    return true;
  }


  /* =======================================================
     38. LEGACY REPORT
  ======================================================= */

  getLegacySummary() {

    if (!this.profile) return null;

    const medalCount =

      this.stats.gold +

      this.stats.silver +

      this.stats.bronze;

    const careerYears =

      this.profile.currentYear -

      this.profile.careerStartYear + 1;

    const legacyScore =

      this.stats.wins * 10 +

      medalCount * 3 +

      this.stats.worldTitles * 75 +

      this.stats.winterTitles * 150 +

      this.stats.worldCupWins * 15;

    return {

      athlete: this.getProfile(),

      careerYears,

      retired: this.profile.retired,

      retirementYear: this.profile.retirementYear,

      starts: this.stats.starts,

      finishes: this.stats.finishes,

      wins: this.stats.wins,

      podiums: this.stats.podiums,

      totalMedals: medalCount,

      gold: this.stats.gold,

      silver: this.stats.silver,

      bronze: this.stats.bronze,

      worldCupWins: this.stats.worldCupWins,

      worldTitles: this.stats.worldTitles,

      winterTitles: this.stats.winterTitles,

      trophies: this.trophies.length,

      achievements: this.achievements.length,

      legacyScore,

      legacyRating:

        legacyScore >= 1500

          ? 'LEGEND'

          : legacyScore >= 700

            ? 'WORLD CLASS'

            : legacyScore >= 300

              ? 'ELITE'

              : 'ATHLETE'
    };
  }


  /* =======================================================
     39. 3D FREE LIFE CONNECTION
  ======================================================= */

  enterFreeLife() {

    if (!this.profile) return false;

    if (this.race?.isActive?.()) {

      return false;
    }

    if (this.race?.phase === 'finished') {

      this.race.leaveRace?.();
    }

    const player = this.race?.player || this.player;

    player?.setMode?.('free-life');

    if (this.world) {

      player?.setWorld?.(this.world);
    }

    this.api?.showScreen?.('world');

    this.api?.setPhase?.('free-life');

    this.emit('free-life-entered', {

      profession: this.profile.profession,

      athlete: this.getProfile()
    });

    return true;
  }

  getFreeLifeSummary() {

    const life = this.race?.life || this.life;

    return {

      team: this.profile?.team || null,

      profession: this.profile?.profession || null,

      balance:

        life?.economy?.balance ?? null,

      location:

        life?.facilityId ||

        this.world?.getNearestLocation?.(

          this.player?.position

        )?.id ||

        null,

      contracts: this.getBrandContracts(),

      nextCompetition:

        this.getCompetitionCalendar({

          availableOnly: true

        })[0] || null
    };
  }


  /* =======================================================
     40. CAREER ANALYTICS
  ======================================================= */

  getStatistics() {

    const stats = this.stats;

    return {

      ...copy(stats),

      winRate: stats.starts > 0

        ? stats.wins / stats.starts * 100

        : 0,

      podiumRate: stats.starts > 0

        ? stats.podiums / stats.starts * 100

        : 0,

      finishRate: stats.starts > 0

        ? stats.finishes / stats.starts * 100

        : 0,

      rhythmSuccessRate: stats.rhythmAttempts > 0

        ? stats.rhythmSuccesses /
          stats.rhythmAttempts * 100

        : null,

      averageSpeedKmh: stats.totalRaceTime > 0

        ? stats.totalDistance /
          stats.totalRaceTime * 3.6

        : null,

      averagePenalty: stats.finishes > 0

        ? stats.totalPenalty / stats.finishes

        : 0
    };
  }

  getPersonalRecords() {

    if (!this.profile) return [];

    const timing = this.race?.timing || this.timing;

    return safeCall(

      timing?.getPersonalBest?.bind(timing),

      this.profile.id

    ) || [];
  }

  getSeasonGrowthChart() {

    const rows = this.seasonHistory.map(row => ({

      season: row.season,

      age: row.age,

      overall: row.overall,

      wins: row.statistics.wins,

      podiums: row.statistics.podiums,

      points:

        row.statistics.domesticPoints +

        row.statistics.internationalPoints
    }));

    if (this.profile) {

      rows.push({

        season: this.profile.currentYear,

        age: this.profile.age,

        overall: this.attributes.getOverall(),

        wins: this.seasonStats.wins,

        podiums: this.seasonStats.podiums,

        points:

          this.seasonStats.domesticPoints +

          this.seasonStats.internationalPoints
      });
    }

    return rows;
  }

  getAttributeRadar() {

    return this.attributes.getRadarData();
  }

  getRaceHistory(filters = {}) {

    return this.raceHistory.filter(row => {

      if (

        filters.season !== undefined &&

        row.season !== Number(filters.season)

      ) return false;

      if (

        filters.level &&

        row.level !== filters.level

      ) return false;

      if (

        filters.format &&

        row.format !== filters.format

      ) return false;

      if (

        filters.winsOnly &&

        row.rank !== 1

      ) return false;

      return true;
    }).map(copy);
  }


  /* =======================================================
     41. CAREER DASHBOARD
  ======================================================= */

  getDashboard() {

    if (!this.profile) return null;

    return {

      athlete: this.getProfile(),

      statistics: this.getStatistics(),

      seasonStatistics: copy(this.seasonStats),

      selection: this.evaluateSelection(false),

      levelProgress: {

        currentLevel: this.profile.level,

        experience: this.profile.experience,

        previousThreshold:

          getCareerLevelThreshold(this.profile.level),

        nextThreshold:

          this.profile.level >= CAREER_CONFIG.maximumLevel

            ? null

            : getCareerLevelThreshold(this.profile.level + 1),

        skillPoints: this.profile.skillPoints
      },

      medals: {

        gold: this.stats.gold,

        silver: this.stats.silver,

        bronze: this.stats.bronze
      },

      trophies: this.trophies.length,

      achievementCount: this.achievements.length,

      availableCompetitions:

        this.getCompetitionCalendar({

          availableOnly: true
        }),

      radar: this.getAttributeRadar(),

      seasonGrowth: this.getSeasonGrowthChart(),

      rivals: this.getRivals(),

      contracts: this.getBrandContracts(),

      recentRaces: copy(this.raceHistory.slice(-10)),

      news: copy(this.news.slice(-10).reverse()),

      legacy: this.getLegacySummary()
    };
  }


  /* =======================================================
     42. CAREER NEWS & HISTORY
  ======================================================= */

  addNews(title, description) {

    const news = {

      id: createId('career-news'),

      title: text(title, 150),

      description: text(description, 500),

      season: this.profile?.currentYear || null,

      createdAt: new Date().toISOString()
    };

    boundedPush(

      this.news,

      news,

      CAREER_CONFIG.maxNews
    );

    this.emit('career-news', copy(news));

    return news;
  }

  recordCareerEvent(type, detail = {}) {

    boundedPush(

      this.careerHistory,

      {

        type,

        season: this.profile?.currentYear || null,

        age: this.profile?.age || null,

        detail: copy(detail),

        recordedAt: new Date().toISOString()
      },

      CAREER_CONFIG.maxCareerHistory
    );
  }


  /* =======================================================
     43. SAVE DATA EXPORT
  ======================================================= */

  getState() {

    return {

      format: 'BWP_ATHLETE_CAREER',

      version: 1,

      profile: copy(this.profile),

      attributes: this.attributes.getState(),

      statistics: copy(this.stats),

      seasonStatistics: copy(this.seasonStats),

      medals: copy(this.medals),

      trophies: copy(this.trophies),

      achievements: copy(this.achievements),

      raceHistory: copy(this.raceHistory),

      seasonHistory: copy(this.seasonHistory),

      careerHistory: copy(this.careerHistory),

      news: copy(this.news),

      processedRaceIds:

        [...this.processedRaceIds],

      completedCompetitions:

        [...this.completedCompetitions]
    };
  }


  /* =======================================================
     44. SAVE DATA RESTORE
  ======================================================= */

  restoreState(state = {}) {

    if (

      state.format !== 'BWP_ATHLETE_CAREER' ||

      state.version !== 1 ||

      !state.profile?.id ||

      this.race?.isActive?.() ||

      this.savePromise

    ) return false;

    const p = state.profile;

    this.resetCareerData();

    const country = normalizeCountry(p.country);

    const age = Math.round(

      clamp(

        finite(p.age, 16),

        13,

        120
      )
    );

    this.profile = {

      id: text(p.id, 150),

      name: text(p.name || 'PLAYER', 60),

      country,

      gender: normalizeGender(p.gender),

      age,

      ageGroup: getCareerAgeGroup(age),

      careerStartYear:

        normalizeSeason(p.careerStartYear),

      currentYear:

        normalizeSeason(p.currentYear),

      mode:

        p.mode === 'pro-career'

          ? 'pro-career'

          : 'my-career',

      tier:

        own(CAREER_TIERS, p.tier)

          ? p.tier

          : 'club',

      profession:

        own(CAREER_PROFESSIONS, p.profession)

          ? p.profession

          : 'athlete',

      team: text(

        p.team || CAREER_COUNTRIES[country].name,

        80
      ),

      school: text(p.school, 80),

      experience:

        Math.max(0, finite(p.experience)),

      level:

        calculateCareerLevel(p.experience),

      skillPoints:

        Math.max(0, Math.floor(finite(p.skillPoints))),

      reputation:

        clamp(finite(p.reputation), 0, 100),

      popularity:

        clamp(finite(p.popularity), 0, 100),

      retired: Boolean(p.retired),

      retirementYear:

        p.retirementYear

          ? normalizeSeason(p.retirementYear)

          : null,

      createdAt:

        p.createdAt || new Date().toISOString()
    };

    this.attributes = new CareerAttributeEngine(

      state.attributes || {}
    );

    for (const key of Object.keys(this.stats)) {

      const value = state.statistics?.[key];

      this.stats[key] =

        key === 'bestRank' && value === null

          ? null

          : Math.max(0, finite(value, this.stats[key]));
    }

    for (const key of Object.keys(this.seasonStats)) {

      const value = state.seasonStatistics?.[key];

      this.seasonStats[key] =

        key === 'bestSelectionRank' &&

        !Number.isInteger(value)

          ? null

          : Math.max(

              0,

              finite(value, this.seasonStats[key])
            );
    }

    const restoreArray = (value, maximum) =>

      Array.isArray(value)

        ? copy(value.slice(-maximum))

        : [];

    this.medals = restoreArray(state.medals, 5000);

    this.trophies = restoreArray(state.trophies, 1000);

    this.achievements = restoreArray(

      state.achievements,

      Object.keys(CAREER_ACHIEVEMENTS).length

    ).filter(row => own(CAREER_ACHIEVEMENTS, row.id));

    this.raceHistory = restoreArray(

      state.raceHistory,

      CAREER_CONFIG.maxRaceHistory
    );

    this.seasonHistory = restoreArray(

      state.seasonHistory,

      CAREER_CONFIG.maxSeasonHistory
    );

    this.careerHistory = restoreArray(

      state.careerHistory,

      CAREER_CONFIG.maxCareerHistory
    );

    this.news = restoreArray(

      state.news,

      CAREER_CONFIG.maxNews
    );

    this.processedRaceIds = new Set(

      restoreArray(

        state.processedRaceIds,

        CAREER_CONFIG.maxProcessedRaces

      ).map(String)
    );

    this.completedCompetitions = new Set(

      restoreArray(

        state.completedCompetitions,

        500

      ).map(String)
    );

    this.activeCompetition = null;

    this.syncPlayer();

    this.savedRevision = this.saveRevision;

    this.emit('career-restored', {

      athlete: this.getProfile()
    });

    return true;
  }


  /* =======================================================
     45. AUTOSAVE CONNECTION
========================================================= */

  setSaveSlot(slotId, saveManager = this.saveManager) {

    if (this.savePromise) return false;

    this.slotId = slotId;

    this.saveManager = saveManager;

    if (this.profile) {

      this.markDirty();
    }

    return true;
  }

  markDirty() {

    this.saveRevision++;

    if (

      !this.autoSave ||

      this.disposed ||

      !this.profile

    ) return;

    clearTimeout(this.saveTimer);

    this.saveTimer = setTimeout(

      () => {

        this.saveTimer = null;

        void this.flushSave();

      },

      CAREER_CONFIG.autosaveDelay
    );
  }

  async flushSave() {

    clearTimeout(this.saveTimer);

    this.saveTimer = null;

    if (!this.profile) return false;

    if (this.savedRevision === this.saveRevision) {

      return true;
    }

    if (this.savePromise) return this.savePromise;

    const adapter = this.saveAdapter;

    const manager = this.saveManager;

    const slotId = this.slotId;

    if (

      typeof adapter !== 'function' &&

      (

        !slotId ||

        typeof manager?.updateSlot !== 'function'

      )

    ) {

      this.lastSaveError = '저장 슬롯이 연결되지 않았습니다.';

      return false;
    }

    const task = Promise.resolve().then(async () => {

      try {

        while (

          this.saveRevision !== this.savedRevision

        ) {

          const revision = this.saveRevision;

          const snapshot = this.getState();

          const profile = this.getProfile();

          if (typeof adapter === 'function') {

            const saved = await adapter(snapshot);

            if (saved === false) {

              throw new Error('Career save failed');
            }

          } else {

            if (slotId !== this.slotId) return false;

            await manager.updateSlot(

              slotId,

              data => ({

                ...data,

                career: {

                  ...(data.career || {}),

                  athleteId: profile.id,

                  name: profile.name,

                  country: profile.country,

                  profession: profile.profession,

                  team: profile.team,

                  level: profile.level,

                  experience: profile.experience,

                  overall: profile.overall,

                  reputation: profile.reputation,

                  popularity: profile.popularity,

                  careerStartYear:

                    profile.careerStartYear,

                  currentYear:

                    profile.currentYear,

                  retired: profile.retired
                },

                extensions: {

                  ...(data.extensions || {}),

                  career: snapshot
                }
              })
            );
          }

          this.savedRevision = revision;
        }

        this.lastSaveError = null;

        this.emit('career-saved', {

          slotId
        });

        return true;

      } catch (error) {

        this.lastSaveError = String(

          error.message || error
        );

        this.emit('career-save-failed', {

          error: this.lastSaveError
        });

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
     46. LOCAL BACKUP
  ======================================================= */

  saveLocal(key = CAREER_CONFIG.storageKey) {

    if (

      !this.profile ||

      typeof localStorage === 'undefined'

    ) return false;

    try {

      localStorage.setItem(

        String(key),

        JSON.stringify(this.getState())
      );

      return true;

    } catch {

      return false;
    }
  }

  loadLocal(key = CAREER_CONFIG.storageKey) {

    if (typeof localStorage === 'undefined') {

      return false;
    }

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
     47. ACTION ROUTER
  ======================================================= */

  handleAction(action, context = {}) {

    const data = context.dataset || {};

    switch (action) {

      case 'career-dashboard':

        this.emit('show-dashboard', {

          dashboard: this.getDashboard()
        });

        return true;

      case 'career-calendar':

        this.emit('show-calendar', {

          competitions: this.getCompetitionCalendar()
        });

        return true;

      case 'career-domestic':

        this.emit('show-domestic', {

          competitions: this.getDomesticCompetitions()
        });

        return true;

      case 'career-international':

        this.emit('show-international', {

          competitions: this.getInternationalCompetitions()
        });

        return true;

      case 'career-enter-race':

        return this.startCompetition(data.competitionId);

      case 'career-upgrade':

        return this.upgradeAttribute(

          data.attribute,

          Number(data.points) || 1
        );

      case 'career-selection':

        this.emit('show-selection', {

          selection: this.evaluateSelection(false)
        });

        return true;

      case 'career-next-season':

        return data.confirmed === 'true'

          ? this.advanceSeason()

          : false;

      case 'career-retire':

        return this.retire({

          confirmed: data.confirmed === 'true'
        });

      case 'career-profession':

        return this.changeProfession(data.profession);

      case 'career-free-life':

        return this.enterFreeLife();

      case 'career-brands':

        return this.openBrandCenter();

      case 'career-records':

        this.emit('show-records', {

          history: this.getRaceHistory(),

          personalRecords: this.getPersonalRecords()
        });

        return true;

      case 'career-achievements':

        this.emit('show-achievements', {

          achievements: this.getAchievements()
        });

        return true;

      case 'career-legacy':

        this.emit('show-legacy', {

          legacy: this.getLegacySummary()
        });

        return true;

      case 'career-save':

        void this.flushSave();

        return true;

      default:

        return false;
    }
  }


  /* =======================================================
     48. EVENTS & NOTIFICATIONS
  ======================================================= */

  notify(message, type = 'info') {

    this.api?.toast?.(String(message), type);
  }

  emit(type, detail = {}) {

    if (typeof document === 'undefined') {

      return;
    }

    document.dispatchEvent(

      new CustomEvent(

        `bwp:career:${type}`,

        {
          detail
        }
      )
    );
  }


  /* =======================================================
     49. RESET CAREER DATA
  ======================================================= */

  resetCareerData() {

    clearTimeout(this.saveTimer);

    this.saveTimer = null;

    this.profile = null;

    this.attributes = new CareerAttributeEngine();

    this.stats = createCareerStatistics();

    this.seasonStats = createSeasonStatistics();

    this.medals = [];

    this.trophies = [];

    this.achievements = [];

    this.raceHistory = [];

    this.seasonHistory = [];

    this.careerHistory = [];

    this.news = [];

    this.processedRaceIds.clear();

    this.completedCompetitions.clear();

    this.activeCompetition = null;

    this.pendingCompetition = null;
  }


  /* =======================================================
     50. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    return {

      version: CAREER_CONFIG.version,

      initialized: this.initialized,

      disposed: this.disposed,

      careerCreated: Boolean(this.profile),

      countries:

        Object.keys(CAREER_COUNTRIES).length,

      ageGroups:

        Object.keys(CAREER_AGE_GROUPS).length,

      careerTiers:

        Object.keys(CAREER_TIERS).length,

      attributeCount:

        Object.keys(CAREER_ATTRIBUTES).length,

      professionCount:

        Object.keys(CAREER_PROFESSIONS).length,

      athlete: this.getProfile(),

      recordedRaces: this.raceHistory.length,

      completedCompetitions:

        this.completedCompetitions.size,

      medals: this.medals.length,

      trophies: this.trophies.length,

      achievements: this.achievements.length,

      savePending:

        this.saveRevision !== this.savedRevision,

      saveConfigured: Boolean(

        this.saveAdapter ||

        (this.saveManager && this.slotId)
      ),

      lastSaveError: this.lastSaveError,

      integrations: {

        race: Boolean(this.race),

        player: Boolean(this.player),

        world: Boolean(this.world),

        life: Boolean(this.life),

        raceAI: Boolean(this.race?.raceAI || this.raceAI),

        skiing: Boolean(this.race?.skiing || this.skiing),

        timing: Boolean(this.race?.timing || this.timing),

        arcade: Boolean(this.arcade),

        npc: Boolean(this.npcManager),

        brandAdapter: Boolean(this.brandAdapter),

        save: Boolean(this.saveManager)
      }
    };
  }


  /* =======================================================
     51. RESOURCE CLEANUP
  ======================================================= */

  dispose() {

    if (this.disposed) return;

    clearTimeout(this.saveTimer);

    this.saveTimer = null;

    this.abortController.abort();

    this.detachRace();

    this.initialized = false;

    this.disposed = true;

    this.player = null;

    this.world = null;

    this.life = null;

    this.skiing = null;

    this.raceAI = null;

    this.timing = null;

    this.arcade = null;

    this.npcManager = null;
  }

}


/* =========================================================
   52. PUBLIC FACTORIES
========================================================= */

export function createCareer(options = {}) {

  const career = new BWPCareer(options);

  try {

    return career.initialize();

  } catch (error) {

    career.dispose();

    throw error;
  }
}

export function createCareerEngine(options = {}) {

  return createCareer(options);
}

export function createAthleteCareer(options = {}) {

  return createCareer(options);
}


/* =========================================================
   53. PUBLIC CONFIGURATION
========================================================= */

export function getCareerCountries() {

  return Object.values(CAREER_COUNTRIES).map(copy);
}

export function getCareerAgeGroups() {

  return Object.entries(CAREER_AGE_GROUPS)

    .map(([id, value]) => ({

      id,

      ...value
    }));
}

export function getCareerTiers() {

  return Object.entries(CAREER_TIERS)

    .map(([id, value]) => ({

      id,

      ...value
    }));
}

export function getCareerProfessions() {

  return Object.entries(CAREER_PROFESSIONS)

    .map(([id, value]) => ({

      id,

      ...value
    }));
}

export function getCareerAttributes() {

  return { ...CAREER_ATTRIBUTES };
}

export function getCareerConfig() {

  return { ...CAREER_CONFIG };
}


/* =========================================================
   54. DEFAULT EXPORT
========================================================= */

export default createCareer;


/* =========================================================
   BIATHLON WORLD PRO

   START YOUR JOURNEY.
   REPRESENT YOUR NATION.
   BECOME A WORLD CHAMPION.
   CREATE YOUR LEGACY.

   END OF FILE 21 / 37
========================================================= */
