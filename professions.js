
/* =========================================================
   BIATHLON WORLD PRO
   FILE 26 / 37 - career/professions.js

   PROFESSIONAL CAREER SYSTEM PRO
   VERSION: 0.8.0

   ATHLETE / HEAD COACH / COACH
   PERFORMANCE ANALYST / SKI SERVICE
   TEAM MANAGER / ACADEMY DIRECTOR
   COMMENTATOR / EVENT DIRECTOR
   BRAND AMBASSADOR

   PROFESSIONAL EXPERIENCE
   SKILL DEVELOPMENT / PROMOTION
   VIRTUAL EMPLOYMENT CONTRACTS
   VIRTUAL SALARY / PERFORMANCE BONUSES
   PROFESSIONAL TASKS / ACHIEVEMENTS
   POST-RETIREMENT CAREER
   CAREER / SEASON / ROSTER INTEGRATION
   SAVE / RESTORE / AUTOSAVE

   All jobs, employers, salaries and activities are
   fictional game mechanics.
========================================================= */


/* =========================================================
   01. MAIN CONFIGURATION
========================================================= */

export const PROFESSION_CONFIG = Object.freeze({
  version: '0.8.0',
  defaultYear: 2027,
  maximumLevel: 100,
  maximumSkill: 99,
  maximumReputation: 100,
  maximumContractYears: 3,
  maximumWeeklyTasks: 5,
  maximumTaskHistory: 2000,
  maximumContractHistory: 200,
  maximumCareerHistory: 1000,
  maximumLedgerHistory: 500,
  maximumSeasonHistory: 60,
  maximumNews: 200,
  autosaveDelay: 1800,
  currency: 'BWP',
  virtual: true
});


/* =========================================================
   02. PROFESSIONAL SKILLS
========================================================= */

export const PROFESSION_SKILLS = Object.freeze({
  knowledge: '전문 지식',
  analysis: '데이터 분석',
  leadership: '리더십',
  communication: '의사소통',
  planning: '기획 능력',
  management: '운영 능력',
  technology: '기술 활용',
  evaluation: '평가 능력',
  negotiation: '가상 계약 협상',
  creativity: '창의성'
});

const SKILL_KEYS = Object.keys(PROFESSION_SKILLS);


/* =========================================================
   03. PROFESSION DATABASE
========================================================= */

export const PROFESSION_DATABASE = Object.freeze({

  athlete: {
    name: '운동선수',
    category: 'competition',
    description: '게임 대회에 참가하고 선수 경력을 발전시킵니다.',
    startingSalary: 12000,
    skills: ['knowledge', 'planning', 'evaluation'],
    employers: ['스포츠클럽', '대표팀', '프로팀'],
    titles: [
      '신인 선수',
      '클럽 선수',
      '엘리트 선수',
      '대표급 선수',
      '세계 정상급 선수',
      '레전드 선수'
    ]
  },

  headCoach: {
    name: '감독',
    category: 'leadership',
    description: '가상 대표팀의 선수단과 시즌 운영을 관리합니다.',
    startingSalary: 36000,
    skills: ['leadership', 'management', 'planning'],
    employers: ['대표팀 운영본부', '프로팀', '국제 스포츠클럽'],
    titles: [
      '보조 감독',
      '클럽 감독',
      '전문 감독',
      '대표팀 감독',
      '월드클래스 감독',
      '명예 감독'
    ]
  },

  coach: {
    name: '코치',
    category: 'development',
    description: '가상 선수의 성장 데이터와 시즌 활동을 평가합니다.',
    startingSalary: 24000,
    skills: ['knowledge', 'evaluation', 'communication'],
    employers: ['스포츠클럽', '선수 육성센터', '대표팀'],
    titles: [
      '보조 코치',
      '클럽 코치',
      '전문 코치',
      '대표팀 코치',
      '수석 코치',
      '명예 코치'
    ]
  },

  analyst: {
    name: '전력분석관',
    category: 'analysis',
    description: '게임 경기 기록과 선수 능력치를 분석합니다.',
    startingSalary: 26000,
    skills: ['analysis', 'technology', 'evaluation'],
    employers: ['스포츠과학센터', '프로팀', '국제 분석센터'],
    titles: [
      '분석 보조원',
      '전력분석관',
      '전문 분석관',
      '대표팀 분석관',
      '수석 분석관',
      '최고 분석 책임자'
    ]
  },

  service: {
    name: '스키 서비스 전문가',
    category: 'technology',
    description: '가상 스키 장비의 상태 및 게임 성능을 관리합니다.',
    startingSalary: 25000,
    skills: ['technology', 'knowledge', 'evaluation'],
    employers: ['스키 서비스센터', '프로팀', '장비 연구소'],
    titles: [
      '서비스 보조원',
      '서비스 담당자',
      '장비 전문가',
      '대표팀 서비스 전문가',
      '수석 서비스 전문가',
      '서비스 총괄 책임자'
    ]
  },

  teamManager: {
    name: '팀 매니저',
    category: 'management',
    description: '게임 선수단과 가상 예산 및 이적을 관리합니다.',
    startingSalary: 30000,
    skills: ['management', 'negotiation', 'leadership'],
    employers: ['스포츠클럽', '프로팀 운영본부', '대표팀 운영본부'],
    titles: [
      '운영 보조원',
      '팀 매니저',
      '전문 매니저',
      '대표팀 매니저',
      '스포츠 단장',
      '최고 운영 책임자'
    ]
  },

  academyDirector: {
    name: '아카데미 운영자',
    category: 'development',
    description: '가상 유망주를 발굴하고 선수 육성 사업을 운영합니다.',
    startingSalary: 28000,
    skills: ['evaluation', 'planning', 'management'],
    employers: ['유소년 아카데미', '엘리트 육성센터', '국제 아카데미'],
    titles: [
      '육성 보조원',
      '아카데미 지도자',
      '육성 책임자',
      '아카데미 원장',
      '국제 육성 총괄',
      '명예 아카데미 원장'
    ]
  },

  commentator: {
    name: '해설위원',
    category: 'media',
    description: '가상 경기의 프리뷰 및 결과 해설을 제작합니다.',
    startingSalary: 22000,
    skills: ['communication', 'analysis', 'creativity'],
    employers: ['BWP 스포츠 채널', '동계 스포츠 방송국', '국제 중계센터'],
    titles: [
      '중계 보조원',
      '해설위원',
      '전문 해설위원',
      '국제대회 해설위원',
      '수석 해설위원',
      '명예 해설위원'
    ]
  },

  eventDirector: {
    name: '대회 운영자',
    category: 'operations',
    description: '창작 경기장의 대회 일정과 게임 운영을 관리합니다.',
    startingSalary: 32000,
    skills: ['planning', 'management', 'communication'],
    employers: ['지역 대회 운영본부', '국제대회 조직위원회', 'BWP 운영본부'],
    titles: [
      '운영 보조원',
      '대회 운영 담당자',
      '전문 운영자',
      '국제대회 운영자',
      '대회 총괄 감독관',
      '명예 대회 운영자'
    ]
  },

  brandAmbassador: {
    name: '브랜드 홍보대사',
    category: 'media',
    description: '창작 브랜드의 가상 홍보 활동을 담당합니다.',
    startingSalary: 18000,
    skills: ['communication', 'creativity', 'negotiation'],
    employers: ['BWP 홍보센터', '가상 스포츠 브랜드', '스포츠 미디어팀'],
    titles: [
      '홍보 보조원',
      '브랜드 홍보대사',
      '전문 홍보대사',
      '국제 홍보대사',
      '대표 홍보대사',
      '명예 홍보대사'
    ]
  }

});


/* =========================================================
   04. CAREER MODE CONNECTION
========================================================= */

export const PROFESSION_MODES = Object.freeze({
  'my-career': 'athlete',
  'pro-career': 'athlete',
  'my-coach': 'coach',
  'my-nation': 'headCoach',
  'my-team': 'teamManager',
  'my-service': 'service',
  'my-analyst': 'analyst',
  'my-academy': 'academyDirector',
  'my-media': 'commentator',
  'my-event': 'eventDirector'
});


/* =========================================================
   05. PROMOTION SYSTEM
========================================================= */

export const PROFESSION_RANKS = Object.freeze([
  {
    id: 'entry',
    name: '입문',
    minimumLevel: 1,
    minimumReputation: 0,
    minimumActivities: 0,
    salaryMultiplier: 1
  },
  {
    id: 'associate',
    name: '초급',
    minimumLevel: 10,
    minimumReputation: 10,
    minimumActivities: 5,
    salaryMultiplier: 1.25
  },
  {
    id: 'professional',
    name: '전문가',
    minimumLevel: 25,
    minimumReputation: 25,
    minimumActivities: 20,
    salaryMultiplier: 1.65
  },
  {
    id: 'senior',
    name: '상급 전문가',
    minimumLevel: 45,
    minimumReputation: 45,
    minimumActivities: 50,
    salaryMultiplier: 2.1
  },
  {
    id: 'elite',
    name: '최고 전문가',
    minimumLevel: 70,
    minimumReputation: 70,
    minimumActivities: 100,
    salaryMultiplier: 3
  },
  {
    id: 'legend',
    name: '레전드',
    minimumLevel: 90,
    minimumReputation: 90,
    minimumActivities: 180,
    salaryMultiplier: 4.2
  }
]);


/* =========================================================
   06. PROFESSION ACTIVITY DATABASE

   These activities simulate fictional management work.
   They do not prescribe real physical training.
========================================================= */

const TASK = (
  id,
  name,
  description,
  skill,
  difficulty,
  experience,
  reputation
) => ({
  id,
  name,
  description,
  skill,
  difficulty,
  experience,
  reputation
});

export const PROFESSION_TASKS = Object.freeze({

  athlete: [
    TASK(
      'athlete-review',
      '개인 경기 기록 검토',
      '최근 게임 경기 결과와 순위 기록을 확인합니다.',
      'evaluation', 1, 65, 1
    ),
    TASK(
      'athlete-season-plan',
      '가상 시즌 목표 설정',
      '게임 내 시즌 목표와 대회 참가 계획을 정리합니다.',
      'planning', 2, 85, 1
    ),
    TASK(
      'athlete-media',
      '가상 선수 인터뷰',
      '시즌 소감과 게임 활동을 기록합니다.',
      'communication', 1, 60, 1
    )
  ],

  headCoach: [
    TASK(
      'headcoach-selection',
      '대표팀 명단 검토',
      '가상 선수단과 대표팀 선발 후보를 확인합니다.',
      'leadership', 3, 130, 3
    ),
    TASK(
      'headcoach-review',
      '팀 시즌 평가',
      '소속 국가의 게임 경기 결과를 평가합니다.',
      'evaluation', 3, 125, 3
    ),
    TASK(
      'headcoach-calendar',
      '팀 대회 일정 관리',
      '가상 선수단의 대회 일정을 검토합니다.',
      'planning', 2, 95, 2
    )
  ],

  coach: [
    TASK(
      'coach-growth',
      '선수 성장 보고서',
      '가상 선수의 OVR과 POT를 비교합니다.',
      'evaluation', 2, 100, 2
    ),
    TASK(
      'coach-feedback',
      '선수 활동 평가',
      '게임에서 기록된 활동을 평가합니다.',
      'communication', 2, 90, 2
    ),
    TASK(
      'coach-development',
      '가상 육성 계획',
      '선수별 게임 능력치 성장 목표를 정리합니다.',
      'planning', 3, 120, 3
    )
  ],

  analyst: [
    TASK(
      'analyst-race',
      '경기 결과 분석',
      '공식 게임 기록과 순위 변화를 검토합니다.',
      'analysis', 2, 110, 2
    ),
    TASK(
      'analyst-comparison',
      '선수 능력치 비교',
      '가상 선수 두 명의 세부 능력치를 비교합니다.',
      'evaluation', 3, 135, 3
    ),
    TASK(
      'analyst-season',
      '시즌 통계 보고서',
      '가상 시즌 성적과 선수층을 분석합니다.',
      'technology', 3, 130, 3
    )
  ],

  service: [
    TASK(
      'service-inventory',
      '가상 장비 재고 관리',
      '게임 내 스키 장비 보유 현황을 확인합니다.',
      'management', 1, 75, 1
    ),
    TASK(
      'service-condition',
      '게임 장비 상태 평가',
      '가상 장비의 상태 수치와 유지 기록을 확인합니다.',
      'technology', 2, 105, 2
    ),
    TASK(
      'service-environment',
      '가상 설질 데이터 보고서',
      '현재 게임 환경의 날씨 및 표면 데이터를 검토합니다.',
      'evaluation', 3, 120, 3
    )
  ],

  teamManager: [
    TASK(
      'manager-roster',
      '선수단 운영 평가',
      '가상 소속 선수단의 능력치와 인원을 검토합니다.',
      'management', 2, 105, 2
    ),
    TASK(
      'manager-contract',
      '선수 계약 검토',
      '게임 내 가상 이적 및 계약 기록을 확인합니다.',
      'negotiation', 3, 135, 3
    ),
    TASK(
      'manager-budget',
      '가상 예산 보고서',
      '팀 운영 예산의 게임 수치를 평가합니다.',
      'planning', 2, 100, 2
    )
  ],

  academyDirector: [
    TASK(
      'academy-scout',
      '신인 유망주 발굴',
      'POT가 높은 가상 신인 후보를 검색합니다.',
      'evaluation', 2, 110, 2
    ),
    TASK(
      'academy-growth',
      '유소년 성장 분석',
      '게임 유소년 선수의 성장 데이터를 검토합니다.',
      'analysis', 3, 130, 3
    ),
    TASK(
      'academy-management',
      '아카데미 운영 평가',
      '가상 육성센터의 예산과 운영 점수를 관리합니다.',
      'management', 2, 95, 2
    )
  ],

  commentator: [
    TASK(
      'media-preview',
      '경기 프리뷰',
      '예정된 가상 경기의 정보를 정리합니다.',
      'communication', 1, 75, 1
    ),
    TASK(
      'media-result',
      '경기 결과 해설',
      '게임 경기 결과를 바탕으로 해설 자료를 제작합니다.',
      'analysis', 2, 110, 2
    ),
    TASK(
      'media-feature',
      '선수 특집 콘텐츠',
      '가상 선수의 커리어와 기록을 소개합니다.',
      'creativity', 3, 125, 3
    )
  ],

  eventDirector: [
    TASK(
      'event-venue',
      '개최지 검토',
      '창작 경기장 목록과 시설 정보를 확인합니다.',
      'evaluation', 2, 105, 2
    ),
    TASK(
      'event-calendar',
      '대회 일정 검토',
      '가상 시즌의 대회 일정을 확인합니다.',
      'planning', 3, 130, 3
    ),
    TASK(
      'event-review',
      '대회 운영 보고서',
      '완료된 게임 대회의 운영 데이터를 평가합니다.',
      'management', 3, 125, 3
    )
  ],

  brandAmbassador: [
    TASK(
      'brand-review',
      '가상 브랜드 활동 검토',
      '창작 브랜드 활동 정보를 정리합니다.',
      'communication', 1, 80, 1
    ),
    TASK(
      'brand-content',
      '가상 홍보 콘텐츠 제작',
      '게임 속 브랜드 홍보 활동을 진행합니다.',
      'creativity', 2, 100, 2
    ),
    TASK(
      'brand-report',
      '가상 계약 활동 보고서',
      '홍보 활동 및 가상 계약 기록을 검토합니다.',
      'negotiation', 2, 95, 2
    )
  ]

});


/* =========================================================
   07. ACHIEVEMENT DATABASE
========================================================= */

export const PROFESSION_ACHIEVEMENTS = Object.freeze([
  {
    id: 'first-activity',
    name: '새로운 시작',
    description: '첫 번째 직업 활동 완료',
    test: state => state.activities >= 1
  },
  {
    id: 'first-contract',
    name: '첫 번째 계약',
    description: '첫 가상 직업 계약 체결',
    test: state => state.contractsSigned >= 1
  },
  {
    id: 'professional',
    name: '진정한 전문가',
    description: '직업 레벨 25 달성',
    test: state => state.level >= 25
  },
  {
    id: 'hundred-activities',
    name: '경험의 가치',
    description: '직업 활동 100회 완료',
    test: state => state.activities >= 100
  },
  {
    id: 'elite-professional',
    name: '세계적인 전문가',
    description: '최고 전문가 등급 달성',
    test: state => state.rank >= 4
  },
  {
    id: 'max-level',
    name: '완벽한 커리어',
    description: '직업 레벨 100 달성',
    test: state => state.level >= 100
  },
  {
    id: 'legend',
    name: '직업의 전설',
    description: '레전드 직업 등급 달성',
    test: state => state.rank >= 5
  }
]);


/* =========================================================
   08. UTILITY FUNCTIONS
========================================================= */

const own = (object, key) =>
  Object.hasOwn(object, key);

const clone = value =>
  value == null
    ? value
    : JSON.parse(JSON.stringify(value));

function number(value, fallback = 0) {
  if (value == null) return fallback;

  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : fallback;
}

function clamp(value, minimum, maximum) {
  return Math.max(
    minimum,
    Math.min(
      maximum,
      number(value, minimum)
    )
  );
}

function integer(value, minimum, maximum) {
  return Math.round(
    clamp(value, minimum, maximum)
  );
}

function cleanText(value, maximum = 150) {
  return String(value ?? '')
    .trim()
    .slice(0, maximum);
}

function normalizeYear(year) {
  const match = String(year ?? '').match(/^\d{4}/);

  return integer(
    match
      ? Number(match[0])
      : PROFESSION_CONFIG.defaultYear,
    1900,
    2200
  );
}

function normalizeRole(role) {
  return own(PROFESSION_DATABASE, role)
    ? role
    : PROFESSION_MODES[role] || null;
}

function hash(value) {
  let result = 2166136261;

  for (const character of String(value)) {
    result ^= character.charCodeAt(0);
    result = Math.imul(result, 16777619);
  }

  return result >>> 0;
}

function randomValue(seed) {
  return hash(seed) / 4294967296;
}

function uniqueId(prefix) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`}`;
}

function pushLimited(array, value, maximum) {
  array.push(value);

  if (array.length > maximum) {
    array.splice(0, array.length - maximum);
  }
}

function safeCall(target, method, ...args) {
  try {
    if (typeof target?.[method] !== 'function') {
      return undefined;
    }

    return target[method](...args);

  } catch (error) {
    console.warn(
      `[BWP PROFESSIONS] ${method}`,
      error
    );

    return undefined;
  }
}

function getRequiredExperience(level) {
  return Math.round(
    100 + level * 22 + Math.pow(level, 1.35) * 3
  );
}

function emptySeasonStatistics(year) {
  return {
    year,
    activities: 0,
    qualityTotal: 0,
    experience: 0,
    raceStarts: 0,
    raceWins: 0,
    podiums: 0,
    salary: 0,
    bonuses: 0
  };
}


/* =========================================================
   09. PROFESSION PROFILE
========================================================= */

function createProfessionProfile(role, year, legacy = null) {
  const definition = PROFESSION_DATABASE[role];

  const skills = Object.fromEntries(
    SKILL_KEYS.map(key => [key, 40])
  );

  for (const key of definition.skills) {
    skills[key] = 52;
  }

  const legacyBonus = legacy && role !== 'athlete'
    ? integer(
        number(legacy.starts) / 40 +
        number(legacy.wins) / 5,
        0,
        12
      )
    : 0;

  if (legacyBonus) {
    for (const key of definition.skills) {
      skills[key] = integer(
        skills[key] + legacyBonus,
        0,
        99
      );
    }
  }

  return {
    role,
    startedYear: year,
    level: 1,
    experience: 0,
    totalExperience: 0,
    reputation: legacyBonus,
    rank: 0,
    skills,
    skillPoints: legacyBonus,
    activities: 0,
    successfulActivities: 0,
    excellenceActivities: 0,
    promotions: 0,
    contractsSigned: 0,
    completedSeasons: 0,
    totalEarnings: 0,
    achievements: [],
    seasonStatistics: emptySeasonStatistics(year),
    fictional: true
  };
}


/* =========================================================
   10. PROFESSIONAL EXPERIENCE ENGINE
========================================================= */

export class ProfessionExperienceEngine {

  constructor(manager) {
    this.manager = manager;
  }

  addExperience(profile, experience) {
    experience = integer(experience, 0, 5000);

    profile.experience += experience;

    profile.totalExperience += experience;

    profile.seasonStatistics.experience += experience;

    const previousLevel = profile.level;

    while (
      profile.level < PROFESSION_CONFIG.maximumLevel
    ) {
      const required = getRequiredExperience(
        profile.level
      );

      if (profile.experience < required) break;

      profile.experience -= required;

      profile.level++;

      profile.skillPoints += 2;
    }

    if (
      profile.level >= PROFESSION_CONFIG.maximumLevel
    ) {
      profile.experience = 0;
    }

    if (profile.level > previousLevel) {
      this.manager.emit('profession-level-up', {
        role: profile.role,
        previousLevel,
        level: profile.level,
        skillPoints: profile.skillPoints
      });
    }

    return profile.level - previousLevel;
  }

  addReputation(profile, value) {
    profile.reputation = integer(
      profile.reputation + number(value),
      0,
      PROFESSION_CONFIG.maximumReputation
    );

    return profile.reputation;
  }

  upgradeSkill(profile, skill, amount = 1) {
    if (!own(PROFESSION_SKILLS, skill)) {
      return false;
    }

    amount = integer(amount, 1, 10);

    const available = Math.min(
      amount,
      profile.skillPoints,
      PROFESSION_CONFIG.maximumSkill -
        profile.skills[skill]
    );

    if (available <= 0) return false;

    profile.skills[skill] += available;

    profile.skillPoints -= available;

    return {
      skill,
      value: profile.skills[skill],
      spent: available,
      remainingSkillPoints: profile.skillPoints
    };
  }

  getRank(profile) {
    let rank = 0;

    PROFESSION_RANKS.forEach((definition, index) => {
      if (
        profile.level >= definition.minimumLevel &&
        profile.reputation >= definition.minimumReputation &&
        profile.activities >= definition.minimumActivities
      ) {
        rank = index;
      }
    });

    return rank;
  }

  evaluatePromotion(profile) {
    const nextRank = this.getRank(profile);

    if (nextRank <= profile.rank) {
      return null;
    }

    const previousRank = profile.rank;

    profile.rank = nextRank;

    profile.promotions += nextRank - previousRank;

    const title = PROFESSION_DATABASE[
      profile.role
    ].titles[nextRank];

    const result = {
      role: profile.role,
      previousRank,
      rank: nextRank,
      title,
      year: this.manager.year
    };

    this.manager.recordCareerEvent(
      'profession-promoted',
      result
    );

    this.manager.addNews(
      '직업 승진',
      `${title} 등급에 도달했습니다.`
    );

    this.manager.emit(
      'profession-promoted',
      result
    );

    return result;
  }
}


/* =========================================================
   11. VIRTUAL FINANCIAL LEDGER

   Separate from athlete prize money and life economy.
   No real-world payments are involved.
========================================================= */

export class ProfessionEconomy {

  constructor(manager) {
    this.manager = manager;

    this.balance = 0;

    this.totalIncome = 0;

    this.totalExpenses = 0;

    this.ledger = [];
  }

  hasTransaction(reference) {
    return this.ledger.some(
      entry => entry.reference === reference
    );
  }

  credit(amount, type, description, reference) {
    amount = Math.max(
      0,
      Math.round(number(amount))
    );

    if (!amount) return false;

    if (
      reference &&
      this.hasTransaction(reference)
    ) return false;

    this.balance += amount;

    this.totalIncome += amount;

    const entry = {
      id: uniqueId('profession-credit'),
      type,
      amount,
      description: cleanText(description),
      reference: reference || null,
      year: this.manager.year,
      role: this.manager.currentRole,
      balance: this.balance,
      currency: PROFESSION_CONFIG.currency,
      virtual: true
    };

    pushLimited(
      this.ledger,
      entry,
      PROFESSION_CONFIG.maximumLedgerHistory
    );

    this.manager.markDirty();

    return clone(entry);
  }

  debit(amount, type, description, reference) {
    amount = Math.max(
      0,
      Math.round(number(amount))
    );

    if (
      !amount ||
      amount > this.balance
    ) return false;

    if (
      reference &&
      this.hasTransaction(reference)
    ) return false;

    this.balance -= amount;

    this.totalExpenses += amount;

    const entry = {
      id: uniqueId('profession-debit'),
      type,
      amount: -amount,
      description: cleanText(description),
      reference: reference || null,
      year: this.manager.year,
      role: this.manager.currentRole,
      balance: this.balance,
      currency: PROFESSION_CONFIG.currency,
      virtual: true
    };

    pushLimited(
      this.ledger,
      entry,
      PROFESSION_CONFIG.maximumLedgerHistory
    );

    this.manager.markDirty();

    return clone(entry);
  }

  getSummary() {
    return {
      balance: this.balance,
      totalIncome: this.totalIncome,
      totalExpenses: this.totalExpenses,
      currency: PROFESSION_CONFIG.currency,
      recentTransactions: clone(
        this.ledger.slice(-20).reverse()
      ),
      virtual: true
    };
  }

  getState() {
    return {
      balance: this.balance,
      totalIncome: this.totalIncome,
      totalExpenses: this.totalExpenses,
      ledger: clone(this.ledger)
    };
  }

  restoreState(state = {}) {
    this.balance = Math.max(
      0,
      number(state.balance)
    );

    this.totalIncome = Math.max(
      0,
      number(state.totalIncome)
    );

    this.totalExpenses = Math.max(
      0,
      number(state.totalExpenses)
    );

    this.ledger = Array.isArray(state.ledger)
      ? clone(
          state.ledger.slice(
            -PROFESSION_CONFIG.maximumLedgerHistory
          )
        )
      : [];

    return true;
  }
}


/* =========================================================
   12. EMPLOYMENT CONTRACT ENGINE
========================================================= */

export class ProfessionContractEngine {

  constructor(manager) {
    this.manager = manager;

    this.activeContract = null;

    this.history = [];
  }

  getSalary(role, rank, multiplier = 1) {
    const definition = PROFESSION_DATABASE[role];

    if (!definition) return 0;

    const rankDefinition = PROFESSION_RANKS[
      integer(rank, 0, PROFESSION_RANKS.length - 1)
    ];

    return Math.round(
      definition.startingSalary *
      rankDefinition.salaryMultiplier *
      multiplier
    );
  }

  getOffers(role = this.manager.currentRole) {
    const profile = this.manager.profiles.get(role);

    const definition = PROFESSION_DATABASE[role];

    if (!definition || !profile) return [];

    if (
      role === 'athlete' &&
      this.manager.career?.profile?.retired
    ) return [];

    const country =
      this.manager.career?.profile?.country ||
      this.manager.country;

    const year = this.manager.year;

    return definition.employers.map(
      (employer, index) => {

        const id =
          `job-${year}-${country}-${role}-${index}`;

        const duration = index + 1;

        const minimumRank = Math.max(
          0,
          index - 1
        );

        const salaryMultiplier =
          0.95 + index * 0.20;

        const salary = this.getSalary(
          role,
          profile.rank,
          salaryMultiplier
        );

        return {
          id,
          role,
          roleName: definition.name,
          employer: `${country} ${employer} ${index + 1}`,
          country,
          duration,
          annualSalary: salary,
          maximumBonus: Math.round(salary * 0.20),
          minimumRank,
          eligible: profile.rank >= minimumRank,
          startYear: year,
          endYear: year + duration,
          currency: PROFESSION_CONFIG.currency,
          virtual: true
        };
      }
    );
  }

  acceptOffer(offerId, options = {}) {
    if (
      options.confirmed !== true ||
      this.manager.isRaceActive()
    ) return false;

    if (this.activeContract) {
      return this.manager.fail(
        '현재 진행 중인 가상 계약이 있습니다.'
      );
    }

    const offer = this.getOffers().find(
      entry => entry.id === offerId
    );

    if (!offer || !offer.eligible) {
      return this.manager.fail(
        '계약 조건을 충족하지 못했습니다.'
      );
    }

    this.activeContract = {
      ...offer,
      contractId: uniqueId('bwp-job-contract'),
      status: 'active',
      paidYears: [],
      totalSalaryPaid: 0,
      totalBonusPaid: 0,
      signedAt: Date.now()
    };

    const profile = this.manager.getCurrentProfile();

    profile.contractsSigned++;

    this.manager.recordCareerEvent(
      'profession-contract-signed',
      clone(this.activeContract)
    );

    this.manager.evaluateAchievements(profile);

    this.manager.markDirty();

    this.manager.emit('profession-contract-signed', {
      contract: clone(this.activeContract)
    });

    return clone(this.activeContract);
  }

  closeContract(status = 'completed') {
    if (!this.activeContract) return false;

    const completed = {
      ...clone(this.activeContract),
      status,
      closedYear: this.manager.year
    };

    pushLimited(
      this.history,
      completed,
      PROFESSION_CONFIG.maximumContractHistory
    );

    this.activeContract = null;

    this.manager.markDirty();

    this.manager.emit('profession-contract-closed', {
      contract: completed
    });

    return completed;
  }

  resign(options = {}) {
    if (
      options.confirmed !== true ||
      this.manager.isRaceActive()
    ) return false;

    return this.closeContract('resigned');
  }

  settleSeason(year) {
    const contract = this.activeContract;

    if (!contract) return null;

    if (
      year < contract.startYear ||
      year >= contract.endYear ||
      contract.paidYears.includes(year)
    ) return null;

    const profile = this.manager.profiles.get(
      contract.role
    );

    if (!profile) return null;

    const stats = profile.seasonStatistics;

    const quality = stats.activities > 0
      ? stats.qualityTotal / stats.activities
      : 0;

    const target = contract.role === 'athlete'
      ? 8
      : 15;

    const completion = clamp(
      stats.activities / target,
      0,
      1
    );

    const performanceMultiplier =
      completion * clamp(quality / 100, 0, 1);

    const salary = contract.annualSalary;

    const bonus = Math.round(
      contract.maximumBonus * performanceMultiplier
    );

    const reference =
      `${contract.contractId}:${year}`;

    const salaryEntry =
      this.manager.economy.credit(
        salary,
        'annual-salary',
        `${year}시즌 가상 연봉`,
        `${reference}:salary`
      );

    const bonusEntry = bonus > 0
      ? this.manager.economy.credit(
          bonus,
          'performance-bonus',
          `${year}시즌 가상 성과급`,
          `${reference}:bonus`
        )
      : null;

    contract.paidYears.push(year);

    if (salaryEntry) {
      contract.totalSalaryPaid += salary;
      stats.salary += salary;
      profile.totalEarnings += salary;
    }

    if (bonusEntry) {
      contract.totalBonusPaid += bonus;
      stats.bonuses += bonus;
      profile.totalEarnings += bonus;
    }

    return {
      contractId: contract.contractId,
      employer: contract.employer,
      year,
      salary: salaryEntry ? salary : 0,
      bonus: bonusEntry ? bonus : 0,
      performance: Math.round(
        performanceMultiplier * 100
      ),
      virtual: true
    };
  }

  checkExpiration(year) {
    if (
      this.activeContract &&
      year >= this.activeContract.endYear
    ) {
      return this.closeContract('completed');
    }

    return null;
  }

  getState() {
    return {
      activeContract: clone(this.activeContract),
      history: clone(this.history)
    };
  }

  restoreState(state = {}) {
    const contract = state.activeContract;

    this.activeContract = (
      contract &&
      normalizeRole(contract.role) &&
      contract.status === 'active' &&
      contract.contractId &&
      number(contract.annualSalary) >= 0 &&
      number(contract.endYear) >
        number(contract.startYear)
    ) ? {
      ...clone(contract),
      annualSalary: integer(
        contract.annualSalary,
        0,
        10000000
      ),
      maximumBonus: integer(
        contract.maximumBonus,
        0,
        2000000
      ),
      paidYears: Array.isArray(contract.paidYears)
        ? contract.paidYears.map(Number)
        : [],
      virtual: true
    } : null;

    this.history = Array.isArray(state.history)
      ? clone(
          state.history.slice(
            -PROFESSION_CONFIG.maximumContractHistory
          )
        )
      : [];

    return true;
  }
}


/* =========================================================
   13. PROFESSIONAL TASK ENGINE
========================================================= */

export class ProfessionTaskEngine {

  constructor(manager) {
    this.manager = manager;

    this.completedKeys = new Set();

    this.currentPeriod = null;

    this.weeklyCount = 0;

    this.history = [];
  }

  synchronizePeriod() {
    const period = this.manager.getWorkPeriod();

    if (period !== this.currentPeriod) {
      this.currentPeriod = period;
      this.weeklyCount = 0;
      this.completedKeys.clear();
    }

    return period;
  }

  getTasks(role = this.manager.currentRole) {
    const period = this.synchronizePeriod();

    const tasks = PROFESSION_TASKS[role] || [];

    return tasks.map(task => {

      const key = `${period}:${role}:${task.id}`;

      return {
        ...task,
        role,
        period,
        completed: this.completedKeys.has(key),
        available:
          !this.completedKeys.has(key) &&
          this.weeklyCount <
            PROFESSION_CONFIG.maximumWeeklyTasks
      };
    });
  }

  completeTask(taskId, options = {}) {
    if (this.manager.isRaceActive()) {
      return this.manager.fail(
        '게임 경기 진행 중에는 직업 활동을 할 수 없습니다.'
      );
    }

    const role = this.manager.currentRole;

    const profile = this.manager.getCurrentProfile();

    const period = this.synchronizePeriod();

    const task = this.getTasks(role).find(
      entry => entry.id === taskId
    );

    if (!task || !task.available) {
      return this.manager.fail(
        '이미 완료했거나 사용할 수 없는 직업 활동입니다.'
      );
    }

    const report = this.manager.buildTaskReport(
      task,
      options
    );

    if (!report) {
      return this.manager.fail(
        '활동에 필요한 게임 데이터가 부족합니다.'
      );
    }

    const key = `${period}:${role}:${task.id}`;

    const primarySkill = number(
      profile.skills[task.skill],
      40
    );

    const averageSkill =
      Object.values(profile.skills).reduce(
        (sum, value) => sum + value,
        0
      ) / SKILL_KEYS.length;

    const variation = randomValue(
      `${this.manager.ownerId}:${key}`
    ) * 18;

    const quality = integer(
      primarySkill * 0.60 +
      averageSkill * 0.25 +
      profile.level * 0.12 +
      22 +
      variation -
      task.difficulty * 4,
      35,
      100
    );

    const grade =
      quality >= 90 ? 'S' :
      quality >= 80 ? 'A' :
      quality >= 70 ? 'B' :
      quality >= 60 ? 'C' : 'D';

    const earnedExperience = Math.round(
      task.experience * (0.65 + quality / 100)
    );

    const earnedReputation =
      quality >= 60 ? task.reputation : 0;

    this.completedKeys.add(key);

    this.weeklyCount++;

    profile.activities++;

    profile.seasonStatistics.activities++;

    profile.seasonStatistics.qualityTotal += quality;

    if (quality >= 70) {
      profile.successfulActivities++;
    }

    if (quality >= 90) {
      profile.excellenceActivities++;
    }

    this.manager.experience.addExperience(
      profile,
      earnedExperience
    );

    this.manager.experience.addReputation(
      profile,
      earnedReputation
    );

    const entry = {
      id: uniqueId('profession-activity'),
      taskId,
      role,
      name: task.name,
      year: this.manager.year,
      period,
      quality,
      grade,
      experience: earnedExperience,
      reputation: earnedReputation,
      report: clone(report),
      note: cleanText(options.note, 500),
      fictional: true
    };

    pushLimited(
      this.history,
      entry,
      PROFESSION_CONFIG.maximumTaskHistory
    );

    this.manager.experience.evaluatePromotion(
      profile
    );

    this.manager.evaluateAchievements(profile);

    this.manager.markDirty();

    this.manager.emit('profession-task-completed', {
      activity: clone(entry)
    });

    return clone(entry);
  }

  getHistory(filters = {}) {
    const limit = integer(
      filters.limit ?? 100,
      1,
      500
    );

    return this.history
      .filter(entry => {
        if (
          filters.role &&
          entry.role !== filters.role
        ) return false;

        if (
          filters.year &&
          entry.year !== Number(filters.year)
        ) return false;

        return true;
      })
      .slice(-limit)
      .reverse()
      .map(clone);
  }

  getState() {
    return {
      completedKeys: [...this.completedKeys],
      currentPeriod: this.currentPeriod,
      weeklyCount: this.weeklyCount,
      history: clone(this.history)
    };
  }

  restoreState(state = {}) {
    this.completedKeys = new Set(
      Array.isArray(state.completedKeys)
        ? state.completedKeys.slice(0, 100)
        : []
    );

    this.currentPeriod =
      state.currentPeriod || null;

    this.weeklyCount = integer(
      state.weeklyCount,
      0,
      PROFESSION_CONFIG.maximumWeeklyTasks
    );

    this.history = Array.isArray(state.history)
      ? clone(
          state.history.slice(
            -PROFESSION_CONFIG.maximumTaskHistory
          )
        )
      : [];

    return true;
  }
}


/* =========================================================
   14. MAIN PROFESSIONAL CAREER MANAGER
========================================================= */

export class BWPProfessions {

  constructor(options = {}) {
    this.api = options.api || null;

    this.career = options.career || null;
    this.season = options.season || null;
    this.roster = options.roster || null;
    this.venues =
      options.venues ||
      options.venueManager ||
      null;

    this.race = options.race || null;
    this.raceAI = options.raceAI || null;
    this.timing = options.timing || null;
    this.life = options.life || null;
    this.npcManager = options.npcManager || null;

    this.saveManager = options.saveManager || null;
    this.saveAdapter = options.saveAdapter || null;
    this.slotId = options.slotId || null;

    this.autoSave = options.autoSave !== false;

    this.ownerId =
      this.career?.profile?.id ||
      options.ownerId ||
      'standalone-profession';

    this.country =
      this.career?.profile?.country ||
      options.country ||
      'KOR';

    this.year = normalizeYear(
      this.career?.profile?.currentYear ||
      options.year ||
      this.season?.dateEngine?.year
    );

    this.currentRole =
      normalizeRole(this.career?.profile?.profession) ||
      normalizeRole(options.profession) ||
      normalizeRole(options.mode) ||
      'athlete';

    this.profiles = new Map();

    this.careerHistory = [];
    this.seasonHistory = [];
    this.news = [];

    this.processedRaceIds = new Set();

    this.manualWeek = 1;

    this.connections = [];

    this.experience =
      new ProfessionExperienceEngine(this);

    this.economy =
      new ProfessionEconomy(this);

    this.contracts =
      new ProfessionContractEngine(this);

    this.tasks =
      new ProfessionTaskEngine(this);

    this.legacy = this.captureAthleteLegacy();

    this.ensureProfile(this.currentRole);

    this.teamBudget = 100000;

    this.organizationHistory = [];

    this.lastError = null;

    this.revision = 0;
    this.savedRevision = 0;
    this.saveTimer = null;
    this.savePromise = null;

    this.initialized = false;
    this.disposed = false;
    this.transitioning = false;

    this.abortController = new AbortController();
  }

  initialize() {
    if (
      this.initialized ||
      this.disposed
    ) return this;

    this.connectModules();

    if (typeof document !== 'undefined') {

      const signal = this.abortController.signal;

      document.addEventListener(
        'bwp:race:race-finished',
        event => {
          const result =
            event.detail?.result ||
            safeCall(this.getRace(), 'getResults');

          if (result) {
            this.recordRaceResult(result);
          }
        },
        { signal }
      );

      document.addEventListener(
        'bwp:season:season-started',
        event => {
          const year = event.detail?.year;

          if (year != null) {
            this.synchronizeYear(year);
          }
        },
        { signal }
      );

      for (const type of [
        'career-created',
        'career-restored'
      ]) {
        document.addEventListener(
          `bwp:career:${type}`,
          () => this.ensureOwner(),
          { signal }
        );
      }
    }

    this.initialized = true;

    this.markDirty();

    return this;
  }

  fail(message) {
    this.lastError = message;

    return false;
  }

  getRace() {
    return this.career?.race || this.race;
  }

  isRaceActive() {
    return Boolean(
      safeCall(this.getRace(), 'isActive')
    );
  }

  ensureProfile(role) {
    role = normalizeRole(role);

    if (!role) return null;

    if (!this.profiles.has(role)) {
      const profile = createProfessionProfile(
        role,
        this.year,
        this.legacy
      );

      this.profiles.set(role, profile);
    }

    return this.profiles.get(role);
  }

  getCurrentProfile() {
    return this.ensureProfile(this.currentRole);
  }

  ensureOwner() {
    const profile = this.career?.profile;

    if (!profile?.id) return true;

    if (profile.id === this.ownerId) {
      this.country = profile.country || this.country;
      return true;
    }

    if (this.savePromise) {
      return this.fail(
        '현재 가상 직업 기록을 저장 중입니다.'
      );
    }

    clearTimeout(this.saveTimer);

    this.ownerId = profile.id;

    this.country = profile.country || 'KOR';

    this.year = normalizeYear(profile.currentYear);

    this.currentRole =
      normalizeRole(profile.profession) ||
      'athlete';

    this.profiles.clear();

    this.legacy = this.captureAthleteLegacy();

    this.ensureProfile(this.currentRole);

    this.careerHistory = [];
    this.seasonHistory = [];
    this.news = [];

    this.processedRaceIds.clear();

    this.economy = new ProfessionEconomy(this);
    this.contracts = new ProfessionContractEngine(this);
    this.tasks = new ProfessionTaskEngine(this);

    this.manualWeek = 1;
    this.teamBudget = 100000;
    this.organizationHistory = [];

    this.markDirty();

    return true;
  }


  /* =======================================================
     15. PROFESSIONAL WORK PERIOD
  ======================================================= */

  getWorkPeriod() {
    const source =
      this.season?.dateEngine?.date ||
      safeCall(this.season?.dateEngine, 'getDate');

    if (source != null) {
      const date = source instanceof Date
        ? source
        : new Date(source);

      if (Number.isFinite(date.getTime())) {

        const week = Math.floor(
          date.getTime() / 604800000
        );

        return `${this.year}:calendar-week:${week}`;
      }
    }

    return `${this.year}:virtual-week:${this.manualWeek}`;
  }

  advanceWorkWeek() {
    if (
      this.isRaceActive() ||
      this.season?.dateEngine ||
      this.manualWeek >= 52
    ) return false;

    this.manualWeek++;

    this.tasks.synchronizePeriod();

    this.markDirty();

    return this.manualWeek;
  }


  /* =======================================================
     16. ATHLETE LEGACY / RETIREMENT CAREER
  ======================================================= */

  captureAthleteLegacy() {
    const profile = this.career?.profile;

    if (!profile) return null;

    const stats =
      safeCall(this.career, 'getStatistics') ||
      this.career?.stats ||
      {};

    const legacy =
      safeCall(this.career, 'getLegacySummary') ||
      {};

    return {
      athleteId: profile.id || null,
      name: profile.name || null,
      country: profile.country || this.country,
      starts: number(stats.starts),
      wins: number(stats.wins),
      podiums: number(stats.podiums),
      overall: number(
        profile.overall ||
        legacy.overall
      ),
      retirementYear:
        profile.retirementYear || null,
      retired: Boolean(profile.retired),
      medals: clone(legacy.medals || []),
      trophies: clone(legacy.trophies || []),
      fictional: true
    };
  }

  getAvailableProfessions() {
    const careerProfile = this.career?.profile;

    return Object.entries(PROFESSION_DATABASE)
      .map(([role, definition]) => {

        const unlocked = !(
          careerProfile?.retired &&
          role === 'athlete'
        );

        const requiresRetirement = Boolean(
          careerProfile &&
          !careerProfile.retired &&
          careerProfile.profession === 'athlete' &&
          role !== 'athlete'
        );

        return {
          id: role,
          name: definition.name,
          category: definition.category,
          description: definition.description,
          startingSalary: definition.startingSalary,
          unlocked,
          requiresRetirement,
          current: role === this.currentRole,
          started: this.profiles.has(role),
          skills: definition.skills.map(key => ({
            id: key,
            name: PROFESSION_SKILLS[key]
          })),
          virtual: true
        };
      });
  }

  switchProfession(role, options = {}) {
    role = normalizeRole(role);

    if (
      !role ||
      options.confirmed !== true ||
      this.isRaceActive()
    ) return false;

    if (!this.ensureOwner()) return false;

    if (role === this.currentRole) {
      return this.getProfessionProfile(role);
    }

    if (this.contracts.activeContract) {
      return this.fail(
        '직업을 변경하려면 기존 가상 계약을 먼저 종료해야 합니다.'
      );
    }

    const careerProfile = this.career?.profile;

    if (
      role === 'athlete' &&
      careerProfile?.retired
    ) {
      return this.fail(
        '은퇴한 선수는 기존 선수 커리어로 복귀할 수 없습니다.'
      );
    }

    if (
      careerProfile &&
      !careerProfile.retired &&
      careerProfile.profession === 'athlete' &&
      role !== 'athlete'
    ) {
      return this.fail(
        '선수 커리어 종료 후 새로운 직업을 선택할 수 있습니다.'
      );
    }

    const previousRole = this.currentRole;

    if (careerProfile?.retired) {
      this.legacy = this.captureAthleteLegacy();
    }

    if (careerProfile) {

      if (
        typeof this.career.changeProfession !==
        'function'
      ) {
        return this.fail(
          'career.js의 직업 변경 기능이 연결되지 않았습니다.'
        );
      }

      const changed = safeCall(
        this.career,
        'changeProfession',
        role
      );

      if (
        changed === false ||
        this.career.profile?.profession !== role
      ) {
        return this.fail(
          '기존 커리어 엔진에서 직업 변경을 허용하지 않았습니다.'
        );
      }
    }

    this.currentRole = role;

    this.ensureProfile(role);

    this.recordCareerEvent(
      'profession-changed',
      {
        previousRole,
        role,
        retiredAthlete:
          Boolean(careerProfile?.retired)
      }
    );

    this.addNews(
      '새로운 직업',
      `${PROFESSION_DATABASE[role].name} 커리어를 시작했습니다.`
    );

    this.markDirty();

    this.emit('profession-changed', {
      previousRole,
      role,
      profile: this.getProfessionProfile(role)
    });

    return this.getProfessionProfile(role);
  }

  getPostRetirementDashboard() {
    const legacy = this.captureAthleteLegacy() ||
      this.legacy;

    return {
      athleteLegacy: clone(legacy),
      professions: this.getAvailableProfessions(),
      startedProfessions:
        this.getAllProfessionProfiles(),
      recommendedRoles: [
        'headCoach',
        'coach',
        'analyst',
        'academyDirector',
        'commentator'
      ].map(role => ({
        role,
        name: PROFESSION_DATABASE[role].name
      })),
      fictional: true
    };
  }


  /* =======================================================
     17. PROFESSIONAL PROFILE AND SKILLS
  ======================================================= */

  getProfessionProfile(role = this.currentRole) {
    const profile = this.profiles.get(role);

    if (!profile) return null;

    const definition = PROFESSION_DATABASE[role];

    const rankDefinition =
      PROFESSION_RANKS[profile.rank];

    const nextRank =
      PROFESSION_RANKS[profile.rank + 1] || null;

    const requiredExperience =
      getRequiredExperience(profile.level);

    return {
      ...clone(profile),

      name: definition.name,

      title: definition.titles[profile.rank],

      rankName: rankDefinition.name,

      nextLevelExperience: requiredExperience,

      levelProgress:
        profile.level >= 100
          ? 100
          : Math.round(
              profile.experience /
              requiredExperience * 100
            ),

      estimatedAnnualSalary:
        this.contracts.getSalary(
          role,
          profile.rank
        ),

      nextPromotion: nextRank
        ? {
            rank: nextRank.name,
            requiredLevel:
              nextRank.minimumLevel,
            requiredReputation:
              nextRank.minimumReputation,
            requiredActivities:
              nextRank.minimumActivities,
            missingLevel: Math.max(
              0,
              nextRank.minimumLevel - profile.level
            ),
            missingReputation: Math.max(
              0,
              nextRank.minimumReputation -
                profile.reputation
            ),
            missingActivities: Math.max(
              0,
              nextRank.minimumActivities -
                profile.activities
            )
          }
        : null,

      radar: definition.skills.map(key => ({
        key,
        name: PROFESSION_SKILLS[key],
        value: profile.skills[key]
      })),

      currency: PROFESSION_CONFIG.currency,

      virtual: true
    };
  }

  getAllProfessionProfiles() {
    return [...this.profiles.keys()]
      .map(role =>
        this.getProfessionProfile(role)
      );
  }

  upgradeSkill(skill, amount = 1) {
    if (this.isRaceActive()) return false;

    const profile = this.getCurrentProfile();

    const upgraded = this.experience.upgradeSkill(
      profile,
      skill,
      amount
    );

    if (!upgraded) return false;

    this.markDirty();

    this.emit(
      'profession-skill-upgraded',
      upgraded
    );

    return upgraded;
  }


  /* =======================================================
     18. PROFESSIONAL ACTIVITY REPORTS

     Read-only access to connected game modules.
     Large databases are reduced to compact summaries.
  ======================================================= */

  buildTaskReport(task, options = {}) {
    const country =
      this.career?.profile?.country ||
      this.country;

    const gender =
      options.gender === 'female'
        ? 'female'
        : 'male';

    const ageGroup = [
      'youth',
      'junior',
      'senior'
    ].includes(options.ageGroup)
      ? options.ageGroup
      : 'senior';

    const report = {
      taskId: task.id,
      role: this.currentRole,
      year: this.year,
      country,
      generatedAt: Date.now(),
      fictional: true,
      dataAvailable: true
    };

    const compactAthlete = athlete => athlete
      ? {
          id: athlete.id,
          name: athlete.name,
          country: athlete.country,
          age: athlete.age,
          overall: athlete.overall,
          potential: athlete.potential
        }
      : null;

    const getRoster = () => {
      return safeCall(
        this.roster,
        'searchAthletes',
        {
          country,
          gender,
          ageGroup,
          pageSize: 12
        }
      );
    };

    const getNextEvent = () => {
      const event = safeCall(
        this.season,
        'getNextCompetition'
      );

      return event
        ? {
            id: event.id,
            name: event.name,
            date: event.date,
            venueName: event.venueName,
            level: event.level
          }
        : null;
    };

    const getRaceSummary = () => {
      const result =
        safeCall(this.getRace(), 'getResults') ||
        safeCall(this.timing, 'getLastReport');

      if (!result) return null;

      return {
        id: result.id || result.raceId || null,
        eventName: result.eventName || null,
        winner: clone(result.winner || null),
        rank: result.rank ?? null,
        finishTime: result.finishTime ?? null,
        topResults: Array.isArray(result.rows)
          ? result.rows.slice(0, 10).map(row => ({
              id: row.id,
              name: row.name,
              rank: row.rank,
              time:
                row.officialTime ??
                row.adjustedTime ??
                row.finishTime ??
                null
            }))
          : []
      };
    };

    switch (task.id) {

      case 'headcoach-selection': {
        const selection = safeCall(
          this.roster,
          'getNationalTeam',
          country,
          { gender, ageGroup }
        );

        if (!selection) return null;

        report.nationalTeam =
          (selection.nationalTeam || [])
            .map(compactAthlete);

        report.developmentTeam =
          (selection.developmentTeam || [])
            .map(compactAthlete);

        report.provisional =
          Boolean(selection.provisional);

        break;
      }

      case 'coach-growth':
      case 'coach-feedback':
      case 'coach-development':
      case 'manager-roster': {
        const roster = getRoster();

        if (!roster) return null;

        report.totalAthletes = roster.total;

        report.athletes = (
          roster.rows || []
        ).map(compactAthlete);

        report.averageOverall =
          report.athletes.length
            ? Math.round(
                report.athletes.reduce(
                  (sum, athlete) =>
                    sum + number(athlete.overall),
                  0
                ) / report.athletes.length
              )
            : 0;

        break;
      }

      case 'analyst-comparison': {
        if (
          !options.firstId ||
          !options.secondId ||
          options.firstId === options.secondId
        ) return null;

        const comparison = safeCall(
          this.roster,
          'compareAthletes',
          options.firstId,
          options.secondId
        );

        if (!comparison) return null;

        report.athleteA = compactAthlete(
          comparison.athleteA
        );

        report.athleteB = compactAthlete(
          comparison.athleteB
        );

        report.overallDifference =
          comparison.overallDifference;

        report.attributes = clone(
          comparison.attributes || []
        );

        break;
      }

      case 'analyst-season':
      case 'headcoach-review':
      case 'academy-growth': {
        const stats = safeCall(
          this.roster,
          'getCountryStatistics',
          country
        );

        if (!stats) return null;

        report.population = stats.total;
        report.groups = clone(stats.groups);
        report.topAthletes = (
          stats.topAthletes || []
        ).slice(0, 10).map(compactAthlete);

        break;
      }

      case 'academy-scout': {
        const prospects = safeCall(
          this.roster,
          'findProspects',
          {
            country,
            maximumAge: 20,
            minimumPotential: 80,
            pageSize: 15
          }
        );

        if (!prospects) return null;

        report.totalProspects = prospects.total;

        report.prospects = (
          prospects.rows || []
        ).map(compactAthlete);

        break;
      }

      case 'analyst-race':
      case 'media-result':
      case 'event-review':
      case 'athlete-review': {
        report.race = getRaceSummary();

        if (!report.race) return null;

        break;
      }

      case 'headcoach-calendar':
      case 'athlete-season-plan':
      case 'media-preview':
      case 'event-calendar': {
        report.nextEvent = getNextEvent();

        report.dataAvailable =
          Boolean(report.nextEvent);

        if (!report.dataAvailable) return null;

        break;
      }

      case 'service-inventory':
      case 'service-condition': {
        const inventory = safeCall(
          this.life?.economy,
          'getInventory'
        );

        const equipment = safeCall(
          this.career?.player,
          'getEquipment'
        );

        if (inventory == null && equipment == null) {
          return null;
        }

        report.inventoryCount =
          Array.isArray(inventory)
            ? inventory.length
            : inventory instanceof Map
              ? inventory.size
              : Object.keys(inventory || {}).length;

        report.equipment = clone(
          equipment || null
        );

        break;
      }

      case 'service-environment': {
        const environment =
          safeCall(
            this.venues,
            'getDashboard'
          )?.environment ||
          safeCall(
            this.career?.world,
            'getEnvironmentInfo'
          );

        if (!environment) return null;

        report.environment = {
          venueName: environment.venueName || null,
          weather: environment.weather || null,
          temperature: environment.temperature ?? null,
          wind: environment.wind ?? null,
          gameSimulation: true
        };

        break;
      }

      case 'manager-contract': {
        const transfers = safeCall(
          this.roster,
          'getTransferHistory',
          { year: this.year }
        );

        if (!Array.isArray(transfers)) return null;

        report.totalTransfers = transfers.length;

        report.recentTransfers =
          clone(transfers.slice(-10));

        break;
      }

      case 'manager-budget':
      case 'academy-management': {
        report.teamBudget = this.teamBudget;
        report.currency = 'BWP';

        report.recentProjects = clone(
          this.organizationHistory.slice(-10)
        );

        break;
      }

      case 'event-venue': {
        const venues = safeCall(
          this.venues,
          'getVenues',
          { country }
        );

        if (!Array.isArray(venues)) return null;

        report.venues = venues
          .slice(0, 15)
          .map(venue => ({
            id: venue.id,
            name: venue.name,
            grade: venue.grade,
            capacity: venue.capacity,
            fictional: true
          }));

        break;
      }

      case 'media-feature': {
        const athlete = options.athleteId
          ? safeCall(
              this.roster,
              'getAthlete',
              options.athleteId,
              { includeContracts: false }
            )
          : getRoster()?.rows?.[0];

        if (!athlete) return null;

        report.athlete = compactAthlete(athlete);

        break;
      }

      case 'athlete-media':
      case 'brand-review':
      case 'brand-content':
      case 'brand-report': {
        report.content = cleanText(
          options.content ||
          options.note,
          500
        );

        report.contract = clone(
          this.contracts.activeContract
        );

        break;
      }

      default:
        return null;
    }

    return report;
  }


  /* =======================================================
     19. SCOUTING AND TEAM MANAGEMENT
  ======================================================= */

  getScoutingCandidates(options = {}) {
    if (![
      'headCoach',
      'coach',
      'teamManager',
      'academyDirector',
      'analyst'
    ].includes(this.currentRole)) {
      return [];
    }

    return safeCall(
      this.roster,
      'findProspects',
      {
        country: this.country,
        minimumPotential: 80,
        pageSize: 50,
        ...options
      }
    ) || null;
  }

  addScoutTarget(athleteId, note = '') {
    if (
      this.isRaceActive() ||
      ![
        'headCoach',
        'coach',
        'teamManager',
        'academyDirector',
        'analyst'
      ].includes(this.currentRole)
    ) return false;

    const added = safeCall(
      this.roster,
      'addScoutTarget',
      athleteId,
      cleanText(note, 500)
    );

    if (!added) return false;

    this.recordCareerEvent(
      'scout-target-added',
      { athleteId }
    );

    this.markDirty();

    return true;
  }

  requestTeamTransfer(
    athleteId,
    team,
    options = {}
  ) {
    if (
      this.currentRole !== 'teamManager' ||
      options.confirmed !== true ||
      this.isRaceActive()
    ) return false;

    const athlete = safeCall(
      this.roster,
      'getAthlete',
      athleteId
    );

    if (
      !athlete ||
      athlete.country !== this.country
    ) {
      return this.fail(
        '관리 대상 국가의 가상 선수만 이적할 수 있습니다.'
      );
    }

    const transferred = safeCall(
      this.roster,
      'transferAthlete',
      athleteId,
      team,
      { confirmed: true }
    );

    if (!transferred) {
      return this.fail(
        '이적 기간 또는 선수 이적 조건을 확인해주세요.'
      );
    }

    this.recordCareerEvent(
      'team-transfer-managed',
      { athleteId, team }
    );

    this.markDirty();

    return true;
  }

  getNationalTeam(options = {}) {
    return safeCall(
      this.roster,
      'getNationalTeam',
      options.country || this.country,
      {
        gender: options.gender || 'male',
        ageGroup: options.ageGroup || 'senior',
        provisional: options.provisional
      }
    ) || null;
  }

  finalizeNationalSelections(options = {}) {
    if (
      this.currentRole !== 'headCoach' ||
      options.confirmed !== true ||
      this.isRaceActive()
    ) return false;

    const result = safeCall(
      this.roster,
      'finalizeNationalSelections',
      { confirmed: true }
    );

    if (!result) return false;

    this.recordCareerEvent(
      'national-selection-completed',
      { country: this.country }
    );

    this.markDirty();

    return true;
  }


  /* =======================================================
     20. ORGANIZATION PROJECTS

     Virtual management budgets.
     Project scores do not alter real athlete performance.
  ======================================================= */

  getOrganizationProjects() {
    const projects = {
      headCoach: [
        ['team-analysis', '대표팀 데이터 시스템', 10000],
        ['season-management', '시즌 운영 시스템', 15000]
      ],

      coach: [
        ['development-db', '선수 성장 데이터베이스', 8000],
        ['evaluation-system', '게임 평가 시스템', 12000]
      ],

      analyst: [
        ['analysis-platform', '전력분석 플랫폼', 18000],
        ['statistics-db', '경기 통계 데이터베이스', 12000]
      ],

      service: [
        ['inventory-system', '가상 장비 관리 시스템', 9000],
        ['service-db', '서비스 기록 시스템', 11000]
      ],

      teamManager: [
        ['team-office', '팀 운영 시스템', 20000],
        ['contract-db', '선수 계약 데이터베이스', 12000]
      ],

      academyDirector: [
        ['academy-db', '유망주 관리 데이터베이스', 16000],
        ['academy-office', '아카데미 운영센터', 22000]
      ],

      commentator: [
        ['media-studio', '가상 중계 스튜디오', 20000],
        ['media-db', '경기 해설 자료 시스템', 9000]
      ],

      eventDirector: [
        ['event-display', '게임 대회 정보 시스템', 18000],
        ['event-calendar-db', '대회 일정 관리 시스템', 12000]
      ],

      brandAmbassador: [
        ['brand-content-system', '가상 홍보 콘텐츠 시스템', 10000]
      ]
    };

    return (projects[this.currentRole] || [])
      .map(([id, name, cost]) => ({
        id,
        name,
        cost,
        currency: 'BWP',
        completed: this.organizationHistory.some(
          entry =>
            entry.projectId === id &&
            entry.year === this.year
        ),
        affordable: this.teamBudget >= cost,
        virtual: true
      }));
  }

  completeOrganizationProject(
    projectId,
    options = {}
  ) {
    if (
      options.confirmed !== true ||
      this.isRaceActive()
    ) return false;

    const project =
      this.getOrganizationProjects().find(
        entry => entry.id === projectId
      );

    if (
      !project ||
      project.completed ||
      !project.affordable
    ) return false;

    this.teamBudget -= project.cost;

    const entry = {
      id: uniqueId('profession-project'),
      projectId,
      name: project.name,
      role: this.currentRole,
      year: this.year,
      cost: project.cost,
      remainingBudget: this.teamBudget,
      virtual: true
    };

    pushLimited(
      this.organizationHistory,
      entry,
      500
    );

    const profile = this.getCurrentProfile();

    this.experience.addExperience(
      profile,
      200
    );

    this.experience.addReputation(
      profile,
      2
    );

    this.experience.evaluatePromotion(profile);

    this.evaluateAchievements(profile);

    this.recordCareerEvent(
      'organization-project-completed',
      entry
    );

    this.markDirty();

    return clone(entry);
  }


  /* =======================================================
     21. ATHLETE RACE RESULT CONNECTION
  ======================================================= */

  recordRaceResult(result = {}) {
    if (
      this.currentRole !== 'athlete' ||
      !this.ensureOwner() ||
      this.career?.profile?.retired
    ) return false;

    const raceId = cleanText(
      result.raceId || result.id,
      180
    );

    if (
      !raceId ||
      this.processedRaceIds.has(raceId)
    ) return false;

    const rows = Array.isArray(result.rows)
      ? result.rows
      : [];

    const player = rows.find(row => row.player) ||
      (
        typeof result.player === 'object'
          ? result.player
          : null
      );

    if (!player) return false;

    const athleteId = this.career?.profile?.id;

    if (
      athleteId &&
      player.id &&
      player.id !== athleteId
    ) return false;

    const rank = number(
      player.rank ?? result.rank,
      -1
    );

    if (
      player.status &&
      player.status !== 'finished'
    ) return false;

    if (rank < 1) return false;

    this.processedRaceIds.add(raceId);

    const profile = this.getCurrentProfile();

    const stats = profile.seasonStatistics;

    stats.raceStarts++;

    if (rank === 1) stats.raceWins++;
    if (rank <= 3) stats.podiums++;

    const quality = integer(
      100 - (rank - 1) * 2,
      40,
      100
    );

    const experience =
      rank === 1 ? 220 :
      rank <= 3 ? 170 :
      rank <= 10 ? 120 : 80;

    profile.activities++;

    stats.activities++;

    stats.qualityTotal += quality;

    if (quality >= 70) {
      profile.successfulActivities++;
    }

    if (quality >= 90) {
      profile.excellenceActivities++;
    }

    this.experience.addExperience(
      profile,
      experience
    );

    this.experience.addReputation(
      profile,
      rank === 1 ? 4 : rank <= 3 ? 2 : 1
    );

    this.experience.evaluatePromotion(profile);

    this.evaluateAchievements(profile);

    this.recordCareerEvent(
      'athlete-profession-race',
      {
        raceId,
        rank,
        experience
      }
    );

    this.markDirty();

    return true;
  }


  /* =======================================================
     22. ACHIEVEMENT ENGINE
  ======================================================= */

  evaluateAchievements(
    profile = this.getCurrentProfile()
  ) {
    const unlocked = [];

    for (const achievement of PROFESSION_ACHIEVEMENTS) {

      if (
        profile.achievements.some(
          entry => entry.id === achievement.id
        )
      ) continue;

      if (!achievement.test(profile)) continue;

      const entry = {
        id: achievement.id,
        name: achievement.name,
        description: achievement.description,
        role: profile.role,
        year: this.year
      };

      profile.achievements.push(entry);

      unlocked.push(entry);

      this.emit(
        'profession-achievement',
        clone(entry)
      );
    }

    return unlocked;
  }

  getAchievements() {
    return [...this.profiles.values()]
      .flatMap(profile =>
        clone(profile.achievements)
      );
  }


  /* =======================================================
     23. ANNUAL SEASON TRANSITION
  ======================================================= */

  synchronizeYear(targetYear) {
    const target = normalizeYear(targetYear);

    if (
      this.transitioning ||
      target <= this.year ||
      this.isRaceActive()
    ) return false;

    this.transitioning = true;

    const reports = [];

    try {
      while (this.year < target) {
        reports.push(
          this.completeSeason()
        );
      }

      return reports;

    } finally {
      this.transitioning = false;
    }
  }

  completeSeason() {
    const previousYear = this.year;

    const nextYear = previousYear + 1;

    const salary =
      this.contracts.settleSeason(previousYear);

    const professionReports = [];

    for (const profile of this.profiles.values()) {

      const stats = profile.seasonStatistics;

      if (
        stats.activities > 0 ||
        profile.role === this.currentRole
      ) {
        profile.completedSeasons++;
      }

      const report = {
        role: profile.role,
        year: previousYear,
        level: profile.level,
        rank: profile.rank,
        reputation: profile.reputation,
        activities: stats.activities,
        averageQuality:
          stats.activities > 0
            ? Math.round(
                stats.qualityTotal /
                stats.activities
              )
            : 0,
        experience: stats.experience,
        salary: stats.salary,
        bonuses: stats.bonuses,
        raceStarts: stats.raceStarts,
        raceWins: stats.raceWins,
        podiums: stats.podiums
      };

      professionReports.push(report);

      profile.seasonStatistics =
        emptySeasonStatistics(nextYear);
    }

    this.year = nextYear;

    this.contracts.checkExpiration(nextYear);

    this.processedRaceIds.clear();

    this.manualWeek = 1;

    this.tasks.currentPeriod = null;

    this.tasks.synchronizePeriod();

    this.teamBudget = Math.min(
      500000,
      100000 + Math.floor(this.teamBudget * 0.25)
    );

    if (this.career?.profile?.retired) {
      this.legacy = this.captureAthleteLegacy();
    }

    const seasonReport = {
      previousYear,
      year: nextYear,
      profession: this.currentRole,
      salary,
      profiles: professionReports,
      balance: this.economy.balance,
      newOrganizationBudget: this.teamBudget,
      virtual: true
    };

    pushLimited(
      this.seasonHistory,
      seasonReport,
      PROFESSION_CONFIG.maximumSeasonHistory
    );

    this.recordCareerEvent(
      'profession-season-completed',
      {
        previousYear,
        year: nextYear
      }
    );

    this.addNews(
      '새로운 직업 시즌',
      `${nextYear}시즌 직업 활동이 시작되었습니다.`
    );

    this.markDirty();

    this.emit('profession-season-started', {
      report: clone(seasonReport)
    });

    return clone(seasonReport);
  }

  advanceStandaloneSeason(options = {}) {
    if (
      this.season ||
      this.career ||
      options.confirmed !== true
    ) return false;

    return this.synchronizeYear(this.year + 1);
  }


  /* =======================================================
     24. EXISTING MODULE INTEGRATION
  ======================================================= */

  wrapMethod(target, name, factory) {
    if (typeof target?.[name] !== 'function') {
      return false;
    }

    const original = target[name];

    const replacement = factory(original);

    try {
      target[name] = replacement;

      if (target[name] !== replacement) {
        return false;
      }

      this.connections.push({
        target,
        name,
        original,
        replacement
      });

      return true;

    } catch {
      return false;
    }
  }

  disconnectModules() {
    for (
      const connection of
      [...this.connections].reverse()
    ) {
      if (
        connection.target[connection.name] ===
        connection.replacement
      ) {
        connection.target[connection.name] =
          connection.original;
      }
    }

    this.connections = [];
  }

  connectModules() {
    this.disconnectModules();

    const manager = this;

    const synchronize = () => {
      if (!manager.ensureOwner()) return;

      const year =
        manager.career?.profile?.currentYear ||
        manager.season?.dateEngine?.year;

      if (year > manager.year) {
        manager.synchronizeYear(year);
      }
    };

    if (this.season) {

      this.wrapMethod(
        this.season,
        'advanceSeason',
        original => function (...args) {

          const result = original.apply(this, args);

          if (result?.then) {
            return result.then(value => {
              synchronize();
              return value;
            });
          }

          synchronize();

          return result;
        }
      );

    } else if (this.career) {

      this.wrapMethod(
        this.career,
        'advanceSeason',
        original => function (...args) {

          const result = original.apply(this, args);

          if (result?.then) {
            return result.then(value => {
              synchronize();
              return value;
            });
          }

          synchronize();

          return result;
        }
      );
    }

    this.wrapMethod(
      this.career,
      'recordRaceResult',
      original => function (result, ...args) {

        const accepted = original.call(
          this,
          result,
          ...args
        );

        if (accepted?.then) {
          return accepted.then(value => {

            if (value !== false) {
              manager.recordRaceResult(result);
            }

            return value;
          });
        }

        if (accepted !== false) {
          manager.recordRaceResult(result);
        }

        return accepted;
      }
    );

    this.wrapMethod(
      this.career,
      'retire',
      original => function (...args) {

        const result = original.apply(this, args);

        const captureLegacy = () => {
          if (!this.profile?.retired) return;

          manager.legacy =
            manager.captureAthleteLegacy();

          if (
            manager.contracts.activeContract?.role ===
            'athlete'
          ) {
            manager.contracts.closeContract(
              'athlete-retired'
            );
          }

          manager.markDirty();

          manager.emit(
            'post-retirement-available',
            manager.getPostRetirementDashboard()
          );
        };

        if (result?.then) {
          return result.then(value => {
            captureLegacy();
            return value;
          });
        }

        captureLegacy();

        return result;
      }
    );

    return true;
  }

  setModules(options = {}) {
    if (
      this.isRaceActive() ||
      this.savePromise
    ) return false;

    this.disconnectModules();

    for (const key of [
      'career',
      'season',
      'roster',
      'venues',
      'race',
      'raceAI',
      'timing',
      'life',
      'npcManager'
    ]) {
      if (own(options, key)) {
        this[key] = options[key];
      }
    }

    if (!this.ensureOwner()) return false;

    this.connectModules();

    return true;
  }


  /* =======================================================
     25. CAREER EVENT AND NEWS DATABASE
  ======================================================= */

  recordCareerEvent(type, detail = {}) {
    const entry = {
      id: uniqueId('profession-event'),
      type,
      year: this.year,
      role: this.currentRole,
      detail: clone(detail),
      createdAt: Date.now()
    };

    pushLimited(
      this.careerHistory,
      entry,
      PROFESSION_CONFIG.maximumCareerHistory
    );

    this.markDirty();

    return entry;
  }

  addNews(title, description) {
    const news = {
      id: uniqueId('profession-news'),
      title: cleanText(title),
      description: cleanText(description, 500),
      role: this.currentRole,
      year: this.year
    };

    pushLimited(
      this.news,
      news,
      PROFESSION_CONFIG.maximumNews
    );

    this.emit('profession-news', clone(news));

    return news;
  }

  getCareerHistory(options = {}) {
    return this.careerHistory
      .filter(entry =>
        !options.role ||
        entry.role === options.role
      )
      .slice(
        -integer(options.limit ?? 100, 1, 500)
      )
      .reverse()
      .map(clone);
  }


  /* =======================================================
     26. PROFESSION CAREER DASHBOARD
  ======================================================= */

  getDashboard() {
    return {
      year: this.year,

      country: this.country,

      currentRole: this.currentRole,

      profile:
        this.getProfessionProfile(),

      professions:
        this.getAvailableProfessions(),

      careerProfiles:
        this.getAllProfessionProfiles(),

      contract:
        clone(this.contracts.activeContract),

      contractOffers:
        this.contracts.getOffers(),

      economy:
        this.economy.getSummary(),

      tasks:
        this.tasks.getTasks(),

      weeklyActivities: {
        completed: this.tasks.weeklyCount,
        maximum:
          PROFESSION_CONFIG.maximumWeeklyTasks
      },

      workPeriod: this.getWorkPeriod(),

      organizationBudget: this.teamBudget,

      organizationProjects:
        this.getOrganizationProjects(),

      achievements:
        this.getAchievements(),

      recentActivities:
        this.tasks.getHistory({ limit: 15 }),

      recentNews:
        clone(this.news.slice(-10).reverse()),

      legacy:
        clone(this.legacy),

      fictional: true
    };
  }

  getSeasonHistory() {
    return clone(this.seasonHistory);
  }

  getGrowthChart(role = this.currentRole) {
    return this.seasonHistory
      .flatMap(season => season.profiles || [])
      .filter(profile => profile.role === role)
      .map(profile => ({
        year: String(profile.year),
        level: profile.level,
        reputation: profile.reputation,
        activities: profile.activities,
        earnings:
          profile.salary + profile.bonuses
      }));
  }

  getFinancialChart() {
    return this.seasonHistory.map(season => ({
      year: String(season.previousYear),
      salary: number(season.salary?.salary),
      bonus: number(season.salary?.bonus),
      balance: season.balance
    }));
  }


  /* =======================================================
     27. PROFESSION STATE SERIALIZATION
  ======================================================= */

  getState() {
    return {
      format: 'BWP_PROFESSIONS',
      version: 1,

      ownerId: this.ownerId,

      country: this.country,

      year: this.year,

      currentRole: this.currentRole,

      profiles: clone([...this.profiles.entries()]),

      economy: this.economy.getState(),

      contracts: this.contracts.getState(),

      tasks: this.tasks.getState(),

      legacy: clone(this.legacy),

      teamBudget: this.teamBudget,

      organizationHistory:
        clone(this.organizationHistory),

      careerHistory:
        clone(this.careerHistory),

      seasonHistory:
        clone(this.seasonHistory),

      news: clone(this.news),

      manualWeek: this.manualWeek,

      processedRaceIds:
        [...this.processedRaceIds]
    };
  }

  normalizeSavedProfile(role, data) {
    if (
      !normalizeRole(role) ||
      !data ||
      typeof data !== 'object'
    ) return null;

    const base = createProfessionProfile(
      role,
      this.year
    );

    const profile = {
      ...base,
      ...clone(data),
      role,
      fictional: true
    };

    profile.level = integer(data.level, 1, 100);

    profile.experience = Math.max(
      0,
      number(data.experience)
    );

    profile.totalExperience = Math.max(
      0,
      number(data.totalExperience)
    );

    profile.reputation = integer(
      data.reputation,
      0,
      100
    );

    profile.rank = integer(
      data.rank,
      0,
      PROFESSION_RANKS.length - 1
    );

    profile.skillPoints = integer(
      data.skillPoints,
      0,
      10000
    );

    profile.skills = Object.fromEntries(
      SKILL_KEYS.map(key => [
        key,
        integer(
          data.skills?.[key] ?? base.skills[key],
          0,
          99
        )
      ])
    );

    for (const key of [
      'activities',
      'successfulActivities',
      'excellenceActivities',
      'promotions',
      'contractsSigned',
      'completedSeasons',
      'totalEarnings'
    ]) {
      profile[key] = Math.max(
        0,
        number(data[key])
      );
    }

    profile.achievements =
      Array.isArray(data.achievements)
        ? clone(data.achievements.slice(0, 100))
        : [];

    profile.seasonStatistics =
      emptySeasonStatistics(this.year);

    for (const key of Object.keys(
      profile.seasonStatistics
    )) {
      if (key === 'year') continue;

      profile.seasonStatistics[key] = Math.max(
        0,
        number(data.seasonStatistics?.[key])
      );
    }

    return profile;
  }

  restoreState(state = {}) {
    if (
      state.format !== 'BWP_PROFESSIONS' ||
      state.version !== 1 ||
      this.isRaceActive() ||
      this.savePromise
    ) return false;

    const careerProfile = this.career?.profile;

    if (
      careerProfile &&
      (
        state.ownerId !== careerProfile.id ||
        normalizeYear(state.year) !==
          normalizeYear(careerProfile.currentYear)
      )
    ) {
      return this.fail(
        '저장된 직업 기록과 현재 커리어 정보가 일치하지 않습니다.'
      );
    }

    const role = normalizeRole(state.currentRole);

    if (!role) return false;

    const storedRole =
      normalizeRole(careerProfile?.profession);

    if (storedRole && storedRole !== role) {
      return this.fail(
        '선택한 직업과 저장 데이터가 일치하지 않습니다.'
      );
    }

    clearTimeout(this.saveTimer);

    this.ownerId =
      state.ownerId ||
      this.ownerId;

    this.year = normalizeYear(state.year);

    this.country =
      cleanText(state.country, 3) ||
      this.country;

    this.currentRole = role;

    this.profiles.clear();

    if (Array.isArray(state.profiles)) {

      for (const entry of state.profiles) {
        if (
          !Array.isArray(entry) ||
          entry.length !== 2
        ) continue;

        const [savedRole, data] = entry;

        if (!own(PROFESSION_DATABASE, savedRole)) {
          continue;
        }

        const profile = this.normalizeSavedProfile(
          savedRole,
          data
        );

        if (profile) {
          this.profiles.set(savedRole, profile);
        }
      }
    }

    this.ensureProfile(role);

    this.economy.restoreState(state.economy || {});

    this.contracts.restoreState(
      state.contracts || {}
    );

    if (
      this.contracts.activeContract &&
      this.contracts.activeContract.role !== role
    ) {
      this.contracts.activeContract = null;
    }

    this.tasks.restoreState(state.tasks || {});

    const list = (value, limit) =>
      Array.isArray(value)
        ? clone(value.slice(-limit))
        : [];

    this.legacy = clone(state.legacy);

    this.teamBudget = integer(
      state.teamBudget ?? 100000,
      0,
      500000
    );

    this.organizationHistory = list(
      state.organizationHistory,
      500
    );

    this.careerHistory = list(
      state.careerHistory,
      PROFESSION_CONFIG.maximumCareerHistory
    );

    this.seasonHistory = list(
      state.seasonHistory,
      PROFESSION_CONFIG.maximumSeasonHistory
    );

    this.news = list(
      state.news,
      PROFESSION_CONFIG.maximumNews
    );

    this.manualWeek = integer(
      state.manualWeek ?? 1,
      1,
      52
    );

    this.processedRaceIds = new Set(
      list(state.processedRaceIds, 20000)
        .map(String)
    );

    this.savedRevision = this.revision;

    this.lastError = null;

    this.emit('profession-restored', {
      role,
      year: this.year
    });

    return true;
  }


  /* =======================================================
     28. SAVE ENGINE
  ======================================================= */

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
      (
        !this.saveAdapter &&
        !this.slotId
      )
    ) return;

    clearTimeout(this.saveTimer);

    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      void this.flushSave();
    }, PROFESSION_CONFIG.autosaveDelay);
  }

  async flushSave() {
    clearTimeout(this.saveTimer);

    this.saveTimer = null;

    if (this.savedRevision === this.revision) {
      return true;
    }

    if (this.savePromise) {
      return this.savePromise;
    }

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
      return this.fail(
        '직업 데이터 저장 슬롯이 연결되지 않았습니다.'
      );
    }

    const promise = Promise.resolve().then(async () => {

      try {
        while (
          this.savedRevision !== this.revision
        ) {
          const revision = this.revision;

          const state = this.getState();

          let saved;

          if (typeof adapter === 'function') {
            saved = await adapter(state);

          } else {

            if (slotId !== this.slotId) {
              return false;
            }

            saved = await manager.updateSlot(
              slotId,
              data => ({
                ...data,

                extensions: {
                  ...(data.extensions || {}),
                  professions: state
                }
              })
            );
          }

          if (saved === false) {
            return this.fail(
              '직업 데이터 저장에 실패했습니다.'
            );
          }

          this.savedRevision = revision;
        }

        this.lastError = null;

        this.emit('profession-saved', {
          slotId
        });

        return true;

      } catch (error) {

        this.lastError = String(
          error.message || error
        );

        this.emit(
          'profession-save-failed',
          { error: this.lastError }
        );

        return false;
      }
    });

    this.savePromise = promise;

    try {
      return await promise;

    } finally {

      if (this.savePromise === promise) {
        this.savePromise = null;
      }
    }
  }

  exportJSON() {
    return JSON.stringify(
      this.getState(),
      null,
      2
    );
  }

  importJSON(json) {
    try {
      const restored = this.restoreState(
        JSON.parse(json)
      );

      if (restored) this.markDirty();

      return restored;

    } catch (error) {

      return this.fail(
        String(error.message || error)
      );
    }
  }

  downloadBackup() {
    if (typeof document === 'undefined') {
      return false;
    }

    const blob = new Blob(
      [this.exportJSON()],
      { type: 'application/json' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;

    link.download =
      `BWP-PROFESSIONS-${this.year}.json`;

    document.body.append(link);

    link.click();

    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );

    return true;
  }


  /* =======================================================
     29. USER INTERFACE ACTION ROUTER
  ======================================================= */

  handleAction(action, context = {}) {
    const data =
      context.dataset ||
      context.data ||
      {};

    const confirmed =
      data.confirmed === true ||
      data.confirmed === 'true';

    switch (action) {

      case 'profession-dashboard':
        this.emit('show-dashboard', {
          dashboard: this.getDashboard()
        });
        return true;

      case 'profession-list':
        this.emit('show-professions', {
          professions:
            this.getAvailableProfessions()
        });
        return true;

      case 'profession-switch':
        return this.switchProfession(
          data.role,
          { confirmed }
        );

      case 'profession-profile':
        this.emit('show-profile', {
          profile: this.getProfessionProfile(
            data.role || this.currentRole
          )
        });
        return true;

      case 'profession-skills':
        this.emit('show-skills', {
          profile: this.getProfessionProfile()
        });
        return true;

      case 'profession-upgrade-skill':
        return this.upgradeSkill(
          data.skill,
          number(data.amount, 1)
        );

      case 'profession-tasks':
        this.emit('show-tasks', {
          tasks: this.tasks.getTasks()
        });
        return true;

      case 'profession-task-complete':
        return this.tasks.completeTask(
          data.taskId,
          data
        );

      case 'profession-contracts':
        this.emit('show-contracts', {
          activeContract:
            clone(this.contracts.activeContract),
          offers:
            this.contracts.getOffers(),
          history:
            clone(this.contracts.history)
        });
        return true;

      case 'profession-contract-accept':
        return this.contracts.acceptOffer(
          data.offerId,
          { confirmed }
        );

      case 'profession-contract-resign':
        return this.contracts.resign(
          { confirmed }
        );

      case 'profession-finance':
        this.emit('show-finance', {
          economy:
            this.economy.getSummary(),
          chart:
            this.getFinancialChart()
        });
        return true;

      case 'profession-scouting':
        this.emit('show-scouting', {
          prospects:
            this.getScoutingCandidates(data)
        });
        return true;

      case 'profession-scout-add':
        return this.addScoutTarget(
          data.athleteId,
          data.note
        );

      case 'profession-transfer':
        return this.requestTeamTransfer(
          data.athleteId,
          data.team,
          { confirmed }
        );

      case 'profession-national-team':
        this.emit('show-national-team', {
          selection: this.getNationalTeam(data)
        });
        return true;

      case 'profession-selection-finalize':
        return this.finalizeNationalSelections(
          { confirmed }
        );

      case 'profession-projects':
        this.emit('show-projects', {
          budget: this.teamBudget,
          projects:
            this.getOrganizationProjects()
        });
        return true;

      case 'profession-project-complete':
        return this.completeOrganizationProject(
          data.projectId,
          { confirmed }
        );

      case 'profession-achievements':
        this.emit('show-achievements', {
          achievements:
            this.getAchievements()
        });
        return true;

      case 'profession-history':
        this.emit('show-history', {
          history:
            this.getCareerHistory(data),
          seasons:
            this.getSeasonHistory(),
          growth:
            this.getGrowthChart(
              data.role || this.currentRole
            )
        });
        return true;

      case 'profession-post-retirement':
        this.emit(
          'show-post-retirement',
          this.getPostRetirementDashboard()
        );
        return true;

      case 'profession-next-week':
        return this.advanceWorkWeek();

      case 'profession-export':
        return this.downloadBackup();

      case 'profession-save':
        void this.flushSave();
        return true;

      default:
        return false;
    }
  }


  /* =======================================================
     30. EVENTS / UPDATE LOOP
  ======================================================= */

  emit(type, detail = {}) {
    if (typeof document === 'undefined') return;

    document.dispatchEvent(
      new CustomEvent(
        `bwp:profession:${type}`,
        {
          detail: {
            role: this.currentRole,
            year: this.year,
            ...detail
          }
        }
      )
    );
  }

  update(dt, frame = {}) {
    if (
      this.disposed ||
      frame.paused
    ) return;

    if (
      !this.ensureOwner() ||
      this.isRaceActive()
    ) return;

    const year =
      this.career?.profile?.currentYear ||
      this.season?.dateEngine?.year;

    if (year > this.year) {
      this.synchronizeYear(year);
    }

    this.tasks.synchronizePeriod();
  }


  /* =======================================================
     31. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    return {
      version: PROFESSION_CONFIG.version,

      initialized: this.initialized,

      disposed: this.disposed,

      year: this.year,

      ownerId: this.ownerId,

      currentRole: this.currentRole,

      availableProfessions:
        Object.keys(PROFESSION_DATABASE).length,

      startedProfessions:
        this.profiles.size,

      professionalSkills:
        SKILL_KEYS.length,

      promotionRanks:
        PROFESSION_RANKS.length,

      availableTasks:
        Object.values(PROFESSION_TASKS)
          .reduce(
            (sum, tasks) => sum + tasks.length,
            0
          ),

      activeContract:
        Boolean(this.contracts.activeContract),

      contractHistory:
        this.contracts.history.length,

      completedActivities:
        this.tasks.history.length,

      processedRaceIds:
        this.processedRaceIds.size,

      seasonHistory:
        this.seasonHistory.length,

      savePending:
        this.savedRevision !== this.revision,

      virtualBalance:
        this.economy.balance,

      organizationBudget:
        this.teamBudget,

      lastError: this.lastError,

      integrations: {
        career: Boolean(this.career),
        season: Boolean(this.season),
        roster: Boolean(this.roster),
        venues: Boolean(this.venues),
        race: Boolean(this.getRace()),
        raceAI: Boolean(this.raceAI),
        timing: Boolean(this.timing),
        life: Boolean(this.life),
        npc: Boolean(this.npcManager),
        save: Boolean(
          this.saveAdapter ||
          (this.saveManager && this.slotId)
        )
      },

      virtual: true
    };
  }


  /* =======================================================
     32. RESOURCE CLEANUP
  ======================================================= */

  dispose() {
    if (this.disposed) return;

    clearTimeout(this.saveTimer);

    this.saveTimer = null;

    this.abortController.abort();

    this.disconnectModules();

    this.disposed = true;

    this.initialized = false;

    this.career = null;
    this.season = null;
    this.roster = null;
    this.venues = null;
    this.race = null;
    this.raceAI = null;
    this.timing = null;
    this.life = null;
    this.npcManager = null;
  }
}


/* =========================================================
   33. PUBLIC FACTORIES
========================================================= */

export function createProfessions(options = {}) {
  const manager = new BWPProfessions(options);

  try {
    return manager.initialize();

  } catch (error) {
    manager.dispose();
    throw error;
  }
}

export function createProfessionManager(options = {}) {
  return createProfessions(options);
}

export function createProfessionEngine(options = {}) {
  return createProfessions(options);
}

export function createProfessionalCareer(options = {}) {
  return createProfessions(options);
}

export function getProfessionConfig() {
  return {
    ...PROFESSION_CONFIG
  };
}

export function getProfessionDatabase() {
  return clone(PROFESSION_DATABASE);
}

export function getProfessionSkills() {
  return {
    ...PROFESSION_SKILLS
  };
}

export function getProfessionRanks() {
  return clone(PROFESSION_RANKS);
}

export function getProfessionTasks(role) {
  return role
    ? clone(PROFESSION_TASKS[role] || [])
    : clone(PROFESSION_TASKS);
}

export default createProfessions;


/* =========================================================
   BIATHLON WORLD PRO

   ONE WORLD.
   DIFFERENT PROFESSIONS.
   ENDLESS CAREER POSSIBILITIES.

   BUILD YOUR LEGACY.

   END OF FILE 26 / 37
========================================================= */
