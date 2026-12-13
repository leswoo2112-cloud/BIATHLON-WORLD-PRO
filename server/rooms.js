
/* =========================================================
   BIATHLON WORLD PRO
   FILE 34 / 37 — server/rooms.js

   ONLINE FRIEND ROOM SYSTEM PRO
   VERSION: 0.8.0

   PRIVATE MULTIPLAYER ROOMS
   SECURE INVITATION CODES
   HOST AUTHORIZATION
   READY STATE MANAGEMENT
   AI PARTICIPANT GENERATION
   AUTOMATIC TEAM ASSIGNMENT
   VIRTUAL RELAY TEAMS
   SPECTATOR MODE
   RECONNECTION SUPPORT
   HOST MIGRATION
   REMATCH SYSTEM
   SERVER MODULE INTEGRATION

   All competitions are fictional ski racing games.
   Rhythm challenges use abstract button inputs only.
========================================================= */

import {
  randomUUID,
  randomInt,
  randomBytes
} from 'node:crypto';


/* =========================================================
   01. ROOM CONFIGURATION
========================================================= */

export const ROOM_CONFIG = Object.freeze({
  version: '0.8.0',

  maximumRooms: 200,

  minimumPlayers: 2,

  maximumPlayers: 48,

  maximumSpectators: 16,

  defaultPlayers: 16,

  defaultAICount: 0,

  invitationCodeLength: 8,

  invitationAlphabet:
    'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',

  privateOnly: true,

  defaultVenue: 'bwp-venue-kor-1',

  defaultFormat: 'sprint',

  defaultWeather: 'clear',

  maximumAI: 46,

  maximumRoomHistory: 30
});


export const ROOM_PHASES = Object.freeze({
  LOBBY: 'lobby',
  RACING: 'racing',
  CLOSED: 'closed'
});


export const ROOM_ROLES = Object.freeze({
  PLAYER: 'player',
  SPECTATOR: 'spectator'
});


export const ROOM_FORMATS = Object.freeze({
  sprint: {
    name: '스프린트',
    teamSize: 1
  },

  individual: {
    name: '개인 경기',
    teamSize: 1
  },

  pursuit: {
    name: '추적 경기',
    teamSize: 1
  },

  massStart: {
    name: '동시 출발',
    teamSize: 1
  },

  relay: {
    name: '계주',
    teamSize: 4
  },

  mixedRelay: {
    name: '혼성 계주',
    teamSize: 4
  },

  singleMixedRelay: {
    name: '싱글 혼성 계주',
    teamSize: 2
  }
});


export const ROOM_WEATHER = Object.freeze({
  clear: '맑음',
  cloudy: '흐림',
  snow: '눈',
  fog: '안개'
});


/* =========================================================
   02. COUNTRY DATABASE
========================================================= */

export const ROOM_COUNTRIES = Object.freeze({
  KOR: '대한민국',
  CHN: '중국',
  JPN: '일본',
  KAZ: '카자흐스탄',

  NOR: '노르웨이',
  SWE: '스웨덴',
  FIN: '핀란드',
  FRA: '프랑스',
  GER: '독일',
  ITA: '이탈리아',
  AUT: '오스트리아',
  SUI: '스위스',

  BEL: '벨기에',
  CZE: '체코',
  POL: '폴란드',
  UKR: '우크라이나',
  SLO: '슬로베니아',
  SVK: '슬로바키아',
  ROU: '루마니아',

  EST: '에스토니아',
  LAT: '라트비아',
  LTU: '리투아니아',

  USA: '미국',
  CAN: '캐나다',
  AUS: '호주'
});


/* =========================================================
   03. FICTIONAL VENUE DATABASE
========================================================= */

const VENUE_NAMES = {
  KOR: [
    '한빛 설원 경기장'
  ],

  CHN: [
    'Dragon Snow Arena',
    'Northern Dragon Winter Park'
  ],

  JPN: [
    'Hikari Snow Arena'
  ],

  KAZ: [
    'Steppe Horizon Arena'
  ],

  NOR: [
    'Northern Fjord Arena',
    'Aurora Snow Park'
  ],

  SWE: [
    'Silver Forest Arena',
    'Northern Pine Park'
  ],

  FIN: [
    'Polar Lake Arena',
    'Arctic Forest Park'
  ],

  FRA: [
    'Mont Blanc Horizon Arena'
  ],

  GER: [
    'Winterwald Arena',
    'Alpenstern Park',
    'Eisberg Stadium'
  ],

  ITA: [
    'Monte Argento Arena',
    'Dolomite Horizon Park',
    'Valle Bianca Stadium'
  ],

  AUT: [
    'Alpenkrone Arena',
    'Glacier Valley Park'
  ],

  SUI: [
    'Silver Alpine Arena'
  ],

  BEL: [
    'Winter Arden Arena'
  ],

  CZE: [
    'Bohemian Snow Arena'
  ],

  POL: [
    'White Eagle Arena'
  ],

  UKR: [
    'Carpathian Horizon Arena'
  ],

  SLO: [
    'Emerald Alpine Arena'
  ],

  SVK: [
    'Tatra Horizon Arena'
  ],

  ROU: [
    'Carpathian Snow Arena'
  ],

  EST: [
    'Baltic Pine Arena'
  ],

  LAT: [
    'Amber Snow Arena'
  ],

  LTU: [
    'Amber Winter Arena'
  ],

  USA: [
    'Summit Ridge Arena',
    'Rocky Snow Park'
  ],

  CAN: [
    'Maple Snow Arena'
  ],

  AUS: [
    'Southern Alpine Arena'
  ]
};


export const ROOM_VENUES = Object.freeze(
  Object.entries(VENUE_NAMES).flatMap(
    ([country,names]) =>
      names.map((name,index)=>
        Object.freeze({
          id:
            `bwp-venue-${country.toLowerCase()}-${index+1}`,

          name,

          country,

          countryName:
            ROOM_COUNTRIES[country],

          fictional:true
        })
      )
  )
);


const VENUE_MAP = new Map(
  ROOM_VENUES.map(venue=>[
    venue.id,
    venue
  ])
);


/* =========================================================
   04. FICTIONAL TEAM DATABASE
========================================================= */

export const ROOM_TEAMS = Object.freeze([
  {name:'SILVER STARS',color:'#a9c7e6'},
  {name:'POLAR WOLVES',color:'#477dcc'},
  {name:'ARCTIC EAGLES',color:'#d3aa53'},
  {name:'NORDIC FOXES',color:'#bd6262'},
  {name:'WINTER FALCONS',color:'#61b59e'},
  {name:'SNOW PHOENIX',color:'#ad93d3'},
  {name:'GLACIER TITANS',color:'#68b5d5'},
  {name:'FROST LIONS',color:'#cf995b'},
  {name:'ALPINE STORM',color:'#a2b8cb'},
  {name:'AURORA KNIGHTS',color:'#7b91d7'},
  {name:'CRYSTAL BEARS',color:'#90a7ba'},
  {name:'ICE HORIZON',color:'#77bfae'}
].map(Object.freeze));


/* =========================================================
   05. UTILITIES
========================================================= */

const own = (object,key)=>
  Object.hasOwn(object,key);

const isObject = value=>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value);

function clone(value) {
  return value == null
    ? value
    : structuredClone(value);
}

function validId(value) {
  return (
    typeof value === 'string' &&
    /^[a-zA-Z0-9:_-]{1,100}$/.test(value)
  );
}

function validInteger(value,min,max) {
  return (
    Number.isInteger(value) &&
    value>=min &&
    value<=max
  );
}

function safeInteger(value,min,max,fallback) {
  return validInteger(value,min,max)
    ? value
    : fallback;
}

function cleanText(value,max=80) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g,'')
    .trim()
    .slice(0,max);
}

function randomSeed() {
  return randomBytes(4).readUInt32LE(0);
}

function shuffle(source) {
  const result = source.slice();

  for (let i=result.length-1; i>0; i--) {
    const j = randomInt(i+1);

    [result[i],result[j]] =
      [result[j],result[i]];
  }

  return result;
}

function createInvitationCode() {
  let code = '';

  const alphabet =
    ROOM_CONFIG.invitationAlphabet;

  for (
    let i=0;
    i<ROOM_CONFIG.invitationCodeLength;
    i++
  ) {
    code += alphabet[
      randomInt(alphabet.length)
    ];
  }

  return code;
}

function normalizeCode(value) {
  if (typeof value!=='string') {
    return null;
  }

  const code = value.trim().toUpperCase();

  return /^[A-Z0-9]{8}$/.test(code)
    ? code
    : null;
}


/* =========================================================
   06. ROOM SETTINGS
========================================================= */

export function normalizeRoomSettings(
  source={},
  maximumPlayers=ROOM_CONFIG.maximumPlayers
) {
  if (!isObject(source)) {
    return null;
  }

  const settings = {
    format:
      source.format ??
      ROOM_CONFIG.defaultFormat,

    venueId:
      source.venueId ??
      ROOM_CONFIG.defaultVenue,

    maxPlayers:
      source.maxPlayers ??
      Math.min(
        maximumPlayers,
        ROOM_CONFIG.defaultPlayers
      ),

    aiCount:
      source.aiCount ??
      ROOM_CONFIG.defaultAICount,

    weather:
      source.weather ??
      ROOM_CONFIG.defaultWeather,

    rhythmEnabled:
      source.rhythmEnabled ?? true,

    spectatorsEnabled:
      source.spectatorsEnabled ?? true,

    private:true
  };

  if (!own(ROOM_FORMATS,settings.format)) {
    return null;
  }

  if (!VENUE_MAP.has(settings.venueId)) {
    return null;
  }

  if (!own(ROOM_WEATHER,settings.weather)) {
    return null;
  }

  if (
    !validInteger(
      settings.maxPlayers,
      ROOM_CONFIG.minimumPlayers,
      maximumPlayers
    )
  ) return null;

  if (
    !validInteger(
      settings.aiCount,
      0,
      Math.min(
        ROOM_CONFIG.maximumAI,
        settings.maxPlayers-2
      )
    )
  ) return null;

  if (
    typeof settings.rhythmEnabled !== 'boolean' ||
    typeof settings.spectatorsEnabled !== 'boolean'
  ) return null;

  return settings;
}


/* =========================================================
   07. AI PLAYER FACTORY
========================================================= */

export class RoomAIPlayerFactory {

  constructor() {
    this.countries =
      Object.keys(ROOM_COUNTRIES);
  }

  create(raceId,index) {
    const country =
      this.countries[
        randomInt(this.countries.length)
      ];

    return {
      id:`ai-${raceId}-${index+1}`,

      name:
        `AI ${country} ${
          String(index+1).padStart(2,'0')
        }`,

      country,

      device:'server',

      role:'player',

      ready:true,

      connected:true,

      isAI:true,

      human:false,

      rating:randomInt(55,91),

      teamId:null,

      fictional:true
    };
  }

  createRoster(raceId,count) {
    if (
      !validInteger(
        count,
        0,
        ROOM_CONFIG.maximumAI
      )
    ) return [];

    return Array.from(
      {length:count},
      (_,index)=>this.create(raceId,index)
    );
  }
}


/* =========================================================
   08. AUTOMATIC TEAM ENGINE

   Team formats use fictional game rules.
   Mixed-format eligibility is not based on real
   personal or demographic information.
========================================================= */

export class RoomTeamEngine {

  assign(participants,format,raceId) {
    const definition = ROOM_FORMATS[format];

    if (!definition) return null;

    const teamSize = definition.teamSize;

    if (teamSize===1) {
      return {
        teams:[],

        participants:participants.map(
          participant=>({
            ...participant,
            teamId:null
          })
        )
      };
    }

    if (
      participants.length<teamSize*2 ||
      participants.length%teamSize!==0
    ) {
      return null;
    }

    const teamCount =
      participants.length/teamSize;

    const teams = Array.from(
      {length:teamCount},
      (_,index)=>({
        id:`team-${raceId}-${index+1}`,

        name:
          ROOM_TEAMS[index]?.name ||
          `BWP TEAM ${index+1}`,

        color:
          ROOM_TEAMS[index]?.color ||
          '#7299be',

        members:[],

        humanCount:0,

        aiCount:0,

        fictional:true
      })
    );

    const humans = shuffle(
      participants.filter(
        participant=>!participant.isAI
      )
    );

    const aiPlayers = shuffle(
      participants.filter(
        participant=>participant.isAI
      )
    );

    const assignPlayer = participant=>{
      const candidates = teams
        .filter(
          team=>team.members.length<teamSize
        )
        .sort((a,b)=>
          a.members.length-b.members.length ||
          a.humanCount-b.humanCount
        );

      const team = candidates[0];

      if (!team) return false;

      team.members.push({
        ...participant,
        teamId:team.id
      });

      if (participant.isAI) {
        team.aiCount++;

      } else {
        team.humanCount++;
      }

      return true;
    };

    for (const participant of [
      ...humans,
      ...aiPlayers
    ]) {
      if (!assignPlayer(participant)) {
        return null;
      }
    }

    const assigned = [];

    for (const team of teams) {
      team.members = shuffle(team.members)
        .map((participant,index)=>({
          ...participant,

          relayOrder:index+1
        }));

      assigned.push(...team.members);
    }

    return {
      teams,

      participants:assigned
    };
  }

  getTeamSize(format) {
    return ROOM_FORMATS[format]?.teamSize || 1;
  }

  validateParticipantCount(count,format) {
    const size = this.getTeamSize(format);

    if (size===1) {
      return count>=2 && count<=48;
    }

    return (
      count>=size*2 &&
      count<=48 &&
      count%size===0
    );
  }
}


/* =========================================================
   09. MAIN ROOM MANAGER
========================================================= */

export class BWPRoomManager {

  constructor(options={}) {
    this.maximumRooms = safeInteger(
      options.maximumRooms,
      1,
      ROOM_CONFIG.maximumRooms,
      ROOM_CONFIG.maximumRooms
    );

    this.maximumPlayers = safeInteger(
      options.maximumPlayers,
      2,
      ROOM_CONFIG.maximumPlayers,
      ROOM_CONFIG.maximumPlayers
    );

    this.maximumSpectators = safeInteger(
      options.maximumSpectators,
      0,
      ROOM_CONFIG.maximumSpectators,
      ROOM_CONFIG.maximumSpectators
    );

    // Friend-invitation rooms remain private.
    this.privateOnly = true;

    this.getPlayer =
      typeof options.getPlayer==='function'
        ? options.getPlayer
        : null;

    this.rooms = new Map();

    this.invitationIndex = new Map();

    this.memberships = new Map();

    this.aiFactory =
      new RoomAIPlayerFactory();

    this.teamEngine =
      new RoomTeamEngine();

    this.disposed = false;

    this.createdRooms = 0;

    this.completedRaces = 0;
  }


  /* =======================================================
     10. PLAYER NORMALIZATION
  ======================================================= */

  normalizePlayer(profile,role='player') {
    if (
      !isObject(profile) ||
      !validId(profile.id)
    ) return null;

    if (
      !['player','spectator'].includes(role)
    ) return null;

    let source = profile;

    if (this.getPlayer) {
      source = this.getPlayer(profile.id);

      if (!source) return null;
    }

    return {
      id:profile.id,

      name:
        cleanText(source.name) ||
        'BWP PLAYER',

      country:
        own(ROOM_COUNTRIES,source.country)
          ? source.country
          : 'KOR',

      device:
        ['pc','tablet','mobile']
          .includes(source.device)
          ? source.device
          : 'pc',

      role,

      ready:false,

      connected:source.connected!==false,

      joinedAt:Date.now(),

      disconnectedAt:null,

      human:true,

      isAI:false,

      fictional:true
    };
  }


  /* =======================================================
     11. INVITATION CODE MANAGEMENT
  ======================================================= */

  generateInvitationCode() {
    for (let attempt=0; attempt<100; attempt++) {
      const code = createInvitationCode();

      if (!this.invitationIndex.has(code)) {
        return code;
      }
    }

    throw new Error(
      'Unable to allocate invitation code.'
    );
  }

  findRoomByCode(code) {
    const normalized = normalizeCode(code);

    if (!normalized) return null;

    const roomId =
      this.invitationIndex.get(normalized);

    return this.rooms.get(roomId) || null;
  }


  /* =======================================================
     12. ROOM ACCESS
  ======================================================= */

  getRoom(roomId) {
    return this.rooms.get(roomId) || null;
  }

  getMembership(playerId) {
    const membership =
      this.memberships.get(playerId);

    return membership
      ? clone(membership)
      : null;
  }

  getRoomByPlayer(playerId) {
    const membership =
      this.memberships.get(playerId);

    return membership
      ? this.getRoom(membership.roomId)
      : null;
  }

  getMemberIds(roomId) {
    const room = this.getRoom(roomId);

    if (!room) return [];

    return [...room.members.keys()];
  }

  getPlayers(roomId) {
    const room = this.getRoom(roomId);

    if (!room) return [];

    return [...room.members.values()]
      .filter(member=>member.role==='player')
      .map(clone);
  }

  getSpectators(roomId) {
    const room = this.getRoom(roomId);

    if (!room) return [];

    return [...room.members.values()]
      .filter(member=>member.role==='spectator')
      .map(clone);
  }

  isHost(room,playerId) {
    return Boolean(
      room &&
      room.hostId===playerId &&
      room.members.get(playerId)?.connected
    );
  }

  touch(room) {
    room.updatedAt = Date.now();

    room.revision++;
  }


  /* =======================================================
     13. PRIVATE ROOM CREATION
  ======================================================= */

  create(profile,settings={}) {
    if (
      this.disposed ||
      this.rooms.size>=this.maximumRooms
    ) return false;

    const player = this.normalizePlayer(
      profile,
      'player'
    );

    if (
      !player ||
      !player.connected ||
      this.memberships.has(player.id)
    ) return false;

    const normalized = normalizeRoomSettings(
      settings,
      this.maximumPlayers
    );

    if (!normalized) return false;

    const id = randomUUID();

    const code =
      this.generateInvitationCode();

    const room = {
      id,

      code,

      hostId:player.id,

      phase:ROOM_PHASES.LOBBY,

      settings:normalized,

      members:new Map(),

      activeRaceId:null,

      lastRaceId:null,

      raceNumber:0,

      raceHistory:[],

      teams:[],

      starting:false,

      createdAt:Date.now(),

      updatedAt:Date.now(),

      revision:1,

      fictional:true
    };

    room.members.set(player.id,player);

    this.rooms.set(room.id,room);

    this.invitationIndex.set(
      room.code,
      room.id
    );

    this.memberships.set(player.id,{
      roomId:room.id,
      role:'player'
    });

    this.createdRooms++;

    return {
      roomId:room.id,

      code:room.code,

      invitationCode:room.code,

      role:'player',

      room:this.getSnapshot(room.id)
    };
  }


  /* =======================================================
     14. ROOM JOIN
  ======================================================= */

  join(profile,code,options={}) {
    if (this.disposed) return false;

    const room =
      this.findRoomByCode(code);

    if (
      !room ||
      room.phase===ROOM_PHASES.CLOSED
    ) return false;

    if (
      options.spectator!=null &&
      typeof options.spectator!=='boolean'
    ) return false;

    const role =
      options.spectator===true
        ? 'spectator'
        : 'player';

    const player =
      this.normalizePlayer(profile,role);

    if (
      !player ||
      !player.connected ||
      this.memberships.has(player.id)
    ) return false;

    const players =
      this.getPlayers(room.id);

    const spectators =
      this.getSpectators(room.id);

    if (role==='player') {
      if (
        room.phase!==ROOM_PHASES.LOBBY ||
        room.starting
      ) return false;

      if (
        players.length+
        room.settings.aiCount>=
        room.settings.maxPlayers
      ) return false;

    } else {
      if (
        !room.settings.spectatorsEnabled ||
        spectators.length>=
          this.maximumSpectators
      ) return false;
    }

    room.members.set(player.id,player);

    this.memberships.set(player.id,{
      roomId:room.id,
      role
    });

    if (role==='player') {
      if (!room.hostId) {
        room.hostId = player.id;
      }

      this.resetReadyStates(room);
    }

    this.touch(room);

    return {
      roomId:room.id,

      code:room.code,

      invitationCode:room.code,

      role,

      room:this.getSnapshot(room.id)
    };
  }


  /* =======================================================
     15. HOST MIGRATION
  ======================================================= */

  migrateHost(room) {
    const players =
      [...room.members.values()]
        .filter(member=>member.role==='player')
        .sort((a,b)=>a.joinedAt-b.joinedAt);

    const currentHost =
      room.members.get(room.hostId);

    if (
      currentHost?.role==='player' &&
      currentHost.connected
    ) {
      return currentHost.id;
    }

    const next =
      players.find(member=>member.connected) ||
      players[0] ||
      null;

    room.hostId = next?.id || null;

    return room.hostId;
  }


  /* =======================================================
     16. ROOM LEAVE
  ======================================================= */

  leave(playerId) {
    const membership =
      this.memberships.get(playerId);

    if (!membership) return false;

    const room =
      this.getRoom(membership.roomId);

    if (!room) {
      this.memberships.delete(playerId);

      return false;
    }

    const member =
      room.members.get(playerId);

    if (!member || room.starting) {
      return false;
    }

    room.members.delete(playerId);

    this.memberships.delete(playerId);

    if (!room.members.size) {
      this.closeRoom(room.id);

      return {
        roomId:room.id,
        left:true,
        closed:true
      };
    }

    if (room.hostId===playerId) {
      this.migrateHost(room);
    }

    if (
      member.role==='player' &&
      room.phase===ROOM_PHASES.LOBBY
    ) {
      this.resetReadyStates(room);
    }

    this.touch(room);

    return {
      roomId:room.id,

      left:true,

      closed:false,

      hostId:room.hostId
    };
  }


  /* =======================================================
     17. HOST REMOVE PLAYER
  ======================================================= */

  kick(hostId,targetId) {
    const room =
      this.getRoomByPlayer(hostId);

    if (
      !room ||
      !this.isHost(room,hostId) ||
      room.phase!==ROOM_PHASES.LOBBY ||
      room.starting ||
      targetId===hostId ||
      !room.members.has(targetId)
    ) return false;

    const removed = this.leave(targetId);

    if (!removed) return false;

    return {
      roomId:room.id,

      playerId:targetId,

      removed:true
    };
  }


  /* =======================================================
     18. READY STATE MANAGEMENT
  ======================================================= */

  resetReadyStates(room) {
    for (const member of room.members.values()) {
      if (member.role==='player') {
        member.ready = false;
      }
    }
  }

  setReady(playerId,ready) {
    if (typeof ready!=='boolean') {
      return false;
    }

    const room =
      this.getRoomByPlayer(playerId);

    if (
      !room ||
      room.phase!==ROOM_PHASES.LOBBY ||
      room.starting
    ) return false;

    const member =
      room.members.get(playerId);

    if (
      !member ||
      member.role!=='player' ||
      !member.connected
    ) return false;

    member.ready = ready;

    this.touch(room);

    return {
      roomId:room.id,

      playerId,

      ready,

      allReady:this.areAllPlayersReady(room.id)
    };
  }

  areAllPlayersReady(roomId) {
    const players =
      this.getPlayers(roomId);

    return (
      players.length>=2 &&
      players.every(player=>
        player.ready && player.connected
      )
    );
  }


  /* =======================================================
     19. ROOM SETTINGS MANAGEMENT
  ======================================================= */

  updateSettings(playerId,changes={}) {
    const room =
      this.getRoomByPlayer(playerId);

    if (
      !room ||
      !this.isHost(room,playerId) ||
      room.phase!==ROOM_PHASES.LOBBY ||
      room.starting ||
      !isObject(changes)
    ) return false;

    const settings = normalizeRoomSettings(
      {
        ...room.settings,
        ...changes
      },
      this.maximumPlayers
    );

    if (!settings) return false;

    const players =
      this.getPlayers(room.id);

    const spectators =
      this.getSpectators(room.id);

    if (
      players.length+
      settings.aiCount>
      settings.maxPlayers
    ) return false;

    if (
      !settings.spectatorsEnabled &&
      spectators.length>0
    ) return false;

    const changed =
      JSON.stringify(settings)!==
      JSON.stringify(room.settings);

    if (changed) {
      room.settings = settings;

      this.resetReadyStates(room);

      this.touch(room);
    }

    return {
      roomId:room.id,

      settings:clone(room.settings),

      changed,

      room:this.getSnapshot(room.id)
    };
  }


  /* =======================================================
     20. INVITATION CODE ROTATION

     Optional host-management API.
     Can be connected to a future UI action.
  ======================================================= */

  regenerateInvitationCode(hostId) {
    const room =
      this.getRoomByPlayer(hostId);

    if (
      !room ||
      !this.isHost(room,hostId) ||
      room.phase!==ROOM_PHASES.LOBBY ||
      room.starting
    ) return false;

    const code =
      this.generateInvitationCode();

    this.invitationIndex.delete(room.code);

    room.code = code;

    this.invitationIndex.set(
      code,
      room.id
    );

    this.touch(room);

    return {
      roomId:room.id,

      code,

      invitationCode:code
    };
  }


  /* =======================================================
     21. DISCONNECTION MANAGEMENT
  ======================================================= */

  disconnect(playerId) {
    const room =
      this.getRoomByPlayer(playerId);

    if (!room) return null;

    const member =
      room.members.get(playerId);

    if (!member) return null;

    member.connected = false;

    member.disconnectedAt = Date.now();

    if (room.phase===ROOM_PHASES.LOBBY) {
      member.ready = false;

      if (room.hostId===playerId) {
        this.migrateHost(room);
      }
    }

    // Membership is retained while index.js
    // manages the session reconnect timeout.

    this.touch(room);

    return {
      roomId:room.id,

      role:member.role,

      connected:false,

      hostId:room.hostId
    };
  }


  /* =======================================================
     22. PLAYER RECONNECTION
  ======================================================= */

  reconnect(playerId) {
    const room =
      this.getRoomByPlayer(playerId);

    if (!room) return null;

    const member =
      room.members.get(playerId);

    if (!member) return null;

    const profile =
      this.getPlayer?.(playerId);

    if (profile?.device) {
      member.device = profile.device;
    }

    member.connected = true;

    member.disconnectedAt = null;

    if (
      room.phase===ROOM_PHASES.LOBBY &&
      member.role==='player'
    ) {
      member.ready = false;

      this.migrateHost(room);
    }

    this.touch(room);

    return {
      roomId:room.id,

      role:member.role,

      connected:true,

      activeRaceId:room.activeRaceId,

      room:this.getSnapshot(room.id)
    };
  }


  /* =======================================================
     23. RACE START VALIDATION
  ======================================================= */

  getStartValidation(roomId) {
    const room = this.getRoom(roomId);

    if (!room) {
      return {
        valid:false,
        reason:'ROOM_NOT_FOUND'
      };
    }

    if (
      room.phase!==ROOM_PHASES.LOBBY ||
      room.starting
    ) {
      return {
        valid:false,
        reason:'ROOM_NOT_AVAILABLE'
      };
    }

    const players =
      this.getPlayers(roomId);

    if (players.length<2) {
      return {
        valid:false,
        reason:'MINIMUM_TWO_HUMANS'
      };
    }

    if (
      players.some(
        player=>!player.connected
      )
    ) {
      return {
        valid:false,
        reason:'PLAYER_DISCONNECTED'
      };
    }

    if (
      players.some(
        player=>!player.ready
      )
    ) {
      return {
        valid:false,
        reason:'PLAYER_NOT_READY'
      };
    }

    const total =
      players.length+
      room.settings.aiCount;

    if (
      total>room.settings.maxPlayers ||
      total>this.maximumPlayers
    ) {
      return {
        valid:false,
        reason:'PLAYER_CAPACITY_EXCEEDED'
      };
    }

    if (
      !this.teamEngine.validateParticipantCount(
        total,
        room.settings.format
      )
    ) {
      return {
        valid:false,
        reason:'INVALID_TEAM_SIZE'
      };
    }

    return {
      valid:true,

      humanCount:players.length,

      aiCount:room.settings.aiCount,

      totalParticipants:total,

      teamSize:this.teamEngine.getTeamSize(
        room.settings.format
      )
    };
  }


  /* =======================================================
     24. AUTHORITATIVE RACE CONFIGURATION
  ======================================================= */

  buildRaceConfiguration(room) {
    const raceId = randomUUID();

    const humans =
      this.getPlayers(room.id).map(player=>({
        ...player,

        rating:70,

        teamId:null,

        isAI:false
      }));

    const aiPlayers =
      this.aiFactory.createRoster(
        raceId,
        room.settings.aiCount
      );

    const participants = [
      ...humans,
      ...aiPlayers
    ];

    const assignment =
      this.teamEngine.assign(
        participants,

        room.settings.format,

        raceId
      );

    if (!assignment) return null;

    const venue =
      VENUE_MAP.get(room.settings.venueId);

    const roster =
      assignment.participants;

    return {
      id:raceId,

      raceId,

      roomId:room.id,

      raceNumber:room.raceNumber+1,

      hostId:room.hostId,

      seed:randomSeed(),

      eventName:'BWP FRIENDS RACE',

      format:room.settings.format,

      formatName:
        ROOM_FORMATS[
          room.settings.format
        ].name,

      venueId:venue.id,

      venueName:venue.name,

      venue:clone(venue),

      weather:room.settings.weather,

      rhythmEnabled:
        room.settings.rhythmEnabled,

      settings:clone(room.settings),

      humanCount:humans.length,

      aiCount:aiPlayers.length,

      competitorCount:roster.length,

      players:roster.filter(
        participant=>!participant.isAI
      ),

      aiPlayers:roster.filter(
        participant=>participant.isAI
      ),

      participants:roster,

      roster,

      teams:assignment.teams,

      teamSize:
        this.teamEngine.getTeamSize(
          room.settings.format
        ),

      createdAt:Date.now(),

      gameRules:true,

      fictional:true
    };
  }


  /* =======================================================
     25. START MULTIPLAYER RACE

     Compatible with server/index.js:

     rooms.start(
       playerId,
       configuration => sync.startRace(configuration)
     )

     The callback must return synchronously.
  ======================================================= */

  start(playerId,startCallback) {
    const room =
      this.getRoomByPlayer(playerId);

    if (
      !room ||
      !this.isHost(room,playerId) ||
      typeof startCallback!=='function'
    ) return false;

    const validation =
      this.getStartValidation(room.id);

    if (!validation.valid) return false;

    const configuration =
      this.buildRaceConfiguration(room);

    if (!configuration) return false;

    room.starting = true;

    try {
      const result = startCallback(
        clone(configuration)
      );

      if (
        result &&
        typeof result.then==='function'
      ) {
        throw new Error(
          'sync.startRace must be synchronous.'
        );
      }

      if (
        result===false ||
        result==null ||
        result?.accepted===false
      ) return false;

      room.phase = ROOM_PHASES.RACING;

      room.activeRaceId =
        configuration.raceId;

      room.raceNumber++;

      room.teams =
        clone(configuration.teams);

      room.raceStartedAt = Date.now();

      this.touch(room);

    } finally {
      room.starting = false;
    }

    return {
      roomId:room.id,

      raceId:room.activeRaceId,

      raceNumber:room.raceNumber,

      started:true,

      room:this.getSnapshot(room.id)
    };
  }


  /* =======================================================
     26. FINISH RACE AND REMATCH
  ======================================================= */

  finishRace(roomId,raceId) {
    const room = this.getRoom(roomId);

    if (
      !room ||
      room.phase!==ROOM_PHASES.RACING ||
      room.activeRaceId!==raceId
    ) return false;

    room.raceHistory.push({
      raceId,

      raceNumber:room.raceNumber,

      format:room.settings.format,

      venueId:room.settings.venueId,

      startedAt:room.raceStartedAt,

      finishedAt:Date.now()
    });

    while (
      room.raceHistory.length>
      ROOM_CONFIG.maximumRoomHistory
    ) {
      room.raceHistory.shift();
    }

    room.lastRaceId = raceId;

    room.activeRaceId = null;

    room.raceStartedAt = null;

    room.teams = [];

    room.phase = ROOM_PHASES.LOBBY;

    this.resetReadyStates(room);

    this.migrateHost(room);

    this.touch(room);

    this.completedRaces++;

    return {
      roomId,

      raceId,

      finished:true,

      rematchAvailable:true,

      room:this.getSnapshot(roomId)
    };
  }


  /* =======================================================
     27. ROOM SNAPSHOT

     Contains public game data only.
     Session tokens are not stored in rooms.
  ======================================================= */

  getSnapshot(roomId) {
    const room = this.getRoom(roomId);

    if (!room) return null;

    const players = this.getPlayers(roomId)
      .map(player=>({
        ...player,

        host:player.id===room.hostId
      }));

    const spectators =
      this.getSpectators(roomId);

    const venue =
      VENUE_MAP.get(room.settings.venueId);

    const validation =
      this.getStartValidation(roomId);

    const readyCount =
      players.filter(
        player=>player.ready && player.connected
      ).length;

    const connectedCount =
      players.filter(
        player=>player.connected
      ).length;

    return {
      id:room.id,

      roomId:room.id,

      code:room.code,

      invitationCode:room.code,

      name:'BWP FRIENDS RACE',

      private:true,

      phase:room.phase,

      status:room.phase,

      hostId:room.hostId,

      hostName:
        room.members.get(room.hostId)?.name ||
        null,

      settings:clone(room.settings),

      format:room.settings.format,

      formatName:
        ROOM_FORMATS[
          room.settings.format
        ].name,

      venue:clone(venue),

      venueId:room.settings.venueId,

      venueName:venue?.name || null,

      weather:room.settings.weather,

      players,

      spectators,

      humanCount:players.length,

      playerCount:players.length,

      connectedCount,

      readyCount,

      aiCount:room.settings.aiCount,

      totalParticipants:
        players.length+
        room.settings.aiCount,

      maxPlayers:room.settings.maxPlayers,

      availablePlayerSlots:Math.max(
        0,

        room.settings.maxPlayers-
        players.length-
        room.settings.aiCount
      ),

      spectatorCount:spectators.length,

      maxSpectators:this.maximumSpectators,

      availableSpectatorSlots:
        room.settings.spectatorsEnabled
          ? Math.max(
              0,

              this.maximumSpectators-
              spectators.length
            )
          : 0,

      allReady:
        this.areAllPlayersReady(roomId),

      canStart:validation.valid,

      startValidation:validation,

      activeRaceId:room.activeRaceId,

      lastRaceId:room.lastRaceId,

      raceNumber:room.raceNumber,

      teams:clone(room.teams),

      revision:room.revision,

      createdAt:room.createdAt,

      updatedAt:room.updatedAt,

      fictional:true
    };
  }


  /* =======================================================
     28. PLAYER-SPECIFIC ROOM DATA
  ======================================================= */

  getPlayerRoomState(playerId) {
    const membership =
      this.getMembership(playerId);

    if (!membership) return null;

    const room =
      this.getSnapshot(membership.roomId);

    if (!room) return null;

    return {
      ...room,

      localPlayerId:playerId,

      localRole:membership.role,

      localPlayerIsHost:
        room.hostId===playerId,

      permissions:{
        canStart:
          room.hostId===playerId &&
          room.canStart,

        canChangeSettings:
          room.hostId===playerId &&
          room.phase===ROOM_PHASES.LOBBY,

        canSetReady:
          membership.role==='player' &&
          room.phase===ROOM_PHASES.LOBBY,

        canPlay:
          membership.role==='player' &&
          room.phase===ROOM_PHASES.RACING,

        canSpectate:
          membership.role==='spectator'
      }
    };
  }


  /* =======================================================
     29. ROOM RACE HISTORY
  ======================================================= */

  getRaceHistory(roomId) {
    const room = this.getRoom(roomId);

    return room
      ? clone(room.raceHistory)
      : [];
  }


  /* =======================================================
     30. AVAILABLE GAME CONTENT
  ======================================================= */

  getVenues(country=null) {
    return ROOM_VENUES.filter(
      venue=>!country ||
        venue.country===country
    ).map(clone);
  }

  getVenue(venueId) {
    return clone(
      VENUE_MAP.get(venueId) || null
    );
  }

  getFormats() {
    return Object.entries(ROOM_FORMATS)
      .map(([id,definition])=>({
        id,

        ...definition
      }));
  }

  getWeatherOptions() {
    return Object.entries(ROOM_WEATHER)
      .map(([id,name])=>({
        id,
        name
      }));
  }


  /* =======================================================
     31. PRIVATE ROOM CLEANUP
  ======================================================= */

  closeRoom(roomId) {
    const room = this.getRoom(roomId);

    if (!room) return false;

    room.phase = ROOM_PHASES.CLOSED;

    for (const playerId of room.members.keys()) {
      this.memberships.delete(playerId);
    }

    this.invitationIndex.delete(room.code);

    room.members.clear();

    this.rooms.delete(roomId);

    return true;
  }


  /* =======================================================
     32. INTERNAL CONSISTENCY VALIDATION
  ======================================================= */

  validateState() {
    const errors = [];

    for (const [roomId,room] of this.rooms) {
      if (room.id!==roomId) {
        errors.push(
          'ROOM_ID_MISMATCH'
        );
      }

      if (
        this.invitationIndex.get(room.code)!==
        roomId
      ) {
        errors.push(
          'INVITATION_INDEX_MISMATCH'
        );
      }

      if (
        room.hostId &&
        room.members.get(room.hostId)?.role!==
          'player'
      ) {
        errors.push(
          'INVALID_HOST'
        );
      }

      if (
        room.phase===ROOM_PHASES.RACING &&
        !room.activeRaceId
      ) {
        errors.push(
          'MISSING_ACTIVE_RACE'
        );
      }

      for (const [playerId,member] of room.members) {
        const membership =
          this.memberships.get(playerId);

        if (
          !membership ||
          membership.roomId!==roomId ||
          membership.role!==member.role
        ) {
          errors.push(
            'MEMBERSHIP_INDEX_MISMATCH'
          );
        }
      }
    }

    for (
      const [playerId,membership] of
      this.memberships
    ) {
      const room =
        this.getRoom(membership.roomId);

      if (!room?.members.has(playerId)) {
        errors.push(
          'ORPHAN_MEMBERSHIP'
        );
      }
    }

    for (
      const [code,roomId] of
      this.invitationIndex
    ) {
      if (
        this.getRoom(roomId)?.code!==code
      ) {
        errors.push(
          'ORPHAN_INVITATION'
        );
      }
    }

    return {
      valid:errors.length===0,

      errors
    };
  }


  /* =======================================================
     33. SERVER DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    let lobbyRooms = 0;

    let racingRooms = 0;

    let players = 0;

    let spectators = 0;

    let disconnectedMembers = 0;

    for (const room of this.rooms.values()) {
      if (room.phase===ROOM_PHASES.LOBBY) {
        lobbyRooms++;

      } else if (
        room.phase===ROOM_PHASES.RACING
      ) {
        racingRooms++;
      }

      for (const member of room.members.values()) {
        if (member.role==='player') {
          players++;

        } else {
          spectators++;
        }

        if (!member.connected) {
          disconnectedMembers++;
        }
      }
    }

    return {
      version:ROOM_CONFIG.version,

      activeRooms:this.rooms.size,

      lobbyRooms,

      racingRooms,

      players,

      spectators,

      disconnectedMembers,

      memberships:this.memberships.size,

      invitationCodes:this.invitationIndex.size,

      createdRooms:this.createdRooms,

      completedRaces:this.completedRaces,

      maximumRooms:this.maximumRooms,

      maximumPlayers:this.maximumPlayers,

      maximumSpectators:this.maximumSpectators,

      countries:Object.keys(
        ROOM_COUNTRIES
      ).length,

      venues:ROOM_VENUES.length,

      formats:Object.keys(
        ROOM_FORMATS
      ).length,

      privateOnly:this.privateOnly,

      stateValidation:this.validateState(),

      disposed:this.disposed
    };
  }


  /* =======================================================
     34. RESOURCE CLEANUP
  ======================================================= */

  dispose() {
    if (this.disposed) return;

    for (const roomId of [
      ...this.rooms.keys()
    ]) {
      this.closeRoom(roomId);
    }

    this.rooms.clear();

    this.memberships.clear();

    this.invitationIndex.clear();

    this.disposed = true;
  }
}


/* =========================================================
   35. PUBLIC FACTORIES

   Required export for server/index.js.
========================================================= */

export function createRoomManager(options={}) {
  return new BWPRoomManager(options);
}

export function createRooms(options={}) {
  return createRoomManager(options);
}

export function createRoomEngine(options={}) {
  return createRoomManager(options);
}

export function getRoomConfig() {
  return clone(ROOM_CONFIG);
}

export function getRoomVenues() {
  return ROOM_VENUES.map(clone);
}

export function getRoomFormats() {
  return clone(ROOM_FORMATS);
}

export default createRoomManager;


/* =========================================================
   BIATHLON WORLD PRO

   CREATE YOUR ROOM.
   INVITE YOUR FRIENDS.
   BUILD YOUR TEAM.
   COMPETE TOGETHER.

   BWP ONLINE FRIENDS RACE

   END OF FILE 34 / 37
========================================================= */
