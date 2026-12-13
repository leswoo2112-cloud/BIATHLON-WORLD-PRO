
/* =========================================================
   BIATHLON WORLD PRO
   FILE 37 / 37 — server/ai.js
   VERSION: 0.8.0

   INTELLIGENT NPC AI SERVER PRO

   RULE-BASED NPC INTELLIGENCE
   COACH / ATHLETE / RIVAL
   REPORTER / FAN / BRAND MANAGER
   CONTEXTUAL DIALOGUE
   NPC MEMORY / RELATIONSHIPS
   RACE RESULT REACTIONS
   PRESS CONFERENCE
   FICTIONAL BRAND NEGOTIATION
   AUTOMATIC SPORTS COMMENTARY
   MULTILINGUAL RESPONSES
   SERVER INTEGRATION
   SAVE / RESTORE
   INPUT VALIDATION

   No external AI API required.
   All characters and contracts are fictional.
========================================================= */


/* =========================================================
   01. IMPORTS
========================================================= */

import {
  randomUUID
} from 'node:crypto';


/* =========================================================
   02. CONFIGURATION
========================================================= */

export const AI_CONFIG = Object.freeze({
  version: '0.8.0',

  defaultLanguage: 'ko',

  maximumOwners: 1000,

  maximumNPCsPerOwner: 64,

  maximumMemoryPerNPC: 24,

  maximumHistory: 120,

  maximumNotifications: 60,

  maximumProcessedEvents: 500,

  maximumNegotiations: 30,

  maximumMessageLength: 500,

  maximumCommentaryRaces: 200,

  maximumCommentaryLines: 120,

  commentaryCooldown: 3,

  requestsPerSecond: 3,

  requestBurst: 8,

  currency: 'BWP'
});


/* =========================================================
   03. NPC ROLES
========================================================= */

export const AI_ROLES = Object.freeze({
  headCoach: '감독',
  coach: '코치',
  athlete: '선수',
  rival: '라이벌',
  analyst: '전력분석관',
  service: '스키 서비스 전문가',
  manager: '팀 매니저',
  reporter: '기자',
  fan: '팬',
  sponsor: '브랜드 담당자',
  staff: '대회 운영진',
  commentator: '해설위원'
});


/* =========================================================
   04. NPC PERSONALITIES
========================================================= */

export const AI_PERSONALITIES = Object.freeze({
  friendly: {
    name: '친절형',
    affinity: 3,
    trust: 2,
    respect: 1
  },

  analytical: {
    name: '분석형',
    affinity: 1,
    trust: 3,
    respect: 2
  },

  competitive: {
    name: '경쟁형',
    affinity: 1,
    trust: 1,
    respect: 3
  },

  leader: {
    name: '리더형',
    affinity: 2,
    trust: 3,
    respect: 2
  },

  cautious: {
    name: '신중형',
    affinity: 1,
    trust: 2,
    respect: 2
  },

  calm: {
    name: '침착형',
    affinity: 2,
    trust: 2,
    respect: 2
  }
});


/* =========================================================
   05. FICTIONAL BRANDS
========================================================= */

export const AI_BRANDS = Object.freeze([
  'NORDVEX',
  'ALPENIX',
  'VELTRION',
  'FROSTERRA',
  'SILVER PEAK',
  'GLACIOR',
  'ARCTELIS',
  'POLARIX'
]);


/* =========================================================
   06. COUNTRY LANGUAGES
========================================================= */

export const AI_COUNTRY_LANGUAGES = Object.freeze({
  KOR: 'ko',
  NOR: 'no',
  SWE: 'sv',
  FIN: 'fi',
  FRA: 'fr',
  GER: 'de',
  AUT: 'de',
  SUI: 'de',
  ITA: 'it',
  BEL: 'fr',
  CZE: 'cs',
  POL: 'pl',
  UKR: 'uk',
  SLO: 'sl',
  SVK: 'sk',
  ROU: 'ro',
  EST: 'et',
  LAT: 'lv',
  LTU: 'lt',
  JPN: 'ja',
  CHN: 'zh',
  KAZ: 'kk',
  USA: 'en',
  CAN: 'en',
  AUS: 'en'
});


export const AI_LANGUAGES = Object.freeze({
  ko: ['안녕하세요!', '감사합니다!', '다음에 또 만나요.'],
  en: ['Hello!', 'Thank you!', 'See you next time.'],
  no: ['Hei!', 'Takk!', 'Vi ses!'],
  sv: ['Hej!', 'Tack!', 'Vi ses!'],
  fi: ['Hei!', 'Kiitos!', 'Nähdään!'],
  fr: ['Bonjour!', 'Merci!', 'À bientôt!'],
  de: ['Hallo!', 'Danke!', 'Bis bald!'],
  it: ['Ciao!', 'Grazie!', 'A presto!'],
  ja: ['こんにちは！', 'ありがとうございます！', 'また会いましょう。'],
  zh: ['你好！', '谢谢！', '下次见！'],
  cs: ['Ahoj!', 'Děkuji!', 'Na shledanou!'],
  pl: ['Cześć!', 'Dziękuję!', 'Do zobaczenia!'],
  uk: ['Привіт!', 'Дякую!', 'До зустрічі!'],
  sl: ['Živjo!', 'Hvala!', 'Nasvidenje!'],
  sk: ['Ahoj!', 'Ďakujem!', 'Dovidenia!'],
  ro: ['Salut!', 'Mulțumesc!', 'Pe curând!'],
  et: ['Tere!', 'Aitäh!', 'Nägemiseni!'],
  lv: ['Sveiki!', 'Paldies!', 'Uz redzēšanos!'],
  lt: ['Labas!', 'Ačiū!', 'Iki pasimatymo!'],
  kk: ['Сәлем!', 'Рақмет!', 'Кездескенше!']
});


/* =========================================================
   07. DIALOGUE TOPICS
========================================================= */

export const AI_TOPICS = Object.freeze({
  greeting: '인사',
  race: '경기 결과',
  season: '시즌 목표',
  selection: '대표팀 선발',
  team: '팀 활동',
  analysis: '경기 데이터 분석',
  equipment: '가상 장비',
  rivalry: '라이벌',
  contract: '가상 계약',
  interview: '인터뷰',
  retirement: '은퇴 및 직업 전환',
  thanks: '감사',
  goodbye: '작별 인사',
  general: '일반 대화'
});


/* =========================================================
   08. ROLE RESPONSE DATABASE
========================================================= */

const RESPONSES = {
  headCoach: {
    race: [
      '이번 경기 결과를 전체 시즌 기록과 함께 검토해보자.',
      '순위뿐 아니라 지금까지의 커리어 성장도 중요하게 평가하고 있어.'
    ],

    season: [
      '이번 시즌의 대회 일정과 선발 기준을 확인해보자.',
      '단계별 게임 목표를 설정하고 하나씩 달성해보자.'
    ],

    selection: [
      '대표팀 명단은 공식 커리어 엔진의 선발 결과를 확인해야 해.',
      '현재 선수 능력치와 시즌 포인트를 대표팀 선발 기준과 비교해보자.'
    ],

    retirement: [
      '은퇴 후에는 감독이나 코치 등 새로운 게임 직업을 선택할 수 있어.'
    ]
  },

  coach: {
    race: [
      '지난 경기와 이번 경기의 가상 기록을 비교해보자.',
      '게임 기록실에서 랩별 시간과 최종 순위를 확인해보자.'
    ],

    analysis: [
      '구간별 게임 기록과 OVR 변화 그래프를 함께 살펴보자.',
      '현재 경기 데이터와 이전 시즌 데이터를 비교할 수 있어.'
    ],

    season: [
      '시즌 목표와 게임 능력치 성장 기록을 확인해보자.'
    ]
  },

  athlete: {
    race: [
      '이번 경기는 정말 흥미로운 경쟁이었어!',
      '다음 경기에서도 좋은 승부를 기대할게.'
    ],

    team: [
      '팀원들과 함께 좋은 시즌을 만들어보자.',
      '가상 팀 리그에서도 서로 존중하면서 경쟁하자.'
    ],

    rivalry: [
      '서로에게 좋은 경쟁 상대가 될 수 있겠어.'
    ]
  },

  rival: {
    race: [
      '이번 경기 결과는 기록실에서 확인했어.',
      '다음 가상 경기에서도 정정당당하게 경쟁하자.'
    ],

    rivalry: [
      '이번 시즌에는 흥미로운 순위 경쟁이 펼쳐지겠군.',
      '우리의 맞대결 기록도 점점 쌓이고 있어.'
    ]
  },

  analyst: {
    analysis: [
      '선수별 OVR, POT, 경기 순위와 구간 기록을 비교할 수 있습니다.',
      '보관된 데이터가 충분하다면 시즌별 변화 그래프도 확인할 수 있습니다.'
    ],

    race: [
      '공식 게임 결과를 기준으로 순위와 기록을 정리하겠습니다.'
    ]
  },

  service: {
    equipment: [
      '게임 장비의 능력치와 가상 재고를 확인하겠습니다.',
      '장비 센터에서 보유 중인 창작 브랜드 장비를 비교할 수 있습니다.'
    ]
  },

  manager: {
    team: [
      '선수단 명단과 가상 팀 예산을 확인할 수 있습니다.'
    ],

    contract: [
      '게임 계약 조건과 계약 기간을 검토하겠습니다.'
    ],

    retirement: [
      '새로운 가상 직업의 계약 및 승진 조건을 확인해주세요.'
    ]
  },

  reporter: {
    race: [
      '오늘 경기에서 가장 기억에 남는 순간은 무엇인가요?',
      '이번 게임 경기 결과에 대한 소감을 부탁드립니다.'
    ],

    interview: [
      '다음 시즌에 이루고 싶은 목표는 무엇인가요?',
      '팀원과 팬들에게 전하고 싶은 말이 있나요?'
    ],

    season: [
      '이번 시즌의 커리어 목표를 소개해주세요.'
    ]
  },

  fan: {
    race: [
      '오늘 경기도 잘 봤어요! 다음 경기도 기대하겠습니다.',
      '좋은 스포츠맨십을 보여줘서 감사합니다.'
    ],

    season: [
      '앞으로의 게임 시즌도 응원하겠습니다!'
    ]
  },

  sponsor: {
    contract: [
      '가상 연봉, 계약 기간, 게임 장비 지원 조건을 검토할 수 있습니다.',
      '정식 게임 계약은 브랜드 계약 센터의 승인을 받아야 합니다.'
    ],

    season: [
      '시즌 성적을 바탕으로 새로운 게임 제안을 검토하겠습니다.'
    ]
  },

  staff: {
    race: [
      '최종 순위는 서버의 공식 게임 결과를 확인해주세요.'
    ],

    season: [
      '예정된 가상 대회 일정은 시즌 센터에서 확인할 수 있습니다.'
    ]
  },

  commentator: {
    race: [
      '오늘 경기의 순위 변화와 주요 장면을 정리해보겠습니다.'
    ],

    interview: [
      '경기를 마친 선수의 소감을 들어보겠습니다.'
    ]
  }
};


const ENGLISH_RESPONSES = {
  race: 'Review the official game results in the records center.',

  season: 'Check your upcoming game season objectives.',

  selection: 'National team selection is managed by the career engine.',

  team: 'Keep enjoying fair competition with your teammates.',

  analysis: 'Compare your archived game statistics and ratings.',

  equipment: 'Check your fictional equipment inventory.',

  rivalry: 'I look forward to our next fair competition.',

  contract: 'Review your fictional game contract offer.',

  interview: 'What is your goal for the next game season?',

  retirement: 'You can explore another fictional career role.',

  general: 'Would you like to discuss the game or season?'
};


/* =========================================================
   09. DEFAULT NPC DATABASE
========================================================= */

const DEFAULT_NPCS = Object.freeze([
  {
    id: 'npc-head-coach',
    name: '대표팀 감독',
    role: 'headCoach',
    personality: 'leader'
  },
  {
    id: 'npc-coach',
    name: '대표팀 코치',
    role: 'coach',
    personality: 'analytical'
  },
  {
    id: 'npc-athlete',
    name: '소속팀 동료',
    role: 'athlete',
    personality: 'friendly'
  },
  {
    id: 'npc-rival',
    name: '가상 라이벌',
    role: 'rival',
    personality: 'competitive'
  },
  {
    id: 'npc-analyst',
    name: '전력분석관',
    role: 'analyst',
    personality: 'analytical'
  },
  {
    id: 'npc-service',
    name: '장비 서비스 담당자',
    role: 'service',
    personality: 'calm'
  },
  {
    id: 'npc-manager',
    name: '팀 매니저',
    role: 'manager',
    personality: 'cautious'
  },
  {
    id: 'npc-reporter',
    name: 'BWP SPORTS 기자',
    role: 'reporter',
    personality: 'analytical'
  },
  {
    id: 'npc-fan',
    name: '가상 응원단 대표',
    role: 'fan',
    personality: 'friendly'
  },
  {
    id: 'npc-staff',
    name: '대회 운영 담당자',
    role: 'staff',
    personality: 'calm'
  },
  {
    id: 'npc-commentator',
    name: 'BWP SPORTS 해설위원',
    role: 'commentator',
    personality: 'calm'
  },

  ...AI_BRANDS.map((brand,index)=>({
    id: `npc-brand-${index+1}`,
    name: `${brand} 담당자`,
    role: 'sponsor',
    personality: 'cautious',
    brand
  }))
]);


/* =========================================================
   10. GENERAL UTILITIES
========================================================= */

const own = (object,key) =>
  Object.hasOwn(object,key);

const arr = value =>
  Array.isArray(value) ? value : [];

const copy = value =>
  value == null
    ? value
    : structuredClone(value);

function text(value,max=100) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g,'')
    .trim()
    .slice(0,max);
}

function number(value,fallback=0) {
  return (
    typeof value==='number' &&
    Number.isFinite(value)
  ) ? value : fallback;
}

function clamp(value,min,max) {
  return Math.max(
    min,
    Math.min(max,number(value,min))
  );
}

function validId(value) {
  return (
    typeof value==='string' &&
    /^[a-zA-Z0-9:_-]{1,180}$/.test(value)
  );
}

function pushLimited(array,value,limit) {
  array.push(value);

  while (array.length>limit) {
    array.shift();
  }

  return value;
}

function hash(value) {
  let result=2166136261;

  for (const character of String(value)) {
    result^=character.charCodeAt(0);

    result=Math.imul(
      result,
      16777619
    );
  }

  return result>>>0;
}

function pick(array,seed) {
  if (!array?.length) return null;

  return array[hash(seed)%array.length];
}

function formatTime(value) {
  if (
    typeof value!=='number' ||
    !Number.isFinite(value) ||
    value<0
  ) return '기록 미확인';

  const milliseconds=Math.round(value*1000);

  const minutes=Math.floor(
    milliseconds/60000
  );

  const seconds=Math.floor(
    milliseconds%60000/1000
  );

  return (
    String(minutes).padStart(2,'0')+
    ':'+
    String(seconds).padStart(2,'0')+
    '.'+
    String(milliseconds%1000).padStart(3,'0')
  );
}

function normalizeNPC(raw={}) {
  if (!validId(raw.id)) return null;

  const role=own(AI_ROLES,raw.role)
    ? raw.role
    : 'athlete';

  const personality=
    own(AI_PERSONALITIES,raw.personality)
      ? raw.personality
      : 'calm';

  const country=
    own(AI_COUNTRY_LANGUAGES,raw.country)
      ? raw.country
      : 'KOR';

  return {
    id:raw.id,

    name:text(raw.name,80) ||
      AI_ROLES[role],

    role,

    personality,

    country,

    language:
      AI_COUNTRY_LANGUAGES[country],

    brand:AI_BRANDS.includes(raw.brand)
      ? raw.brand
      : null,

    fictional:true
  };
}


/* =========================================================
   11. TOPIC DETECTION

   Raw free-text messages are not retained.
   Only supported game topics are remembered.
========================================================= */

export function detectDialogueTopic(message) {
  const value=text(
    message,
    AI_CONFIG.maximumMessageLength
  ).toLowerCase();

  const patterns=[
    ['goodbye',/잘 가|다음에 또|goodbye/],

    ['thanks',/감사|고마|thank/],

    ['retirement',/은퇴|직업 전환|retire/],

    ['contract',/계약|연봉|브랜드|스폰서|contract|salary/],

    ['selection',/선발|후보팀|국가대표|selection/],

    ['rivalry',/라이벌|맞대결|rival/],

    ['equipment',/장비|인벤토리|equipment/],

    ['analysis',/분석|ovr|pot|데이터|statistics/],

    ['interview',/인터뷰|기자회견|interview/],

    ['season',/시즌|목표|season/],

    ['team',/소속팀|팀원|대표팀|team/],

    ['race',/경기|순위|우승|대회|race/],

    ['greeting',/안녕|hello|bonjour|hallo|こんにちは|你好/]
  ];

  for (const [topic,pattern] of patterns) {
    if (pattern.test(value)) return topic;
  }

  return 'general';
}


/* =========================================================
   12. REQUEST RATE LIMITER
========================================================= */

class AIRateLimiter {

  constructor() {
    this.entries=new Map();
  }

  allow(ownerId) {
    const now=Date.now();

    let entry=this.entries.get(ownerId);

    if (!entry) {
      if (
        this.entries.size>=
        AI_CONFIG.maximumOwners
      ) {
        this.cleanup();

        if (
          this.entries.size>=
          AI_CONFIG.maximumOwners
        ) return false;
      }

      entry={
        tokens:AI_CONFIG.requestBurst,
        updatedAt:now
      };
    }

    const elapsed=Math.max(
      0,
      (now-entry.updatedAt)/1000
    );

    entry.tokens=Math.min(
      AI_CONFIG.requestBurst,

      entry.tokens+
      elapsed*AI_CONFIG.requestsPerSecond
    );

    entry.updatedAt=now;

    this.entries.set(ownerId,entry);

    if (entry.tokens<1) return false;

    entry.tokens--;

    return true;
  }

  cleanup() {
    const now=Date.now();

    for (const [id,entry] of this.entries) {
      if (
        now-entry.updatedAt>
        300000
      ) {
        this.entries.delete(id);
      }
    }
  }
}


/* =========================================================
   13. CAREER OWNER STATE
========================================================= */

function createOwnerState(ownerId) {
  return {
    ownerId,

    revision:0,

    language:'ko',

    latestRace:null,

    relationships:new Map(),

    memories:new Map(),

    history:[],

    notifications:[],

    negotiations:[],

    processedEvents:new Set(),

    createdAt:Date.now(),

    updatedAt:Date.now()
  };
}


/* =========================================================
   14. NPC RELATIONSHIP ENGINE
========================================================= */

export class AIRelationshipEngine {

  get(state,npc) {
    let relation=
      state.relationships.get(npc.id);

    if (!relation) {
      if (
        state.relationships.size>=
        AI_CONFIG.maximumNPCsPerOwner
      ) return null;

      relation={
        npcId:npc.id,

        affinity:30,

        trust:30,

        respect:40,

        rivalry:
          npc.role==='rival' ? 50 : 10,

        conversations:0,

        lastInteraction:null,

        lastRewardAt:0
      };

      state.relationships.set(
        npc.id,
        relation
      );
    }

    return relation;
  }

  interact(state,npc,topic) {
    const relation=this.get(state,npc);

    if (!relation) return null;

    const personality=
      AI_PERSONALITIES[npc.personality];

    const now=Date.now();

    relation.conversations++;

    relation.lastInteraction=now;

    // Relationship changes are rate limited.

    if (
      now-relation.lastRewardAt>=60000
    ) {
      relation.affinity=clamp(
        relation.affinity+
        personality.affinity,

        0,100
      );

      relation.trust=clamp(
        relation.trust+
        personality.trust,

        0,100
      );

      relation.respect=clamp(
        relation.respect+
        personality.respect,

        0,100
      );

      if (topic==='rivalry') {
        relation.rivalry=clamp(
          relation.rivalry+2,
          0,100
        );
      }

      relation.lastRewardAt=now;
    }

    return this.describe(relation);
  }

  describe(relation) {
    if (!relation) return null;

    const score=(
      relation.affinity+
      relation.trust+
      relation.respect
    )/3;

    let label='일반적인 관계';

    if (score>=85) {
      label='높은 신뢰';

    } else if (score>=65) {
      label='좋은 동료';

    } else if (score>=45) {
      label='친숙한 관계';
    }

    return {
      ...copy(relation),

      label,

      fictional:true
    };
  }
}


/* =========================================================
   15. NPC MEMORY ENGINE
========================================================= */

export class AIMemoryEngine {

  remember(state,npcId,entry={}) {
    if (!validId(npcId)) return false;

    if (!state.memories.has(npcId)) {
      if (
        state.memories.size>=
        AI_CONFIG.maximumNPCsPerOwner
      ) return false;

      state.memories.set(npcId,[]);
    }

    const memory={
      id:randomUUID(),

      type:
        entry.type==='race'
          ? 'race'
          : 'topic',

      topic:
        own(AI_TOPICS,entry.topic)
          ? entry.topic
          : 'general',

      raceId:
        validId(entry.raceId)
          ? entry.raceId
          : null,

      rank:
        Number.isInteger(entry.rank) &&
        entry.rank>=1 &&
        entry.rank<=48
          ? entry.rank
          : null,

      createdAt:Date.now()
    };

    pushLimited(
      state.memories.get(npcId),

      memory,

      AI_CONFIG.maximumMemoryPerNPC
    );

    return copy(memory);
  }

  get(state,npcId) {
    return copy(
      state.memories.get(npcId) || []
    );
  }

  getRecent(state,npcId) {
    return copy(
      state.memories.get(npcId)?.at(-1) ||
      null
    );
  }

  clear(state,npcId) {
    return state.memories.delete(npcId);
  }
}


/* =========================================================
   16. CONTEXTUAL RESPONSE ENGINE
========================================================= */

export class AIResponseEngine {

  generate({
    state,
    npc,
    topic,
    language,
    context={},
    previousMemory=null
  }) {

    const requestedLanguage=
      language==='native'
        ? npc.language
        : language;

    const selectedLanguage=
      own(AI_LANGUAGES,requestedLanguage)
        ? requestedLanguage
        : 'ko';

    const shortLines=
      AI_LANGUAGES[selectedLanguage];

    if (topic==='greeting') {
      return {
        text:shortLines[0],

        language:selectedLanguage,

        fallback:false
      };
    }

    if (topic==='thanks') {
      return {
        text:shortLines[1],

        language:selectedLanguage,

        fallback:false
      };
    }

    if (topic==='goodbye') {
      return {
        text:shortLines[2],

        language:selectedLanguage,

        fallback:false
      };
    }

    if (selectedLanguage==='en') {
      return {
        text:
          ENGLISH_RESPONSES[topic] ||
          ENGLISH_RESPONSES.general,

        language:'en',

        fallback:false
      };
    }

    const conversationCount=
      state.relationships.get(
        npc.id
      )?.conversations || 0;

    const seed=
      `${npc.id}:${topic}:${conversationCount}`;

    let response=pick(
      RESPONSES[npc.role]?.[topic],
      seed
    );

    if (!response) {
      response=({
        race:'공식 게임 경기 결과를 확인해볼까요?',

        season:'이번 시즌의 가상 목표와 일정을 확인해봐요.',

        team:'소속팀의 게임 활동에 대해 이야기해봐요.',

        analysis:'기록실에서 가상 경기 데이터를 비교할 수 있어요.',

        selection:'대표팀 선발 결과는 커리어 센터에서 확인할 수 있어요.',

        equipment:'게임 장비 센터에서 창작 장비를 확인할 수 있어요.',

        contract:'가상 계약 센터에서 제안 목록을 확인할 수 있어요.',

        rivalry:'좋은 스포츠맨십으로 경쟁해요.',

        interview:'오늘 경기 소감을 기록해볼까요?',

        retirement:'새로운 게임 직업을 선택할 수 있어요.'
      })[topic] ||
        '경기 결과, 시즌 목표, 팀 활동 중 어떤 게임 이야기를 나눠볼까요?';
    }

    const latestRace=state.latestRace;

    if (
      topic==='race' &&
      latestRace?.rank
    ) {
      response=
        `최근 경기에서 ${latestRace.rank}위를 기록했군요. `+
        response;
    }

    if (
      topic==='race' &&
      latestRace?.status==='dnf'
    ) {
      response=
        '최근 게임 경기의 미완주 기록이 확인되었습니다. '+
        response;
    }

    if (
      topic==='season' &&
      Number.isInteger(context.year)
    ) {
      response=
        `${context.year} 시즌입니다. `+
        response;
    }

    if (
      topic==='analysis' &&
      Number.isFinite(context.overall)
    ) {
      response+=
        ` 현재 게임 OVR은 ${
          Math.round(
            clamp(context.overall,0,99)
          )
        }입니다.`;
    }

    if (
      previousMemory?.topic===topic &&
      ['race','season','team'].includes(topic)
    ) {
      response=
        '이전에 이야기했던 주제군요. '+
        response;
    }

    return {
      text:text(response,500),

      language:'ko',

      requestedLanguage:selectedLanguage,

      fallback:selectedLanguage!=='ko'
    };
  }
}


/* =========================================================
   17. RACE REACTION ENGINE
========================================================= */

export class AIRaceReactionEngine {

  getReaction(role,rank,status) {
    if (status==='dnf') {
      return ({
        headCoach:'공식 게임 결과를 확인했다. 다음 시즌 일정을 검토하자.',

        coach:'이번 경기는 미완주로 기록되었어. 게임 기록을 확인해보자.',

        rival:'다음 경기에서 다시 좋은 승부를 기대할게.',

        fan:'다음 게임 경기에서도 응원하겠습니다!'
      })[role] ||
        '최근 경기 결과가 기록되었습니다.';
    }

    if (rank===1) {
      return ({
        headCoach:'우승을 축하한다! 이번 시즌에 중요한 게임 성적을 남겼구나.',

        coach:'좋은 경기였어. 우승 기록을 함께 검토해보자!',

        athlete:'우승 축하해! 정말 좋은 경쟁이었어.',

        rival:'이번에는 네가 앞섰군. 다음 경기에서도 정정당당하게 경쟁하자.',

        reporter:'우승을 축하드립니다. 경기 소감을 부탁드립니다.',

        fan:'우승을 축하합니다!',

        sponsor:'이번 우승 기록을 가상 계약 검토에 참고하겠습니다.'
      })[role] ||
        '게임 경기 우승을 축하합니다.';
    }

    if (rank>=2 && rank<=3) {
      return '시상대에 오른 것을 축하합니다! 좋은 게임 성적입니다.';
    }

    if (rank>=4 && rank<=10) {
      return 'TOP 10 기록을 달성했군요. 다음 경기 결과도 기대하겠습니다.';
    }

    return '이번 게임 경기 결과가 기록되었습니다. 다음 대회도 기대하겠습니다.';
  }

  findHumans(result) {
    const humans=new Map();

    for (const row of arr(result.rows)) {
      for (const member of arr(row.members)) {
        if (
          member?.isAI!==false ||
          !validId(member.id)
        ) continue;

        humans.set(member.id,{
          id:member.id,

          rank:
            row.status==='finished'
              ? row.rank
              : null,

          status:row.status,

          officialTime:
            row.officialTime ?? null,

          scope:
            row.members.length>1
              ? 'team'
              : 'individual'
        });
      }
    }

    return [...humans.values()];
  }
}


/* =========================================================
   18. FICTIONAL CONTRACT NEGOTIATION

   Drafts only.
   Contract authority remains in the career engine.
========================================================= */

export class AIContractEngine {

  constructor(options={}) {
    this.offerProvider=
      typeof options.offerProvider==='function'
        ? options.offerProvider
        : null;
  }

  getDemoOffers() {
    return AI_BRANDS.map((brand,index)=>({
      id:`demo-brand-${index+1}`,

      brand,

      annualSalary:
        20000+index*5000,

      duration:1,

      equipmentAllowance:
        5000+index*1000,

      eligible:true,

      demo:true,

      currency:'BWP',

      fictional:true
    }));
  }

  async getOffers(ownerId) {
    if (!this.offerProvider) {
      return this.getDemoOffers();
    }

    const source=await this.offerProvider(ownerId);

    return arr(source)
      .filter(offer=>
        validId(offer?.id) &&
        AI_BRANDS.includes(offer.brand)
      )
      .slice(0,100)
      .map(offer=>({
        id:offer.id,

        brand:offer.brand,

        annualSalary:Math.round(
          clamp(
            offer.annualSalary,
            0,
            100000000
          )
        ),

        duration:Math.round(
          clamp(
            offer.duration,
            1,3
          )
        ),

        equipmentAllowance:Math.round(
          clamp(
            offer.equipmentAllowance,
            0,
            100000000
          )
        ),

        eligible:offer.eligible===true,

        demo:false,

        currency:'BWP',

        fictional:true
      }));
  }

  async propose(ownerId,request={}) {
    const offers=await this.getOffers(ownerId);

    const offer=offers.find(
      item=>item.id===request.offerId
    );

    if (!offer || !offer.eligible) {
      return {
        accepted:false,

        reason:'OFFER_NOT_AVAILABLE',

        text:'현재 검토할 수 없는 게임 계약입니다.'
      };
    }

    const salary=request.annualSalary ??
      offer.annualSalary;

    const duration=request.duration ??
      offer.duration;

    if (
      !Number.isSafeInteger(salary) ||
      salary<0 ||
      salary>offer.annualSalary*1.25 ||
      !Number.isInteger(duration) ||
      duration<1 ||
      duration>3
    ) {
      return {
        accepted:false,

        reason:'INVALID_TERMS',

        text:'게임 계약 조건을 다시 확인해주세요.'
      };
    }

    return {
      accepted:true,

      proposal:{
        id:randomUUID(),

        offerId:offer.id,

        ownerId,

        brand:offer.brand,

        annualSalary:salary,

        duration,

        equipmentAllowance:
          offer.equipmentAllowance,

        status:'draft',

        demo:offer.demo,

        currency:'BWP',

        createdAt:Date.now(),

        fictional:true
      },

      text:offer.demo
        ? '창작 브랜드의 체험용 계약 초안입니다.'
        : '가상 계약 초안이 작성되었습니다. 정식 게임 계약은 별도 승인이 필요합니다.'
    };
  }
}


/* =========================================================
   19. PRESS CONFERENCE ENGINE
========================================================= */

export const AI_PRESS_QUESTIONS = Object.freeze({
  victory:[
    '오늘 우승 소감을 들려주세요.',
    '이번 경기에서 가장 기억에 남는 순간은 무엇인가요?',
    '팀원과 팬들에게 전하고 싶은 말이 있나요?',
    '다음 시즌의 목표는 무엇인가요?'
  ],

  podium:[
    '시상대에 오른 소감은 어떠신가요?',
    '이번 게임 경기에서 얻은 경험은 무엇인가요?',
    '다음 대회에서는 어떤 목표를 세우고 있나요?'
  ],

  normal:[
    '오늘 경기 결과를 어떻게 평가하시나요?',
    '가장 기억에 남는 게임 장면은 무엇인가요?',
    '앞으로의 시즌 목표를 말씀해주세요.'
  ],

  season:[
    '이번 시즌을 전체적으로 어떻게 평가하시나요?',
    '가장 기억에 남는 대회는 무엇인가요?',
    '새로운 시즌의 게임 목표는 무엇인가요?'
  ]
});


export const AI_PRESS_ANSWERS = Object.freeze([
  {
    id:'growth',
    text:'이번 경험을 바탕으로 계속 성장하고 싶습니다.'
  },
  {
    id:'team',
    text:'함께한 팀원들에게 감사합니다.'
  },
  {
    id:'fans',
    text:'응원해주신 팬들에게 감사합니다.'
  },
  {
    id:'fairplay',
    text:'좋은 스포츠맨십으로 경쟁하겠습니다.'
  },
  {
    id:'next-season',
    text:'경기 기록을 검토하고 다음 시즌을 준비하겠습니다.'
  }
]);


export class AIPressEngine {

  create(latestRace,type='auto') {
    if (type==='auto') {
      type=
        latestRace?.rank===1
          ? 'victory'

          : latestRace?.rank>=2 &&
            latestRace?.rank<=3

            ? 'podium'
            : 'normal';
    }

    if (!own(AI_PRESS_QUESTIONS,type)) {
      type='normal';
    }

    return {
      id:randomUUID(),

      type,

      questions:copy(
        AI_PRESS_QUESTIONS[type]
      ),

      answerChoices:copy(
        AI_PRESS_ANSWERS
      ),

      raceId:latestRace?.raceId || null,

      fictional:true
    };
  }
}


/* =========================================================
   20. AUTOMATIC SPORTS COMMENTARY
========================================================= */

export class AICommentaryEngine {

  constructor() {
    this.sessions=new Map();
  }

  getSession(raceId) {
    if (!validId(raceId)) return null;

    if (!this.sessions.has(raceId)) {
      while (
        this.sessions.size>=
        AI_CONFIG.maximumCommentaryRaces
      ) {
        this.sessions.delete(
          this.sessions.keys().next().value
        );
      }

      this.sessions.set(raceId,{
        raceId,

        leaderId:null,

        seenEvents:new Set(),

        lines:[],

        lastLeaderChange:-Infinity,

        finished:false
      });
    }

    return this.sessions.get(raceId);
  }

  add(session,type,message,elapsed) {
    return copy(
      pushLimited(
        session.lines,

        {
          id:randomUUID(),

          raceId:session.raceId,

          type,

          text:text(message,500),

          elapsed:
            Math.max(0,number(elapsed)),

          language:'ko',

          createdAt:Date.now(),

          fictional:true
        },

        AI_CONFIG.maximumCommentaryLines
      )
    );
  }

  getAthleteName(snapshot,id) {
    const athlete=arr(snapshot.players)
      .find(row=>row.id===id);

    const entry=arr(snapshot.leaderboard)
      .find(row=>row.id===id);

    return text(
      athlete?.name ||
      entry?.name ||
      '가상 참가 선수',

      80
    );
  }

  rememberEvent(session,eventId) {
    const key=String(eventId);

    if (session.seenEvents.has(key)) {
      return false;
    }

    session.seenEvents.add(key);

    while (
      session.seenEvents.size>
      AI_CONFIG.maximumProcessedEvents
    ) {
      session.seenEvents.delete(
        session.seenEvents.values()
          .next().value
      );
    }

    return true;
  }

  processSnapshot(snapshot) {
    if (!validId(snapshot?.raceId)) {
      return [];
    }

    const session=this.getSession(
      snapshot.raceId
    );

    if (!session || session.finished) {
      return [];
    }

    const commentary=[];

    const elapsed=number(
      snapshot.elapsed
    );

    for (const event of arr(snapshot.events).slice(-64)) {
      if (
        event?.id==null ||
        !this.rememberEvent(
          session,
          event.id
        )
      ) continue;

      let message=null;

      switch (event.type) {

        case 'race-started':
          message='선수들이 출발했습니다! 가상 스키 경기가 시작됩니다.';
          break;

        case 'entry-started':
          message=`${
            this.getAthleteName(
              snapshot,
              event.entryId
            )
          } 선수가 출발합니다.`;
          break;

        case 'relay-exchange':
          message=`계주 주자가 교대됩니다! ${
            this.getAthleteName(
              snapshot,
              event.nextAthleteId
            )
          } 선수가 다음 주자로 나섭니다.`;
          break;

        case 'rhythm-completed':
          message=`${
            this.getAthleteName(
              snapshot,
              event.athleteId
            )
          } 선수가 가상 리듬 챌린지를 완료했습니다.`;

          if (
            Number.isInteger(
              event.result?.perfect
            ) &&
            event.result.perfect===5
          ) {
            message+=' 다섯 번 모두 PERFECT입니다!';
          }

          break;

        case 'entry-finished':
          message=`${
            this.getAthleteName(
              snapshot,
              event.entryId
            )
          } 참가자가 결승선을 통과했습니다. 기록은 ${
            formatTime(event.officialTime)
          }입니다.`;
          break;

        case 'player-reconnected':
          message='참가자의 게임 연결이 복구되었습니다.';
          break;

        case 'race-finished':
          message='모든 경기 일정이 종료되었습니다. 최종 순위를 확인하겠습니다.';
          break;
      }

      if (message) {
        commentary.push(
          this.add(
            session,

            event.type,

            message,

            event.elapsed ?? elapsed
          )
        );
      }
    }

    const leader=arr(snapshot.leaderboard)
      .find(row=>
        row.rank===1 &&
        ['racing','finished'].includes(
          row.status
        )
      );

    if (
      leader &&
      leader.id!==session.leaderId &&
      elapsed-session.lastLeaderChange>=
        AI_CONFIG.commentaryCooldown
    ) {
      const message=
        session.leaderId===null
          ? `${text(leader.name,80)} 참가자가 현재 선두입니다.`

          : `선두가 바뀌었습니다! 현재 1위는 ${text(leader.name,80)} 참가자입니다.`;

      session.leaderId=leader.id;

      session.lastLeaderChange=elapsed;

      commentary.push(
        this.add(
          session,

          'leader-change',

          message,

          elapsed
        )
      );
    }

    return commentary;
  }

  processResult(result) {
    if (
      result?.authoritative!==true ||
      !validId(result.raceId)
    ) return [];

    const session=this.getSession(
      result.raceId
    );

    if (!session || session.finished) {
      return [];
    }

    session.finished=true;

    const winner=arr(result.rows).find(row=>
      row.rank===1 &&
      row.status==='finished'
    );

    if (!winner) {
      return [
        this.add(
          session,

          'final-result',

          '이번 게임 경기에는 정상 완주 우승자가 없습니다.',

          0
        )
      ];
    }

    return [
      this.add(
        session,

        'winner-announced',

        `최종 우승자는 ${text(winner.name,80)}! 공식 게임 기록은 ${
          formatTime(winner.officialTime)
        }입니다. 축하합니다!`,

        number(winner.officialTime)
      )
    ];
  }

  getHistory(raceId) {
    return copy(
      this.sessions.get(raceId)?.lines ||
      []
    );
  }

  removeRace(raceId) {
    return this.sessions.delete(raceId);
  }

  dispose() {
    this.sessions.clear();
  }
}


/* =========================================================
   21. MAIN NPC AI SERVER
========================================================= */

export class BWPAIServer {

  constructor(options={}) {

    this.owners=new Map();

    this.rateLimiter=new AIRateLimiter();

    this.relationships=
      new AIRelationshipEngine();

    this.memory=
      new AIMemoryEngine();

    this.responses=
      new AIResponseEngine();

    this.raceReactions=
      new AIRaceReactionEngine();

    this.contracts=
      new AIContractEngine(options);

    this.press=
      new AIPressEngine();

    this.commentary=
      new AICommentaryEngine();

    this.npcProvider=
      typeof options.npcProvider==='function'
        ? options.npcProvider
        : null;

    this.contextProvider=
      typeof options.contextProvider==='function'
        ? options.contextProvider
        : null;

    this.saveAdapter=
      typeof options.saveAdapter==='function'
        ? options.saveAdapter
        : null;

    this.loadAdapter=
      typeof options.loadAdapter==='function'
        ? options.loadAdapter
        : null;

    this.logger=
      typeof options.logger==='function'
        ? options.logger
        : ()=>{};

    this.loading=new Map();

    this.saving=new Map();

    this.savedRevisions=new Map();

    this.pendingNegotiations=new Set();

    this.closed=false;

    this.disposed=false;

    this.dialogueCount=0;

    this.rejectedRequests=0;
  }


  /* =======================================================
     22. OWNER MANAGEMENT
  ======================================================= */

  getOwner(ownerId,create=true) {
    if (
      this.disposed ||
      !validId(ownerId)
    ) return null;

    let state=this.owners.get(ownerId);

    if (!state && create) {
      if (
        this.closed ||
        this.owners.size>=
          AI_CONFIG.maximumOwners
      ) return null;

      state=createOwnerState(ownerId);

      this.owners.set(ownerId,state);

      this.savedRevisions.set(ownerId,0);
    }

    return state || null;
  }

  touch(state) {
    state.revision++;

    state.updatedAt=Date.now();
  }

  async loadOwner(ownerId) {
    if (
      this.closed ||
      this.disposed ||
      !validId(ownerId)
    ) return false;

    if (this.owners.has(ownerId)) {
      return true;
    }

    if (this.loading.has(ownerId)) {
      return this.loading.get(ownerId);
    }

    const task=Promise.resolve().then(async()=>{
      if (this.loadAdapter) {
        const data=await this.loadAdapter(
          ownerId
        );

        if (data!=null) {
          return this.restoreState(
            ownerId,
            data,
            {
              loaded:true
            }
          );
        }
      }

      return Boolean(
        this.getOwner(ownerId)
      );
    });

    this.loading.set(ownerId,task);

    try {
      return await task;

    } finally {
      this.loading.delete(ownerId);
    }
  }


  /* =======================================================
     23. NPC LOOKUP
  ======================================================= */

  async resolveNPC(ownerId,npcId) {
    if (!validId(npcId)) return null;

    let profile=null;

    if (this.npcProvider) {
      profile=await this.npcProvider(
        ownerId,
        npcId
      );
    }

    if (!profile) {
      profile=DEFAULT_NPCS.find(
        npc=>npc.id===npcId
      );
    }

    return normalizeNPC(
      profile || {}
    );
  }

  getDefaultNPCs(country='KOR') {
    return DEFAULT_NPCS.map(npc=>
      normalizeNPC({
        ...npc,
        country
      })
    );
  }


  /* =======================================================
     24. LANGUAGE SETTINGS
  ======================================================= */

  setLanguage(ownerId,language) {
    if (
      this.closed ||
      (
        language!=='native' &&
        !own(AI_LANGUAGES,language)
      )
    ) return false;

    const state=this.getOwner(ownerId);

    if (!state) return false;

    state.language=language;

    this.touch(state);

    return true;
  }


  /* =======================================================
     25. NPC RESPONSE API

     Trusted internal server or NPC module API.
  ======================================================= */

  async respond(ownerId,request={}) {
    if (
      this.closed ||
      this.disposed ||
      !validId(ownerId)
    ) {
      return {
        accepted:false,

        code:'AI_UNAVAILABLE'
      };
    }

    if (!this.rateLimiter.allow(ownerId)) {
      this.rejectedRequests++;

      return {
        accepted:false,

        code:'RATE_LIMIT',

        text:'대화 요청이 너무 많습니다.'
      };
    }

    if (!(await this.loadOwner(ownerId))) {
      return {
        accepted:false,

        code:'OWNER_UNAVAILABLE'
      };
    }

    const state=this.getOwner(ownerId,false);

    if (!state || this.closed) {
      return {
        accepted:false,

        code:'OWNER_UNAVAILABLE'
      };
    }

    const npc=request.trustedNPC
      ? normalizeNPC(request.trustedNPC)
      : await this.resolveNPC(
          ownerId,
          request.npcId
        );

    if (!npc) {
      return {
        accepted:false,

        code:'NPC_NOT_FOUND'
      };
    }

    const topic=own(AI_TOPICS,request.topic)
      ? request.topic
      : detectDialogueTopic(
          request.message
        );

    const previousMemory=
      this.memory.getRecent(
        state,
        npc.id
      );

    const relation=
      this.relationships.interact(
        state,

        npc,

        topic
      );

    if (!relation) {
      return {
        accepted:false,

        code:'NPC_LIMIT_REACHED'
      };
    }

    let context={};

    if (this.contextProvider) {
      context=
        await this.contextProvider(
          ownerId
        ) || {};
    }

    const response=
      this.responses.generate({
        state,

        npc,

        topic,

        language:state.language,

        context,

        previousMemory
      });

    this.memory.remember(
      state,

      npc.id,

      {
        type:'topic',

        topic
      }
    );

    const entry={
      id:randomUUID(),

      npcId:npc.id,

      role:npc.role,

      topic,

      response:response.text,

      language:response.language,

      createdAt:Date.now(),

      fictional:true
    };

    pushLimited(
      state.history,

      entry,

      AI_CONFIG.maximumHistory
    );

    this.touch(state);

    this.dialogueCount++;

    return {
      accepted:true,

      npc:copy(npc),

      topic,

      text:response.text,

      response:response.text,

      language:response.language,

      fallback:response.fallback,

      relationship:relation,

      choices:[
        {
          id:'race',
          label:'경기 결과 이야기'
        },
        {
          id:'season',
          label:'시즌 목표'
        },
        {
          id:'team',
          label:'팀 활동'
        },
        {
          id:'thanks',
          label:'감사 인사'
        }
      ],

      fictional:true
    };
  }


  /* =======================================================
     26. NOTIFICATION MANAGEMENT
  ======================================================= */

  notify(state,npc,message,type='game') {
    const entry={
      id:randomUUID(),

      npcId:npc.id,

      npcName:npc.name,

      role:npc.role,

      type,

      text:text(message,500),

      read:false,

      createdAt:Date.now(),

      fictional:true
    };

    pushLimited(
      state.notifications,

      entry,

      AI_CONFIG.maximumNotifications
    );

    this.touch(state);

    return copy(entry);
  }

  getNotifications(ownerId,unreadOnly=false) {
    const state=this.getOwner(ownerId,false);

    if (!state) return [];

    return copy(
      state.notifications.filter(
        item=>!unreadOnly || !item.read
      )
    );
  }

  markNotificationRead(ownerId,notificationId) {
    const state=this.getOwner(ownerId,false);

    const notification=
      state?.notifications.find(
        item=>item.id===notificationId
      );

    if (!notification) return false;

    notification.read=true;

    this.touch(state);

    return true;
  }


  /* =======================================================
     27. DUPLICATE EVENT PROTECTION
  ======================================================= */

  rememberEvent(state,eventId) {
    if (
      state.processedEvents.has(eventId)
    ) return false;

    state.processedEvents.add(eventId);

    while (
      state.processedEvents.size>
      AI_CONFIG.maximumProcessedEvents
    ) {
      state.processedEvents.delete(
        state.processedEvents.values()
          .next().value
      );
    }

    return true;
  }


  /* =======================================================
     28. AUTHORITATIVE RACE RESULT REACTION

     Call after the official server result has been accepted.
     Never accept race results directly from clients.
  ======================================================= */

  async recordRaceResult(result) {
    if (
      this.closed ||
      result?.authoritative!==true ||
      result?.online!==true ||
      !validId(result.raceId) ||
      !Array.isArray(result.rows) ||
      result.rows.length>48
    ) return false;

    const participants=
      this.raceReactions.findHumans(result);

    const notifications=[];

    for (const participant of participants) {

      if (
        !(await this.loadOwner(
          participant.id
        ))
      ) continue;

      const state=this.getOwner(
        participant.id,
        false
      );

      if (
        !state ||
        !this.rememberEvent(
          state,
          `race:${result.raceId}`
        )
      ) continue;

      const rank=
        Number.isInteger(participant.rank) &&
        participant.rank>=1 &&
        participant.rank<=48

          ? participant.rank
          : null;

      state.latestRace={
        raceId:result.raceId,

        eventName:text(
          result.eventName,
          100
        ),

        rank,

        status:
          participant.status==='finished'
            ? 'finished'
            : 'dnf',

        officialTime:
          Number.isFinite(
            participant.officialTime
          )
            ? participant.officialTime
            : null,

        scope:participant.scope,

        completedAt:Date.now()
      };

      const recipients=
        DEFAULT_NPCS.filter(npc=>
          [
            'headCoach',
            'coach',
            'athlete',
            'rival',
            'reporter',
            'fan'
          ].includes(npc.role)
        );

      for (const profile of recipients) {
        const npc=normalizeNPC(profile);

        const message=
          this.raceReactions.getReaction(
            npc.role,

            rank,

            state.latestRace.status
          );

        const notification=this.notify(
          state,

          npc,

          message,

          'race-result'
        );

        this.memory.remember(
          state,

          npc.id,

          {
            type:'race',

            topic:'race',

            raceId:result.raceId,

            rank
          }
        );

        notifications.push({
          ownerId:participant.id,

          notification
        });
      }

      this.touch(state);
    }

    return {
      accepted:true,

      raceId:result.raceId,

      notifications,

      commentary:
        this.commentary.processResult(
          result
        )
    };
  }


  /* =======================================================
     29. SEASON EVENT REACTIONS
  ======================================================= */

  async notifySeasonStart(ownerId,year) {
    if (
      this.closed ||
      !Number.isInteger(year) ||
      year<1900 ||
      year>9999 ||
      !(await this.loadOwner(ownerId))
    ) return false;

    const state=this.getOwner(ownerId,false);

    if (
      !state ||
      !this.rememberEvent(
        state,
        `season:${year}`
      )
    ) return false;

    const npc=normalizeNPC(
      DEFAULT_NPCS[0]
    );

    return this.notify(
      state,

      npc,

      `${year} 시즌이 시작되었습니다. 새로운 게임 목표와 대회 일정을 확인해보자.`,

      'season-start'
    );
  }


  /* =======================================================
     30. BRAND NEGOTIATION API
  ======================================================= */

  async createContractProposal(ownerId,request={}) {
    if (
      this.closed ||
      !validId(ownerId) ||
      this.pendingNegotiations.has(ownerId) ||
      !this.rateLimiter.allow(ownerId)
    ) {
      return {
        accepted:false,

        code:'NEGOTIATION_UNAVAILABLE'
      };
    }

    this.pendingNegotiations.add(ownerId);

    try {
      if (!(await this.loadOwner(ownerId))) {
        return {
          accepted:false,

          code:'OWNER_UNAVAILABLE'
        };
      }

      const state=this.getOwner(
        ownerId,
        false
      );

      const result=
        await this.contracts.propose(
          ownerId,

          {
            offerId:request.offerId,

            annualSalary:
              request.annualSalary,

            duration:request.duration
          }
        );

      if (!result.accepted) return result;

      if (!state || this.closed) {
        return {
          accepted:false,

          code:'OWNER_UNAVAILABLE'
        };
      }

      pushLimited(
        state.negotiations,

        result.proposal,

        AI_CONFIG.maximumNegotiations
      );

      this.touch(state);

      return copy(result);

    } finally {
      this.pendingNegotiations.delete(
        ownerId
      );
    }
  }

  getNegotiationHistory(ownerId) {
    const state=this.getOwner(ownerId,false);

    return copy(
      state?.negotiations || []
    );
  }


  /* =======================================================
     31. PRESS CONFERENCE API
  ======================================================= */

  createInterview(ownerId,type='auto') {
    const state=this.getOwner(ownerId,false);

    if (!state || this.closed) return null;

    return this.press.create(
      state.latestRace,

      type
    );
  }


  /* =======================================================
     32. LIVE COMMENTARY API
  ======================================================= */

  processGameState(snapshot) {
    if (this.closed) return [];

    return this.commentary.processSnapshot(
      snapshot
    );
  }

  getCommentaryHistory(raceId) {
    return this.commentary.getHistory(
      raceId
    );
  }


  /* =======================================================
     33. RELATIONSHIP AND MEMORY API
  ======================================================= */

  getRelationships(ownerId) {
    const state=this.getOwner(ownerId,false);

    if (!state) return [];

    return [
      ...state.relationships.values()
    ].map(relation=>
      this.relationships.describe(
        relation
      )
    );
  }

  getNPCMemory(ownerId,npcId) {
    const state=this.getOwner(ownerId,false);

    if (!state) return [];

    return this.memory.get(
      state,
      npcId
    );
  }

  clearNPCMemory(ownerId,npcId) {
    const state=this.getOwner(ownerId,false);

    if (!state || this.closed) return false;

    const cleared=this.memory.clear(
      state,
      npcId
    );

    if (cleared) this.touch(state);

    return cleared;
  }

  getDialogueHistory(ownerId) {
    return copy(
      this.getOwner(
        ownerId,
        false
      )?.history || []
    );
  }


  /* =======================================================
     34. AUTHENTICATED SERVER REQUEST ROUTER

     The caller must supply an authenticated server session.
     Never obtain ownerId from client request data.
  ======================================================= */

  async handleRequest(session,type,data={}) {
    if (
      this.closed ||
      !validId(session?.id)
    ) {
      return {
        accepted:false,

        code:'AUTH_REQUIRED'
      };
    }

    const ownerId=session.id;

    if (!(await this.loadOwner(ownerId))) {
      return {
        accepted:false,

        code:'OWNER_UNAVAILABLE'
      };
    }

    // Dialogue and negotiation methods have
    // their own request rate limiters.

    if (
      ![
        'AI_DIALOGUE',
        'AI_CONTRACT_PROPOSE'
      ].includes(type) &&
      !this.rateLimiter.allow(ownerId)
    ) {
      return {
        accepted:false,

        code:'RATE_LIMIT'
      };
    }

    switch (type) {

      case 'AI_CONTACTS':
        return {
          accepted:true,

          rows:this.getDefaultNPCs(
            session.country
          )
        };

      case 'AI_DIALOGUE':
        return this.respond(ownerId,{
          npcId:data.npcId,

          topic:data.topic,

          message:text(
            data.message,
            AI_CONFIG.maximumMessageLength
          )
        });

      case 'AI_LANGUAGE':
        return {
          accepted:this.setLanguage(
            ownerId,
            data.language
          )
        };

      case 'AI_RELATIONSHIPS':
        return {
          accepted:true,

          rows:this.getRelationships(
            ownerId
          )
        };

      case 'AI_MEMORY':
        return {
          accepted:true,

          rows:this.getNPCMemory(
            ownerId,
            data.npcId
          )
        };

      case 'AI_MEMORY_CLEAR':
        return {
          accepted:this.clearNPCMemory(
            ownerId,
            data.npcId
          )
        };

      case 'AI_HISTORY':
        return {
          accepted:true,

          rows:this.getDialogueHistory(
            ownerId
          )
        };

      case 'AI_NOTIFICATIONS':
        return {
          accepted:true,

          rows:this.getNotifications(
            ownerId,
            data.unreadOnly===true
          )
        };

      case 'AI_NOTIFICATION_READ':
        return {
          accepted:this.markNotificationRead(
            ownerId,
            data.notificationId
          )
        };

      case 'AI_CONTRACT_OFFERS':
        return {
          accepted:true,

          rows:await this.contracts.getOffers(
            ownerId
          )
        };

      case 'AI_CONTRACT_PROPOSE':
        return this.createContractProposal(
          ownerId,
          data
        );

      case 'AI_CONTRACT_HISTORY':
        return {
          accepted:true,

          rows:this.getNegotiationHistory(
            ownerId
          )
        };

      case 'AI_INTERVIEW':
        return {
          accepted:true,

          interview:this.createInterview(
            ownerId,
            data.type
          )
        };

      default:
        return {
          accepted:false,

          code:'UNKNOWN_AI_EVENT'
        };
    }
  }


  /* =======================================================
     35. STATE SERIALIZATION
  ======================================================= */

  getState(ownerId) {
    const state=this.getOwner(ownerId,false);

    if (!state) return null;

    return {
      format:'BWP_NPC_AI_STATE',

      version:1,

      ownerId,

      revision:state.revision,

      language:state.language,

      latestRace:copy(
        state.latestRace
      ),

      relationships:copy(
        [...state.relationships.values()]
      ),

      memories:copy(
        [...state.memories.entries()]
      ),

      history:copy(
        state.history
      ),

      notifications:copy(
        state.notifications
      ),

      negotiations:copy(
        state.negotiations
      ),

      processedEvents:[
        ...state.processedEvents
      ],

      createdAt:state.createdAt,

      updatedAt:state.updatedAt
    };
  }


  /* =======================================================
     36. STATE RESTORE
========================================================= */

  restoreState(ownerId,data,options={}) {
    if (
      this.disposed ||
      !validId(ownerId) ||
      data?.format!=='BWP_NPC_AI_STATE' ||
      data.version!==1 ||
      data.ownerId!==ownerId ||
      this.saving.has(ownerId)
    ) return false;

    if (
      !this.owners.has(ownerId) &&
      this.owners.size>=
        AI_CONFIG.maximumOwners
    ) return false;

    if (
      this.owners.has(ownerId) &&
      options.replace!==true
    ) return false;

    const state=createOwnerState(ownerId);

    state.revision=Math.round(
      clamp(
        data.revision,
        0,
        Number.MAX_SAFE_INTEGER-100
      )
    );

    state.language=
      data.language==='native' ||
      own(AI_LANGUAGES,data.language)

        ? data.language
        : 'ko';

    if (
      validId(data.latestRace?.raceId)
    ) {
      state.latestRace={
        raceId:data.latestRace.raceId,

        eventName:text(
          data.latestRace.eventName,
          100
        ),

        rank:
          Number.isInteger(
            data.latestRace.rank
          ) &&
          data.latestRace.rank>=1 &&
          data.latestRace.rank<=48

            ? data.latestRace.rank
            : null,

        status:
          data.latestRace.status==='finished'
            ? 'finished'
            : 'dnf',

        officialTime:
          Number.isFinite(
            data.latestRace.officialTime
          )
            ? data.latestRace.officialTime
            : null,

        scope:
          data.latestRace.scope==='team'
            ? 'team'
            : 'individual',

        completedAt:number(
          data.latestRace.completedAt,
          Date.now()
        )
      };
    }

    for (
      const relation of
      arr(data.relationships).slice(
        0,
        AI_CONFIG.maximumNPCsPerOwner
      )
    ) {
      if (!validId(relation?.npcId)) {
        continue;
      }

      state.relationships.set(
        relation.npcId,

        {
          npcId:relation.npcId,

          affinity:clamp(
            relation.affinity,
            0,100
          ),

          trust:clamp(
            relation.trust,
            0,100
          ),

          respect:clamp(
            relation.respect,
            0,100
          ),

          rivalry:clamp(
            relation.rivalry,
            0,100
          ),

          conversations:Math.round(
            clamp(
              relation.conversations,
              0,100000000
            )
          ),

          lastInteraction:number(
            relation.lastInteraction
          ),

          lastRewardAt:Math.min(
            Date.now(),

            number(
              relation.lastRewardAt
            )
          )
        }
      );
    }

    for (
      const item of
      arr(data.memories).slice(
        0,
        AI_CONFIG.maximumNPCsPerOwner
      )
    ) {
      if (!Array.isArray(item)) continue;

      const [npcId,memories]=item;

      if (!validId(npcId)) continue;

      for (
        const memory of
        arr(memories).slice(
          -AI_CONFIG.maximumMemoryPerNPC
        )
      ) {
        this.memory.remember(
          state,

          npcId,

          {
            type:memory?.type,

            topic:memory?.topic,

            raceId:memory?.raceId,

            rank:memory?.rank
          }
        );
      }
    }

    state.history=arr(data.history)
      .filter(item=>
        validId(item?.id) &&
        validId(item?.npcId) &&
        own(AI_TOPICS,item.topic)
      )
      .slice(-AI_CONFIG.maximumHistory)
      .map(item=>({
        id:item.id,

        npcId:item.npcId,

        role:own(AI_ROLES,item.role)
          ? item.role
          : 'athlete',

        topic:item.topic,

        response:text(
          item.response,
          500
        ),

        language:
          own(AI_LANGUAGES,item.language)
            ? item.language
            : 'ko',

        createdAt:number(
          item.createdAt
        ),

        fictional:true
      }));

    state.notifications=
      arr(data.notifications)
        .filter(item=>
          validId(item?.id) &&
          validId(item?.npcId)
        )
        .slice(
          -AI_CONFIG.maximumNotifications
        )
        .map(item=>({
          id:item.id,

          npcId:item.npcId,

          npcName:text(
            item.npcName,
            80
          ),

          role:own(AI_ROLES,item.role)
            ? item.role
            : 'athlete',

          type:text(item.type,40),

          text:text(item.text,500),

          read:item.read===true,

          createdAt:number(
            item.createdAt
          ),

          fictional:true
        }));

    state.negotiations=
      arr(data.negotiations)
        .filter(item=>
          validId(item?.id) &&
          validId(item.offerId) &&
          item.ownerId===ownerId &&
          AI_BRANDS.includes(item.brand)
        )
        .slice(
          -AI_CONFIG.maximumNegotiations
        )
        .map(item=>({
          id:item.id,

          offerId:item.offerId,

          ownerId,

          brand:item.brand,

          annualSalary:Math.round(
            clamp(
              item.annualSalary,
              0,125000000
            )
          ),

          duration:Math.round(
            clamp(
              item.duration,
              1,3
            )
          ),

          equipmentAllowance:Math.round(
            clamp(
              item.equipmentAllowance,
              0,100000000
            )
          ),

          status:'draft',

          demo:item.demo===true,

          currency:'BWP',

          createdAt:number(
            item.createdAt
          ),

          fictional:true
        }));

    state.processedEvents=new Set(
      arr(data.processedEvents)
        .filter(validId)
        .slice(
          -AI_CONFIG.maximumProcessedEvents
        )
    );

    state.createdAt=number(
      data.createdAt,
      Date.now()
    );

    state.updatedAt=Date.now();

    this.owners.set(ownerId,state);

    this.savedRevisions.set(
      ownerId,

      options.loaded===true
        ? state.revision
        : -1
    );

    return true;
  }


  /* =======================================================
     37. PERSISTENCE ADAPTER

     saveAdapter(ownerId, state)
     loadAdapter(ownerId)

     server/persistence.js does not yet implement
     NPC storage directly. An adapter is required
     for persistent storage across restarts.
  ======================================================= */

  async flushOwner(ownerId) {
    const state=this.getOwner(ownerId,false);

    if (!state || !this.saveAdapter) {
      return false;
    }

    if (this.saving.has(ownerId)) {
      return this.saving.get(ownerId);
    }

    const task=Promise.resolve().then(async()=>{
      try {
        while (
          this.savedRevisions.get(ownerId)!==
          state.revision
        ) {
          const revision=state.revision;

          const result=await this.saveAdapter(
            ownerId,

            this.getState(ownerId)
          );

          if (result===false) return false;

          this.savedRevisions.set(
            ownerId,
            revision
          );
        }

        return true;

      } catch (error) {
        this.logger(
          'error',

          'NPC save failed',

          {
            error:text(error.message,200)
          }
        );

        return false;
      }
    });

    this.saving.set(ownerId,task);

    try {
      return await task;

    } finally {
      this.saving.delete(ownerId);
    }
  }

  async flush() {
    if (!this.saveAdapter) return false;

    const results=await Promise.all(
      [...this.owners.keys()].map(
        ownerId=>this.flushOwner(
          ownerId
        )
      )
    );

    return results.every(Boolean);
  }


  /* =======================================================
     38. OWNER RELEASE

     Releases inactive session data after saving.
  ======================================================= */

  async releaseOwner(ownerId) {
    if (
      this.loading.has(ownerId) ||
      this.pendingNegotiations.has(ownerId)
    ) return false;

    const state=this.getOwner(ownerId,false);

    if (!state) return false;

    if (
      this.savedRevisions.get(ownerId)!==
      state.revision
    ) {
      if (
        !this.saveAdapter ||
        !(await this.flushOwner(ownerId))
      ) return false;
    }

    this.owners.delete(ownerId);

    this.savedRevisions.delete(ownerId);

    this.rateLimiter.entries.delete(ownerId);

    return true;
  }


  /* =======================================================
     39. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    let relationships=0;

    let memories=0;

    let notifications=0;

    let negotiations=0;

    let unsavedOwners=0;

    for (const state of this.owners.values()) {
      relationships+=
        state.relationships.size;

      for (const rows of state.memories.values()) {
        memories+=rows.length;
      }

      notifications+=
        state.notifications.length;

      negotiations+=
        state.negotiations.length;

      if (
        this.savedRevisions.get(
          state.ownerId
        )!==state.revision
      ) {
        unsavedOwners++;
      }
    }

    return {
      version:AI_CONFIG.version,

      owners:this.owners.size,

      supportedRoles:
        Object.keys(AI_ROLES).length,

      personalities:
        Object.keys(AI_PERSONALITIES).length,

      countries:
        Object.keys(
          AI_COUNTRY_LANGUAGES
        ).length,

      languages:
        Object.keys(AI_LANGUAGES).length,

      fictionalBrands:
        AI_BRANDS.length,

      relationships,

      memories,

      notifications,

      negotiations,

      dialogues:this.dialogueCount,

      rejectedRequests:
        this.rejectedRequests,

      activeCommentaryRaces:
        this.commentary.sessions.size,

      unsavedOwners,

      persistentStorageConnected:
        Boolean(
          this.saveAdapter &&
          this.loadAdapter
        ),

      externalAIRequired:false,

      closed:this.closed,

      disposed:this.disposed
    };
  }


  /* =======================================================
     40. RESOURCE CLEANUP
  ======================================================= */

  async close() {
    this.closed=true;

    const results=await Promise.allSettled(
      [...this.loading.values()]
    );

    const saved=this.saveAdapter
      ? await this.flush()
      : !this.getDiagnostics().unsavedOwners;

    if (!saved) {
      return false;
    }

    this.dispose();

    return results.every(
      result=>result.status==='fulfilled'
    );
  }

  dispose() {
    this.closed=true;

    this.disposed=true;

    this.owners.clear();

    this.savedRevisions.clear();

    this.rateLimiter.entries.clear();

    this.pendingNegotiations.clear();

    this.commentary.dispose();
  }
}


/* =========================================================
   41. EXISTING NPC MODULE ADAPTER

   Intended for world/npc.js or a server bridge.

   This adapter runs in Node.js.
   Browser modules should call the authenticated
   server protocol through WebSocket.
========================================================= */

export function createNPCResponder(
  engine,

  options={}
) {

  if (
    !engine ||
    typeof engine.respond!=='function'
  ) {
    throw new Error(
      'A valid BWP AI engine is required.'
    );
  }

  const defaultOwnerId=
    validId(options.ownerId)
      ? options.ownerId
      : null;

  return async function aiResponder(
    request={}
  ) {

    const ownerId=
      defaultOwnerId ||
      request.ownerId;

    if (!validId(ownerId)) {
      return options.textOnly===true

        ? '게임 커리어 연결을 확인해주세요.'

        : {
            accepted:false,

            code:'OWNER_REQUIRED'
          };
    }

    const rawNPC=request.npc;

    const result=await engine.respond(
      ownerId,

      {
        npcId:
          request.npcId ||
          rawNPC?.id,

        // Trusted internal adapter only.
        trustedNPC:rawNPC,

        topic:request.topic,

        message:
          request.message ||
          request.text ||
          ''
      }
    );

    if (options.textOnly===true) {
      return result.text ||
        '현재 NPC 응답을 불러올 수 없습니다.';
    }

    return result;
  };
}


/* =========================================================
   42. SERVER BRIDGE

   Designed for server/index.js.

   Call the bridge with authenticated sessions,
   authoritative race snapshots, and official results.
========================================================= */

export function createAIServerBridge(options={}) {

  const engine=options.engine ||
    createAIServer(options);

  const sendToPlayer=
    typeof options.sendToPlayer==='function'

      ? options.sendToPlayer

      : ()=>false;

  const broadcastRoom=
    typeof options.broadcastRoom==='function'

      ? options.broadcastRoom

      : ()=>0;

  const getMembership=
    typeof options.getMembership==='function'

      ? options.getMembership

      : ()=>null;

  const autoSave=
    options.autoSave!==false &&
    Boolean(engine.saveAdapter);

  return {

    engine,

    async handleRequest(
      session,
      type,
      data={}
    ) {

      if (!validId(session?.id)) {
        return {
          accepted:false,

          code:'AUTH_REQUIRED'
        };
      }

      const membership=
        getMembership(session.id);

      // Commentary history is restricted to
      // the authenticated player's current room.

      if (type==='AI_COMMENTARY_HISTORY') {
        if (
          !membership?.raceId ||
          !validId(membership.raceId) ||
          data.raceId!==membership.raceId ||
          !engine.rateLimiter.allow(session.id)
        ) {
          return {
            accepted:false,

            code:'ACCESS_DENIED'
          };
        }

        return {
          accepted:true,

          rows:engine.getCommentaryHistory(
            membership.raceId
          )
        };
      }

      const result=await engine.handleRequest(
        session,
        type,
        data
      );

      if (
        autoSave &&
        result?.accepted===true
      ) {
        result.saved=
          await engine.flushOwner(
            session.id
          );
      }

      return result;
    },

    onGameState(roomId,snapshot) {
      if (
        !validId(roomId) ||
        snapshot?.roomId!==roomId
      ) return [];

      const lines=engine.processGameState(
        snapshot
      );

      if (lines.length) {
        broadcastRoom(
          roomId,

          'AI_COMMENTARY',

          {
            raceId:snapshot.raceId,

            lines
          }
        );
      }

      return lines;
    },

    async onRaceResult(result) {
      const output=
        await engine.recordRaceResult(
          result
        );

      if (!output) return false;

      const changedOwners=new Set();

      for (const entry of output.notifications) {

        changedOwners.add(
          entry.ownerId
        );

        sendToPlayer(
          entry.ownerId,

          'AI_NOTIFICATION',

          entry.notification
        );
      }

      if (
        output.commentary.length &&
        validId(result.roomId)
      ) {
        broadcastRoom(
          result.roomId,

          'AI_COMMENTARY',

          {
            raceId:result.raceId,

            lines:output.commentary
          }
        );
      }

      if (autoSave) {
        await Promise.all(
          [...changedOwners].map(
            ownerId=>engine.flushOwner(
              ownerId
            )
          )
        );
      }

      return output;
    },

    async onSessionExpired(ownerId) {
      return engine.releaseOwner(
        ownerId
      );
    },

    async flush() {
      return engine.flush();
    },

    async close() {
      return engine.close();
    }
  };
}


/* =========================================================
   43. PUBLIC FACTORIES
========================================================= */

export function createAIServer(options={}) {
  return new BWPAIServer(options);
}

export function createAIEngine(options={}) {
  return createAIServer(options);
}

export function createAI(options={}) {
  return createAIServer(options);
}

export function createNPCServer(options={}) {
  return createAIServer(options);
}

export function createAIResponder(
  engine,
  options={}
) {
  return createNPCResponder(
    engine,
    options
  );
}

export function getAIConfig() {
  return copy(AI_CONFIG);
}

export function getAIRoles() {
  return copy(AI_ROLES);
}

export function getAIPersonalities() {
  return copy(AI_PERSONALITIES);
}

export function getAILanguages() {
  return Object.keys(AI_LANGUAGES);
}

export function getAIBrands() {
  return [...AI_BRANDS];
}

export default createAIServer;


/* =========================================================

   BIATHLON WORLD PRO

   THE WORLD IS ALIVE.
   EVERY CHARACTER HAS A STORY.
   EVERY SEASON HAS A LEGACY.

   CREATE YOUR LEGACY.

   END OF FILE 37 / 37

========================================================= */
