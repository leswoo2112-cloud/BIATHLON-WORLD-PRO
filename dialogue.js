
/* =========================================================
   BIATHLON WORLD PRO
   FILE 30 / 37 — presentation/dialogue.js

   INTELLIGENT NPC DIALOGUE SYSTEM PRO
   VERSION: 0.8.0

   NPC PERSONALITIES / RELATIONSHIPS
   CONTEXTUAL DIALOGUE / MEMORY
   VIRTUAL SMARTPHONE / CONTACTS
   PRIVATE MESSAGES / GROUP CHAT
   VIRTUAL PHONE CALLS
   PRESS CONFERENCE / INTERVIEWS
   FICTIONAL BRAND NEGOTIATION
   MULTILINGUAL RESPONSE SYSTEM
   SEARCH / HISTORY / SAVE / RESTORE

   All characters, messages, calls and contracts
   are fictional in-game activities.
========================================================= */


/* =========================================================
   01. CONFIGURATION
========================================================= */

export const DIALOGUE_CONFIG = Object.freeze({
  version: '0.8.0',
  defaultLanguage: 'ko',
  maximumContacts: 5000,
  maximumMessages: 3000,
  maximumMemoryPerNPC: 24,
  maximumRelationships: 5000,
  maximumGroups: 30,
  maximumGroupMembers: 24,
  maximumCalls: 200,
  maximumInterviews: 150,
  maximumNegotiations: 100,
  maximumProcessedEvents: 2000,
  maximumMessageLength: 500,
  conversationPageSize: 60,
  callRingDuration: 2.5,
  autosaveDelay: 1800,
  currency: 'BWP'
});


/* =========================================================
   02. NPC ROLE DATABASE
========================================================= */

export const DIALOGUE_ROLES = Object.freeze({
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
  spectator: '관중'
});

export const DIALOGUE_PERSONALITIES = Object.freeze({
  friendly: {
    name: '친절형',
    affinity: 6,
    trust: 4
  },
  analytical: {
    name: '분석형',
    affinity: 2,
    trust: 7
  },
  competitive: {
    name: '경쟁형',
    affinity: 2,
    trust: 3
  },
  leader: {
    name: '리더형',
    affinity: 4,
    trust: 5
  },
  cautious: {
    name: '신중형',
    affinity: 1,
    trust: 3
  },
  calm: {
    name: '침착형',
    affinity: 3,
    trust: 5
  }
});

export const DIALOGUE_BRANDS = Object.freeze([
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
   03. COUNTRY LANGUAGE DATABASE
========================================================= */

export const DIALOGUE_COUNTRY_LANGUAGES = Object.freeze({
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

export const DIALOGUE_LANGUAGES = Object.freeze({
  ko:'한국어',
  en:'영어',
  no:'노르웨이어',
  sv:'스웨덴어',
  fi:'핀란드어',
  fr:'프랑스어',
  de:'독일어',
  it:'이탈리아어',
  ja:'일본어',
  zh:'중국어',
  cs:'체코어',
  pl:'폴란드어',
  uk:'우크라이나어',
  sl:'슬로베니아어',
  sk:'슬로바키아어',
  ro:'루마니아어',
  et:'에스토니아어',
  lv:'라트비아어',
  lt:'리투아니아어',
  kk:'카자흐어'
});

const GREETINGS = Object.freeze({
  ko:'안녕하세요!',
  en:'Hello!',
  no:'Hei!',
  sv:'Hej!',
  fi:'Hei!',
  fr:'Bonjour!',
  de:'Hallo!',
  it:'Ciao!',
  ja:'こんにちは！',
  zh:'你好！',
  cs:'Ahoj!',
  pl:'Cześć!',
  uk:'Привіт!',
  sl:'Živjo!',
  sk:'Ahoj!',
  ro:'Salut!',
  et:'Tere!',
  lv:'Sveiki!',
  lt:'Labas!',
  kk:'Сәлем!'
});

// Localized short responses.
// Extended contextual dialogue is written in Korean.
const LANGUAGE_LINES = Object.freeze({
  ko:{
    thanks:'고마워요!',
    support:'좋은 경기를 기대할게요.',
    bye:'다음에 또 만나요.'
  },
  en:{
    thanks:'Thank you!',
    support:'Good luck in your next race.',
    bye:'See you next time.'
  },
  no:{
    thanks:'Takk!',
    support:'Lykke til i neste løp.',
    bye:'Vi ses!'
  },
  sv:{
    thanks:'Tack!',
    support:'Lycka till i nästa lopp.',
    bye:'Vi ses!'
  },
  fi:{
    thanks:'Kiitos!',
    support:'Onnea seuraavaan kilpailuun.',
    bye:'Nähdään!'
  },
  fr:{
    thanks:'Merci !',
    support:'Bonne chance pour la prochaine course.',
    bye:'À bientôt !'
  },
  de:{
    thanks:'Danke!',
    support:'Viel Erfolg beim nächsten Rennen.',
    bye:'Bis bald!'
  },
  it:{
    thanks:'Grazie!',
    support:'Buona fortuna per la prossima gara.',
    bye:'A presto!'
  },
  ja:{
    thanks:'ありがとうございます！',
    support:'次のレースも頑張ってください。',
    bye:'また会いましょう。'
  },
  zh:{
    thanks:'谢谢！',
    support:'祝你下一场比赛顺利。',
    bye:'下次见！'
  }
});


/* =========================================================
   04. DIALOGUE CHOICES
========================================================= */

export const DIALOGUE_CHOICES = Object.freeze([
  {
    id:'greeting',
    label:'안녕하세요!',
    topic:'greeting'
  },
  {
    id:'race-review',
    label:'최근 경기 결과에 대해 이야기하기',
    topic:'race'
  },
  {
    id:'season',
    label:'이번 시즌 목표 이야기하기',
    topic:'season'
  },
  {
    id:'team',
    label:'소속팀과 대표팀 이야기하기',
    topic:'team'
  },
  {
    id:'data',
    label:'게임 경기 데이터 확인하기',
    topic:'analysis'
  },
  {
    id:'contract',
    label:'가상 브랜드 계약 이야기하기',
    topic:'contract'
  },
  {
    id:'rivalry',
    label:'스포츠맨십과 라이벌 경쟁 이야기하기',
    topic:'rivalry'
  },
  {
    id:'thanks',
    label:'감사 인사하기',
    topic:'thanks'
  },
  {
    id:'goodbye',
    label:'다음에 또 만나요.',
    topic:'goodbye'
  }
]);

const ROLE_TOPICS = {
  headCoach:['race','season','team','analysis'],
  coach:['race','season','analysis','team'],
  athlete:['race','season','rivalry','team'],
  rival:['race','rivalry','season'],
  analyst:['analysis','race','season'],
  service:['analysis','team'],
  manager:['team','contract','season'],
  reporter:['race','season','team'],
  sponsor:['contract','season'],
  fan:['race','season'],
  staff:['race','season'],
  spectator:['race']
};


/* =========================================================
   05. ROLE-BASED RESPONSE TEMPLATES
========================================================= */

const RESPONSES = Object.freeze({
  headCoach:{
    race:[
      '경기 결과와 구간별 기록을 함께 검토해보자.',
      '이번 시즌의 전체 경기 흐름을 확인하는 것이 중요해.'
    ],
    season:[
      '시즌 일정과 대표팀 목표를 먼저 확인하자.',
      '좋은 스포츠맨십을 유지하면서 커리어를 발전시켜보자.'
    ],
    team:[
      '대표팀 명단과 선발 일정은 커리어 센터에서 확인할 수 있어.'
    ]
  },

  coach:{
    race:[
      '게임 기록에서 지난 경기와 달라진 부분을 확인해보자.',
      '순위뿐 아니라 전체 경기 기록도 함께 평가해보자.'
    ],
    analysis:[
      '구간별 기록과 가상 선수 능력치를 비교해보면 좋겠어.'
    ],
    season:[
      '시즌 성장 그래프와 목표 달성 현황을 확인해보자.'
    ]
  },

  athlete:{
    race:[
      '이번 경기도 흥미로운 경쟁이었어.',
      '다음 경기에서도 좋은 승부를 기대할게.'
    ],
    team:[
      '팀원들과 경기 결과를 함께 이야기해보자.'
    ],
    rivalry:[
      '서로 존중하면서 좋은 경쟁을 이어가자.'
    ]
  },

  rival:{
    rivalry:[
      '다음 경기에서도 정정당당하게 경쟁하자.',
      '이번 시즌에는 서로 좋은 라이벌이 될 것 같아.'
    ],
    race:[
      '이번에는 좋은 경쟁이었어. 다음 결과도 기대된다.'
    ]
  },

  analyst:{
    analysis:[
      '선수별 OVR과 구간 기록을 비교해보겠습니다.',
      '기록실에서 경기 시간과 순위 변화 그래프를 확인할 수 있습니다.'
    ],
    race:[
      '이번 경기의 공식 게임 기록을 정리해보겠습니다.'
    ]
  },

  service:{
    analysis:[
      '가상 스키 장비의 상태와 게임 환경 데이터를 확인하겠습니다.'
    ],
    team:[
      '소속팀의 게임 장비 재고를 확인해보겠습니다.'
    ]
  },

  manager:{
    team:[
      '선수단 명단과 가상 팀 예산을 확인할 수 있습니다.'
    ],
    contract:[
      '계약 조건은 이적시장과 브랜드 계약 센터에서 확인해주세요.'
    ]
  },

  reporter:{
    race:[
      '이번 경기 결과에 대한 소감을 들려주실 수 있나요?'
    ],
    season:[
      '이번 시즌 가장 이루고 싶은 목표는 무엇인가요?'
    ],
    team:[
      '소속팀에 전하고 싶은 이야기가 있나요?'
    ]
  },

  fan:{
    race:[
      '오늘 경기 잘 봤어요! 다음 경기도 기대하겠습니다.',
      '게임에서 좋은 스포츠맨십을 보여주세요!'
    ],
    season:[
      '앞으로의 시즌도 응원하겠습니다.'
    ]
  },

  sponsor:{
    contract:[
      '가상 계약의 기간과 지원 조건을 검토할 수 있습니다.',
      '브랜드 계약 센터에서 현재 제안 목록을 확인해주세요.'
    ],
    season:[
      '시즌 활동 기록을 바탕으로 가상 제안을 검토하겠습니다.'
    ]
  },

  staff:{
    race:[
      '공식 게임 경기 결과는 기록실에서 확인할 수 있습니다.'
    ],
    season:[
      '대회 일정과 개최지 정보는 시즌 센터에서 확인해주세요.'
    ]
  }
});


/* =========================================================
   06. INTERVIEW QUESTION DATABASE
========================================================= */

export const PRESS_QUESTIONS = Object.freeze({
  victory:[
    '오늘 경기 결과에 대한 소감은 어떠신가요?',
    '이번 경기에서 가장 기억에 남는 순간은 무엇인가요?',
    '팀원과 팬들에게 전하고 싶은 말이 있나요?',
    '다음 시즌의 목표는 무엇인가요?'
  ],
  podium:[
    '오늘 시상대에 오른 소감은 어떠신가요?',
    '이번 경기에서 얻은 경험은 무엇인가요?',
    '다음 경기에서 어떤 모습을 보여주고 싶나요?'
  ],
  normal:[
    '오늘 게임 경기를 어떻게 평가하시나요?',
    '이번 경기에서 기억에 남는 장면은 무엇인가요?',
    '앞으로의 시즌 목표를 들려주세요.'
  ],
  season:[
    '이번 시즌을 전체적으로 어떻게 평가하시나요?',
    '가장 기억에 남는 대회는 무엇인가요?',
    '다음 시즌에는 어떤 목표가 있나요?'
  ]
});

export const PRESS_ANSWERS = Object.freeze([
  '이번 경험을 바탕으로 계속 성장하고 싶습니다.',
  '함께한 팀원들과 응원해준 팬들에게 감사합니다.',
  '경기 결과를 검토하고 다음 시즌을 준비하겠습니다.',
  '좋은 스포츠맨십으로 즐겁게 경쟁하고 싶습니다.'
]);


/* =========================================================
   07. UTILITY FUNCTIONS
========================================================= */

const own = (object,key) =>
  Object.hasOwn(object,key);

const arr = value =>
  Array.isArray(value) ? value : [];

const rowsOf = value =>
  Array.isArray(value)
    ? value
    : value instanceof Map
      ? [...value.values()]
      : arr(value?.rows);

const clone = value =>
  value == null
    ? value
    : JSON.parse(JSON.stringify(value));

function number(value,fallback=0) {
  if (value == null || value === '') {
    return fallback;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed : fallback;
}

function clamp(value,min,max) {
  return Math.max(
    min,
    Math.min(max,number(value,min))
  );
}

function text(value,maximum=150) {
  return String(value ?? '')
    .trim()
    .slice(0,maximum);
}

function esc(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    character => ({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    })[character]
  );
}

function call(target,method,...args) {
  try {
    if (typeof target?.[method] !== 'function') {
      return undefined;
    }

    return target[method](...args);

  } catch (error) {
    console.warn('[BWP DIALOGUE]',method,error);
    return undefined;
  }
}

function limitedPush(array,value,maximum) {
  array.push(value);

  if (array.length>maximum) {
    array.splice(0,array.length-maximum);
  }
}

function makeId(prefix) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
}

function hash(value) {
  let result=2166136261;

  for (const character of String(value)) {
    result^=character.charCodeAt(0);
    result=Math.imul(result,16777619);
  }

  return result>>>0;
}

function pick(list,seed) {
  if (!list?.length) return '';

  return list[hash(seed)%list.length];
}

function normalizeRole(value) {
  const aliases={
    trainer:'coach',
    teamManager:'manager',
    headcoach:'headCoach',
    media:'reporter',
    brand:'sponsor'
  };

  const role=aliases[value] || value;

  return own(DIALOGUE_ROLES,role)
    ? role : 'athlete';
}

function normalizePersonality(value) {
  const aliases={
    aggressive:'competitive',
    patient:'cautious',
    adaptable:'friendly',
    energetic:'friendly'
  };

  const personality=aliases[value] || value;

  return own(DIALOGUE_PERSONALITIES,personality)
    ? personality : 'calm';
}

function formatClock(timestamp) {
  return new Date(timestamp)
    .toLocaleTimeString('ko-KR',{
      hour:'2-digit',
      minute:'2-digit'
    });
}

function button(label,action,data={}) {
  const attrs=Object.entries(data)
    .filter(([key])=>/^[a-z][a-z0-9-]*$/.test(key))
    .map(([key,value])=>
      `data-${key}="${esc(value)}"`
    ).join(' ');

  return `
    <button type="button"
      data-dialogue-action="${esc(action)}"
      ${attrs}
    >${esc(label)}</button>
  `;
}


/* =========================================================
   08. NPC CONTACT DATABASE
========================================================= */

export class DialogueContactDatabase {

  constructor(manager) {
    this.manager=manager;
    this.contacts=new Map();
  }

  normalize(data={}) {
    const id=text(data.id || data.npcId,160);

    if (!id) return null;

    const country=text(
      data.country || this.manager.getCountry(),
      3
    ).toUpperCase();

    return {
      id,
      name:text(data.name || 'BWP NPC',80),
      role:normalizeRole(data.role),
      country,
      personality:normalizePersonality(
        data.personality
      ),
      language:own(
        DIALOGUE_LANGUAGES,data.language
      ) ? data.language :
        DIALOGUE_COUNTRY_LANGUAGES[country] || 'en',
      team:text(data.team || '',100),
      brand:DIALOGUE_BRANDS.includes(data.brand)
        ? data.brand : null,
      available:data.available!==false,
      fictional:true
    };
  }

  add(data) {
    const npc=this.normalize(data);

    if (!npc) return false;

    if (
      !this.contacts.has(npc.id) &&
      this.contacts.size>=DIALOGUE_CONFIG.maximumContacts
    ) return false;

    this.contacts.set(npc.id,npc);

    return clone(npc);
  }

  synchronize() {
    const source=rowsOf(
      call(this.manager.npcManager,'getAllNPCs')
    );

    for (const npc of source) {
      this.add({
        ...(npc.profile || {}),
        id:npc.id || npc.profile?.id,
        name:npc.name || npc.profile?.name,
        role:npc.role || npc.profile?.role,
        country:npc.country || npc.profile?.country,
        personality:
          npc.personality || npc.profile?.personality,
        team:npc.team || npc.profile?.team,
        brand:npc.brand || npc.profile?.brand
      });
    }

    return this.contacts.size;
  }

  createFallbackContacts() {
    const nation=this.manager.getCountry();

    const owner=this.manager.ownerId;

    const defaults=[
      ['headCoach','대표팀 감독','leader'],
      ['coach','대표팀 코치','friendly'],
      ['athlete','소속팀 동료','friendly'],
      ['rival','가상 라이벌','competitive'],
      ['analyst','팀 전력분석관','analytical'],
      ['service','스키 서비스 담당자','analytical'],
      ['manager','팀 운영 매니저','cautious'],
      ['reporter','BWP SPORTS 기자','analytical'],
      ['fan','가상 응원단 대표','friendly'],
      ['staff','대회 운영 담당자','calm']
    ];

    for (const [role,name,personality] of defaults) {
      if (
        [...this.contacts.values()]
          .some(npc=>npc.role===role)
      ) continue;

      this.add({
        id:`bwp-dialogue:${owner}:${role}`,
        name,
        role,
        country:nation,
        personality
      });
    }

    for (const brand of DIALOGUE_BRANDS) {
      this.add({
        id:`bwp-dialogue-brand:${brand}`,
        name:`${brand} 가상 담당자`,
        role:'sponsor',
        country:nation,
        personality:'cautious',
        brand
      });
    }
  }

  get(id) {
    return this.contacts.get(id) || null;
  }

  search(filters={}) {
    const query=text(filters.query,80)
      .toLowerCase();

    return [...this.contacts.values()]
      .filter(npc=>{
        if (
          filters.role &&
          npc.role!==filters.role
        ) return false;

        if (
          filters.country &&
          npc.country!==filters.country
        ) return false;

        if (
          query &&
          !`${npc.name} ${npc.country} ${npc.team} ${DIALOGUE_ROLES[npc.role]}`
            .toLowerCase().includes(query)
        ) return false;

        return true;
      })
      .sort((a,b)=>a.name.localeCompare(b.name,'ko'))
      .map(clone);
  }

  getState() {
    return clone([...this.contacts.values()]);
  }

  restoreState(data) {
    this.contacts.clear();

    for (const npc of arr(data)
      .slice(0,DIALOGUE_CONFIG.maximumContacts)) {
      this.add(npc);
    }
  }
}


/* =========================================================
   09. RELATIONSHIP ENGINE
========================================================= */

export class DialogueRelationshipEngine {

  constructor(manager) {
    this.manager=manager;
    this.relationships=new Map();
  }

  get(id) {
    if (!this.relationships.has(id)) {
      const npc=this.manager.contacts.get(id);

      if (!npc) return null;

      if (
        this.relationships.size>=
        DIALOGUE_CONFIG.maximumRelationships
      ) return null;

      this.relationships.set(id,{
        npcId:id,
        affinity:30,
        trust:30,
        respect:40,
        rivalry:npc.role==='rival' ? 55 : 10,
        conversations:0,
        lastInteraction:null,
        recentTopics:{}
      });
    }

    return this.relationships.get(id);
  }

  getLabel(relation) {
    if (!relation) return '미확인';

    const score=(
      relation.affinity+
      relation.trust+
      relation.respect
    )/3;

    if (score>=85) return '매우 신뢰';
    if (score>=70) return '좋은 동료';
    if (score>=50) return '친숙한 관계';
    if (score>=30) return '일반적인 관계';

    return '아직 낯선 관계';
  }

  interact(id,topic) {
    const relation=this.get(id);
    const npc=this.manager.contacts.get(id);

    if (!relation || !npc) return false;

    const now=Date.now();

    const previous=relation.recentTopics[topic] || 0;

    // Prevent repeated messages from farming
    // relationship points without limits.

    const eligible=now-previous>=60000;

    relation.conversations++;
    relation.lastInteraction=now;

    if (eligible) {
      const personality=
        DIALOGUE_PERSONALITIES[npc.personality];

      relation.affinity=clamp(
        relation.affinity+personality.affinity/2,
        0,100
      );

      relation.trust=clamp(
        relation.trust+
        (topic==='thanks' ? 3 : personality.trust/2),
        0,100
      );

      relation.respect=clamp(
        relation.respect+
        (topic==='rivalry' ? 3 : 1),
        0,100
      );

      if (topic==='rivalry') {
        relation.rivalry=clamp(
          relation.rivalry+2,
          0,100
        );
      }

      relation.recentTopics[topic]=now;
    }

    this.manager.markDirty();

    return this.describe(id);
  }

  describe(id) {
    const relation=this.get(id);

    return relation ? {
      ...clone(relation),
      label:this.getLabel(relation)
    } : null;
  }

  getAll() {
    return [...this.relationships.keys()]
      .map(id=>({
        npc:clone(this.manager.contacts.get(id)),
        ...this.describe(id)
      }))
      .filter(row=>row.npc);
  }

  getState() {
    return clone([...this.relationships.values()]);
  }

  restoreState(data) {
    this.relationships.clear();

    for (const row of arr(data)
      .slice(0,DIALOGUE_CONFIG.maximumRelationships)) {

      if (!this.manager.contacts.get(row?.npcId)) {
        continue;
      }

      this.relationships.set(row.npcId,{
        npcId:row.npcId,
        affinity:clamp(row.affinity,0,100),
        trust:clamp(row.trust,0,100),
        respect:clamp(row.respect,0,100),
        rivalry:clamp(row.rivalry,0,100),
        conversations:Math.max(
          0,number(row.conversations)
        ),
        lastInteraction:
          number(row.lastInteraction) || null,
        recentTopics:Object.fromEntries(
          Object.entries(row.recentTopics || {})
            .slice(0,30)
            .map(([key,value])=>[
              text(key,40),
              number(value)
            ])
        )
      });
    }
  }
}


/* =========================================================
   10. NPC MEMORY ENGINE
========================================================= */

export class DialogueMemoryEngine {

  constructor(manager) {
    this.manager=manager;
    this.memories=new Map();
  }

  remember(npcId,type,content,detail={}) {
    if (!this.manager.contacts.get(npcId)) {
      return false;
    }

    if (!this.memories.has(npcId)) {
      this.memories.set(npcId,[]);
    }

    const entry={
      id:makeId('bwp-memory'),
      type:text(type,40),
      content:text(content,250),
      year:this.manager.getYear(),
      raceId:text(detail.raceId,180),
      topic:text(detail.topic,40),
      timestamp:Date.now(),
      fictional:true
    };

    limitedPush(
      this.memories.get(npcId),
      entry,
      DIALOGUE_CONFIG.maximumMemoryPerNPC
    );

    this.manager.markDirty();

    return clone(entry);
  }

  getMemories(npcId,type) {
    return clone(
      arr(this.memories.get(npcId))
        .filter(row=>!type || row.type===type)
    );
  }

  getRecent(npcId,type) {
    return this.getMemories(npcId,type).at(-1) || null;
  }

  clear(npcId) {
    this.memories.delete(npcId);
    this.manager.markDirty();
  }

  getState() {
    return clone([...this.memories.entries()]);
  }

  restoreState(data) {
    this.memories.clear();

    for (const item of arr(data)
      .slice(0,DIALOGUE_CONFIG.maximumContacts)) {

      if (!Array.isArray(item)) continue;

      const [id,records]=item;

      if (!this.manager.contacts.get(id)) continue;

      this.memories.set(
        id,
        clone(arr(records).slice(
          -DIALOGUE_CONFIG.maximumMemoryPerNPC
        ))
      );
    }
  }
}


/* =========================================================
   11. CONTEXTUAL RESPONSE ENGINE
========================================================= */

export class DialogueResponseEngine {

  constructor(manager) {
    this.manager=manager;
  }

  detectTopic(message) {
    const value=String(message).toLowerCase();

    if (/안녕|hello|bonjour|hallo|こんにちは/.test(value)) {
      return 'greeting';
    }

    if (/고마|감사|thank/.test(value)) {
      return 'thanks';
    }

    if (/다음에 또|잘 가|goodbye/.test(value)) {
      return 'goodbye';
    }

    if (/계약|브랜드|스폰서|contract|brand/.test(value)) {
      return 'contract';
    }

    if (/라이벌|경쟁|rival/.test(value)) {
      return 'rivalry';
    }

    if (/대표팀|소속팀|team/.test(value)) {
      return 'team';
    }

    if (/기록|분석|ovr|pot|data/.test(value)) {
      return 'analysis';
    }

    if (/목표|시즌|season/.test(value)) {
      return 'season';
    }

    if (/경기|순위|대회|race/.test(value)) {
      return 'race';
    }

    return 'general';
  }

  getContext(npc) {
    return {
      player:this.manager.getPlayerProfile(),
      year:this.manager.getYear(),
      latestRace:this.manager.latestRace,
      relationship:
        this.manager.relationships.describe(npc.id),
      recentMemory:
        this.manager.memory.getRecent(npc.id),
      nextEvent:call(
        this.manager.season,
        'getNextCompetition'
      )
    };
  }

  generate(npc,message,topic) {
    const context=this.getContext(npc);

    const language=this.manager.languageMode==='native'
      ? npc.language
      : this.manager.languageMode;

    const seed=[
      npc.id,
      topic,
      context.relationship?.conversations || 0
    ].join(':');

    const locale=LANGUAGE_LINES[language] ||
      LANGUAGE_LINES.en;

    if (topic==='greeting') {
      const greeting=GREETINGS[language] ||
        GREETINGS.en;

      return {
        text:`${greeting} ${
          context.relationship?.conversations>1
            ? '다시 만나 반가워요.'
            : '어떤 게임 이야기를 나눠볼까요?'
        }`,
        language,
        bilingual:language!=='ko'
      };
    }

    if (topic==='thanks') {
      return {
        text:locale.thanks,
        language:LANGUAGE_LINES[language]
          ? language : 'en'
      };
    }

    if (topic==='goodbye') {
      return {
        text:locale.bye,
        language:LANGUAGE_LINES[language]
          ? language : 'en'
      };
    }

    let reply=pick(
      RESPONSES[npc.role]?.[topic],
      seed
    );

    if (!reply) {
      reply=({
        race:'최근 게임 경기 결과를 확인해볼까요?',
        season:'이번 시즌 일정과 목표를 이야기해봐요.',
        team:'팀원들과 좋은 스포츠맨십을 유지해봐요.',
        analysis:'게임 기록실에서 자세한 정보를 확인할 수 있어요.',
        contract:'가상 계약 센터에서 제안을 검토할 수 있어요.',
        rivalry:'정정당당한 경쟁을 기대할게요.'
      })[topic] ||
        '경기 결과, 시즌 목표, 팀 활동 중 어떤 이야기를 나눠볼까요?';
    }

    if (
      topic==='race' &&
      context.latestRace?.playerRank
    ) {
      reply=
        `최근 ${context.latestRace.eventName}에서 `+
        `${context.latestRace.playerRank}위를 기록했군요. `+
        reply;
    }

    if (
      topic==='season' &&
      context.nextEvent?.name
    ) {
      reply+=` 다음 예정 대회는 ${context.nextEvent.name}입니다.`;
    }

    if (
      topic==='team' &&
      context.player?.team
    ) {
      reply+=` 현재 소속팀은 ${context.player.team}입니다.`;
    }

    return {
      text:text(reply,500),
      language:'ko',
      requestedLanguage:language,
      fallback:language!=='ko'
    };
  }
}


/* =========================================================
   12. VIRTUAL MESSAGING SYSTEM
========================================================= */

export class DialogueMessagingEngine {

  constructor(manager) {
    this.manager=manager;
    this.messages=[];
    this.unread=new Set();
    this.groups=new Map();
  }

  append({
    threadId,
    senderId,
    senderName,
    content,
    outgoing=false,
    type='message',
    language='ko'
  }) {
    const body=text(
      content,
      DIALOGUE_CONFIG.maximumMessageLength
    );

    if (!threadId || !body) return false;

    const message={
      id:makeId('bwp-message'),
      threadId:text(threadId,180),
      senderId:text(senderId,160),
      senderName:text(senderName,80),
      content:body,
      outgoing:Boolean(outgoing),
      type:text(type,40),
      language,
      timestamp:Date.now(),
      fictional:true
    };

    this.messages.push(message);

    if (!outgoing) {
      this.unread.add(message.id);
    }

    while (
      this.messages.length>
      DIALOGUE_CONFIG.maximumMessages
    ) {
      const removed=this.messages.shift();

      this.unread.delete(removed.id);
    }

    this.manager.markDirty();

    this.manager.emit('message-added',{
      message:clone(message)
    });

    return clone(message);
  }

  send(npcId,content,options={}) {
    const npc=this.manager.contacts.get(npcId);

    const body=text(
      content,
      DIALOGUE_CONFIG.maximumMessageLength
    );

    if (!npc || !body) return false;

    const topic=options.topic ||
      this.manager.responses.detectTopic(body);

    const profile=this.manager.getPlayerProfile();

    this.append({
      threadId:npcId,
      senderId:this.manager.ownerId,
      senderName:profile?.name || 'PLAYER',
      content:body,
      outgoing:true,
      type:options.type || 'message'
    });

    this.manager.relationships.interact(
      npcId,topic
    );

    this.manager.memory.remember(
      npcId,
      'conversation',
      body,
      {topic}
    );

    const response=
      this.manager.responses.generate(
        npc,body,topic
      );

    const received=this.append({
      threadId:npcId,
      senderId:npcId,
      senderName:npc.name,
      content:response.text,
      language:response.language,
      type:options.type || 'message'
    });

    this.manager.memory.remember(
      npcId,
      'response',
      response.text,
      {topic}
    );

    if (
      this.manager.activeThreadId===npcId &&
      this.manager.isOpen
    ) {
      this.markRead(npcId);
    }

    return received;
  }

  receive(npcId,content,type='notification') {
    const npc=this.manager.contacts.get(npcId);

    if (!npc) return false;

    return this.append({
      threadId:npcId,
      senderId:npcId,
      senderName:npc.name,
      content,
      type
    });
  }

  createGroup(name,members,options={}) {
    if (
      this.groups.size>=
      DIALOGUE_CONFIG.maximumGroups
    ) return false;

    const ids=[...new Set(arr(members))]
      .filter(id=>this.manager.contacts.get(id))
      .slice(0,DIALOGUE_CONFIG.maximumGroupMembers);

    if (ids.length<2) return false;

    const group={
      id:options.id || makeId('bwp-group'),
      name:text(name,80) || '가상 팀 채팅',
      members:ids,
      createdAt:Date.now(),
      fictional:true
    };

    if (this.groups.has(group.id)) {
      return false;
    }

    this.groups.set(group.id,group);

    this.manager.markDirty();

    return clone(group);
  }

  sendGroup(groupId,content) {
    const group=this.groups.get(groupId);

    const body=text(content,500);

    if (!group || !body) return false;

    this.append({
      threadId:groupId,
      senderId:this.manager.ownerId,
      senderName:
        this.manager.getPlayerProfile()?.name ||
        'PLAYER',
      content:body,
      outgoing:true,
      type:'group'
    });

    const topic=
      this.manager.responses.detectTopic(body);

    const responders=group.members.slice()
      .sort((a,b)=>
        hash(`${body}:${a}`)-hash(`${body}:${b}`)
      )
      .slice(0,2);

    for (const id of responders) {
      const npc=this.manager.contacts.get(id);

      if (!npc) continue;

      const response=
        this.manager.responses.generate(
          npc,body,topic
        );

      this.append({
        threadId:groupId,
        senderId:npc.id,
        senderName:npc.name,
        content:response.text,
        language:response.language,
        type:'group'
      });

      this.manager.relationships.interact(
        npc.id,topic
      );

      this.manager.memory.remember(
        npc.id,'group-conversation',body,{topic}
      );
    }

    if (
      this.manager.isOpen &&
      this.manager.activeThreadId===groupId
    ) {
      this.markRead(groupId);
    }

    return true;
  }

  getMessages(threadId,options={}) {
    return this.messages
      .filter(row=>
        !threadId || row.threadId===threadId
      )
      .slice(
        -clamp(
          options.limit ??
          DIALOGUE_CONFIG.conversationPageSize,
          1,300
        )
      )
      .map(clone);
  }

  search(query) {
    query=text(query,100).toLowerCase();

    return this.messages
      .filter(row=>
        `${row.senderName} ${row.content}`
          .toLowerCase().includes(query)
      )
      .slice(-200)
      .reverse()
      .map(clone);
  }

  markRead(threadId) {
    for (const message of this.messages) {
      if (message.threadId===threadId) {
        this.unread.delete(message.id);
      }
    }

    this.manager.markDirty();
  }

  getUnreadCount(threadId) {
    if (!threadId) return this.unread.size;

    return this.messages.filter(row=>
      row.threadId===threadId &&
      this.unread.has(row.id)
    ).length;
  }

  getThreads() {
    const latest=new Map();

    for (const message of this.messages) {
      latest.set(message.threadId,message);
    }

    return [...latest.values()]
      .sort((a,b)=>b.timestamp-a.timestamp)
      .map(row=>({
        id:row.threadId,
        name:
          this.groups.get(row.threadId)?.name ||
          this.manager.contacts.get(row.threadId)?.name ||
          row.senderName,
        preview:row.content,
        unread:this.getUnreadCount(row.threadId),
        timestamp:row.timestamp,
        group:this.groups.has(row.threadId)
      }));
  }

  getState() {
    return {
      messages:clone(this.messages),
      unread:[...this.unread],
      groups:clone([...this.groups.values()])
    };
  }

  restoreState(state={}) {
    this.messages=clone(
      arr(state.messages)
        .filter(row=>row?.id && row.threadId)
        .slice(-DIALOGUE_CONFIG.maximumMessages)
    );

    const messageIds=new Set(
      this.messages.map(row=>row.id)
    );

    this.unread=new Set(
      arr(state.unread).filter(id=>
        messageIds.has(id)
      )
    );

    this.groups.clear();

    for (const group of arr(state.groups)
      .slice(0,DIALOGUE_CONFIG.maximumGroups)) {

      if (!group?.id) continue;

      const members=[...new Set(arr(group.members))]
        .filter(id=>this.manager.contacts.get(id))
        .slice(0,DIALOGUE_CONFIG.maximumGroupMembers);

      if (members.length<2) continue;

      this.groups.set(group.id,{
        id:text(group.id,180),
        name:text(group.name,80),
        members,
        createdAt:number(group.createdAt,Date.now()),
        fictional:true
      });
    }
  }
}


/* =========================================================
   13. VIRTUAL PHONE CALL ENGINE
========================================================= */

export class DialogueCallEngine {

  constructor(manager) {
    this.manager=manager;
    this.activeCall=null;
    this.history=[];
    this.ringTimer=null;
  }

  start(npcId,direction='outgoing') {
    const npc=this.manager.contacts.get(npcId);

    if (
      !npc ||
      !npc.available ||
      this.activeCall ||
      this.manager.isRaceActive()
    ) return false;

    this.activeCall={
      id:makeId('bwp-call'),
      npcId,
      npcName:npc.name,
      direction,
      status:'ringing',
      createdAt:Date.now(),
      connectedAt:null,
      endedAt:null,
      duration:0,
      fictional:true
    };

    if (direction==='outgoing') {
      this.ringTimer=setTimeout(
        ()=>this.answer(),
        DIALOGUE_CONFIG.callRingDuration*1000
      );
    }

    this.manager.emit('call-started',{
      call:clone(this.activeCall)
    });

    this.manager.refresh();

    return clone(this.activeCall);
  }

  receive(npcId) {
    return this.start(npcId,'incoming');
  }

  answer() {
    if (
      !this.activeCall ||
      this.activeCall.status!=='ringing'
    ) return false;

    clearTimeout(this.ringTimer);

    if (this.manager.isRaceActive()) {
      return this.hangUp();
    }

    this.activeCall.status='connected';

    this.activeCall.connectedAt=Date.now();

    this.manager.messaging.receive(
      this.activeCall.npcId,
      '가상 통화가 연결되었습니다. 어떤 게임 이야기를 나눠볼까요?',
      'call'
    );

    this.manager.emit('call-connected',{
      call:clone(this.activeCall)
    });

    this.manager.refresh();

    return true;
  }

  speak(content) {
    if (
      !this.activeCall ||
      this.activeCall.status!=='connected'
    ) return false;

    return this.manager.messaging.send(
      this.activeCall.npcId,
      content,
      {type:'call'}
    );
  }

  hangUp() {
    clearTimeout(this.ringTimer);

    if (!this.activeCall) return false;

    const record={
      ...this.activeCall,
      status:this.activeCall.connectedAt
        ? 'completed' : 'cancelled',
      endedAt:Date.now(),
      duration:this.activeCall.connectedAt
        ? Math.floor(
            (Date.now()-
              this.activeCall.connectedAt)/1000
          )
        : 0
    };

    limitedPush(
      this.history,
      record,
      DIALOGUE_CONFIG.maximumCalls
    );

    this.activeCall=null;

    this.manager.markDirty();

    this.manager.emit('call-ended',{
      call:clone(record)
    });

    this.manager.refresh();

    return clone(record);
  }

  getHistory() {
    return clone(this.history);
  }

  reset() {
    clearTimeout(this.ringTimer);
    this.activeCall=null;
  }
}


/* =========================================================
   14. PRESS CONFERENCE ENGINE
========================================================= */

export class DialoguePressEngine {

  constructor(manager) {
    this.manager=manager;
    this.session=null;
    this.history=[];
  }

  start(type='normal') {
    if (this.manager.isRaceActive()) return false;

    const profile=this.manager.getPlayerProfile();

    this.session={
      id:makeId('bwp-press'),
      type:own(PRESS_QUESTIONS,type)
        ? type : 'normal',
      athleteId:this.manager.ownerId,
      athleteName:profile?.name || 'PLAYER',
      year:this.manager.getYear(),
      raceId:this.manager.latestRace?.id || null,
      index:0,
      answers:[],
      createdAt:Date.now(),
      fictional:true
    };

    return clone(this.session);
  }

  getQuestion() {
    if (!this.session) return null;

    return PRESS_QUESTIONS[
      this.session.type
    ][this.session.index] || null;
  }

  submit(content) {
    const question=this.getQuestion();

    const answer=text(content,500);

    if (!question || !answer) return false;

    this.session.answers.push({
      question,
      answer
    });

    this.session.index++;

    if (!this.getQuestion()) {
      return this.complete();
    }

    return clone(this.session);
  }

  complete() {
    if (!this.session) return false;

    const entry={
      ...clone(this.session),
      completedAt:Date.now()
    };

    limitedPush(
      this.history,
      entry,
      DIALOGUE_CONFIG.maximumInterviews
    );

    this.session=null;

    this.manager.markDirty();

    this.manager.emit('press-completed',{
      interview:clone(entry)
    });

    return clone(entry);
  }

  getHistory() {
    return clone(this.history);
  }
}


/* =========================================================
   15. FICTIONAL BRAND NEGOTIATION ENGINE

   This module creates negotiation drafts only.
   Career / life remains the authority for contracts.

   Optional brandAdapter:
   async proposal => ({ accepted: true, contractId })

   No real money, purchases or external contracts.
========================================================= */

export class DialogueNegotiationEngine {

  constructor(manager) {
    this.manager=manager;
    this.proposals=[];
    this.pending=false;
  }

  getOffers() {
    const source=call(
      this.manager.career,
      'getBrandTransferMarket'
    );

    return rowsOf(source)
      .filter(row=>
        DIALOGUE_BRANDS.includes(row.brand)
      )
      .slice(0,100)
      .map(row=>({
        id:text(row.id || row.offerId,160),
        brand:row.brand,
        annualSalary:Math.max(
          0,
          number(
            row.annualSalary ??
            row.annualPayment ??
            row.salary
          )
        ),
        duration:Math.round(
          clamp(row.duration ?? row.years ?? 1,1,3)
        ),
        equipmentAllowance:Math.max(
          0,number(row.equipmentAllowance)
        ),
        eligible:row.eligible!==false,
        fictional:true
      }))
      .filter(row=>row.id);
  }

  createProposal(offerId,terms={}) {
    if (
      this.pending ||
      this.manager.isRaceActive()
    ) return false;

    const offer=this.getOffers()
      .find(row=>row.id===offerId);

    if (!offer || !offer.eligible) {
      return false;
    }

    const annualSalary=Math.round(
      clamp(
        terms.annualSalary ??
        offer.annualSalary,
        0,
        offer.annualSalary*1.25
      )
    );

    const duration=Math.round(
      clamp(
        terms.duration ?? offer.duration,
        1,3
      )
    );

    const proposal={
      id:makeId('bwp-proposal'),
      offerId:offer.id,
      brand:offer.brand,
      year:this.manager.getYear(),
      annualSalary,
      duration,
      equipmentAllowance:offer.equipmentAllowance,
      note:text(terms.note,500),
      status:'draft',
      createdAt:Date.now(),
      currency:'BWP',
      fictional:true
    };

    limitedPush(
      this.proposals,
      proposal,
      DIALOGUE_CONFIG.maximumNegotiations
    );

    this.manager.markDirty();

    return clone(proposal);
  }

  async submit(id,options={}) {
    if (
      options.confirmed!==true ||
      this.pending ||
      this.manager.isRaceActive()
    ) return false;

    const proposal=this.proposals
      .find(row=>row.id===id);

    if (
      !proposal ||
      proposal.status!=='draft'
    ) return false;

    if (
      typeof this.manager.brandAdapter!=='function'
    ) {
      this.manager.notify(
        '계약 초안은 저장되었습니다. 계약 확정 엔진 연결이 필요합니다.'
      );

      return false;
    }

    this.pending=true;

    try {
      const result=await this.manager.brandAdapter(
        clone(proposal)
      );

      proposal.status=
        result?.accepted===true
          ? 'accepted'
          : 'rejected';

      proposal.contractId=
        result?.accepted===true
          ? text(result.contractId,160)
          : null;

      proposal.resolvedAt=Date.now();

      this.manager.markDirty();

      this.manager.emit('negotiation-resolved',{
        proposal:clone(proposal)
      });

      return clone(proposal);

    } catch (error) {
      this.manager.notify(
        `가상 계약 처리 실패: ${error.message || error}`
      );

      return false;

    } finally {
      this.pending=false;
    }
  }

  getHistory() {
    return clone(this.proposals);
  }
}


/* =========================================================
   16. SMARTPHONE UI DESIGN
========================================================= */

const DIALOGUE_STYLES=`
.bwp-dialogue {
  width:min(1080px,96vw);
  max-width:96vw;
  height:min(780px,92dvh);
  max-height:92dvh;
  padding:0;
  color:#eaf3fc;
  background:#0b192b;
  border:1px solid #426786;
  border-radius:18px;
  font-family:inherit;
  overflow:hidden;
}

.bwp-dialogue::backdrop {
  background:#030b16c7;
}

.bwp-dialogue * {
  box-sizing:border-box;
}

.bwp-dialogue[open] {
  display:grid;
  grid-template-rows:auto auto minmax(0,1fr);
}

.bd-header {
  background:linear-gradient(110deg,#23547e,#10263c);
  padding:17px;
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:12px;
}

.bd-header h2 {
  margin:4px 0;
  font-size:22px;
}

.bd-overline {
  color:#9fc9ef;
  font-size:10px;
  font-weight:800;
  letter-spacing:.15em;
}

.bd-muted {
  color:#9eb4ca;
  font-size:12px;
}

.bd-nav {
  display:flex;
  gap:6px;
  padding:9px;
  background:#12263c;
  overflow:auto;
}

.bd-nav button {
  flex-shrink:0;
  white-space:nowrap;
}

.bwp-dialogue button,
.bwp-dialogue select,
.bwp-dialogue input,
.bwp-dialogue textarea {
  font:inherit;
  color:#eef6ff;
  background:#18344e;
  border:1px solid #43617e;
  border-radius:8px;
  padding:10px;
  min-height:40px;
}

.bwp-dialogue button {
  cursor:pointer;
}

.bwp-dialogue button:hover,
.bd-nav button.active {
  background:#286697;
}

.bwp-dialogue button:focus-visible,
.bwp-dialogue input:focus-visible,
.bwp-dialogue textarea:focus-visible,
.bwp-dialogue select:focus-visible {
  outline:2px solid #9bd1ff;
  outline-offset:2px;
}

.bd-body {
  min-height:0;
  overflow:auto;
  padding:14px;
}

.bd-grid {
  display:grid;
  grid-template-columns:
    repeat(auto-fit,minmax(min(100%,190px),1fr));
  gap:10px;
}

.bd-card {
  background:#162b43;
  border:1px solid #2c4660;
  border-radius:11px;
  padding:14px;
  margin-bottom:9px;
}

.bd-card h3,
.bd-card h4 {
  margin:0 0 8px;
}

.bd-card p {
  line-height:1.6;
  overflow-wrap:anywhere;
}

.bd-actions {
  display:flex;
  flex-wrap:wrap;
  gap:7px;
  margin-top:10px;
}

.bd-chat {
  display:flex;
  flex-direction:column;
  min-height:100%;
  gap:10px;
}

.bd-messages {
  min-height:100px;
  flex:1;
  display:grid;
  align-content:start;
  gap:12px;
}

.bd-message {
  max-width:85%;
  justify-self:start;
}

.bd-message.outgoing {
  justify-self:end;
}

.bd-bubble {
  padding:11px 14px;
  background:#203951;
  border-radius:4px 13px 13px 13px;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  line-height:1.55;
  margin-top:4px;
}

.bd-message.outgoing .bd-bubble {
  background:#246da4;
  border-radius:13px 4px 13px 13px;
}

.bd-message.outgoing .bd-muted {
  text-align:right;
}

.bd-compose {
  position:sticky;
  bottom:-14px;
  display:flex;
  padding:10px 0;
  gap:8px;
  background:#0b192b;
}

.bd-compose input {
  flex:1;
  min-width:0;
}

.bd-field {
  display:grid;
  gap:6px;
  margin-bottom:12px;
}

.bd-field input,
.bd-field select,
.bd-field textarea {
  width:100%;
}

.bd-field textarea {
  min-height:100px;
  resize:vertical;
}

.bd-meter {
  height:7px;
  border-radius:10px;
  overflow:hidden;
  background:#29425c;
  margin:6px 0 12px;
}

.bd-meter i {
  display:block;
  height:100%;
  background:#67aee8;
}

.bd-call {
  min-height:290px;
  display:grid;
  align-content:center;
  justify-items:center;
  gap:15px;
  text-align:center;
  background:linear-gradient(150deg,#244768,#0e2036);
  border-radius:16px;
  padding:20px;
}

.bd-avatar {
  display:grid;
  place-items:center;
  width:84px;
  height:84px;
  font-size:28px;
  font-weight:800;
  border-radius:50%;
  background:#345b7d;
  color:#e4f4ff;
}

@media(max-width:650px) {
  .bwp-dialogue {
    width:100vw;
    max-width:100vw;
    height:100dvh;
    max-height:100dvh;
    margin:0;
    border-radius:0;
  }

  .bd-header {
    padding:12px;
  }

  .bd-header h2 {
    font-size:18px;
  }

  .bd-body {
    padding:10px;
    padding-bottom:max(10px,env(safe-area-inset-bottom));
  }

  .bd-compose {
    bottom:0;
  }

  .bwp-dialogue button {
    min-height:44px;
    font-size:13px;
  }

  .bwp-dialogue input,
  .bwp-dialogue textarea,
  .bwp-dialogue select {
    font-size:16px;
  }
}
`;


/* =========================================================
   17. MAIN DIALOGUE MANAGER
========================================================= */

export class BWPDialogue {

  constructor(options={}) {
    this.api=options.api || null;
    this.npcManager=options.npcManager || null;
    this.career=options.career || null;
    this.season=options.season || null;
    this.roster=options.roster || null;
    this.race=options.race || null;
    this.raceAI=options.raceAI || null;
    this.life=options.life || null;
    this.professions=options.professions || null;
    this.broadcast=options.broadcast || null;
    this.ceremony=options.ceremony || null;

    this.saveManager=options.saveManager || null;
    this.saveAdapter=options.saveAdapter || null;
    this.brandAdapter=options.brandAdapter || null;
    this.slotId=options.slotId || null;

    this.ownerId=
      this.career?.profile?.id ||
      options.ownerId ||
      'standalone';

    this.autoSave=options.autoSave!==false;

    this.languageMode=options.languageMode || 'ko';

    if (
      this.languageMode!=='native' &&
      !own(DIALOGUE_LANGUAGES,this.languageMode)
    ) {
      this.languageMode='ko';
    }

    this.contacts=new DialogueContactDatabase(this);

    this.relationships=
      new DialogueRelationshipEngine(this);

    this.memory=new DialogueMemoryEngine(this);

    this.responses=new DialogueResponseEngine(this);

    this.messaging=new DialogueMessagingEngine(this);

    this.calls=new DialogueCallEngine(this);

    this.press=new DialoguePressEngine(this);

    this.negotiations=
      new DialogueNegotiationEngine(this);

    this.latestRace=null;

    this.processedEvents=new Set();

    this.activeThreadId=null;
    this.page='contacts';
    this.contactQuery='';
    this.historyQuery='';
    this.isOpen=false;

    this.root=null;
    this.style=null;
    this.body=null;

    this.revision=0;
    this.savedRevision=0;
    this.saveTimer=null;
    this.savePromise=null;

    this.initialized=false;
    this.disposed=false;

    this.abortController=new AbortController();
  }

  initialize() {
    if (this.initialized || this.disposed) {
      return this;
    }

    this.contacts.synchronize();
    this.contacts.createFallbackContacts();

    if (typeof document!=='undefined') {
      this.createUI();
      this.bindEvents();
    }

    this.initialized=true;

    return this;
  }

  getPlayerProfile() {
    return call(this.career,'getProfile') ||
      this.career?.profile ||
      null;
  }

  getCountry() {
    return this.getPlayerProfile()?.country || 'KOR';
  }

  getYear() {
    return number(
      this.getPlayerProfile()?.currentYear ??
      this.season?.dateEngine?.year,
      2027
    );
  }

  isRaceActive() {
    return Boolean(
      call(
        this.race || this.career?.race,
        'isActive'
      )
    );
  }

  ensureOwner() {
    const id=this.getPlayerProfile()?.id;

    if (!id || id===this.ownerId) return true;

    if (
      this.savePromise ||
      this.negotiations.pending
    ) return false;

    this.close();

    clearTimeout(this.saveTimer);

    this.ownerId=id;

    this.slotId=null;
    this.saveAdapter=null;

    this.contacts.contacts.clear();
    this.relationships.relationships.clear();
    this.memory.memories.clear();

    this.messaging=new DialogueMessagingEngine(this);

    this.calls.reset();
    this.calls.history=[];

    this.press.session=null;
    this.press.history=[];

    this.negotiations.proposals=[];

    this.latestRace=null;

    this.processedEvents.clear();

    this.activeThreadId=null;

    this.contacts.synchronize();
    this.contacts.createFallbackContacts();

    this.revision=0;
    this.savedRevision=0;

    return true;
  }

  setModules(options={}) {
    if (
      this.savePromise ||
      this.negotiations.pending
    ) return false;

    for (const key of [
      'api','npcManager','career','season','roster',
      'race','raceAI','life','professions',
      'broadcast','ceremony','brandAdapter'
    ]) {
      if (own(options,key)) {
        this[key]=options[key];
      }
    }

    if (!this.ensureOwner()) return false;

    this.contacts.synchronize();
    this.contacts.createFallbackContacts();

    return true;
  }


  /* =======================================================
     18. EXISTING GAME EVENT CONNECTIONS
  ======================================================= */

  bindEvents() {
    const signal=this.abortController.signal;

    document.addEventListener(
      'bwp:race:race-finished',
      event=>{
        const result=
          event.detail?.result ||
          call(
            this.race || this.career?.race,
            'getResults'
          );

        if (result) {
          this.recordRaceResult(result);
        }
      },
      {signal}
    );

    document.addEventListener(
      'bwp:season:season-started',
      event=>{
        const year=event.detail?.year ||
          this.getYear();

        this.notifyCareerEvent(
          'season-start',
          {year}
        );
      },
      {signal}
    );

    document.addEventListener(
      'bwp:race:race-start',
      ()=>this.close(),
      {signal}
    );

    for (const event of [
      'bwp:career:career-created',
      'bwp:career:career-restored'
    ]) {
      document.addEventListener(
        event,
        ()=>this.ensureOwner(),
        {signal}
      );
    }

    this.root.addEventListener(
      'click',
      event=>{
        const target=event.target.closest(
          '[data-dialogue-action]'
        );

        if (!target) return;

        event.preventDefault();

        this.handleAction(
          target.dataset.dialogueAction,
          target.dataset
        );
      },
      {signal}
    );

    this.root.addEventListener(
      'submit',
      event=>{
        const form=event.target.closest(
          '[data-dialogue-form]'
        );

        if (!form) return;

        event.preventDefault();

        const data=Object.fromEntries(
          new FormData(form).entries()
        );

        this.handleForm(
          form.dataset.dialogueForm,data
        );
      },
      {signal}
    );

    this.root.addEventListener(
      'change',
      event=>{
        if (
          event.target.dataset.dialogueSetting===
          'language'
        ) {
          this.setLanguage(event.target.value);
        }
      },
      {signal}
    );

    this.root.addEventListener(
      'cancel',
      event=>{
        event.preventDefault();
        this.close();
      },
      {signal}
    );
  }

  rememberEvent(key) {
    if (this.processedEvents.has(key)) {
      return false;
    }

    this.processedEvents.add(key);

    while (
      this.processedEvents.size>
      DIALOGUE_CONFIG.maximumProcessedEvents
    ) {
      this.processedEvents.delete(
        this.processedEvents.values().next().value
      );
    }

    return true;
  }

  recordRaceResult(result={}) {
    if (!this.ensureOwner()) return false;

    const id=text(result.raceId || result.id,180);

    if (!id) return false;

    const player=arr(result.rows)
      .find(row=>row.player) ||
      (
        typeof result.player==='object'
          ? result.player : null
      );

    if (!player) return false;

    if (
      this.career?.profile?.id &&
      player.id &&
      player.id!==this.ownerId
    ) return false;

    const rank=number(
      player.rank ?? result.rank,
      0
    );

    if (
      rank<1 ||
      (player.status && player.status!=='finished')
    ) return false;

    if (!this.rememberEvent(`race:${id}`)) {
      return false;
    }

    this.latestRace={
      id,
      eventName:text(result.eventName || '게임 경기',100),
      playerRank:rank,
      year:this.getYear()
    };

    const recipients=this.contacts.search()
      .filter(npc=>
        ['headCoach','coach','athlete','reporter','fan']
          .includes(npc.role)
      );

    const selected=new Map();

    for (const npc of recipients) {
      if (
        npc.country===this.getCountry() &&
        !selected.has(npc.role)
      ) {
        selected.set(npc.role,npc);
      }
    }

    for (const npc of selected.values()) {
      const message=rank===1
        ? '이번 게임 경기 우승을 축하합니다!'
        : rank<=3
          ? '시상대에 오른 것을 축하합니다.'
          : '경기를 마쳤군요. 다음 시즌도 기대하겠습니다.';

      this.messaging.receive(
        npc.id,
        message,
        'race-notification'
      );

      this.memory.remember(
        npc.id,
        'race-result',
        `${this.latestRace.eventName}: ${rank}위`,
        {raceId:id}
      );
    }

    this.markDirty();

    return true;
  }

  notifyCareerEvent(type,detail={}) {
    const key=`${type}:${detail.year || this.getYear()}:${detail.id || ''}`;

    if (!this.rememberEvent(key)) return false;

    const npc=this.contacts.search({
      role:'coach',
      country:this.getCountry()
    })[0];

    if (!npc) return false;

    const message=type==='season-start'
      ? `${detail.year || this.getYear()}시즌이 시작되었습니다. 새로운 대회 일정을 확인해보세요.`
      : '새로운 가상 커리어 소식이 등록되었습니다.';

    this.messaging.receive(
      npc.id,message,'career-notification'
    );

    return true;
  }


  /* =======================================================
     19. UI CREATION
  ======================================================= */

  createUI() {
    if (!document.getElementById('bwp-dialogue-style')) {
      this.style=document.createElement('style');

      this.style.id='bwp-dialogue-style';

      this.style.textContent=DIALOGUE_STYLES;

      document.head.append(this.style);
    }

    this.root=document.createElement('dialog');

    this.root.className='bwp-dialogue';

    this.root.setAttribute(
      'aria-label',
      'BWP 가상 스마트폰'
    );

    this.root.innerHTML=`
      <header class="bd-header">
        <div>
          <span class="bd-overline">
            BWP CONNECT
          </span>
          <h2>선수 스마트폰</h2>
          <span class="bd-muted" data-bd-status>
            가상 게임 통신 시스템
          </span>
        </div>
        ${button('닫기','close')}
      </header>

      <nav class="bd-nav"
        data-bd-navigation
        aria-label="스마트폰 메뉴">
      </nav>

      <main class="bd-body" data-bd-body></main>
    `;

    document.body.append(this.root);

    this.body=this.root.querySelector(
      '[data-bd-body]'
    );
  }

  open(page='contacts') {
    if (
      this.disposed ||
      !this.ensureOwner() ||
      this.isRaceActive()
    ) return false;

    this.contacts.synchronize();

    this.page=page;

    this.isOpen=true;

    if (this.root && !this.root.open) {
      this.root.showModal();
    }

    this.refresh();

    return true;
  }

  openPhone() {
    return this.open('contacts');
  }

  close() {
    this.isOpen=false;

    if (this.calls.activeCall) {
      this.calls.hangUp();
    }

    if (this.root?.open) {
      this.root.close();
    }

    return true;
  }

  openDialogue(npcId) {
    if (!this.ensureOwner()) return false;

    if (!this.contacts.get(npcId)) {
      const npc=call(
        this.npcManager,
        'getNPC',
        npcId
      );

      if (!npc) return false;

      this.contacts.add({
        ...(npc.profile || {}),
        id:npc.id || npcId,
        name:npc.name || npc.profile?.name,
        role:npc.role,
        country:npc.country,
        personality:npc.personality
      });
    }

    if (!this.open('chat')) return false;

    this.activeThreadId=npcId;

    this.messaging.markRead(npcId);

    this.refresh();

    return true;
  }

  startConversation(npcId) {
    return this.openDialogue(npcId);
  }

  openGroup(groupId) {
    if (!this.messaging.groups.has(groupId)) {
      return false;
    }

    if (!this.open('chat')) return false;

    this.activeThreadId=groupId;

    this.messaging.markRead(groupId);

    this.refresh();

    return true;
  }

  refresh() {
    if (!this.isOpen || !this.root) return;

    const pages={
      contacts:'연락처',
      inbox:`메시지 (${this.getUnreadMessageCount()})`,
      groups:'단체 채팅',
      calls:'전화',
      relationships:'관계도',
      press:'기자회견',
      contracts:'가상 계약',
      history:'기록',
      settings:'설정'
    };

    this.root.querySelector(
      '[data-bd-navigation]'
    ).innerHTML=Object.entries(pages)
      .map(([id,label])=>`
        <button type="button"
          class="${this.page===id?'active':''}"
          data-dialogue-action="page"
          data-page="${id}"
        >${esc(label)}</button>
      `).join('');

    this.root.querySelector(
      '[data-bd-status]'
    ).textContent=
      `${this.getYear()} 시즌 · 게임 내 가상 통신`;

    switch (this.page) {
      case 'contacts':
        this.body.innerHTML=this.renderContacts();
        break;
      case 'inbox':
        this.body.innerHTML=this.renderInbox();
        break;
      case 'chat':
        this.body.innerHTML=this.renderChat();
        break;
      case 'groups':
        this.body.innerHTML=this.renderGroups();
        break;
      case 'calls':
        this.body.innerHTML=this.renderCalls();
        break;
      case 'relationships':
        this.body.innerHTML=this.renderRelationships();
        break;
      case 'press':
        this.body.innerHTML=this.renderPress();
        break;
      case 'contracts':
        this.body.innerHTML=this.renderContracts();
        break;
      case 'history':
        this.body.innerHTML=this.renderHistory();
        break;
      case 'settings':
        this.body.innerHTML=this.renderSettings();
        break;
      default:
        this.body.innerHTML=this.renderContacts();
    }
  }


  /* =======================================================
     20. CONTACT SCREEN
  ======================================================= */

  renderContacts() {
    const contacts=this.contacts.search({
      query:this.contactQuery
    });

    return `
      <form data-dialogue-form="contact-search"
        class="bd-actions">

        <input name="query"
          placeholder="NPC 이름, 국가, 직업 검색"
          value="${esc(this.contactQuery)}"
          maxlength="80"
        />

        <button type="submit">검색</button>
      </form>

      <p class="bd-muted">
        가상 연락처 ${contacts.length}명 ·
        최대 100명 표시
      </p>

      <div class="bd-grid">
        ${contacts.slice(0,100).map(npc=>`
          <div class="bd-card">
            <h3>${esc(npc.name)}</h3>

            <p class="bd-muted">
              ${esc(npc.country)} ·
              ${esc(DIALOGUE_ROLES[npc.role])}
            </p>

            <p>
              ${esc(
                DIALOGUE_PERSONALITIES[
                  npc.personality
                ]?.name
              )}
            </p>

            <p class="bd-muted">
              사용 언어:
              ${esc(DIALOGUE_LANGUAGES[npc.language])}
            </p>

            <div class="bd-actions">
              ${button('대화','chat',{'npc-id':npc.id})}
              ${button('전화','call',{'npc-id':npc.id})}
              ${button('기억','memory',{'npc-id':npc.id})}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderInbox() {
    const threads=this.messaging.getThreads();

    return threads.map(thread=>`
      <div class="bd-card">
        <h3>${esc(thread.name)}</h3>
        <p>${esc(thread.preview)}</p>
        <span class="bd-muted">
          ${esc(formatClock(thread.timestamp))}
          · 읽지 않음 ${thread.unread}
        </span>

        <div class="bd-actions">
          ${button(
            '대화 열기',
            thread.group?'group-chat':'chat',
            thread.group
              ? {'group-id':thread.id}
              : {'npc-id':thread.id}
          )}
        </div>
      </div>
    `).join('') ||
      '<p class="bd-muted">아직 메시지가 없습니다.</p>';
  }


  /* =======================================================
     21. CHAT SCREEN
  ======================================================= */

  renderChat() {
    const id=this.activeThreadId;

    const group=this.messaging.groups.get(id);

    const npc=this.contacts.get(id);

    if (!group && !npc) {
      return '<p>대화 대상을 선택해주세요.</p>';
    }

    const messages=this.messaging.getMessages(id);

    const choices=group
      ? DIALOGUE_CHOICES.filter(row=>
          ['greeting','team','season','thanks']
            .includes(row.topic)
        )
      : this.getDialogueChoices(npc.id);

    return `
      <section class="bd-chat">

        <div class="bd-card">
          <h3>${esc(group?.name || npc?.name)}</h3>

          <span class="bd-muted">
            ${group
              ? `가상 그룹 ${group.members.length}명`
              : esc(DIALOGUE_ROLES[npc.role])}
          </span>

          ${npc
            ? button('전화','call',{'npc-id':npc.id})
            : ''}
        </div>

        <div class="bd-messages">
          ${messages.map(row=>`
            <div class="bd-message
              ${row.outgoing?'outgoing':''}">

              <div class="bd-muted">
                ${esc(row.senderName)}
                · ${esc(formatClock(row.timestamp))}
              </div>

              <div class="bd-bubble">
                ${esc(row.content)}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="bd-actions">
          ${choices.map(choice=>
            button(choice.label,'choice',{
              'choice-id':choice.id
            })
          ).join('')}
        </div>

        <form data-dialogue-form="message"
          class="bd-compose">

          <input name="content"
            placeholder="게임 NPC에게 메시지 보내기"
            maxlength="500"
            autocomplete="off"
            required
          />

          <button type="submit">전송</button>

        </form>
      </section>
    `;
  }

  getDialogueChoices(npcId) {
    const npc=this.contacts.get(npcId);

    if (!npc) return [];

    const topics=ROLE_TOPICS[npc.role] || [];

    return DIALOGUE_CHOICES.filter(choice=>
      ['greeting','thanks','goodbye']
        .includes(choice.topic) ||
      topics.includes(choice.topic)
    ).map(clone);
  }

  sendChoice(choiceId) {
    const choice=DIALOGUE_CHOICES.find(
      row=>row.id===choiceId
    );

    if (!choice || !this.activeThreadId) {
      return false;
    }

    if (
      this.messaging.groups.has(this.activeThreadId)
    ) {
      return this.sendGroupMessage(
        this.activeThreadId,
        choice.label
      );
    }

    return this.sendMessage(
      this.activeThreadId,
      choice.label,
      {topic:choice.topic}
    );
  }


  /* =======================================================
     22. GROUP CHAT SCREEN
  ======================================================= */

  createDefaultGroup(type) {
    const roles=type==='national'
      ? ['headCoach','coach','athlete','analyst','service']
      : ['athlete','coach','manager'];

    const members=this.contacts.search({
      country:this.getCountry()
    })
      .filter(npc=>roles.includes(npc.role))
      .slice(0,DIALOGUE_CONFIG.maximumGroupMembers)
      .map(npc=>npc.id);

    const id=`bwp-group:${this.ownerId}:${type}`;

    if (this.messaging.groups.has(id)) {
      return this.openGroup(id);
    }

    const group=this.messaging.createGroup(
      type==='national'
        ? '가상 국가대표팀'
        : '가상 소속팀',
      members,
      {id}
    );

    return group ? this.openGroup(group.id) : false;
  }

  renderGroups() {
    return `
      <div class="bd-actions">
        ${button(
          '대표팀 그룹',
          'create-default-group',
          {type:'national'}
        )}

        ${button(
          '소속팀 그룹',
          'create-default-group',
          {type:'club'}
        )}
      </div>

      <h3>나의 단체 채팅</h3>

      ${[...this.messaging.groups.values()]
        .map(group=>`
          <div class="bd-card">
            <h3>${esc(group.name)}</h3>

            <p class="bd-muted">
              NPC ${group.members.length}명
            </p>

            ${button(
              '채팅 입장',
              'group-chat',
              {'group-id':group.id}
            )}
          </div>
        `).join('')}

      <div class="bd-card">
        <h3>새로운 단체 채팅 만들기</h3>

        <form data-dialogue-form="create-group">

          <label class="bd-field">
            그룹 이름
            <input name="name"
              maxlength="80" required
            />
          </label>

          <label class="bd-field">
            첫 번째 NPC

            <select name="firstId" required>
              ${this.contactOptions()}
            </select>
          </label>

          <label class="bd-field">
            두 번째 NPC

            <select name="secondId" required>
              ${this.contactOptions()}
            </select>
          </label>

          <button type="submit">그룹 생성</button>
        </form>
      </div>
    `;
  }

  contactOptions() {
    return this.contacts.search()
      .slice(0,200)
      .map(npc=>`
        <option value="${esc(npc.id)}">
          ${esc(npc.name)}
        </option>
      `).join('');
  }


  /* =======================================================
     23. VIRTUAL PHONE SCREEN
  ======================================================= */

  renderCalls() {
    const active=this.calls.activeCall;

    if (active) {
      return `
        <div class="bd-call">
          <div class="bd-avatar">
            ${esc(active.npcName.slice(0,2))}
          </div>

          <h2>${esc(active.npcName)}</h2>

          <span class="bd-muted">
            ${active.status==='ringing'
              ? '가상 연결 중…'
              : '가상 통화 연결됨'}
          </span>

          ${active.status==='ringing' &&
            active.direction==='incoming'
              ? button('통화 받기','answer-call')
              : ''}

          ${button('통화 종료','hangup')}

          <p class="bd-muted">
            실제 전화나 마이크를 사용하지 않는
            게임 통화 연출입니다.
          </p>
        </div>

        ${active.status==='connected'?`
          <div class="bd-card">
            ${this.messaging.getMessages(
              active.npcId,{limit:6}
            ).map(row=>`
              <p>
                <strong>${esc(row.senderName)}</strong>
                : ${esc(row.content)}
              </p>
            `).join('')}
          </div>

          <form class="bd-compose"
            data-dialogue-form="call-message">

            <input name="content"
              maxlength="500"
              placeholder="가상 통화 내용 입력"
              required
            />

            <button type="submit">말하기</button>
          </form>
        `:''}
      `;
    }

    return `
      <div class="bd-card">
        <h3>NPC에게 전화하기</h3>

        <form data-dialogue-form="call">
          <label class="bd-field">
            연락처 선택

            <select name="npcId">
              ${this.contactOptions()}
            </select>
          </label>

          <button type="submit">가상 전화 걸기</button>
        </form>
      </div>

      <h3>최근 통화 기록</h3>

      ${this.calls.getHistory()
        .slice(-30).reverse()
        .map(row=>`
          <div class="bd-card">
            <strong>${esc(row.npcName)}</strong>
            <p class="bd-muted">
              ${row.direction==='incoming'?'수신':'발신'}
              · ${row.status==='completed'?'완료':'취소'}
              · ${number(row.duration)}초
            </p>

            ${button(
              '다시 통화',
              'call',
              {'npc-id':row.npcId}
            )}
          </div>
        `).join('')}
    `;
  }


  /* =======================================================
     24. RELATIONSHIP AND MEMORY SCREEN
  ======================================================= */

  renderRelationships() {
    const rows=this.relationships.getAll();

    const labels={
      affinity:'친밀도',
      trust:'신뢰도',
      respect:'존중도',
      rivalry:'경쟁심'
    };

    return `
      <p class="bd-muted">
        관계 수치는 실제 심리 평가가 아닌
        가상의 게임 진행 수치입니다.
      </p>

      <div class="bd-grid">
        ${rows.slice(0,100).map(row=>`
          <div class="bd-card">
            <h3>${esc(row.npc.name)}</h3>
            <p>${esc(row.label)}</p>

            ${Object.entries(labels)
              .map(([key,label])=>`
                <span class="bd-muted">
                  ${label} ${Math.round(row[key])}
                </span>

                <div class="bd-meter">
                  <i style="width:${clamp(row[key],0,100)}%"></i>
                </div>
              `).join('')}

            <span class="bd-muted">
              대화 ${row.conversations}회
            </span>

            <div class="bd-actions">
              ${button(
                '대화',
                'chat',
                {'npc-id':row.npcId}
              )}

              ${button(
                'NPC 기억',
                'memory',
                {'npc-id':row.npcId}
              )}
            </div>
          </div>
        `).join('') || '<p>아직 대화 기록이 없습니다.</p>'}
      </div>
    `;
  }

  renderMemory(npcId) {
    const npc=this.contacts.get(npcId);

    if (!npc || !this.body) return false;

    const memories=this.memory.getMemories(npcId);

    this.body.innerHTML=`
      <h3>${esc(npc.name)}의 게임 기억</h3>

      <p class="bd-muted">
        게임 내 대화와 커리어 사건만 표시합니다.
      </p>

      ${memories.slice().reverse().map(row=>`
        <div class="bd-card">
          <span class="bd-muted">
            ${esc(row.year)} 시즌
            · ${esc(row.type)}
          </span>

          <p>${esc(row.content)}</p>
        </div>
      `).join('') || '<p>저장된 기억이 없습니다.</p>'}

      <div class="bd-actions">
        ${button(
          '기억 초기화',
          'clear-memory',
          {'npc-id':npcId}
        )}

        ${button('연락처','page',{page:'contacts'})}
      </div>
    `;

    return true;
  }


  /* =======================================================
     25. PRESS CONFERENCE SCREEN
  ======================================================= */

  renderPress() {
    const session=this.press.session;

    if (!session) {
      return `
        <div class="bd-card">
          <h3>BWP SPORTS 기자회견</h3>

          <p>가상의 경기 소감과 시즌 이야기를 기록합니다.</p>

          ${button('경기 인터뷰','start-press',{
            type:this.latestRace?.playerRank===1
              ? 'victory'
              : this.latestRace?.playerRank<=3 &&
                this.latestRace?.playerRank>0
                ? 'podium' : 'normal'
          })}

          ${button('시즌 기자회견','start-press',{
            type:'season'
          })}
        </div>

        ${this.press.history
          .slice(-10).reverse()
          .map(row=>`
            <div class="bd-card">
              <h3>${esc(row.athleteName)} 인터뷰</h3>

              ${row.answers.map(answer=>`
                <p><strong>Q. ${esc(answer.question)}</strong></p>
                <p>A. ${esc(answer.answer)}</p>
              `).join('')}
            </div>
          `).join('')}
      `;
    }

    return `
      <div class="bd-card">
        <span class="bd-overline">
          BWP SPORTS PRESS CONFERENCE
        </span>

        <h3>질문 ${session.index+1}</h3>

        <p>${esc(this.press.getQuestion())}</p>

        <div class="bd-actions">
          ${PRESS_ANSWERS.map((answer,index)=>
            button(
              answer,
              'press-answer',
              {index}
            )
          ).join('')}
        </div>
      </div>

      <form data-dialogue-form="press">
        <label class="bd-field">
          직접 답변

          <textarea name="answer"
            maxlength="500"
            required
          ></textarea>
        </label>

        <button type="submit">답변 제출</button>
        ${button('기자회견 종료','press-complete')}
      </form>
    `;
  }


  /* =======================================================
     26. BRAND CONTRACT SCREEN
  ======================================================= */

  renderContracts() {
    const offers=this.negotiations.getOffers();

    return `
      <div class="bd-card">
        <h3>창작 브랜드 계약 센터</h3>

        <p class="bd-muted">
          모든 금액은 게임 전용 BWP입니다.
          실제 금전 거래나 계약이 아닙니다.
        </p>
      </div>

      <div class="bd-grid">
        ${offers.map(offer=>`
          <div class="bd-card">
            <h3>${esc(offer.brand)}</h3>

            <p>
              가상 연봉
              ${offer.annualSalary.toLocaleString()} BWP
            </p>

            <p class="bd-muted">
              계약 기간 ${offer.duration}시즌
            </p>

            ${offer.eligible
              ? button(
                  '조건 협상',
                  'negotiate',
                  {'offer-id':offer.id}
                )
              : '<p>계약 조건 미충족</p>'}
          </div>
        `).join('') || '<p>현재 연결된 계약 제안이 없습니다.</p>'}
      </div>

      <h3>나의 가상 협상 기록</h3>

      ${this.negotiations.getHistory()
        .slice(-20).reverse()
        .map(row=>`
          <div class="bd-card">
            <strong>${esc(row.brand)}</strong>

            <p>
              ${number(row.annualSalary).toLocaleString()} BWP
              · ${esc(row.duration)}시즌
            </p>

            <p class="bd-muted">
              상태: ${esc(({
                draft:'협상 초안',
                accepted:'승인',
                rejected:'거절'
              })[row.status] || row.status)}
            </p>

            ${row.status==='draft'
              ? button(
                  '가상 제안 제출',
                  'submit-proposal',
                  {'proposal-id':row.id}
                )
              : ''}
          </div>
        `).join('')}
    `;
  }

  renderNegotiation(offerId) {
    const offer=this.negotiations.getOffers()
      .find(row=>row.id===offerId);

    if (!offer) return false;

    this.body.innerHTML=`
      <div class="bd-card">
        <h3>${esc(offer.brand)} 계약 조건 검토</h3>

        <form data-dialogue-form="negotiation">

          <input type="hidden"
            name="offerId"
            value="${esc(offer.id)}"
          />

          <label class="bd-field">
            희망 가상 연봉 (BWP)

            <input type="number"
              name="annualSalary"
              min="0"
              max="${Math.floor(offer.annualSalary*1.25)}"
              value="${offer.annualSalary}"
              required
            />
          </label>

          <label class="bd-field">
            계약 기간

            <select name="duration">
              ${[1,2,3].map(year=>`
                <option value="${year}"
                  ${year===offer.duration?'selected':''}>
                  ${year}시즌
                </option>
              `).join('')}
            </select>
          </label>

          <label class="bd-field">
            협상 메모

            <textarea name="note"
              maxlength="500"
            ></textarea>
          </label>

          <button type="submit">
            가상 제안 초안 저장
          </button>
        </form>
      </div>

      ${button('뒤로','page',{page:'contracts'})}
    `;

    return true;
  }


  /* =======================================================
     27. HISTORY AND LANGUAGE SETTINGS
  ======================================================= */

  renderHistory() {
    const records=this.messaging.search(
      this.historyQuery
    );

    return `
      <form data-dialogue-form="history-search"
        class="bd-actions">

        <input name="query"
          value="${esc(this.historyQuery)}"
          placeholder="대화 내용 검색"
          maxlength="100"
        />

        <button type="submit">검색</button>
      </form>

      <p class="bd-muted">
        최근 검색 결과 ${records.length}개
      </p>

      ${records.map(row=>`
        <div class="bd-card">
          <strong>${esc(row.senderName)}</strong>
          <p>${esc(row.content)}</p>
          <span class="bd-muted">
            ${esc(new Date(row.timestamp)
              .toLocaleString('ko-KR'))}
          </span>
        </div>
      `).join('')}

      ${button('JSON 백업','export')}
    `;
  }

  renderSettings() {
    return `
      <div class="bd-card">
        <h3>대화 언어 설정</h3>

        <label class="bd-field">
          언어 선택

          <select data-dialogue-setting="language">
            <option value="native"
              ${this.languageMode==='native'?'selected':''}>
              NPC 국가별 언어
            </option>

            ${Object.entries(DIALOGUE_LANGUAGES)
              .map(([id,label])=>`
                <option value="${id}"
                  ${this.languageMode===id?'selected':''}>
                  ${esc(label)}
                </option>
              `).join('')}
          </select>
        </label>

        <p class="bd-muted">
          국가별 인사말과 지원 언어의 짧은 표현을
          제공하며, 상세 상황별 대화는 한국어로 표시됩니다.
        </p>
      </div>

      <div class="bd-card">
        <h3>게임 대화 데이터</h3>

        <p>
          저장 메시지 ${this.messaging.messages.length}개
        </p>

        <p>
          NPC 관계 기록
          ${this.relationships.relationships.size}개
        </p>

        ${button('저장','save')}
        ${button('백업','export')}
      </div>
    `;
  }

  setLanguage(language) {
    if (
      language!=='native' &&
      !own(DIALOGUE_LANGUAGES,language)
    ) return false;

    this.languageMode=language;

    this.markDirty();

    return true;
  }


  /* =======================================================
     28. PUBLIC COMMUNICATION API
  ======================================================= */

  getContacts(filters={}) {
    return this.contacts.search(filters);
  }

  getRelationships() {
    return this.relationships.getAll();
  }

  getDialogueHistory(npcId,options={}) {
    return this.messaging.getMessages(
      npcId,options
    );
  }

  getMessages(npcId,options={}) {
    return this.messaging.getMessages(
      npcId,options
    );
  }

  getUnreadMessageCount(threadId) {
    return this.messaging.getUnreadCount(threadId);
  }

  sendMessage(npcId,content,options={}) {
    if (
      !this.ensureOwner() ||
      this.isRaceActive()
    ) return false;

    const result=this.messaging.send(
      npcId,content,options
    );

    this.refresh();

    if (this.body) {
      this.body.scrollTop=this.body.scrollHeight;
    }

    return result;
  }

  sendGroupMessage(groupId,content) {
    if (
      !this.ensureOwner() ||
      this.isRaceActive()
    ) return false;

    const result=this.messaging.sendGroup(
      groupId,content
    );

    this.refresh();

    return result;
  }

  startGroupConversation(name,members) {
    if (
      !this.ensureOwner() ||
      this.isRaceActive()
    ) return false;

    const group=this.messaging.createGroup(
      name,members
    );

    return group ? this.openGroup(group.id) : false;
  }

  callNPC(npcId) {
    if (!this.open('calls')) return false;

    return this.calls.start(npcId);
  }

  receiveCall(npcId) {
    if (!this.open('calls')) return false;

    return this.calls.receive(npcId);
  }

  hangUp() {
    return this.calls.hangUp();
  }

  startPressConference(type) {
    if (!this.open('press')) return false;

    const result=this.press.start(type);

    this.refresh();

    return result;
  }

  endConversation() {
    return this.close();
  }


  /* =======================================================
     29. FORM ACTION ROUTER
  ======================================================= */

  handleForm(type,data={}) {
    if (
      !this.ensureOwner() ||
      this.isRaceActive()
    ) return false;

    switch (type) {

      case 'contact-search':
        this.contactQuery=text(data.query,80);
        this.refresh();
        return true;

      case 'history-search':
        this.historyQuery=text(data.query,100);
        this.refresh();
        return true;

      case 'message':
        return this.messaging.groups.has(
          this.activeThreadId
        )
          ? this.sendGroupMessage(
              this.activeThreadId,data.content
            )
          : this.sendMessage(
              this.activeThreadId,data.content
            );

      case 'create-group': {
        const group=this.messaging.createGroup(
          data.name,
          [data.firstId,data.secondId]
        );

        if (!group) {
          this.notify(
            '서로 다른 NPC 두 명을 선택해주세요.'
          );

          return false;
        }

        return this.openGroup(group.id);
      }

      case 'call':
        return this.callNPC(data.npcId);

      case 'call-message': {
        const result=this.calls.speak(data.content);
        this.refresh();
        return result;
      }

      case 'press': {
        const result=this.press.submit(data.answer);
        this.refresh();
        return result;
      }

      case 'negotiation': {
        const result=
          this.negotiations.createProposal(
            data.offerId,data
          );

        this.refresh();

        if (result) {
          this.notify('가상 계약 초안을 저장했습니다.');
        }

        return result;
      }

      default:
        return false;
    }
  }


  /* =======================================================
     30. PUBLIC ACTION ROUTER
  ======================================================= */

  async handleAction(action,context={}) {
    const data=context.dataset ||
      context.data ||
      context;

    action=String(action)
      .replace(/^dialogue-/,'');

    switch (action) {

      case 'phone':
      case 'open':
        return this.openPhone();

      case 'close':
        return this.close();

      case 'page':
        this.page=data.page;
        this.refresh();
        return true;

      case 'chat':
        return this.openDialogue(data.npcId);

      case 'choice':
        return this.sendChoice(data.choiceId);

      case 'group-chat':
        return this.openGroup(data.groupId);

      case 'create-default-group':
        return this.createDefaultGroup(data.type);

      case 'call':
        return this.callNPC(data.npcId);

      case 'answer-call':
        return this.calls.answer();

      case 'hangup':
        return this.hangUp();

      case 'memory':
        return this.renderMemory(data.npcId);

      case 'clear-memory':
        if (
          typeof window!=='undefined' &&
          !window.confirm('이 NPC의 저장된 게임 기억을 초기화할까요?')
        ) return false;

        this.memory.clear(data.npcId);

        return this.renderMemory(data.npcId);

      case 'start-press':
        return this.startPressConference(data.type);

      case 'press-answer': {
        const result=this.press.submit(
          PRESS_ANSWERS[number(data.index,-1)]
        );

        this.refresh();

        return result;
      }

      case 'press-complete': {
        const result=this.press.complete();
        this.refresh();
        return result;
      }

      case 'negotiate':
        return this.renderNegotiation(data.offerId);

      case 'submit-proposal': {
        if (
          typeof window==='undefined' ||
          !window.confirm('가상 게임 계약 제안을 제출할까요?')
        ) return false;

        const result=await this.negotiations.submit(
          data.proposalId,
          {confirmed:true}
        );

        this.refresh();

        if (result) {
          this.notify(
            result.status==='accepted'
              ? '가상 계약 제안이 승인되었습니다.'
              : '가상 계약 제안이 거절되었습니다.'
          );
        }

        return result;
      }

      case 'save': {
        const saved=await this.flushSave();

        this.notify(
          saved?'대화 기록 저장 완료':'저장 실패 또는 저장 슬롯 미연결'
        );

        return saved;
      }

      case 'export':
        return this.downloadBackup();

      default:
        return false;
    }
  }


  /* =======================================================
     31. SETTINGS / UPDATE
  ======================================================= */

  applySettings(settings={}) {
    if (settings.dialogueLanguage) {
      this.setLanguage(settings.dialogueLanguage);
    }

    return true;
  }

  update(dt,frame={}) {
    if (this.disposed) return;

    if (
      this.isOpen &&
      this.isRaceActive()
    ) {
      this.close();
    }
  }

  notify(message) {
    if (typeof this.api?.toast==='function') {
      this.api.toast(message);

    } else {
      console.info('[BWP DIALOGUE]',message);
    }
  }

  emit(type,detail={}) {
    if (typeof document==='undefined') return;

    document.dispatchEvent(
      new CustomEvent(
        `bwp:dialogue:${type}`,
        {
          detail:{
            ownerId:this.ownerId,
            year:this.getYear(),
            ...detail
          }
        }
      )
    );
  }


  /* =======================================================
     32. DASHBOARD AND REPORTING
  ======================================================= */

  getDashboard() {
    return {
      contacts:this.contacts.contacts.size,
      unread:this.getUnreadMessageCount(),
      messages:this.messaging.messages.length,
      groups:this.messaging.groups.size,
      relationships:this.getRelationships(),
      recentThreads:this.messaging.getThreads()
        .slice(0,10),
      activeCall:clone(this.calls.activeCall),
      callHistory:this.calls.getHistory(),
      interviews:this.press.getHistory(),
      negotiations:this.negotiations.getHistory(),
      language:this.languageMode,
      fictional:true
    };
  }


  /* =======================================================
     33. STATE SERIALIZATION
  ======================================================= */

  getState() {
    return {
      format:'BWP_DIALOGUE',
      version:1,
      ownerId:this.ownerId,

      languageMode:this.languageMode,

      contacts:this.contacts.getState(),

      relationships:this.relationships.getState(),

      memories:this.memory.getState(),

      messaging:this.messaging.getState(),

      calls:this.calls.getHistory(),

      interviews:this.press.getHistory(),

      negotiations:this.negotiations.getHistory(),

      latestRace:clone(this.latestRace),

      processedEvents:[...this.processedEvents]
    };
  }

  restoreState(state={}) {
    if (
      state.format!=='BWP_DIALOGUE' ||
      state.version!==1 ||
      this.savePromise ||
      this.negotiations.pending ||
      this.isRaceActive()
    ) return false;

    const currentOwner=
      this.getPlayerProfile()?.id;

    if (
      currentOwner &&
      currentOwner!==state.ownerId
    ) return false;

    this.close();

    clearTimeout(this.saveTimer);

    this.ownerId=state.ownerId || this.ownerId;

    this.contacts.restoreState(state.contacts);

    this.contacts.synchronize();

    this.contacts.createFallbackContacts();

    this.relationships.restoreState(
      state.relationships
    );

    this.memory.restoreState(state.memories);

    this.messaging.restoreState(
      state.messaging || {}
    );

    this.calls.reset();

    this.calls.history=clone(
      arr(state.calls).slice(
        -DIALOGUE_CONFIG.maximumCalls
      )
    );

    this.press.session=null;

    this.press.history=clone(
      arr(state.interviews).slice(
        -DIALOGUE_CONFIG.maximumInterviews
      )
    );

    this.negotiations.proposals=clone(
      arr(state.negotiations).slice(
        -DIALOGUE_CONFIG.maximumNegotiations
      )
    );

    this.latestRace=clone(state.latestRace);

    this.processedEvents=new Set(
      arr(state.processedEvents)
        .map(String)
        .slice(-DIALOGUE_CONFIG.maximumProcessedEvents)
    );

    this.languageMode=
      state.languageMode==='native' ||
      own(DIALOGUE_LANGUAGES,state.languageMode)
        ? state.languageMode
        : 'ko';

    this.activeThreadId=null;

    this.savedRevision=this.revision;

    return true;
  }


  /* =======================================================
     34. AUTOMATIC SAVE SYSTEM
  ======================================================= */

  setSaveSlot(slotId,manager=this.saveManager) {
    if (this.savePromise) return false;

    this.slotId=slotId;

    this.saveManager=manager;

    this.markDirty();

    return true;
  }

  markDirty() {
    this.revision++;

    if (
      this.disposed ||
      !this.autoSave ||
      (!this.slotId && !this.saveAdapter)
    ) return;

    clearTimeout(this.saveTimer);

    this.saveTimer=setTimeout(()=>{
      this.saveTimer=null;
      void this.flushSave();
    },DIALOGUE_CONFIG.autosaveDelay);
  }

  async flushSave() {
    clearTimeout(this.saveTimer);

    if (this.savePromise) {
      return this.savePromise;
    }

    const adapter=this.saveAdapter;
    const manager=this.saveManager;
    const slotId=this.slotId;

    if (
      typeof adapter!=='function' &&
      (
        !slotId ||
        typeof manager?.updateSlot!=='function'
      )
    ) return false;

    const task=Promise.resolve().then(
      async()=>{
        try {
          while (
            this.savedRevision!==this.revision
          ) {
            const revision=this.revision;

            const state=this.getState();

            const result=typeof adapter==='function'
              ? await adapter(state)
              : await manager.updateSlot(
                  slotId,
                  data=>({
                    ...data,
                    extensions:{
                      ...(data.extensions || {}),
                      dialogue:state
                    }
                  })
                );

            if (result===false) return false;

            this.savedRevision=revision;
          }

          return true;

        } catch (error) {
          console.warn(
            '[BWP DIALOGUE] Save failed',
            error
          );

          return false;
        }
      }
    );

    this.savePromise=task;

    try {
      return await task;

    } finally {
      if (this.savePromise===task) {
        this.savePromise=null;
      }
    }
  }


  /* =======================================================
     35. JSON BACKUP
  ======================================================= */

  exportJSON() {
    return JSON.stringify(
      this.getState(),null,2
    );
  }

  importJSON(json) {
    try {
      const restored=this.restoreState(
        JSON.parse(json)
      );

      if (restored) this.markDirty();

      return restored;

    } catch {
      return false;
    }
  }

  downloadBackup() {
    if (typeof document==='undefined') {
      return false;
    }

    const blob=new Blob(
      [this.exportJSON()],
      {type:'application/json;charset=utf-8'}
    );

    const url=URL.createObjectURL(blob);

    const link=document.createElement('a');

    link.href=url;

    link.download='BWP-DIALOGUE-BACKUP.json';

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
     36. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    return {
      version:DIALOGUE_CONFIG.version,

      initialized:this.initialized,
      disposed:this.disposed,

      ownerId:this.ownerId,

      dialogueOpen:this.isOpen,

      roles:Object.keys(DIALOGUE_ROLES).length,

      personalities:
        Object.keys(DIALOGUE_PERSONALITIES).length,

      countryLanguages:
        Object.keys(DIALOGUE_COUNTRY_LANGUAGES).length,

      selectableLanguages:
        Object.keys(DIALOGUE_LANGUAGES).length,

      localizedShortResponseLanguages:
        Object.keys(LANGUAGE_LINES).length,

      contacts:this.contacts.contacts.size,

      messages:this.messaging.messages.length,

      unread:this.getUnreadMessageCount(),

      relationships:
        this.relationships.relationships.size,

      memories:
        [...this.memory.memories.values()]
          .reduce((sum,rows)=>sum+rows.length,0),

      groups:this.messaging.groups.size,

      activeCall:Boolean(this.calls.activeCall),

      interviews:this.press.history.length,

      negotiations:this.negotiations.proposals.length,

      savePending:
        this.savedRevision!==this.revision,

      integrations:{
        npc:Boolean(this.npcManager),
        career:Boolean(this.career),
        season:Boolean(this.season),
        roster:Boolean(this.roster),
        race:Boolean(this.race || this.career?.race),
        life:Boolean(this.life),
        professions:Boolean(this.professions),
        broadcast:Boolean(this.broadcast),
        ceremony:Boolean(this.ceremony),
        brandAdapter:
          typeof this.brandAdapter==='function',
        save:Boolean(
          this.saveAdapter ||
          (this.saveManager && this.slotId)
        )
      },

      fictional:true
    };
  }


  /* =======================================================
     37. RESOURCE CLEANUP
  ======================================================= */

  dispose() {
    if (this.disposed) return;

    this.close();

    this.disposed=true;
    this.initialized=false;

    clearTimeout(this.saveTimer);

    this.calls.reset();

    this.abortController.abort();

    this.root?.remove();

    this.style?.remove();

    this.root=null;
    this.style=null;
    this.body=null;

    this.npcManager=null;
    this.career=null;
    this.season=null;
    this.roster=null;
    this.race=null;
    this.life=null;
    this.professions=null;
    this.broadcast=null;
    this.ceremony=null;
  }
}


/* =========================================================
   38. PUBLIC FACTORIES
========================================================= */

export function createDialogue(options={}) {
  const manager=new BWPDialogue(options);

  try {
    return manager.initialize();

  } catch (error) {
    manager.dispose();
    throw error;
  }
}

export function createDialogueManager(options={}) {
  return createDialogue(options);
}

export function createDialogueEngine(options={}) {
  return createDialogue(options);
}

export function createNPCDialogue(options={}) {
  return createDialogue(options);
}

export function createCommunicationSystem(options={}) {
  return createDialogue(options);
}

export function getDialogueConfig() {
  return clone(DIALOGUE_CONFIG);
}

export function getDialogueRoles() {
  return {...DIALOGUE_ROLES};
}

export function getDialogueLanguages() {
  return {...DIALOGUE_LANGUAGES};
}

export function getDialoguePersonalities() {
  return clone(DIALOGUE_PERSONALITIES);
}

export default createDialogue;


/* =========================================================
   BIATHLON WORLD PRO

   BWP CONNECT
   ONE WORLD. ONE SPORT.
   EVERY CHARACTER HAS A STORY.

   CREATE YOUR LEGACY.

   END OF FILE 30 / 37
========================================================= */
