
/* =========================================================
   BIATHLON WORLD PRO
   FILE 14 / 37 - world/npc.js

   3D CINEMATIC & INTELLIGENT NPC EDITION

   NPC WORLD MANAGEMENT
   NATIONAL TEAM CHARACTERS
   PERSONALITY & EMOTION
   DAILY SCHEDULES
   A-STAR NAVIGATION
   CONTEXTUAL DIALOGUE
   CONVERSATION MEMORY
   CINEMATIC CAMERA
   FACIAL EXPRESSION
   GROUP CONVERSATION
   MULTILINGUAL SPEECH
   PHONE & MESSAGE SYSTEM
   APPOINTMENT SYSTEM
   CAREER EVENT CONNECTION
   OPTIONAL AI SERVER INTERFACE
   SAVE & RESTORE
   DISTANCE OPTIMIZATION

   VERSION: 0.4.0
========================================================= */

import * as THREE from 'three';

import {
  createAIPlayer,
  NATIONAL_TEAM_COLORS
} from './player.js';

/* =========================================================
   01. CONFIGURATION
========================================================= */

export const NPC_CONFIG = Object.freeze({
  version: '0.4.0',

  maxNPCs: 48,
  maxGroupSize: 8,

  interactionDistance: 3.5,
  groupDistance: 8,
  initiativeDistance: 5,

  walkingSpeed: 1.55,
  runningSpeed: 3.4,
  rotationSpeed: 8,
  collisionRadius: 0.4,
  arrivalDistance: 0.65,

  nearDistance: 25,
  mediumDistance: 65,
  farDistance: 120,
  hiddenDistance: 180,
  nameplateDistance: 22,

  mediumInterval: 0.1,
  farInterval: 0.3,
  hiddenInterval: 1,

  navigationGrid: 4,
  navigationMaxNodes: 1200,
  navigationBudget: 2,
  navigationRetry: 5,

  relationshipMin: 0,
  relationshipMax: 100,
  relationshipDefault: 40,

  interactionCooldown: 20,
  initiativeCooldown: 90,

  cameraSmoothing: 7,
  cameraRotationSmoothing: 10,

  dialogueMinDuration: 2.5,
  dialogueMaxDuration: 18,

  maxMemory: 80,
  maxHistory: 500,
  maxMessages: 300,
  maxAppointments: 100,
  maxInputLength: 400,

  aiTimeout: 10000,

  maxDelta: 0.1
});


export const NPC_QUALITY = Object.freeze({
  LOW: 8,
  MEDIUM: 14,
  HIGH: 22,
  ULTRA: 32,
  REALISTIC: 36,
  AUTO: 14
});


/* =========================================================
   02. NPC ROLES
========================================================= */

export const NPC_ROLES = Object.freeze({

  athlete: {
    label: '국가대표 선수',
    color: '#4798db',
    topic: 'training',
    topics: [
      'training', 'competition', 'goal',
      'travel', 'hobby', 'food',
      'friendship', 'result', 'season',
      'teamwork', 'rest', 'equipment',
      'rival', 'invitation', 'weekend'
    ]
  },

  headCoach: {
    label: '감독',
    color: '#d8ad58',
    topic: 'team',
    topics: [
      'team', 'selection', 'season',
      'goal', 'meeting', 'result',
      'schedule', 'teamwork', 'future',
      'feedback', 'travel', 'leadership'
    ]
  },

  coach: {
    label: '코치',
    color: '#70af83',
    topic: 'training',
    topics: [
      'training', 'feedback', 'condition',
      'competition', 'rest', 'schedule',
      'result', 'goal', 'teamwork',
      'pressure', 'review'
    ]
  },

  service: {
    label: '서비스팀',
    color: '#c08ee4',
    topic: 'equipment',
    topics: [
      'equipment', 'skis', 'boots',
      'poles', 'snow', 'service',
      'equipmentStatus', 'schedule'
    ]
  },

  analyst: {
    label: '스포츠과학팀',
    color: '#46b8bf',
    topic: 'analysis',
    topics: [
      'analysis', 'record', 'comparison',
      'report', 'result', 'condition',
      'review', 'goal', 'feedback'
    ]
  },

  reporter: {
    label: '기자',
    color: '#f0a363',
    topic: 'interview',
    topics: [
      'interview', 'beforeRace', 'afterRace',
      'goal', 'season', 'teamwork',
      'pressure', 'fans', 'future',
      'travel', 'result'
    ]
  },

  fan: {
    label: '팬',
    color: '#e28da8',
    topic: 'support',
    topics: [
      'support', 'autograph', 'photo',
      'competition', 'fans', 'result'
    ]
  },

  spectator: {
    label: '관중',
    color: '#a8b9cb',
    topic: 'support',
    topics: [
      'support', 'venue', 'competition',
      'weather', 'teamwork', 'result'
    ]
  },

  staff: {
    label: '시설 직원',
    color: '#8ea8cc',
    topic: 'facility',
    topics: [
      'facility', 'hotel', 'restaurant',
      'map', 'museum', 'transport',
      'schedule', 'weekend'
    ]
  },

  sponsor: {
    label: '스폰서 담당자',
    color: '#d6b95c',
    topic: 'sponsor',
    topics: [
      'sponsor', 'contract', 'equipment',
      'promotion', 'goal', 'future',
      'meeting', 'result'
    ]
  }
});


/* =========================================================
   03. PERSONALITY DATABASE

   Fictional character personality traits.
========================================================= */

export const NPC_PERSONALITIES = Object.freeze({

  friendly: {
    label: '사교적인',
    sociability: 0.85,
    gesture: 0.8,
    voiceRate: 1.05,
    voicePitch: 1.08
  },

  calm: {
    label: '차분한',
    sociability: 0.45,
    gesture: 0.35,
    voiceRate: 0.93,
    voicePitch: 0.95
  },

  serious: {
    label: '진지한',
    sociability: 0.35,
    gesture: 0.45,
    voiceRate: 0.96,
    voicePitch: 0.92
  },

  cheerful: {
    label: '활발한',
    sociability: 0.9,
    gesture: 1,
    voiceRate: 1.1,
    voicePitch: 1.13
  },

  competitive: {
    label: '경쟁심이 강한',
    sociability: 0.55,
    gesture: 0.65,
    voiceRate: 1.02,
    voicePitch: 1
  },

  analytical: {
    label: '분석적인',
    sociability: 0.4,
    gesture: 0.4,
    voiceRate: 0.95,
    voicePitch: 0.98
  },

  supportive: {
    label: '협력적인',
    sociability: 0.75,
    gesture: 0.6,
    voiceRate: 0.98,
    voicePitch: 1.05
  }

});


/* =========================================================
   04. EMOTION DATABASE
========================================================= */

export const NPC_EMOTIONS = Object.freeze({
  neutral: '평온함',
  happy: '기쁨',
  excited: '기대감',
  serious: '진지함',
  surprised: '놀람',
  disappointed: '아쉬움',
  curious: '궁금함',
  focused: '집중',
  relaxed: '편안함'
});


/* =========================================================
   05. COUNTRY & LANGUAGE DATABASE
========================================================= */

export const NPC_LANGUAGES = Object.freeze({
  KOR: 'ko',
  NOR: 'no',
  SWE: 'sv',
  FRA: 'fr',
  GER: 'de',
  AUT: 'de',
  SUI: 'de',
  ITA: 'it',
  FIN: 'fi',
  JPN: 'ja',
  CHN: 'zh',
  USA: 'en',
  CAN: 'en',
  GBR: 'en',
  AUS: 'en',
  CZE: 'cs',
  SVK: 'sk',
  POL: 'pl',
  UKR: 'uk',
  SLO: 'sl',
  EST: 'et',
  LAT: 'lv',
  LTU: 'lt',
  BUL: 'bg',
  ROU: 'ro',
  BEL: 'fr',
  KAZ: 'kk'
});


const VOICE_LOCALES = Object.freeze({
  ko: 'ko-KR',
  en: 'en-US',
  no: 'nb-NO',
  sv: 'sv-SE',
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
  fi: 'fi-FI',
  ja: 'ja-JP',
  zh: 'zh-CN',
  cs: 'cs-CZ',
  sk: 'sk-SK',
  pl: 'pl-PL',
  uk: 'uk-UA',
  sl: 'sl-SI',
  et: 'et-EE',
  lv: 'lv-LV',
  lt: 'lt-LT',
  bg: 'bg-BG',
  ro: 'ro-RO',
  kk: 'kk-KZ'
});


/* =========================================================
   06. FICTIONAL CHARACTER NAMES
========================================================= */

const ATHLETE_NAMES = {
  KOR: ['김하준', '박도현', '한서윤', '윤지우'],
  NOR: ['Emil Berg', 'Erik Solvik', 'Nora Lund'],
  SWE: ['Oscar Lind', 'Albin Ek', 'Elin Dahl'],
  FRA: ['Lucas Morel', 'Hugo Laurent', 'Emma Petit'],
  GER: ['Lukas Winter', 'Felix Bauer', 'Mia Keller'],
  ITA: ['Marco Riva', 'Luca Belli', 'Sofia Conti'],
  FIN: ['Elias Laine', 'Olli Saar', 'Aino Niemi'],
  AUT: ['Leon Gruber', 'Paul Steiner', 'Anna Wolf'],
  SUI: ['Noah Frei', 'Liam Keller', 'Lea Meier'],
  CZE: ['Adam Novak', 'Jan Havel', 'Eva Marek'],
  JPN: ['Haruto Mori', 'Ren Aoki', 'Yui Sato'],
  USA: ['Ryan Miller', 'Alex Reed', 'Emma Clark'],
  CAN: ['Owen Brooks', 'Liam Fraser', 'Chloe Martin'],
  DEFAULT: ['Alex Winter', 'Sam Snow', 'Robin Vale']
};


/* =========================================================
   07. DAILY SCHEDULE DATABASE
========================================================= */

export const NPC_SCHEDULES = Object.freeze({

  athlete: [
    [0, 'hotel', '휴식'],
    [7, 'restaurant', '아침 식사'],
    [9, 'stadium', '오전 훈련'],
    [12, 'restaurant', '점심 식사'],
    [13, 'hotel', '휴식'],
    [15, 'science', '경기 분석'],
    [17, 'athlete-village', '자유시간'],
    [18, 'restaurant', '저녁 식사'],
    [20, 'hotel', '개인 시간'],
    [22, 'hotel', '휴식']
  ],

  headCoach: [
    [0, 'hotel', '휴식'],
    [8, 'team-office', '팀 일정 확인'],
    [9, 'stadium', '선수 지도'],
    [12, 'restaurant', '점심 식사'],
    [14, 'team-office', '팀 회의'],
    [17, 'athlete-village', '선수 면담'],
    [19, 'hotel', '휴식']
  ],

  coach: [
    [0, 'hotel', '휴식'],
    [8, 'stadium', '훈련 준비'],
    [12, 'restaurant', '점심 식사'],
    [14, 'science', '경기 분석'],
    [17, 'team-office', '훈련 일정 확인'],
    [19, 'hotel', '휴식']
  ],

  service: [
    [0, 'hotel', '휴식'],
    [7, 'service', '스키 점검'],
    [12, 'restaurant', '점심 식사'],
    [13, 'equipment-shop', '장비 확인'],
    [15, 'service', '스키 관리'],
    [19, 'hotel', '휴식']
  ],

  analyst: [
    [0, 'hotel', '휴식'],
    [8, 'science', '데이터 분석'],
    [12, 'restaurant', '점심 식사'],
    [14, 'stadium', '경기 관찰'],
    [16, 'science', '보고서 작성'],
    [19, 'hotel', '휴식']
  ],

  reporter: [
    [0, 'hotel', '휴식'],
    [8, 'media-center', '취재 준비'],
    [10, 'stadium', '경기 취재'],
    [12, 'restaurant', '점심 식사'],
    [14, 'athlete-village', '인터뷰'],
    [17, 'media-center', '기사 작성'],
    [20, 'hotel', '휴식']
  ],

  fan: [
    [0, 'hotel', '휴식'],
    [9, 'stadium', '선수 응원'],
    [12, 'restaurant', '점심 식사'],
    [14, 'museum', '전시 관람'],
    [16, 'athlete-village', '선수촌 방문'],
    [19, 'hotel', '휴식']
  ],

  spectator: [
    [0, 'hotel', '휴식'],
    [9, 'stadium', '경기 관람'],
    [12, 'restaurant', '점심 식사'],
    [14, 'stadium', '경기 관람'],
    [18, 'hotel', '휴식']
  ],

  staff: [
    [0, 'hotel', '휴식'],
    [8, 'athlete-village', '시설 안내'],
    [12, 'restaurant', '점심 식사'],
    [13, 'team-office', '운영 업무'],
    [16, 'athlete-village', '시설 점검'],
    [20, 'hotel', '휴식']
  ],

  sponsor: [
    [0, 'hotel', '휴식'],
    [9, 'team-office', '계약 검토'],
    [12, 'restaurant', '점심 식사'],
    [14, 'equipment-shop', '제품 전시'],
    [16, 'media-center', '홍보 회의'],
    [19, 'hotel', '휴식']
  ]

});


/* =========================================================
   08. DIALOGUE TOPIC LABELS
========================================================= */

export const TOPIC_LABELS = Object.freeze({
  greeting: '인사 및 근황',
  training: '훈련 이야기',
  competition: '대회 이야기',
  goal: '시즌 목표',
  travel: '전지훈련 및 원정',
  hobby: '취미 이야기',
  food: '식사 이야기',
  friendship: '동료 이야기',
  result: '경기 결과',
  season: '시즌 진행 상황',
  teamwork: '팀워크',
  rest: '휴식 일정',
  equipment: '스키 장비',
  rival: '라이벌 이야기',
  invitation: '활동 제안',
  weekend: '주말 계획',
  team: '팀 운영',
  selection: '대표팀 선발',
  meeting: '팀 회의',
  schedule: '오늘 일정',
  future: '향후 계획',
  feedback: '경기 피드백',
  condition: '컨디션 이야기',
  pressure: '경기 부담감',
  review: '경기 돌아보기',
  leadership: '팀 리더십',
  skis: '스키 이야기',
  boots: '부츠 이야기',
  poles: '폴 이야기',
  snow: '설질 이야기',
  service: '서비스룸',
  equipmentStatus: '장비 상태',
  analysis: '경기 분석',
  record: '개인 기록',
  comparison: '기록 비교',
  report: '분석 리포트',
  interview: '인터뷰',
  beforeRace: '경기 전 인터뷰',
  afterRace: '경기 후 인터뷰',
  fans: '팬에게 전하는 말',
  support: '응원 이야기',
  autograph: '사인 요청',
  photo: '기념사진',
  venue: '경기장 이야기',
  weather: '날씨 이야기',
  facility: '시설 안내',
  hotel: '숙소 안내',
  restaurant: '식당 안내',
  map: '선수촌 지도',
  museum: '박물관',
  transport: '이동 및 교통',
  sponsor: '스폰서 지원',
  contract: '가상 계약',
  promotion: '홍보 활동',
  thanks: '감사 인사',
  bye: '대화 종료'
});


/* =========================================================
   09. EXPANDED OFFLINE DIALOGUE DATABASE

   Each row includes:
   Korean subtitle, English line, emotion, gesture.

   Additional language variants are supplied below.
========================================================= */

const line = (
  ko,
  en,
  emotion = 'neutral',
  gesture = 'talk'
) => ({ ko, en, emotion, gesture });


export const DIALOGUE_DATABASE = {

  greeting: [
    line(
      '오늘 일정은 어떻게 진행되고 있어요?',
      'How is your schedule going today?',
      'curious'
    ),
    line(
      '선수촌에서 만나니 반갑네요.',
      'Good to see you in the village.',
      'happy', 'wave'
    ),
    line(
      '오늘은 어떤 계획이 있나요?',
      'What are your plans for today?',
      'curious'
    )
  ],

  training: [
    line(
      '오늘 훈련에서 기억에 남는 부분이 있었나요?',
      'What stood out in today’s training?',
      'curious'
    ),
    line(
      '훈련이 끝나면 팀원들과 기록을 확인해 봅시다.',
      'Let’s review the records with the team after training.',
      'focused', 'nod'
    ),
    line(
      '오늘 일정과 휴식 계획을 함께 확인해요.',
      'Let’s check today’s schedule and rest plans.',
      'serious'
    )
  ],

  competition: [
    line(
      '다음 대회에서 어떤 경험을 쌓고 싶나요?',
      'What experience do you hope to gain in the next race?',
      'curious'
    ),
    line(
      '이번 대회에는 여러 나라의 선수들이 참가하네요.',
      'Athletes from many countries are competing here.',
      'excited'
    )
  ],

  goal: [
    line(
      '이번 시즌에는 어떤 목표를 이루고 싶나요?',
      'What would you like to achieve this season?',
      'serious', 'nod'
    ),
    line(
      '이전 시즌과 비교해 새롭게 도전할 목표가 있나요?',
      'Do you have a new goal compared with last season?',
      'curious'
    )
  ],

  travel: [
    line(
      '이번 원정 일정에서 가장 기대되는 장소는 어디인가요?',
      'Which destination are you most looking forward to?',
      'excited'
    ),
    line(
      '출발하기 전에 팀 일정과 준비물을 확인해야겠어요.',
      'We should check our travel schedule and packing list.'
    )
  ],

  hobby: [
    line(
      '경기가 없는 날에는 주로 무엇을 하면서 쉬나요?',
      'What do you enjoy doing on days without races?',
      'curious'
    ),
    line(
      '선수촌에서 음악이나 보드게임을 즐기는 선수들도 있더군요.',
      'Some athletes enjoy music or board games in the village.',
      'relaxed'
    )
  ],

  food: [
    line(
      '오늘 식당 메뉴를 확인했나요?',
      'Have you checked today’s cafeteria menu?',
      'curious'
    ),
    line(
      '팀원들과 함께 식사하는 것도 좋은 추억이 되죠.',
      'Meals with teammates can become great memories.',
      'happy'
    )
  ],

  friendship: [
    line(
      '다른 나라 선수들과 교류하는 것도 대회의 즐거움이죠.',
      'Meeting athletes from other countries is part of the experience.',
      'happy'
    ),
    line(
      '팀원들과 어떤 활동을 함께 해보고 싶나요?',
      'What activities would you like to do with your teammates?',
      'curious'
    )
  ],

  result: [
    line(
      '이번 경기에서 가장 기억에 남는 순간은 무엇인가요?',
      'What was your most memorable moment in the race?',
      'curious'
    ),
    line(
      '결과뿐 아니라 경기 과정도 함께 돌아보면 좋겠어요.',
      'It is worth reviewing the race, not just the result.',
      'focused', 'nod'
    )
  ],

  season: [
    line(
      '현재 시즌은 {season} 시즌이에요.',
      'We are currently in the {season} season.'
    ),
    line(
      '시즌 일정에 맞춰 팀과 목표를 확인해 봅시다.',
      'Let’s review the team’s goals and season schedule.',
      'focused'
    )
  ],

  teamwork: [
    line(
      '팀원들이 서로 의견을 나누면 더 좋은 경험을 만들 수 있어요.',
      'Sharing ideas with teammates can improve the team experience.',
      'happy', 'nod'
    )
  ],

  rest: [
    line(
      '오늘 남은 일정에는 휴식 시간도 있나요?',
      'Is there time to rest in your remaining schedule?',
      'relaxed'
    )
  ],

  equipment: [
    line(
      '현재 사용하는 스키 장비가 마음에 드나요?',
      'Are you happy with your current ski equipment?',
      'curious'
    ),
    line(
      '서비스팀에서 게임 속 장비 상태를 확인할 수 있어요.',
      'The service team can check your in-game equipment.'
    )
  ],

  rival: [
    line(
      '서로의 좋은 경기를 존중하면서 경쟁하면 좋겠어요.',
      'Let’s compete while respecting each other’s performances.',
      'focused', 'nod'
    ),
    line(
      '다음 경기에서 어떤 결과가 나올지 기대되네요.',
      'I am looking forward to the next race.',
      'excited'
    )
  ],

  invitation: [
    line(
      '시간이 맞으면 팀원들과 선수촌을 둘러볼까요?',
      'Shall we explore the village with the team?',
      'happy'
    )
  ],

  weekend: [
    line(
      '주말 자유시간에는 어떤 활동을 하고 싶나요?',
      'What would you like to do during the weekend?',
      'curious'
    )
  ],

  team: [
    line(
      '팀 일정과 각자의 역할을 함께 확인합시다.',
      'Let’s review the team schedule and everyone’s role.',
      'serious', 'nod'
    )
  ],

  selection: [
    line(
      '대표팀 선발 결과는 공식 게임 커리어 화면에서 확인하세요.',
      'Check official selection results in the game career screen.',
      'serious'
    ),
    line(
      '이번 시즌 평가 기록과 목표를 함께 검토합시다.',
      'Let’s review your season evaluation and goals.',
      'focused'
    )
  ],

  meeting: [
    line(
      '팀 회의에서 경기 일정과 각자의 의견을 나누면 좋겠습니다.',
      'Let’s discuss the schedule and everyone’s ideas at the meeting.',
      'serious'
    )
  ],

  schedule: [
    line(
      '저는 지금 {activity} 일정에 참여하고 있어요.',
      'I am currently taking part in {activityEN}.'
    ),
    line(
      '선수촌 지도와 일정표를 함께 확인할 수 있어요.',
      'You can check the village map and schedule together.'
    )
  ],

  future: [
    line(
      '앞으로 어떤 대회와 활동에 참여하고 싶나요?',
      'Which competitions and activities would you like to join?',
      'curious'
    )
  ],

  feedback: [
    line(
      '경기 기록표를 보면서 좋았던 점과 개선할 점을 정리합시다.',
      'Let’s review what went well and what could improve.',
      'focused', 'nod'
    )
  ],

  condition: [
    line(
      '오늘 일정에 대한 기분은 어떤가요?',
      'How do you feel about today’s schedule?',
      'curious'
    )
  ],

  pressure: [
    line(
      '경기 결과가 선수의 모든 가치를 결정하는 것은 아니에요.',
      'A race result does not define your worth.',
      'serious', 'nod'
    )
  ],

  review: [
    line(
      '이번 경기에서 배운 점을 다음 시즌 목표에 반영해 봅시다.',
      'Let’s use what we learned when setting future goals.',
      'focused'
    )
  ],

  leadership: [
    line(
      '팀의 의견을 듣고 서로 협력하는 것도 중요한 역할입니다.',
      'Listening and cooperating are important parts of leadership.',
      'serious'
    )
  ],

  skis: [
    line(
      '장비 상점에서 다양한 스키 모델을 비교할 수 있습니다.',
      'You can compare different skis in the equipment shop.'
    )
  ],

  boots: [
    line(
      '부츠의 외형과 장비 데이터를 확인해 보세요.',
      'You can review boot designs and game equipment data.'
    )
  ],

  poles: [
    line(
      '폴은 장비 메뉴에서 선택하고 미리 볼 수 있습니다.',
      'Poles can be selected and previewed in the equipment menu.'
    )
  ],

  snow: [
    line(
      '오늘 코스의 눈 상태는 환경 정보에서 확인할 수 있어요.',
      'Today’s snow conditions are available in the environment panel.'
    )
  ],

  service: [
    line(
      '서비스룸에서 스키 장비 관리 메뉴를 확인해 보세요.',
      'Check the ski equipment menu in the service room.'
    )
  ],

  equipmentStatus: [
    line(
      '장착한 장비와 보유 중인 장비는 인벤토리에서 확인하세요.',
      'Your equipped and stored items are listed in the inventory.'
    )
  ],

  analysis: [
    line(
      '구간별 시간과 경기 기록을 비교해 봅시다.',
      'Let’s compare split times and race records.',
      'focused'
    )
  ],

  record: [
    line(
      '개인 최고 기록과 이전 시즌 결과를 확인해 보세요.',
      'Review your personal best and previous season results.',
      'focused'
    )
  ],

  comparison: [
    line(
      '같은 코스에서 기록된 경기 데이터를 비교하면 좋겠습니다.',
      'We can compare results recorded on the same course.'
    )
  ],

  report: [
    line(
      '경기 분석 리포트에서 자세한 가상 데이터를 확인할 수 있습니다.',
      'Detailed game data is available in the analysis report.'
    )
  ],

  interview: [
    line(
      '이번 대회를 준비하면서 가장 인상 깊었던 경험은 무엇인가요?',
      'What was the most memorable experience preparing for this event?',
      'curious'
    ),
    line(
      '팀원들과 팬들에게 전하고 싶은 이야기가 있나요?',
      'Is there anything you would like to tell your team and fans?',
      'curious'
    )
  ],

  beforeRace: [
    line(
      '경기를 앞둔 지금 어떤 목표를 가지고 있나요?',
      'What is your goal heading into this competition?',
      'curious'
    )
  ],

  afterRace: [
    line(
      '오늘 경기를 마친 소감을 들려주세요.',
      'Tell us how you feel after today’s competition.',
      'curious'
    )
  ],

  fans: [
    line(
      '응원해 주는 사람들에게 어떤 이야기를 전하고 싶나요?',
      'What would you like to say to the supporters?',
      'happy'
    )
  ],

  support: [
    line(
      '좋은 경기를 기대하고 있어요. 응원하겠습니다!',
      'I am looking forward to the race. Good luck!',
      'happy', 'wave'
    )
  ],

  autograph: [
    line(
      '게임 속 기념 사인 이벤트를 진행할 수 있을까요?',
      'Could we have an in-game autograph event?',
      'excited'
    )
  ],

  photo: [
    line(
      '기념사진 이벤트를 함께 진행해요.',
      'Let’s take part in a souvenir photo event.',
      'happy', 'wave'
    )
  ],

  venue: [
    line(
      '이번 경기장의 설원 풍경이 인상적이네요.',
      'The snowy scenery at this venue is impressive.',
      'happy'
    )
  ],

  weather: [
    line(
      '오늘 게임 속 날씨는 {weather}로 표시되고 있어요.',
      'The current in-game weather is {weatherEN}.'
    )
  ],

  facility: [
    line(
      '선수촌에는 식당, 숙소, 팀 사무실 등 여러 시설이 있습니다.',
      'The village has a restaurant, hotel and team office.'
    )
  ],

  hotel: [
    line(
      '숙소 위치는 선수촌 지도에서 확인할 수 있습니다.',
      'The hotel is marked on the village map.'
    )
  ],

  restaurant: [
    line(
      '식당 입구에서 식사 관련 활동을 선택할 수 있어요.',
      'Meal activities are available at the restaurant entrance.'
    )
  ],

  map: [
    line(
      '게임의 지도 기능을 이용해 목적지를 확인하세요.',
      'Use the in-game map to find your destination.'
    )
  ],

  museum: [
    line(
      '박물관에서 게임 속 스포츠 역사 전시를 볼 수 있습니다.',
      'The museum offers fictional sports history exhibits.'
    )
  ],

  transport: [
    line(
      '팀 이동 일정은 커리어 일정표를 확인해 주세요.',
      'Check the career calendar for team transportation.'
    )
  ],

  sponsor: [
    line(
      '시즌 활동에 맞는 가상 장비 지원을 검토하고 있습니다.',
      'We are reviewing fictional equipment support for the season.',
      'serious'
    )
  ],

  contract: [
    line(
      '게임 내 계약 조건은 커리어 메뉴에서 검토할 수 있습니다.',
      'Fictional contract terms are available in the career menu.',
      'serious'
    )
  ],

  promotion: [
    line(
      '팀 홍보 행사와 인터뷰 일정을 확인해 봅시다.',
      'Let’s review promotional events and interview schedules.'
    )
  ],

  thanks: [
    line(
      '의견을 나눠줘서 고마워요.',
      'Thank you for sharing your thoughts.',
      'happy', 'nod'
    )
  ],

  bye: [
    line(
      '좋은 하루 보내세요.',
      'Have a good day.',
      'relaxed', 'wave'
    )
  ]

};


/* =========================================================
   10. LOCALIZED DIALOGUE

   Missing translations use English.
   This is not a full machine-translation engine.
========================================================= */

const LOCALIZED_DIALOGUE = {

  no: {
    greeting: 'Hei! Hvordan går det i dag?',
    training: 'Hva husker du best fra dagens trening?',
    competition: 'Hva håper du å lære i neste konkurranse?',
    goal: 'Hva er målet ditt denne sesongen?',
    support: 'Lykke til i løpet!',
    thanks: 'Takk for praten.',
    bye: 'Ha en fin dag!'
  },

  sv: {
    greeting: 'Hej! Hur går det i dag?',
    training: 'Vad minns du bäst från dagens träning?',
    goal: 'Vad är ditt mål för säsongen?',
    support: 'Lycka till i tävlingen!',
    thanks: 'Tack för pratstunden.',
    bye: 'Ha en bra dag!'
  },

  fr: {
    greeting: 'Bonjour ! Comment se passe ta journée ?',
    training: 'Que retiens-tu de ton entraînement aujourd’hui ?',
    goal: 'Quel est ton objectif cette saison ?',
    support: 'Bonne chance pour la course !',
    thanks: 'Merci pour cette conversation.',
    bye: 'Bonne journée !'
  },

  de: {
    greeting: 'Hallo! Wie läuft dein Tag?',
    training: 'Was ist dir vom heutigen Training in Erinnerung geblieben?',
    goal: 'Was ist dein Ziel für diese Saison?',
    support: 'Viel Erfolg beim Rennen!',
    thanks: 'Danke für das Gespräch.',
    bye: 'Einen schönen Tag!'
  },

  it: {
    greeting: 'Ciao! Come va oggi?',
    training: 'Cosa ricordi meglio dell’allenamento di oggi?',
    goal: 'Qual è il tuo obiettivo per questa stagione?',
    support: 'Buona fortuna per la gara!',
    thanks: 'Grazie per la conversazione.',
    bye: 'Buona giornata!'
  },

  fi: {
    greeting: 'Hei! Mitä kuuluu tänään?',
    goal: 'Mikä on tavoitteesi tällä kaudella?',
    support: 'Onnea kilpailuun!',
    thanks: 'Kiitos juttutuokiosta.',
    bye: 'Mukavaa päivää!'
  },

  ja: {
    greeting: 'こんにちは！今日はどうですか？',
    training: '今日の練習で印象に残ったことは何ですか？',
    goal: '今シーズンの目標は何ですか？',
    support: '試合、頑張ってください！',
    thanks: 'お話しできてよかったです。',
    bye: '良い一日を！'
  },

  zh: {
    greeting: '你好！今天过得怎么样？',
    goal: '你这个赛季的目标是什么？',
    support: '祝你比赛顺利！',
    thanks: '谢谢你的分享。',
    bye: '祝你今天愉快！'
  },

  cs: {
    greeting: 'Ahoj! Jak se dnes máš?',
    support: 'Hodně štěstí v závodě!',
    bye: 'Hezký den!'
  },

  pl: {
    greeting: 'Cześć! Jak się dzisiaj masz?',
    support: 'Powodzenia w zawodach!',
    bye: 'Miłego dnia!'
  },

  uk: {
    greeting: 'Привіт! Як справи сьогодні?',
    support: 'Успіхів у змаганнях!',
    bye: 'Гарного дня!'
  },

  sk: {
    greeting: 'Ahoj! Ako sa dnes máš?',
    bye: 'Pekný deň!'
  },

  sl: {
    greeting: 'Živjo! Kako si danes?',
    bye: 'Lep dan!'
  },

  et: {
    greeting: 'Tere! Kuidas sul täna läheb?',
    bye: 'Ilusat päeva!'
  },

  lv: {
    greeting: 'Sveiki! Kā jums šodien klājas?',
    bye: 'Jauku dienu!'
  },

  lt: {
    greeting: 'Labas! Kaip šiandien sekasi?',
    bye: 'Geros dienos!'
  },

  bg: {
    greeting: 'Здравей! Как си днес?',
    bye: 'Хубав ден!'
  },

  ro: {
    greeting: 'Salut! Cum îți merge astăzi?',
    bye: 'O zi frumoasă!'
  },

  kk: {
    greeting: 'Сәлем! Бүгін қалайсың?',
    bye: 'Күніңіз сәтті өтсін!'
  }

};


const LOCALIZED_SUBTITLES = {
  greeting: '안녕하세요! 오늘은 어떻게 지내나요?',
  training: '오늘 훈련에서 가장 기억에 남는 것은 무엇인가요?',
  competition: '다음 대회에서 무엇을 배우고 싶나요?',
  goal: '이번 시즌의 목표는 무엇인가요?',
  support: '경기에서 좋은 결과가 있기를 바랍니다!',
  thanks: '대화해 줘서 고마워요.',
  bye: '좋은 하루 보내세요.'
};


/* =========================================================
   11. CAREER EVENT DATABASE
========================================================= */

export const NPC_CAREER_EVENTS = Object.freeze({

  raceWin: {
    title: '경기 우승',
    roles: ['headCoach', 'coach', 'athlete', 'reporter'],
    emotion: 'happy',
    ko: '우승을 축하합니다! 이번 경기에서 배운 점도 기록해 둡시다.',
    en: 'Congratulations on the win! Let’s record what you learned.'
  },

  medal: {
    title: '메달 획득',
    roles: ['headCoach', 'athlete', 'reporter'],
    emotion: 'excited',
    ko: '메달 획득을 축하해요. 팀에도 좋은 소식이네요!',
    en: 'Congratulations on your medal! Great news for the team.'
  },

  raceCompleted: {
    title: '경기 종료',
    roles: ['coach', 'analyst'],
    emotion: 'focused',
    ko: '경기 기록을 확인하고 다음 일정을 준비합시다.',
    en: 'Let’s review the race and prepare for the next event.'
  },

  personalBest: {
    title: '개인 최고 기록',
    roles: ['coach', 'analyst', 'athlete'],
    emotion: 'happy',
    ko: '새로운 게임 최고 기록을 달성했군요. 축하합니다!',
    en: 'Congratulations on your new in-game personal best!'
  },

  teamSelected: {
    title: '대표팀 선발',
    roles: ['headCoach', 'coach'],
    emotion: 'happy',
    ko: '게임 속 팀 선발 결과가 발표됐습니다. 팀 일정을 확인해 주세요.',
    en: 'Team selection results are out. Please check the team schedule.'
  },

  seasonStart: {
    title: '새로운 시즌',
    roles: ['headCoach', 'athlete', 'service'],
    emotion: 'excited',
    ko: '새로운 시즌이 시작됐습니다. 이번 시즌 목표를 정해 봅시다.',
    en: 'A new season has started. Let’s set our season goals.'
  },

  seasonEnd: {
    title: '시즌 종료',
    roles: ['headCoach', 'analyst'],
    emotion: 'relaxed',
    ko: '한 시즌 동안 수고했습니다. 시즌 기록을 돌아봅시다.',
    en: 'Well done this season. Let’s review the season results.'
  },

  travel: {
    title: '원정 일정',
    roles: ['coach', 'staff'],
    emotion: 'focused',
    ko: '새로운 원정 일정이 등록됐습니다.',
    en: 'A new travel schedule has been added.'
  },

  equipmentChanged: {
    title: '장비 변경',
    roles: ['service'],
    emotion: 'curious',
    ko: '새 스키 장비가 등록됐습니다. 장비 메뉴를 확인하세요.',
    en: 'New ski equipment has been registered.'
  },

  sponsorOffer: {
    title: '스폰서 제안',
    roles: ['sponsor'],
    emotion: 'serious',
    ko: '가상 장비 지원 제안이 도착했습니다. 계약 내용을 확인하세요.',
    en: 'A fictional equipment sponsorship offer is available.'
  },

  retirement: {
    title: '선수 커리어 종료',
    roles: ['headCoach', 'athlete', 'reporter'],
    emotion: 'serious',
    ko: '선수 생활의 기록을 돌아보고 새로운 활동을 준비합시다.',
    en: 'Let’s celebrate your career and prepare for new activities.'
  }

});


/* =========================================================
   12. UTILITIES
========================================================= */

const clamp = (value, min, max) => {
  const n = Number(value);
  return Number.isFinite(n)
    ? Math.max(min, Math.min(max, n))
    : min;
};

const damp = (a, b, strength, dt) =>
  a + (b - a) * (1 - Math.exp(-strength * dt));

const horizontalDistance = (a, b) =>
  Math.hypot(a.x - b.x, a.z - b.z);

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
  x: p.x, y: p.y, z: p.z
});

const copyData = data =>
  JSON.parse(JSON.stringify(data));

const safeText = (value, length = 400) =>
  String(value ?? '').trim().slice(0, length);

function normalizeCountry(country) {
  const code = String(country || 'KOR').toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? code : 'KOR';
}

function normalizeHour(hour) {
  const n = Number(hour);
  return Number.isFinite(n)
    ? ((n % 24) + 24) % 24
    : 10;
}

function dampAngle(a, b, dt) {
  const diff = Math.atan2(
    Math.sin(b - a),
    Math.cos(b - a)
  );

  return a + diff *
    (1 - Math.exp(-NPC_CONFIG.rotationSpeed * dt));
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

function boundedPush(array, value, maximum) {
  array.push(value);

  if (array.length > maximum) {
    array.splice(0, array.length - maximum);
  }
}

function choose(values, random) {
  return values[Math.floor(random() * values.length)];
}

function fillTemplate(text, context) {
  return text.replace(
    /\{(\w+)\}/g,
    (_, key) => String(context[key] ?? '')
  );
}

function normalizeRole(role) {
  return Object.hasOwn(NPC_ROLES, role)
    ? role
    : 'athlete';
}

function formatGameTime(hours) {
  const day = Math.floor(hours / 24) + 1;
  const hour = Math.floor(hours % 24);

  return `${day}일차 ${String(hour).padStart(2, '0')}:00`;
}


/* =========================================================
   13. 3D NAMEPLATE
========================================================= */

function createNameplate(profile, role) {
  const canvas = document.createElement('canvas');

  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext('2d');

  if (!ctx) return null;

  ctx.fillStyle = '#101d2de6';
  ctx.fillRect(0, 0, 512, 128);

  ctx.fillStyle = NPC_ROLES[role].color;
  ctx.fillRect(0, 0, 512, 7);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px sans-serif';

  ctx.fillText(profile.name, 256, 45, 480);

  ctx.fillStyle = '#bed2e4';
  ctx.font = '25px sans-serif';

  ctx.fillText(
    `${profile.country} · ${NPC_ROLES[role].label}`,
    256, 94, 480
  );

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: true,
    depthWrite: false
  });

  const sprite = new THREE.Sprite(material);

  sprite.position.set(0, 2.12, 0);
  sprite.scale.set(1.85, 0.46, 1);

  return sprite;
}


/* =========================================================
   14. A-STAR NAVIGATION ENGINE
========================================================= */

export class NPCNavigation {

  constructor(world) {
    this.world = world;
  }

  height(x, z) {
    const h = this.world?.getHeightAt?.(x, z);
    return Number.isFinite(h) ? h + 0.1 : 0.1;
  }

  point(x, z) {
    return new THREE.Vector3(
      x, this.height(x, z), z
    );
  }

  walkable(x, z) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) {
      return false;
    }

    if (this.world?.isWalkable) {
      return this.world.isWalkable(
        x, z, NPC_CONFIG.collisionRadius
      );
    }

    return Math.abs(x) <= 430 &&
      Math.abs(z) <= 430;
  }

  lineClear(a, b) {
    const steps = Math.max(
      1,
      Math.ceil(horizontalDistance(a, b) / 0.8)
    );

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;

      if (!this.walkable(
        a.x + (b.x - a.x) * t,
        a.z + (b.z - a.z) * t
      )) return false;
    }

    return true;
  }

  nearestWalkable(position, radius = 8) {
    if (this.walkable(position.x, position.z)) {
      return this.point(position.x, position.z);
    }

    for (let r = 1; r <= radius; r++) {
      for (let i = 0; i < 16; i++) {
        const angle = i / 16 * Math.PI * 2;
        const x = position.x + Math.cos(angle) * r;
        const z = position.z + Math.sin(angle) * r;

        if (this.walkable(x, z)) {
          return this.point(x, z);
        }
      }
    }

    return null;
  }

  findPath(start, destination) {
    if (
      !validPosition(start) ||
      !validPosition(destination)
    ) return [];

    const goal = this.nearestWalkable(destination);

    if (!goal) return [];

    if (this.lineClear(start, goal)) {
      return [goal];
    }

    const step = NPC_CONFIG.navigationGrid;
    const key = (x, z) => `${x},${z}`;
    const h = p => horizontalDistance(p, goal);

    const first = {
      x: 0, z: 0,
      point: start.clone(),
      g: 0, f: h(start),
      parent: null
    };

    const open = [first];
    const costs = new Map([[key(0, 0), 0]]);

    const directions = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [1, -1], [-1, 1], [-1, -1]
    ];

    let visited = 0;
    let best = first;
    let result = null;

    while (
      open.length &&
      visited < NPC_CONFIG.navigationMaxNodes
    ) {
      open.sort((a, b) => a.f - b.f);

      const current = open.shift();

      if (
        current.g >
        costs.get(key(current.x, current.z))
      ) continue;

      visited++;

      if (h(current.point) < h(best.point)) {
        best = current;
      }

      if (
        h(current.point) <= step * 3 &&
        this.lineClear(current.point, goal)
      ) {
        result = current;
        break;
      }

      for (const [dx, dz] of directions) {
        const x = current.x + dx;
        const z = current.z + dz;

        const point = this.point(
          start.x + x * step,
          start.z + z * step
        );

        if (
          !this.walkable(point.x, point.z) ||
          !this.lineClear(current.point, point)
        ) continue;

        const g = current.g +
          Math.hypot(dx, dz) * step;

        const nextKey = key(x, z);

        if (g >= (costs.get(nextKey) ?? Infinity)) {
          continue;
        }

        costs.set(nextKey, g);

        open.push({
          x, z, point, g,
          f: g + h(point),
          parent: current
        });
      }
    }

    const reached = Boolean(result);

    if (!result) {
      if (h(first.point) - h(best.point) < step) {
        return [];
      }

      result = best;
    }

    const route = [];

    while (result?.parent) {
      route.push(result.point.clone());
      result = result.parent;
    }

    route.reverse();

    if (reached) route.push(goal);

    const simplified = [];
    let origin = start;
    let index = 0;

    while (index < route.length) {
      let furthest = index;

      for (
        let j = index + 1;
        j < Math.min(route.length, index + 12);
        j++
      ) {
        if (this.lineClear(origin, route[j])) {
          furthest = j;
        } else {
          break;
        }
      }

      simplified.push(route[furthest]);
      origin = route[furthest];
      index = furthest + 1;
    }

    return simplified;
  }

  resolveMovement(previous, desired) {
    const result =
      this.world?.resolveWalkPosition?.(
        previous,
        desired,
        NPC_CONFIG.collisionRadius
      );

    if (validPosition(result)) return vec(result);

    return this.lineClear(previous, desired)
      ? this.point(desired.x, desired.z)
      : previous.clone();
  }
}


/* =========================================================
   15. RELATIONSHIP SYSTEM
========================================================= */

export class NPCRelationship {

  constructor(value = NPC_CONFIG.relationshipDefault) {
    this.value = clamp(value, 0, 100);
    this.trust = this.value;
    this.interactions = 0;
    this.lastInteraction = -Infinity;
    this.rival = false;
  }

  getLevel() {
    if (this.value >= 85) return '신뢰하는 동료';
    if (this.value >= 65) return '친한 동료';
    if (this.value >= 45) return '알고 지내는 사이';
    if (this.value >= 25) return '처음 만난 사이';
    return '아직 어색한 사이';
  }

  interact(topic, elapsed) {
    if (
      topic === 'bye' ||
      elapsed - this.lastInteraction <
        NPC_CONFIG.interactionCooldown
    ) return 0;

    const old = this.value;

    this.value = clamp(this.value + 1, 0, 100);

    if (['teamwork', 'thanks', 'meeting'].includes(topic)) {
      this.trust = clamp(this.trust + 1, 0, 100);
    }

    this.lastInteraction = elapsed;
    this.interactions++;

    return this.value - old;
  }

  getState() {
    return {
      value: this.value,
      trust: this.trust,
      level: this.getLevel(),
      interactions: this.interactions,
      rival: this.rival
    };
  }

  restoreState(data = {}) {
    this.value = clamp(data.value ?? 40, 0, 100);

    this.trust = clamp(
      data.trust ?? this.value, 0, 100
    );

    this.interactions = Math.round(
      clamp(data.interactions ?? 0, 0, 100000)
    );

    this.rival = Boolean(data.rival);
    this.lastInteraction = -Infinity;
  }
}


/* =========================================================
   16. NPC MEMORY
========================================================= */

export class NPCMemory {

  constructor() {
    this.entries = [];
    this.facts = {};
    this.topicCounts = {};
  }

  remember(entry) {
    const safe = {
      type: safeText(entry.type || 'dialogue', 40),
      topic: safeText(entry.topic, 60),
      text: safeText(entry.text, 600),
      time: Number(entry.time) || 0
    };

    boundedPush(
      this.entries,
      safe,
      NPC_CONFIG.maxMemory
    );

    if (safe.topic) {
      this.topicCounts[safe.topic] =
        (this.topicCounts[safe.topic] || 0) + 1;
    }

    return safe;
  }

  setFact(key, value) {
    const allowed = [
      'seasonGoal',
      'lastRaceRank',
      'lastCareerEvent',
      'favoriteActivity',
      'lastTopic'
    ];

    if (!allowed.includes(key)) return false;

    this.facts[key] = safeText(value, 160);
    return true;
  }

  recall(topic = null, count = 8) {
    const list = topic
      ? this.entries.filter(e => e.topic === topic)
      : this.entries;

    return copyData(list.slice(-count));
  }

  clear() {
    this.entries = [];
    this.facts = {};
    this.topicCounts = {};
  }

  getState() {
    return copyData({
      entries: this.entries,
      facts: this.facts,
      topicCounts: this.topicCounts
    });
  }

  restoreState(data = {}) {
    this.clear();

    for (const item of (
      Array.isArray(data.entries)
        ? data.entries.slice(-NPC_CONFIG.maxMemory)
        : []
    )) {
      if (item && typeof item === 'object') {
        this.remember(item);
      }
    }

    for (const [key, value] of Object.entries(
      data.facts || {}
    )) {
      this.setFact(key, value);
    }
  }
}


/* =========================================================
   17. DIALOGUE INTENT ENGINE

   Offline free text is classified by keywords.
========================================================= */

const TOPIC_KEYWORDS = {

  training: ['훈련', '연습', 'training', 'practice'],
  competition: ['대회', '시합', 'competition', 'race'],
  result: ['결과', '순위', '우승', 'result', 'rank'],
  goal: ['목표', '꿈', 'goal', 'objective'],
  season: ['시즌', 'season'],
  selection: ['선발', '대표팀', 'selection'],
  travel: ['원정', '여행', '전지훈련', 'travel'],
  hobby: ['취미', '음악', '게임', 'hobby', 'music'],
  food: ['식사', '밥', '음식', 'food', 'meal'],
  friendship: ['친구', '동료', 'friend', 'teammate'],
  rest: ['휴식', '쉬기', 'rest', 'break'],
  equipment: ['장비', 'equipment'],
  skis: ['스키', 'skis'],
  boots: ['부츠', 'boots'],
  poles: ['스키폴', '폴', 'poles'],
  snow: ['설질', '눈 상태', 'snow'],
  analysis: ['분석', 'analysis'],
  record: ['기록', 'record'],
  comparison: ['비교', 'compare'],
  feedback: ['피드백', '평가', 'feedback'],
  interview: ['인터뷰', 'interview'],
  meeting: ['회의', '브리핑', 'meeting'],
  schedule: ['일정', '시간표', 'schedule'],
  rival: ['라이벌', 'rival'],
  teamwork: ['팀워크', 'teamwork'],
  sponsor: ['스폰서', 'sponsor'],
  contract: ['계약', 'contract'],
  invitation: ['같이', '약속', 'invite'],
  hotel: ['호텔', '숙소', 'hotel'],
  restaurant: ['식당', 'restaurant'],
  photo: ['사진', 'photo'],
  map: ['지도', 'map'],
  thanks: ['고마워', '감사', 'thanks'],
  bye: ['잘 가', '다음에 봐', 'goodbye'],
  greeting: ['안녕', '반가워', 'hello', 'hi']
};


function detectTopic(text, role) {
  const value = text.toLowerCase();

  let best = null;
  let score = 0;

  for (const [topic, words] of Object.entries(
    TOPIC_KEYWORDS
  )) {
    let next = 0;

    for (const word of words) {
      if (value.includes(word)) {
        next += word.length;
      }
    }

    if (NPC_ROLES[role].topics.includes(topic)) {
      next *= 1.1;
    }

    if (next > score) {
      score = next;
      best = topic;
    }
  }

  return best;
}


/* =========================================================
   18. CONTEXTUAL DIALOGUE ENGINE
========================================================= */

export class NPCDialogueEngine {

  constructor(manager) {
    this.manager = manager;
  }

  context(npc) {
    const env =
      this.manager.world?.getEnvironmentInfo?.() || {};

    return {
      name: npc.name,
      season: this.manager.season,
      activity: npc.activity,
      activityEN: 'my scheduled activity',
      weather: env.weatherLabel || '맑음',
      weatherEN: env.weather || 'clear',
      hour: this.manager.hour,
      lastRank: this.manager.careerContext.lastRank,
      seasonGoal: this.manager.careerContext.seasonGoal
    };
  }

  build(npc, topic = 'greeting', options = {}) {
    if (!Object.hasOwn(TOPIC_LABELS, topic)) {
      topic = 'greeting';
    }

    const variants =
      DIALOGUE_DATABASE[topic] ||
      DIALOGUE_DATABASE.greeting;

    const count =
      npc.memory.topicCounts[topic] || 0;

    let entry = variants[count % variants.length];

    const context = this.context(npc);

    /* Career-dependent dialogue. */

    if (topic === 'result' &&
      Number.isFinite(context.lastRank)) {

      entry = line(
        `지난 경기 결과는 ${context.lastRank}위였군요. 어떤 점이 기억에 남나요?`,
        `You placed ${context.lastRank} in the last race. What stood out?`,
        'curious'
      );
    }

    if (topic === 'goal' && context.seasonGoal) {
      entry = line(
        `이전에 정한 시즌 목표는 '${context.seasonGoal}'였어요. 유지할까요?`,
        `Your previous season goal was '${context.seasonGoal}'. Would you keep it?`,
        'focused', 'nod'
      );
    }

    if (
      topic === 'greeting' &&
      npc.memory.entries.length > 0 &&
      count % 3 === 1
    ) {
      entry = line(
        '지난번에 나눈 경기 이야기가 기억나네요. 오늘은 어떤 일정인가요?',
        'I remember our last sports conversation. What is your schedule today?',
        'happy'
      );
    }

    if (
      topic === 'greeting' &&
      this.manager.hour >= 18 &&
      count % 3 === 2
    ) {
      entry = line(
        '오늘 하루는 어땠나요? 저녁 일정은 확인했나요?',
        'How was your day? Have you checked the evening schedule?',
        'relaxed'
      );
    }

    let ko = fillTemplate(entry.ko, context);
    let en = fillTemplate(entry.en, context);

    let language = npc.language;
    let text = ko;

    const localized =
      LOCALIZED_DIALOGUE[language]?.[topic];

    /*
       Localized basic lines are used only for
       non-dynamic first variants.
    */

    if (language !== 'ko') {
      if (
        localized &&
        entry === variants[0] &&
        LOCALIZED_SUBTITLES[topic]
      ) {
        text = localized;
        ko = LOCALIZED_SUBTITLES[topic];

      } else {
        text = en;
        language = 'en';
      }
    }

    let emotion = entry.emotion;

    if (
      topic === 'greeting' &&
      npc.personality === 'serious'
    ) {
      emotion = 'neutral';
    }

    if (
      npc.personality === 'cheerful' &&
      topic === 'support'
    ) {
      emotion = 'excited';
    }

    return {
      npcId: npc.id,
      name: npc.name,
      country: npc.country,
      role: npc.role,
      roleLabel: NPC_ROLES[npc.role].label,
      topic,
      text,
      translation: ko,
      language,
      emotion,
      gesture: entry.gesture,
      personality: npc.personality,
      activity: npc.activity,
      relationship: npc.relationship.getState(),
      options: this.getOptions(npc, topic),
      source: 'offline',
      channel: options.channel || 'face'
    };
  }

  getOptions(npc, currentTopic = null) {
    const topics = [
      'greeting',
      ...NPC_ROLES[npc.role].topics,
      'thanks',
      'bye'
    ];

    const result = [...new Set(topics)].map(id => ({
      id,
      label: TOPIC_LABELS[id],
      type: 'topic'
    }));

    if (currentTopic === 'goal') {
      result.unshift(
        {
          id: 'goal:medal',
          label: '메달 획득을 목표로 할게요',
          type: 'choice'
        },
        {
          id: 'goal:selection',
          label: '대표팀 선발에 도전할게요',
          type: 'choice'
        },
        {
          id: 'goal:growth',
          label: '꾸준한 성장을 목표로 할게요',
          type: 'choice'
        }
      );
    }

    if (
      currentTopic === 'invitation' ||
      currentTopic === 'food'
    ) {
      result.unshift({
        id: 'appointment:meal',
        label: '팀 식사 일정 제안하기',
        type: 'choice'
      });
    }

    if (currentTopic === 'meeting') {
      result.unshift({
        id: 'appointment:meeting',
        label: '팀 회의 일정 제안하기',
        type: 'choice'
      });
    }

    if (currentTopic === 'hobby') {
      result.unshift({
        id: 'appointment:leisure',
        label: '팀 여가 활동 제안하기',
        type: 'choice'
      });
    }

    return result;
  }

  freeText(npc, text) {
    const topic = detectTopic(text, npc.role);

    if (topic) {
      return this.build(npc, topic);
    }

    const response = this.build(npc, 'greeting');

    response.text = npc.language === 'ko'
      ? '기본 대화 시스템에서는 아직 그 주제를 잘 이해하지 못해요. 경기, 팀 일정, 취미 또는 목표에 대해 이야기해 볼까요?'
      : 'The offline dialogue system does not understand that topic yet. We can discuss racing, schedules, hobbies or goals.';

    response.translation =
      '기본 대화 시스템에서는 아직 그 주제를 잘 이해하지 못해요. 경기, 팀 일정, 취미 또는 목표에 대해 이야기해 볼까요?';

    response.language =
      npc.language === 'ko' ? 'ko' : 'en';

    response.emotion = 'curious';

    return response;
  }
}


/* =========================================================
   19. MULTILINGUAL SPEECH SYSTEM
========================================================= */

export class NPCVoiceEngine {

  constructor(manager) {
    this.manager = manager;
    this.enabled = true;
    this.speaking = false;
    this.current = null;
    this.token = 0;
  }

  get supported() {
    return typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      'SpeechSynthesisUtterance' in window;
  }

  getVoice(locale) {
    if (!this.supported) return null;

    const voices = window.speechSynthesis.getVoices();

    return voices.find(v => v.lang === locale) ||
      voices.find(v =>
        v.lang.split('-')[0] === locale.split('-')[0]
      ) || null;
  }

  speak(response, npc) {
    this.stop();

    if (
      !this.supported ||
      !this.enabled ||
      this.manager.settings.dialogueVolume === 0
    ) return false;

    const locale =
      VOICE_LOCALES[response.language] || 'en-US';

    const voice = this.getVoice(locale);

    if (!voice) return false;

    const utterance =
      new SpeechSynthesisUtterance(response.text);

    utterance.lang = locale;
    utterance.voice = voice;

    const personality =
      NPC_PERSONALITIES[npc.personality];

    utterance.rate = personality.voiceRate;
    utterance.pitch = personality.voicePitch;

    const master = clamp(
      this.manager.settings.masterVolume ?? 100,
      0, 100
    ) / 100;

    const volume = clamp(
      this.manager.settings.dialogueVolume ?? 85,
      0, 100
    ) / 100;

    utterance.volume = master * volume;

    const token = ++this.token;

    utterance.onstart = () => {
      if (token !== this.token) return;
      this.speaking = true;
    };

    const finish = () => {
      if (token !== this.token) return;
      this.speaking = false;
      this.current = null;
    };

    utterance.onend = finish;
    utterance.onerror = finish;

    this.current = utterance;

    try {
      window.speechSynthesis.speak(utterance);
      return true;

    } catch {
      finish();
      return false;
    }
  }

  stop() {
    this.token++;
    this.speaking = false;

    if (this.current && this.supported) {
      window.speechSynthesis.cancel();
    }

    this.current = null;
  }

  dispose() {
    this.stop();
  }
}


/* =========================================================
   20. FACIAL EXPRESSION & GESTURE ENGINE

   Uses morph targets if present.
   Procedural models receive simple head/body motion.
========================================================= */

const MORPH_ALIASES = {
  mouth: ['jawOpen', 'mouthOpen', 'viseme_aa'],
  smile: ['mouthSmile', 'mouthSmileLeft', 'mouthSmileRight'],
  brow: ['browInnerUp', 'browOuterUpLeft', 'browOuterUpRight']
};


export class NPCFacialAnimator {

  constructor(actor) {
    this.actor = actor;
    this.rig = null;
    this.targets = {};
    this.previousMorphs = new Map();
    this.rotations = new Map();
    this.time = 0;
  }

  refresh() {
    if (this.rig === this.actor.rig) return;

    this.restore();

    this.rig = this.actor.rig;
    this.targets = {};

    this.rig?.root?.traverse(object => {
      if (
        !object.morphTargetDictionary ||
        !object.morphTargetInfluences
      ) return;

      for (const [group, aliases] of Object.entries(
        MORPH_ALIASES
      )) {
        this.targets[group] ||= [];

        for (const name of aliases) {
          const index =
            object.morphTargetDictionary[name];

          if (Number.isInteger(index)) {
            this.targets[group].push({
              object, index
            });
          }
        }
      }
    });
  }

  morph(group, value) {
    for (const target of this.targets[group] || []) {
      const { object, index } = target;

      if (!this.previousMorphs.has(object)) {
        this.previousMorphs.set(object, new Map());
      }

      const saved = this.previousMorphs.get(object);

      if (!saved.has(index)) {
        saved.set(
          index,
          object.morphTargetInfluences[index]
        );
      }

      object.morphTargetInfluences[index] =
        clamp(value, 0, 1);
    }
  }

  rotate(object, x = 0, y = 0, z = 0) {
    if (!object) return;

    if (!this.rotations.has(object)) {
      this.rotations.set(
        object,
        object.rotation.clone()
      );
    }

    object.rotation.x += x;
    object.rotation.y += y;
    object.rotation.z += z;
  }

  update(dt, options = {}) {
    this.refresh();
    this.time += dt;

    const talking = Boolean(options.talking);

    const emotion = options.emotion || 'neutral';
    const gesture = options.gesture || 'talk';

    const strength = clamp(
      options.strength ?? 0.6, 0, 1
    );

    const motion = options.reducedMotion ? 0.3 : 1;

    const mouth = talking
      ? 0.10 + Math.abs(
          Math.sin(this.time * 14)
        ) * 0.45
      : 0;

    this.morph('mouth', mouth);

    this.morph(
      'smile',
      ['happy', 'excited'].includes(emotion)
        ? 0.45 : 0
    );

    this.morph(
      'brow',
      ['curious', 'surprised'].includes(emotion)
        ? 0.25 : 0
    );

    const head = this.rig?.head;

    const nod = talking
      ? Math.sin(this.time * 3) * 0.035
      : Math.sin(this.time * 1.5) * 0.012;

    this.rotate(head, nod * motion, 0, 0);

    /*
       Fallback arm gestures.
       Detailed GLB gestures can be added as clips.
    */

    if (this.rig?.type === 'procedural' && talking) {
      const arm = this.rig.limbs?.[1];

      if (arm) {
        const wave = Math.sin(this.time * 4);

        this.rotate(
          arm.arm,
          gesture === 'wave'
            ? -0.55 * strength * motion
            : -0.16 * strength * motion,
          0,
          wave * 0.10 * strength * motion
        );

        this.rotate(
          arm.elbow,
          -0.18 * strength * motion
        );
      }
    }
  }

  restore() {
    for (const [object, rotation] of this.rotations) {
      object.rotation.copy(rotation);
    }

    this.rotations.clear();

    for (const [object, values] of this.previousMorphs) {
      for (const [index, value] of values) {
        object.morphTargetInfluences[index] = value;
      }
    }

    this.previousMorphs.clear();
  }

  dispose() {
    this.restore();
    this.targets = {};
  }
}


/* =========================================================
   21. INDIVIDUAL NPC CONTROLLER
========================================================= */

export class BWPNPC {

  constructor(manager, options = {}) {
    this.manager = manager;
    this.world = manager.world;

    this.id = String(options.id);
    this.role = normalizeRole(options.role);
    this.country = normalizeCountry(options.country);

    this.name = safeText(
      options.name || 'NPC', 40
    );

    this.language =
      options.language ||
      NPC_LANGUAGES[this.country] ||
      'en';

    this.personality =
      Object.hasOwn(NPC_PERSONALITIES, options.personality)
        ? options.personality
        : choose(
            Object.keys(NPC_PERSONALITIES),
            manager.random
          );

    this.emotion = 'neutral';
    this.emotionUntil = 0;

    this.personalGoal = safeText(
      options.personalGoal ||
      choose([
        '시즌 기록 향상',
        '팀 활동 참여',
        '다양한 대회 경험',
        '새로운 코스 경험',
        '동료와 협력'
      ], manager.random),
      100
    );

    this.raceAthlete =
      Boolean(options.raceAthlete);

    this.profile = {
      id: this.id,
      name: this.name,
      country: this.country,
      season: options.season || manager.season,
      gender: options.gender || 'male',
      bib: options.bib ?? 0,
      outfit: this.raceAthlete ? 'race' : 'casual'
    };

    this.relationship = new NPCRelationship(
      options.relationship
    );

    this.memory = new NPCMemory();

    this.socialLinks = {};

    this.schedule = NPC_SCHEDULES[this.role];
    this.scheduleIndex = -1;

    this.activity = '대기 중';

    this.locationId =
      options.locationId || 'athlete-village';

    this.destination = null;
    this.route = [];
    this.routeIndex = 0;
    this.nextPlanAt = 0;

    this.speed = 0;
    this.heading = 0;
    this.gait = 'idle';

    this.lod = 'near';
    this.distanceToViewer = 0;
    this.updateAccumulator = 0;

    this.conversationUntil = 0;
    this.nextInitiativeAt = manager.random() * 30;

    this.disposed = false;

    this.walkingSpeed =
      NPC_CONFIG.walkingSpeed *
      (0.9 + manager.random() * 0.2);

    this.spawnOffset = new THREE.Vector3(
      (manager.random() - 0.5) * 5,
      0,
      (manager.random() - 0.5) * 5
    );

    const spawn = validPosition(options.position)
      ? vec(options.position)
      : manager.getLocationPosition(
          this.locationId,
          this.spawnOffset
        );

    this.actor = createAIPlayer({
      api: manager.api,
      world: manager.world,
      scene: manager.scene,
      settings: manager.settings,
      profile: this.profile,
      equipment: options.equipment || {},
      position: spawn,
      mode: this.raceAthlete ? 'race' : 'free-life',
      loadAssets: options.loadAssets === true
    });

    this.model = this.actor.model;
    this.root = this.model;
    this.position = this.actor.position;

    this.nameplate = createNameplate(
      this.profile, this.role
    );

    if (this.nameplate) {
      this.model.add(this.nameplate);
    }

    this.face = new NPCFacialAnimator(this.actor);

    this.model.userData.npcId = this.id;
    this.model.userData.npcRole = this.role;
  }

  setEmotion(emotion, duration = 8) {
    this.emotion =
      Object.hasOwn(NPC_EMOTIONS, emotion)
        ? emotion : 'neutral';

    this.emotionUntil =
      this.manager.elapsed + duration;
  }

  getScheduleEntry(hour) {
    const time = normalizeHour(hour);

    let index = 0;

    for (let i = 0; i < this.schedule.length; i++) {
      if (time >= this.schedule[i][0]) index = i;
    }

    const [startHour, locationId, activity] =
      this.schedule[index];

    return { index, startHour, locationId, activity };
  }

  updateSchedule(hour) {
    if (this.raceAthlete) return;

    const entry = this.getScheduleEntry(hour);

    if (entry.index === this.scheduleIndex) return;

    this.scheduleIndex = entry.index;
    this.activity = entry.activity;

    this.goTo(entry.locationId);
  }

  goTo(locationId) {
    if (this.disposed || this.raceAthlete) {
      return false;
    }

    this.locationId = locationId;

    this.destination =
      this.manager.getLocationPosition(
        locationId,
        this.spawnOffset
      );

    this.route = [];
    this.routeIndex = 0;
    this.nextPlanAt = 0;

    return Boolean(this.destination);
  }

  planRoute() {
    if (!this.destination) return false;

    this.route =
      this.manager.navigation.findPath(
        this.position, this.destination
      );

    this.routeIndex = 0;

    this.nextPlanAt =
      this.manager.elapsed + NPC_CONFIG.navigationRetry;

    return this.route.length > 0;
  }

  hasArrived() {
    return !this.destination ||
      horizontalDistance(
        this.position, this.destination
      ) < NPC_CONFIG.arrivalDistance;
  }

  facePosition(position, dt = 0) {
    if (!validPosition(position)) return;

    const dx = position.x - this.position.x;
    const dz = position.z - this.position.z;

    if (Math.hypot(dx, dz) < 0.01) return;

    const target = Math.atan2(dx, dz);

    this.heading = dt > 0
      ? dampAngle(this.heading, target, dt)
      : target;

    this.model.rotation.y = this.heading;
    this.actor.heading = this.heading;
  }

  updateLOD(viewerPosition) {
    this.distanceToViewer = validPosition(viewerPosition)
      ? this.position.distanceTo(viewerPosition)
      : 0;

    const d = this.distanceToViewer;

    this.lod =
      d <= NPC_CONFIG.nearDistance ? 'near' :
      d <= NPC_CONFIG.mediumDistance ? 'medium' :
      d <= NPC_CONFIG.hiddenDistance ? 'far' :
      'hidden';

    const participating =
      this.manager.isParticipant(this.id);

    const visible =
      this.raceAthlete ||
      participating ||
      this.lod !== 'hidden';

    this.actor.setVisible(visible);

    if (this.nameplate) {
      this.nameplate.visible =
        visible &&
        this.manager.showNameplates &&
        !participating &&
        d <= NPC_CONFIG.nameplateDistance;
    }
  }

  getUpdateInterval() {
    if (this.manager.isParticipant(this.id)) {
      return 0;
    }

    return {
      near: 0,
      medium: NPC_CONFIG.mediumInterval,
      far: NPC_CONFIG.farInterval,
      hidden: NPC_CONFIG.hiddenInterval
    }[this.lod];
  }

  move(dt) {
    if (
      this.manager.isParticipant(this.id) ||
      this.manager.elapsed < this.conversationUntil
    ) {
      this.speed = 0;
      this.gait = 'idle';
      return;
    }

    if (this.hasArrived()) {
      this.speed = 0;
      this.gait = 'idle';
      return;
    }

    if (this.routeIndex >= this.route.length) {
      this.speed = 0;
      this.gait = 'idle';

      if (this.manager.elapsed >= this.nextPlanAt) {
        this.manager.requestRoute(this);
      }

      return;
    }

    const waypoint = this.route[this.routeIndex];

    const distance = horizontalDistance(
      this.position, waypoint
    );

    if (distance < NPC_CONFIG.arrivalDistance) {
      this.routeIndex++;
      return;
    }

    const direction = waypoint.clone().sub(this.position);

    direction.y = 0;
    direction.normalize();

    const running =
      this.role === 'athlete' &&
      horizontalDistance(
        this.position, this.destination
      ) > 90 &&
      this.scheduleIndex % 3 === 2;

    this.speed = damp(
      this.speed,
      running
        ? NPC_CONFIG.runningSpeed
        : this.walkingSpeed,
      6, dt
    );

    const step = Math.min(distance, this.speed * dt);

    const desired = this.position.clone()
      .addScaledVector(direction, step);

    const next =
      this.manager.navigation.resolveMovement(
        this.position, desired
      );

    if (
      step > 0.02 &&
      horizontalDistance(next, this.position) < 0.005
    ) {
      this.route = [];
      this.routeIndex = 0;
      this.nextPlanAt = this.manager.elapsed + 1;

      this.speed = 0;
      this.gait = 'idle';

      return;
    }

    this.facePosition(waypoint, dt);
    this.position.copy(next);

    this.gait = running ? 'run' : 'walk';
  }

  syncAnimation(dt) {
    this.face.restore();

    this.actor.heading = this.heading;
    this.actor.speed = this.speed;
    this.actor.gait = this.gait;

    this.actor.sprinting =
      this.gait === 'run';

    if (
      this.lod === 'hidden' &&
      !this.manager.isParticipant(this.id)
    ) return;

    /*
       Substeps prevent slow animation when
       distance-based updates accumulate.
    */

    let remaining = Math.min(dt, 0.4);

    if (remaining === 0) {
      this.actor.updateAnimation(0);
    }

    while (remaining > 0.00001) {
      const step = Math.min(remaining, 0.1);
      this.actor.updateAnimation(step);
      remaining -= step;
    }
  }

  update(dt, frame = {}) {
    if (this.disposed || this.raceAthlete) return;

    if (this.manager.elapsed >= this.emotionUntil) {
      this.emotion = 'neutral';
    }

    this.updateLOD(frame.viewerPosition);

    this.updateAccumulator += dt;

    if (
      this.updateAccumulator < this.getUpdateInterval()
    ) return;

    const animationDelta = Math.min(
      this.updateAccumulator, 1.2
    );

    let delta = animationDelta;

    this.updateAccumulator = 0;

    if (!this.manager.isParticipant(this.id)) {
      this.updateSchedule(frame.hour);
    }

    while (delta > 0.00001) {
      const step = Math.min(delta, 0.1);
      this.move(step);
      delta -= step;
    }

    this.syncAnimation(animationDelta);
  }

  updateRace(state, dt, viewerPosition) {
    if (this.disposed || !this.raceAthlete) return;

    this.face.restore();

    this.actor.updateRace(state, dt);

    this.speed = this.actor.speed;
    this.heading = this.actor.heading;

    this.updateLOD(viewerPosition);
  }

  getDialogue(topic = 'greeting') {
    return this.manager.dialogue.build(this, topic);
  }

  getDialogueOptions() {
    return this.manager.dialogue.getOptions(this);
  }

  respond(topic) {
    return this.manager.recordResponse(
      this,
      this.getDialogue(topic)
    );
  }

  beginConversation(playerPosition) {
    this.speed = 0;
    this.gait = 'idle';
    this.conversationUntil = this.manager.elapsed + 30;

    this.facePosition(playerPosition);
    this.syncAnimation(0);

    return this.respond('greeting');
  }

  endConversation() {
    this.conversationUntil = 0;
    this.face.restore();
  }

  getState() {
    return {
      id: this.id,
      name: this.name,
      role: this.role,
      country: this.country,
      language: this.language,

      personality: this.personality,
      emotion: this.emotion,
      personalGoal: this.personalGoal,

      raceAthlete: this.raceAthlete,
      profile: { ...this.profile },

      locationId: this.locationId,
      activity: this.activity,

      position: plain(this.position),
      heading: this.heading,

      relationship: this.relationship.getState(),
      memory: this.memory.getState(),

      socialLinks: { ...this.socialLinks },

      equipment: this.actor.getEquipment()
    };
  }

  restoreState(state = {}) {
    if (validPosition(state.position)) {
      const position = this.raceAthlete
        ? vec(state.position)
        : this.manager.navigation.nearestWalkable(
            state.position
          );

      if (position) this.actor.teleport(position);
    }

    if (Number.isFinite(state.heading)) {
      this.heading = state.heading;
      this.model.rotation.y = this.heading;
      this.actor.heading = this.heading;
    }

    if (Object.hasOwn(
      NPC_PERSONALITIES, state.personality
    )) {
      this.personality = state.personality;
    }

    this.personalGoal = safeText(
      state.personalGoal || this.personalGoal, 100
    );

    this.relationship.restoreState(
      state.relationship || {}
    );

    this.memory.restoreState(
      state.memory || {}
    );

    this.socialLinks = Object.fromEntries(
      Object.entries(state.socialLinks || {})
        .slice(0, NPC_CONFIG.maxNPCs)
        .filter(([id]) =>
          !['__proto__', 'constructor', 'prototype']
            .includes(id)
        )
        .map(([id, value]) => [
          id, clamp(value, 0, 100)
        ])
    );

    this.scheduleIndex = -1;
    this.route = [];
    this.routeIndex = 0;
    this.nextPlanAt = 0;
    this.speed = 0;
    this.gait = 'idle';

    return true;
  }

  dispose() {
    if (this.disposed) return;

    this.disposed = true;

    this.face.dispose();

    if (this.nameplate) {
      this.nameplate.removeFromParent();
      this.nameplate.material.map?.dispose();
      this.nameplate.material.dispose();
    }

    this.actor.dispose();
    this.route = [];
    this.nameplate = null;
  }
}


/* =========================================================
   22. CINEMATIC DIALOGUE CAMERA

   Overrides the rendered camera after the ordinary
   camera controller update.
========================================================= */

export class NPCCinematicCamera {

  constructor(manager) {
    this.manager = manager;
    this.active = false;
    this.previousState = null;

    this.shot = 'two-shot';
    this.timer = 0;

    this.position = new THREE.Vector3();
    this.lookAt = new THREE.Vector3();

    this.matrix = new THREE.Matrix4();
    this.quaternion = new THREE.Quaternion();

    this.up = new THREE.Vector3(0, 1, 0);
  }

  get controller() {
    return this.manager.cameraController;
  }

  get camera() {
    return this.controller?.camera ||
      this.manager.camera ||
      null;
  }

  start() {
    if (this.active || !this.camera) return false;

    const camera = this.camera;

    this.previousState = {
      controller: this.controller?.getState?.() || null,
      position: camera.position.clone(),
      quaternion: camera.quaternion.clone(),
      fov: camera.fov
    };

    /*
       Leaving first-person restores player visibility.
    */

    this.controller?.setMode?.('third');

    this.active = true;
    this.timer = 0;
    this.shot = 'two-shot';

    return true;
  }

  setShot(shot) {
    const choices = [
      'two-shot', 'speaker', 'shoulder', 'group'
    ];

    if (!choices.includes(shot)) return false;

    this.shot = shot;
    this.timer = 0;

    return true;
  }

  cycleShot() {
    const choices = [
      'two-shot', 'speaker', 'shoulder', 'group'
    ];

    this.setShot(
      choices[(choices.indexOf(this.shot) + 1) %
        choices.length]
    );

    return this.shot;
  }

  update(dt, session) {
    if (!this.active || !this.camera || !session) return;

    if (session.channel !== 'face') return;

    const npc = this.manager.getNPC(session.speakerId);

    const player = this.manager.player;

    if (!npc || !player) return;

    const playerHead =
      player.getHeadPosition?.() ||
      player.position.clone().add(
        new THREE.Vector3(0, 1.6, 0)
      );

    const npcHead =
      npc.actor.getHeadPosition();

    const center = playerHead.clone()
      .add(npcHead).multiplyScalar(0.5);

    const axis = npcHead.clone().sub(playerHead);

    axis.y = 0;

    if (axis.lengthSq() < 0.0001) {
      axis.set(0, 0, 1);
    }

    axis.normalize();

    const side = new THREE.Vector3(
      axis.z, 0, -axis.x
    );

    let fov = 48;

    switch (this.shot) {

      case 'speaker':

        this.position.copy(npcHead)
          .addScaledVector(axis, -2.2)
          .addScaledVector(side, 0.65);

        this.position.y += 0.15;
        this.lookAt.copy(npcHead);
        this.lookAt.y -= 0.15;

        fov = 43;
        break;

      case 'shoulder':

        this.position.copy(playerHead)
          .addScaledVector(axis, -0.6)
          .addScaledVector(side, 0.65);

        this.position.y += 0.15;

        this.lookAt.copy(npcHead);
        this.lookAt.y -= 0.18;

        fov = 50;
        break;

      case 'group': {
        const points = [
          playerHead,
          ...session.participants
            .map(id => this.manager.getNPC(id))
            .filter(Boolean)
            .map(member => member.actor.getHeadPosition())
        ];

        center.set(0, 0, 0);

        for (const point of points) {
          center.add(point);
        }

        center.multiplyScalar(1 / points.length);

        const spread = Math.max(
          1,
          ...points.map(p => p.distanceTo(center))
        );

        this.position.copy(center)
          .addScaledVector(side, spread * 2 + 3);

        this.position.y += 1.5;

        this.lookAt.copy(center);
        this.lookAt.y -= 0.35;

        fov = 58;
        break;
      }

      default:

        this.position.copy(center)
          .addScaledVector(side, 3.5);

        this.position.y += 0.35;

        this.lookAt.copy(center);
        this.lookAt.y -= 0.30;

        fov = 52;
    }

    const ground = this.manager.world
      ?.getHeightAt?.(
        this.position.x,
        this.position.z
      );

    if (Number.isFinite(ground)) {
      this.position.y = Math.max(
        this.position.y, ground + 0.5
      );
    }

    if (this.controller?.resolveCameraCollision) {
      this.position.copy(
        this.controller.resolveCameraCollision(
          this.lookAt,
          this.position
        )
      );
    }

    const camera = this.camera;

    const alpha = this.manager.settings.reducedMotion
      ? 1
      : 1 - Math.exp(
          -NPC_CONFIG.cameraSmoothing * dt
        );

    camera.position.lerp(this.position, alpha);

    this.matrix.lookAt(
      camera.position, this.lookAt, this.up
    );

    this.quaternion.setFromRotationMatrix(this.matrix);

    camera.quaternion.slerp(
      this.quaternion,
      this.manager.settings.reducedMotion
        ? 1
        : 1 - Math.exp(
            -NPC_CONFIG.cameraRotationSmoothing * dt
          )
    );

    camera.fov = damp(camera.fov, fov, 5, dt);

    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);

    this.timer += dt;
  }

  stop() {
    if (!this.active) return;

    this.active = false;

    const state = this.previousState;

    if (state?.controller && this.controller) {
      this.controller.restoreState(state.controller);

    } else if (state && this.camera) {
      this.camera.position.copy(state.position);
      this.camera.quaternion.copy(state.quaternion);
      this.camera.fov = state.fov;
      this.camera.updateProjectionMatrix();
    }

    this.previousState = null;
  }

  dispose() {
    this.stop();
  }
}


/* =========================================================
   23. PHONE & MESSAGE SYSTEM

   Entirely fictional in-game communications.
   Does not access real telephone or messaging services.
========================================================= */

export class NPCPhone {

  constructor(manager) {
    this.manager = manager;
    this.messages = [];
    this.calls = [];
    this.nextId = 1;
  }

  addMessage(npc, text, direction = 'incoming') {
    const message = {
      id: `message-${this.nextId++}`,
      npcId: npc.id,
      name: npc.name,
      direction,
      text: safeText(text, 600),
      time: this.manager.gameClock,
      read: direction === 'outgoing'
    };

    boundedPush(
      this.messages, message, NPC_CONFIG.maxMessages
    );

    this.manager.emit('message', message);

    return message;
  }

  sendMessage(npcId, text) {
    const npc = this.manager.getNPC(npcId);
    const value = safeText(text, NPC_CONFIG.maxInputLength);

    if (!npc || !value) return null;

    const outgoing = this.addMessage(
      npc, value, 'outgoing'
    );

    npc.memory.remember({
      type: 'message',
      topic: detectTopic(value, npc.role) || 'general',
      text: value,
      time: this.manager.gameClock
    });

    const response =
      this.manager.dialogue.freeText(npc, value);

    const incoming = this.addMessage(
      npc, response.translation, 'incoming'
    );

    npc.memory.remember({
      type: 'message-response',
      topic: response.topic,
      text: response.translation,
      time: this.manager.gameClock
    });

    return { outgoing, incoming };
  }

  call(npcId) {
    const npc = this.manager.getNPC(npcId);

    if (!npc || this.manager.session) return false;

    boundedPush(this.calls, {
      npcId,
      name: npc.name,
      time: this.manager.gameClock
    }, 100);

    return this.manager.startConversation(
      [npcId],
      { channel: 'phone' }
    );
  }

  hangUp() {
    if (this.manager.session?.channel === 'phone') {
      this.manager.endConversation();
    }
  }

  getMessages(npcId = null) {
    return copyData(
      npcId
        ? this.messages.filter(m => m.npcId === npcId)
        : this.messages
    );
  }

  markRead(npcId = null) {
    for (const message of this.messages) {
      if (!npcId || message.npcId === npcId) {
        message.read = true;
      }
    }
  }

  getUnreadCount() {
    return this.messages.filter(
      message => !message.read
    ).length;
  }

  getContacts() {
    return this.manager.getAllNPCs()
      .filter(npc => !npc.raceAthlete)
      .map(npc => ({
        id: npc.id,
        name: npc.name,
        country: npc.country,
        role: NPC_ROLES[npc.role].label,
        relationship: npc.relationship.value
      }));
  }

  clearHistory(npcId = null) {
    this.messages = npcId
      ? this.messages.filter(m => m.npcId !== npcId)
      : [];

    this.calls = npcId
      ? this.calls.filter(c => c.npcId !== npcId)
      : [];
  }

  getState() {
    return copyData({
      messages: this.messages,
      calls: this.calls,
      nextId: this.nextId
    });
  }

  restoreState(data = {}) {
    this.messages = Array.isArray(data.messages)
      ? data.messages.slice(-NPC_CONFIG.maxMessages)
      : [];

    this.calls = Array.isArray(data.calls)
      ? data.calls.slice(-100)
      : [];

    this.nextId = Math.max(
      1, Math.floor(Number(data.nextId) || 1)
    );
  }
}


/* =========================================================
   24. APPOINTMENT SYSTEM
========================================================= */

const APPOINTMENT_TYPES = Object.freeze({
  meal: {
    title: '팀 식사',
    locationId: 'restaurant'
  },

  meeting: {
    title: '팀 회의',
    locationId: 'team-office'
  },

  leisure: {
    title: '팀 여가 활동',
    locationId: 'athlete-village'
  },

  analysis: {
    title: '경기 기록 확인',
    locationId: 'science'
  },

  interview: {
    title: '기자 인터뷰',
    locationId: 'media-center'
  },

  equipment: {
    title: '스키 장비 상담',
    locationId: 'service'
  }
});


export class NPCAppointments {

  constructor(manager) {
    this.manager = manager;
    this.items = [];
    this.nextId = 1;
  }

  create(npcIds, type, options = {}) {
    const definition = APPOINTMENT_TYPES[type];

    if (!definition) return null;

    const participants = [...new Set(npcIds)]
      .filter(id => this.manager.getNPC(id))
      .slice(0, NPC_CONFIG.maxGroupSize);

    if (!participants.length) return null;

    const dueAt = Number.isFinite(options.dueAt)
      ? Math.max(
          this.manager.gameClock + 0.1,
          options.dueAt
        )
      : this.manager.gameClock + 1;

    const appointment = {
      id: `appointment-${this.nextId++}`,
      type,
      title: definition.title,
      locationId: definition.locationId,
      participants,
      createdAt: this.manager.gameClock,
      dueAt,
      status: 'scheduled'
    };

    boundedPush(
      this.items,
      appointment,
      NPC_CONFIG.maxAppointments
    );

    this.manager.emit(
      'appointment-created',
      appointment
    );

    return copyData(appointment);
  }

  update() {
    const time = this.manager.gameClock;

    for (const item of this.items) {
      if (
        item.status === 'scheduled' &&
        time >= item.dueAt
      ) {
        item.status = 'due';

        for (const id of item.participants) {
          const npc = this.manager.getNPC(id);

          if (npc && !npc.raceAthlete) {
            npc.goTo(item.locationId);
          }
        }

        this.manager.emit('appointment-due', item);
      }
    }
  }

  complete(id) {
    const item = this.items.find(a => a.id === id);

    if (!item || item.status !== 'due') {
      return false;
    }

    const playerPosition =
      this.manager.getPlayerPosition();

    if (!validPosition(playerPosition)) return false;

    const location =
      this.manager.getLocationPosition(item.locationId);

    if (
      horizontalDistance(playerPosition, location) > 8
    ) return false;

    const arrived = item.participants.every(npcId => {
      const npc = this.manager.getNPC(npcId);

      return npc &&
        horizontalDistance(npc.position, location) <= 10;
    });

    if (!arrived) return false;

    item.status = 'completed';

    for (const npcId of item.participants) {
      const npc = this.manager.getNPC(npcId);

      npc?.memory.remember({
        type: 'appointment',
        topic: item.type,
        text: item.title,
        time: this.manager.gameClock
      });

      if (npc) {
        npc.scheduleIndex = -1;
      }
    }

    this.manager.emit('appointment-completed', item);

    return true;
  }

  cancel(id) {
    const item = this.items.find(a => a.id === id);

    if (
      !item ||
      !['scheduled', 'due'].includes(item.status)
    ) return false;

    item.status = 'cancelled';

    for (const npcId of item.participants) {
      const npc = this.manager.getNPC(npcId);
      if (npc) npc.scheduleIndex = -1;
    }

    this.manager.emit('appointment-cancelled', item);

    return true;
  }

  list() {
    return copyData(this.items);
  }

  getState() {
    return copyData({
      items: this.items,
      nextId: this.nextId
    });
  }

  restoreState(data = {}) {
    this.items = Array.isArray(data.items)
      ? data.items
          .filter(item =>
            item &&
            Object.hasOwn(APPOINTMENT_TYPES, item.type) &&
            Array.isArray(item.participants) &&
            Number.isFinite(item.dueAt)
          )
          .slice(-NPC_CONFIG.maxAppointments)
      : [];

    this.nextId = Math.max(
      1, Math.floor(Number(data.nextId) || 1)
    );
  }
}


/* =========================================================
   25. OPTIONAL AI SERVER BRIDGE

   Inject a server-side dialogue adapter.
   No API key or automatic network connection.

   The adapter must enforce appropriate content
   safeguards and must return dialogue text only.
========================================================= */

export class NPCAIBridge {

  constructor(options = {}) {
    this.responder =
      typeof options.aiResponder === 'function'
        ? options.aiResponder : null;

    this.enabled =
      options.aiEnabled === true &&
      Boolean(this.responder);

    this.includeMemory =
      options.aiIncludeMemory === true;
  }

  setResponder(responder) {
    this.responder =
      typeof responder === 'function'
        ? responder : null;

    if (!this.responder) this.enabled = false;
  }

  setEnabled(enabled) {
    this.enabled =
      Boolean(enabled) && Boolean(this.responder);
  }

  async request(npc, text, context) {
    if (!this.enabled || !this.responder) return null;

    const controller = new AbortController();

    let timer;

    const timeout = new Promise(resolve => {
      timer = setTimeout(() => {
        controller.abort();
        resolve(null);
      }, NPC_CONFIG.aiTimeout);
    });

    /*
       No account details, precise real location,
       credentials or real player identity are needed.
    */

    const payload = {
      message: safeText(text, NPC_CONFIG.maxInputLength),

      npc: {
        id: npc.id,
        role: npc.role,
        country: npc.country,
        personality: npc.personality,
        emotion: npc.emotion,
        language: npc.language
      },

      gameContext: {
        season: context.season,
        hour: context.hour,
        lastRank: context.lastRank ?? null
      },

      memory: this.includeMemory
        ? npc.memory.recall(null, 6)
        : []
    };

    try {
      const result = await Promise.race([
        Promise.resolve().then(() =>
          this.responder(payload, {
            signal: controller.signal
          })
        ),
        timeout
      ]);

      if (
        !result ||
        typeof result.text !== 'string' ||
        typeof result.translation !== 'string'
      ) return null;

      const language = Object.hasOwn(
        VOICE_LOCALES, result.language
      )
        ? result.language
        : 'ko';

      const response = {
        text: safeText(result.text, 600),
        translation: safeText(result.translation, 600),
        language,

        emotion: Object.hasOwn(
          NPC_EMOTIONS, result.emotion
        )
          ? result.emotion : 'neutral',

        gesture: ['talk', 'nod', 'wave'].includes(
          result.gesture
        )
          ? result.gesture : 'talk',

        source: 'ai-server'
      };

      return response.text && response.translation
        ? response : null;

    } catch {
      return null;

    } finally {
      clearTimeout(timer);
      controller.abort();
    }
  }
}


/* =========================================================
   26. 3D SUBTITLE OVERLAY

   Scene stays visible.
   Uses an unobtrusive HTML overlay rather than a modal.
========================================================= */

export class NPCDialogueOverlay {

  constructor(manager) {
    this.manager = manager;
    this.element = null;
    this.input = null;
    this.choices = null;
    this.subtitle = null;
    this.translation = null;
    this.heading = null;
    this.status = null;
    this.sendButton = null;
  }

  create() {
    if (this.element) return;

    const root = document.createElement('section');

    root.id = 'bwp-cinematic-dialogue';

    root.setAttribute('aria-label', '3D NPC 대화');

    Object.assign(root.style, {
      position: 'absolute',
      left: '50%',
      bottom: 'max(14px, env(safe-area-inset-bottom))',
      transform: 'translateX(-50%)',
      width: 'min(94%, 840px)',
      maxHeight: '46%',
      overflowY: 'auto',
      zIndex: '80',
      boxSizing: 'border-box',
      padding: '14px',
      border: '1px solid #6c91b3',
      borderRadius: '12px',
      background: 'rgba(10, 24, 40, 0.91)',
      color: '#f4f8fc',
      fontFamily: 'system-ui, sans-serif',
      pointerEvents: 'auto'
    });

    root.hidden = true;

    const heading = document.createElement('strong');

    heading.style.color = '#91caff';

    const subtitle = document.createElement('p');

    subtitle.style.fontSize = '16px';
    subtitle.style.margin = '9px 0 4px';

    subtitle.setAttribute('aria-live', 'polite');

    const translation = document.createElement('p');

    translation.style.color = '#bbccdc';
    translation.style.fontSize = '14px';
    translation.style.margin = '4px 0 10px';

    const status = document.createElement('small');

    status.style.display = 'block';
    status.style.color = '#9fb7cb';

    const choices = document.createElement('div');

    Object.assign(choices.style, {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '6px',
      maxHeight: '100px',
      overflowY: 'auto',
      margin: '10px 0'
    });

    const form = document.createElement('form');

    Object.assign(form.style, {
      display: 'flex',
      gap: '8px',
      flexWrap: 'wrap'
    });

    const input = document.createElement('input');

    input.type = 'text';
    input.maxLength = NPC_CONFIG.maxInputLength;
    input.placeholder = '대화 내용을 직접 입력하세요.';
    input.autocomplete = 'off';

    input.setAttribute('aria-label', '자유 대화 입력');

    Object.assign(input.style, {
      flex: '1',
      minWidth: '140px',
      padding: '8px',
      background: '#243b52',
      color: '#fff',
      border: '1px solid #63839c',
      borderRadius: '6px'
    });

    const send = this.button('전송');

    send.type = 'submit';

    form.addEventListener('submit', async event => {
      event.preventDefault();

      const text = input.value.trim();

      if (!text) return;

      input.value = '';

      await this.manager.sendFreeText(text);
    });

    const cameraButton = this.button('카메라 변경');

    cameraButton.addEventListener('click', () => {
      this.manager.cinematic.cycleShot();
    });

    const exit = this.button('대화 종료');

    exit.addEventListener('click', () => {
      this.manager.endConversation();
    });

    form.append(input, send, cameraButton, exit);

    /*
       Prevent dialogue typing from reaching global
       ski and movement keyboard handlers.
    */

    for (const eventName of [
      'keydown', 'keyup', 'pointerdown', 'pointerup'
    ]) {
      root.addEventListener(eventName, event => {
        event.stopPropagation();
      });
    }

    root.append(
      heading, subtitle, translation,
      status, choices, form
    );

    const parent =
      this.manager.api?.dom?.viewport ||
      document.getElementById('viewport') ||
      document.getElementById('screen-world');

    if (parent) {
      parent.append(root);

    } else {
      root.style.position = 'fixed';
      document.body.append(root);
    }

    this.element = root;
    this.heading = heading;
    this.subtitle = subtitle;
    this.translation = translation;
    this.status = status;
    this.choices = choices;
    this.input = input;
    this.sendButton = send;
  }

  button(text) {
    const button = document.createElement('button');

    button.type = 'button';
    button.textContent = text;

    Object.assign(button.style, {
      border: '1px solid #5f829f',
      borderRadius: '6px',
      background: '#243b52',
      color: '#ffffff',
      padding: '7px 10px',
      cursor: 'pointer',
      fontSize: '12px'
    });

    return button;
  }

  render(response) {
    this.create();

    this.element.hidden = false;

    this.heading.textContent =
      `${response.name} · ${response.country} · ${response.roleLabel}`;

    this.subtitle.textContent = response.text;

    this.translation.textContent =
      response.language === 'ko'
        ? ''
        : response.translation;

    this.status.textContent =
      `${NPC_EMOTIONS[response.emotion] || '평온함'} · ` +
      `${response.relationship.level}`;

    this.choices.replaceChildren();

    for (const option of response.options || []) {
      const button = this.button(option.label);

      button.addEventListener('click', () => {
        this.manager.respond(option.id);
      });

      this.choices.append(button);
    }
  }

  setBusy(busy) {
    if (!this.element) return;

    this.input.disabled = busy;
    this.sendButton.disabled = busy;

    for (const button of this.choices.querySelectorAll(
      'button'
    )) {
      button.disabled = busy;
    }

    if (busy) {
      this.status.textContent = '답변 처리 중';
    }
  }

  hide() {
    if (this.element) this.element.hidden = true;

    if (this.input) {
      this.input.value = '';
      this.input.blur();
    }
  }

  dispose() {
    this.element?.remove();
    this.element = null;
  }
}


/* =========================================================
   27. MAIN NPC MANAGER
========================================================= */

export class BWPNPCManager {

  constructor(options = {}) {
    this.api = options.api || null;

    this.world = options.world || null;

    this.scene =
      options.scene ||
      this.world?.scene ||
      null;

    this.player = options.player || null;

    this.cameraController =
      options.cameraController || null;

    this.camera =
      options.camera ||
      this.cameraController?.camera ||
      null;

    this.inputController =
      options.inputController || null;

    this.settings = {
      ...(this.api?.getSettings?.() || {}),
      ...(options.settings || {})
    };

    this.season = options.season || '2026-2027';
    this.country = normalizeCountry(options.country);

    this.seed = options.seed ?? 2027;

    this.random = seededRandom(this.seed);

    this.navigation = new NPCNavigation(this.world);

    this.npcs = new Map();
    this.routeQueue = new Set();

    this.elapsed = 0;
    this.hour = normalizeHour(this.world?.hour ?? 10);

    this.gameClock = this.hour;
    this.previousHour = this.hour;

    this.nextId = 1;
    this.sessionId = 0;

    this.session = null;
    this.activeConversation = null;

    this.showNameplates = true;

    this.autoInitiative =
      options.autoInitiative !== false;

    this.pendingInitiative = null;
    this.nextInitiativeAt = 0;

    this.history = [];

    this.careerContext = {
      seasonGoal: '',
      lastRank: null,
      lastEvent: null
    };

    this.dialogue = new NPCDialogueEngine(this);
    this.voice = new NPCVoiceEngine(this);
    this.cinematic = new NPCCinematicCamera(this);
    this.phone = new NPCPhone(this);
    this.appointments = new NPCAppointments(this);
    this.ai = new NPCAIBridge(options);
    this.overlay = new NPCDialogueOverlay(this);

    this.playerFace = this.player
      ? new NPCFacialAnimator(this.player)
      : null;

    this.initialized = false;
    this.disposed = false;

    this.aborter = new AbortController();

    this.population = Math.round(
      clamp(
        options.population ??
          this.getRecommendedPopulation(),
        0,
        NPC_CONFIG.maxNPCs
      )
    );
  }


  /* =======================================================
     28. INITIALIZATION
  ======================================================= */

  getRecommendedPopulation() {
    const quality = String(
      this.settings.graphics || 'AUTO'
    ).toUpperCase();

    return NPC_QUALITY[quality] ??
      NPC_QUALITY.AUTO;
  }

  initialize(options = {}) {
    if (this.initialized) return this;

    if (this.disposed) {
      throw new Error('종료된 NPC 매니저입니다.');
    }

    this.initialized = true;

    if (options.spawnDefault !== false) {
      this.spawnDefaultPopulation();
    }

    const signal = this.aborter.signal;

    document.addEventListener(
      'bwp:settingschange',
      event => this.applySettings(event.detail || {}),
      { signal }
    );

    document.addEventListener(
      'bwp:screenchange',
      event => {
        if (event.detail?.current !== 'world') {
          this.endConversation();
        }
      },
      { signal }
    );

    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) this.voice.stop();
      },
      { signal }
    );

    document.addEventListener(
      'keydown',
      event => {
        if (
          this.session &&
          event.code === 'Escape'
        ) {
          event.preventDefault();
          this.endConversation();
        }
      },
      { signal }
    );

    return this;
  }


  /* =======================================================
     29. LOCATION MANAGEMENT
  ======================================================= */

  getLocationPosition(id, offset = null) {
    let position =
      this.world?.getLocation?.(id)?.position;

    if (!validPosition(position)) {
      position = this.world?.getSpawn?.(id);
    }

    const point = validPosition(position)
      ? vec(position)
      : new THREE.Vector3(0, 0.1, 0);

    if (offset) point.add(offset);

    return this.navigation.nearestWalkable(point) ||
      this.navigation.nearestWalkable(
        new THREE.Vector3(0, 0.1, 0)
      ) || point;
  }

  createNPC(options = {}) {
    if (
      this.disposed ||
      this.npcs.size >= NPC_CONFIG.maxNPCs
    ) return null;

    const id = String(
      options.id || `npc-${this.nextId++}`
    );

    if (this.npcs.has(id)) {
      return this.npcs.get(id);
    }

    const npc = new BWPNPC(this, {
      ...options, id
    });

    this.npcs.set(id, npc);

    this.emit('spawn', {
      id,
      role: npc.role,
      name: npc.name
    });

    return npc;
  }


  /* =======================================================
     30. DEFAULT VILLAGE POPULATION
  ======================================================= */

  spawnDefaultPopulation() {
    const staff = [
      ['headCoach', '정민호 감독', 'KOR', 'team-office'],
      ['coach', 'Alex Winter', 'NOR', 'stadium'],
      ['service', 'Erik Stone', 'SWE', 'service'],
      ['analyst', '김서현 연구원', 'KOR', 'science'],
      ['reporter', 'Lucas Media', 'FRA', 'media-center'],
      ['staff', '선수촌 안내 직원', 'KOR', 'athlete-village'],
      ['fan', '민준', 'KOR', 'stadium'],
      ['spectator', 'Oliver Snow', 'GBR', 'stadium'],
      ['sponsor', 'Daniel Reed', 'USA', 'team-office']
    ];

    const countries = [...new Set([
      this.country,
      'NOR', 'FRA', 'SWE', 'GER', 'ITA',
      'FIN', 'JPN', 'USA', 'CAN', 'AUT',
      'SUI', 'CZE', 'UKR', 'POL'
    ])];

    const staffCount = Math.min(
      staff.length,
      Math.floor(this.population * 0.65)
    );

    const athleteCount =
      this.population - staffCount;

    for (let i = 0; i < athleteCount; i++) {
      const country = countries[i % countries.length];

      const names =
        ATHLETE_NAMES[country] ||
        ATHLETE_NAMES.DEFAULT;

      const name = names[
        Math.floor(i / countries.length) % names.length
      ];

      this.createNPC({
        id: `village-athlete-${i + 1}`,
        name,
        country,
        role: 'athlete',
        gender: i % 3 === 2 ? 'female' : 'male',
        locationId: 'athlete-village'
      });
    }

    for (let i = 0; i < staffCount; i++) {
      const [role, name, country, locationId] = staff[i];

      this.createNPC({
        id: `village-staff-${i + 1}`,
        role,
        name,
        country,
        locationId
      });
    }

    this.initializeSocialLinks();

    return this.npcs.size;
  }


  /* =======================================================
     31. SOCIAL NETWORK
  ======================================================= */

  initializeSocialLinks() {
    const npcs = this.getAllNPCs();

    for (const npc of npcs) {
      for (const other of npcs) {
        if (npc.id === other.id) continue;

        if (Object.hasOwn(npc.socialLinks, other.id)) {
          continue;
        }

        npc.socialLinks[other.id] =
          npc.country === other.country
            ? 55 : 35;
      }
    }
  }

  setRival(npcId, enabled = true) {
    const npc = this.getNPC(npcId);

    if (!npc || npc.role !== 'athlete') {
      return false;
    }

    npc.relationship.rival = Boolean(enabled);

    this.emit('rival-change', {
      npcId, enabled: Boolean(enabled)
    });

    return true;
  }

  getSocialNetwork(npcId) {
    const npc = this.getNPC(npcId);

    if (!npc) return [];

    return Object.entries(npc.socialLinks)
      .map(([id, value]) => ({
        id,
        name: this.getNPC(id)?.name || id,
        value
      }))
      .sort((a, b) => b.value - a.value);
  }


  /* =======================================================
     32. RACE NPC CONNECTION
  ======================================================= */

  createRaceAthlete(options = {}) {
    return this.createNPC({
      ...options,
      id: options.id ||
        `race-athlete-${this.nextId++}`,
      role: 'athlete',
      raceAthlete: true
    });
  }

  createRaceRoster(roster = []) {
    return roster.map(entry =>
      this.createRaceAthlete(entry)
    ).filter(Boolean);
  }

  clearRaceAthletes() {
    for (const [id, npc] of this.npcs) {
      if (npc.raceAthlete) this.removeNPC(id);
    }
  }

  updateRaceAthletes(dt, states = {}, viewer = null) {
    for (const npc of this.npcs.values()) {
      if (!npc.raceAthlete) continue;

      const state = states instanceof Map
        ? states.get(npc.id)
        : Array.isArray(states)
          ? states.find(item => item.id === npc.id)
          : states[npc.id];

      if (state) {
        npc.updateRace(
          state,
          clamp(dt, 0, 0.1),
          viewer
        );
      }
    }
  }


  /* =======================================================
     33. NPC LOOKUP
  ======================================================= */

  getNPC(id) {
    return this.npcs.get(String(id)) || null;
  }

  getAllNPCs() {
    return [...this.npcs.values()];
  }

  getNPCsByRole(role) {
    return this.getAllNPCs().filter(
      npc => npc.role === role
    );
  }

  getNPCsByCountry(country) {
    const code = normalizeCountry(country);

    return this.getAllNPCs().filter(
      npc => npc.country === code
    );
  }

  getPlayerPosition() {
    return this.player?.position ||
      this.player?.model?.position ||
      null;
  }

  getNearbyNPCs(position = null, radius = 10) {
    const origin = position || this.getPlayerPosition();

    if (!validPosition(origin)) return [];

    return this.getAllNPCs()
      .filter(npc => !npc.raceAthlete)
      .map(npc => ({
        npc,
        distance: horizontalDistance(
          npc.position, origin
        )
      }))
      .filter(item => item.distance <= radius)
      .sort((a, b) => a.distance - b.distance);
  }

  getNearestNPC(position = null) {
    return this.getNearbyNPCs(
      position,
      NPC_CONFIG.interactionDistance
    )[0] || null;
  }


  /* =======================================================
     34. PATHFINDING QUEUE
  ======================================================= */

  requestRoute(npc) {
    if (!npc.disposed && npc.destination) {
      this.routeQueue.add(npc.id);
    }
  }

  processRouteQueue() {
    let budget = NPC_CONFIG.navigationBudget;

    for (const id of this.routeQueue) {
      if (budget <= 0) break;

      this.routeQueue.delete(id);

      const npc = this.getNPC(id);

      if (
        !npc ||
        npc.disposed ||
        npc.hasArrived() ||
        this.isParticipant(id)
      ) continue;

      npc.planRoute();
      budget--;
    }
  }


  /* =======================================================
     35. NPC INITIATIVE

     NPCs may offer a conversation.
     The player decides whether to accept it.
  ======================================================= */

  updateInitiative() {
    if (
      !this.autoInitiative ||
      this.session ||
      this.elapsed < this.nextInitiativeAt ||
      this.player?.isSkiing?.()
    ) return;

    const playerPosition = this.getPlayerPosition();

    if (!validPosition(playerPosition)) return;

    if (this.pendingInitiative) {
      const npc = this.getNPC(
        this.pendingInitiative.npcId
      );

      if (
        this.elapsed > this.pendingInitiative.expires ||
        !npc ||
        horizontalDistance(
          npc.position, playerPosition
        ) > NPC_CONFIG.initiativeDistance + 2
      ) {
        this.pendingInitiative = null;
      }

      return;
    }

    const candidates = this.getNearbyNPCs(
      playerPosition,
      NPC_CONFIG.initiativeDistance
    ).filter(({ npc }) =>
      this.elapsed >= npc.nextInitiativeAt &&
      NPC_PERSONALITIES[npc.personality].sociability > 0.5
    );

    if (!candidates.length) return;

    const npc = candidates[0].npc;

    npc.nextInitiativeAt =
      this.elapsed + NPC_CONFIG.initiativeCooldown;

    this.nextInitiativeAt =
      this.elapsed + 20;

    this.pendingInitiative = {
      npcId: npc.id,
      topic: NPC_ROLES[npc.role].topic,
      text: `${npc.name}이(가) 대화를 제안합니다.`,
      expires: this.elapsed + 12
    };

    this.emit(
      'initiative',
      this.pendingInitiative
    );
  }

  acceptInitiative() {
    const offer = this.pendingInitiative;

    this.pendingInitiative = null;

    if (!offer || this.elapsed > offer.expires) {
      return false;
    }

    return this.startConversation(
      [offer.npcId],
      { topic: offer.topic }
    );
  }

  declineInitiative() {
    this.pendingInitiative = null;

    this.nextInitiativeAt =
      this.elapsed + NPC_CONFIG.initiativeCooldown;
  }

  getInteractionPrompt(position = null) {
    if (this.session) return null;

    const nearby = this.getNearestNPC(position);

    if (!nearby) return null;

    return {
      npcId: nearby.npc.id,
      name: nearby.npc.name,
      role: nearby.npc.role,

      text: `F · ${nearby.npc.name}와 대화하기`,

      distance: nearby.distance
    };
  }


  /* =======================================================
     36. CONVERSATION SESSION
  ======================================================= */

  isInteractionActive() {
    return Boolean(this.session);
  }

  isParticipant(id) {
    return this.session?.channel === 'face' &&
      this.session.participants.includes(id);
  }

  startConversation(ids, options = {}) {
    if (this.disposed || this.session) return false;

    const channel = options.channel === 'phone'
      ? 'phone'
      : 'face';

    const playerPosition = this.getPlayerPosition();

    if (
      channel === 'face' &&
      (
        !validPosition(playerPosition) ||
        this.player?.isSkiing?.()
      )
    ) return false;

    const participants = [...new Set(ids)]
      .map(id => this.getNPC(id))
      .filter(npc =>
        npc &&
        !npc.raceAthlete &&
        (
          channel === 'phone' ||
          horizontalDistance(
            npc.position, playerPosition
          ) <= (
            ids.length > 1
              ? NPC_CONFIG.groupDistance
              : NPC_CONFIG.interactionDistance
          )
        )
      )
      .slice(0, NPC_CONFIG.maxGroupSize);

    if (!participants.length) return false;

    const primary = participants[0];

    this.session = {
      id: ++this.sessionId,
      channel,

      participants: participants.map(npc => npc.id),

      speakerId: primary.id,
      currentResponse: null,

      startedAt: this.elapsed,
      lineElapsed: 0,
      lineDuration: 0,

      queue: [],
      busy: false
    };

    this.activeConversation = primary.id;
    this.pendingInitiative = null;

    this.inputController?.reset?.();

    if (channel === 'face') {
      if (this.player) {
        this.player.speed = 0;
        this.player.gait = 'idle';
      }

      for (const npc of participants) {
        npc.speed = 0;
        npc.gait = 'idle';

        npc.facePosition(playerPosition);
        npc.syncAnimation(0);
      }

      this.cinematic.start();

      if (participants.length > 1) {
        this.cinematic.setShot('group');
      }
    }

    const response = this.recordResponse(
      primary,
      this.dialogue.build(
        primary,
        options.topic || 'greeting',
        { channel }
      )
    );

    this.presentResponse(response);

    this.emit('conversation-start', {
      participants: this.session.participants,
      channel
    });

    return true;
  }

  interact(id = null, playerPosition = null) {
    const npc = id
      ? this.getNPC(id)
      : this.getNearestNPC(playerPosition)?.npc;

    if (!npc) return null;

    const started = this.startConversation([npc.id]);

    return started
      ? this.session.currentResponse
      : null;
  }

  openDialogue(id = null) {
    if (this.session) return false;

    return Boolean(this.interact(id));
  }

  startGroupConversation(ids, topic = 'meeting') {
    const started = this.startConversation(
      ids,
      { topic }
    );

    if (!started) return false;

    const others = this.session.participants.slice(1);

    for (const id of others) {
      this.session.queue.push({
        npcId: id,
        topic
      });
    }

    return true;
  }


  /* =======================================================
     37. DIALOGUE HISTORY & MEMORY
  ======================================================= */

  recordResponse(npc, response) {
    const change = npc.relationship.interact(
      response.topic,
      this.elapsed
    );

    npc.setEmotion(
      response.emotion || 'neutral'
    );

    npc.memory.remember({
      type: 'npc-dialogue',
      topic: response.topic,
      text: response.translation,
      time: this.gameClock
    });

    npc.memory.setFact('lastTopic', response.topic);

    response.relationship =
      npc.relationship.getState();

    response.relationshipChange = change;

    boundedPush(this.history, {
      npcId: npc.id,
      name: npc.name,
      direction: 'npc',
      topic: response.topic,
      text: response.translation,
      source: response.source,
      time: this.gameClock
    }, NPC_CONFIG.maxHistory);

    return response;
  }

  recordPlayerText(npc, text, topic) {
    const entry = {
      npcId: npc.id,
      direction: 'player',
      topic,
      text: safeText(text, NPC_CONFIG.maxInputLength),
      time: this.gameClock
    };

    boundedPush(
      this.history,
      entry,
      NPC_CONFIG.maxHistory
    );

    npc.memory.remember({
      type: 'player-dialogue',
      topic,
      text: entry.text,
      time: entry.time
    });
  }


  /* =======================================================
     38. PRESENT DIALOGUE RESPONSE
  ======================================================= */

  presentResponse(response) {
    if (!this.session) return false;

    const npc = this.getNPC(response.npcId);

    if (!npc) return false;

    this.session.speakerId = npc.id;
    this.activeConversation = npc.id;

    this.session.currentResponse = response;
    this.session.lineElapsed = 0;

    this.session.lineDuration = clamp(
      response.text.length * 0.075,
      NPC_CONFIG.dialogueMinDuration,
      NPC_CONFIG.dialogueMaxDuration
    );

    if (this.session.channel === 'face') {
      if (this.session.participants.length > 2) {
        this.cinematic.setShot('group');

      } else {
        this.cinematic.setShot(
          response.topic === 'greeting'
            ? 'two-shot'
            : 'speaker'
        );
      }
    }

    this.overlay.render(response);

    this.voice.speak(response, npc);

    this.emit('dialogue', response);

    return true;
  }


  /* =======================================================
     39. BRANCHING DIALOGUE CHOICES
  ======================================================= */

  handleChoice(npc, choice) {
    const [category, value] = choice.split(':');

    if (category === 'goal') {
      const goals = {
        medal: '메달 획득',
        selection: '대표팀 선발',
        growth: '꾸준한 성장'
      };

      if (!Object.hasOwn(goals, value)) return null;

      const goal = goals[value];

      this.careerContext.seasonGoal = goal;

      npc.memory.setFact('seasonGoal', goal);

      this.emit('career-choice', {
        type: 'season-goal',
        value,
        goal,
        npcId: npc.id
      });

      const response = this.dialogue.build(npc, 'goal');

      response.translation =
        `좋습니다. '${goal}' 목표를 게임 커리어 시스템에 전달했습니다.`;

      response.language =
        npc.language === 'ko' ? 'ko' : 'en';

      response.text = response.language === 'ko'
        ? response.translation
        : 'Your season goal has been sent to the career system.';

      response.emotion = 'happy';

      return response;
    }

    if (category === 'appointment') {
      const item = this.appointments.create(
        [npc.id],
        value
      );

      if (!item) return null;

      const response = this.dialogue.build(
        npc, 'schedule'
      );

      response.translation =
        `${item.title} 약속이 등록됐어요. ` +
        `예정 시간은 ${formatGameTime(item.dueAt)}입니다.`;

      response.language =
        npc.language === 'ko' ? 'ko' : 'en';

      response.text = response.language === 'ko'
        ? response.translation
        : 'The in-game appointment has been scheduled.';

      response.emotion = 'happy';

      return response;
    }

    return null;
  }


  /* =======================================================
     40. SELECTED DIALOGUE
  ======================================================= */

  respond(topic) {
    const session = this.session;

    if (!session || session.busy) return null;

    const npc = this.getNPC(session.speakerId);

    if (!npc) return null;

    if (topic === 'bye') {
      this.endConversation();
      return null;
    }

    const option =
      session.currentResponse?.options?.find(
        item => item.id === topic
      );

    if (!option) return null;

    this.voice.stop();
    session.queue = [];

    let response;

    if (option.type === 'choice') {
      response = this.handleChoice(npc, topic);

    } else {
      response = this.dialogue.build(npc, topic);
    }

    if (!response) return null;

    this.recordPlayerText(
      npc,
      option.label,
      response.topic
    );

    /*
       Activity events are passed to future life.js.
       They do not claim the activity is completed.
    */

    if (['photo', 'autograph'].includes(topic)) {
      this.emit('activity-request', {
        type: topic,
        npcId: npc.id
      });
    }

    this.recordResponse(npc, response);
    this.presentResponse(response);

    return response;
  }


  /* =======================================================
     41. FREE INPUT & AI SERVER CONNECTION
  ======================================================= */

  async sendFreeText(text) {
    const session = this.session;

    if (!session || session.busy) return null;

    const value = safeText(
      text,
      NPC_CONFIG.maxInputLength
    );

    if (!value) return null;

    const npc = this.getNPC(session.speakerId);

    if (!npc) return null;

    const topic =
      detectTopic(value, npc.role) || 'general';

    this.recordPlayerText(npc, value, topic);

    this.voice.stop();

    session.busy = true;
    session.queue = [];

    this.overlay.setBusy(true);

    let response = this.dialogue.freeText(npc, value);

    try {
      const generated = await this.ai.request(
        npc,
        value,
        this.dialogue.context(npc)
      );

      if (
        this.disposed ||
        this.session?.id !== session.id
      ) return null;

      if (generated) {
        response = {
          ...response,
          ...generated
        };
      }

      this.recordResponse(npc, response);
      this.presentResponse(response);

      return response;

    } finally {
      if (this.session?.id === session.id) {
        session.busy = false;
        this.overlay.setBusy(false);
      }
    }
  }

  setAIResponder(responder, enable = false) {
    this.ai.setResponder(responder);
    this.ai.setEnabled(enable);
  }

  setAIEnabled(enabled) {
    this.ai.setEnabled(enabled);
  }


  /* =======================================================
     42. GROUP CONVERSATION QUEUE
  ======================================================= */

  queueGroupTopic(topic) {
    if (
      !this.session ||
      !Object.hasOwn(TOPIC_LABELS, topic)
    ) return false;

    for (const id of this.session.participants) {
      this.session.queue.push({
        npcId: id, topic
      });
    }

    this.session.queue =
      this.session.queue.slice(-24);

    return true;
  }

  nextSpeaker() {
    const session = this.session;

    if (!session || session.busy) return false;

    while (session.queue.length) {
      const next = session.queue.shift();

      const npc = this.getNPC(next.npcId);

      if (!npc) continue;

      const response = this.recordResponse(
        npc,
        this.dialogue.build(npc, next.topic)
      );

      this.presentResponse(response);

      return true;
    }

    return false;
  }

  selectSpeaker(npcId) {
    if (
      !this.session ||
      !this.session.participants.includes(npcId)
    ) return false;

    const npc = this.getNPC(npcId);

    if (!npc) return false;

    const response = this.recordResponse(
      npc,
      this.dialogue.build(npc, 'greeting')
    );

    this.presentResponse(response);

    return true;
  }


  /* =======================================================
     43. LIVE 3D CONVERSATION ANIMATION
  ======================================================= */

  updateConversation(dt) {
    const session = this.session;

    if (!session) return;

    const speaker = this.getNPC(session.speakerId);

    if (!speaker) {
      this.endConversation();
      return;
    }

    session.lineElapsed += dt;

    const talking =
      this.voice.speaking ||
      (
        !session.busy &&
        session.lineElapsed < session.lineDuration
      );

    if (session.channel === 'face') {
      const playerPosition = this.getPlayerPosition();

      if (!validPosition(playerPosition)) {
        this.endConversation();
        return;
      }

      if (
        horizontalDistance(
          speaker.position, playerPosition
        ) > NPC_CONFIG.groupDistance + 4
      ) {
        this.endConversation();
        return;
      }

      for (const id of session.participants) {
        const npc = this.getNPC(id);

        if (!npc) continue;

        const target = id === speaker.id
          ? playerPosition
          : speaker.position;

        npc.facePosition(target, dt);

        npc.face.restore();

        npc.face.update(dt, {
          talking: talking && id === speaker.id,

          emotion: npc.emotion,

          gesture:
            session.currentResponse?.gesture || 'talk',

          strength:
            NPC_PERSONALITIES[npc.personality].gesture,

          reducedMotion: this.settings.reducedMotion
        });
      }

      if (this.player?.model) {
        const dx = speaker.position.x - playerPosition.x;
        const dz = speaker.position.z - playerPosition.z;

        const heading = Math.atan2(dx, dz);

        this.player.heading = dampAngle(
          this.player.heading || 0,
          heading,
          dt
        );

        this.player.model.rotation.y =
          this.player.heading;

        this.playerFace?.restore();

        this.playerFace?.update(dt, {
          talking: false,
          emotion: 'neutral',
          strength: 0.3,
          reducedMotion: this.settings.reducedMotion
        });
      }

      this.cinematic.update(dt, session);
    }

    if (
      !session.busy &&
      !this.voice.speaking &&
      session.lineElapsed >= session.lineDuration
    ) {
      this.nextSpeaker();
    }
  }


  /* =======================================================
     44. END CONVERSATION
  ======================================================= */

  endConversation() {
    const session = this.session;

    if (!session) return;

    this.session = null;
    this.activeConversation = null;

    this.voice.stop();

    for (const id of session.participants) {
      this.getNPC(id)?.endConversation();
    }

    this.playerFace?.restore();

    this.cinematic.stop();
    this.overlay.hide();

    this.inputController?.reset?.();

    this.emit('conversation-end', {
      id: session.id,
      channel: session.channel
    });
  }


  /* =======================================================
     45. CAREER EVENTS
  ======================================================= */

  notifyCareerEvent(type, data = {}) {
    const definition = NPC_CAREER_EVENTS[type];

    if (!definition) return false;

    if (
      Number.isInteger(data.rank) &&
      data.rank > 0
    ) {
      this.careerContext.lastRank = data.rank;
    }

    this.careerContext.lastEvent = type;

    const recipients = this.getAllNPCs()
      .filter(npc =>
        !npc.raceAthlete &&
        definition.roles.includes(npc.role)
      )
      .slice(0, 8);

    for (const npc of recipients) {
      npc.setEmotion(definition.emotion, 20);

      npc.memory.setFact('lastCareerEvent', type);

      if (this.careerContext.lastRank !== null) {
        npc.memory.setFact(
          'lastRaceRank',
          this.careerContext.lastRank
        );
      }

      npc.memory.remember({
        type: 'career-event',
        topic: type,
        text: definition.ko,
        time: this.gameClock
      });

      this.phone.addMessage(
        npc,
        definition.ko,
        'incoming'
      );
    }

    this.emit('career-event', {
      type,
      title: definition.title,
      rank: this.careerContext.lastRank,
      recipients: recipients.map(npc => npc.id)
    });

    return true;
  }


  /* =======================================================
     46. GAME CLOCK
  ======================================================= */

  updateClock(frame = {}) {
    const nextHour = normalizeHour(
      frame.hour ??
      this.world?.hour ??
      this.hour
    );

    const day = Number(
      frame.day ?? this.world?.day
    );

    if (Number.isFinite(day) && day >= 1) {
      this.gameClock = (Math.floor(day) - 1) * 24 +
        nextHour;

    } else {
      const difference = nextHour - this.previousHour;

      if (difference >= 0) {
        this.gameClock += difference;

      } else if (difference < -12) {
        this.gameClock += 24 + difference;
      }
    }

    this.hour = nextHour;
    this.previousHour = nextHour;
  }


  /* =======================================================
     47. MAIN NPC WORLD UPDATE

   Integration:
   1. Update world/player.
   2. Update ordinary camera.
   3. Update NPC manager.
   4. Render.
  ======================================================= */

  update(dt, frame = {}) {
    if (this.disposed || frame.paused) return;

    dt = clamp(dt, 0, NPC_CONFIG.maxDelta);

    this.elapsed += dt;

    this.updateClock(frame);

    this.appointments.update();

    const viewer =
      frame.viewerPosition ||
      frame.camera?.position ||
      frame.playerPosition ||
      this.getPlayerPosition();

    for (const npc of this.npcs.values()) {
      if (npc.raceAthlete) continue;

      npc.update(dt, {
        hour: this.hour,
        viewerPosition: viewer
      });
    }

    this.processRouteQueue();

    if (frame.raceStates) {
      this.updateRaceAthletes(
        dt,
        frame.raceStates,
        viewer
      );
    }

    /*
       Due appointments temporarily override
       the normal location schedule.
    */

    for (const item of this.appointments.items) {
      if (item.status !== 'due') continue;

      for (const id of item.participants) {
        const npc = this.getNPC(id);

        if (
          npc &&
          npc.locationId !== item.locationId &&
          !this.isParticipant(id)
        ) {
          npc.goTo(item.locationId);
        }
      }
    }

    if (this.session) {
      this.updateConversation(dt);

    } else {
      this.updateInitiative();
    }
  }


  /* =======================================================
     48. PHONE PUBLIC API
  ======================================================= */

  getContacts() {
    return this.phone.getContacts();
  }

  sendMessage(npcId, text) {
    return this.phone.sendMessage(npcId, text);
  }

  getMessages(npcId = null) {
    return this.phone.getMessages(npcId);
  }

  callNPC(npcId) {
    return this.phone.call(npcId);
  }

  hangUp() {
    this.phone.hangUp();
  }

  getUnreadMessageCount() {
    return this.phone.getUnreadCount();
  }


  /* =======================================================
     49. APPOINTMENT PUBLIC API
  ======================================================= */

  createAppointment(npcIds, type, options = {}) {
    return this.appointments.create(
      npcIds, type, options
    );
  }

  getAppointments() {
    return this.appointments.list();
  }

  completeAppointment(id) {
    return this.appointments.complete(id);
  }

  cancelAppointment(id) {
    return this.appointments.cancel(id);
  }


  /* =======================================================
     50. RELATIONSHIP & HISTORY API
  ======================================================= */

  getRelationships() {
    return this.getAllNPCs().map(npc => ({
      id: npc.id,
      name: npc.name,
      role: npc.role,
      country: npc.country,

      personality: npc.personality,
      emotion: npc.emotion,

      ...npc.relationship.getState()
    })).sort((a, b) => b.value - a.value);
  }

  getDialogueHistory(npcId = null) {
    return copyData(
      npcId
        ? this.history.filter(
            item => item.npcId === npcId
          )
        : this.history
    );
  }

  clearDialogueHistory(npcId = null) {
    if (npcId) {
      this.history = this.history.filter(
        item => item.npcId !== npcId
      );

      this.getNPC(npcId)?.memory.clear();

    } else {
      this.history = [];

      for (const npc of this.npcs.values()) {
        npc.memory.clear();
      }
    }

    this.phone.clearHistory(npcId);

    this.emit('history-cleared', { npcId });
  }


  /* =======================================================
     51. GAME CONNECTION
  ======================================================= */

  setPlayer(player) {
    this.endConversation();

    this.playerFace?.dispose();

    this.player = player;

    this.playerFace = player
      ? new NPCFacialAnimator(player)
      : null;
  }

  setCamera(controller) {
    this.cinematic.stop();
    this.cameraController = controller;
    this.camera = controller?.camera || null;
  }

  setInputController(controller) {
    this.inputController = controller;
  }

  setNameplates(enabled) {
    this.showNameplates = Boolean(enabled);

    if (!this.showNameplates) {
      for (const npc of this.npcs.values()) {
        if (npc.nameplate) {
          npc.nameplate.visible = false;
        }
      }
    }
  }

  setVoiceEnabled(enabled) {
    this.voice.enabled = Boolean(enabled);

    if (!enabled) this.voice.stop();
  }

  setAutoInitiative(enabled) {
    this.autoInitiative = Boolean(enabled);

    if (!enabled) {
      this.pendingInitiative = null;
    }
  }

  applySettings(settings = {}) {
    this.settings = {
      ...this.settings,
      ...settings
    };

    for (const npc of this.npcs.values()) {
      npc.actor.applySettings(this.settings);
    }

    if (
      this.settings.dialogueVolume === 0 ||
      this.settings.masterVolume === 0
    ) {
      this.voice.stop();
    }
  }


  /* =======================================================
     52. SAVE SYSTEM
========================================================= */

  getState() {
    return {
      format: 'BWP_NPC_WORLD',
      version: 2,

      season: this.season,
      seed: this.seed,
      hour: this.hour,
      gameClock: this.gameClock,
      nextId: this.nextId,

      careerContext: { ...this.careerContext },

      npcs: this.getAllNPCs()
        .filter(npc => !npc.raceAthlete)
        .map(npc => npc.getState()),

      history: copyData(this.history),

      phone: this.phone.getState(),

      appointments: this.appointments.getState(),

      preferences: {
        voice: this.voice.enabled,
        initiative: this.autoInitiative,
        nameplates: this.showNameplates
      }
    };
  }


  /* =======================================================
     53. RESTORE SYSTEM

     Supports earlier version 1 NPC saves.
========================================================= */

  restoreState(state = {}) {
    if (
      state.format !== 'BWP_NPC_WORLD' ||
      ![1, 2].includes(state.version) ||
      !Array.isArray(state.npcs) ||
      state.npcs.length > NPC_CONFIG.maxNPCs
    ) return false;

    this.endConversation();

    this.hour = normalizeHour(state.hour ?? this.hour);

    this.previousHour = this.hour;

    this.gameClock = Number.isFinite(state.gameClock)
      ? state.gameClock
      : this.hour;

    this.season = safeText(
      state.season || this.season, 20
    );

    this.nextId = Math.max(
      this.nextId,
      Number(state.nextId) || 1
    );

    const savedIds = new Set(
      state.npcs
        .filter(item => item && !item.raceAthlete)
        .map(item => String(item.id))
    );

    for (const npc of this.getAllNPCs()) {
      if (
        !npc.raceAthlete &&
        !savedIds.has(npc.id)
      ) {
        this.removeNPC(npc.id);
      }
    }

    for (const saved of state.npcs) {
      if (!saved || !saved.id || saved.raceAthlete) {
        continue;
      }

      const npc = this.getNPC(saved.id) ||
        this.createNPC({
          id: saved.id,
          name: saved.name,
          country: saved.country,
          role: saved.role,
          language: saved.language,
          personality: saved.personality,
          personalGoal: saved.personalGoal,
          gender: saved.profile?.gender,
          season: saved.profile?.season,
          bib: saved.profile?.bib,
          equipment: saved.equipment,
          locationId: saved.locationId,
          position: saved.position
        });

      npc?.restoreState(saved);
    }

    if (state.version === 2) {
      this.history = Array.isArray(state.history)
        ? state.history.slice(-NPC_CONFIG.maxHistory)
        : [];

      const context = state.careerContext || {};

      this.careerContext = {
        seasonGoal: safeText(context.seasonGoal, 100),

        lastRank: Number.isInteger(context.lastRank)
          ? context.lastRank : null,

        lastEvent: safeText(context.lastEvent, 60)
      };

      this.phone.restoreState(state.phone || {});

      this.appointments.restoreState(
        state.appointments || {}
      );

      this.setVoiceEnabled(
        state.preferences?.voice !== false
      );

      this.setAutoInitiative(
        state.preferences?.initiative !== false
      );

      this.setNameplates(
        state.preferences?.nameplates !== false
      );
    }

    this.initializeSocialLinks();

    return true;
  }


  /* =======================================================
     54. REMOVE NPC
  ======================================================= */

  removeNPC(id) {
    const npc = this.getNPC(id);

    if (!npc) return false;

    if (this.session?.participants.includes(npc.id)) {
      this.endConversation();
    }

    this.routeQueue.delete(npc.id);

    npc.dispose();

    this.npcs.delete(npc.id);

    for (const other of this.npcs.values()) {
      delete other.socialLinks[npc.id];
    }

    this.emit('remove', { id: npc.id });

    return true;
  }


  /* =======================================================
     55. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    const roles = {};

    const lod = {
      near: 0,
      medium: 0,
      far: 0,
      hidden: 0
    };

    let raceAthletes = 0;
    let moving = 0;
    let memories = 0;

    for (const npc of this.npcs.values()) {
      roles[npc.role] = (roles[npc.role] || 0) + 1;

      lod[npc.lod]++;

      if (npc.raceAthlete) raceAthletes++;

      if (npc.speed > 0.08) moving++;

      memories += npc.memory.entries.length;
    }

    return {
      version: NPC_CONFIG.version,

      population: this.npcs.size,

      villageNPCs: this.npcs.size - raceAthletes,

      raceAthletes,
      roles,
      lod,
      moving,

      pendingRoutes: this.routeQueue.size,

      activeConversation: this.activeConversation,

      conversationChannel:
        this.session?.channel || null,

      groupParticipants:
        this.session?.participants.length || 0,

      dialogueTopics:
        Object.keys(DIALOGUE_DATABASE).length,

      historyEntries: this.history.length,
      memoryEntries: memories,

      messages: this.phone.messages.length,

      unreadMessages: this.getUnreadMessageCount(),

      appointments: this.appointments.items.length,

      voiceSupported: this.voice.supported,

      aiConnected: Boolean(this.ai.responder),
      aiEnabled: this.ai.enabled,

      cinematicActive: this.cinematic.active,

      hour: this.hour,
      gameClock: this.gameClock,

      disposed: this.disposed
    };
  }


  /* =======================================================
     56. GAME EVENT BUS
  ======================================================= */

  emit(type, detail = {}) {
    document.dispatchEvent(
      new CustomEvent(
        `bwp:npc:${type}`,
        { detail }
      )
    );
  }


  /* =======================================================
     57. DISPOSAL
  ======================================================= */

  dispose() {
    if (this.disposed) return;

    this.endConversation();

    this.disposed = true;

    this.aborter.abort();

    this.voice.dispose();
    this.cinematic.dispose();
    this.overlay.dispose();
    this.playerFace?.dispose();

    for (const npc of this.npcs.values()) {
      npc.dispose();
    }

    this.npcs.clear();
    this.routeQueue.clear();

    this.pendingInitiative = null;

    this.player = null;
    this.world = null;
    this.scene = null;
    this.camera = null;
    this.cameraController = null;

    this.initialized = false;
  }
}


/* =========================================================
   58. PUBLIC FACTORY
========================================================= */

export function createNPCManager(options = {}) {
  const manager = new BWPNPCManager(options);

  try {
    return manager.initialize(options);

  } catch (error) {
    manager.dispose();
    throw error;
  }
}


/* =========================================================
   59. COUNTRY DATABASE EXPORT
========================================================= */

export function getNPCCountries() {
  return Object.entries(NATIONAL_TEAM_COLORS)
    .filter(([code]) => code !== 'DEFAULT')
    .map(([code, value]) => ({
      code,
      name: value.name || code,
      language: NPC_LANGUAGES[code] || 'en'
    }));
}


/* =========================================================
   60. PUBLIC PERSONALITY DATABASE
========================================================= */

export function getNPCPersonalities() {
  return Object.entries(NPC_PERSONALITIES)
    .map(([id, value]) => ({
      id,
      ...value
    }));
}


/* =========================================================
   BIATHLON WORLD PRO

   LIVE THE WORLD.
   MEET YOUR TEAM.
   SHARE YOUR STORY.
   BUILD YOUR LEGACY.

   END OF FILE 14 / 37
========================================================= */
