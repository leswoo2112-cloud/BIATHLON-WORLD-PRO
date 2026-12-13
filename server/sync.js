
/* =========================================================
   BIATHLON WORLD PRO
   FILE 35 / 37 — server/sync.js

   REAL-TIME MULTIPLAYER SYNC PRO
   VERSION: 0.8.0

   SERVER-AUTHORITATIVE ARCADE SKI RACING
   48 PARTICIPANTS
   REAL-TIME PLAYER SYNCHRONIZATION
   AI COMPETITORS
   INDIVIDUAL / TEAM / RELAY
   LIVE RANKINGS / CHECKPOINTS
   ABSTRACT RHYTHM CHALLENGES
   SPECTATOR MODE
   RECONNECTION
   INPUT VALIDATION
   OFFICIAL GAME RESULTS

   All movement values are fictional arcade game parameters.
   Rhythm challenges are abstract timed button inputs.
========================================================= */

import {
  randomUUID
} from 'node:crypto';


/* =========================================================
   01. CONFIGURATION
========================================================= */

export const SYNC_CONFIG = Object.freeze({
  version: '0.8.0',

  maximumPlayers: 48,
  maximumActiveRaces: 200,
  maximumFinishedSnapshots: 200,

  tickRate: 30,
  broadcastRate: 15,

  countdownSeconds: 5,

  virtualLapLength: 800,
  checkpointInterval: 200,

  maximumRaceSeconds: 1800,

  inputTimeoutSeconds: 0.5,

  maximumGameSpeed: 16,

  laneLimit: 3,

  finishedSnapshotTTL: 600000,

  rhythmRounds: 5,
  rhythmRoundDuration: 1.2,

  rhythmPerfectWindow: 0.10,
  rhythmGoodWindow: 0.25,

  rhythmMissPenalty: 2,

  maximumRhythmHistory: 20
});


export const SYNC_FORMATS = Object.freeze({
  sprint: Object.freeze({
    name: '스프린트',
    laps: 2,
    teamSize: 1,
    startInterval: 2
  }),

  individual: Object.freeze({
    name: '개인 경기',
    laps: 3,
    teamSize: 1,
    startInterval: 3
  }),

  pursuit: Object.freeze({
    name: '추적 경기',
    laps: 2,
    teamSize: 1,
    startInterval: 0
  }),

  massStart: Object.freeze({
    name: '동시 출발',
    laps: 3,
    teamSize: 1,
    startInterval: 0
  }),

  relay: Object.freeze({
    name: '4인 계주',
    laps: 2,
    teamSize: 4,
    startInterval: 0
  }),

  mixedRelay: Object.freeze({
    name: '4인 혼성 계주',
    laps: 2,
    teamSize: 4,
    startInterval: 0
  }),

  singleMixedRelay: Object.freeze({
    name: '2인 혼성 계주',
    laps: 2,
    teamSize: 2,
    startInterval: 0
  })
});


export const SYNC_PHASES = Object.freeze({
  COUNTDOWN: 'countdown',
  RACING: 'racing',
  FINISHED: 'finished'
});


export const SYNC_STATUSES = Object.freeze({
  WAITING: 'waiting',
  RACING: 'racing',
  RHYTHM: 'rhythm',
  FINISHED: 'finished',
  DNF: 'dnf'
});


const TECHNIQUES = new Set([
  'free',
  'v1-left',
  'v1-right',
  'v2',
  'v2-alt',
  'dp',
  'tuck'
]);


/* =========================================================
   02. UTILITY FUNCTIONS
========================================================= */

function clamp(value,min,max) {
  return Math.max(min,Math.min(max,value));
}

function number(value,fallback=0) {
  return (
    typeof value==='number' &&
    Number.isFinite(value)
  ) ? value : fallback;
}

function round(value,digits=3) {
  if (value==null) return null;

  const multiplier=10**digits;

  return Math.round(
    value*multiplier
  )/multiplier;
}

function clone(value) {
  return value==null
    ? value
    : structuredClone(value);
}

function validId(value) {
  return (
    typeof value==='string' &&
    /^[a-zA-Z0-9:_-]{1,100}$/.test(value)
  );
}

function validSequence(value) {
  return (
    Number.isSafeInteger(value) &&
    value>=0
  );
}

function validRange(value,min,max) {
  return (
    typeof value==='number' &&
    Number.isFinite(value) &&
    value>=min &&
    value<=max
  );
}

function safeText(value,max=100) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g,'')
    .trim()
    .slice(0,max);
}

function createRandom(seed) {
  let state=(Number(seed)>>>0) || 1;

  return ()=>{
    state^=state<<13;
    state^=state>>>17;
    state^=state<<5;

    return (state>>>0)/4294967296;
  };
}

function neutralInput() {
  return {
    sequence:-1,

    steer:0,
    forward:0,

    technique:'free',

    sprint:false,
    brake:false
  };
}

function isTerminal(unit) {
  return (
    unit.status===SYNC_STATUSES.FINISHED ||
    unit.status===SYNC_STATUSES.DNF
  );
}


/* =========================================================
   03. GAME INPUT VALIDATION
========================================================= */

export function validateGameInput(input) {
  if (!input || typeof input!=='object') {
    return false;
  }

  return (
    validSequence(input.sequence) &&

    validRange(input.steer,-1,1) &&

    validRange(input.forward,0,1) &&

    TECHNIQUES.has(input.technique) &&

    typeof input.sprint==='boolean' &&

    typeof input.brake==='boolean'
  );
}

export function validateRhythmInput(input) {
  if (!input || typeof input!=='object') {
    return false;
  }

  return (
    validId(input.challengeId) &&
    validSequence(input.sequence) &&
    input.action==='press'
  );
}


/* =========================================================
   04. ONLINE ATHLETE
========================================================= */

export class OnlineAthlete {

  constructor(profile={}) {
    this.id=profile.id;

    this.name=
      safeText(profile.name,80) ||
      'BWP PLAYER';

    this.country=
      safeText(profile.country,3) ||
      'KOR';

    this.teamId=profile.teamId || null;

    this.isAI=profile.isAI===true;

    this.human=!this.isAI;

    this.rating=clamp(
      number(profile.rating,70),
      1,
      99
    );

    this.connected=profile.connected!==false;

    this.removed=false;

    this.status=SYNC_STATUSES.WAITING;

    this.input=neutralInput();

    this.lastInputSequence=-1;

    this.lastRhythmSequence=-1;

    this.lastInputAt=-Infinity;

    this.distance=0;

    this.speed=0;

    this.maxSpeed=0;

    this.lane=0;

    this.technique='free';

    this.animation='idle';

    this.stamina=100;

    this.startedAt=null;

    this.finishedAt=null;

    this.legTime=null;

    this.relayOrder=
      number(profile.relayOrder,1);

    this.challenge=null;

    this.challengeCompleted=false;

    this.rhythmResults=[];

    this.penaltySeconds=0;

    this.rank=null;

    this.gap=null;
  }

  resetInput() {
    this.input=neutralInput();

    this.lastInputAt=-Infinity;

    this.speed=0;
  }

  activate(time) {
    this.status=SYNC_STATUSES.RACING;

    this.startedAt=time;

    this.animation='ski';

    this.distance=0;

    this.speed=0;

    this.challengeCompleted=false;
  }

  finish(time) {
    this.status=SYNC_STATUSES.FINISHED;

    this.finishedAt=time;

    this.legTime=
      this.startedAt==null
        ? null
        : Math.max(0,time-this.startedAt);

    this.speed=0;

    this.animation='finish';
  }

  retire() {
    this.status=SYNC_STATUSES.DNF;

    this.speed=0;

    this.animation='idle';

    this.challenge=null;
  }

  getPublicState() {
    return {
      id:this.id,

      name:this.name,

      country:this.country,

      teamId:this.teamId,

      isAI:this.isAI,

      connected:this.connected,

      removed:this.removed,

      status:this.status,

      distance:round(this.distance),

      speed:round(this.speed),

      lane:round(this.lane),

      stamina:round(this.stamina,1),

      technique:this.technique,

      animation:this.animation,

      relayOrder:this.relayOrder,

      legTime:round(this.legTime),

      penaltySeconds:this.penaltySeconds,

      rank:this.rank,

      gap:round(this.gap),

      acknowledgedSequence:
        this.lastInputSequence,

      fictional:true
    };
  }
}


/* =========================================================
   05. RACE ENTRY

   An entry represents one individual athlete or
   one complete relay team.
========================================================= */

export class OnlineRaceEntry {

  constructor(profile,members,format,index) {
    this.id=profile.id;

    this.name=profile.name;

    this.country=profile.country || 'MIX';

    this.color=profile.color || null;

    this.members=members;

    this.format=format;

    this.index=index;

    this.status=SYNC_STATUSES.WAITING;

    this.activeMemberIndex=0;

    this.distance=0;

    this.lapLength=
      SYNC_CONFIG.virtualLapLength;

    this.laps=format.laps;

    this.legDistance=
      this.laps*this.lapLength;

    this.totalDistance=
      this.legDistance*members.length;

    this.startAt=
      index*format.startInterval;

    this.startedAt=null;

    this.finishedAt=null;

    this.finishTime=null;

    this.officialTime=null;

    this.penaltySeconds=0;

    this.checkpoints=[];

    this.lapTimes=[];

    this.lastLapElapsed=0;

    this.nextCheckpoint=
      SYNC_CONFIG.checkpointInterval;

    this.nextLapDistance=
      this.lapLength;

    this.rank=null;

    this.gap=null;

    this.dnfReason=null;
  }

  getActiveMember() {
    return this.members[
      this.activeMemberIndex
    ] || null;
  }

  activate(time) {
    this.startedAt=time;

    this.status=SYNC_STATUSES.RACING;

    this.getActiveMember()?.activate(time);
  }

  getElapsed(time) {
    if (this.startedAt==null) return 0;

    return Math.max(
      0,

      (
        this.finishedAt ??
        time
      )-this.startedAt
    );
  }

  retire(reason='withdrawn') {
    if (isTerminal(this)) return false;

    this.status=SYNC_STATUSES.DNF;

    this.dnfReason=reason;

    for (const member of this.members) {
      if (
        member.status!==
        SYNC_STATUSES.FINISHED
      ) {
        member.retire();
      }
    }

    return true;
  }

  finish(time) {
    this.finishedAt=time;

    this.finishTime=
      this.getElapsed(time);

    this.officialTime=
      this.finishTime+
      this.penaltySeconds;

    this.status=SYNC_STATUSES.FINISHED;
  }

  getPublicState(time) {
    const active=this.getActiveMember();

    return {
      id:this.id,

      name:this.name,

      country:this.country,

      color:this.color,

      status:this.status,

      rank:this.rank,

      gap:round(this.gap),

      distance:round(this.distance),

      totalDistance:this.totalDistance,

      progress:round(
        this.distance/this.totalDistance,
        5
      ),

      elapsed:round(
        this.getElapsed(time)
      ),

      finishTime:round(this.finishTime),

      officialTime:round(this.officialTime),

      penaltySeconds:this.penaltySeconds,

      leg:this.activeMemberIndex+1,

      legs:this.members.length,

      lap:Math.min(
        this.laps,

        Math.floor(
          (active?.distance || 0)/
          this.lapLength
        )+1
      ),

      laps:this.laps,

      activeMemberId:active?.id || null,

      memberIds:this.members.map(
        member=>member.id
      ),

      dnfReason:this.dnfReason
    };
  }
}


/* =========================================================
   06. FICTIONAL MOVEMENT ENGINE
========================================================= */

export class OnlineMovementEngine {

  update(athlete,input,dt) {
    const forward=clamp(
      number(input.forward),
      0,
      1
    );

    const steer=clamp(
      number(input.steer),
      -1,
      1
    );

    const ability=
      0.85+athlete.rating/330;

    const energyFactor=
      0.65+athlete.stamina/285;

    let desiredSpeed=
      forward*
      11*
      ability*
      energyFactor;

    if (input.sprint) {
      desiredSpeed*=1.18;

      athlete.stamina=clamp(
        athlete.stamina-dt*0.9,

        0,

        100
      );

    } else {
      athlete.stamina=clamp(
        athlete.stamina+dt*0.12,

        0,

        100
      );
    }

    if (input.brake) {
      desiredSpeed*=0.25;
    }

    desiredSpeed=clamp(
      desiredSpeed,

      0,

      SYNC_CONFIG.maximumGameSpeed
    );

    const smoothing=
      1-Math.exp(-dt*4);

    athlete.speed+=
      (desiredSpeed-athlete.speed)*
      smoothing;

    athlete.speed=clamp(
      athlete.speed,

      0,

      SYNC_CONFIG.maximumGameSpeed
    );

    athlete.maxSpeed=Math.max(
      athlete.maxSpeed,

      athlete.speed
    );

    athlete.lane=clamp(
      athlete.lane+steer*dt*1.8,

      -SYNC_CONFIG.laneLimit,

      SYNC_CONFIG.laneLimit
    );

    athlete.technique=
      TECHNIQUES.has(input.technique)
        ? input.technique
        : 'free';

    athlete.animation=
      athlete.speed<0.1
        ? 'idle'
        : input.brake
          ? 'brake'
          : athlete.technique;

    return athlete.speed*dt;
  }
}


/* =========================================================
   07. AI COMPETITION ENGINE
========================================================= */

export class OnlineAIEngine {

  constructor(random) {
    this.random=random;
  }

  getInput(athlete,time,index=0) {
    const variation=
      Math.sin(
        time*0.16+index*1.37
      )*0.04;

    const forward=clamp(
      0.78+
      athlete.rating/500+
      variation,

      0,

      1
    );

    const laneTarget=
      Math.sin(
        time*0.09+index*0.8
      )*1.8;

    return {
      sequence:0,

      forward,

      steer:clamp(
        laneTarget-athlete.lane,

        -1,

        1
      ),

      technique:'free',

      sprint:
        Math.sin(
          time*0.12+index
        )>0.85,

      brake:false
    };
  }

  getRhythmQuality() {
    const value=this.random();

    if (value<0.58) return 'PERFECT';

    if (value<0.91) return 'GOOD';

    return 'MISS';
  }
}


/* =========================================================
   08. ABSTRACT RHYTHM ENGINE

   Five abstract timed button presses.
   No physical target, aiming or weapon mechanics.
========================================================= */

export class OnlineRhythmEngine {

  start(athlete,time,aiEngine) {
    if (
      athlete.challenge ||
      athlete.challengeCompleted
    ) return false;

    athlete.challenge={
      id:randomUUID(),

      startedAt:time,

      round:0,

      results:[],

      pressed:false,

      duration:
        SYNC_CONFIG.rhythmRoundDuration,

      totalRounds:
        SYNC_CONFIG.rhythmRounds,

      aiPlan:athlete.isAI
        ? Array.from(
            {
              length:SYNC_CONFIG.rhythmRounds
            },

            ()=>aiEngine.getRhythmQuality()
          )
        : null
    };

    athlete.lastRhythmSequence=-1;

    athlete.status=SYNC_STATUSES.RHYTHM;

    athlete.speed=0;

    athlete.animation='idle';

    return true;
  }

  getRoundProgress(challenge,time) {
    const start=
      challenge.startedAt+
      challenge.round*
      challenge.duration;

    return clamp(
      (time-start)/challenge.duration,

      0,

      1
    );
  }

  submit(athlete,input,time) {
    if (
      !validateRhythmInput(input) ||
      athlete.isAI ||
      !athlete.connected ||
      athlete.removed
    ) return false;

    const challenge=athlete.challenge;

    if (
      !challenge ||
      challenge.id!==input.challengeId ||
      challenge.pressed ||
      input.sequence<=athlete.lastRhythmSequence
    ) return false;

    athlete.lastRhythmSequence=
      input.sequence;

    const progress=
      this.getRoundProgress(
        challenge,time
      );

    const difference=
      Math.abs(progress-0.5);

    const result=
      difference<=SYNC_CONFIG.rhythmPerfectWindow
        ? 'PERFECT'
        : difference<=SYNC_CONFIG.rhythmGoodWindow
          ? 'GOOD'
          : 'MISS';

    challenge.results.push(result);

    challenge.pressed=true;

    return true;
  }

  update(athlete,time) {
    const challenge=athlete.challenge;

    if (!challenge) return null;

    while (
      challenge.round<
      challenge.totalRounds
    ) {
      const roundEnd=
        challenge.startedAt+
        (challenge.round+1)*
        challenge.duration;

      if (time<roundEnd) break;

      if (!challenge.pressed) {
        challenge.results.push(
          athlete.isAI
            ? challenge.aiPlan[
                challenge.round
              ]

            : 'MISS'
        );
      }

      challenge.round++;

      challenge.pressed=false;
    }

    if (
      challenge.round<
      challenge.totalRounds
    ) return null;

    const perfect=
      challenge.results.filter(
        result=>result==='PERFECT'
      ).length;

    const good=
      challenge.results.filter(
        result=>result==='GOOD'
      ).length;

    const miss=
      challenge.results.filter(
        result=>result==='MISS'
      ).length;

    const penaltySeconds=
      miss*
      SYNC_CONFIG.rhythmMissPenalty;

    const result={
      id:challenge.id,

      challengeType:'abstract-rhythm',

      perfect,

      good,

      miss,

      score:perfect*2+good,

      maxScore:
        SYNC_CONFIG.rhythmRounds*2,

      penaltySeconds,

      results:challenge.results.slice(),

      fictional:true
    };

    athlete.rhythmResults.push(result);

    if (
      athlete.rhythmResults.length>
      SYNC_CONFIG.maximumRhythmHistory
    ) {
      athlete.rhythmResults.shift();
    }

    athlete.penaltySeconds+=
      penaltySeconds;

    athlete.challenge=null;

    athlete.challengeCompleted=true;

    athlete.status=SYNC_STATUSES.RACING;

    athlete.animation='ski';

    return result;
  }

  getPublicState(athlete,time) {
    const challenge=athlete.challenge;

    if (!challenge) return null;

    return {
      challengeId:challenge.id,

      athleteId:athlete.id,

      challengeType:'abstract-rhythm',

      round:challenge.round+1,

      totalRounds:challenge.totalRounds,

      progress:round(
        this.getRoundProgress(
          challenge,time
        ),
        4
      ),

      pressed:challenge.pressed,

      results:challenge.results.slice(),

      fictional:true
    };
  }
}


/* =========================================================
   09. RANKING AND TIMING ENGINE
========================================================= */

export class OnlineRankingEngine {

  sort(entries) {
    const priority=entry=>{
      if (
        entry.status===SYNC_STATUSES.FINISHED
      ) return 0;

      if (
        entry.status===SYNC_STATUSES.DNF
      ) return 3;

      if (
        entry.status===SYNC_STATUSES.WAITING
      ) return 2;

      return 1;
    };

    return entries.slice().sort((a,b)=>{
      const order=
        priority(a)-priority(b);

      if (order!==0) return order;

      if (
        a.status===SYNC_STATUSES.FINISHED &&
        b.status===SYNC_STATUSES.FINISHED
      ) {
        return (
          a.officialTime-b.officialTime ||
          a.index-b.index
        );
      }

      return (
        b.distance-a.distance ||
        a.index-b.index
      );
    });
  }

  update(entries,final=false) {
    const sorted=this.sort(entries);

    const leader=sorted.find(
      entry=>
        entry.status!==
        SYNC_STATUSES.DNF
    );

    const leaderCheckpoints=new Map(
      (leader?.checkpoints || [])
        .map(checkpoint=>[
          checkpoint.distance,

          checkpoint.time
        ])
    );

    let nextRank=1;

    for (const entry of sorted) {
      if (
        entry.status===SYNC_STATUSES.DNF
      ) {
        entry.rank=null;

        entry.gap=null;

      } else {
        entry.rank=nextRank++;

        if (entry===leader) {
          entry.gap=0;

        } else if (
          entry.officialTime!=null &&
          leader?.officialTime!=null
        ) {
          entry.gap=
            entry.officialTime-
            leader.officialTime;

        } else {
          const checkpoint=
            entry.checkpoints.at(-1);

          entry.gap=
            checkpoint &&
            leaderCheckpoints.has(
              checkpoint.distance
            )
              ? checkpoint.time-
                leaderCheckpoints.get(
                  checkpoint.distance
                )
              : null;
        }
      }

      for (const member of entry.members) {
        member.rank=entry.rank;

        member.gap=entry.gap;
      }
    }

    return sorted;
  }
}


/* =========================================================
   10. RACE CONFIGURATION VALIDATION
========================================================= */

function validateRaceConfiguration(configuration) {
  if (
    !configuration ||
    typeof configuration!=='object'
  ) return false;

  if (
    !validId(configuration.raceId) ||
    !validId(configuration.roomId) ||
    !Object.hasOwn(
      SYNC_FORMATS,
      configuration.format
    )
  ) return false;

  const roster=
    configuration.roster ||
    configuration.participants;

  if (
    !Array.isArray(roster) ||
    roster.length<2 ||
    roster.length>
      SYNC_CONFIG.maximumPlayers
  ) return false;

  const ids=new Set();

  let humans=0;

  for (const athlete of roster) {
    if (
      !athlete ||
      !validId(athlete.id) ||
      ids.has(athlete.id)
    ) return false;

    ids.add(athlete.id);

    if (athlete.isAI!==true) {
      humans++;
    }
  }

  if (humans<2) return false;

  const format=
    SYNC_FORMATS[configuration.format];

  if (format.teamSize>1) {
    const teams=configuration.teams;

    if (
      !Array.isArray(teams) ||
      teams.length<2 ||
      teams.length*format.teamSize!==
        roster.length
    ) return false;

    const assigned=new Set();

    const teamIds=new Set();

    for (const team of teams) {
      if (
        !validId(team.id) ||
        teamIds.has(team.id) ||
        !Array.isArray(team.members) ||
        team.members.length!==
          format.teamSize
      ) return false;

      teamIds.add(team.id);

      for (const member of team.members) {
        if (
          !ids.has(member.id) ||
          assigned.has(member.id)
        ) return false;

        assigned.add(member.id);
      }
    }

    if (assigned.size!==roster.length) {
      return false;
    }
  }

  return true;
}


/* =========================================================
   11. ONLINE RACE SESSION
========================================================= */

export class OnlineRaceSession {

  constructor(configuration) {
    this.id=configuration.raceId;

    this.roomId=configuration.roomId;

    this.formatId=configuration.format;

    this.format=
      SYNC_FORMATS[this.formatId];

    this.eventName=
      safeText(configuration.eventName) ||
      'BWP FRIENDS RACE';

    this.venueId=
      safeText(configuration.venueId);

    this.venueName=
      safeText(configuration.venueName);

    this.weather=
      safeText(configuration.weather) ||
      'clear';

    this.rhythmEnabled=
      configuration.rhythmEnabled!==false;

    this.seed=
      Number(configuration.seed)>>>0;

    this.random=createRandom(this.seed);

    this.phase=SYNC_PHASES.COUNTDOWN;

    this.countdown=
      SYNC_CONFIG.countdownSeconds;

    this.elapsed=0;

    this.createdAt=Date.now();

    this.completedAt=null;

    this.sequence=0;

    this.resultDelivered=false;

    this.athletes=new Map();

    this.entries=[];

    this.athleteEntryIndex=new Map();

    this.events=[];

    this.nextEventId=1;

    this.movement=new OnlineMovementEngine();

    this.ai=new OnlineAIEngine(
      this.random
    );

    this.rhythm=new OnlineRhythmEngine();

    this.ranking=new OnlineRankingEngine();

    this.buildRoster(configuration);
  }


  /* =======================================================
     12. ROSTER AND TEAM CONNECTION
  ======================================================= */

  buildRoster(configuration) {
    const roster=
      configuration.roster ||
      configuration.participants;

    for (const profile of roster) {
      const athlete=new OnlineAthlete(
        profile
      );

      this.athletes.set(
        athlete.id,
        athlete
      );
    }

    if (this.format.teamSize===1) {
      let index=0;

      for (const athlete of this.athletes.values()) {
        const entry=new OnlineRaceEntry(
          {
            id:athlete.id,

            name:athlete.name,

            country:athlete.country
          },

          [athlete],

          this.format,

          index++
        );

        this.entries.push(entry);

        this.athleteEntryIndex.set(
          athlete.id,

          entry
        );
      }

      return;
    }

    configuration.teams.forEach(
      (team,index)=>{
        const members=team.members
          .slice()
          .sort((a,b)=>
            number(a.relayOrder,1)-
            number(b.relayOrder,1)
          )
          .map((profile,memberIndex)=>{
            const athlete=
              this.athletes.get(profile.id);

            athlete.teamId=team.id;

            athlete.relayOrder=
              memberIndex+1;

            return athlete;
          });

        const countries=new Set(
          members.map(
            athlete=>athlete.country
          )
        );

        const entry=new OnlineRaceEntry(
          {
            id:team.id,

            name:
              safeText(team.name) ||
              `TEAM ${index+1}`,

            country:
              countries.size===1
                ? members[0].country
                : 'MIX',

            color:safeText(team.color,20)
          },

          members,

          this.format,

          index
        );

        this.entries.push(entry);

        for (const member of members) {
          this.athleteEntryIndex.set(
            member.id,

            entry
          );
        }
      }
    );
  }


  /* =======================================================
     13. GAME EVENT HISTORY
  ======================================================= */

  emit(type,data={}) {
    this.events.push({
      id:this.nextEventId++,

      type,

      raceId:this.id,

      elapsed:round(this.elapsed),

      ...data
    });

    if (this.events.length>64) {
      this.events.shift();
    }
  }


  /* =======================================================
     14. ACCEPT PLAYER INPUT
  ======================================================= */

  acceptInput(playerId,input) {
    const athlete=
      this.athletes.get(playerId);

    if (
      !athlete ||
      athlete.isAI ||
      athlete.removed ||
      !athlete.connected ||
      this.phase===SYNC_PHASES.FINISHED ||
      !validateGameInput(input)
    ) return false;

    if (
      input.sequence<=
      athlete.lastInputSequence
    ) return true;

    athlete.lastInputSequence=
      input.sequence;

    athlete.lastInputAt=
      this.elapsed;

    // Accept only approved input fields.
    // Client-provided positions or times are ignored.

    athlete.input={
      sequence:input.sequence,

      steer:input.steer,

      forward:input.forward,

      technique:input.technique,

      sprint:input.sprint,

      brake:input.brake
    };

    return true;
  }

  acceptRhythmInput(playerId,input) {
    if (this.phase!==SYNC_PHASES.RACING) {
      return false;
    }

    const athlete=
      this.athletes.get(playerId);

    if (!athlete) return false;

    return this.rhythm.submit(
      athlete,

      input,

      this.elapsed
    );
  }


  /* =======================================================
     15. CHECKPOINT TIMING

     Interpolates between server ticks.
     Times are elapsed game seconds.
  ======================================================= */

  recordCrossings(
    entry,
    previousDistance,
    nextDistance,
    previousTime,
    currentTime
  ) {
    const distanceChange=
      nextDistance-previousDistance;

    if (distanceChange<=0) return;

    const crossingTime=distance=>{
      const fraction=clamp(
        (
          distance-previousDistance
        )/distanceChange,

        0,

        1
      );

      return previousTime+
        (currentTime-previousTime)*
        fraction;
    };

    while (
      entry.nextCheckpoint<=nextDistance &&
      entry.nextCheckpoint<=entry.totalDistance
    ) {
      const distance=
        entry.nextCheckpoint;

      const time=crossingTime(distance);

      entry.checkpoints.push({
        id:`cp-${distance}`,

        distance,

        time:round(
          time-entry.startedAt
        ),

        leg:Math.min(
          entry.members.length,

          Math.floor(
            (distance-0.001)/
            entry.legDistance
          )+1
        )
      });

      entry.nextCheckpoint+=
        SYNC_CONFIG.checkpointInterval;
    }

    while (
      entry.nextLapDistance<=nextDistance &&
      entry.nextLapDistance<=entry.totalDistance
    ) {
      const distance=
        entry.nextLapDistance;

      const elapsed=
        crossingTime(distance)-
        entry.startedAt;

      const lapIndex=
        Math.round(
          distance/entry.lapLength
        )-1;

      entry.lapTimes.push({
        lap:
          lapIndex%entry.laps+1,

        leg:
          Math.floor(
            lapIndex/entry.laps
          )+1,

        time:round(
          elapsed-entry.lastLapElapsed
        )
      });

      entry.lastLapElapsed=elapsed;

      entry.nextLapDistance+=
        entry.lapLength;
    }
  }


  /* =======================================================
     16. PLAYER MOVEMENT INPUT SELECTION
  ======================================================= */

  getMovementInput(athlete,index) {
    if (athlete.isAI) {
      return this.ai.getInput(
        athlete,

        this.elapsed,

        index
      );
    }

    if (
      !athlete.connected ||
      athlete.removed ||
      this.elapsed-athlete.lastInputAt>
        SYNC_CONFIG.inputTimeoutSeconds
    ) {
      return neutralInput();
    }

    return athlete.input;
  }


  /* =======================================================
     17. RELAY EXCHANGE
  ======================================================= */

  exchange(entry,athlete,time) {
    athlete.finish(time);

    this.emit('leg-completed',{
      entryId:entry.id,

      athleteId:athlete.id,

      leg:entry.activeMemberIndex+1,

      legTime:round(athlete.legTime)
    });

    if (
      entry.activeMemberIndex>=
      entry.members.length-1
    ) {
      entry.finish(time);

      this.emit('entry-finished',{
        entryId:entry.id,

        officialTime:
          round(entry.officialTime)
      });

      return;
    }

    entry.activeMemberIndex++;

    const next=entry.getActiveMember();

    if (!next || next.removed) {
      entry.retire('relay-member-withdrawn');

      return;
    }

    next.activate(time);

    this.emit('relay-exchange',{
      entryId:entry.id,

      previousAthleteId:athlete.id,

      nextAthleteId:next.id,

      leg:entry.activeMemberIndex+1
    });
  }


  /* =======================================================
     18. RACE ENTRY UPDATE
  ======================================================= */

  updateEntry(entry,previousTime,dt) {
    if (isTerminal(entry)) return;

    if (
      entry.status===SYNC_STATUSES.WAITING
    ) {
      if (this.elapsed<entry.startAt) {
        return;
      }

      entry.activate(entry.startAt);

      this.emit('entry-started',{
        entryId:entry.id
      });
    }

    const athlete=entry.getActiveMember();

    if (!athlete || athlete.removed) {
      entry.retire('participant-withdrawn');

      return;
    }

    if (athlete.challenge) {
      const result=
        this.rhythm.update(
          athlete,

          this.elapsed
        );

      if (result) {
        entry.penaltySeconds+=
          result.penaltySeconds;

        this.emit('rhythm-completed',{
          athleteId:athlete.id,

          entryId:entry.id,

          result:clone(result)
        });
      }

      return;
    }

    const effectivePreviousTime=Math.max(
      previousTime,

      entry.startedAt ?? 0,

      athlete.startedAt ?? 0
    );

    const movementDT=Math.max(
      0,

      this.elapsed-effectivePreviousTime
    );

    if (!movementDT) return;

    const input=this.getMovementInput(
      athlete,

      entry.index
    );

    const movement=this.movement.update(
      athlete,

      input,

      movementDT
    );

    const previousDistance=
      entry.distance;

    const legStart=
      entry.activeMemberIndex*
      entry.legDistance;

    const legEnd=
      legStart+entry.legDistance;

    const rhythmPoint=
      legStart+entry.legDistance*0.5;

    let limit=legEnd;

    if (
      this.rhythmEnabled &&
      !athlete.challengeCompleted
    ) {
      limit=Math.min(
        limit,

        rhythmPoint
      );
    }

    const nextDistance=Math.min(
      limit,

      previousDistance+movement
    );

    const traveled=
      nextDistance-previousDistance;

    const effectiveEndTime=
      movement>0
        ? effectivePreviousTime+
          movementDT*
          clamp(traveled/movement,0,1)

        : this.elapsed;

    entry.distance=nextDistance;

    athlete.distance=Math.max(
      0,

      nextDistance-legStart
    );

    this.recordCrossings(
      entry,

      previousDistance,

      nextDistance,

      effectivePreviousTime,

      effectiveEndTime
    );

    if (
      this.rhythmEnabled &&
      !athlete.challengeCompleted &&
      entry.distance>=rhythmPoint
    ) {
      if (
        this.rhythm.start(
          athlete,

          this.elapsed,

          this.ai
        )
      ) {
        this.emit('rhythm-started',{
          athleteId:athlete.id,

          entryId:entry.id,

          challengeId:
            athlete.challenge.id
        });
      }

      return;
    }

    if (entry.distance>=legEnd) {
      this.exchange(
        entry,

        athlete,

        effectiveEndTime
      );
    }
  }


  /* =======================================================
     19. MAIN RACE UPDATE
  ======================================================= */

  update(dt) {
    if (
      this.phase===SYNC_PHASES.FINISHED
    ) return false;

    dt=clamp(
      number(dt),

      0,

      0.1
    );

    if (dt===0) return false;

    this.sequence++;

    if (
      this.phase===SYNC_PHASES.COUNTDOWN
    ) {
      this.countdown=Math.max(
        0,

        this.countdown-dt
      );

      if (this.countdown<=0.000001) {
        this.countdown=0;

        this.phase=SYNC_PHASES.RACING;

        this.emit('race-started');
      }

      return true;
    }

    const previousTime=
      this.elapsed;

    this.elapsed+=dt;

    for (const entry of this.entries) {
      this.updateEntry(
        entry,

        previousTime,

        dt
      );
    }

    const humansRemaining=
      [...this.athletes.values()].some(
        athlete=>
          athlete.human &&
          !athlete.removed
      );

    if (
      this.elapsed>=
        SYNC_CONFIG.maximumRaceSeconds ||

      !humansRemaining
    ) {
      const reason=humansRemaining
        ? 'time-limit'
        : 'all-humans-left';

      for (const entry of this.entries) {
        if (!isTerminal(entry)) {
          entry.retire(reason);
        }
      }
    }

    this.ranking.update(
      this.entries
    );

    if (
      this.entries.every(isTerminal)
    ) {
      this.finalize();
    }

    return true;
  }


  /* =======================================================
     20. DISCONNECTION AND RECONNECTION
  ======================================================= */

  disconnectPlayer(playerId) {
    const athlete=
      this.athletes.get(playerId);

    if (
      !athlete ||
      athlete.isAI ||
      athlete.removed
    ) return false;

    athlete.connected=false;

    athlete.resetInput();

    this.emit('player-disconnected',{
      athleteId:playerId
    });

    return true;
  }

  reconnectPlayer(playerId) {
    const athlete=
      this.athletes.get(playerId);

    if (
      !athlete ||
      athlete.isAI ||
      athlete.removed
    ) return false;

    athlete.connected=true;

    athlete.lastInputSequence=-1;

    athlete.lastRhythmSequence=-1;

    athlete.resetInput();

    this.emit('player-reconnected',{
      athleteId:playerId
    });

    return true;
  }

  removePlayer(playerId) {
    const athlete=
      this.athletes.get(playerId);

    if (
      !athlete ||
      athlete.isAI ||
      athlete.removed
    ) return false;

    athlete.removed=true;

    athlete.connected=false;

    athlete.resetInput();

    const entry=
      this.athleteEntryIndex.get(playerId);

    if (
      entry &&
      !isTerminal(entry)
    ) {
      entry.retire(
        'participant-withdrawn'
      );
    }

    this.emit('player-removed',{
      athleteId:playerId
    });

    return true;
  }


  /* =======================================================
     21. FINAL CLASSIFICATION
  ======================================================= */

  finalize() {
    if (
      this.phase===SYNC_PHASES.FINISHED
    ) return false;

    this.phase=SYNC_PHASES.FINISHED;

    this.completedAt=
      new Date().toISOString();

    this.ranking.update(
      this.entries,

      true
    );

    this.emit('race-finished');

    return true;
  }


  /* =======================================================
     22. SERVER RESULT GENERATION

     Clients cannot supply final results.
  ======================================================= */

  buildResult() {
    if (
      this.phase!==SYNC_PHASES.FINISHED
    ) return null;

    const entries=
      this.ranking.sort(this.entries);

    const rows=entries.map(entry=>({
      id:entry.id,

      name:entry.name,

      country:entry.country,

      rank:entry.rank,

      status:entry.status,

      finishTime:
        round(entry.finishTime),

      adjustedTime:
        round(entry.officialTime),

      officialTime:
        round(entry.officialTime),

      penaltySeconds:
        entry.penaltySeconds,

      distance:
        round(entry.distance),

      isAI:entry.members.every(
        member=>member.isAI
      ),

      humanCount:entry.members.filter(
        member=>member.human
      ).length,

      checkpoints:clone(
        entry.checkpoints
      ),

      lapTimes:clone(
        entry.lapTimes
      ),

      rhythmResults:
        entry.members.flatMap(member=>
          clone(member.rhythmResults)
        ),

      members:entry.members.map(member=>({
        id:member.id,

        name:member.name,

        country:member.country,

        isAI:member.isAI,

        status:member.status,

        relayOrder:member.relayOrder,

        legTime:round(member.legTime),

        penaltySeconds:
          member.penaltySeconds,

        maxSpeed:
          round(member.maxSpeed),

        rhythmResults:
          clone(member.rhythmResults)
      })),

      dnfReason:entry.dnfReason
    }));

    const winner=rows.find(
      row=>
        row.status==='finished' &&
        row.rank===1
    );

    return {
      id:this.id,

      raceId:this.id,

      roomId:this.roomId,

      eventName:this.eventName,

      format:this.formatId,

      formatName:this.format.name,

      venueId:this.venueId,

      venueName:this.venueName,

      courseId:
        `online-arcade-${this.venueId}`,

      courseName:
        `${this.venueName} ONLINE`,

      courseRevision:'arcade-v1',

      distance:
        this.format.laps*
        SYNC_CONFIG.virtualLapLength*
        this.format.teamSize,

      laps:this.format.laps,

      legs:this.format.teamSize,

      weather:this.weather,

      humanCount:
        [...this.athletes.values()]
          .filter(athlete=>athlete.human)
          .length,

      participantCount:
        this.athletes.size,

      completedAt:this.completedAt,

      winner:winner
        ? {
            id:winner.id,

            name:winner.name,

            country:winner.country,

            time:winner.officialTime
          }
        : null,

      rows,

      authoritative:true,

      online:true,

      simulated:false,

      gameRules:true,

      fictional:true
    };
  }


  /* =======================================================
     23. PUBLIC GAME SNAPSHOT

     The client uses distance, lane, animation and
     athlete IDs to display remote 3D characters.
  ======================================================= */

  getSnapshot() {
    const entries=this.ranking.sort(
      this.entries
    );

    return {
      version:SYNC_CONFIG.version,

      raceId:this.id,

      roomId:this.roomId,

      sequence:this.sequence,

      phase:this.phase,

      countdown:
        round(this.countdown,2),

      elapsed:
        round(this.elapsed),

      eventName:this.eventName,

      format:this.formatId,

      venueId:this.venueId,

      venueName:this.venueName,

      weather:this.weather,

      virtualLapLength:
        SYNC_CONFIG.virtualLapLength,

      laps:this.format.laps,

      legs:this.format.teamSize,

      rhythmEnabled:this.rhythmEnabled,

      participantCount:
        this.athletes.size,

      provisionalRanking:
        this.phase!==SYNC_PHASES.FINISHED,

      gapType:
        this.phase===SYNC_PHASES.FINISHED
          ? 'official-time'

          : 'last-common-checkpoint',

      players:[
        ...this.athletes.values()
      ].map(athlete=>{
        const entry=
          this.athleteEntryIndex.get(
            athlete.id
          );

        const active=
          entry?.getActiveMember()?.id===
          athlete.id;

        return {
          ...athlete.getPublicState(),

          active,

          visible:
            !athlete.removed &&
            (
              active ||
              this.format.teamSize===1
            ),

          teamDistance:
            round(entry?.distance ?? 0),

          courseDistance:
            round(
              athlete.distance%
              SYNC_CONFIG.virtualLapLength
            ),

          lap:Math.min(
            this.format.laps,

            Math.floor(
              athlete.distance/
              SYNC_CONFIG.virtualLapLength
            )+1
          )
        };
      }),

      leaderboard:entries.map(entry=>
        entry.getPublicState(
          this.elapsed
        )
      ),

      rhythmChallenges:[
        ...this.athletes.values()
      ]
      .filter(athlete=>athlete.challenge)
      .map(athlete=>
        this.rhythm.getPublicState(
          athlete,

          this.elapsed
        )
      ),

      events:clone(this.events),

      winner:
        this.phase===SYNC_PHASES.FINISHED

          ? this.buildResult()?.winner ||
            null

          : null,

      fictional:true
    };
  }
}


/* =========================================================
   24. MAIN MULTIPLAYER SYNC ENGINE
========================================================= */

export class BWPSyncEngine {

  constructor(options={}) {
    this.tickRate=clamp(
      number(
        options.tickRate,

        SYNC_CONFIG.tickRate
      ),

      10,

      60
    );

    this.broadcastRate=clamp(
      number(
        options.broadcastRate,

        SYNC_CONFIG.broadcastRate
      ),

      1,

      this.tickRate
    );

    this.broadcast=
      typeof options.broadcast==='function'

        ? options.broadcast

        : ()=>0;

    this.onResult=
      typeof options.onResult==='function'

        ? options.onResult

        : ()=>true;

    this.logger=
      typeof options.logger==='function'

        ? options.logger

        : ()=>{};

    this.races=new Map();

    this.playerRaceIndex=new Map();

    this.finishedSnapshots=new Map();

    this.broadcastAccumulator=0;

    this.cleanupAccumulator=0;

    this.startedRaces=0;

    this.completedRaces=0;

    this.rejectedInputs=0;

    this.acceptedInputs=0;

    this.totalTicks=0;

    this.disposed=false;
  }


  /* =======================================================
     25. START RACE

     Required by index.js and rooms.js.

     Must remain synchronous.
  ======================================================= */

  startRace(configuration) {
    if (
      this.disposed ||
      !validateRaceConfiguration(
        configuration
      ) ||

      this.races.size>=
        SYNC_CONFIG.maximumActiveRaces ||

      this.races.has(
        configuration.roomId
      )
    ) return false;

    const roster=
      configuration.roster ||
      configuration.participants;

    for (const athlete of roster) {
      if (
        athlete.isAI!==true &&
        this.playerRaceIndex.has(
          athlete.id
        )
      ) return false;
    }

    const race=new OnlineRaceSession(
      configuration
    );

    this.finishedSnapshots.delete(
      race.roomId
    );

    this.races.set(
      race.roomId,

      race
    );

    for (const athlete of race.athletes.values()) {
      if (athlete.human) {
        this.playerRaceIndex.set(
          athlete.id,

          race.roomId
        );
      }
    }

    this.startedRaces++;

    this.logger(
      'info',

      'Online race created',

      {
        raceId:race.id,

        roomId:race.roomId,

        participants:
          race.athletes.size
      }
    );

    return {
      accepted:true,

      raceId:race.id,

      roomId:race.roomId
    };
  }


  /* =======================================================
     26. RACE ACCESS
  ======================================================= */

  getRace(roomId) {
    return this.races.get(
      roomId
    ) || null;
  }

  getRaceByPlayer(playerId) {
    const roomId=
      this.playerRaceIndex.get(
        playerId
      );

    if (!roomId) return null;

    return this.getRace(roomId);
  }


  /* =======================================================
     27. AUTHORITATIVE GAME INPUT
  ======================================================= */

  acceptInput(playerId,input) {
    const race=
      this.getRaceByPlayer(playerId);

    if (
      !race ||
      !race.acceptInput(
        playerId,

        input
      )
    ) {
      this.rejectedInputs++;

      return false;
    }

    this.acceptedInputs++;

    return true;
  }

  acceptRhythmInput(playerId,input) {
    const race=
      this.getRaceByPlayer(playerId);

    if (
      !race ||
      !race.acceptRhythmInput(
        playerId,

        input
      )
    ) {
      this.rejectedInputs++;

      return false;
    }

    this.acceptedInputs++;

    return true;
  }


  /* =======================================================
     28. SERVER SNAPSHOT API
  ======================================================= */

  getSnapshot(roomId) {
    const race=this.getRace(roomId);

    if (race) {
      return race.getSnapshot();
    }

    const finished=
      this.finishedSnapshots.get(
        roomId
      );

    if (
      finished &&
      Date.now()-finished.createdAt<
        SYNC_CONFIG.finishedSnapshotTTL
    ) {
      return clone(finished.snapshot);
    }

    return null;
  }


  /* =======================================================
     29. PLAYER CONNECTION API
  ======================================================= */

  disconnectPlayer(playerId) {
    const race=
      this.getRaceByPlayer(playerId);

    return race

      ? race.disconnectPlayer(
          playerId
        )

      : false;
  }

  reconnectPlayer(playerId) {
    const race=
      this.getRaceByPlayer(playerId);

    return race

      ? race.reconnectPlayer(
          playerId
        )

      : false;
  }

  removePlayer(playerId) {
    const race=
      this.getRaceByPlayer(playerId);

    if (!race) return false;

    const removed=
      race.removePlayer(playerId);

    this.playerRaceIndex.delete(
      playerId
    );

    return removed;
  }


  /* =======================================================
     30. REAL-TIME BROADCAST
  ======================================================= */

  broadcastRace(race) {
    try {
      this.broadcast(
        race.roomId,

        'GAME_STATE',

        race.getSnapshot()
      );

      return true;

    } catch (error) {
      this.logger(
        'error',

        'Race broadcast failed',

        {
          raceId:race.id,

          error:String(
            error.message || error
          )
        }
      );

      return false;
    }
  }


  /* =======================================================
     31. FINISHED RACE MANAGEMENT
  ======================================================= */

  completeRace(race) {
    if (
      race.resultDelivered ||
      race.phase!==SYNC_PHASES.FINISHED
    ) return false;

    const result=race.buildResult();

    if (!result) return false;

    race.resultDelivered=true;

    const snapshot=race.getSnapshot();

    this.finishedSnapshots.set(
      race.roomId,

      {
        snapshot,

        createdAt:Date.now()
      }
    );

    this.broadcastRace(race);

    for (const athlete of race.athletes.values()) {
      if (
        this.playerRaceIndex.get(
          athlete.id
        )===race.roomId
      ) {
        this.playerRaceIndex.delete(
          athlete.id
        );
      }
    }

    this.races.delete(race.roomId);

    this.completedRaces++;

    // index.js handles durable storage and sends
    // the RACE_FINISHED protocol event.

    Promise.resolve()
      .then(()=>this.onResult(result))
      .catch(error=>{
        this.logger(
          'error',

          'Result callback failed',

          {
            raceId:race.id,

            error:String(
              error.message || error
            )
          }
        );
      });

    this.cleanupFinishedSnapshots();

    return true;
  }


  /* =======================================================
     32. SNAPSHOT MEMORY CLEANUP
  ======================================================= */

  cleanupFinishedSnapshots() {
    const now=Date.now();

    for (
      const [roomId,record] of
      this.finishedSnapshots
    ) {
      if (
        now-record.createdAt>=
          SYNC_CONFIG.finishedSnapshotTTL
      ) {
        this.finishedSnapshots.delete(
          roomId
        );
      }
    }

    while (
      this.finishedSnapshots.size>
        SYNC_CONFIG.maximumFinishedSnapshots
    ) {
      const oldest=
        this.finishedSnapshots
          .keys()
          .next()
          .value;

      this.finishedSnapshots.delete(
        oldest
      );
    }
  }


  /* =======================================================
     33. MAIN SERVER TICK

     index.js calls this method at 30 Hz.
     This module does not create a second game loop.
  ======================================================= */

  tick(dt) {
    if (this.disposed) return false;

    dt=clamp(
      number(dt),

      0,

      0.1
    );

    if (!dt) return false;

    this.totalTicks++;

    this.broadcastAccumulator+=dt;

    this.cleanupAccumulator+=dt;

    const broadcastInterval=
      1/this.broadcastRate;

    const shouldBroadcast=
      this.broadcastAccumulator+
      0.000000001>=
      broadcastInterval;

    if (shouldBroadcast) {
      this.broadcastAccumulator=Math.max(
        0,

        this.broadcastAccumulator-
        broadcastInterval
      );
    }

    for (const race of [
      ...this.races.values()
    ]) {
      race.update(dt);

      if (
        race.phase===SYNC_PHASES.FINISHED
      ) {
        this.completeRace(race);

      } else if (shouldBroadcast) {
        this.broadcastRace(race);
      }
    }

    if (this.cleanupAccumulator>=10) {
      this.cleanupAccumulator=0;

      this.cleanupFinishedSnapshots();
    }

    return true;
  }


  /* =======================================================
     34. SERVER DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {
    let humans=0;

    let ai=0;

    let disconnected=0;

    let countdownRaces=0;

    let activeRaces=0;

    for (const race of this.races.values()) {
      if (
        race.phase===SYNC_PHASES.COUNTDOWN
      ) {
        countdownRaces++;

      } else {
        activeRaces++;
      }

      for (const athlete of race.athletes.values()) {
        if (athlete.isAI) {
          ai++;

        } else if (!athlete.removed) {
          humans++;

          if (!athlete.connected) {
            disconnected++;
          }
        }
      }
    }

    return {
      version:SYNC_CONFIG.version,

      tickRate:this.tickRate,

      broadcastRate:this.broadcastRate,

      races:this.races.size,

      countdownRaces,

      activeRaces,

      humans,

      ai,

      disconnected,

      startedRaces:this.startedRaces,

      completedRaces:this.completedRaces,

      acceptedInputs:this.acceptedInputs,

      rejectedInputs:this.rejectedInputs,

      finishedSnapshots:
        this.finishedSnapshots.size,

      indexedPlayers:
        this.playerRaceIndex.size,

      totalTicks:this.totalTicks,

      disposed:this.disposed
    };
  }


  /* =======================================================
     35. STATE CONSISTENCY CHECK
  ======================================================= */

  validateState() {
    const errors=[];

    for (
      const [playerId,roomId] of
      this.playerRaceIndex
    ) {
      const race=this.races.get(roomId);

      const athlete=
        race?.athletes.get(playerId);

      if (
        !race ||
        !athlete ||
        athlete.isAI ||
        athlete.removed
      ) {
        errors.push({
          code:'INVALID_PLAYER_INDEX',

          playerId,

          roomId
        });
      }
    }

    for (const race of this.races.values()) {
      if (
        race.athletes.size>
        SYNC_CONFIG.maximumPlayers
      ) {
        errors.push({
          code:'PLAYER_LIMIT_EXCEEDED',

          raceId:race.id
        });
      }

      for (const entry of race.entries) {
        if (
          entry.distance<0 ||
          entry.distance>
            entry.totalDistance
        ) {
          errors.push({
            code:'INVALID_RACE_DISTANCE',

            entryId:entry.id
          });
        }

        for (const athlete of entry.members) {
          if (
            athlete.speed<0 ||
            athlete.speed>
              SYNC_CONFIG.maximumGameSpeed
          ) {
            errors.push({
              code:'INVALID_GAME_SPEED',

              athleteId:athlete.id
            });
          }

          if (
            athlete.human &&
            !athlete.removed &&
            this.playerRaceIndex.get(
              athlete.id
            )!==race.roomId
          ) {
            errors.push({
              code:'MISSING_PLAYER_INDEX',

              athleteId:athlete.id
            });
          }
        }
      }
    }

    return {
      valid:errors.length===0,

      errors
    };
  }


  /* =======================================================
     36. RESOURCE CLEANUP
  ======================================================= */

  dispose() {
    if (this.disposed) return;

    this.disposed=true;

    this.races.clear();

    this.playerRaceIndex.clear();

    this.finishedSnapshots.clear();

    this.broadcastAccumulator=0;

    this.cleanupAccumulator=0;
  }
}


/* =========================================================
   37. PUBLIC FACTORIES

   Required export for server/index.js.
========================================================= */

export function createSyncEngine(options={}) {
  return new BWPSyncEngine(options);
}

export function createSync(options={}) {
  return createSyncEngine(options);
}

export function createMultiplayerSync(options={}) {
  return createSyncEngine(options);
}

export function createOnlineRaceEngine(options={}) {
  return createSyncEngine(options);
}

export function getSyncConfig() {
  return clone(SYNC_CONFIG);
}

export function getSyncFormats() {
  return clone(SYNC_FORMATS);
}

export default createSyncEngine;


/* =========================================================
   BIATHLON WORLD PRO

   ONE WORLD.
   ONE SPORT.
   ONE SERVER.

   RACE TOGETHER.
   CREATE YOUR LEGACY.

   END OF FILE 35 / 37
========================================================= */
