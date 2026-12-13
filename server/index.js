
/* =========================================================
   BIATHLON WORLD PRO
   FILE 33 / 37 — server/index.js

   ONLINE MULTIPLAYER MAIN SERVER PRO
   VERSION: 0.8.0

   PRIVATE FRIEND ROOMS
   INVITATION CODE
   CROSS-PLATFORM MULTIPLAYER
   SESSION AUTHENTICATION
   SECURE RECONNECTION
   SERVER-AUTHORITATIVE GAME SYNC
   SPECTATOR MODE
   PRESET CHAT
   RATE LIMITING
   HEARTBEAT / PING / PONG
   RACE RESULT PERSISTENCE
   GRACEFUL SHUTDOWN

   All competitions are fictional ski racing games.
   Rhythm challenges use abstract button inputs only.
========================================================= */

import http from 'node:http';

import {
  randomBytes,
  randomUUID,
  createHash
} from 'node:crypto';

import {
  performance
} from 'node:perf_hooks';

import {
  WebSocket,
  WebSocketServer
} from 'ws';

import {
  createRoomManager
} from './rooms.js';

import {
  createSyncEngine
} from './sync.js';

import {
  createPersistence
} from './persistence.js';


/* =========================================================
   01. SERVER CONFIGURATION
========================================================= */

export const SERVER_CONFIG = Object.freeze({
  version: '0.8.0',
  protocolVersion: 1,
  name: 'BWP ONLINE SERVER',

  host: process.env.HOST || '127.0.0.1',
  port: Number(process.env.PORT || 8080),

  websocketPath: '/ws',

  maximumConnections: 1000,
  maximumSessions: 1000,
  maximumConnectionsPerIP: 20,

  maximumRooms: 200,
  maximumPlayersPerRoom: 48,
  maximumSpectatorsPerRoom: 16,

  maximumPayload: 16384,
  maximumBufferedBytes: 524288,

  serverTickRate: 30,
  broadcastRate: 15,

  heartbeatInterval: 15000,
  authenticationTimeout: 8000,
  reconnectTimeout: 120000,
  sessionCleanupInterval: 10000,

  requestRate: 60,
  requestBurst: 100,

  connectionRate: 20,
  connectionWindow: 60000,

  maximumTrackedIPs: 10000,

  dataDirectory:
    process.env.DATA_DIRECTORY || './data'
});


/* =========================================================
   02. PROTOCOL EVENTS
========================================================= */

export const SERVER_EVENTS = Object.freeze({
  HELLO: 'HELLO',

  ROOM_CREATE: 'ROOM_CREATE',
  ROOM_JOIN: 'ROOM_JOIN',
  ROOM_LEAVE: 'ROOM_LEAVE',
  ROOM_READY: 'ROOM_READY',
  ROOM_SETTINGS: 'ROOM_SETTINGS',
  ROOM_KICK: 'ROOM_KICK',
  ROOM_START: 'ROOM_START',
  ROOM_STATE: 'ROOM_STATE',

  GAME_INPUT: 'GAME_INPUT',
  GAME_STATE: 'GAME_STATE',
  GAME_SNAPSHOT: 'GAME_SNAPSHOT',

  RHYTHM_INPUT: 'RHYTHM_INPUT',

  CHAT_PRESET: 'CHAT_PRESET',
  PLAYER_MUTE: 'PLAYER_MUTE',
  PLAYER_REPORT: 'PLAYER_REPORT',

  PING: 'PING',
  PONG: 'PONG',

  ACK: 'ACK',
  ERROR: 'ERROR',

  SESSION_CREATED: 'SESSION_CREATED',
  SESSION_RESTORED: 'SESSION_RESTORED',

  RACE_FINISHED: 'RACE_FINISHED',
  SERVER_SHUTDOWN: 'SERVER_SHUTDOWN'
});


/* =========================================================
   03. GAME DATA
========================================================= */

const COUNTRIES = new Set([
  'KOR','CHN','JPN','KAZ',
  'NOR','SWE','FIN','FRA',
  'GER','ITA','AUT','SUI',
  'BEL','CZE','POL','UKR',
  'SLO','SVK','ROU','EST',
  'LAT','LTU','USA','CAN','AUS'
]);

const FORMATS = new Set([
  'sprint',
  'individual',
  'pursuit',
  'massStart',
  'relay',
  'mixedRelay',
  'singleMixedRelay'
]);

const TECHNIQUES = new Set([
  'free',
  'v1-left',
  'v1-right',
  'v2',
  'v2-alt',
  'dp',
  'tuck'
]);

const WEATHER_TYPES = new Set([
  'clear',
  'cloudy',
  'snow',
  'fog'
]);

const PRESET_MESSAGES = Object.freeze({
  hello: '안녕하세요!',
  ready: '준비 완료!',
  goodLuck: '좋은 경기 되세요!',
  niceRace: '좋은 경기였어요!',
  congratulations: '축하합니다!',
  thanks: '감사합니다!',
  wait: '잠시 기다려주세요.',
  rematch: '다시 경기해요!',
  team: '팀원 모두 화이팅!',
  goodbye: '다음에 또 만나요.'
});

const REPORT_REASONS = new Set([
  'unsporting',
  'suspectedCheating',
  'disruptive',
  'other'
]);

const VENUE_COUNTS = Object.freeze({
  KOR:1, CHN:2, JPN:1, KAZ:1,
  NOR:2, SWE:2, FIN:2, FRA:1,
  GER:3, ITA:3, AUT:2, SUI:1,
  BEL:1, CZE:1, POL:1, UKR:1,
  SLO:1, SVK:1, ROU:1, EST:1,
  LAT:1, LTU:1, USA:2, CAN:1,
  AUS:1
});

const VENUE_IDS = new Set(
  Object.entries(VENUE_COUNTS).flatMap(
    ([country,count]) =>
      Array.from(
        {length:count},
        (_,index) =>
          `bwp-venue-${country.toLowerCase()}-${index+1}`
      )
  )
);


/* =========================================================
   04. ERROR HANDLING
========================================================= */

class ServerError extends Error {

  constructor(code,message) {
    super(message);

    this.name = 'ServerError';

    this.code = code;
  }
}

function reject(code,message) {
  throw new ServerError(code,message);
}

function assert(condition,code,message) {
  if (!condition) reject(code,message);
}


/* =========================================================
   05. GENERAL UTILITIES
========================================================= */

const own = (object,key) =>
  Object.hasOwn(object,key);

const isObject = value =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value);

function hashToken(token) {
  return createHash('sha256')
    .update(token)
    .digest('hex');
}

function createSessionToken() {
  return randomBytes(32).toString('base64url');
}

function clamp(value,min,max) {
  return Math.max(min,Math.min(max,value));
}

function integer(value,min,max,label) {
  assert(
    Number.isInteger(value) &&
    value >= min &&
    value <= max,
    'INVALID_INPUT',
    `${label} 값이 올바르지 않습니다.`
  );

  return value;
}

function finite(value,min,max,label) {
  assert(
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max,
    'INVALID_INPUT',
    `${label} 값이 올바르지 않습니다.`
  );

  return value;
}

function boolean(value,label) {
  assert(
    typeof value === 'boolean',
    'INVALID_INPUT',
    `${label} 값이 올바르지 않습니다.`
  );

  return value;
}

function identifier(value,label) {
  assert(
    typeof value === 'string' &&
    /^[a-zA-Z0-9:_-]{1,100}$/.test(value),
    'INVALID_INPUT',
    `${label} 형식이 올바르지 않습니다.`
  );

  return value;
}

function invitationCode(value) {
  assert(
    typeof value === 'string',
    'INVALID_ROOM_CODE',
    '초대 코드를 입력해주세요.'
  );

  const code = value.trim().toUpperCase();

  assert(
    /^[A-Z0-9]{6,12}$/.test(code),
    'INVALID_ROOM_CODE',
    '올바른 초대 코드가 아닙니다.'
  );

  return code;
}

function enumValue(value,allowed,label) {
  assert(
    typeof value === 'string' &&
    allowed.has(value),
    'INVALID_INPUT',
    `${label} 설정이 올바르지 않습니다.`
  );

  return value;
}

function log(level,message,detail={}) {
  const entry = {
    time:new Date().toISOString(),
    level,
    message,
    ...detail
  };

  console.log(JSON.stringify(entry));
}

function requestIP(request) {
  // Forwarded headers are not trusted by default.
  return request.socket.remoteAddress || 'unknown';
}

function publicPlayer(session) {
  return {
    id:session.id,
    name:session.name,
    country:session.country,
    device:session.device,
    connected:Boolean(session.socket),
    fictional:true
  };
}


/* =========================================================
   06. CONFIGURATION VALIDATION
========================================================= */

function validateConfiguration() {
  assert(
    Number.isInteger(SERVER_CONFIG.port) &&
    SERVER_CONFIG.port >= 1 &&
    SERVER_CONFIG.port <= 65535,
    'INVALID_CONFIGURATION',
    'PORT 설정을 확인해주세요.'
  );
}

function getAllowedOrigins() {
  const configured = String(
    process.env.ALLOWED_ORIGINS || ''
  )
    .split(',')
    .map(value=>value.trim())
    .filter(Boolean);

  const production =
    process.env.NODE_ENV === 'production';

  if (production && !configured.length) {
    throw new Error(
      'Production requires ALLOWED_ORIGINS.'
    );
  }

  const source = configured.length
    ? configured
    : [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:4173',
        'http://127.0.0.1:4173'
      ];

  const origins = new Set();

  for (const value of source) {
    const url = new URL(value);

    if (
      !['http:','https:'].includes(url.protocol) ||
      url.origin !== value
    ) {
      throw new Error(
        'ALLOWED_ORIGINS must contain exact origins.'
      );
    }

    if (
      production &&
      url.protocol !== 'https:'
    ) {
      throw new Error(
        'Production origins must use HTTPS.'
      );
    }

    origins.add(url.origin);
  }

  return origins;
}

validateConfiguration();

const allowedOrigins = getAllowedOrigins();


/* =========================================================
   07. RATE LIMITER
========================================================= */

class TokenBucket {

  constructor(rate,burst) {
    this.rate = rate;
    this.burst = burst;
    this.tokens = burst;
    this.lastUpdate = performance.now();
  }

  consume(cost=1) {
    const now = performance.now();

    const elapsed =
      (now-this.lastUpdate)/1000;

    this.lastUpdate = now;

    this.tokens = Math.min(
      this.burst,
      this.tokens + elapsed*this.rate
    );

    if (this.tokens < cost) {
      return false;
    }

    this.tokens -= cost;

    return true;
  }
}

class ConnectionLimiter {

  constructor() {
    this.entries = new Map();
  }

  allow(ip) {
    const now = Date.now();

    let entry = this.entries.get(ip);

    if (
      !entry ||
      now-entry.startedAt >=
        SERVER_CONFIG.connectionWindow
    ) {
      if (
        !entry &&
        this.entries.size >=
          SERVER_CONFIG.maximumTrackedIPs
      ) {
        this.cleanup();

        if (
          this.entries.size >=
          SERVER_CONFIG.maximumTrackedIPs
        ) return false;
      }

      entry = {
        count:0,
        startedAt:now
      };

      this.entries.set(ip,entry);
    }

    if (
      entry.count >=
      SERVER_CONFIG.connectionRate
    ) return false;

    entry.count++;

    return true;
  }

  cleanup() {
    const now = Date.now();

    for (const [ip,entry] of this.entries) {
      if (
        now-entry.startedAt >=
        SERVER_CONFIG.connectionWindow
      ) {
        this.entries.delete(ip);
      }
    }
  }
}

const connectionLimiter = new ConnectionLimiter();


/* =========================================================
   08. SESSION MANAGER
========================================================= */

class SessionManager {

  constructor() {
    this.sessions = new Map();

    this.tokens = new Map();

    this.nextPlayerNumber = 1;
  }

  create(profile={}) {
    assert(
      this.sessions.size <
        SERVER_CONFIG.maximumSessions,
      'SERVER_FULL',
      '현재 서버의 접속 인원이 가득 찼습니다.'
    );

    const token = createSessionToken();

    const digest = hashToken(token);

    const country = COUNTRIES.has(profile.country)
      ? profile.country : 'KOR';

    const device = [
      'pc',
      'tablet',
      'mobile'
    ].includes(profile.device)
      ? profile.device : 'pc';

    // Generated game aliases avoid exposing personal data.
    const name = `PLAYER ${
      String(this.nextPlayerNumber++).padStart(4,'0')
    }`;

    const session = {
      id:randomUUID(),
      tokenHash:digest,
      name,
      country,
      device,

      socket:null,

      createdAt:Date.now(),
      lastSeenAt:Date.now(),
      disconnectedAt:null,

      mutedPlayers:new Set(),
      reportedPlayers:new Set(),

      chatAvailableAt:0,

      lastInputSequence:-1
    };

    this.sessions.set(session.id,session);

    this.tokens.set(digest,session.id);

    return {session,token};
  }

  restore(token) {
    if (
      typeof token !== 'string' ||
      !/^[a-zA-Z0-9_-]{43}$/.test(token)
    ) return null;

    const id = this.tokens.get(hashToken(token));

    const session = this.sessions.get(id);

    if (!session) return null;

    if (
      session.disconnectedAt !== null &&
      Date.now()-session.disconnectedAt >
        SERVER_CONFIG.reconnectTimeout
    ) return null;

    return session;
  }

  attach(session,socket) {
    const oldSocket = session.socket;

    session.socket = socket;

    session.lastSeenAt = Date.now();

    session.disconnectedAt = null;

    session.lastInputSequence = -1;

    socket.sessionId = session.id;

    if (
      oldSocket &&
      oldSocket !== socket
    ) {
      oldSocket.close(
        4001,
        'Session replaced'
      );
    }
  }

  detach(socket) {
    const session = this.get(socket.sessionId);

    if (
      !session ||
      session.socket !== socket
    ) return null;

    session.socket = null;

    session.disconnectedAt = Date.now();

    return session;
  }

  get(id) {
    return this.sessions.get(id) || null;
  }

  remove(id) {
    const session = this.get(id);

    if (!session) return false;

    this.tokens.delete(session.tokenHash);

    this.sessions.delete(id);

    return true;
  }

  getExpired() {
    const now = Date.now();

    return [...this.sessions.values()]
      .filter(session=>
        !session.socket &&
        session.disconnectedAt !== null &&
        now-session.disconnectedAt >=
          SERVER_CONFIG.reconnectTimeout
      );
  }

  getConnectedCount() {
    return [...this.sessions.values()]
      .filter(session=>
        session.socket?.readyState ===
          WebSocket.OPEN
      ).length;
  }
}

const sessions = new SessionManager();


/* =========================================================
   09. HTTP SERVER
========================================================= */

let shuttingDown = false;

let initialized = false;

const startedAt = Date.now();

const server = http.createServer(
  (request,response) => {
    response.setHeader(
      'Content-Type',
      'application/json; charset=utf-8'
    );

    response.setHeader(
      'Cache-Control',
      'no-store'
    );

    response.setHeader(
      'X-Content-Type-Options',
      'nosniff'
    );

    if (request.method !== 'GET') {
      response.writeHead(405);

      return response.end(
        JSON.stringify({
          error:'METHOD_NOT_ALLOWED'
        })
      );
    }

    if (request.url === '/health') {
      response.writeHead(
        initialized && !shuttingDown ? 200 : 503
      );

      return response.end(
        JSON.stringify({
          status:
            initialized && !shuttingDown
              ? 'online' : 'unavailable',

          version:SERVER_CONFIG.version,

          protocolVersion:
            SERVER_CONFIG.protocolVersion
        })
      );
    }

    if (request.url === '/') {
      response.writeHead(200);

      return response.end(
        JSON.stringify({
          name:SERVER_CONFIG.name,
          version:SERVER_CONFIG.version,
          protocolVersion:
            SERVER_CONFIG.protocolVersion,

          websocketPath:
            SERVER_CONFIG.websocketPath
        })
      );
    }

    response.writeHead(404);

    response.end(
      JSON.stringify({
        error:'NOT_FOUND'
      })
    );
  }
);

server.requestTimeout = 15000;
server.headersTimeout = 10000;
server.keepAliveTimeout = 5000;
server.maxHeadersCount = 64;


/* =========================================================
   10. WEBSOCKET SERVER
========================================================= */

const wss = new WebSocketServer({
  noServer:true,

  maxPayload:
    SERVER_CONFIG.maximumPayload,

  perMessageDeflate:false,

  clientTracking:true
});

const ipConnections = new Map();

function incrementIP(ip) {
  ipConnections.set(
    ip,
    (ipConnections.get(ip) || 0)+1
  );
}

function decrementIP(ip) {
  const count = (
    ipConnections.get(ip) || 0
  )-1;

  if (count <= 0) {
    ipConnections.delete(ip);

  } else {
    ipConnections.set(ip,count);
  }
}

function rejectUpgrade(socket,status) {
  const messages = {
    400:'Bad Request',
    403:'Forbidden',
    404:'Not Found',
    429:'Too Many Requests',
    503:'Service Unavailable'
  };

  socket.end(
    `HTTP/1.1 ${status} ${messages[status] || 'Error'}\r\n`+
    'Connection: close\r\n'+
    'Content-Length: 0\r\n\r\n'
  );
}

server.on('upgrade',(request,socket,head)=>{
  if (!initialized || shuttingDown) {
    return rejectUpgrade(socket,503);
  }

  if (request.url !== SERVER_CONFIG.websocketPath) {
    return rejectUpgrade(socket,404);
  }

  const origin = request.headers.origin;

  if (
    typeof origin !== 'string' ||
    !allowedOrigins.has(origin)
  ) {
    return rejectUpgrade(socket,403);
  }

  const ip = requestIP(request);

  if (!connectionLimiter.allow(ip)) {
    return rejectUpgrade(socket,429);
  }

  if (
    wss.clients.size >=
    SERVER_CONFIG.maximumConnections
  ) {
    return rejectUpgrade(socket,503);
  }

  if (
    (ipConnections.get(ip) || 0) >=
    SERVER_CONFIG.maximumConnectionsPerIP
  ) {
    return rejectUpgrade(socket,429);
  }

  try {
    wss.handleUpgrade(
      request,
      socket,
      head,
      connection=>{
        wss.emit(
          'connection',
          connection,
          request
        );
      }
    );

  } catch {
    socket.destroy();
  }
});


/* =========================================================
   11. OUTBOUND MESSAGE ENGINE
========================================================= */

function send(socket,type,data={},requestId=null) {
  if (
    !socket ||
    socket.readyState !== WebSocket.OPEN
  ) return false;

  if (
    socket.bufferedAmount >
      SERVER_CONFIG.maximumBufferedBytes
  ) {
    socket.close(1013,'Connection overloaded');

    return false;
  }

  try {
    const message = JSON.stringify({
      type,
      requestId,
      serverTime:Date.now(),
      data
    });

    socket.send(message,error=>{
      if (error) socket.terminate();
    });

    return true;

  } catch {
    return false;
  }
}

function sendToPlayer(playerId,type,data={}) {
  const session = sessions.get(playerId);

  return send(session?.socket,type,data);
}

function acknowledge(socket,requestId,data={}) {
  return send(
    socket,
    SERVER_EVENTS.ACK,
    data,
    requestId
  );
}

function sendError(socket,requestId,error) {
  if (error instanceof ServerError) {
    return send(
      socket,
      SERVER_EVENTS.ERROR,
      {
        code:error.code,
        message:error.message
      },
      requestId
    );
  }

  log('error','Internal request failure',{
    error:String(error?.message || error)
  });

  return send(
    socket,
    SERVER_EVENTS.ERROR,
    {
      code:'REQUEST_FAILED',
      message:'게임 요청을 처리하지 못했습니다.'
    },
    requestId
  );
}


/* =========================================================
   12. EXTERNAL MODULE CONNECTION

   rooms.js exports createRoomManager()
   sync.js exports createSyncEngine()
   persistence.js exports createPersistence()

   These modules must follow the contracts used below.
========================================================= */

let rooms = null;
let sync = null;
let persistence = null;

function broadcastRoom(roomId,type,data={}) {
  if (!rooms) return 0;

  const members =
    rooms.getMemberIds(roomId);

  let delivered = 0;

  for (const playerId of members) {
    if (
      sendToPlayer(playerId,type,data)
    ) {
      delivered++;
    }
  }

  return delivered;
}

function publishRoom(roomId) {
  if (!roomId) return false;

  const snapshot = rooms.getSnapshot(roomId);

  if (!snapshot) return false;

  broadcastRoom(
    roomId,
    SERVER_EVENTS.ROOM_STATE,
    snapshot
  );

  return true;
}


/* =========================================================
   13. SERVER-SIDE RESULT PERSISTENCE
========================================================= */

const pendingResults = new Map();

async function handleRaceResult(result) {
  const raceId = result?.raceId;

  const roomId = result?.roomId;

  if (
    typeof raceId !== 'string' ||
    typeof roomId !== 'string'
  ) return false;

  if (pendingResults.has(raceId)) {
    return pendingResults.get(raceId);
  }

  const task = Promise.resolve().then(async()=>{
    let saved = false;

    try {
      // Only authoritative sync engine results arrive here.
      const outcome = await persistence.saveRace(result);

      saved = outcome !== false;

      if (!saved) {
        throw new Error('Result storage rejected');
      }

    } catch (error) {
      log('error','Race result save failed',{
        raceId,
        error:String(error.message || error)
      });
    }

    rooms.finishRace(roomId,raceId);

    broadcastRoom(
      roomId,
      SERVER_EVENTS.RACE_FINISHED,
      {
        raceId,
        result,
        saved,
        fictional:true
      }
    );

    publishRoom(roomId);

    return saved;
  });

  pendingResults.set(raceId,task);

  try {
    return await task;

  } finally {
    pendingResults.delete(raceId);
  }
}


/* =========================================================
   14. MODULE INITIALIZATION
========================================================= */

async function initializeModules() {
  persistence = createPersistence({
    directory:SERVER_CONFIG.dataDirectory,
    version:SERVER_CONFIG.version,
    logger:log
  });

  await persistence.initialize();

  rooms = createRoomManager({
    maximumRooms:
      SERVER_CONFIG.maximumRooms,

    maximumPlayers:
      SERVER_CONFIG.maximumPlayersPerRoom,

    maximumSpectators:
      SERVER_CONFIG.maximumSpectatorsPerRoom,

    privateOnly:true,

    getPlayer:playerId=>{
      const session = sessions.get(playerId);

      return session
        ? publicPlayer(session)
        : null;
    }
  });

  sync = createSyncEngine({
    tickRate:
      SERVER_CONFIG.serverTickRate,

    broadcastRate:
      SERVER_CONFIG.broadcastRate,

    broadcast:broadcastRoom,

    onResult:handleRaceResult,

    logger:log
  });

  const contracts = [
    [
      rooms,
      [
        'create','join','leave',
        'setReady','updateSettings',
        'kick','start','finishRace',
        'disconnect','reconnect',
        'getMembership','getMemberIds',
        'getSnapshot','dispose'
      ]
    ],
    [
      sync,
      [
        'startRace','acceptInput',
        'acceptRhythmInput','getSnapshot',
        'disconnectPlayer','reconnectPlayer',
        'removePlayer','tick','dispose'
      ]
    ],
    [
      persistence,
      [
        'initialize','saveRace',
        'saveReport','flush','close'
      ]
    ]
  ];

  for (const [module,methods] of contracts) {
    for (const method of methods) {
      assert(
        typeof module?.[method] === 'function',
        'MODULE_CONTRACT_ERROR',
        `Required module method missing: ${method}`
      );
    }
  }

  initialized = true;
}


/* =========================================================
   15. ROOM SETTINGS VALIDATION
========================================================= */

function normalizeRoomSettings(
  source={},
  partial=false
) {
  assert(
    isObject(source),
    'INVALID_INPUT',
    '경기방 설정 형식이 올바르지 않습니다.'
  );

  const settings = {};

  if (!partial || own(source,'format')) {
    settings.format = enumValue(
      source.format ?? 'sprint',
      FORMATS,
      '경기 방식'
    );
  }

  if (!partial || own(source,'venueId')) {
    settings.venueId = enumValue(
      source.venueId ?? 'bwp-venue-kor-1',
      VENUE_IDS,
      '가상 경기장'
    );
  }

  if (!partial || own(source,'maxPlayers')) {
    settings.maxPlayers = integer(
      source.maxPlayers ?? 16,
      2,
      SERVER_CONFIG.maximumPlayersPerRoom,
      '최대 참가 인원'
    );
  }

  if (!partial || own(source,'aiCount')) {
    settings.aiCount = integer(
      source.aiCount ?? 0,
      0,
      46,
      'AI 선수 인원'
    );
  }

  if (!partial || own(source,'weather')) {
    settings.weather = enumValue(
      source.weather ?? 'clear',
      WEATHER_TYPES,
      '날씨'
    );
  }

  if (!partial || own(source,'rhythmEnabled')) {
    settings.rhythmEnabled = boolean(
      source.rhythmEnabled ?? true,
      '리듬게임'
    );
  }

  if (!partial || own(source,'spectatorsEnabled')) {
    settings.spectatorsEnabled = boolean(
      source.spectatorsEnabled ?? true,
      '관전 허용'
    );
  }

  settings.private = true;

  return settings;
}


/* =========================================================
   16. GAME INPUT VALIDATION
========================================================= */

function normalizeGameInput(data) {
  const sequence = integer(
    data.sequence,
    0,
    Number.MAX_SAFE_INTEGER,
    '입력 번호'
  );

  return {
    sequence,

    steer:finite(
      data.steer ?? 0,
      -1,1,
      '이동 방향'
    ),

    forward:finite(
      data.forward ?? 0,
      0,1,
      '게임 이동 입력'
    ),

    technique:enumValue(
      data.technique ?? 'free',
      TECHNIQUES,
      '게임 이동 애니메이션'
    ),

    sprint:boolean(
      data.sprint ?? false,
      '가상 가속'
    ),

    brake:boolean(
      data.brake ?? false,
      '가상 감속'
    )
  };
}

function normalizeRhythmInput(data) {
  return {
    challengeId:identifier(
      data.challengeId,
      '리듬 챌린지'
    ),

    sequence:integer(
      data.sequence,
      0,
      Number.MAX_SAFE_INTEGER,
      '입력 번호'
    ),

    action:'press'
  };
}


/* =========================================================
   17. MEMBERSHIP VALIDATION
========================================================= */

function requireMembership(session) {
  const membership = rooms.getMembership(
    session.id
  );

  assert(
    membership,
    'NOT_IN_ROOM',
    '먼저 친구 경기방에 참가해주세요.'
  );

  return membership;
}

function requireParticipant(session) {
  const membership = requireMembership(session);

  assert(
    membership.role === 'player',
    'SPECTATOR_RESTRICTED',
    '관전 중에는 경기 입력을 사용할 수 없습니다.'
  );

  return membership;
}

function requireOtherMember(session,targetId) {
  const membership = requireMembership(session);

  assert(
    targetId !== session.id,
    'INVALID_TARGET',
    '다른 참가자를 선택해주세요.'
  );

  const ids = rooms.getMemberIds(
    membership.roomId
  );

  assert(
    ids.includes(targetId),
    'PLAYER_NOT_FOUND',
    '현재 경기방의 참가자를 찾을 수 없습니다.'
  );

  return membership;
}

function requireSuccess(result) {
  assert(
    result !== false && result != null,
    'ACTION_REJECTED',
    '현재 경기방 상태에서는 요청을 처리할 수 없습니다.'
  );

  return result;
}


/* =========================================================
   18. SESSION AUTHENTICATION
========================================================= */

function handleHello(socket,data,requestId) {
  assert(
    !socket.sessionId,
    'ALREADY_AUTHENTICATED',
    '이미 접속된 세션입니다.'
  );

  assert(
    data.protocolVersion ===
      SERVER_CONFIG.protocolVersion,
    'VERSION_MISMATCH',
    '게임 버전과 서버 버전을 확인해주세요.'
  );

  if (own(data,'resumeToken')) {
    const session = sessions.restore(
      data.resumeToken
    );

    assert(
      session,
      'SESSION_EXPIRED',
      '재접속 시간이 만료되었습니다.'
    );

    sessions.attach(session,socket);

    clearTimeout(socket.authenticationTimer);

    const membership = rooms.reconnect(
      session.id
    );

    sync.reconnectPlayer(session.id);

    send(
      socket,
      SERVER_EVENTS.SESSION_RESTORED,
      {
        player:publicPlayer(session),

        membership:membership || null,

        reconnectTimeout:
          SERVER_CONFIG.reconnectTimeout,

        gameState:membership
          ? sync.getSnapshot(membership.roomId)
          : null
      },
      requestId
    );

    if (membership) {
      publishRoom(membership.roomId);
    }

    return true;
  }

  const {session,token} = sessions.create(data);

  sessions.attach(session,socket);

  clearTimeout(socket.authenticationTimer);

  send(
    socket,
    SERVER_EVENTS.SESSION_CREATED,
    {
      player:publicPlayer(session),

      resumeToken:token,

      protocolVersion:
        SERVER_CONFIG.protocolVersion,

      reconnectTimeout:
        SERVER_CONFIG.reconnectTimeout
    },
    requestId
  );

  return true;
}


/* =========================================================
   19. PRIVATE ROOM CREATION
========================================================= */

function handleRoomCreate(session,data) {
  assert(
    !rooms.getMembership(session.id),
    'ALREADY_IN_ROOM',
    '현재 경기방에서 먼저 나와주세요.'
  );

  const settings = normalizeRoomSettings(
    data.settings || {}
  );

  assert(
    settings.aiCount <= settings.maxPlayers-2,
    'INVALID_AI_COUNT',
    '친구가 참가할 자리를 남겨주세요.'
  );

  const result = requireSuccess(
    rooms.create(
      publicPlayer(session),
      settings
    )
  );

  publishRoom(result.roomId);

  return result;
}


/* =========================================================
   20. FRIEND INVITATION AND ROOM JOIN
========================================================= */

function handleRoomJoin(session,data) {
  assert(
    !rooms.getMembership(session.id),
    'ALREADY_IN_ROOM',
    '이미 다른 경기방에 참가 중입니다.'
  );

  const code = invitationCode(data.code);

  const spectator = boolean(
    data.spectator ?? false,
    '관전 모드'
  );

  const result = requireSuccess(
    rooms.join(
      publicPlayer(session),
      code,
      {spectator}
    )
  );

  publishRoom(result.roomId);

  return {
    ...result,

    gameState:spectator
      ? sync.getSnapshot(result.roomId)
      : null
  };
}


/* =========================================================
   21. LEAVE ROOM
========================================================= */

function handleRoomLeave(session) {
  const membership = requireMembership(session);

  requireSuccess(
    rooms.leave(session.id)
  );

  sync.removePlayer(session.id);

  publishRoom(membership.roomId);

  return {left:true};
}


/* =========================================================
   22. ROOM READY
========================================================= */

function handleRoomReady(session,data) {
  const membership = requireParticipant(session);

  const ready = boolean(
    data.ready,
    '준비 상태'
  );

  const result = requireSuccess(
    rooms.setReady(session.id,ready)
  );

  publishRoom(membership.roomId);

  return result;
}


/* =========================================================
   23. ROOM SETTINGS
========================================================= */

function handleRoomSettings(session,data) {
  const membership = requireParticipant(session);

  const settings = normalizeRoomSettings(
    data.settings,
    true
  );

  // rooms.js enforces host authorization and
  // checks AI count against the final room capacity.
  const result = requireSuccess(
    rooms.updateSettings(
      session.id,
      settings
    )
  );

  publishRoom(membership.roomId);

  return result;
}


/* =========================================================
   24. HOST KICK
========================================================= */

function handleRoomKick(session,data) {
  const targetId = identifier(
    data.playerId,
    '참가자'
  );

  const membership = requireOtherMember(
    session,targetId
  );

  // rooms.js must verify host permission.
  const result = requireSuccess(
    rooms.kick(session.id,targetId)
  );

  sync.removePlayer(targetId);

  sendToPlayer(
    targetId,
    'ROOM_REMOVED',
    {
      message:'현재 경기방에서 나왔습니다.'
    }
  );

  publishRoom(membership.roomId);

  return result;
}


/* =========================================================
   25. MULTIPLAYER RACE START
========================================================= */

function handleRoomStart(session) {
  const membership = requireParticipant(session);

  /*
    rooms.start() must perform:

    1. Host authorization.
    2. Verify ready states.
    3. Validate all connected participants.
    4. Require at least two human players.
    5. Validate total human + AI capacity.
    6. Build an authoritative race configuration.
    7. Invoke the start callback synchronously.
    8. Commit room state only after success.
  */

  const result = requireSuccess(
    rooms.start(
      session.id,

      raceConfiguration=>
        sync.startRace(raceConfiguration)
    )
  );

  publishRoom(membership.roomId);

  return result;
}


/* =========================================================
   26. REAL-TIME PLAYER INPUT
========================================================= */

function handleGameInput(session,data) {
  requireParticipant(session);

  const input = normalizeGameInput(data);

  if (
    input.sequence <=
      session.lastInputSequence
  ) {
    return {ignored:true};
  }

  /*
    The client does not submit authoritative:
    - World position
    - Race distance
    - Speed result
    - Final rank
    - Medal
    - Currency
    - Final race time

    sync.js calculates authoritative game state.
  */

  const accepted = sync.acceptInput(
    session.id,
    input
  );

  assert(
    accepted !== false,
    'INPUT_REJECTED',
    '현재 경기 입력을 처리할 수 없습니다.'
  );

  session.lastInputSequence = input.sequence;

  return {
    accepted:true,
    sequence:input.sequence
  };
}


/* =========================================================
   27. ABSTRACT RHYTHM CHALLENGE
========================================================= */

function handleRhythmInput(session,data) {
  requireParticipant(session);

  const input = normalizeRhythmInput(data);

  const result = sync.acceptRhythmInput(
    session.id,
    input
  );

  assert(
    result !== false,
    'RHYTHM_INPUT_REJECTED',
    '현재 리듬게임 입력을 처리할 수 없습니다.'
  );

  return {accepted:true};
}


/* =========================================================
   28. GAME STATE REQUEST
========================================================= */

function handleGameSnapshot(session) {
  const membership = requireMembership(session);

  return {
    room:rooms.getSnapshot(
      membership.roomId
    ),

    game:sync.getSnapshot(
      membership.roomId
    )
  };
}


/* =========================================================
   29. SAFE PRESET CHAT
========================================================= */

function handleChat(session,data) {
  const membership = requireMembership(session);

  assert(
    typeof data.messageId === 'string' &&
    own(PRESET_MESSAGES,data.messageId),
    'INVALID_MESSAGE',
    '등록된 게임 메시지만 사용할 수 있습니다.'
  );

  assert(
    Date.now() >= session.chatAvailableAt,
    'CHAT_COOLDOWN',
    '메시지를 너무 빠르게 보내고 있습니다.'
  );

  session.chatAvailableAt = Date.now()+2000;

  const message = {
    senderId:session.id,
    senderName:session.name,

    messageId:data.messageId,

    content:PRESET_MESSAGES[data.messageId],

    timestamp:Date.now(),

    fictional:true
  };

  for (
    const playerId of
    rooms.getMemberIds(membership.roomId)
  ) {
    const recipient = sessions.get(playerId);

    if (!recipient) continue;

    if (
      recipient.mutedPlayers.has(session.id)
    ) continue;

    sendToPlayer(
      playerId,
      SERVER_EVENTS.CHAT_PRESET,
      message
    );
  }

  return {delivered:true};
}


/* =========================================================
   30. PLAYER MUTE
========================================================= */

function handleMute(session,data) {
  const targetId = identifier(
    data.playerId,
    '참가자'
  );

  requireOtherMember(session,targetId);

  const muted = boolean(
    data.muted ?? true,
    '차단 설정'
  );

  if (muted) {
    session.mutedPlayers.add(targetId);

  } else {
    session.mutedPlayers.delete(targetId);
  }

  return {
    playerId:targetId,
    muted
  };
}


/* =========================================================
   31. PLAYER REPORT
========================================================= */

async function handleReport(session,data) {
  const targetId = identifier(
    data.playerId,
    '참가자'
  );

  const membership = requireOtherMember(
    session,
    targetId
  );

  const reason = enumValue(
    data.reason,
    REPORT_REASONS,
    '신고 사유'
  );

  assert(
    session.reportedPlayers.size < 20,
    'REPORT_LIMIT',
    '현재 세션의 신고 한도에 도달했습니다.'
  );

  const reportKey =
    `${targetId}:${reason}`;

  assert(
    !session.reportedPlayers.has(reportKey),
    'DUPLICATE_REPORT',
    '이미 같은 사유로 신고했습니다.'
  );

  // Reserve the key before asynchronous storage.
  session.reportedPlayers.add(reportKey);

  const report = {
    id:randomUUID(),
    roomId:membership.roomId,
    reporterId:session.id,
    targetId,
    reason,
    createdAt:Date.now()
  };

  try {
    const result = await persistence.saveReport(
      report
    );

    assert(
      result !== false,
      'REPORT_SAVE_FAILED',
      '신고 기록을 저장하지 못했습니다.'
    );

    return {
      reportId:report.id,
      saved:true
    };

  } catch (error) {
    session.reportedPlayers.delete(reportKey);

    throw error;
  }
}


/* =========================================================
   32. AUTHENTICATED REQUEST ROUTER
========================================================= */

async function routeRequest(
  session,type,data
) {
  switch (type) {

    case SERVER_EVENTS.ROOM_CREATE:
      return handleRoomCreate(session,data);

    case SERVER_EVENTS.ROOM_JOIN:
      return handleRoomJoin(session,data);

    case SERVER_EVENTS.ROOM_LEAVE:
      return handleRoomLeave(session);

    case SERVER_EVENTS.ROOM_READY:
      return handleRoomReady(session,data);

    case SERVER_EVENTS.ROOM_SETTINGS:
      return handleRoomSettings(session,data);

    case SERVER_EVENTS.ROOM_KICK:
      return handleRoomKick(session,data);

    case SERVER_EVENTS.ROOM_START:
      return handleRoomStart(session);

    case SERVER_EVENTS.ROOM_STATE: {
      const membership =
        requireMembership(session);

      return rooms.getSnapshot(
        membership.roomId
      );
    }

    case SERVER_EVENTS.GAME_INPUT:
      return handleGameInput(session,data);

    case SERVER_EVENTS.RHYTHM_INPUT:
      return handleRhythmInput(session,data);

    case SERVER_EVENTS.GAME_SNAPSHOT:
      return handleGameSnapshot(session);

    case SERVER_EVENTS.CHAT_PRESET:
      return handleChat(session,data);

    case SERVER_EVENTS.PLAYER_MUTE:
      return handleMute(session,data);

    case SERVER_EVENTS.PLAYER_REPORT:
      return handleReport(session,data);

    case SERVER_EVENTS.PING:
      return {
        serverTime:Date.now()
      };

    default:
      reject(
        'UNKNOWN_EVENT',
        '지원하지 않는 게임 요청입니다.'
      );
  }
}


/* =========================================================
   33. INBOUND MESSAGE HANDLER
========================================================= */

async function handleMessage(
  socket,raw,isBinary
) {
  if (shuttingDown) return;

  if (isBinary) {
    socket.close(1003,'JSON messages only');

    return;
  }

  if (!socket.rateLimiter.consume()) {
    socket.rateViolations++;

    sendError(
      socket,
      null,
      new ServerError(
        'RATE_LIMIT',
        '게임 요청이 너무 많습니다.'
      )
    );

    if (socket.rateViolations >= 10) {
      socket.close(1008,'Rate limit exceeded');
    }

    return;
  }

  let message;

  try {
    message = JSON.parse(
      raw.toString('utf8')
    );

  } catch {
    socket.invalidMessages++;

    if (socket.invalidMessages >= 3) {
      socket.close(1007,'Invalid JSON');
    }

    return;
  }

  let requestId = null;

  try {
    assert(
      isObject(message),
      'INVALID_MESSAGE',
      '메시지 형식이 올바르지 않습니다.'
    );

    assert(
      typeof message.type === 'string' &&
      /^[A-Z_]{1,40}$/.test(message.type),
      'INVALID_EVENT',
      '요청 종류가 올바르지 않습니다.'
    );

    if (message.requestId != null) {
      requestId = identifier(
        message.requestId,
        '요청 ID'
      );
    }

    const data = message.data ?? {};

    assert(
      isObject(data),
      'INVALID_INPUT',
      '요청 데이터 형식이 올바르지 않습니다.'
    );

    if (message.type === SERVER_EVENTS.HELLO) {
      return handleHello(
        socket,data,requestId
      );
    }

    const session = sessions.get(
      socket.sessionId
    );

    assert(
      session &&
      session.socket === socket,
      'AUTH_REQUIRED',
      '먼저 게임 서버에 로그인해주세요.'
    );

    session.lastSeenAt = Date.now();

    const result = await routeRequest(
      session,
      message.type,
      data
    );

    if (session.socket !== socket) {
      return;
    }

    // Frequent movement inputs can omit request IDs
    // to avoid unnecessary response traffic.
    if (
      requestId !== null ||
      ![
        SERVER_EVENTS.GAME_INPUT,
        SERVER_EVENTS.RHYTHM_INPUT
      ].includes(message.type)
    ) {
      acknowledge(
        socket,
        requestId,
        result ?? {}
      );
    }

  } catch (error) {
    sendError(socket,requestId,error);
  }
}


/* =========================================================
   34. WEBSOCKET CONNECTION LIFECYCLE
========================================================= */

wss.on('connection',(socket,request)=>{
  const ip = requestIP(request);

  incrementIP(ip);

  socket.connectionId = randomUUID();

  socket.sessionId = null;

  socket.alive = true;

  socket.invalidMessages = 0;

  socket.rateViolations = 0;

  socket.pendingRequests = 0;

  socket.rateLimiter = new TokenBucket(
    SERVER_CONFIG.requestRate,
    SERVER_CONFIG.requestBurst
  );

  socket.authenticationTimer = setTimeout(()=>{
    if (!socket.sessionId) {
      socket.close(
        1008,
        'Authentication timeout'
      );
    }
  },SERVER_CONFIG.authenticationTimeout);

  socket.on('pong',()=>{
    socket.alive = true;

    socket.rateViolations = Math.max(
      0,
      socket.rateViolations-1
    );
  });

  socket.on('error',()=>{
    socket.terminate();
  });

  socket.on('message',(raw,isBinary)=>{
    if (socket.pendingRequests >= 16) {
      socket.close(
        1013,
        'Too many pending requests'
      );

      return;
    }

    socket.pendingRequests++;

    Promise.resolve(
      handleMessage(socket,raw,isBinary)
    )
      .catch(error=>{
        sendError(socket,null,error);
      })
      .finally(()=>{
        socket.pendingRequests--;
      });
  });

  socket.on('close',()=>{
    clearTimeout(
      socket.authenticationTimer
    );

    decrementIP(ip);

    const session = sessions.detach(socket);

    if (!session) return;

    try {
      const membership = rooms.disconnect(
        session.id
      );

      sync.disconnectPlayer(session.id);

      if (membership) {
        publishRoom(membership.roomId);
      }

    } catch (error) {
      log('error','Disconnect cleanup failed',{
        error:String(error.message || error)
      });
    }
  });

  send(socket,'WELCOME',{
    server:SERVER_CONFIG.name,

    version:SERVER_CONFIG.version,

    protocolVersion:
      SERVER_CONFIG.protocolVersion,

    authenticationRequired:true,

    maximumPlayers:
      SERVER_CONFIG.maximumPlayersPerRoom,

    fictional:true
  });
});


/* =========================================================
   35. HEARTBEAT ENGINE
========================================================= */

let heartbeatTimer = null;

function startHeartbeat() {
  heartbeatTimer = setInterval(()=>{
    for (const socket of wss.clients) {
      if (socket.readyState !== WebSocket.OPEN) {
        continue;
      }

      if (!socket.alive) {
        socket.terminate();

        continue;
      }

      socket.alive = false;

      try {
        socket.ping();

      } catch {
        socket.terminate();
      }
    }
  },SERVER_CONFIG.heartbeatInterval);
}


/* =========================================================
   36. RECONNECTION SESSION CLEANUP
========================================================= */

let cleanupTimer = null;

function startSessionCleanup() {
  cleanupTimer = setInterval(()=>{
    connectionLimiter.cleanup();

    for (const session of sessions.getExpired()) {
      try {
        const membership = rooms.getMembership(
          session.id
        );

        if (membership) {
          rooms.leave(session.id);

          sync.removePlayer(session.id);

          publishRoom(membership.roomId);
        }

        sessions.remove(session.id);

      } catch (error) {
        log('error','Session cleanup failed',{
          error:String(error.message || error)
        });
      }
    }
  },SERVER_CONFIG.sessionCleanupInterval);
}


/* =========================================================
   37. AUTHORITATIVE GAME LOOP
========================================================= */

let gameLoopTimer = null;

let tickCount = 0;

let lastTick = performance.now();

let accumulator = 0;

let tickErrors = 0;

function startGameLoop() {
  const step = 1/SERVER_CONFIG.serverTickRate;

  lastTick = performance.now();

  gameLoopTimer = setInterval(()=>{
    if (!initialized || shuttingDown) return;

    const now = performance.now();

    const elapsed = clamp(
      (now-lastTick)/1000,
      0,
      0.20
    );

    lastTick = now;

    accumulator += elapsed;

    let updates = 0;

    while (
      accumulator >= step &&
      updates < 5
    ) {
      try {
        sync.tick(step);

        tickCount++;

        tickErrors = 0;

      } catch (error) {
        tickErrors++;

        log('error','Game tick failed',{
          error:String(error.message || error)
        });

        if (tickErrors >= 5) {
          void shutdown('GAME_LOOP_FAILURE');

          return;
        }
      }

      accumulator -= step;

      updates++;
    }

    if (updates === 5) {
      accumulator = Math.min(
        accumulator,step
      );
    }
  },Math.floor(1000/SERVER_CONFIG.serverTickRate));
}


/* =========================================================
   38. SERVER DIAGNOSTICS
========================================================= */

export function getServerDiagnostics() {
  return {
    version:SERVER_CONFIG.version,

    protocolVersion:
      SERVER_CONFIG.protocolVersion,

    initialized,
    shuttingDown,

    uptimeSeconds:Math.floor(
      (Date.now()-startedAt)/1000
    ),

    connectedSockets:wss.clients.size,

    connectedPlayers:
      sessions.getConnectedCount(),

    totalSessions:sessions.sessions.size,

    trackedIPs:ipConnections.size,

    tickCount,

    targetTickRate:
      SERVER_CONFIG.serverTickRate,

    pendingResults:pendingResults.size,

    integrations:{
      rooms:Boolean(rooms),
      sync:Boolean(sync),
      persistence:Boolean(persistence)
    }
  };
}


/* =========================================================
   39. GRACEFUL SHUTDOWN
========================================================= */

async function shutdown(reason='SHUTDOWN') {
  if (shuttingDown) return;

  shuttingDown = true;

  initialized = false;

  log('info','Server shutting down',{
    reason
  });

  clearInterval(heartbeatTimer);
  clearInterval(cleanupTimer);
  clearInterval(gameLoopTimer);

  // Bound the shutdown duration in case a module hangs.
  const forceExit = setTimeout(()=>{
    process.exit(1);
  },15000);

  forceExit.unref();

  let successful = true;

  try {
    for (const socket of wss.clients) {
      send(
        socket,
        SERVER_EVENTS.SERVER_SHUTDOWN,
        {
          message:'온라인 서버가 종료됩니다.'
        }
      );

      socket.close(1001,'Server shutdown');
    }

    await Promise.allSettled(
      [...pendingResults.values()]
    );

    await persistence?.flush();

    sync?.dispose();

    rooms?.dispose();

    await persistence?.close();

  } catch (error) {
    successful = false;

    log('error','Shutdown failed',{
      error:String(error.message || error)
    });
  }

  for (const socket of wss.clients) {
    socket.terminate();
  }

  wss.close();

  await new Promise(resolve=>{
    if (!server.listening) {
      resolve();

      return;
    }

    server.close(()=>resolve());
  });

  clearTimeout(forceExit);

  const abnormal = [
    'GAME_LOOP_FAILURE',
    'UNCAUGHT_EXCEPTION',
    'UNHANDLED_REJECTION'
  ].includes(reason);

  log('info','Server stopped');

  process.exitCode =
    successful && !abnormal ? 0 : 1;
}


/* =========================================================
   40. PROCESS SIGNALS
========================================================= */

process.once('SIGINT',()=>{
  void shutdown('SIGINT');
});

process.once('SIGTERM',()=>{
  void shutdown('SIGTERM');
});

process.on('uncaughtException',error=>{
  log('error','Uncaught exception',{
    error:String(error.message || error)
  });

  void shutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection',error=>{
  log('error','Unhandled rejection',{
    error:String(error?.message || error)
  });

  void shutdown('UNHANDLED_REJECTION');
});


/* =========================================================
   41. SERVER STARTUP
========================================================= */

export async function startServer() {
  if (
    initialized ||
    shuttingDown
  ) return false;

  try {
    await initializeModules();

    await new Promise((resolve,rejectPromise)=>{
      const onError = error=>{
        server.off('listening',onListening);

        rejectPromise(error);
      };

      const onListening = ()=>{
        server.off('error',onError);

        resolve();
      };

      server.once('error',onError);

      server.once('listening',onListening);

      server.listen(
        SERVER_CONFIG.port,
        SERVER_CONFIG.host
      );
    });

    startHeartbeat();

    startSessionCleanup();

    startGameLoop();

    log('info','BWP ONLINE SERVER STARTED',{
      version:SERVER_CONFIG.version,

      host:SERVER_CONFIG.host,
      port:SERVER_CONFIG.port,

      websocketPath:
        SERVER_CONFIG.websocketPath,

      privateRooms:true,

      maximumPlayers:
        SERVER_CONFIG.maximumPlayersPerRoom,

      targetTickRate:
        SERVER_CONFIG.serverTickRate,

      allowedOrigins:[...allowedOrigins]
    });

    console.log(`
================================================

          BIATHLON WORLD PRO

            ONLINE SERVER PRO

  SERVER VERSION : ${SERVER_CONFIG.version}
  SERVER STATUS  : ONLINE
  PRIVATE ROOMS  : ENABLED
  MAX PLAYERS    : ${SERVER_CONFIG.maximumPlayersPerRoom}
  SERVER TICK    : ${SERVER_CONFIG.serverTickRate} Hz
  RECONNECT      : 120 seconds
  CROSSPLAY      : COMMON WEB PROTOCOL

================================================
    `);

    return true;

  } catch (error) {
    initialized = false;

    log('error','Server startup failed',{
      error:String(error.message || error)
    });

    try {
      sync?.dispose();

      rooms?.dispose();

      await persistence?.close();

    } catch {
      // Startup cleanup failed.
    }

    process.exitCode = 1;

    return false;
  }
}

await startServer();


/* =========================================================
   BIATHLON WORLD PRO

   ONE WORLD
   ONE SPORT
   PLAY WITH FRIENDS

   BWP ONLINE MULTIPLAYER

   END OF FILE 33 / 37
========================================================= */
