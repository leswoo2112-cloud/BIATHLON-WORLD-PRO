
/* =========================================================
   BIATHLON WORLD PRO
   FILE 31 / 37 — presentation/records.js

   PROFESSIONAL RECORDS & STATISTICS SYSTEM PRO
   VERSION: 0.8.0

   GLOBAL RECORDS CENTER
   ATHLETE CAREER STATISTICS
   SEASON / DISCIPLINE / NATION RANKINGS
   MEDAL TABLES
   COURSE RECORDS
   HEAD-TO-HEAD COMPARISON
   SPLIT / LAP ANALYSIS
   OVR / POT HISTORY
   ABSTRACT RHYTHM STATISTICS
   HISTORICAL CHAMPIONS
   CRYSTAL GLOBES / HALL OF FAME
   SVG CHART ENGINE
   SEARCH / FILTER / PAGINATION
   PRINT / CSV / JSON
   AUTO SAVE / RESTORE

   All records and athletes are fictional game data.
   This module does not grant rewards or season points.
========================================================= */


/* =========================================================
   01. CONFIGURATION
========================================================= */

export const RECORDS_CONFIG = Object.freeze({
  version: '0.8.0',
  title: 'BWP GLOBAL RECORDS CENTER',
  maximumRaces: 1200,
  maximumCompetitors: 48,
  maximumCheckpoints: 48,
  maximumLaps: 16,
  maximumRhythmChallenges: 20,
  maximumGrowthAthletes: 5000,
  maximumGrowthSeasons: 60,
  maximumProcessedIds: 6000,
  maximumSaveBytes: 2000000,
  pageSize: 30,
  autosaveDelay: 1800,
  searchDelay: 220,
  precision: 3
});

export const RECORDS_FORMATS = Object.freeze({
  sprint: '스프린트',
  individual: '개인 경기',
  pursuit: '추적 경기',
  massStart: '동시 출발',
  relay: '계주',
  mixedRelay: '혼성 계주',
  singleMixedRelay: '싱글 혼성 계주',
  training: '게임 연습'
});

export const RECORDS_COUNTRIES = Object.freeze({
  KOR:'대한민국',
  NOR:'노르웨이',
  SWE:'스웨덴',
  FIN:'핀란드',
  FRA:'프랑스',
  GER:'독일',
  ITA:'이탈리아',
  AUT:'오스트리아',
  SUI:'스위스',
  CZE:'체코',
  POL:'폴란드',
  UKR:'우크라이나',
  SLO:'슬로베니아',
  SVK:'슬로바키아',
  BEL:'벨기에',
  ROU:'루마니아',
  EST:'에스토니아',
  LAT:'라트비아',
  LTU:'리투아니아',
  JPN:'일본',
  CHN:'중국',
  KAZ:'카자흐스탄',
  USA:'미국',
  CAN:'캐나다',
  AUS:'호주'
});

export const RECORDS_FLAGS = Object.freeze({
  KOR:'🇰🇷', NOR:'🇳🇴', SWE:'🇸🇪',
  FIN:'🇫🇮', FRA:'🇫🇷', GER:'🇩🇪',
  ITA:'🇮🇹', AUT:'🇦🇹', SUI:'🇨🇭',
  CZE:'🇨🇿', POL:'🇵🇱', UKR:'🇺🇦',
  SLO:'🇸🇮', SVK:'🇸🇰', BEL:'🇧🇪',
  ROU:'🇷🇴', EST:'🇪🇪', LAT:'🇱🇻',
  LTU:'🇱🇹', JPN:'🇯🇵', CHN:'🇨🇳',
  KAZ:'🇰🇿', USA:'🇺🇸', CAN:'🇨🇦',
  AUS:'🇦🇺'
});

export const RECORDS_PAGES = Object.freeze([
  ['overview','기록실 홈'],
  ['races','세계 경기 기록'],
  ['athlete','선수 통산 기록'],
  ['rankings','시즌 순위'],
  ['nations','국가별 메달'],
  ['courses','경기장 기록'],
  ['comparison','상대 전적'],
  ['splits','구간 분석'],
  ['growth','OVR 성장'],
  ['rhythm','리듬게임 통계'],
  ['champions','역대 우승자'],
  ['awards','트로피 및 글로브'],
  ['hall','명예의 전당'],
  ['settings','기록 관리']
]);

const CHART_COLORS = [
  '#72baff',
  '#e5bd6c',
  '#77c9ae',
  '#bda4ee'
];


/* =========================================================
   02. UTILITIES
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

function num(value,fallback=0) {
  if (value == null || value === '') return fallback;

  const parsed=Number(value);

  return Number.isFinite(parsed)
    ? parsed : fallback;
}

function optional(value) {
  if (value == null || value === '') return null;

  const parsed=Number(value);

  return Number.isFinite(parsed)
    ? parsed : null;
}

function nonnegative(value) {
  const parsed=optional(value);

  return parsed != null && parsed>=0
    ? parsed : null;
}

function clamp(value,min,max) {
  return Math.max(min,Math.min(max,num(value,min)));
}

function txt(value,max=180) {
  return String(value ?? '').trim().slice(0,max);
}

function esc(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    character=>({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    })[character]
  );
}

function call(target,method,...args) {
  if (typeof target?.[method]!=='function') {
    return undefined;
  }

  try {
    const result=target[method](...args);

    // Synchronous record readers must not consume promises.
    if (typeof result?.then==='function') return undefined;

    return result;

  } catch (error) {
    console.warn('[BWP RECORDS]',method,error);
    return undefined;
  }
}

function average(values) {
  const source=values.filter(
    value=>typeof value==='number' &&
      Number.isFinite(value)
  );

  return source.length
    ? source.reduce((sum,value)=>sum+value,0)/source.length
    : null;
}

function minimum(values) {
  const source=values.filter(
    value=>typeof value==='number' &&
      Number.isFinite(value)
  );

  return source.length ? Math.min(...source) : null;
}

function countText(value) {
  return optional(value)==null
    ? '—'
    : Math.round(Number(value)).toLocaleString('ko-KR');
}

function decimal(value,digits=1) {
  return optional(value)==null
    ? '—'
    : Number(value).toFixed(digits);
}

function percent(value) {
  return optional(value)==null
    ? '—'
    : `${Number(value).toFixed(1)}%`;
}

function nation(code) {
  return `${RECORDS_FLAGS[code] || ''} ${
    RECORDS_COUNTRIES[code] || code || '미정'
  }`.trim();
}

function formatName(value) {
  return RECORDS_FORMATS[value] || value || '미정';
}

function dateText(value) {
  if (!value) return '—';

  const date=new Date(value);

  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString('ko-KR')
    : '—';
}

export function formatRecordTime(seconds) {
  if (nonnegative(seconds)==null) return '--:--.---';

  const milliseconds=Math.round(Number(seconds)*1000);

  const hours=Math.floor(milliseconds/3600000);

  const minutes=Math.floor(
    milliseconds%3600000/60000
  );

  const secs=Math.floor(milliseconds%60000/1000);

  const fraction=milliseconds%1000;

  return (
    hours
      ? `${hours}:${String(minutes).padStart(2,'0')}`
      : String(minutes).padStart(2,'0')
  )+`:${String(secs).padStart(2,'0')}.`+
    String(fraction).padStart(3,'0');
}

function signedTime(value) {
  if (optional(value)==null) return '—';

  return `${value>0?'+':value<0?'−':''}${decimal(
    Math.abs(value),3
  )}초`;
}

function timeOf(row) {
  return nonnegative(
    row?.officialTime ??
    row?.adjustedTime ??
    row?.finishTime
  );
}

function isFinished(row) {
  return row?.status==='finished' &&
    Number.isInteger(row.rank) &&
    row.rank>=1;
}

function medalOf(value) {
  return ({
    gold:'gold',
    silver:'silver',
    bronze:'bronze',
    '금메달':'gold',
    '은메달':'silver',
    '동메달':'bronze'
  })[value] || null;
}

function byteSize(value) {
  return new TextEncoder().encode(
    JSON.stringify(value)
  ).length;
}

function button(label,action,data={}) {
  const attrs=Object.entries(data)
    .filter(([key])=>/^[a-z][a-z0-9-]*$/.test(key))
    .map(([key,value])=>
      `data-${key}="${esc(value)}"`
    ).join(' ');

  return `
    <button type="button"
      data-records-action="${esc(action)}"
      ${attrs}
    >${esc(label)}</button>
  `;
}

function options(items,selected) {
  return items.map(item=>`
    <option value="${esc(item.value)}"
      ${String(item.value)===String(selected)
        ? 'selected':''}>
      ${esc(item.label)}
    </option>
  `).join('');
}

function field(label,content) {
  return `
    <label class="br-field">
      <span>${esc(label)}</span>
      ${content}
    </label>
  `;
}

function stat(label,value,suffix='') {
  return `
    <div class="br-stat">
      <span>${esc(label)}</span>
      <strong>${esc(value)}
        <small>${esc(suffix)}</small>
      </strong>
    </div>
  `;
}

function panel(title,content,subtitle='') {
  return `
    <section class="br-panel">
      <h3>${esc(title)}</h3>
      ${subtitle
        ? `<p class="br-muted">${esc(subtitle)}</p>`
        : ''}
      ${content}
    </section>
  `;
}

function empty(message='등록된 기록이 없습니다.') {
  return `<p class="br-empty">${esc(message)}</p>`;
}

function table(headers,rows) {
  if (!rows.length) return empty();

  return `
    <div class="br-scroll">
      <table class="br-table">
        <thead>
          <tr>
            ${headers.map(value=>
              `<th scope="col">${esc(value)}</th>`
            ).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map(row=>`
            <tr>
              ${row.map(value=>
                `<td>${value ?? '—'}</td>`
              ).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}


/* =========================================================
   03. RECORD NORMALIZATION
========================================================= */

function normalizeCheckpoints(source) {
  const list=rowsOf(source);

  return list.map((item,index)=>{
    if (typeof item==='number') {
      return {
        id:`checkpoint-${index+1}`,
        distance:null,
        lap:null,
        leg:null,
        time:nonnegative(item)
      };
    }

    return {
      id:txt(
        item?.id ||
        item?.checkpointId ||
        `checkpoint-${index+1}`,100
      ),
      distance:nonnegative(
        item?.distance ??
        item?.checkpointDistance
      ),
      lap:optional(item?.lap),
      leg:optional(item?.leg),
      time:nonnegative(
        item?.time ??
        item?.splitTime ??
        item?.checkpointTime ??
        item?.elapsed
      )
    };
  })
  .filter(row=>row.time!=null)
  .slice(0,RECORDS_CONFIG.maximumCheckpoints);
}

function normalizeLaps(source) {
  return rowsOf(source)
    .map((item,index)=>({
      lap:Math.max(1,num(item?.lap,index+1)),
      leg:Math.max(1,num(item?.leg,1)),
      time:nonnegative(
        typeof item==='number'
          ? item
          : item?.duration ??
            item?.lapTime ??
            item?.time
      )
    }))
    .filter(row=>row.time!=null)
    .slice(0,RECORDS_CONFIG.maximumLaps);
}

function normalizeRhythm(source) {
  return rowsOf(source)
    .filter(row=>
      row &&
      (
        !row.challengeType ||
        row.challengeType==='abstract-rhythm'
      ) &&
      (
        optional(row.perfect)!=null ||
        optional(row.good)!=null ||
        optional(row.miss)!=null
      )
    )
    .map(row=>{
      const perfect=Math.round(clamp(row.perfect,0,5));
      const good=Math.round(clamp(row.good,0,5));
      const miss=Math.round(clamp(row.miss,0,5));

      if (perfect+good+miss>5) return null;

      return {
        perfect,
        good,
        miss,
        total:perfect+good+miss,
        score:nonnegative(row.score),
        maxScore:nonnegative(row.maxScore),
        challengeType:'abstract-rhythm'
      };
    })
    .filter(Boolean)
    .slice(0,RECORDS_CONFIG.maximumRhythmChallenges);
}

export function normalizeRecordAthlete(row={}) {
  const id=txt(row.id || row.athleteId,160);

  if (!id) return null;

  const rank=optional(row.rank);

  const status=txt(row.status || (
    Number.isInteger(rank) && rank>=1
      ? 'finished':'unknown'
  ),30);

  return {
    id,
    name:txt(row.name || row.athleteName || 'BWP Athlete',80),
    country:txt(row.country,3),
    gender:txt(row.gender,20),
    player:Boolean(row.player),
    rank:Number.isInteger(rank) && rank>=1 ? rank:null,
    status,
    officialTime:timeOf(row),
    penaltySeconds:nonnegative(row.penaltySeconds),
    medal:medalOf(row.medal || row.medalType),
    overall:optional(
      row.overall ??
      row.rating ??
      row.attributes?.overall
    ),
    potential:optional(
      row.potential ??
      row.attributes?.potential
    ),
    checkpoints:normalizeCheckpoints(row.checkpoints),
    lapTimes:normalizeLaps(row.lapTimes),
    rhythmResults:normalizeRhythm(row.rhythmResults),
    members:arr(row.members).slice(0,8).map(member=>({
      id:txt(member?.id || '',160),
      name:txt(
        member?.name ||
        (typeof member==='string'?member:''),
        80
      )
    }))
  };
}

export function normalizeRaceRecord(result={},context={}) {
  const rawId=txt(result.raceId || result.id,180);

  const eventKey=txt(
    result.seasonEventKey ||
    result.eventKey ||
    context.eventKey,
    220
  );

  const id=rawId || eventKey;

  if (!id) return null;

  const ids=new Set();

  const rows=arr(result.rows)
    .map(normalizeRecordAthlete)
    .filter(row=>{
      if (!row || ids.has(row.id)) return false;

      ids.add(row.id);
      return true;
    })
    .slice(0,RECORDS_CONFIG.maximumCompetitors)
    .sort((a,b)=>
      num(a.rank,999)-num(b.rank,999)
    );

  if (!rows.length) return null;

  const format=txt(
    result.format ||
    context.format ||
    'unknown',
    40
  );

  const courseId=txt(
    result.courseId ||
    context.courseId,
    160
  );

  const distance=nonnegative(
    result.distance ??
    result.totalDistance ??
    context.distance
  );

  const year=Math.round(
    num(
      result.season ??
      result.year ??
      context.season,
      0
    )
  );

  const winners=rows.filter(row=>
    isFinished(row) && row.rank===1
  ).map(row=>({
    id:row.id,
    name:row.name,
    country:row.country,
    time:row.officialTime
  }));

  return {
    id,
    eventKey,
    eventName:txt(
      result.eventName ||
      result.name ||
      context.eventName ||
      'BWP COMPETITION',
      120
    ),
    season:year,
    format,
    level:txt(result.level || context.level,40),
    gender:txt(result.gender || context.gender,20),
    ageGroup:txt(result.ageGroup || context.ageGroup,20),
    country:txt(
      result.hostCountry ||
      context.hostCountry,
      3
    ),
    venueId:txt(
      result.venueId || context.venueId,
      160
    ),
    venueName:txt(
      result.venueName || context.venueName,
      100
    ),
    courseId,
    courseName:txt(
      result.courseName || context.courseName,
      100
    ),
    courseRevision:txt(
      result.courseRevision ||
      context.courseRevision,
      40
    ),
    distance,
    laps:optional(result.laps),
    legs:optional(result.legs),
    championship:Boolean(
      result.championship ||
      context.championship
    ),
    simulated:Boolean(
      result.simulated || context.simulated
    ),
    source:txt(context.source || 'race',30),
    completedAt:
      result.completedAt ||
      context.completedAt ||
      null,
    rows,
    winners,
    fictional:true
  };
}


/* =========================================================
   04. INDEXED RECORD DATABASE
========================================================= */

export class RecordsDatabase {

  constructor(manager) {
    this.manager=manager;

    this.races=new Map();

    this.eventIndex=new Map();

    this.athleteIndex=new Map();

    this.seasonIndex=new Map();

    this.processedIds=new Set();

    this.revision=0;

    this.evictedRaces=0;
  }

  index(record) {
    if (record.eventKey) {
      this.eventIndex.set(record.eventKey,record.id);
    }

    if (!this.seasonIndex.has(record.season)) {
      this.seasonIndex.set(record.season,new Set());
    }

    this.seasonIndex.get(record.season).add(record.id);

    for (const row of record.rows) {
      if (!this.athleteIndex.has(row.id)) {
        this.athleteIndex.set(row.id,new Set());
      }

      this.athleteIndex.get(row.id).add(record.id);
    }
  }

  rebuildIndexes() {
    this.eventIndex.clear();
    this.athleteIndex.clear();
    this.seasonIndex.clear();

    for (const record of this.races.values()) {
      this.index(record);
    }
  }

  remove(id) {
    if (!this.races.delete(id)) return false;

    this.rebuildIndexes();
    this.revision++;

    return true;
  }

  add(result,context={}) {
    const record=normalizeRaceRecord(result,context);

    if (!record) return false;

    const existingId=this.races.has(record.id)
      ? record.id
      : this.eventIndex.get(record.eventKey);

    const previous=this.races.get(existingId);

    if (previous) {
      // A full played result can replace a summary result.
      // A simulated copy must not overwrite a played result.
      if (!previous.simulated && record.simulated) {
        return false;
      }

      if (record.rows.length<previous.rows.length) {
        return false;
      }

      const enriches=record.rows.some(row=>{
        const old=previous.rows.find(item=>item.id===row.id);

        return !old ||
          row.checkpoints.length>old.checkpoints.length ||
          row.lapTimes.length>old.lapTimes.length ||
          row.rhythmResults.length>old.rhythmResults.length ||
          (
            old.officialTime==null &&
            row.officialTime!=null
          ) ||
          (!old.medal && row.medal);
      });

      const upgrades=
        previous.simulated && !record.simulated;

      const metadataImproved=
        (!previous.courseId && record.courseId) ||
        (!previous.venueId && record.venueId) ||
        (!previous.eventKey && record.eventKey);

      if (!enriches && !upgrades && !metadataImproved) {
        return false;
      }

      record.id=previous.id;

      record.eventKey=record.eventKey || previous.eventKey;

      record.venueId=record.venueId || previous.venueId;

      record.venueName=record.venueName || previous.venueName;

      record.courseId=record.courseId || previous.courseId;

      record.courseName=record.courseName || previous.courseName;

      record.courseRevision=
        record.courseRevision || previous.courseRevision;

      record.distance=record.distance ?? previous.distance;

      record.rows=record.rows.map(row=>{
        const old=previous.rows.find(item=>item.id===row.id);

        if (!old) return row;

        return {
          ...old,
          ...row,
          officialTime:row.officialTime ?? old.officialTime,
          medal:row.medal || old.medal,
          overall:row.overall ?? old.overall,
          potential:row.potential ?? old.potential,
          checkpoints:row.checkpoints.length
            ? row.checkpoints : old.checkpoints,
          lapTimes:row.lapTimes.length
            ? row.lapTimes : old.lapTimes,
          rhythmResults:row.rhythmResults.length
            ? row.rhythmResults : old.rhythmResults
        };
      });

    } else if (this.processedIds.has(record.id)) {
      return false;
    }

    this.races.set(record.id,record);

    this.processedIds.add(record.id);

    while (
      this.processedIds.size>
      RECORDS_CONFIG.maximumProcessedIds
    ) {
      this.processedIds.delete(
        this.processedIds.values().next().value
      );
    }

    while (
      this.races.size>RECORDS_CONFIG.maximumRaces
    ) {
      const oldest=this.races.keys().next().value;

      this.races.delete(oldest);
      this.evictedRaces++;
    }

    this.rebuildIndexes();
    this.revision++;

    return clone(record);
  }

  get(id) {
    return this.races.get(id) || null;
  }

  getByAthlete(id) {
    return [...(this.athleteIndex.get(id) || [])]
      .map(raceId=>this.races.get(raceId))
      .filter(Boolean);
  }

  search(filters={}) {
    const query=txt(filters.query,100).toLowerCase();

    const source=filters.athleteId
      ? this.getByAthlete(filters.athleteId)
      : filters.season
        ? [...(
            this.seasonIndex.get(Number(filters.season)) ||
            []
          )].map(id=>this.races.get(id))
        : [...this.races.values()];

    return source.filter(record=>{
      if (!record) return false;

      if (
        filters.season &&
        record.season!==Number(filters.season)
      ) return false;

      if (
        filters.format &&
        record.format!==filters.format
      ) return false;

      if (
        filters.country &&
        !record.rows.some(row=>row.country===filters.country)
      ) return false;

      if (
        filters.venueId &&
        record.venueId!==filters.venueId
      ) return false;

      if (
        filters.gender &&
        record.gender!==filters.gender
      ) return false;

      if (
        filters.ageGroup &&
        record.ageGroup!==filters.ageGroup
      ) return false;

      if (
        filters.playedOnly &&
        record.simulated
      ) return false;

      if (
        query &&
        !`${record.eventName} ${record.venueName} ${
          record.courseName
        } ${record.rows.map(row=>row.name).join(' ')}`
        .toLowerCase().includes(query)
      ) return false;

      return true;
    });
  }

  getSeasons() {
    return [...this.seasonIndex.keys()]
      .filter(year=>year>0)
      .sort((a,b)=>b-a);
  }

  getAthletes(query='') {
    const results=new Map();

    const search=txt(query,100).toLowerCase();

    for (const record of this.races.values()) {
      for (const row of record.rows) {
        if (
          search &&
          !`${row.name} ${row.country}`
            .toLowerCase().includes(search)
        ) continue;

        results.set(row.id,{
          id:row.id,
          name:row.name,
          country:row.country,
          player:row.player
        });
      }
    }

    return [...results.values()].sort(
      (a,b)=>a.name.localeCompare(b.name,'ko')
    );
  }

  clear() {
    this.races.clear();
    this.processedIds.clear();
    this.evictedRaces=0;
    this.rebuildIndexes();
    this.revision++;
  }

  getState() {
    return {
      races:clone([...this.races.values()]),
      processedIds:[...this.processedIds],
      evictedRaces:this.evictedRaces
    };
  }

  restoreState(state={}) {
    this.clear();

    for (const row of arr(state.races)
      .slice(-RECORDS_CONFIG.maximumRaces)) {

      const record=normalizeRaceRecord(row,{
        source:row.source,
        simulated:row.simulated
      });

      if (!record) continue;

      this.races.set(record.id,record);
    }

    this.processedIds=new Set([
      ...arr(state.processedIds)
        .map(String)
        .slice(-RECORDS_CONFIG.maximumProcessedIds),
      ...this.races.keys()
    ]);

    this.evictedRaces=Math.max(0,num(state.evictedRaces));

    this.rebuildIndexes();
    this.revision++;
  }
}


/* =========================================================
   05. ATHLETE CAREER STATISTICS
========================================================= */

export class RecordsStatisticsEngine {

  constructor(manager) {
    this.manager=manager;
  }

  getAthleteResults(id,filters={}) {
    return this.manager.database
      .search({...filters,athleteId:id})
      .map(record=>{
        const athlete=record.rows.find(row=>row.id===id);

        return {
          ...athlete,
          raceId:record.id,
          eventName:record.eventName,
          season:record.season,
          format:record.format,
          distance:record.distance,
          venueName:record.venueName,
          simulated:record.simulated,
          completedAt:record.completedAt
        };
      });
  }

  getAthleteStatistics(id,filters={}) {
    const rows=this.getAthleteResults(id,filters);

    const starts=rows.filter(row=>
      !['dns','waiting','unknown'].includes(row.status)
    );

    const finished=rows.filter(isFinished);

    const wins=finished.filter(row=>row.rank===1).length;

    const podiums=finished.filter(row=>row.rank<=3).length;

    return {
      athleteId:id,
      starts:starts.length,
      finishes:finished.length,
      wins,
      podiums,
      top10:finished.filter(row=>row.rank<=10).length,
      dnf:rows.filter(row=>row.status==='dnf').length,
      dns:rows.filter(row=>row.status==='dns').length,
      dsq:rows.filter(row=>row.status==='dsq').length,
      winRate:starts.length
        ? wins/starts.length*100:null,
      podiumRate:starts.length
        ? podiums/starts.length*100:null,
      completionRate:starts.length
        ? finished.length/starts.length*100:null,
      averageRank:average(finished.map(row=>row.rank)),
      bestRank:minimum(finished.map(row=>row.rank)),
      recordedRaces:rows.length,
      scope:'archived-races',
      fictional:true
    };
  }

  getSeasonStatistics(id) {
    return this.manager.database.getSeasons()
      .slice().reverse()
      .map(season=>({
        season,
        ...this.getAthleteStatistics(id,{season})
      }))
      .filter(row=>row.recordedRaces>0);
  }

  getDisciplineStatistics(id,filters={}) {
    return Object.keys(RECORDS_FORMATS)
      .map(format=>({
        format,
        ...this.getAthleteStatistics(id,{
          ...filters,format
        })
      }))
      .filter(row=>row.recordedRaces>0);
  }

  getRanking(filters={}) {
    const ranking=new Map();

    for (const record of this.manager.database.search(filters)) {
      if (record.format==='training') continue;

      for (const row of record.rows) {
        if (
          filters.country &&
          row.country!==filters.country
        ) continue;

        if (!ranking.has(row.id)) {
          ranking.set(row.id,{
            id:row.id,
            name:row.name,
            country:row.country,
            starts:0,
            finishes:0,
            wins:0,
            podiums:0,
            rankSum:0
          });
        }

        const entry=ranking.get(row.id);

        if (
          !['dns','waiting','unknown'].includes(row.status)
        ) entry.starts++;

        if (!isFinished(row)) continue;

        entry.finishes++;
        entry.rankSum+=row.rank;

        if (row.rank===1) entry.wins++;
        if (row.rank<=3) entry.podiums++;
      }
    }

    return [...ranking.values()]
      .filter(row=>row.finishes>0)
      .map(row=>({
        ...row,
        averageRank:row.rankSum/row.finishes,
        winRate:row.starts
          ? row.wins/row.starts*100:null
      }))
      .sort((a,b)=>
        b.wins-a.wins ||
        b.podiums-a.podiums ||
        a.averageRank-b.averageRank ||
        a.name.localeCompare(b.name)
      )
      .map((row,index)=>({
        ...row,
        rank:index+1,
        rankingType:'archive-wins'
      }));
  }
}


/* =========================================================
   06. NATIONAL MEDAL TABLE

   Podium results and actual medal awards are separate.
   A normal first-place finish is not automatically
   treated as an official medal.
========================================================= */

export class RecordsMedalEngine {

  constructor(manager) {
    this.manager=manager;
  }

  getTable(filters={}) {
    const totals=new Map();

    for (const record of this.manager.database.search(filters)) {
      if (record.format==='training') continue;

      for (const row of record.rows) {
        if (!isFinished(row)) continue;

        if (
          filters.country &&
          row.country!==filters.country
        ) continue;

        const code=row.country || 'UNK';

        if (!totals.has(code)) {
          totals.set(code,{
            country:code,
            gold:0,
            silver:0,
            bronze:0,
            wins:0,
            secondPlaces:0,
            thirdPlaces:0,
            podiums:0
          });
        }

        const entry=totals.get(code);

        if (row.rank===1) entry.wins++;
        if (row.rank===2) entry.secondPlaces++;
        if (row.rank===3) entry.thirdPlaces++;
        if (row.rank<=3) entry.podiums++;

        if (row.medal && own(entry,row.medal)) {
          entry[row.medal]++;
        }
      }
    }

    return [...totals.values()]
      .map(row=>({
        ...row,
        medals:row.gold+row.silver+row.bronze
      }))
      .sort((a,b)=>
        b.gold-a.gold ||
        b.silver-a.silver ||
        b.bronze-a.bronze ||
        b.wins-a.wins
      )
      .map((row,index)=>({
        ...row,
        rank:index+1
      }));
  }
}


/* =========================================================
   07. COURSE RECORDS ENGINE

   Only comparable course identifiers, revisions,
   distances, formats and divisions are grouped.
   Missing timing data is never invented.
========================================================= */

export class RecordsCourseEngine {

  constructor(manager) {
    this.manager=manager;
  }

  getCourseKey(record) {
    if (
      !record.courseId ||
      !(record.distance>0) ||
      !record.format ||
      record.format==='unknown'
    ) return null;

    return JSON.stringify([
      record.venueId || '',
      record.courseId,
      record.courseRevision || 'unknown-revision',
      record.format,
      record.distance,
      record.gender || 'unknown',
      record.ageGroup || 'unknown'
    ]);
  }

  getRecords(filters={}) {
    const groups=new Map();

    for (const record of this.manager.database.search({
      ...filters,
      playedOnly:true
    })) {
      if (record.format==='training') continue;

      const key=this.getCourseKey(record);

      if (!key) continue;

      for (const row of record.rows) {
        if (
          !isFinished(row) ||
          row.officialTime==null ||
          row.officialTime<=0
        ) continue;

        const previous=groups.get(key);

        if (
          previous &&
          previous.time<=row.officialTime
        ) continue;

        groups.set(key,{
          key,
          raceId:record.id,
          courseId:record.courseId,
          courseName:record.courseName,
          courseRevision:record.courseRevision,
          venueId:record.venueId,
          venueName:record.venueName,
          distance:record.distance,
          format:record.format,
          gender:record.gender,
          ageGroup:record.ageGroup,
          athleteId:row.id,
          athleteName:row.name,
          country:row.country,
          season:record.season,
          time:row.officialTime,
          provisional:
            !record.courseRevision ||
            !record.gender ||
            !record.ageGroup,
          fictional:true
        });
      }
    }

    return [...groups.values()].sort(
      (a,b)=>
        a.venueName.localeCompare(b.venueName) ||
        a.courseName.localeCompare(b.courseName) ||
        a.distance-b.distance
    );
  }

  getPersonalBests(athleteId,filters={}) {
    return this.getRecords({
      ...filters,athleteId
    }).filter(row=>row.athleteId===athleteId);
  }

  getAthleteCourseBests(athleteId,filters={}) {
    const groups=new Map();

    for (const record of this.manager.database.search({
      ...filters,
      athleteId,
      playedOnly:true
    })) {
      if (record.format==='training') continue;

      const key=this.getCourseKey(record);

      const athlete=record.rows.find(
        row=>row.id===athleteId
      );

      if (
        !key ||
        !isFinished(athlete) ||
        !(athlete.officialTime>0)
      ) continue;

      const old=groups.get(key);

      if (old && old.time<=athlete.officialTime) {
        continue;
      }

      groups.set(key,{
        courseName:record.courseName,
        venueName:record.venueName,
        format:record.format,
        distance:record.distance,
        raceId:record.id,
        time:athlete.officialTime,
        season:record.season
      });
    }

    return [...groups.values()];
  }
}


/* =========================================================
   08. HEAD-TO-HEAD COMPARISON
========================================================= */

export class RecordsComparisonEngine {

  constructor(manager) {
    this.manager=manager;
  }

  compare(firstId,secondId,filters={}) {
    if (!firstId || !secondId || firstId===secondId) {
      return null;
    }

    const common=[];

    let winsA=0;
    let winsB=0;
    let ties=0;

    for (const record of this.manager.database.search({
      ...filters,
      athleteId:firstId
    })) {
      if (record.format==='training') continue;

      const a=record.rows.find(row=>row.id===firstId);
      const b=record.rows.find(row=>row.id===secondId);

      if (!isFinished(a) || !isFinished(b)) continue;

      let winner=null;

      if (a.rank<b.rank) {
        winsA++;
        winner=firstId;

      } else if (b.rank<a.rank) {
        winsB++;
        winner=secondId;

      } else {
        ties++;
      }

      common.push({
        raceId:record.id,
        eventName:record.eventName,
        season:record.season,
        format:record.format,
        firstRank:a.rank,
        secondRank:b.rank,
        firstTime:a.officialTime,
        secondTime:b.officialTime,
        difference:
          a.officialTime!=null &&
          b.officialTime!=null
            ? a.officialTime-b.officialTime
            : null,
        winner
      });
    }

    return {
      first:this.manager.getAthleteProfile(firstId),
      second:this.manager.getAthleteProfile(secondId),
      meetings:common.length,
      winsA,
      winsB,
      ties,
      averageTimeDifference:average(
        common.map(row=>row.difference)
      ),
      timedMeetings:common.filter(
        row=>row.difference!=null
      ).length,
      averageRankA:average(
        common.map(row=>row.firstRank)
      ),
      averageRankB:average(
        common.map(row=>row.secondRank)
      ),
      races:common,
      fictional:true
    };
  }
}


/* =========================================================
   09. INTERMEDIATE AND LAP ANALYSIS
========================================================= */

export class RecordsSplitEngine {

  constructor(manager) {
    this.manager=manager;
  }

  getRaceAnalysis(raceId,athleteId,referenceId=null) {
    const record=this.manager.database.get(raceId);

    if (!record) return null;

    const athlete=record.rows.find(
      row=>row.id===athleteId
    );

    if (!athlete) return null;

    const reference=record.rows.find(
      row=>row.id===referenceId
    ) || record.rows.find(
      row=>isFinished(row) && row.rank===1
    );

    const key=row=>JSON.stringify([
      row.leg ?? '',
      row.lap ?? '',
      row.distance ?? row.id
    ]);

    const refCheckpoints=new Map(
      arr(reference?.checkpoints).map(row=>[
        key(row),row
      ])
    );

    const checkpoints=athlete.checkpoints.map(
      (row,index)=>{
        const other=refCheckpoints.get(key(row));

        return {
          label:row.distance!=null
            ? `${decimal(row.distance/1000,2)} km`
            : `CP ${index+1}`,
          lap:row.lap,
          leg:row.leg,
          distance:row.distance,
          athleteTime:row.time,
          referenceTime:other?.time ?? null,
          difference:other
            ? row.time-other.time:null
        };
      }
    );

    const refLaps=new Map(
      arr(reference?.lapTimes).map(row=>[
        `${row.leg}:${row.lap}`,row
      ])
    );

    const laps=athlete.lapTimes.map(row=>{
      const other=refLaps.get(
        `${row.leg}:${row.lap}`
      );

      return {
        label:`L${row.leg} · LAP ${row.lap}`,
        lap:row.lap,
        leg:row.leg,
        athleteTime:row.time,
        referenceTime:other?.time ?? null,
        difference:other
          ? row.time-other.time:null
      };
    });

    return {
      raceId,
      eventName:record.eventName,
      athlete:clone(athlete),
      reference:clone(reference),
      checkpoints,
      laps,
      averageLapTime:average(
        laps.map(row=>row.athleteTime)
      ),
      fastestLap:minimum(
        laps.map(row=>row.athleteTime)
      ),
      matchedCheckpoints:checkpoints.filter(
        row=>row.referenceTime!=null
      ).length,
      officialTime:athlete.officialTime,
      fictional:true
    };
  }
}


/* =========================================================
   10. OVR / POT GROWTH HISTORY
========================================================= */

export class RecordsGrowthEngine {

  constructor(manager) {
    this.manager=manager;
    this.history=new Map();
  }

  record(athlete,season) {
    const id=txt(athlete?.id || athlete?.athleteId,160);

    const year=Math.round(num(season,0));

    const overall=optional(
      athlete?.overall ??
      athlete?.attributes?.overall ??
      athlete?.rating
    );

    const potential=optional(
      athlete?.potential ??
      athlete?.attributes?.potential
    );

    if (!id || year<1900 || overall==null) {
      return false;
    }

    if (!this.history.has(id)) {
      if (
        this.history.size>=
        RECORDS_CONFIG.maximumGrowthAthletes
      ) return false;

      this.history.set(id,[]);
    }

    const rows=this.history.get(id);

    const next={
      season:year,
      overall:clamp(overall,0,99),
      potential:potential==null
        ? null:clamp(potential,0,99),
      age:optional(athlete.age)
    };

    const index=rows.findIndex(
      row=>row.season===year
    );

    if (index>=0) {
      if (
        JSON.stringify(rows[index])===
        JSON.stringify(next)
      ) return false;

      rows[index]=next;

    } else {
      rows.push(next);
    }

    rows.sort((a,b)=>a.season-b.season);

    if (
      rows.length>
      RECORDS_CONFIG.maximumGrowthSeasons
    ) {
      rows.splice(
        0,
        rows.length-RECORDS_CONFIG.maximumGrowthSeasons
      );
    }

    return true;
  }

  captureSeason(season,athletes=[]) {
    let count=0;

    for (const athlete of athletes) {
      if (this.record(athlete,season)) count++;
    }

    if (count) this.manager.markDirty();

    return count;
  }

  getHistory(id) {
    const rows=clone(this.history.get(id) || []);

    return rows.map((row,index)=>({
      ...row,
      change:index
        ? row.overall-rows[index-1].overall
        : null
    }));
  }

  getState() {
    return clone([...this.history.entries()]);
  }

  restoreState(state) {
    this.history.clear();

    for (const entry of arr(state)
      .slice(0,RECORDS_CONFIG.maximumGrowthAthletes)) {

      if (!Array.isArray(entry)) continue;

      const [id,rows]=entry;

      for (const row of arr(rows)
        .slice(-RECORDS_CONFIG.maximumGrowthSeasons)) {
        this.record({
          id,
          overall:row.overall,
          potential:row.potential,
          age:row.age
        },row.season);
      }
    }
  }
}


/* =========================================================
   11. ABSTRACT RHYTHM STATISTICS
========================================================= */

export class RecordsRhythmEngine {

  constructor(manager) {
    this.manager=manager;
  }

  getStatistics(athleteId,filters={}) {
    const records=this.manager.database.search({
      ...filters,athleteId
    });

    const challenges=[];

    for (const record of records) {
      const row=record.rows.find(
        item=>item.id===athleteId
      );

      for (const challenge of arr(row?.rhythmResults)) {
        challenges.push({
          ...challenge,
          raceId:record.id,
          season:record.season,
          eventName:record.eventName
        });
      }
    }

    const total=challenges.reduce(
      (sum,row)=>sum+row.total,0
    );

    const perfect=challenges.reduce(
      (sum,row)=>sum+row.perfect,0
    );

    const good=challenges.reduce(
      (sum,row)=>sum+row.good,0
    );

    const miss=challenges.reduce(
      (sum,row)=>sum+row.miss,0
    );

    return {
      athleteId,
      challenges:challenges.length,
      totalInputs:total,
      perfect,
      good,
      miss,
      perfectRate:total?perfect/total*100:null,
      successfulRate:total?(perfect+good)/total*100:null,
      averageScore:average(
        challenges.map(row=>row.score)
      ),
      averageScorePercentage:average(
        challenges.map(row=>
          row.maxScore>0 && row.score!=null
            ? row.score/row.maxScore*100:null
        )
      ),
      records:challenges,
      challengeType:'abstract-rhythm',
      fictional:true
    };
  }
}


/* =========================================================
   12. SVG CHART ENGINE
========================================================= */

export class RecordsChartEngine {

  line(data,series,settings={}) {
    const rows=arr(data).slice(-100);

    if (!rows.length) return empty('그래프 데이터 없음');

    const values=rows.flatMap(row=>
      series.map(item=>optional(row[item.key]))
        .filter(value=>value!=null)
    );

    if (!values.length) return empty('측정된 값 없음');

    const width=720;
    const height=260;

    const padding={
      top:20,bottom:40,left:55,right:25
    };

    const low=settings.min ??
      Math.min(0,...values);

    const high=Math.max(
      low+1,
      settings.max ?? Math.max(...values)
    );

    const x=index=>
      padding.left+
      index/Math.max(1,rows.length-1)*
      (width-padding.left-padding.right);

    const y=value=>
      height-padding.bottom-
      (value-low)/(high-low)*
      (height-padding.top-padding.bottom);

    const grid=Array.from({length:6},(_,index)=>{
      const value=low+(high-low)*index/5;

      return `
        <line x1="${padding.left}"
          y1="${y(value)}"
          x2="${width-padding.right}"
          y2="${y(value)}"
          stroke="currentColor" opacity=".12"/>

        <text x="${padding.left-8}"
          y="${y(value)+4}"
          fill="currentColor"
          text-anchor="end"
          font-size="11">
          ${decimal(value,settings.decimals ?? 0)}
        </text>
      `;
    }).join('');

    const paths=series.map((item,index)=>{
      const color=CHART_COLORS[index%CHART_COLORS.length];

      let path='';
      let started=false;

      const points=[];

      rows.forEach((row,i)=>{
        const value=optional(row[item.key]);

        if (value==null) {
          started=false;
          return;
        }

        path+=`${started?'L':'M'} ${x(i)} ${y(value)} `;

        started=true;

        points.push(`
          <circle cx="${x(i)}" cy="${y(value)}"
            r="3" fill="${color}">
            <title>${esc(
              `${row[settings.xKey || 'season'] ?? i+1}: ${value}`
            )}</title>
          </circle>
        `);
      });

      return `
        <path d="${path}" fill="none"
          stroke="${color}"
          stroke-width="2.8"
          stroke-linecap="round"
          stroke-linejoin="round"/>
        ${points.join('')}
      `;
    }).join('');

    const step=Math.max(1,Math.ceil(rows.length/6));

    const labels=rows.map((row,index)=>{
      if (
        index%step!==0 &&
        index!==rows.length-1
      ) return '';

      return `
        <text x="${x(index)}" y="${height-12}"
          text-anchor="middle"
          fill="currentColor"
          font-size="10">
          ${esc(
            row[settings.xKey || 'season'] ?? index+1
          )}
        </text>
      `;
    }).join('');

    return `
      <svg class="br-chart"
        viewBox="0 0 ${width} ${height}"
        role="img"
        aria-label="${esc(settings.title || '게임 기록 그래프')}">
        ${grid}
        ${paths}
        ${labels}
      </svg>

      <div class="br-legend">
        ${series.map((item,index)=>`
          <span>
            <i style="background:${CHART_COLORS[
              index%CHART_COLORS.length
            ]}"></i>
            ${esc(item.label)}
          </span>
        `).join('')}
      </div>
    `;
  }

  horizontalBars(data,settings={}) {
    const rows=arr(data).slice(0,20);

    if (!rows.length) return empty();

    const maximum=Math.max(
      1,
      settings.maximum ||
      ...rows.map(row=>num(row.value))
    );

    return rows.map((row,index)=>`
      <div class="br-bar-row">
        <div>
          <span>${esc(row.label)}</span>
          <strong>${esc(decimal(
            row.value,settings.decimals ?? 0
          ))}</strong>
        </div>
        <div class="br-bar">
          <i style="width:${
            clamp(num(row.value)/maximum*100,0,100)
          }%;background:${
            CHART_COLORS[index%CHART_COLORS.length]
          }"></i>
        </div>
      </div>
    `).join('');
  }

  donut(data) {
    const rows=arr(data).filter(
      row=>num(row.value)>0
    );

    const total=rows.reduce(
      (sum,row)=>sum+num(row.value),0
    );

    if (!total) return empty();

    const radius=72;
    const circumference=2*Math.PI*radius;

    let offset=0;

    const segments=rows.map((row,index)=>{
      const length=row.value/total*circumference;

      const result=`
        <circle cx="100" cy="100"
          r="${radius}"
          fill="none"
          stroke="${CHART_COLORS[index%CHART_COLORS.length]}"
          stroke-width="24"
          stroke-dasharray="${length} ${circumference-length}"
          stroke-dashoffset="${-offset}"
          transform="rotate(-90 100 100)">
          <title>${esc(row.label)}: ${esc(row.value)}</title>
        </circle>
      `;

      offset+=length;

      return result;
    }).join('');

    return `
      <svg class="br-donut"
        viewBox="0 0 200 200"
        role="img"
        aria-label="게임 입력 통계">
        ${segments}
        <text x="100" y="105"
          text-anchor="middle"
          font-weight="bold"
          font-size="25"
          fill="currentColor">
          ${countText(total)}
        </text>
      </svg>
      <div class="br-legend">
        ${rows.map((row,index)=>`
          <span>
            <i style="background:${CHART_COLORS[
              index%CHART_COLORS.length
            ]}"></i>
            ${esc(row.label)} ${percent(row.value/total*100)}
          </span>
        `).join('')}
      </div>
    `;
  }
}


/* =========================================================
   13. RESPONSIVE RECORDS DESIGN SYSTEM
========================================================= */

const RECORDS_STYLES=`
.bwp-records {
  --br-bg:#091827;
  --br-panel:#122840;
  --br-panel2:#1b3652;
  --br-text:#edf5ff;
  --br-muted:#a7bed4;
  color:var(--br-text);
  background:var(--br-bg);
  border:1px solid #446480;
  border-radius:15px;
  padding:0;
  width:min(1280px,96vw);
  max-width:96vw;
  height:92dvh;
  max-height:92dvh;
  overflow:hidden;
  font-family:inherit;
}

.bwp-records[open] {
  display:grid;
  grid-template-rows:auto minmax(0,1fr);
}

.bwp-records::backdrop {
  background:#020a15d9;
}

.bwp-records * {
  box-sizing:border-box;
}

.br-header {
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:12px;
  padding:18px;
  border-bottom:1px solid #476b8a;
  background:linear-gradient(115deg,#275a88,#10243b);
}

.br-header h2 {
  margin:4px 0;
  font-size:clamp(19px,3vw,28px);
}

.br-overline {
  font-size:10px;
  font-weight:800;
  letter-spacing:.14em;
  color:#a3cced;
}

.br-muted {
  color:var(--br-muted);
  font-size:12px;
  line-height:1.6;
}

.br-layout {
  min-height:0;
  display:grid;
  grid-template-columns:190px minmax(0,1fr);
}

.br-nav {
  overflow:auto;
  padding:10px;
  background:#102137;
  display:flex;
  flex-direction:column;
  gap:6px;
}

.bwp-records button,
.bwp-records select,
.bwp-records input {
  min-height:40px;
  padding:9px 12px;
  border:1px solid #486786;
  border-radius:7px;
  background:#1b3854;
  color:var(--br-text);
  font:inherit;
  font-size:13px;
}

.bwp-records button {
  cursor:pointer;
}

.bwp-records button:hover,
.br-nav button.active {
  background:#286c9f;
}

.bwp-records :focus-visible {
  outline:2px solid #8fcaff;
  outline-offset:2px;
}

.br-nav button {
  text-align:left;
  flex-shrink:0;
  white-space:nowrap;
}

.br-body {
  overflow:auto;
  min-width:0;
  padding:16px;
}

.br-body h3 {
  margin:0 0 14px;
  font-size:17px;
}

.br-panel {
  background:var(--br-panel);
  border:1px solid #304e68;
  border-radius:11px;
  padding:16px;
  margin-bottom:13px;
  min-width:0;
}

.br-grid {
  display:grid;
  grid-template-columns:
    repeat(auto-fit,minmax(min(100%,150px),1fr));
  gap:10px;
  margin-bottom:13px;
}

.br-grid.two {
  grid-template-columns:repeat(2,minmax(0,1fr));
}

.br-stat {
  background:var(--br-panel2);
  padding:15px;
  border-radius:10px;
  min-width:0;
}

.br-stat span {
  display:block;
  color:var(--br-muted);
  font-size:12px;
}

.br-stat strong {
  display:block;
  font-size:clamp(19px,2.4vw,30px);
  margin-top:9px;
  overflow-wrap:anywhere;
  font-variant-numeric:tabular-nums;
}

.br-stat small {
  font-size:12px;
  font-weight:500;
}

.br-form {
  display:grid;
  grid-template-columns:
    repeat(auto-fit,minmax(min(100%,140px),1fr));
  gap:10px;
  align-items:end;
  margin-bottom:14px;
}

.br-field {
  display:grid;
  min-width:0;
  gap:6px;
}

.br-field span {
  color:var(--br-muted);
  font-size:12px;
}

.br-field input,
.br-field select {
  width:100%;
  min-width:0;
}

.br-actions {
  display:flex;
  align-items:center;
  flex-wrap:wrap;
  gap:7px;
  margin:10px 0;
}

.br-scroll {
  width:100%;
  overflow-x:auto;
}

.br-table {
  border-collapse:collapse;
  width:100%;
  font-size:12px;
  font-variant-numeric:tabular-nums;
}

.br-table th,
.br-table td {
  padding:10px 9px;
  text-align:left;
  border-bottom:1px solid #294660;
  white-space:nowrap;
}

.br-table th {
  color:#b8cee1;
  background:#1e3953;
  font-size:11px;
}

.br-table tbody tr:nth-child(even) {
  background:#ffffff03;
}

.br-table tbody tr:hover {
  background:#28537666;
}

.br-chart {
  width:100%;
  max-height:350px;
  min-height:130px;
  display:block;
}

.br-donut {
  display:block;
  width:min(100%,210px);
  margin:8px auto;
}

.br-legend {
  display:flex;
  flex-wrap:wrap;
  justify-content:center;
  gap:12px;
  font-size:12px;
  color:var(--br-muted);
}

.br-legend i {
  display:inline-block;
  width:9px;
  height:9px;
  border-radius:50%;
  margin-right:4px;
}

.br-bar-row {
  margin:13px 0;
}

.br-bar-row > div:first-child {
  display:flex;
  justify-content:space-between;
  gap:8px;
  font-size:12px;
  margin-bottom:5px;
}

.br-bar {
  height:9px;
  background:#29435b;
  border-radius:9px;
  overflow:hidden;
}

.br-bar i {
  display:block;
  height:100%;
  border-radius:9px;
}

.br-empty {
  padding:24px 8px;
  text-align:center;
  color:var(--br-muted);
  font-size:13px;
}

.br-gold {color:#ebc568;}
.br-silver {color:#d5e3ee;}
.br-bronze {color:#c38a61;}

.br-pager {
  display:flex;
  align-items:center;
  justify-content:space-between;
  flex-wrap:wrap;
  gap:8px;
  margin-top:12px;
  font-size:12px;
  color:var(--br-muted);
}

@media(max-width:850px) {
  .br-layout {
    grid-template-columns:minmax(0,1fr);
    grid-template-rows:auto minmax(0,1fr);
  }

  .br-nav {
    flex-direction:row;
    overflow-x:auto;
  }
}

@media(max-width:600px) {
  .bwp-records {
    width:100vw;
    max-width:100vw;
    height:100dvh;
    max-height:100dvh;
    margin:0;
    border-radius:0;
  }

  .br-header {
    padding:10px;
  }

  .br-body {
    padding:10px;
    padding-bottom:max(10px,env(safe-area-inset-bottom));
  }

  .br-panel {
    padding:12px;
  }

  .br-grid {
    grid-template-columns:repeat(2,minmax(0,1fr));
  }

  .br-grid.two {
    grid-template-columns:minmax(0,1fr);
  }

  .bwp-records button {
    min-height:44px;
  }

  .bwp-records input,
  .bwp-records select {
    font-size:16px;
  }
}

@media print {
  body.bwp-records-print > *:not(.bwp-records) {
    display:none !important;
  }

  .bwp-records {
    position:static !important;
    width:100% !important;
    max-width:none !important;
    height:auto !important;
    max-height:none !important;
    margin:0;
    padding:0;
    overflow:visible !important;
    display:block !important;
    color:#111;
    background:white;
    border:0;
  }

  .bwp-records::backdrop {
    display:none;
  }

  .br-layout,.br-body {
    display:block;
    overflow:visible;
    height:auto;
  }

  .br-nav,.br-actions,.br-form,.br-pager,
  .bwp-records button {
    display:none !important;
  }

  .br-panel,.br-stat,.br-header {
    background:white;
    color:#111;
    border:1px solid #bbb;
    break-inside:avoid;
  }

  .br-muted,.br-stat span,.br-overline,.br-legend {
    color:#555;
  }

  .br-table th {
    color:#222;
    background:#eee;
  }

  .br-table td,.br-table th {
    border-color:#ccc;
    white-space:normal;
  }

  .br-scroll {
    overflow:visible;
  }

  .br-chart {
    max-height:240px;
  }
}
`;


/* =========================================================
   14. MAIN RECORDS MANAGER
========================================================= */

export class BWPRecords {

  constructor(options={}) {
    this.api=options.api || null;
    this.race=options.race || null;
    this.career=options.career || null;
    this.season=options.season || null;
    this.roster=options.roster || null;
    this.raceAI=options.raceAI || null;
    this.timing=options.timing || null;
    this.skiing=options.skiing || null;
    this.arcade=options.arcade || null;
    this.rules=options.rules || null;
    this.ui=options.ui || null;
    this.broadcast=options.broadcast || null;
    this.ceremony=options.ceremony || null;
    this.professions=options.professions || null;

    this.venues=
      options.venues ||
      options.venueManager ||
      null;

    this.saveManager=options.saveManager || null;
    this.saveAdapter=options.saveAdapter || null;
    this.slotId=options.slotId || null;

    this.ownerId=
      this.career?.profile?.id ||
      options.ownerId ||
      'standalone';

    this.autoSave=options.autoSave!==false;

    this.database=new RecordsDatabase(this);
    this.statistics=new RecordsStatisticsEngine(this);
    this.medals=new RecordsMedalEngine(this);
    this.courses=new RecordsCourseEngine(this);
    this.comparison=new RecordsComparisonEngine(this);
    this.splits=new RecordsSplitEngine(this);
    this.growth=new RecordsGrowthEngine(this);
    this.rhythm=new RecordsRhythmEngine(this);
    this.chart=new RecordsChartEngine();

    this.page='overview';

    this.filters={
      query:'',
      season:'',
      format:'',
      country:'',
      gender:'',
      ageGroup:'',
      playedOnly:false
    };

    this.currentPage=1;

    this.selectedAthleteId=this.ownerId;

    this.firstAthleteId='';
    this.secondAthleteId='';

    this.selectedRaceId=null;
    this.referenceAthleteId='';

    this.athleteQuery='';

    this.root=null;
    this.body=null;
    this.style=null;

    this.resultsEntry=null;
    this.hubEntry=null;

    this.isOpen=false;

    this.revision=0;
    this.savedRevision=0;
    this.saveTimer=null;
    this.savePromise=null;

    this.renderTimer=null;

    this.lastError=null;

    this.initialized=false;
    this.disposed=false;

    this.abortController=new AbortController();

    this.cache=new Map();
  }

  initialize() {
    if (this.initialized || this.disposed) return this;

    if (typeof document!=='undefined') {
      this.createUI();
      this.bindEvents();
      this.mountEntries();
    }

    this.captureGrowth(false);

    this.initialized=true;

    return this;
  }

  getPlayerProfile() {
    return call(this.career,'getProfile') ||
      this.career?.profile ||
      null;
  }

  getYear() {
    return num(
      this.getPlayerProfile()?.currentYear ??
      this.season?.dateEngine?.year,
      2027
    );
  }

  getRace() {
    return this.race || this.career?.race || null;
  }

  isRaceActive() {
    return Boolean(
      call(this.getRace(),'isActive')
    );
  }

  ensureOwner() {
    const id=this.getPlayerProfile()?.id;

    if (!id || id===this.ownerId) return true;

    if (this.savePromise) return false;

    this.close();

    clearTimeout(this.saveTimer);

    this.ownerId=id;

    this.slotId=null;
    this.saveAdapter=null;

    this.database.clear();
    this.growth.history.clear();
    this.cache.clear();

    this.selectedAthleteId=id;
    this.firstAthleteId='';
    this.secondAthleteId='';
    this.selectedRaceId=null;

    this.revision=0;
    this.savedRevision=0;

    return true;
  }

  setModules(options={}) {
    if (this.savePromise) return false;

    for (const key of [
      'api','race','career','season','roster',
      'raceAI','timing','skiing','arcade','rules',
      'ui','broadcast','ceremony','professions',
      'venues'
    ]) {
      if (own(options,key)) {
        this[key]=options[key];
      }
    }

    this.cache.clear();

    return this.ensureOwner();
  }


  /* =======================================================
     15. EVENT CONNECTIONS
  ======================================================= */

  bindEvents() {
    const signal=this.abortController.signal;

    document.addEventListener(
      'bwp:race:race-finished',
      event=>{
        const result=event.detail?.result ||
          call(this.getRace(),'getResults');

        if (result) this.recordRaceResult(result);

        this.mountEntries();
      },
      {signal}
    );

    document.addEventListener(
      'bwp:season:season-started',
      event=>{
        this.synchronizeSeasonArchives();
        this.captureGrowth(true,event.detail?.year);
        this.scheduleRefresh();
      },
      {signal}
    );

    document.addEventListener(
      'bwp:screenchange',
      ()=>{
        this.mountEntries();
      },
      {signal}
    );

    document.addEventListener(
      'bwp:race:race-start',
      ()=>this.close(),
      {signal}
    );

    for (const type of [
      'career-created',
      'career-restored'
    ]) {
      document.addEventListener(
        `bwp:career:${type}`,
        ()=>{
          if (this.ensureOwner()) {
            this.captureGrowth(false);
          }
        },
        {signal}
      );
    }

    this.root.addEventListener(
      'click',
      event=>{
        const element=event.target.closest(
          '[data-records-action]'
        );

        if (!element) return;

        event.preventDefault();

        Promise.resolve(
          this.handleAction(
            element.dataset.recordsAction,
            element.dataset
          )
        ).catch(error=>
          this.notify(String(error.message || error))
        );
      },
      {signal}
    );

    this.root.addEventListener(
      'submit',
      event=>{
        const form=event.target.closest(
          '[data-records-form]'
        );

        if (!form) return;

        event.preventDefault();

        this.handleForm(
          form.dataset.recordsForm,
          Object.fromEntries(new FormData(form).entries())
        );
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

    window.addEventListener(
      'afterprint',
      ()=>{
        document.body.classList.remove(
          'bwp-records-print'
        );
      },
      {signal}
    );
  }

  getRaceContext(result={}) {
    const active=this.career?.activeCompetition || {};

    const venue=call(
      this.venues,'getCurrentVenue'
    );

    return {
      eventKey:
        result.seasonEventKey ||
        active.seasonEventKey,
      eventName:
        result.eventName ||
        active.name,
      season:
        result.season ||
        this.getYear(),
      gender:
        result.gender ||
        active.gender ||
        this.getPlayerProfile()?.gender,
      ageGroup:
        result.ageGroup ||
        active.ageGroup,
      level:
        result.level ||
        active.level,
      championship:
        result.championship ||
        active.championship,
      venueId:
        result.venueId ||
        active.venueId ||
        venue?.id,
      venueName:
        result.venueName ||
        active.venueName ||
        venue?.name,
      source:'race'
    };
  }

  recordRaceResult(result,context={}) {
    if (!this.ensureOwner()) return false;

    const record=this.database.add(
      result,
      {
        ...this.getRaceContext(result),
        ...context
      }
    );

    if (!record) return false;

    this.selectedRaceId=record.id;

    const player=record.rows.find(row=>row.player);

    if (player) {
      this.selectedAthleteId=player.id;
    }

    this.captureGrowth(false);

    this.markDirty();

    this.emit('record-added',{
      raceId:record.id,
      record
    });

    this.scheduleRefresh();

    return record;
  }


  /* =======================================================
     16. EXISTING DATA SYNCHRONIZATION

     Imports complete result rows when available.
     Summary-only records are not turned into
     invented world results.
  ======================================================= */

  synchronizeRaceHistory() {
    const history=rowsOf(
      call(this.career,'getRaceHistory')
    );

    const timing=rowsOf(
      call(this.timing,'getRaceHistory')
    );

    let imported=0;

    for (const result of [...history,...timing]) {
      if (!arr(result?.rows).length) continue;

      if (this.database.add(result,{
        source:'history'
      })) imported++;
    }

    if (imported) this.markDirty();

    return imported;
  }

  synchronizeSeasonArchives() {
    let imported=0;

    const addResult=(result,context={})=>{
      if (!arr(result?.rows).length) return;

      if (this.database.add(result,{
        source:'season',
        ...context
      })) imported++;
    };

    const current=rowsOf(this.season?.results);

    for (const result of current) {
      addResult(result,{
        season:result.season || this.getYear()
      });
    }

    const archives=rowsOf(
      call(this.season,'getSeasonHistory')
    );

    for (const archive of archives.slice(-60)) {
      const year=archive.year || archive.season;

      const detail=call(
        this.season,'getSeasonArchive',year
      ) || archive;

      const results=rowsOf(
        detail.results ||
        detail.eventResults
      );

      for (const result of results) {
        addResult(result,{season:year});
      }
    }

    if (imported) this.markDirty();

    return imported;
  }

  synchronizeAll() {
    if (!this.ensureOwner()) return false;

    const raceRecords=this.synchronizeRaceHistory();

    const seasonRecords=this.synchronizeSeasonArchives();

    this.captureGrowth(false);

    this.scheduleRefresh();

    return {
      raceRecords,
      seasonRecords,
      total:raceRecords+seasonRecords
    };
  }


  /* =======================================================
     17. ATHLETE PROFILE AND GROWTH CONNECTION
  ======================================================= */

  getAthleteProfile(id) {
    if (!id) return null;

    const player=this.getPlayerProfile();

    if (player?.id===id) {
      return {
        id,
        name:player.name,
        country:player.country,
        overall:player.overall,
        potential:player.potential ??
          player.attributes?.potential ??
          null,
        age:player.age
      };
    }

    const athlete=call(
      this.roster,'getAthlete',id
    ) || call(this.raceAI,'getAthlete',id);

    if (athlete) {
      return {
        id,
        name:athlete.name,
        country:athlete.country,
        overall:
          athlete.overall ??
          athlete.attributes?.overall ??
          null,
        potential:
          athlete.potential ??
          athlete.attributes?.potential ??
          null,
        age:athlete.age
      };
    }

    const record=this.database.getByAthlete(id).at(-1);

    const row=record?.rows.find(
      item=>item.id===id
    );

    return row ? {
      id,
      name:row.name,
      country:row.country,
      overall:row.overall,
      potential:row.potential
    } : null;
  }

  captureGrowth(includeWorld=false,year=this.getYear()) {
    const player=this.getPlayerProfile();

    const athletes=player?[player]:[];

    if (includeWorld) {
      const rosterSource=call(
        this.roster,
        'getAthletes',
        {status:'active'}
      );

      const world=rowsOf(rosterSource);

      const source=world.length
        ? world
        : rowsOf(call(this.raceAI,'getAthletes'));

      athletes.push(
        ...source.slice(0,RECORDS_CONFIG.maximumGrowthAthletes)
      );
    }

    return this.growth.captureSeason(year,athletes);
  }

  getAthleteOptions(query='') {
    const athletes=new Map();

    const player=this.getPlayerProfile();

    if (player?.id) {
      athletes.set(player.id,{
        id:player.id,
        name:player.name,
        country:player.country
      });
    }

    for (const athlete of this.database.getAthletes(query)) {
      athletes.set(athlete.id,athlete);
    }

    const search=call(
      this.roster,'searchAthletes',
      {
        query,
        page:1,
        pageSize:100
      }
    );

    for (const athlete of rowsOf(search)) {
      athletes.set(athlete.id,athlete);
    }

    for (const id of [
      this.selectedAthleteId,
      this.firstAthleteId,
      this.secondAthleteId
    ]) {
      if (!id || athletes.has(id)) continue;

      const athlete=this.getAthleteProfile(id);

      if (athlete) athletes.set(id,athlete);
    }

    return [...athletes.values()]
      .filter(row=>{
        if (!query) return true;

        return [
          this.selectedAthleteId,
          this.firstAthleteId,
          this.secondAthleteId
        ].includes(row.id) ||
          `${row.name} ${row.country}`
            .toLowerCase()
            .includes(query.toLowerCase());
      })
      .slice(0,500);
  }

  athleteSelect(name,selected) {
    return `
      <select name="${esc(name)}">
        <option value="">선수 선택</option>
        ${options(
          this.getAthleteOptions(this.athleteQuery)
            .map(row=>({
              value:row.id,
              label:`${row.name} · ${row.country || 'BWP'}`
            })),
          selected
        )}
      </select>
    `;
  }


  /* =======================================================
     18. OFFICIAL SEASON RANKINGS

     Uses season engine rankings when exposed.
     Archive ranking is clearly labeled as a fallback.
  ======================================================= */

  getSeasonRanking(filters={}) {
    const request={
      year:Number(filters.season || this.getYear()),
      season:Number(filters.season || this.getYear()),
      gender:filters.gender || 'male',
      ageGroup:filters.ageGroup || 'senior',
      format:filters.format || 'overall',
      discipline:filters.format || 'overall',
      level:'worldCup',
      league:'worldCup',
      country:filters.country || undefined
    };

    let source;

    if (request.ageGroup==='junior') {
      source=call(
        this.season,
        'getJuniorRanking',
        request
      );

    } else {
      source=call(
        this.season,
        'getWorldRanking',
        request
      );
    }

    const rows=rowsOf(source);

    if (rows.length) {
      return {
        source:'season-engine',
        label:'시즌 엔진 순위',
        rows:rows.filter(row=>
          !filters.country ||
          row.country===filters.country
        ).map((row,index)=>({
          id:row.id || row.athleteId,
          rank:row.rank ?? index+1,
          name:row.name || row.athleteName,
          country:row.country,
          points:optional(row.points ?? row.totalPoints),
          wins:optional(row.wins),
          podiums:optional(row.podiums),
          starts:optional(row.starts),
          averageRank:optional(row.averageRank)
        }))
      };
    }

    return {
      source:'archive-wins',
      label:'보관 경기 우승 횟수 기준 순위',
      rows:this.statistics.getRanking(filters)
    };
  }


  /* =======================================================
     19. CHAMPIONS AND HALL OF FAME
  ======================================================= */

  getHistoricalChampions(filters={}) {
    return this.database.search(filters)
      .filter(record=>record.format!=='training')
      .flatMap(record=>
        record.rows
          .filter(row=>isFinished(row) && row.rank===1)
          .map(row=>({
            raceId:record.id,
            season:record.season,
            eventName:record.eventName,
            format:record.format,
            venueName:record.venueName,
            athleteId:row.id,
            athleteName:row.name,
            country:row.country,
            time:row.officialTime,
            simulated:record.simulated
          }))
      )
      .sort((a,b)=>b.season-a.season);
  }

  getAwardCollection() {
    const cabinet=call(
      this.ceremony?.cabinet,
      'getSummary'
    );

    if (cabinet) return cabinet;

    const trophies=rowsOf(
      call(this.season,'getPlayerTrophies')
    );

    return {
      medals:null,
      trophies:null,
      globes:null,
      total:trophies.length,
      awards:trophies.map((row,index)=>({
        id:row.id || `season-award-${index}`,
        name:row.name || row.title || '시즌 수상 기록',
        category:row.category || row.type,
        year:row.year || row.season
      }))
    };
  }

  getHallOfFame() {
    return rowsOf(
      call(this.roster,'getHallOfFame',{limit:100})
    ).slice(0,100);
  }


  /* =======================================================
     20. DOM AND NAVIGATION
  ======================================================= */

  createUI() {
    if (!document.getElementById('bwp-records-style')) {
      this.style=document.createElement('style');

      this.style.id='bwp-records-style';

      this.style.textContent=RECORDS_STYLES;

      document.head.append(this.style);
    }

    this.root=document.createElement('dialog');

    this.root.className='bwp-records';

    this.root.setAttribute(
      'aria-label',
      'BWP 세계 기록실'
    );

    this.root.innerHTML=`
      <header class="br-header">
        <div>
          <span class="br-overline">
            BWP SPORTS DATA CENTER
          </span>
          <h2>세계 통합 기록실</h2>
          <span class="br-muted">
            창작 선수 · 가상 경기 데이터
          </span>
        </div>
        ${button('닫기','close')}
      </header>

      <div class="br-layout">
        <nav class="br-nav"
          data-br-nav
          aria-label="기록실 메뉴">
        </nav>

        <main class="br-body"
          data-br-body>
        </main>
      </div>
    `;

    document.body.append(this.root);

    this.body=this.root.querySelector('[data-br-body]');
  }

  mountEntries() {
    const add=(host,property)=>{
      if (!host) return;

      if (
        this[property]?.parentElement===host
      ) return;

      this[property]?.remove();

      const element=document.createElement('button');

      element.type='button';

      element.className='bwp-btn';

      element.textContent='세계 통합 기록실';

      element.addEventListener(
        'click',
        ()=>this.open('overview'),
        {signal:this.abortController.signal}
      );

      host.append(element);

      this[property]=element;
    };

    add(
      document.getElementById('hub-content'),
      'hubEntry'
    );

    add(
      document.getElementById('results-content'),
      'resultsEntry'
    );
  }

  open(page='overview') {
    if (
      this.disposed ||
      !this.ensureOwner() ||
      this.isRaceActive()
    ) return false;

    if (!RECORDS_PAGES.some(row=>row[0]===page)) {
      page='overview';
    }

    this.page=page;
    this.currentPage=1;

    this.isOpen=true;

    if (this.root && !this.root.open) {
      this.root.showModal();
    }

    this.render();

    return true;
  }

  openRecords(page='overview') {
    return this.open(page);
  }

  close() {
    this.isOpen=false;

    if (this.root?.open) this.root.close();

    return true;
  }

  scheduleRefresh() {
    if (
      !this.isOpen ||
      this.disposed ||
      this.renderTimer
    ) return;

    this.renderTimer=setTimeout(()=>{
      this.renderTimer=null;
      this.render();
    },50);
  }

  render() {
    if (!this.isOpen || !this.root) return;

    this.root.querySelector('[data-br-nav]')
      .innerHTML=RECORDS_PAGES.map(([id,label])=>`
        <button type="button"
          class="${this.page===id?'active':''}"
          data-records-action="page"
          data-page="${id}"
          ${this.page===id?'aria-current="page"':''}>
          ${esc(label)}
        </button>
      `).join('');

    const pages={
      overview:()=>this.renderOverview(),
      races:()=>this.renderRaces(),
      athlete:()=>this.renderAthlete(),
      rankings:()=>this.renderRankings(),
      nations:()=>this.renderNations(),
      courses:()=>this.renderCourses(),
      comparison:()=>this.renderComparison(),
      splits:()=>this.renderSplits(),
      growth:()=>this.renderGrowth(),
      rhythm:()=>this.renderRhythm(),
      champions:()=>this.renderChampions(),
      awards:()=>this.renderAwards(),
      hall:()=>this.renderHall(),
      settings:()=>this.renderSettings()
    };

    this.body.innerHTML=(
      pages[this.page] || pages.overview
    )();
  }


  /* =======================================================
     21. SEARCH / FILTER / PAGINATION
  ======================================================= */

  renderFilters() {
    const seasons=[...new Set([
      this.getYear(),
      ...this.database.getSeasons()
    ])].sort((a,b)=>b-a);

    return `
      <form class="br-form"
        data-records-form="filters">

        ${field('검색',`
          <input name="query"
            value="${esc(this.filters.query)}"
            placeholder="선수, 경기, 경기장"
            maxlength="100"/>
        `)}

        ${field('시즌',`
          <select name="season">
            ${options([
              {value:'',label:'전체 시즌'},
              ...seasons.map(year=>({
                value:year,label:`${year} 시즌`
              }))
            ],this.filters.season)}
          </select>
        `)}

        ${field('종목',`
          <select name="format">
            ${options([
              {value:'',label:'전체 종목'},
              ...Object.entries(RECORDS_FORMATS)
                .map(([value,label])=>({value,label}))
            ],this.filters.format)}
          </select>
        `)}

        ${field('국가',`
          <select name="country">
            ${options([
              {value:'',label:'전체 국가'},
              ...Object.keys(RECORDS_COUNTRIES)
                .map(value=>({
                  value,label:nation(value)
                }))
            ],this.filters.country)}
          </select>
        `)}

        ${field('성별',`
          <select name="gender">
            ${options([
              {value:'',label:'전체'},
              {value:'male',label:'남자'},
              {value:'female',label:'여자'},
              {value:'mixed',label:'혼성'}
            ],this.filters.gender)}
          </select>
        `)}

        ${field('연령 구분',`
          <select name="ageGroup">
            ${options([
              {value:'',label:'전체'},
              {value:'youth',label:'유소년'},
              {value:'junior',label:'주니어'},
              {value:'senior',label:'성인'}
            ],this.filters.ageGroup)}
          </select>
        `)}

        ${field('기록 종류',`
          <select name="playedOnly">
            ${options([
              {value:'false',label:'전체 기록'},
              {value:'true',label:'직접 진행 경기'}
            ],String(this.filters.playedOnly))}
          </select>
        `)}

        <button type="submit">조회</button>
        ${button('초기화','reset-filters')}
      </form>
    `;
  }

  paginate(rows) {
    const pages=Math.max(
      1,
      Math.ceil(rows.length/RECORDS_CONFIG.pageSize)
    );

    this.currentPage=Math.round(
      clamp(this.currentPage,1,pages)
    );

    const offset=
      (this.currentPage-1)*RECORDS_CONFIG.pageSize;

    return {
      rows:rows.slice(
        offset,offset+RECORDS_CONFIG.pageSize
      ),
      total:rows.length,
      page:this.currentPage,
      pages
    };
  }

  pager(data) {
    return `
      <div class="br-pager">
        <span>총 ${countText(data.total)}개 기록</span>

        <div class="br-actions">
          ${button('이전','pagination',{
            page:Math.max(1,data.page-1)
          })}

          <span>${data.page} / ${data.pages}</span>

          ${button('다음','pagination',{
            page:Math.min(data.pages,data.page+1)
          })}
        </div>
      </div>
    `;
  }

  renderAthleteSearch() {
    return `
      <form class="br-form"
        data-records-form="athlete-search">

        ${field('선수 이름 검색',`
          <input name="query"
            value="${esc(this.athleteQuery)}"
            placeholder="선수 이름 또는 국가"
            maxlength="100"/>
        `)}

        <button type="submit">선수 찾기</button>
      </form>
    `;
  }

  renderAthleteSelector() {
    return `
      ${this.renderAthleteSearch()}

      <form class="br-form"
        data-records-form="athlete">

        ${field(
          '분석 선수',
          this.athleteSelect(
            'athleteId',this.selectedAthleteId
          )
        )}

        <button type="submit">선수 조회</button>
      </form>
    `;
  }


  /* =======================================================
     22. OVERVIEW DASHBOARD
  ======================================================= */

  renderOverview() {
    const races=[...this.database.races.values()];

    const athletes=this.database.getAthletes();

    const player=this.getPlayerProfile();

    const stats=this.statistics.getAthleteStatistics(
      player?.id || this.selectedAthleteId
    );

    const recent=races.slice(-8).reverse();

    const nations=this.medals.getTable();

    const seasons=this.database.getSeasons();

    return `
      <div class="br-grid">
        ${stat('보관 경기',countText(races.length),'개')}
        ${stat('기록 등록 선수',countText(athletes.length),'명')}
        ${stat('등록 국가',countText(
          new Set(
            athletes.map(row=>row.country).filter(Boolean)
          ).size
        ),'개국')}
        ${stat('보관 시즌',seasons.length,'개')}
        ${stat('코스 최고 기록',this.courses.getRecords().length,'개')}
      </div>

      ${panel('나의 보관 경기 통계',`
        <h3>${esc(player?.name || 'BWP PLAYER')}</h3>

        <div class="br-grid">
          ${stat('출전',stats.starts)}
          ${stat('우승',stats.wins)}
          ${stat('시상대',stats.podiums)}
          ${stat('승률',percent(stats.winRate))}
        </div>

        ${button('개인 기록 보기','page',{page:'athlete'})}
      `)}

      ${panel('국가별 시상대 횟수',
        this.chart.horizontalBars(
          nations.slice()
            .sort((a,b)=>b.podiums-a.podiums)
            .slice(0,10)
            .map(row=>({
              label:nation(row.country),
              value:row.podiums
            }))
        )
      )}

      ${panel('최근 경기',
        table(
          ['시즌','대회','우승자','경기 결과'],
          recent.map(record=>[
            esc(record.season || '—'),
            esc(record.eventName),
            esc(record.winners.map(
              row=>row.name
            ).join(', ') || '—'),
            button('보기','race-detail',{
              'race-id':record.id
            })
          ])
        )
      )}

      <p class="br-muted">
        기록실 통계는 현재 보관된 경기 데이터 기준입니다.
        미수집 기록이나 저장 한도로 정리된 과거 기록은
        포함되지 않을 수 있습니다.
      </p>
    `;
  }


  /* =======================================================
     23. GLOBAL RACE RECORDS
  ======================================================= */

  renderRaces() {
    const rows=this.database.search(this.filters)
      .slice().reverse();

    const data=this.paginate(rows);

    return panel('세계 경기 기록',`
      ${this.renderFilters()}

      ${table(
        ['시즌','대회','종목','경기장','우승자','기록','상세'],
        data.rows.map(record=>[
          esc(record.season || '—'),
          esc(record.eventName),
          esc(formatName(record.format)),
          esc(record.venueName || record.courseName || '—'),
          esc(record.winners.map(
            row=>row.name
          ).join(', ') || '—'),
          esc(formatRecordTime(record.winners[0]?.time)),
          button('상세','race-detail',{
            'race-id':record.id
          })
        ])
      )}

      ${this.pager(data)}

      <div class="br-actions">
        ${button('CSV 내보내기','export-csv',{type:'races'})}
        ${button('PDF 인쇄','print')}
      </div>
    `);
  }

  renderRaceDetail(id) {
    const record=this.database.get(id);

    if (!record || !this.body) return false;

    this.selectedRaceId=id;

    this.body.innerHTML=panel(record.eventName,`
      <div class="br-grid">
        ${stat('시즌',record.season || '—')}
        ${stat('종목',formatName(record.format))}
        ${stat('거리',record.distance==null
          ? '—':decimal(record.distance/1000,2),'km')}
        ${stat('참가 선수',record.rows.length,'명')}
      </div>

      <p class="br-muted">
        ${esc(record.venueName || record.courseName || '')}
        · ${record.simulated?'가상 시즌 시뮬레이션':'게임 경기 기록'}
      </p>

      ${table(
        ['순위','선수','국가','공식 기록','상태','구간 분석'],
        record.rows.map(row=>[
          esc(row.rank ?? '—'),
          esc(row.name),
          esc(nation(row.country)),
          esc(formatRecordTime(row.officialTime)),
          esc(row.status),
          button('분석','race-athlete-analysis',{
            'race-id':id,
            'athlete-id':row.id
          })
        ])
      )}

      <div class="br-actions">
        ${button('경기 CSV','export-race',{'race-id':id})}
        ${button('인쇄','print')}
        ${button('목록','page',{page:'races'})}
      </div>
    `);

    return true;
  }


  /* =======================================================
     24. ATHLETE CAREER RECORDS
  ======================================================= */

  renderAthlete() {
    const id=this.selectedAthleteId;

    const athlete=this.getAthleteProfile(id);

    const stats=this.statistics.getAthleteStatistics(
      id,this.filters
    );

    const seasons=this.statistics.getSeasonStatistics(id);

    const disciplines=
      this.statistics.getDisciplineStatistics(id,this.filters);

    const results=this.statistics
      .getAthleteResults(id,this.filters)
      .slice().reverse();

    const personalBests=
      this.courses.getAthleteCourseBests(id,this.filters);

    const data=this.paginate(results);

    return `
      ${panel('선수 조회',`
        ${this.renderAthleteSelector()}
        ${this.renderFilters()}
      `)}

      ${panel(athlete?.name || '선수 통산 기록',`
        <p>${esc(nation(athlete?.country))}</p>

        <div class="br-grid">
          ${stat('출전',stats.starts)}
          ${stat('완주',stats.finishes)}
          ${stat('우승',stats.wins)}
          ${stat('시상대',stats.podiums)}
          ${stat('TOP 10',stats.top10)}
          ${stat('승률',percent(stats.winRate))}
          ${stat('시상대 비율',percent(stats.podiumRate))}
          ${stat('완주율',percent(stats.completionRate))}
          ${stat('평균 순위',decimal(stats.averageRank,2))}
          ${stat('최고 순위',stats.bestRank ?? '—')}
          ${stat('DNF',stats.dnf)}
          ${stat('DSQ',stats.dsq)}
        </div>
      `,'현재 필터와 보관된 경기 기준')}

      ${panel('시즌별 경기력',
        this.chart.line(seasons,[
          {key:'wins',label:'우승'},
          {key:'podiums',label:'시상대'},
          {key:'starts',label:'출전'}
        ],{xKey:'season'})
      )}

      ${panel('종목별 통계',
        table(
          ['종목','출전','우승','시상대','승률'],
          disciplines.map(row=>[
            esc(formatName(row.format)),
            esc(row.starts),
            esc(row.wins),
            esc(row.podiums),
            esc(percent(row.winRate))
          ])
        )
      )}

      ${panel('개인 코스 최고 기록',
        table(
          ['경기장','종목','거리','기록'],
          personalBests.map(row=>[
            esc(row.venueName || row.courseName),
            esc(formatName(row.format)),
            esc(`${decimal(row.distance/1000,2)} km`),
            esc(formatRecordTime(row.time))
          ])
        )
      )}

      ${panel('경기 이력',`
        ${table(
          ['시즌','대회','순위','공식 기록','분석'],
          data.rows.map(row=>[
            esc(row.season),
            esc(row.eventName),
            esc(row.rank ?? '—'),
            esc(formatRecordTime(row.officialTime)),
            button('구간','race-athlete-analysis',{
              'race-id':row.raceId,
              'athlete-id':id
            })
          ])
        )}

        ${this.pager(data)}
      `)}

      <div class="br-actions">
        ${button('CSV','export-csv',{type:'athlete'})}
        ${button('PDF 인쇄','print')}
      </div>
    `;
  }


  /* =======================================================
     25. SEASON RANKINGS SCREEN
  ======================================================= */

  renderRankings() {
    const result=this.getSeasonRanking(this.filters);

    const data=this.paginate(result.rows);

    return panel('시즌 및 종목별 순위',`
      ${this.renderFilters()}

      <p class="br-muted">
        ${esc(result.label)}
      </p>

      ${table(
        ['순위','선수','국가','포인트','우승','시상대','출전'],
        data.rows.map(row=>[
          esc(row.rank),
          esc(row.name),
          esc(nation(row.country)),
          esc(countText(row.points)),
          esc(countText(row.wins)),
          esc(countText(row.podiums)),
          esc(countText(row.starts))
        ])
      )}

      ${this.pager(data)}

      <div class="br-actions">
        ${button('CSV','export-csv',{type:'rankings'})}
        ${button('PDF 인쇄','print')}
      </div>
    `);
  }


  /* =======================================================
     26. NATIONAL MEDAL SCREEN
  ======================================================= */

  renderNations() {
    const rows=this.medals.getTable(this.filters);

    return `
      ${panel('국가별 메달 및 시상대',`
        ${this.renderFilters()}

        ${table(
          ['순위','국가','금','은','동','메달 합계','우승','시상대'],
          rows.map(row=>[
            esc(row.rank),
            esc(nation(row.country)),
            `<strong class="br-gold">${row.gold}</strong>`,
            `<strong class="br-silver">${row.silver}</strong>`,
            `<strong class="br-bronze">${row.bronze}</strong>`,
            esc(row.medals),
            esc(row.wins),
            esc(row.podiums)
          ])
        )}

        <p class="br-muted">
          메달은 경기 결과에 명시된 수상 정보만 집계합니다.
          메달 정보가 없는 경기는 시상대 횟수로만 집계합니다.
          계주 메달은 팀 단위 1개로 계산합니다.
        </p>
      `)}

      ${panel('국가별 메달 합계',
        this.chart.horizontalBars(
          rows.map(row=>({
            label:nation(row.country),
            value:row.medals
          }))
        )
      )}

      <div class="br-actions">
        ${button('CSV','export-csv',{type:'nations'})}
        ${button('인쇄','print')}
      </div>
    `;
  }


  /* =======================================================
     27. COURSE RECORDS SCREEN
  ======================================================= */

  renderCourses() {
    const rows=this.courses.getRecords(this.filters);

    const data=this.paginate(rows);

    return panel('세계 경기장 최고 기록',`
      ${this.renderFilters()}

      ${table(
        ['경기장','코스','종목','거리','기록 보유자','기록','시즌','검증'],
        data.rows.map(row=>[
          esc(row.venueName || '—'),
          esc(row.courseName || row.courseId),
          esc(formatName(row.format)),
          esc(`${decimal(row.distance/1000,2)} km`),
          esc(row.athleteName),
          esc(formatRecordTime(row.time)),
          esc(row.season),
          row.provisional?'잠정':'동일 조건'
        ])
      )}

      ${this.pager(data)}

      <p class="br-muted">
        코스 ID, 거리, 종목, 성별, 연령 구분,
        코스 버전을 기준으로 비교합니다.
        조건 정보가 부족하면 잠정 기록으로 표시합니다.
        기록 시간이 없는 시뮬레이션 결과는 제외합니다.
      </p>

      <div class="br-actions">
        ${button('CSV','export-csv',{type:'courses'})}
        ${button('인쇄','print')}
      </div>
    `);
  }


  /* =======================================================
     28. HEAD-TO-HEAD SCREEN
  ======================================================= */

  renderComparison() {
    const result=this.comparison.compare(
      this.firstAthleteId,
      this.secondAthleteId,
      this.filters
    );

    const form=panel('상대 전적 선수 선택',`
      ${this.renderAthleteSearch()}

      <form class="br-form"
        data-records-form="comparison">

        ${field(
          '선수 A',
          this.athleteSelect('firstId',this.firstAthleteId)
        )}

        ${field(
          '선수 B',
          this.athleteSelect('secondId',this.secondAthleteId)
        )}

        <button type="submit">비교 분석</button>
      </form>

      ${this.renderFilters()}
    `);

    if (!result) {
      return form+empty('서로 다른 선수 두 명을 선택해주세요.');
    }

    const first=result.first?.name || '선수 A';
    const second=result.second?.name || '선수 B';

    return form+`
      <div class="br-grid two">
        ${panel(first,`
          <div class="br-grid">
            ${stat('OVR',result.first?.overall ?? '—')}
            ${stat('POT',result.first?.potential ?? '—')}
            ${stat('맞대결 승리',result.winsA)}
          </div>
        `)}

        ${panel(second,`
          <div class="br-grid">
            ${stat('OVR',result.second?.overall ?? '—')}
            ${stat('POT',result.second?.potential ?? '—')}
            ${stat('맞대결 승리',result.winsB)}
          </div>
        `)}
      </div>

      <div class="br-grid">
        ${stat('맞대결',result.meetings,'회')}
        ${stat('동순위',result.ties,'회')}
        ${stat('평균 시간차 A−B',
          signedTime(result.averageTimeDifference))}
        ${stat('시간 비교 가능',result.timedMeetings,'경기')}
      </div>

      ${panel('상대 전적 그래프',
        this.chart.donut([
          {label:first,value:result.winsA},
          {label:second,value:result.winsB},
          {label:'동순위',value:result.ties}
        ])
      )}

      ${panel('경기별 순위 및 시간차',
        table(
          ['대회','시즌',first,second,'시간차 A−B'],
          result.races.slice(-100).map(row=>[
            esc(row.eventName),
            esc(row.season),
            esc(row.firstRank),
            esc(row.secondRank),
            esc(signedTime(row.difference))
          ])
        )
      )}

      <p class="br-muted">
        동일 경기에서 두 선수 모두 정상 완주한 경우만
        맞대결로 계산합니다. 시간 정보가 없는 경기의
        평균 시간차는 산출하지 않습니다.
      </p>

      <div class="br-actions">
        ${button('CSV','export-csv',{type:'comparison'})}
        ${button('인쇄','print')}
      </div>
    `;
  }


  /* =======================================================
     29. SPLIT / LAP ANALYSIS SCREEN
  ======================================================= */

  renderSplits() {
    const records=[...this.database.races.values()]
      .slice(-200).reverse();

    const selected=this.database.get(this.selectedRaceId);

    const analysis=this.splits.getRaceAnalysis(
      this.selectedRaceId,
      this.selectedAthleteId,
      this.referenceAthleteId
    );

    const form=panel('구간 기록 분석 설정',`
      <form class="br-form"
        data-records-form="split-race">

        ${field('경기 선택',`
          <select name="raceId">
            <option value="">경기 선택</option>
            ${options(
              records.map(row=>({
                value:row.id,
                label:`${row.season} · ${row.eventName}`
              })),
              this.selectedRaceId
            )}
          </select>
        `)}

        <button type="submit">경기 선택</button>
      </form>

      ${selected?`
        <form class="br-form"
          data-records-form="splits">

          ${field('분석 선수',`
            <select name="athleteId">
              ${options(
                selected.rows.map(row=>({
                  value:row.id,
                  label:row.name
                })),
                this.selectedAthleteId
              )}
            </select>
          `)}

          ${field('비교 선수',`
            <select name="referenceId">
              ${options([
                {value:'',label:'경기 우승자'},
                ...selected.rows.map(row=>({
                  value:row.id,
                  label:row.name
                }))
              ],this.referenceAthleteId)}
            </select>
          `)}

          <button type="submit">분석</button>
        </form>
      `:''}
    `);

    if (!analysis) {
      return form+empty('분석할 경기와 선수를 선택해주세요.');
    }

    return form+`
      <div class="br-grid">
        ${stat('공식 기록',formatRecordTime(analysis.officialTime))}
        ${stat('평균 랩',formatRecordTime(analysis.averageLapTime))}
        ${stat('최고 랩',formatRecordTime(analysis.fastestLap))}
        ${stat('비교 가능 지점',analysis.matchedCheckpoints,'개')}
      </div>

      ${panel('체크포인트 기록 그래프',
        this.chart.line(analysis.checkpoints,[
          {key:'athleteTime',label:analysis.athlete.name},
          {key:'referenceTime',
            label:analysis.reference?.name || '비교 선수'}
        ],{xKey:'label',decimals:1})
      )}

      ${panel('구간별 시간차 그래프',
        this.chart.line(analysis.checkpoints,[
          {key:'difference',label:'기록 시간차 (초)'}
        ],{xKey:'label',decimals:2})
      )}

      ${panel('체크포인트 상세',
        table(
          ['지점','분석 선수','비교 선수','시간차'],
          analysis.checkpoints.map(row=>[
            esc(row.label),
            esc(formatRecordTime(row.athleteTime)),
            esc(formatRecordTime(row.referenceTime)),
            esc(signedTime(row.difference))
          ])
        )
      )}

      ${panel('랩별 기록 비교',
        this.chart.line(analysis.laps,[
          {key:'athleteTime',label:analysis.athlete.name},
          {key:'referenceTime',
            label:analysis.reference?.name || '비교 선수'}
        ],{xKey:'label',decimals:1})
      )}

      ${panel('랩별 상세 기록',
        table(
          ['랩','분석 선수','비교 선수','시간차'],
          analysis.laps.map(row=>[
            esc(row.label),
            esc(formatRecordTime(row.athleteTime)),
            esc(formatRecordTime(row.referenceTime)),
            esc(signedTime(row.difference))
          ])
        )
      )}

      <div class="br-actions">
        ${button('CSV','export-csv',{type:'splits'})}
        ${button('PDF 인쇄','print')}
      </div>
    `;
  }


  /* =======================================================
     30. OVR / POT GROWTH SCREEN
  ======================================================= */

  renderGrowth() {
    const id=this.selectedAthleteId;

    const athlete=this.getAthleteProfile(id);

    const rows=this.growth.getHistory(id);

    const first=rows[0];

    const last=rows.at(-1);

    return `
      ${panel('성장 기록 선수 선택',
        this.renderAthleteSelector()
      )}

      ${panel(athlete?.name || '선수 성장 기록',`
        <div class="br-grid">
          ${stat('현재 OVR',athlete?.overall ?? '—')}
          ${stat('현재 POT',athlete?.potential ?? '—')}
          ${stat('최초 기록 OVR',first?.overall ?? '—')}
          ${stat('누적 OVR 변화',
            first && last
              ? decimal(last.overall-first.overall,1)
              : '—')}
        </div>

        ${this.chart.line(rows,[
          {key:'overall',label:'OVR'},
          {key:'potential',label:'POT'}
        ],{xKey:'season',min:0,max:99})}
      `)}

      ${panel('시즌별 성장 데이터',
        table(
          ['시즌','게임 나이','OVR','POT','OVR 변화'],
          rows.map(row=>[
            esc(row.season),
            esc(row.age ?? '—'),
            esc(decimal(row.overall,1)),
            esc(decimal(row.potential,1)),
            esc(row.change==null
              ? '—'
              : `${row.change>0?'+':''}${decimal(row.change,1)}`)
          ])
        )
      )}

      <p class="br-muted">
        OVR과 POT는 실제 운동능력 측정값이 아닌
        게임 능력치입니다.
        기록되지 않은 과거 시즌은 임의로 생성하지 않습니다.
      </p>

      <div class="br-actions">
        ${button('현재 능력치 기록','capture-growth')}
        ${button('CSV','export-csv',{type:'growth'})}
        ${button('인쇄','print')}
      </div>
    `;
  }


  /* =======================================================
     31. ABSTRACT RHYTHM STATISTICS SCREEN
  ======================================================= */

  renderRhythm() {
    const result=this.rhythm.getStatistics(
      this.selectedAthleteId,
      this.filters
    );

    return `
      ${panel('가상 리듬게임 분석',`
        ${this.renderAthleteSelector()}
        ${this.renderFilters()}
      `)}

      <div class="br-grid">
        ${stat('챌린지',result.challenges)}
        ${stat('총 게임 입력',result.totalInputs)}
        ${stat('PERFECT',result.perfect)}
        ${stat('GOOD',result.good)}
        ${stat('MISS',result.miss)}
        ${stat('평균 게임 점수',decimal(result.averageScore,2))}
      </div>

      <div class="br-grid two">
        ${panel('입력 결과 분포',
          this.chart.donut([
            {label:'PERFECT',value:result.perfect},
            {label:'GOOD',value:result.good},
            {label:'MISS',value:result.miss}
          ])
        )}

        ${panel('게임 성공률',`
          <div class="br-grid">
            ${stat('PERFECT 비율',percent(result.perfectRate))}
            ${stat('성공 입력 비율',percent(result.successfulRate))}
            ${stat('평균 점수 비율',
              percent(result.averageScorePercentage))}
          </div>
        `)}
      </div>

      ${panel('가상 챌린지 기록',
        table(
          ['시즌','대회','PERFECT','GOOD','MISS','점수'],
          result.records.slice(-100).reverse()
            .map(row=>[
              esc(row.season),
              esc(row.eventName),
              esc(row.perfect),
              esc(row.good),
              esc(row.miss),
              esc(decimal(row.score,2))
            ])
        )
      )}

      <p class="br-muted">
        모든 수치는 추상적인 게임 버튼 입력과
        리듬 챌린지 결과만 나타냅니다.
      </p>

      <div class="br-actions">
        ${button('CSV','export-csv',{type:'rhythm'})}
        ${button('인쇄','print')}
      </div>
    `;
  }


  /* =======================================================
     32. HISTORICAL CHAMPIONS
  ======================================================= */

  renderChampions() {
    const rows=this.getHistoricalChampions(
      this.filters
    );

    const data=this.paginate(rows);

    return panel('역대 가상 경기 우승자',`
      ${this.renderFilters()}

      ${table(
        ['시즌','대회','종목','우승 선수','국가','기록'],
        data.rows.map(row=>[
          esc(row.season),
          esc(row.eventName),
          esc(formatName(row.format)),
          esc(row.athleteName),
          esc(nation(row.country)),
          esc(formatRecordTime(row.time))
        ])
      )}

      ${this.pager(data)}

      <div class="br-actions">
        ${button('CSV','export-csv',{type:'champions'})}
        ${button('인쇄','print')}
      </div>
    `);
  }


  /* =======================================================
     33. TROPHIES / CRYSTAL GLOBES
  ======================================================= */

  renderAwards() {
    const result=this.getAwardCollection();

    const awards=arr(result.awards);

    const data=this.paginate(awards);

    return `
      <div class="br-grid">
        ${stat('금메달',result.medals?.gold ?? '—')}
        ${stat('은메달',result.medals?.silver ?? '—')}
        ${stat('동메달',result.medals?.bronze ?? '—')}
        ${stat('트로피',result.trophies ?? '—')}
        ${stat('크리스털 글로브',result.globes ?? '—')}
      </div>

      ${panel('나의 수상 보관함',`
        ${table(
          ['시즌','수상 이름','종류','상세'],
          data.rows.map(row=>[
            esc(row.year || '—'),
            esc(row.name),
            esc(row.category || row.type || '—'),
            this.ceremony
              ? button('3D 시상식','award-ceremony',{
                  'award-id':row.id
                })
              : '—'
          ])
        )}

        ${this.pager(data)}

        <div class="br-actions">
          ${button('시상식 보관함','open-cabinet')}
          ${button('CSV','export-csv',{type:'awards'})}
          ${button('인쇄','print')}
        </div>
      `)}

      <p class="br-muted">
        수상 정보는 career.js, season.js,
        ceremony.js에서 조회합니다.
      </p>
    `;
  }


  /* =======================================================
     34. HALL OF FAME
  ======================================================= */

  renderHall() {
    const rows=this.getHallOfFame();

    return panel('세계 명예의 전당',`
      ${table(
        ['순위','선수','국가','최고 OVR','통산 우승','레거시 점수'],
        rows.map((row,index)=>[
          esc(row.hallOfFameRank ?? index+1),
          esc(row.name),
          esc(nation(row.country)),
          esc(row.peakOverall ?? '—'),
          esc(row.statistics?.wins ?? row.stats?.wins ?? '—'),
          esc(countText(row.legacyScore))
        ])
      )}

      <p class="br-muted">
        명예의 전당 순위는 기존 선수 데이터베이스의
        은퇴 및 레거시 기록을 사용합니다.
      </p>

      <div class="br-actions">
        ${button('CSV','export-csv',{type:'hall'})}
        ${button('PDF 인쇄','print')}
      </div>
    `);
  }


  /* =======================================================
     35. RECORD MANAGEMENT SCREEN
  ======================================================= */

  renderSettings() {
    const diagnostics=this.getDiagnostics();

    return `
      ${panel('기록 저장 상태',`
        <div class="br-grid">
          ${stat('보관 경기',diagnostics.races)}
          ${stat('선수 인덱스',diagnostics.athletes)}
          ${stat('성장 기록 선수',diagnostics.growthAthletes)}
          ${stat('저장 한도로 정리된 경기',
            diagnostics.evictedRaces)}
          ${stat('기록실 저장 용량',
            decimal(diagnostics.saveBytes/1024,1),'KB')}
        </div>

        <p class="br-muted">
          ${diagnostics.savePending
            ? '저장되지 않은 변경 사항이 있습니다.'
            : '기록실 변경 사항이 없습니다.'}
        </p>

        <div class="br-actions">
          ${button('기존 기록 불러오기','synchronize')}
          ${button('모든 현재 능력치 기록','capture-world-growth')}
          ${button('기록 저장','save')}
          ${button('JSON 전체 백업','export-json')}
          ${button('기록실 인쇄','print')}
        </div>
      `)}

      ${panel('연결 상태',
        table(
          ['모듈','상태'],
          Object.entries(diagnostics.integrations)
            .map(([name,connected])=>[
              esc(name),
              connected?'연결됨':'미연결'
            ])
        )
      )}

      ${panel('백업 파일 복원',`
        <form data-records-form="import">
          ${field('JSON 백업 파일',`
            <input type="file"
              name="backup"
              accept=".json,application/json"
              required/>
          `)}

          <button type="submit">
            현재 기록실 복원
          </button>
        </form>

        <p class="br-muted">
          동일한 가상 커리어 소유자의 백업만 복원합니다.
          기존 공식 커리어 데이터 자체는 변경하지 않습니다.
        </p>
      `)}
    `;
  }


  /* =======================================================
     36. FORM ROUTER
  ======================================================= */

  async handleForm(type,data={}) {
    if (
      !this.ensureOwner() ||
      this.isRaceActive()
    ) return false;

    this.currentPage=1;

    switch (type) {

      case 'filters':
        this.filters={
          query:txt(data.query,100),
          season:txt(data.season,4),
          format:txt(data.format,40),
          country:txt(data.country,3),
          gender:txt(data.gender,20),
          ageGroup:txt(data.ageGroup,20),
          playedOnly:data.playedOnly==='true'
        };
        break;

      case 'athlete-search':
        this.athleteQuery=txt(data.query,100);
        break;

      case 'athlete':
        if (!this.getAthleteProfile(data.athleteId)) {
          this.notify('선수를 선택해주세요.');
          return false;
        }

        this.selectedAthleteId=data.athleteId;
        break;

      case 'comparison':
        if (
          !data.firstId ||
          !data.secondId ||
          data.firstId===data.secondId
        ) {
          this.notify('서로 다른 선수 두 명을 선택해주세요.');
          return false;
        }

        this.firstAthleteId=data.firstId;
        this.secondAthleteId=data.secondId;
        break;

      case 'split-race': {
        const record=this.database.get(data.raceId);

        if (!record) return false;

        this.selectedRaceId=record.id;

        this.selectedAthleteId=
          record.rows.find(row=>row.player)?.id ||
          record.rows[0]?.id;

        this.referenceAthleteId='';
        break;
      }

      case 'splits':
        this.selectedAthleteId=data.athleteId;
        this.referenceAthleteId=data.referenceId;
        break;

      case 'import': {
        const file=data.backup;

        if (!file || typeof file.text!=='function') {
          return false;
        }

        if (file.size>10000000) {
          this.notify('백업 파일의 최대 크기는 10MB입니다.');
          return false;
        }

        if (
          typeof window!=='undefined' &&
          !window.confirm('현재 기록실을 백업 내용으로 교체할까요?')
        ) return false;

        const restored=this.importJSON(
          await file.text()
        );

        this.notify(
          restored?'기록실 복원 완료':'백업 복원 실패'
        );

        break;
      }

      default:
        return false;
    }

    this.render();

    return true;
  }


  /* =======================================================
     37. ACTION ROUTER
  ======================================================= */

  async handleAction(action,context={}) {
    const data=context.dataset ||
      context.data ||
      context;

    action=String(action).replace(/^records-/,'');

    switch (action) {

      case 'open':
        return this.open(data.page);

      case 'close':
        return this.close();

      case 'page':
        return this.open(data.page);

      case 'pagination':
        this.currentPage=Math.max(
          1,Math.round(num(data.page,1))
        );
        this.render();
        return true;

      case 'reset-filters':
        this.filters={
          query:'',
          season:'',
          format:'',
          country:'',
          gender:'',
          ageGroup:'',
          playedOnly:false
        };
        this.currentPage=1;
        this.render();
        return true;

      case 'race-detail':
        return this.renderRaceDetail(data.raceId);

      case 'race-athlete-analysis':
        this.selectedRaceId=data.raceId;
        this.selectedAthleteId=data.athleteId;
        this.referenceAthleteId='';
        return this.open('splits');

      case 'capture-growth': {
        const profile=this.getAthleteProfile(
          this.selectedAthleteId
        );

        if (!profile) return false;

        if (this.growth.record(profile,this.getYear())) {
          this.markDirty();
        }

        this.render();

        return true;
      }

      case 'capture-world-growth': {
        const count=this.captureGrowth(true);

        this.notify(`${count}개 선수 성장 기록을 갱신했습니다.`);

        this.render();

        return true;
      }

      case 'synchronize': {
        const result=this.synchronizeAll();

        if (!result) return false;

        this.notify(
          `새로운 경기 기록 ${result.total}개를 수집했습니다.`
        );

        this.render();

        return true;
      }

      case 'award-ceremony':
        if (
          typeof this.ceremony?.openAwardCeremony!=='function'
        ) return false;

        this.close();

        return this.ceremony.openAwardCeremony(
          data.awardId
        );

      case 'open-cabinet':
        if (
          typeof this.ceremony?.openCabinet!=='function'
        ) return false;

        this.close();

        return this.ceremony.openCabinet();

      case 'export-csv':
        return this.downloadCSV(data.type);

      case 'export-race':
        return this.exportRaceCSV(data.raceId);

      case 'export-json':
        return this.downloadBackup();

      case 'print':
        return this.printReport();

      case 'save': {
        const saved=await this.flushSave();

        this.notify(
          saved?'기록실 저장 완료':'저장 실패 또는 저장 슬롯 미연결'
        );

        this.render();

        return saved;
      }

      default:
        return false;
    }
  }


  /* =======================================================
     38. PUBLIC RECORDS API
  ======================================================= */

  getRaceHistory(filters={}) {
    return clone(this.database.search(filters));
  }

  getRaceRecord(id) {
    return clone(this.database.get(id));
  }

  getAthleteStatistics(id,filters={}) {
    return this.statistics.getAthleteStatistics(id,filters);
  }

  getAthleteResults(id,filters={}) {
    return this.statistics.getAthleteResults(id,filters);
  }

  getNationalMedalTable(filters={}) {
    return this.medals.getTable(filters);
  }

  getCourseRecords(filters={}) {
    return this.courses.getRecords(filters);
  }

  getPersonalRecords(id,filters={}) {
    return this.courses.getAthleteCourseBests(id,filters);
  }

  compareAthletes(firstId,secondId,filters={}) {
    return this.comparison.compare(
      firstId,secondId,filters
    );
  }

  getHeadToHead(firstId,secondId,filters={}) {
    return this.compareAthletes(
      firstId,secondId,filters
    );
  }

  getSplitAnalysis(raceId,athleteId,referenceId) {
    return this.splits.getRaceAnalysis(
      raceId,athleteId,referenceId
    );
  }

  getGrowthChart(id) {
    return this.growth.getHistory(id);
  }

  getRhythmStatistics(id,filters={}) {
    return this.rhythm.getStatistics(id,filters);
  }

  getWorldRanking(filters={}) {
    return this.getSeasonRanking(filters);
  }

  getDashboard() {
    return {
      totalRaces:this.database.races.size,
      totalAthletes:this.database.athleteIndex.size,
      seasons:this.database.getSeasons(),
      nationalMedals:this.getNationalMedalTable(),
      courseRecords:this.getCourseRecords(),
      playerStatistics:this.getAthleteStatistics(
        this.getPlayerProfile()?.id || this.ownerId
      ),
      scope:'archived-records',
      fictional:true
    };
  }

  getReport(filters={}) {
    return {
      format:'BWP_RECORDS_REPORT',
      version:1,
      createdAt:new Date().toISOString(),
      filters:clone(filters),
      dashboard:this.getDashboard(),
      races:this.getRaceHistory(filters),
      nationalMedals:this.getNationalMedalTable(filters),
      champions:this.getHistoricalChampions(filters),
      courseRecords:this.getCourseRecords(filters),
      awards:this.getAwardCollection(),
      hallOfFame:this.getHallOfFame(),
      fictional:true
    };
  }


  /* =======================================================
     39. CSV EXPORT ENGINE
========================================================= */

  csvCell(value) {
    let content=value==null?'':String(value);

    // Prevent spreadsheet formula injection from names
    // or imported text fields.
    if (
      typeof value==='string' &&
      /^[\s\uFEFF]*[=+\-@]/.test(content)
    ) {
      content=`'${content}`;
    }

    return `"${content.replace(/"/g,'""')}"`;
  }

  buildCSV(headers,rows) {
    return '\uFEFF'+[
      headers,...rows
    ].map(row=>
      row.map(value=>this.csvCell(value)).join(',')
    ).join('\r\n');
  }

  downloadFile(content,filename,type) {
    if (typeof document==='undefined') return false;

    const blob=new Blob(
      [content],{type}
    );

    const url=URL.createObjectURL(blob);

    const link=document.createElement('a');

    link.href=url;
    link.download=filename;

    document.body.append(link);

    link.click();
    link.remove();

    setTimeout(()=>{
      URL.revokeObjectURL(url);
    },1000);

    return true;
  }

  getCSVData(type) {
    const filters=this.filters;

    const id=this.selectedAthleteId;

    switch (type) {

      case 'races':
        return {
          headers:['시즌','대회','종목','경기장','우승자','기록(초)'],
          rows:this.database.search(filters).map(row=>[
            row.season,
            row.eventName,
            row.format,
            row.venueName,
            row.winners.map(item=>item.name).join(' / '),
            row.winners[0]?.time
          ])
        };

      case 'athlete':
        return {
          headers:['시즌','대회','순위','기록(초)','상태'],
          rows:this.getAthleteResults(id,filters).map(row=>[
            row.season,row.eventName,row.rank,
            row.officialTime,row.status
          ])
        };

      case 'rankings':
        return {
          headers:['순위','선수','국가','포인트','우승','시상대','순위 출처'],
          rows:this.getSeasonRanking(filters).rows.map(row=>[
            row.rank,row.name,row.country,row.points,
            row.wins,row.podiums,
            row.rankingType || 'season-engine'
          ])
        };

      case 'nations':
        return {
          headers:['국가','금','은','동','메달 합계','우승','시상대'],
          rows:this.getNationalMedalTable(filters).map(row=>[
            row.country,row.gold,row.silver,row.bronze,
            row.medals,row.wins,row.podiums
          ])
        };

      case 'courses':
        return {
          headers:['경기장','코스','종목','거리(m)','선수','기록(초)','시즌'],
          rows:this.getCourseRecords(filters).map(row=>[
            row.venueName,row.courseName,row.format,
            row.distance,row.athleteName,row.time,row.season
          ])
        };

      case 'comparison': {
        const result=this.compareAthletes(
          this.firstAthleteId,
          this.secondAthleteId,
          filters
        );

        return {
          headers:['시즌','대회','A 순위','B 순위','A 기록','B 기록','시간차 A-B'],
          rows:arr(result?.races).map(row=>[
            row.season,row.eventName,
            row.firstRank,row.secondRank,
            row.firstTime,row.secondTime,row.difference
          ])
        };
      }

      case 'splits': {
        const result=this.getSplitAnalysis(
          this.selectedRaceId,
          id,
          this.referenceAthleteId
        );

        return {
          headers:['종류','지점','분석 선수 기록','비교 선수 기록','시간차'],
          rows:[
            ...arr(result?.checkpoints).map(row=>[
              'checkpoint',row.label,row.athleteTime,
              row.referenceTime,row.difference
            ]),
            ...arr(result?.laps).map(row=>[
              'lap',row.label,row.athleteTime,
              row.referenceTime,row.difference
            ])
          ]
        };
      }

      case 'growth':
        return {
          headers:['시즌','나이','OVR','POT','변화'],
          rows:this.getGrowthChart(id).map(row=>[
            row.season,row.age,row.overall,
            row.potential,row.change
          ])
        };

      case 'rhythm':
        return {
          headers:['시즌','대회','PERFECT','GOOD','MISS','게임 점수'],
          rows:this.getRhythmStatistics(id,filters)
            .records.map(row=>[
              row.season,row.eventName,
              row.perfect,row.good,row.miss,row.score
            ])
        };

      case 'champions':
        return {
          headers:['시즌','대회','종목','우승자','국가','기록(초)'],
          rows:this.getHistoricalChampions(filters).map(row=>[
            row.season,row.eventName,row.format,
            row.athleteName,row.country,row.time
          ])
        };

      case 'awards':
        return {
          headers:['시즌','수상 이름','종류'],
          rows:arr(this.getAwardCollection().awards)
            .map(row=>[
              row.year,row.name,row.category || row.type
            ])
        };

      case 'hall':
        return {
          headers:['순위','선수','국가','최고 OVR','레거시 점수'],
          rows:this.getHallOfFame().map((row,index)=>[
            row.hallOfFameRank ?? index+1,
            row.name,row.country,
            row.peakOverall,row.legacyScore
          ])
        };

      default:
        return null;
    }
  }

  downloadCSV(type='races') {
    const data=this.getCSVData(type);

    if (!data) return false;

    return this.downloadFile(
      this.buildCSV(data.headers,data.rows),
      `BWP-RECORDS-${type.toUpperCase()}.csv`,
      'text/csv;charset=utf-8'
    );
  }

  exportRaceCSV(raceId) {
    const record=this.database.get(raceId);

    if (!record) return false;

    const headers=[
      '순위','선수','국가','공식 기록(초)','상태'
    ];

    const rows=record.rows.map(row=>[
      row.rank,row.name,row.country,
      row.officialTime,row.status
    ]);

    return this.downloadFile(
      this.buildCSV(headers,rows),
      'BWP-RACE-RESULT.csv',
      'text/csv;charset=utf-8'
    );
  }


  /* =======================================================
     40. PRINT / PDF OUTPUT
========================================================= */

  printReport() {
    if (
      typeof window==='undefined' ||
      !this.root?.open
    ) return false;

    document.body.classList.add(
      'bwp-records-print'
    );

    try {
      // Browser print dialog provides "Save as PDF".
      // No additional PDF library is required.
      window.print();

      return true;

    } finally {
      document.body.classList.remove(
        'bwp-records-print'
      );
    }
  }


  /* =======================================================
     41. STORAGE BUDGET MANAGEMENT
========================================================= */

  compactStorage() {
    let state=this.getState();

    let bytes=byteSize(state);

    if (bytes<=RECORDS_CONFIG.maximumSaveBytes) {
      return state;
    }

    // Preserve identity and final classifications first.
    // Remove older detailed telemetry before older results.

    const races=[...this.database.races.values()];

    const playerId=this.getPlayerProfile()?.id ||
      this.ownerId;

    for (const record of races) {
      if (bytes<=RECORDS_CONFIG.maximumSaveBytes) break;

      const before=byteSize(record);

      for (const row of record.rows) {
        if (row.player || row.id===playerId) continue;

        row.checkpoints=[];
        row.lapTimes=[];
      }

      bytes-=Math.max(
        0,before-byteSize(record)
      );
    }

    // If necessary, remove oldest complete archived races.
    // Official career and season records are not touched.

    while (
      bytes>RECORDS_CONFIG.maximumSaveBytes &&
      this.database.races.size>1
    ) {
      const first=this.database.races.keys().next().value;

      const record=this.database.races.get(first);

      bytes-=byteSize(record);

      this.database.races.delete(first);
      this.database.evictedRaces++;
    }

    this.database.rebuildIndexes();

    this.database.revision++;

    state=this.getState();

    // Limit long-term world growth samples if required.
    // Preserve current player history as a priority.

    if (byteSize(state)>RECORDS_CONFIG.maximumSaveBytes) {
      for (const [id,rows] of this.growth.history) {
        if (id===playerId) continue;

        if (rows.length>3) {
          this.growth.history.set(id,rows.slice(-3));
        }
      }

      state=this.getState();
    }

    if (byteSize(state)>RECORDS_CONFIG.maximumSaveBytes) {
      for (const id of [...this.growth.history.keys()]) {
        if (id===playerId) continue;

        this.growth.history.delete(id);

        if (this.growth.history.size<=500) break;
      }

      state=this.getState();
    }

    return state;
  }


  /* =======================================================
     42. STATE SERIALIZATION
  ======================================================= */

  getState() {
    return {
      format:'BWP_RECORDS',
      version:1,
      ownerId:this.ownerId,
      database:this.database.getState(),
      growth:this.growth.getState(),
      preferences:{
        page:this.page,
        filters:clone(this.filters),
        selectedAthleteId:this.selectedAthleteId,
        firstAthleteId:this.firstAthleteId,
        secondAthleteId:this.secondAthleteId
      }
    };
  }

  restoreState(state={}) {
    if (
      state.format!=='BWP_RECORDS' ||
      state.version!==1 ||
      this.savePromise ||
      this.isRaceActive()
    ) return false;

    const owner=this.getPlayerProfile()?.id;

    if (owner && owner!==state.ownerId) {
      this.lastError='커리어 소유자가 일치하지 않습니다.';
      return false;
    }

    this.close();

    clearTimeout(this.saveTimer);

    this.ownerId=state.ownerId || this.ownerId;

    this.database.restoreState(
      state.database || {}
    );

    this.growth.restoreState(state.growth);

    const preferences=state.preferences || {};

    if (
      RECORDS_PAGES.some(
        row=>row[0]===preferences.page
      )
    ) {
      this.page=preferences.page;
    }

    const filters=preferences.filters || {};

    this.filters={
      query:txt(filters.query,100),
      season:txt(filters.season,4),
      format:txt(filters.format,40),
      country:txt(filters.country,3),
      gender:txt(filters.gender,20),
      ageGroup:txt(filters.ageGroup,20),
      playedOnly:Boolean(filters.playedOnly)
    };

    this.selectedAthleteId=
      txt(preferences.selectedAthleteId,160) ||
      this.ownerId;

    this.firstAthleteId=
      txt(preferences.firstAthleteId,160);

    this.secondAthleteId=
      txt(preferences.secondAthleteId,160);

    this.currentPage=1;

    this.selectedRaceId=null;

    this.cache.clear();

    this.savedRevision=this.revision;

    this.lastError=null;

    return true;
  }


  /* =======================================================
     43. AUTOMATIC SAVE
========================================================= */

  setSaveSlot(slotId,manager=this.saveManager) {
    if (this.savePromise) return false;

    this.slotId=slotId;

    this.saveManager=manager;

    this.markDirty();

    return true;
  }

  markDirty() {
    this.revision++;

    this.cache.clear();

    if (
      this.disposed ||
      !this.autoSave ||
      (!this.saveAdapter && !this.slotId)
    ) return;

    clearTimeout(this.saveTimer);

    this.saveTimer=setTimeout(()=>{
      this.saveTimer=null;
      void this.flushSave();
    },RECORDS_CONFIG.autosaveDelay);
  }

  async flushSave() {
    clearTimeout(this.saveTimer);

    if (this.savePromise) {
      return this.savePromise;
    }

    if (this.revision===this.savedRevision) {
      return true;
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
    ) {
      this.lastError='저장 슬롯이 연결되지 않았습니다.';
      return false;
    }

    const task=Promise.resolve().then(async()=>{
      try {
        while (this.savedRevision!==this.revision) {
          const revision=this.revision;

          const state=this.compactStorage();

          if (
            byteSize(state)>
            RECORDS_CONFIG.maximumSaveBytes
          ) {
            throw new Error(
              '기록실 저장 용량을 초과했습니다. JSON 백업을 이용해주세요.'
            );
          }

          const result=typeof adapter==='function'
            ? await adapter(state)
            : await manager.updateSlot(
                slotId,
                data=>({
                  ...data,
                  extensions:{
                    ...(data.extensions || {}),
                    records:state
                  }
                })
              );

          if (result===false) return false;

          this.savedRevision=revision;
        }

        this.lastError=null;

        return true;

      } catch (error) {
        this.lastError=String(
          error.message || error
        );

        return false;
      }
    });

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
     44. JSON BACKUP / RESTORE
========================================================= */

  exportJSON() {
    return JSON.stringify(
      this.getState(),null,2
    );
  }

  importJSON(json) {
    try {
      if (
        typeof json!=='string' ||
        json.length>10000000
      ) return false;

      const state=JSON.parse(json);

      const restored=this.restoreState(state);

      if (restored) this.markDirty();

      return restored;

    } catch (error) {
      this.lastError=String(
        error.message || error
      );

      return false;
    }
  }

  downloadBackup() {
    return this.downloadFile(
      this.exportJSON(),
      'BWP-GLOBAL-RECORDS-BACKUP.json',
      'application/json;charset=utf-8'
    );
  }

  downloadReport(filters={}) {
    return this.downloadFile(
      JSON.stringify(this.getReport(filters),null,2),
      'BWP-STATISTICS-REPORT.json',
      'application/json;charset=utf-8'
    );
  }


  /* =======================================================
     45. SETTINGS / UPDATE LOOP
========================================================= */

  applySettings(settings={}) {
    if (settings.recordsAutoSave!=null) {
      this.autoSave=Boolean(
        settings.recordsAutoSave
      );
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
      console.info('[BWP RECORDS]',message);
    }
  }

  emit(type,detail={}) {
    if (typeof document==='undefined') return;

    document.dispatchEvent(
      new CustomEvent(
        `bwp:records:${type}`,
        {
          detail:{
            ownerId:this.ownerId,
            season:this.getYear(),
            ...detail
          }
        }
      )
    );
  }


  /* =======================================================
     46. DIAGNOSTICS
========================================================= */

  getDiagnostics() {
    return {
      version:RECORDS_CONFIG.version,

      initialized:this.initialized,
      disposed:this.disposed,

      ownerId:this.ownerId,

      open:this.isOpen,

      page:this.page,

      races:this.database.races.size,

      athletes:this.database.athleteIndex.size,

      seasons:this.database.getSeasons().length,

      indexedEvents:this.database.eventIndex.size,

      processedIds:this.database.processedIds.size,

      evictedRaces:this.database.evictedRaces,

      growthAthletes:this.growth.history.size,

      growthSamples:[
        ...this.growth.history.values()
      ].reduce((sum,rows)=>sum+rows.length,0),

      saveBytes:byteSize(this.getState()),

      savePending:
        this.revision!==this.savedRevision,

      storageBudget:
        RECORDS_CONFIG.maximumSaveBytes,

      lastError:this.lastError,

      integrations:{
        race:Boolean(this.getRace()),
        career:Boolean(this.career),
        season:Boolean(this.season),
        roster:Boolean(this.roster),
        raceAI:Boolean(this.raceAI),
        timing:Boolean(this.timing),
        skiing:Boolean(this.skiing),
        arcade:Boolean(this.arcade),
        rules:Boolean(this.rules),
        ui:Boolean(this.ui),
        broadcast:Boolean(this.broadcast),
        ceremony:Boolean(this.ceremony),
        venues:Boolean(this.venues),
        professions:Boolean(this.professions),

        save:Boolean(
          this.saveAdapter ||
          (this.saveManager && this.slotId)
        )
      },

      fictional:true
    };
  }


  /* =======================================================
     47. RESOURCE CLEANUP
========================================================= */

  dispose() {
    if (this.disposed) return;

    this.close();

    this.disposed=true;
    this.initialized=false;

    clearTimeout(this.saveTimer);
    clearTimeout(this.renderTimer);

    this.abortController.abort();

    this.root?.remove();
    this.style?.remove();

    this.hubEntry?.remove();
    this.resultsEntry?.remove();

    this.cache.clear();

    this.root=null;
    this.body=null;
    this.style=null;

    this.race=null;
    this.career=null;
    this.season=null;
    this.roster=null;
    this.raceAI=null;
    this.timing=null;
    this.arcade=null;
    this.ui=null;
    this.broadcast=null;
    this.ceremony=null;
    this.venues=null;
  }
}


/* =========================================================
   48. PUBLIC FACTORIES
========================================================= */

export function createRecords(options={}) {
  const manager=new BWPRecords(options);

  try {
    return manager.initialize();

  } catch (error) {
    manager.dispose();

    throw error;
  }
}

export function createRecordsManager(options={}) {
  return createRecords(options);
}

export function createRecordsEngine(options={}) {
  return createRecords(options);
}

export function createStatisticsEngine(options={}) {
  return createRecords(options);
}

export function createGlobalRecords(options={}) {
  return createRecords(options);
}

export function getRecordsConfig() {
  return clone(RECORDS_CONFIG);
}

export function getRecordsPages() {
  return clone(RECORDS_PAGES);
}

export default createRecords;


/* =========================================================
   BIATHLON WORLD PRO

   BWP GLOBAL RECORDS CENTER

   EVERY RACE.
   EVERY RECORD.
   EVERY SEASON.
   EVERY LEGACY.

   CREATE YOUR LEGACY.

   END OF FILE 31 / 37
========================================================= */
