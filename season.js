
/* =========================================================
   BIATHLON WORLD PRO
   FILE 22 / 37 - career/season.js

   GLOBAL SEASON SYSTEM PRO
   VERSION: 0.7.0

   24 NATIONAL DOMESTIC LEAGUES
   YOUTH / JUNIOR / SENIOR
   MEN / WOMEN
   INTERNATIONAL TOUR CALENDAR
   WORLD CUP STANDINGS
   DISCIPLINE STANDINGS
   NATION STANDINGS
   SEASON TROPHIES
   NATIONAL SELECTION WINDOW
   AI WORLD SIMULATION
   ROOKIE GENERATION
   ATHLETE RETIREMENT
   FICTIONAL BRAND TRANSFER MARKET
   MULTI-SEASON CAREER
   SAVE / RESTORE / AUTOSAVE

   All competition schedules, point systems and selection
   rules in this module are fictional game rules.
========================================================= */

import {
  CAREER_COUNTRIES,
  CAREER_AGE_GROUPS,
  createDomesticCompetitions,
  createInternationalCompetitions,
  getCareerAgeGroup
} from './career.js';


/* =========================================================
   01. MAIN CONFIGURATION
========================================================= */

export const SEASON_CONFIG = Object.freeze({
  version: '0.7.0',

  defaultYear: 2027,

  minimumYear: 1900,
  maximumYear: 2200,

  startMonth: 10,
  startDay: 1,

  maxArchivedSeasons: 60,
  maxEventResults: 2000,
  maxNews: 300,
  maxTransitions: 60,

  maxRosterSize: 48,

  nationScoringAthletes: 3,

  autosaveDelay: 1500,

  storageKey: 'bwp.season.v1'
});


export const SEASON_PHASES = Object.freeze({
  PRESEASON: 'preseason',
  COMPETITION: 'competition',
  SELECTION: 'selection',
  FINAL: 'final',
  TRANSFER: 'transfer',
  OFFSEASON: 'offseason'
});


export const SEASON_GENDERS = Object.freeze([
  'male',
  'female'
]);


export const SEASON_DISCIPLINES = Object.freeze({
  sprint: '스프린트',
  individual: '개인 경기',
  pursuit: '추적 경기',
  massStart: '동시 출발',
  relay: '계주',
  mixedRelay: '혼성 계주',
  singleMixedRelay: '싱글 혼성 계주'
});


export const SEASON_MONTHS = Object.freeze([
  { month: 10, name: '10월', phase: 'preseason' },
  { month: 11, name: '11월', phase: 'competition' },
  { month: 12, name: '12월', phase: 'competition' },
  { month: 1, name: '1월', phase: 'competition' },
  { month: 2, name: '2월', phase: 'selection' },
  { month: 3, name: '3월', phase: 'final' },
  { month: 4, name: '4월', phase: 'transfer' },
  { month: 5, name: '5월', phase: 'transfer' },
  { month: 6, name: '6월', phase: 'transfer' },
  { month: 7, name: '7월', phase: 'offseason' },
  { month: 8, name: '8월', phase: 'offseason' },
  { month: 9, name: '9월', phase: 'offseason' }
]);


/* =========================================================
   02. FICTIONAL POINTS SYSTEM
========================================================= */

export const SEASON_POINTS = Object.freeze([
  90, 75, 60, 50, 45,
  40, 36, 32, 29, 26,
  24, 22, 20, 18, 16,
  15, 14, 13, 12, 11,
  10, 9, 8, 7, 6,
  5, 4, 3, 2, 1
]);


export function getSeasonPoints(rank) {

  if (!Number.isInteger(rank) || rank < 1) {
    return 0;
  }

  return SEASON_POINTS[rank - 1] || 0;
}


/* =========================================================
   03. ORIGINAL BRAND DATABASE
========================================================= */

export const SEASON_BRANDS = Object.freeze([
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
   04. FICTIONAL VENUE CATALOG

   Each venue represents an original game facility.
   These are not verified real-world competition venues.
========================================================= */

const VENUE_NAMES = {

  KOR: [
    '한빛 설원 경기장',
    '백산 동계 스포츠센터',
    '푸른산 국제 설원 파크'
  ],

  NOR: [
    'Northern Fjord Arena',
    'Aurora Snow Park',
    'Nordvik Winter Stadium'
  ],

  FRA: [
    'Mont Blanc Horizon Arena',
    'Alpine Horizon Park',
    'Valmont Snow Stadium'
  ],

  SWE: [
    'Silver Forest Arena',
    'Northern Pine Park',
    'Frost Valley Stadium'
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

  FIN: [
    'Polar Lake Arena',
    'Arctic Forest Park',
    'Northlight Stadium'
  ],

  AUT: [
    'Alpenkrone Arena',
    'Glacier Valley Park',
    'Winterhöhe Stadium'
  ],

  SUI: [
    'Silver Alpine Arena',
    'Crystal Peak Park',
    'Snow Horizon Stadium'
  ],

  CZE: [
    'Bohemian Snow Arena',
    'Pine Valley Park',
    'Winter Crown Stadium'
  ],

  JPN: [
    'Hikari Snow Arena',
    'Yukimori Winter Park',
    'North Sakura Stadium'
  ],

  USA: [
    'Summit Ridge Arena',
    'Rocky Snow Park',
    'Liberty Winter Stadium'
  ],

  CAN: [
    'Maple Snow Arena',
    'Northern Rockies Park',
    'White Pine Stadium'
  ],

  POL: [
    'White Eagle Arena',
    'Winter Ridge Park',
    'Snow Crown Stadium'
  ],

  EST: [
    'Baltic Pine Arena',
    'Northern Lake Park',
    'Frostlight Stadium'
  ],

  LAT: [
    'Amber Snow Arena',
    'Baltic Forest Park',
    'White River Stadium'
  ],

  LTU: [
    'Amber Winter Arena',
    'Silver Lake Park',
    'Baltic Peak Stadium'
  ],

  UKR: [
    'Carpathian Horizon Arena',
    'Blue Forest Park',
    'Silver Mountain Stadium'
  ],

  SLO: [
    'Emerald Alpine Arena',
    'White Valley Park',
    'Crystal Forest Stadium'
  ],

  SVK: [
    'Tatra Horizon Arena',
    'Northern Ridge Park',
    'Snowline Stadium'
  ],

  BEL: [
    'Winter Arden Arena',
    'Silver Woodland Park',
    'Frost Crown Stadium'
  ],

  ROU: [
    'Carpathian Snow Arena',
    'Winter Castle Park',
    'Silver Ridge Stadium'
  ],

  KAZ: [
    'Steppe Horizon Arena',
    'Golden Mountain Park',
    'Northern Star Stadium'
  ],

  AUS: [
    'Southern Alpine Arena',
    'Snow Gum Park',
    'Southern Cross Stadium'
  ]
};


export const SEASON_VENUES = Object.freeze(

  Object.entries(VENUE_NAMES).flatMap(
    ([country, names]) =>

      names.map((name, index) =>

        Object.freeze({

          id: `bwp-venue-${country.toLowerCase()}-${index + 1}`,

          country,

          name,

          type:

            index === 0
              ? 'stadium'
              : index === 1
                ? 'forest'
                : 'mountain',

          internationalGrade: index === 0,

          fictional: true
        })
      )
  )
);


/* =========================================================
   05. TROPHY DATABASE
========================================================= */

export const SEASON_TROPHIES = Object.freeze({

  domestic: {
    name: 'NATIONAL CRYSTAL CUP',
    koreanName: '국내 리그 종합 우승컵',
    color: '#E4E9F2',
    type: 'crystal-cup'
  },

  juniorCup: {
    name: 'FUTURE STAR CRYSTAL',
    koreanName: '주니어컵 종합 우승 트로피',
    color: '#75C5FF',
    type: 'crystal-star'
  },

  internationalCup: {
    name: 'INTERNATIONAL CRYSTAL CUP',
    koreanName: '국제컵 종합 우승 트로피',
    color: '#A7DCCF',
    type: 'crystal-cup'
  },

  worldCup: {
    name: 'BWP WORLD CRYSTAL',
    koreanName: '월드컵 종합 우승 트로피',
    color: '#D6EDFF',
    type: 'crystal-sphere'
  },

  discipline: {
    name: 'DISCIPLINE CRYSTAL',
    koreanName: '종목별 종합 우승 트로피',
    color: '#B8C7DC',
    type: 'crystal-pillar'
  },

  nations: {
    name: 'NATIONS CHAMPIONS CUP',
    koreanName: '국가별 종합 우승컵',
    color: '#E5BF68',
    type: 'golden-cup'
  }

});


/* =========================================================
   06. UTILITIES
========================================================= */

const copy = value => JSON.parse(JSON.stringify(value));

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

const own = (object, key) => Object.hasOwn(object, key);

const text = (value, max = 120) =>
  String(value ?? '').trim().slice(0, max);

function pushLimited(array, item, maximum) {

  array.push(item);

  if (array.length > maximum) {
    array.splice(0, array.length - maximum);
  }
}

function safeCall(callback, ...args) {

  if (typeof callback !== 'function') {
    return undefined;
  }

  try {
    return callback(...args);
  } catch (error) {

    console.warn('[BWP SEASON]', error);

    return undefined;
  }
}

function hashString(value) {

  let hash = 2166136261;

  for (const char of String(value)) {

    hash ^= char.charCodeAt(0);

    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function createRandom(seed) {

  let state = hashString(seed) || 1;

  return () => {

    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;

    return (state >>> 0) / 4294967296;
  };
}

function normalizeYear(value) {

  const match = String(value ?? '').match(/^\d{4}/);

  return Math.round(

    clamp(

      match
        ? Number(match[0])
        : SEASON_CONFIG.defaultYear,

      SEASON_CONFIG.minimumYear,

      SEASON_CONFIG.maximumYear
    )
  );
}

function normalizeGender(value) {

  return ['female', 'women', 'f'].includes(

    String(value || '').toLowerCase()

  ) ? 'female' : 'male';
}

function normalizeFormat(value) {

  const aliases = {

    'mass-start': 'massStart',

    'mixed-relay': 'mixedRelay',

    'single-mixed-relay': 'singleMixedRelay'
  };

  return aliases[value] || value || 'sprint';
}

function dateISO(year, month, day) {

  return new Date(

    Date.UTC(year, month - 1, day)

  ).toISOString().slice(0, 10);
}

function addDays(date, days) {

  const parsed = new Date(`${date}T00:00:00Z`);

  parsed.setUTCDate(parsed.getUTCDate() + days);

  return parsed.toISOString().slice(0, 10);
}

function validDate(value) {

  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {

    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return Number.isFinite(date.getTime()) &&

    date.toISOString().slice(0, 10) === value;
}

function monthOf(date) {

  return Number(String(date).slice(5, 7));
}

function seasonStart(year) {

  return dateISO(year, 10, 1);
}

function seasonEnd(year) {

  return dateISO(year + 1, 9, 30);
}

function eventKey(id, gender) {

  return `${id}::${gender}`;
}

function isInternational(event) {

  return event.domestic === false;
}


/* =========================================================
   07. SEASON DATE ENGINE
========================================================= */

export class SeasonDateEngine {

  constructor(year = SEASON_CONFIG.defaultYear) {

    this.year = normalizeYear(year);

    this.date = seasonStart(this.year);
  }

  getStartDate() {

    return seasonStart(this.year);
  }

  getEndDate() {

    return seasonEnd(this.year);
  }

  getPhase() {

    const month = monthOf(this.date);

    return SEASON_MONTHS.find(

      row => row.month === month

    )?.phase || 'offseason';
  }

  getProgress() {

    const start = Date.parse(this.getStartDate());

    const end = Date.parse(this.getEndDate());

    const current = Date.parse(this.date);

    return clamp(

      (current - start) / (end - start),

      0,

      1
    );
  }

  setDate(date) {

    if (!validDate(date)) return false;

    if (

      date < this.date ||

      date < this.getStartDate() ||

      date > this.getEndDate()

    ) return false;

    this.date = date;

    return true;
  }

  getState() {

    return {

      year: this.year,

      date: this.date,

      label: `${this.year}-${this.year + 1}`,

      startDate: this.getStartDate(),

      endDate: this.getEndDate(),

      phase: this.getPhase(),

      progress: this.getProgress()
    };
  }
}


/* =========================================================
   08. VENUE ROTATION ENGINE
========================================================= */

export class SeasonVenueEngine {

  constructor(options = {}) {

    this.venueManager = options.venueManager || null;
  }

  getVenues(country = null) {

    return SEASON_VENUES.filter(

      row => !country || row.country === country

    ).map(copy);
  }

  getVenue(id) {

    const custom = safeCall(

      this.venueManager?.getVenue?.bind(
        this.venueManager
      ),

      id
    );

    if (custom) return copy(custom);

    const venue = SEASON_VENUES.find(

      row => row.id === id
    );

    return venue ? copy(venue) : null;
  }

  selectVenue(event, year) {

    let candidates = SEASON_VENUES;

    if (event.domestic) {

      candidates = candidates.filter(

        row => row.country === event.country
      );

    } else if (event.continent) {

      candidates = candidates.filter(row =>

        CAREER_COUNTRIES[row.country]?.continent ===
        event.continent &&

        row.internationalGrade
      );

    } else {

      candidates = candidates.filter(

        row => row.internationalGrade
      );
    }

    if (!candidates.length) {

      candidates = SEASON_VENUES;
    }

    const index = (

      hashString(event.seriesId || event.id) +

      year

    ) % candidates.length;

    return copy(candidates[index]);
  }
}


/* =========================================================
   09. GLOBAL CALENDAR GENERATOR
========================================================= */

export class GlobalCalendarEngine {

  constructor(options = {}) {

    this.venueEngine =

      options.venueEngine ||

      new SeasonVenueEngine(options);

    this.events = new Map();
  }

  getEventDay(event) {

    const domesticDays = {

      'regional-opening': 7,

      'national-cup-1': 5,

      'national-cup-2': 6,

      'national-championship': 14,

      'national-selection': 7,

      'national-cup-final': 8,

      'korea-winter-festival': 14,

      'korea-federation-cup': 10
    };

    const suffix = Object.keys(domesticDays).find(

      key => event.id.endsWith(`-${key}`)
    );

    if (event.domestic) {

      return domesticDays[suffix] || 12;
    }

    const internationalDays = {

      'junior-cup-1': 17,

      'junior-cup-2': 18,

      'junior-world-championship': 21,

      'international-cup-1': 18,

      'international-cup-2': 18,

      'world-cup-1': 22,

      'world-cup-2': 22,

      'world-cup-3': 18,

      'world-cup-final': 24,

      'world-championship': 23,

      'winter-games': 27
    };

    return internationalDays[event.seriesId] || 15;
  }

  enrichEvent(event, gender, year) {

    const month = Math.round(

      clamp(event.month, 1, 12)
    );

    const calendarYear = month >= 10

      ? year

      : year + 1;

    const date = dateISO(

      calendarYear,

      month,

      this.getEventDay(event)
    );

    const venue = this.venueEngine.selectVenue(

      event,

      year
    );

    return {

      ...copy(event),

      key: eventKey(event.id, gender),

      gender,

      season: year,

      date,

      format: normalizeFormat(event.format),

      venueId: venue.id,

      venueName: venue.name,

      hostCountry: venue.country,

      completed: false,

      gameRules: true
    };
  }

  generate(year) {

    year = normalizeYear(year);

    this.events.clear();

    for (const country of Object.keys(CAREER_COUNTRIES)) {

      for (const group of Object.keys(CAREER_AGE_GROUPS)) {

        const domestic = createDomesticCompetitions(

          country,

          year,

          group
        );

        for (const event of domestic) {

          for (const gender of SEASON_GENDERS) {

            const enriched = this.enrichEvent(

              event,

              gender,

              year
            );

            this.events.set(enriched.key, enriched);
          }
        }
      }

      /*
         International events are generated for every
         country, then deduplicated by their original IDs.
         Continental championships retain separate IDs.
      */

      for (const event of createInternationalCompetitions(

        country,

        year

      )) {

        for (const gender of SEASON_GENDERS) {

          const key = eventKey(event.id, gender);

          if (this.events.has(key)) continue;

          const enriched = this.enrichEvent(

            event,

            gender,

            year
          );

          this.events.set(key, enriched);
        }
      }
    }

    return this.getEvents();
  }

  getEvent(key) {

    const event = this.events.get(String(key));

    return event ? copy(event) : null;
  }

  getEvents(filters = {}) {

    return [...this.events.values()]

      .filter(event => {

        if (

          filters.country &&

          event.country !== filters.country

        ) return false;

        if (

          filters.hostCountry &&

          event.hostCountry !== filters.hostCountry

        ) return false;

        if (

          filters.gender &&

          event.gender !== filters.gender

        ) return false;

        if (

          filters.ageGroup &&

          event.ageGroup !== filters.ageGroup

        ) return false;

        if (

          filters.level &&

          event.level !== filters.level

        ) return false;

        if (

          filters.month &&

          event.month !== Number(filters.month)

        ) return false;

        if (

          filters.domestic !== undefined &&

          event.domestic !== filters.domestic

        ) return false;

        if (

          filters.from &&

          event.date < filters.from

        ) return false;

        if (

          filters.to &&

          event.date > filters.to

        ) return false;

        return true;
      })

      .sort((a, b) =>

        a.date.localeCompare(b.date) ||

        a.key.localeCompare(b.key)
      )

      .map(copy);
  }

  getMonthlyCalendar(month) {

    return this.getEvents({

      month: Number(month)
    });
  }
}


/* =========================================================
   10. FICTIONAL DEVELOPMENT ATHLETE POOL

   Stable virtual identities based on birth cohorts.
   Younger athletes are not copied from real people.
========================================================= */

const FIRST_NAMES = {

  male: [
    'Aren', 'Lian', 'Milo', 'Noel',
    'Darin', 'Soren', 'Evan', 'Leon',
    'Theo', 'Niko', 'Luca', 'Elian'
  ],

  female: [
    'Lina', 'Mira', 'Nora', 'Elina',
    'Sofia', 'Aria', 'Lena', 'Freya',
    'Lumi', 'Clara', 'Nina', 'Ayla'
  ]
};

const LAST_NAMES = [
  'Vinter', 'Silver', 'Nordell', 'Falken',
  'Valen', 'Montier', 'Solberg', 'Frost',
  'Everin', 'Lindell', 'Aster', 'Rivell'
];

export class SeasonAthletePool {

  constructor(manager) {

    this.manager = manager;
  }

  createVirtualAthletes(country, gender, group, year) {

    const ageRange =

      group === 'youth'

        ? [13, 15]

        : group === 'junior'

          ? [16, 20]

          : [21, 38];

    const athletes = [];

    for (

      let age = ageRange[0];

      age <= ageRange[1];

      age++

    ) {

      const birthYear = year - age;

      const cohortSize = group === 'senior' ? 2 : 6;

      for (let index = 0; index < cohortSize; index++) {

        const id =

          `bwp-cohort-${country}-${gender}-${birthYear}-${index}`;

        const random = createRandom(id);

        const first = FIRST_NAMES[gender][

          Math.floor(random() * FIRST_NAMES[gender].length)
        ];

        const last = LAST_NAMES[

          Math.floor(random() * LAST_NAMES.length)
        ];

        const potential = 65 + random() * 25;

        const development =

          clamp((age - 13) * 2.2, 0, 27);

        const veteranDecline =

          Math.max(0, age - 32) * 1.2;

        const rating = Math.round(

          clamp(

            potential * 0.70 +

            development -

            veteranDecline +

            random() * 9,

            35,

            96
          )
        );

        athletes.push({

          id,

          name: `${first} ${last}`,

          country,

          gender,

          age,

          birthYear,

          rating,

          overall: rating,

          potential: Math.round(potential),

          generated: true,

          fictional: true
        });
      }
    }

    return athletes;
  }

  getWorldAthletes(country, gender, group) {

    const ai = this.manager.getRaceAI();

    if (group !== 'senior') return [];

    const athletes = safeCall(

      ai?.getAthletes?.bind(ai),

      {
        country,
        gender,
        retired: false
      }
    ) || [];

    if (!Array.isArray(athletes)) return [];

    return athletes.filter(row =>

      row.id &&

      row.country === country &&

      normalizeGender(row.gender) === gender &&

      !row.retired &&

      finite(row.age, 21) >= 21

    ).map(row => ({

      id: String(row.id),

      name: text(row.name || row.id),

      country,

      gender,

      age: finite(row.age, 21),

      rating: clamp(

        finite(

          row.attributes?.overall ??

          row.overall ??

          row.rating,

          75
        ),

        35,

        99
      ),

      fictional: true,

      generated: false
    }));
  }

  getCountryPool(country, gender, group, year) {

    const realGameDatabase = this.getWorldAthletes(

      country,

      gender,

      group
    );

    const generated = this.createVirtualAthletes(

      country,

      gender,

      group,

      year
    );

    const unique = new Map();

    for (const athlete of [

      ...realGameDatabase,

      ...generated

    ]) {

      if (!unique.has(athlete.id)) {

        unique.set(athlete.id, athlete);
      }
    }

    return [...unique.values()];
  }

  getEventPool(event) {

    let countries = Object.keys(CAREER_COUNTRIES);

    if (event.domestic) {

      countries = [event.country];

    } else if (event.continent) {

      countries = countries.filter(country =>

        CAREER_COUNTRIES[country].continent ===
          event.continent
      );
    }

    const athletes = [];

    for (const country of countries) {

      const candidates = this.getCountryPool(

        country,

        event.gender,

        event.ageGroup,

        event.season
      );

      if (event.domestic) {

        athletes.push(...candidates);

      } else {

        candidates.sort(

          (a, b) => b.rating - a.rating
        );

        athletes.push(...candidates.slice(0, 4));
      }
    }

    const player = this.manager.career?.profile;

    return athletes.filter(

      row => row.id !== player?.id
    );
  }

  createRoster(event, maximum = null) {

    const random = createRandom(

      `${event.key}-roster`
    );

    const count = Math.floor(

      clamp(

        maximum ?? event.competitorCount ?? 24,

        1,

        SEASON_CONFIG.maxRosterSize
      )
    );

    const pool = this.getEventPool(event)

      .map(row => ({

        ...row,

        selectionScore:

          row.rating + random() * 18
      }));

    pool.sort(

      (a, b) => b.selectionScore - a.selectionScore
    );

    return pool.slice(0, count).map(row => ({

      id: row.id,

      name: row.name,

      country: row.country,

      gender: row.gender,

      age: row.age,

      rating: row.rating,

      profile: {

        id: row.id,

        name: row.name,

        country: row.country,

        gender: row.gender
      },

      player: false,

      fictional: true
    }));
  }

  getNewYouthAthletes(year) {

    const recruits = [];

    for (const country of Object.keys(CAREER_COUNTRIES)) {

      for (const gender of SEASON_GENDERS) {

        const pool = this.createVirtualAthletes(

          country,

          gender,

          'youth',

          year
        );

        recruits.push(

          ...pool.filter(row => row.age === 13)
        );
      }
    }

    return recruits;
  }
}


/* =========================================================
   11. SIMULATED BACKGROUND COMPETITIONS

   Generates fictional rankings for unattended events.
   Does not fabricate measured electronic race times.
========================================================= */

export class SeasonSimulationEngine {

  constructor(manager) {

    this.manager = manager;
  }

  simulate(event) {

    const random = createRandom(

      `${event.key}-results`
    );

    const roster =

      this.manager.athletePool.createRoster(event);

    if (!roster.length) return null;

    const rows = roster.map(athlete => ({

      id: athlete.id,

      name: athlete.name,

      country: athlete.country,

      gender: event.gender,

      player: false,

      status: 'finished',

      score:

        athlete.rating * 0.80 +

        random() * 24,

      officialTime: null,

      simulated: true
    }));

    rows.sort((a, b) =>

      b.score - a.score ||

      a.id.localeCompare(b.id)
    );

    return {

      eventKey: event.key,

      eventId: event.id,

      raceId: `sim-${event.key}`,

      date: event.date,

      simulated: true,

      rows: rows.map((row, index) => ({

        id: row.id,

        name: row.name,

        country: row.country,

        player: false,

        rank: index + 1,

        status: row.status,

        officialTime: null
      }))
    };
  }
}


/* =========================================================
   12. RANKING TABLES
========================================================= */

function getLeagueId(event) {

  if (event.domestic) {

    return `domestic:${event.country}`;
  }

  if (event.level === 'continental') {

    return `continental:${event.continent || 'open'}`;
  }

  return event.level;
}

function getRankingKey(
  league,
  ageGroup,
  gender,
  discipline = 'overall',
  type = 'athlete'
) {

  return JSON.stringify([

    league,

    ageGroup,

    gender,

    discipline,

    type
  ]);
}

export class SeasonRankingEngine {

  constructor() {

    this.tables = new Map();
  }

  getTable(metadata) {

    const key = getRankingKey(

      metadata.league,

      metadata.ageGroup,

      metadata.gender,

      metadata.discipline,

      metadata.type
    );

    if (!this.tables.has(key)) {

      this.tables.set(key, {

        key,

        ...metadata,

        eventCount: 0,

        entries: new Map()
      });
    }

    return this.tables.get(key);
  }

  scoreAthlete(table, row, points) {

    if (!table.entries.has(row.id)) {

      table.entries.set(row.id, {

        id: row.id,

        name: row.name,

        country: row.country,

        player: Boolean(row.player),

        points: 0,

        starts: 0,

        finishes: 0,

        wins: 0,

        secondPlaces: 0,

        thirdPlaces: 0,

        podiums: 0,

        top10: 0,

        bestRank: null
      });
    }

    const entry = table.entries.get(row.id);

    entry.name = row.name;

    entry.starts++;

    entry.player ||= Boolean(row.player);

    if (

      row.status !== 'finished' ||

      !Number.isInteger(row.rank)

    ) return;

    entry.finishes++;

    entry.points += points;

    entry.bestRank = entry.bestRank === null

      ? row.rank

      : Math.min(entry.bestRank, row.rank);

    if (row.rank === 1) entry.wins++;

    if (row.rank === 2) entry.secondPlaces++;

    if (row.rank === 3) entry.thirdPlaces++;

    if (row.rank <= 3) entry.podiums++;

    if (row.rank <= 10) entry.top10++;
  }

  scoreNations(table, rows) {

    const countries = new Map();

    for (const row of rows) {

      if (

        row.status !== 'finished' ||

        !Number.isInteger(row.rank)

      ) continue;

      if (!countries.has(row.country)) {

        countries.set(row.country, []);
      }

      countries.get(row.country).push(row);
    }

    for (const [country, athletes] of countries) {

      const best = athletes

        .sort((a, b) => a.rank - b.rank)

        .slice(0, SEASON_CONFIG.nationScoringAthletes);

      if (!table.entries.has(country)) {

        table.entries.set(country, {

          id: country,

          name: CAREER_COUNTRIES[country]?.name || country,

          country,

          points: 0,

          starts: 0,

          wins: 0,

          secondPlaces: 0,

          thirdPlaces: 0,

          podiums: 0,

          bestRank: null
        });
      }

      const entry = table.entries.get(country);

      entry.starts++;

      for (const row of best) {

        entry.points += getSeasonPoints(row.rank);

        if (row.rank === 1) entry.wins++;

        if (row.rank === 2) entry.secondPlaces++;

        if (row.rank === 3) entry.thirdPlaces++;

        if (row.rank <= 3) entry.podiums++;

        entry.bestRank = entry.bestRank === null

          ? row.rank

          : Math.min(entry.bestRank, row.rank);
      }
    }
  }

  recordEvent(event, result) {

    const league = getLeagueId(event);

    for (const discipline of [

      'overall',

      event.format

    ]) {

      const table = this.getTable({

        league,

        ageGroup: event.ageGroup,

        gender: event.gender,

        discipline,

        type: 'athlete'
      });

      table.eventCount++;

      for (const row of result.rows) {

        const points =

          row.status === 'finished'

            ? getSeasonPoints(row.rank)

            : 0;

        this.scoreAthlete(table, row, points);
      }
    }

    if (isInternational(event)) {

      const nationTable = this.getTable({

        league,

        ageGroup: event.ageGroup,

        gender: event.gender,

        discipline: 'overall',

        type: 'nation'
      });

      nationTable.eventCount++;

      this.scoreNations(

        nationTable,

        result.rows
      );
    }
  }

  compareRows(a, b) {

    return (

      b.points - a.points ||

      b.wins - a.wins ||

      b.secondPlaces - a.secondPlaces ||

      b.thirdPlaces - a.thirdPlaces ||

      (a.bestRank ?? Infinity) -
        (b.bestRank ?? Infinity) ||

      0
    );
  }

  rankTable(table) {

    if (!table) return [];

    const rows = [...table.entries.values()]

      .filter(row => row.points > 0)

      .sort((a, b) =>

        this.compareRows(a, b) ||

        a.id.localeCompare(b.id)
      );

    let previous = null;

    let previousRank = 0;

    const leaderPoints = rows[0]?.points || 0;

    return rows.map((row, index) => {

      const tied = previous !== null &&

        this.compareRows(previous, row) === 0;

      const rank = tied ? previousRank : index + 1;

      previous = row;

      previousRank = rank;

      return {

        ...copy(row),

        rank,

        pointsGap: leaderPoints - row.points
      };
    });
  }

  getRanking(filters = {}) {

    const key = getRankingKey(

      filters.league || 'worldCup',

      filters.ageGroup || 'senior',

      filters.gender || 'male',

      filters.discipline || 'overall',

      filters.type || 'athlete'
    );

    return this.rankTable(this.tables.get(key));
  }

  getAllTables() {

    return [...this.tables.values()].map(table => ({

      key: table.key,

      league: table.league,

      ageGroup: table.ageGroup,

      gender: table.gender,

      discipline: table.discipline,

      type: table.type,

      eventCount: table.eventCount,

      rows: this.rankTable(table)
    }));
  }

  clear() {

    this.tables.clear();
  }
}


/* =========================================================
   13. TROPHY & SEASON CHAMPIONSHIP ENGINE
========================================================= */

export class SeasonTrophyEngine {

  constructor(manager) {

    this.manager = manager;
  }

  getTrophyDefinition(table) {

    if (table.type === 'nation') {

      return SEASON_TROPHIES.nations;
    }

    if (table.discipline !== 'overall') {

      return SEASON_TROPHIES.discipline;
    }

    if (table.league.startsWith('domestic:')) {

      return SEASON_TROPHIES.domestic;
    }

    return SEASON_TROPHIES[table.league] || null;
  }

  calculateChampions() {

    const season = this.manager.dateEngine.year;

    const trophies = [];

    const tables = this.manager.rankings.getAllTables();

    for (const table of tables) {

      /*
         A season aggregate award requires at least
         two completed events in its category.
      */

      if (table.eventCount < 2) continue;

      const definition = this.getTrophyDefinition(table);

      if (!definition) continue;

      const winners = table.rows.filter(

        row => row.rank === 1
      );

      for (const winner of winners) {

        trophies.push({

          id:

            `${season}-${hashString(table.key)}-${winner.id}`,

          ...definition,

          season,

          league: table.league,

          discipline: table.discipline,

          ageGroup: table.ageGroup,

          gender: table.gender,

          winnerId: winner.id,

          winnerName: winner.name,

          country: winner.country,

          points: winner.points,

          wins: winner.wins,

          player: Boolean(winner.player),

          sharedTitle: winners.length > 1,

          typeOfRanking: table.type,

          awardedAt: this.manager.dateEngine.date
        });
      }
    }

    return trophies;
  }
}


/* =========================================================
   14. NATIONAL TEAM SELECTION WINDOW
========================================================= */

export class SeasonSelectionEngine {

  constructor(manager) {

    this.manager = manager;
  }

  getWindow(country = null) {

    const year = this.manager.dateEngine.year;

    const nation = country ||

      this.manager.career?.profile?.country ||

      'KOR';

    const start = dateISO(year + 1, 2, 1);

    const end = dateISO(year + 1, 2, 28);

    const date = this.manager.dateEngine.date;

    return {

      country: nation,

      startDate: start,

      endDate: end,

      open: date >= start && date <= end,

      events:

        this.manager.getCalendar({

          country: nation,

          level: 'selection'
        }),

      gameRules: true
    };
  }

  getPlayerEvaluation() {

    return {

      window: this.getWindow(),

      evaluation:

        this.manager.career?.evaluateSelection?.(false) ||

        null
    };
  }

  confirmSelection() {

    const window = this.getWindow();

    if (!window.open) return false;

    return this.manager.career?.evaluateSelection?.(

      true

    ) || false;
  }
}


/* =========================================================
   15. FICTIONAL BRAND TRANSFER MARKET
========================================================= */

export class SeasonTransferEngine {

  constructor(manager) {

    this.manager = manager;
  }

  getWindow() {

    const year = this.manager.dateEngine.year + 1;

    const start = dateISO(year, 4, 1);

    const end = dateISO(year, 6, 30);

    const date = this.manager.dateEngine.date;

    return {

      startDate: start,

      endDate: end,

      currentDate: date,

      open: date >= start && date <= end,

      currency: 'BWP',

      virtual: true
    };
  }

  isOriginalBrand(brand) {

    return SEASON_BRANDS.includes(

      String(brand || '').toUpperCase()
    );
  }

  getTransferHistory(brand = null) {

    const ai = this.manager.getRaceAI();

    const history = safeCall(

      ai?.getTransferHistory?.bind(ai)

    ) || [];

    if (!Array.isArray(history)) return [];

    return history.filter(row => {

      const names = [

        row.brand,

        row.fromBrand,

        row.toBrand,

        row.previousBrand,

        row.newBrand,

        row.from,

        row.to
      ].filter(value => typeof value === 'string');

      if (!names.length) return false;

      if (!names.every(name => this.isOriginalBrand(name))) {

        return false;
      }

      return !brand || names.some(

        name => name.toUpperCase() ===

          String(brand).toUpperCase()
      );

    }).map(copy);
  }

  getMarket() {

    const ai = this.manager.getRaceAI();

    return {

      window: this.getWindow(),

      brands: SEASON_BRANDS.map(brand => ({

        brand,

        roster: safeCall(

          ai?.getBrandRoster?.bind(ai),

          brand

        ) || []
      })),

      recentTransfers:

        this.getTransferHistory().slice(-30),

      virtual: true
    };
  }

  async requestTransfer(action, payload = {}) {

    if (!this.getWindow().open) return false;

    const allowed = [

      'negotiate',

      'accept',

      'renew',

      'terminate',

      'transfer'
    ];

    if (!allowed.includes(action)) return false;

    if (!this.isOriginalBrand(payload.brand)) {

      return false;
    }

    return this.manager.career?.requestBrandAction?.(

      action,

      payload

    ) || false;
  }
}


/* =========================================================
   16. MAIN SEASON CONTROLLER
========================================================= */

export class BWPSeason {

  constructor(options = {}) {

    this.api = options.api || null;

    this.career = null;

    this.race = options.race || null;

    this.raceAI = options.raceAI || null;

    this.life = options.life || null;

    this.timing = options.timing || null;

    this.world = options.world || null;

    this.saveManager = options.saveManager || null;

    this.slotId = options.slotId || null;

    this.saveAdapter = options.saveAdapter || null;

    this.venueAdapter = options.venueAdapter || null;

    this.autoSave = options.autoSave !== false;

    this.autoTravel = options.autoTravel !== false;

    this.dateEngine = new SeasonDateEngine(

      options.year || SEASON_CONFIG.defaultYear
    );

    this.venueEngine = new SeasonVenueEngine(options);

    this.calendar = new GlobalCalendarEngine({

      venueEngine: this.venueEngine
    });

    this.athletePool = new SeasonAthletePool(this);

    this.simulation = new SeasonSimulationEngine(this);

    this.rankings = new SeasonRankingEngine();

    this.trophyEngine = new SeasonTrophyEngine(this);

    this.selection = new SeasonSelectionEngine(this);

    this.transfers = new SeasonTransferEngine(this);

    this.results = new Map();

    this.processedRaceIds = new Set();

    this.archives = [];

    this.transitions = [];

    this.news = [];

    this.currentOwnerId = null;

    this.originalCareerMethods = null;

    this.saveRevision = 0;

    this.savedRevision = 0;

    this.saveTimer = null;

    this.savePromise = null;

    this.lastSaveError = null;

    this.lastError = null;

    this.initialized = false;

    this.disposed = false;

    this.transitioning = false;

    this.abortController = new AbortController();

    this.calendar.generate(this.dateEngine.year);

    if (options.career) {

      this.attachCareer(options.career);
    }
  }

  initialize() {

    if (this.initialized || this.disposed) {

      return this;
    }

    if (typeof document !== 'undefined') {

      document.addEventListener(

        'bwp:career:career-created',

        () => this.ensureCareerSeason(),

        {
          signal: this.abortController.signal
        }
      );
    }

    this.initialized = true;

    return this;
  }

  getRaceAI() {

    return this.career?.race?.raceAI ||

      this.career?.raceAI ||

      this.raceAI ||

      null;
  }

  getRace() {

    return this.career?.race || this.race;
  }

  getLife() {

    return this.getRace()?.life ||

      this.career?.life ||

      this.life;
  }

  isRaceActive() {

    return Boolean(

      this.getRace()?.isActive?.() ||

      this.career?.activeCompetition
    );
  }


  /* =======================================================
     17. CAREER.JS AUTOMATIC CONNECTION
  ======================================================= */

  attachCareer(career) {

    if (!career || this.disposed) return false;

    if (this.career === career) return true;

    this.detachCareer();

    this.career = career;

    this.api = career.api || this.api;

    this.race = career.race || this.race;

    this.raceAI = career.raceAI || this.raceAI;

    this.life = career.life || this.life;

    this.world = career.world || this.world;

    this.timing = career.timing || this.timing;

    const manager = this;

    const original = {

      startCompetition: career.startCompetition,

      recordRaceResult: career.recordRaceResult,

      advanceSeason: career.advanceSeason,

      createCompetitionRoster: career.createCompetitionRoster
    };

    const wrapped = {};

    wrapped.startCompetition = function (id, options = {}) {

      return manager.startCompetition(id, options);
    };

    wrapped.recordRaceResult = function (results) {

      /*
         Capture active competition before career.js
         clears it after processing the race.
      */

      const active = career.activeCompetition

        ? copy(career.activeCompetition)

        : null;

      const accepted = original.recordRaceResult.call(

        career,

        results
      );

      if (accepted && active) {

        safeCall(

          manager.recordPlayerResult.bind(manager),

          active,

          results
        );
      }

      return accepted;
    };

    wrapped.advanceSeason = function () {

      return manager.advanceSeason();
    };

    wrapped.createCompetitionRoster = function (event) {

      manager.ensureCareerSeason();

      const gender = normalizeGender(

        career.profile?.gender
      );

      const scheduled = manager.calendar.getEvent(

        eventKey(event.id, gender)
      );

      if (!scheduled) {

        return original.createCompetitionRoster.call(

          career,

          event
        );
      }

      return manager.athletePool.createRoster(

        scheduled,

        Math.max(1, scheduled.competitorCount - 1)
      );
    };

    for (const [name, method] of Object.entries(wrapped)) {

      career[name] = method;
    }

    this.originalCareerMethods = {

      original,

      wrapped
    };

    this.ensureCareerSeason();

    return true;
  }

  detachCareer() {

    if (!this.career) return;

    const methods = this.originalCareerMethods;

    if (methods) {

      for (const name of Object.keys(methods.wrapped)) {

        if (

          this.career[name] === methods.wrapped[name]

        ) {

          this.career[name] = methods.original[name];
        }
      }
    }

    this.originalCareerMethods = null;

    this.career = null;
  }


  /* =======================================================
     18. SEASON OWNERSHIP
  ======================================================= */

  ensureCareerSeason() {

    const profile = this.career?.profile;

    if (!profile) return false;

    const year = normalizeYear(profile.currentYear);

    if (this.currentOwnerId !== profile.id) {

      this.currentOwnerId = profile.id;

      this.archives = [];

      this.transitions = [];

      this.news = [];

      this.resetCurrentSeason(year);

      return true;
    }

    if (

      this.dateEngine.year !== year &&

      !this.transitioning

    ) {

      /*
         Preserve completed season archives.
         Rebuild only the active season.
      */

      this.resetCurrentSeason(year);
    }

    return true;
  }

  resetCurrentSeason(year) {

    this.dateEngine = new SeasonDateEngine(year);

    this.calendar.generate(year);

    this.results.clear();

    this.processedRaceIds.clear();

    this.rankings.clear();
  }


  /* =======================================================
     19. PUBLIC SEASON CALENDAR
  ======================================================= */

  getCalendar(filters = {}) {

    return this.calendar.getEvents(filters)

      .map(event => ({

        ...event,

        completed: this.results.has(event.key),

        past: event.date < this.dateEngine.date,

        today: event.date === this.dateEngine.date,

        status: this.results.has(event.key)

          ? 'completed'

          : event.date < this.dateEngine.date

            ? 'past'

            : 'scheduled'
      }));
  }

  getPlayerCalendar(options = {}) {

    if (!this.ensureCareerSeason()) return [];

    const profile = this.career.profile;

    const gender = normalizeGender(profile.gender);

    const allowedEvents = this.career.getCompetitionCalendar();

    const rows = allowedEvents.map(event => {

      const scheduled = this.calendar.getEvent(

        eventKey(event.id, gender)
      );

      if (!scheduled) return null;

      const completed =

        event.completed ||

        this.results.has(scheduled.key);

      const past =

        scheduled.date < this.dateEngine.date;

      const allowed =

        event.eligibility.allowed &&

        !completed &&

        !past;

      return {

        ...scheduled,

        completed,

        past,

        today:

          scheduled.date === this.dateEngine.date,

        eligibility: {

          ...event.eligibility,

          allowed,

          reasons: [

            ...event.eligibility.reasons,

            ...(past ? ['대회 일정이 지났습니다.'] : []),

            ...(completed ? ['완료된 대회입니다.'] : [])
          ]
        }
      };
    }).filter(Boolean);

    return rows.filter(row =>

      !options.availableOnly ||

      row.eligibility.allowed

    ).sort((a, b) =>

      a.date.localeCompare(b.date) ||

      a.key.localeCompare(b.key)
    );
  }

  getNextCompetition() {

    return this.getPlayerCalendar({

      availableOnly: true

    })[0] || null;
  }

  getMonthlyCalendar(month, playerOnly = false) {

    return (

      playerOnly

        ? this.getPlayerCalendar()

        : this.getCalendar()

    ).filter(row =>

      row.month === Number(month)
    );
  }

  getNationalCalendar(country, ageGroup = null) {

    return this.getCalendar({

      country,

      ageGroup,

      domestic: true
    });
  }

  getInternationalCalendar(filters = {}) {

    return this.getCalendar({

      ...filters,

      domestic: false
    });
  }


  /* =======================================================
     20. CALENDAR PROGRESSION
  ======================================================= */

  advanceTo(date) {

    this.ensureCareerSeason();

    if (

      this.disposed ||

      this.isRaceActive() ||

      !validDate(date) ||

      date < this.dateEngine.date ||

      date > this.dateEngine.getEndDate()

    ) return false;

    const previous = this.dateEngine.date;

    /*
       Complete all unattended events before the
       destination date. Events occurring on the
       destination date remain available to the player.
    */

    this.simulateUntil(date, false);

    if (!this.dateEngine.setDate(date)) return false;

    this.markDirty();

    this.emit('date-changed', {

      previous,

      date,

      phase: this.dateEngine.getPhase()
    });

    return true;
  }

  advanceDay(days = 1) {

    const amount = Math.floor(

      clamp(days, 1, 365)
    );

    const next = addDays(

      this.dateEngine.date,

      amount
    );

    return this.advanceTo(

      next > this.dateEngine.getEndDate()

        ? this.dateEngine.getEndDate()

        : next
    );
  }

  advanceToNextCompetition() {

    const event = this.getNextCompetition();

    return event

      ? this.advanceTo(event.date)

      : false;
  }

  advanceMonth() {

    const date = new Date(

      `${this.dateEngine.date}T00:00:00Z`
    );

    date.setUTCDate(1);

    date.setUTCMonth(date.getUTCMonth() + 1);

    const next = date.toISOString().slice(0, 10);

    return this.advanceTo(

      next > this.dateEngine.getEndDate()

        ? this.dateEngine.getEndDate()

        : next
    );
  }

  simulateUntil(date, inclusive = false) {

    let completed = 0;

    for (const event of this.calendar.getEvents()) {

      if (this.results.has(event.key)) continue;

      if (

        event.date > date ||

        (!inclusive && event.date === date)

      ) continue;

      const result = this.simulation.simulate(event);

      if (result && this.commitResult(event, result)) {

        completed++;
      }
    }

    if (completed > 0) {

      this.markDirty();

      this.emit('background-events-completed', {

        completed,

        through: date
      });
    }

    return completed;
  }


  /* =======================================================
     21. PLAYER COMPETITION CONNECTION
  ======================================================= */

  startCompetition(id, options = {}) {

    if (

      !this.ensureCareerSeason() ||

      this.isRaceActive() ||

      !this.originalCareerMethods

    ) return false;

    const event = this.getPlayerCalendar().find(

      row => row.id === id || row.key === id
    );

    if (!event?.eligibility.allowed) {

      this.notify(

        event?.eligibility.reasons.join(' / ') ||

        '참가할 수 없는 대회입니다.',

        'warning'
      );

      return false;
    }

    if (event.date !== this.dateEngine.date) {

      if (

        !this.autoTravel ||

        !this.advanceTo(event.date)

      ) return false;
    }

    /*
       Optional venue adapter can load actual 3D
       game geometry before the race begins.

       Without it, only venue metadata changes.
    */

    if (typeof this.venueAdapter === 'function') {

      try {

        const ready = this.venueAdapter(

          this.venueEngine.getVenue(event.venueId),

          event
        );

        if (ready !== true) {

          this.notify(

            '경기장 준비가 완료되지 않았습니다.',

            'warning'
          );

          return false;
        }

      } catch (error) {

        this.lastError = String(error.message || error);

        return false;
      }
    }

    const started =

      this.originalCareerMethods.original.startCompetition.call(

        this.career,

        event.id,

        {

          ...options,

          venueId: event.venueId,

          venueName: event.venueName
        }
      );

    if (started && this.career.activeCompetition) {

      Object.assign(

        this.career.activeCompetition,

        {

          seasonEventKey: event.key,

          venueId: event.venueId,

          venueName: event.venueName,

          eventDate: event.date
        }
      );

      this.emit('competition-entered', {

        event: copy(event)
      });
    }

    return Boolean(started);
  }


  /* =======================================================
     22. RESULT VALIDATION
  ======================================================= */

  normalizeResult(event, result) {

    if (!Array.isArray(result?.rows)) return null;

    const rows = [];

    const usedIds = new Set();

    for (const source of result.rows.slice(

      0,

      SEASON_CONFIG.maxRosterSize

    )) {

      if (!source?.id || usedIds.has(source.id)) {

        continue;
      }

      const country = String(

        source.country || ''
      ).toUpperCase();

      if (!own(CAREER_COUNTRIES, country)) continue;

      if (event.domestic && country !== event.country) {

        continue;
      }

      if (

        event.continent &&

        CAREER_COUNTRIES[country].continent !==
          event.continent

      ) continue;

      const status = [

        'finished',

        'dnf',

        'dns',

        'dsq'

      ].includes(source.status)

        ? source.status

        : 'dnf';

      const rank =

        status === 'finished' &&

        Number.isInteger(source.rank) &&

        source.rank >= 1 &&

        source.rank <= SEASON_CONFIG.maxRosterSize

          ? source.rank

          : null;

      if (status === 'finished' && rank === null) {

        continue;
      }

      const time = finite(source.officialTime, null);

      usedIds.add(source.id);

      rows.push({

        id: text(source.id, 150),

        name: text(source.name || source.id),

        country,

        rank,

        status,

        player: Boolean(source.player),

        officialTime:

          time !== null && time >= 0

            ? time

            : null
      });
    }

    if (!rows.length) return null;

    rows.sort((a, b) =>

      (a.rank ?? Infinity) -

      (b.rank ?? Infinity) ||

      a.id.localeCompare(b.id)
    );

    return {

      eventKey: event.key,

      eventId: event.id,

      raceId: text(

        result.raceId || `result-${event.key}`,

        200
      ),

      date: event.date,

      simulated: result.simulated === true,

      rows
    };
  }


  /* =======================================================
     23. RESULT COMMIT & RANKING UPDATE
  ======================================================= */

  commitResult(event, result) {

    if (

      this.results.has(event.key) ||

      this.results.size >= SEASON_CONFIG.maxEventResults

    ) return false;

    const normalized = this.normalizeResult(

      event,

      result
    );

    if (

      !normalized ||

      this.processedRaceIds.has(normalized.raceId)

    ) return false;

    this.results.set(event.key, normalized);

    this.processedRaceIds.add(normalized.raceId);

    this.rankings.recordEvent(

      event,

      normalized
    );

    return true;
  }

  recordPlayerResult(competition, results) {

    const profile = this.career?.profile;

    if (!profile || !competition || !results) {

      return false;
    }

    const key = competition.seasonEventKey ||

      eventKey(

        competition.id,

        normalizeGender(profile.gender)
      );

    const event = this.calendar.getEvent(key);

    if (!event) return false;

    const raceId = String(

      results.raceId || results.id || ''
    );

    if (raceId !== competition.raceId) return false;

    const rows = Array.isArray(results.rows)

      ? results.rows

      : [];

    const recorded = this.commitResult(event, {

      raceId,

      simulated: false,

      rows: rows.map(row => ({

        ...row,

        id: row.player ? profile.id : row.id,

        name: row.player ? profile.name : row.name,

        country: row.player ? profile.country : row.country
      }))
    });

    if (!recorded) return false;

    const result = this.results.get(key);

    const player = result.rows.find(row => row.player);

    if (player?.rank) {

      this.addNews(

        '경기 결과',

        `${event.name}: ${player.name} ${player.rank}위`
      );
    }

    this.markDirty();

    this.emit('player-result-recorded', {

      event,

      result: copy(result)
    });

    return true;
  }

  getEventResult(key) {

    const result = this.results.get(String(key));

    return result ? copy(result) : null;
  }


  /* =======================================================
     24. DOMESTIC RANKINGS
  ======================================================= */

  getDomesticRanking(options = {}) {

    const profile = this.career?.profile;

    return this.rankings.getRanking({

      league:

        `domestic:${options.country || profile?.country || 'KOR'}`,

      ageGroup:

        options.ageGroup ||

        getCareerAgeGroup(profile?.age ?? 21),

      gender:

        normalizeGender(options.gender || profile?.gender),

      discipline:

        normalizeFormat(options.discipline || 'overall'),

      type: 'athlete'
    });
  }


  /* =======================================================
     25. WORLD & INTERNATIONAL RANKINGS
  ======================================================= */

  getWorldRanking(options = {}) {

    return this.rankings.getRanking({

      league: 'worldCup',

      ageGroup: 'senior',

      gender: normalizeGender(

        options.gender ||

        this.career?.profile?.gender
      ),

      discipline: options.discipline || 'overall',

      type: 'athlete'
    });
  }

  getJuniorRanking(options = {}) {

    return this.rankings.getRanking({

      league: 'juniorCup',

      ageGroup: 'junior',

      gender: normalizeGender(

        options.gender ||

        this.career?.profile?.gender
      ),

      discipline: options.discipline || 'overall',

      type: 'athlete'
    });
  }

  getInternationalCupRanking(options = {}) {

    return this.rankings.getRanking({

      league: 'internationalCup',

      ageGroup: 'senior',

      gender: normalizeGender(

        options.gender ||

        this.career?.profile?.gender
      ),

      discipline: options.discipline || 'overall',

      type: 'athlete'
    });
  }

  getNationRanking(options = {}) {

    return this.rankings.getRanking({

      league: options.league || 'worldCup',

      ageGroup: options.ageGroup || 'senior',

      gender: normalizeGender(

        options.gender ||

        this.career?.profile?.gender
      ),

      discipline: 'overall',

      type: 'nation'
    });
  }

  getDisciplineRankings(options = {}) {

    const league = options.league || 'worldCup';

    const ageGroup = options.ageGroup || 'senior';

    const gender = normalizeGender(

      options.gender ||

      this.career?.profile?.gender
    );

    return Object.entries(SEASON_DISCIPLINES)

      .map(([discipline, name]) => ({

        discipline,

        name,

        rows: this.rankings.getRanking({

          league,

          ageGroup,

          gender,

          discipline,

          type: 'athlete'
        })
      }));
  }

  getPlayerRankingSummary() {

    const id = this.career?.profile?.id;

    if (!id) return null;

    const find = rows =>

      rows.find(row => row.id === id) || null;

    return {

      domestic: find(this.getDomesticRanking()),

      junior: find(this.getJuniorRanking()),

      internationalCup:

        find(this.getInternationalCupRanking()),

      worldCup: find(this.getWorldRanking()),

      disciplines:

        this.getDisciplineRankings().map(table => ({

          discipline: table.discipline,

          name: table.name,

          player: find(table.rows)
        }))
    };
  }


  /* =======================================================
     26. AI GENERATION & RETIREMENT SNAPSHOTS
  ======================================================= */

  getAIWorldSnapshot() {

    const ai = this.getRaceAI();

    const raw = safeCall(

      ai?.getAthletes?.bind(ai),

      {}
    ) || [];

    if (!Array.isArray(raw)) return [];

    return raw.map(row => ({

      id: row.id,

      name: row.name,

      country: row.country,

      age: finite(row.age),

      gender: row.gender,

      overall: finite(

        row.attributes?.overall ??

        row.overall ??

        row.rating
      ),

      retired: Boolean(row.retired)
    }));
  }

  compareAIWorld(before, after, year) {

    const old = new Map(

      before.map(row => [row.id, row])
    );

    const current = new Map(

      after.map(row => [row.id, row])
    );

    const rookies = after.filter(row =>

      !old.has(row.id) && !row.retired
    );

    const retired = after.filter(row =>

      row.retired &&

      old.has(row.id) &&

      !old.get(row.id).retired
    );

    const removed = before.filter(row =>

      !current.has(row.id)
    );

    const growth = after.filter(row =>

      old.has(row.id) && !row.retired

    ).map(row => ({

      id: row.id,

      name: row.name,

      country: row.country,

      age: row.age,

      previousOverall: old.get(row.id).overall,

      overall: row.overall,

      change:

        row.overall - old.get(row.id).overall

    })).filter(row => row.change !== 0);

    return {

      season: year,

      rookies,

      retired,

      removed,

      growth,

      newYouthCohorts:

        this.athletePool.getNewYouthAthletes(year),

      worldAIAvailable: Boolean(this.getRaceAI())
    };
  }


  /* =======================================================
     27. SEASON ARCHIVE
  ======================================================= */

  createSeasonArchive(trophies) {

    const tables = this.rankings.getAllTables();

    const playerId = this.career?.profile?.id;

    return {

      season: this.dateEngine.year,

      label:

        `${this.dateEngine.year}-${this.dateEngine.year + 1}`,

      closedAt: this.dateEngine.getEndDate(),

      completedEvents: this.results.size,

      simulatedEvents:

        [...this.results.values()].filter(

          row => row.simulated

        ).length,

      playedEvents:

        [...this.results.values()].filter(

          row => !row.simulated

        ).length,

      trophies: copy(trophies),

      playerRankings: this.getPlayerRankingSummary(),

      playerTrophies:

        trophies.filter(row =>

          row.player ||

          row.winnerId === playerId
        ),

      champions: tables.map(table => ({

        league: table.league,

        ageGroup: table.ageGroup,

        gender: table.gender,

        discipline: table.discipline,

        type: table.type,

        eventCount: table.eventCount,

        top3:

          table.rows.filter(row => row.rank <= 3)
      })),

      careerStatistics:

        copy(this.career?.seasonStats || {})
    };
  }

  awardPlayerTrophies(trophies) {

    const career = this.career;

    if (!career || !Array.isArray(career.trophies)) {

      return;
    }

    const existing = new Set(

      career.trophies.map(row => row.id)
    );

    for (const trophy of trophies) {

      if (

        !trophy.player ||

        existing.has(trophy.id)

      ) continue;

      career.trophies.push({

        ...copy(trophy),

        level: trophy.league
      });

      existing.add(trophy.id);

      safeCall(

        career.emit?.bind(career),

        'trophy-awarded',

        copy(trophy)
      );
    }

    career.markDirty?.();
  }


  /* =======================================================
     28. ADVANCE TO NEXT SEASON

     career.js remains the authority for:
       - player age
       - player season year
       - career history
       - AI annual growth
       - AI annual retirement
       - AI brand contract renewal

     Do not call AI.advanceSeason() a second time.
  ======================================================= */

  advanceSeason() {

    if (

      !this.ensureCareerSeason() ||

      this.transitioning ||

      this.isRaceActive() ||

      !this.originalCareerMethods ||

      this.dateEngine.year >= SEASON_CONFIG.maximumYear

    ) return false;

    this.transitioning = true;

    try {

      const previousYear = this.dateEngine.year;

      this.simulateUntil(

        this.dateEngine.getEndDate(),

        true
      );

      this.dateEngine.setDate(

        this.dateEngine.getEndDate()
      );

      const trophies =

        this.trophyEngine.calculateChampions();

      const archive = this.createSeasonArchive(trophies);

      const aiBefore = this.getAIWorldSnapshot();

      /*
         Call the original career method directly.
         This prevents recursion and duplicated aging.
      */

      const advanced =

        this.originalCareerMethods.original.advanceSeason.call(

          this.career
        );

      if (!advanced) return false;

      const nextYear = normalizeYear(

        this.career.profile.currentYear
      );

      this.awardPlayerTrophies(trophies);

      pushLimited(

        this.archives,

        archive,

        SEASON_CONFIG.maxArchivedSeasons
      );

      const transition = this.compareAIWorld(

        aiBefore,

        this.getAIWorldSnapshot(),

        nextYear
      );

      pushLimited(

        this.transitions,

        transition,

        SEASON_CONFIG.maxTransitions
      );

      this.resetCurrentSeason(nextYear);

      const life = this.getLife();

      safeCall(

        life?.notifyCareerEvent?.bind(life),

        'seasonStart',

        {
          season: nextYear,
          previousSeason: previousYear
        }
      );

      this.addNews(

        '새로운 시즌 개막',

        `${nextYear}-${nextYear + 1} 시즌이 시작되었습니다.`
      );

      if (transition.rookies.length) {

        this.addNews(

          'AI 신인 선수 등장',

          `${transition.rookies.length}명의 가상 신인 선수가 등록되었습니다.`
        );
      }

      if (transition.retired.length) {

        this.addNews(

          '선수 은퇴 소식',

          `${transition.retired.length}명의 AI 선수가 은퇴했습니다.`
        );
      }

      this.markDirty();

      this.emit('season-completed', {

        archive: copy(archive)
      });

      this.emit('season-started', {

        previousYear,

        year: nextYear,

        transition: copy(transition),

        player: this.career.getProfile()
      });

      return true;

    } catch (error) {

      this.lastError = String(error.message || error);

      this.notify('시즌 전환 중 오류가 발생했습니다.', 'error');

      console.error('[BWP SEASON]', error);

      return false;

    } finally {

      this.transitioning = false;
    }
  }


  /* =======================================================
     29. MULTI-SEASON SIMULATION

     Explicit confirmation is required because this
     advances the player's fictional career.
  ======================================================= */

  simulateSeasons(count = 1, options = {}) {

    if (options.confirmed !== true) {

      return {

        completed: 0,

        reason: 'confirmation-required'
      };
    }

    if (!this.ensureCareerSeason()) {

      return {

        completed: 0,

        reason: 'career-not-created'
      };
    }

    const requested = Math.floor(

      clamp(count, 1, 60)
    );

    let completed = 0;

    const startYear = this.dateEngine.year;

    for (let index = 0; index < requested; index++) {

      if (

        options.stopOnRetirement !== false &&

        this.career.profile.retired

      ) break;

      if (!this.advanceSeason()) break;

      completed++;
    }

    return {

      requested,

      completed,

      startYear,

      currentYear: this.dateEngine.year,

      retired: this.career.profile.retired,

      gameSimulation: true
    };
  }


  /* =======================================================
     30. SEASON RECORDS & HISTORY
  ======================================================= */

  getSeasonHistory() {

    return this.archives.map(archive => ({

      season: archive.season,

      label: archive.label,

      completedEvents: archive.completedEvents,

      simulatedEvents: archive.simulatedEvents,

      playedEvents: archive.playedEvents,

      playerTrophies: copy(archive.playerTrophies),

      playerRankings: copy(archive.playerRankings)
    }));
  }

  getSeasonArchive(year) {

    const archive = this.archives.find(

      row => row.season === Number(year)
    );

    return archive ? copy(archive) : null;
  }

  getAITransitions(year = null) {

    return this.transitions.filter(

      row => !year || row.season === Number(year)

    ).map(copy);
  }

  getPlayerTrophies() {

    return this.archives.flatMap(

      row => row.playerTrophies

    ).map(copy);
  }

  getProjectedChampions() {

    return this.trophyEngine.calculateChampions()

      .map(row => ({

        ...row,

        provisional: true
      }));
  }

  getRankingHistory() {

    return this.archives.map(row => ({

      season: row.season,

      domesticRank:

        row.playerRankings?.domestic?.rank ?? null,

      juniorRank:

        row.playerRankings?.junior?.rank ?? null,

      internationalRank:

        row.playerRankings?.internationalCup?.rank ?? null,

      worldRank:

        row.playerRankings?.worldCup?.rank ?? null,

      worldPoints:

        row.playerRankings?.worldCup?.points ?? 0,

      trophies: row.playerTrophies.length
    }));
  }


  /* =======================================================
     31. SEASON STATISTICS
  ======================================================= */

  getStatistics() {

    const events = this.calendar.getEvents();

    const played = [...this.results.values()];

    return {

      season: this.dateEngine.year,

      countries: Object.keys(CAREER_COUNTRIES).length,

      venues: SEASON_VENUES.length,

      totalEvents: events.length,

      domesticEvents:

        events.filter(row => row.domestic).length,

      internationalEvents:

        events.filter(row => !row.domestic).length,

      completedEvents: played.length,

      remainingEvents: events.length - played.length,

      simulatedEvents:

        played.filter(row => row.simulated).length,

      playedEvents:

        played.filter(row => !row.simulated).length,

      archivedSeasons: this.archives.length,

      seasonProgress:

        this.dateEngine.getProgress() * 100,

      rankingTables: this.rankings.tables.size,

      playerTrophies: this.getPlayerTrophies().length
    };
  }

  getDashboard() {

    const profile = this.career?.getProfile?.() || null;

    return {

      season: this.dateEngine.getState(),

      player: profile,

      statistics: this.getStatistics(),

      nextCompetition: this.getNextCompetition(),

      playerRankings: this.getPlayerRankingSummary(),

      domesticRanking: this.getDomesticRanking().slice(0, 20),

      worldRanking: this.getWorldRanking().slice(0, 20),

      nationRanking: this.getNationRanking().slice(0, 20),

      selection: this.selection.getPlayerEvaluation(),

      transferWindow: this.transfers.getWindow(),

      calendar: this.getPlayerCalendar(),

      seasonHistory: this.getSeasonHistory(),

      rankingHistory: this.getRankingHistory(),

      news: copy(this.news.slice(-10).reverse())
    };
  }


  /* =======================================================
     32. SAVE STATE

     Store current results and rebuild ranking tables
     during restoration to prevent duplicate points.
     Historical seasons retain summaries and champions.
  ======================================================= */

  getState() {

    return {

      format: 'BWP_GLOBAL_SEASON',

      version: 1,

      ownerId: this.currentOwnerId,

      year: this.dateEngine.year,

      date: this.dateEngine.date,

      results:

        copy([...this.results.values()]),

      archives: copy(this.archives),

      transitions: copy(this.transitions),

      news: copy(this.news)
    };
  }

  restoreState(state = {}) {

    if (

      state.format !== 'BWP_GLOBAL_SEASON' ||

      state.version !== 1 ||

      this.isRaceActive() ||

      this.savePromise

    ) return false;

    const profile = this.career?.profile;

    if (

      profile &&

      (

        state.ownerId !== profile.id ||

        normalizeYear(state.year) !== profile.currentYear

      )

    ) return false;

    const year = normalizeYear(state.year);

    const date = state.date;

    if (

      !validDate(date) ||

      date < seasonStart(year) ||

      date > seasonEnd(year)

    ) return false;

    clearTimeout(this.saveTimer);

    this.saveTimer = null;

    this.currentOwnerId = state.ownerId || null;

    this.resetCurrentSeason(year);

    this.dateEngine.setDate(date);

    const restoreRows = Array.isArray(state.results)

      ? state.results.slice(0, SEASON_CONFIG.maxEventResults)

      : [];

    for (const result of restoreRows) {

      const event = this.calendar.getEvent(

        result.eventKey
      );

      if (!event || event.date > date) continue;

      this.commitResult(event, result);
    }

    const restoreArray = (rows, max) =>

      Array.isArray(rows)

        ? copy(rows.slice(-max))

        : [];

    this.archives = restoreArray(

      state.archives,

      SEASON_CONFIG.maxArchivedSeasons
    );

    this.transitions = restoreArray(

      state.transitions,

      SEASON_CONFIG.maxTransitions
    );

    this.news = restoreArray(

      state.news,

      SEASON_CONFIG.maxNews
    );

    this.savedRevision = this.saveRevision;

    this.emit('season-restored', {

      season: this.dateEngine.getState()
    });

    return true;
  }


  /* =======================================================
     33. AUTOSAVE CONNECTION
  ======================================================= */

  setSaveSlot(slotId, saveManager = this.saveManager) {

    if (this.savePromise) return false;

    this.slotId = slotId;

    this.saveManager = saveManager;

    this.markDirty();

    return true;
  }

  markDirty() {

    this.saveRevision++;

    if (!this.autoSave || this.disposed) return;

    clearTimeout(this.saveTimer);

    this.saveTimer = setTimeout(() => {

      this.saveTimer = null;

      void this.flushSave();

    }, SEASON_CONFIG.autosaveDelay);
  }

  async flushSave() {

    clearTimeout(this.saveTimer);

    this.saveTimer = null;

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

      this.lastSaveError = '시즌 저장 슬롯이 연결되지 않았습니다.';

      return false;
    }

    const task = Promise.resolve().then(async () => {

      try {

        while (

          this.savedRevision !== this.saveRevision

        ) {

          const revision = this.saveRevision;

          const snapshot = this.getState();

          if (typeof adapter === 'function') {

            const saved = await adapter(snapshot);

            if (saved === false) {

              throw new Error('Season save failed');
            }

          } else {

            if (slotId !== this.slotId) return false;

            await manager.updateSlot(

              slotId,

              data => ({

                ...data,

                extensions: {

                  ...(data.extensions || {}),

                  season: snapshot
                }
              })
            );
          }

          this.savedRevision = revision;
        }

        this.lastSaveError = null;

        this.emit('season-saved', {

          slotId
        });

        return true;

      } catch (error) {

        this.lastSaveError = String(

          error.message || error
        );

        this.emit('season-save-failed', {

          message: this.lastSaveError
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
     34. LOCAL BACKUP
  ======================================================= */

  saveLocal(key = SEASON_CONFIG.storageKey) {

    if (typeof localStorage === 'undefined') {

      return false;
    }

    try {

      localStorage.setItem(

        String(key),

        JSON.stringify(this.getState())
      );

      return true;

    } catch (error) {

      this.lastSaveError = String(error.message || error);

      return false;
    }
  }

  loadLocal(key = SEASON_CONFIG.storageKey) {

    if (typeof localStorage === 'undefined') {

      return false;
    }

    try {

      const saved = localStorage.getItem(String(key));

      return saved

        ? this.restoreState(JSON.parse(saved))

        : false;

    } catch {

      return false;
    }
  }


  /* =======================================================
     35. NEWS & EVENTS
  ======================================================= */

  addNews(title, description) {

    const entry = {

      id:

        `season-news-${Date.now()}-${this.news.length}`,

      season: this.dateEngine.year,

      date: this.dateEngine.date,

      title: text(title, 150),

      description: text(description, 500)
    };

    pushLimited(

      this.news,

      entry,

      SEASON_CONFIG.maxNews
    );

    this.emit('season-news', copy(entry));

    return entry;
  }

  notify(message, type = 'info') {

    this.api?.toast?.(message, type);
  }

  emit(type, detail = {}) {

    if (typeof document === 'undefined') return;

    document.dispatchEvent(

      new CustomEvent(

        `bwp:season:${type}`,

        {

          detail: {

            season: this.dateEngine.year,

            date: this.dateEngine.date,

            ...detail
          }
        }
      )
    );
  }


  /* =======================================================
     36. ACTION ROUTER
  ======================================================= */

  handleAction(action, context = {}) {

    const data = context.dataset || {};

    switch (action) {

      case 'season-dashboard':

        this.emit('show-dashboard', {

          dashboard: this.getDashboard()
        });

        return true;

      case 'season-calendar':

        this.emit('show-calendar', {

          calendar: this.getPlayerCalendar()
        });

        return true;

      case 'season-global-calendar':

        this.emit('show-global-calendar', {

          calendar: this.getCalendar({

            country: data.country,

            ageGroup: data.ageGroup,

            gender: data.gender
          })
        });

        return true;

      case 'season-month':

        this.emit('show-month', {

          month: Number(data.month),

          events:

            this.getMonthlyCalendar(

              Number(data.month),

              data.playerOnly === 'true'
            )
        });

        return true;

      case 'season-next-day':

        return this.advanceDay(

          Number(data.days) || 1
        );

      case 'season-next-month':

        return this.advanceMonth();

      case 'season-next-event':

        return this.advanceToNextCompetition();

      case 'season-enter-event':

        return this.startCompetition(

          data.competitionId || data.eventKey
        );

      case 'season-domestic-ranking':

        this.emit('show-domestic-ranking', {

          rows: this.getDomesticRanking(data)
        });

        return true;

      case 'season-world-ranking':

        this.emit('show-world-ranking', {

          rows: this.getWorldRanking(data)
        });

        return true;

      case 'season-nation-ranking':

        this.emit('show-nation-ranking', {

          rows: this.getNationRanking(data)
        });

        return true;

      case 'season-discipline-ranking':

        this.emit('show-discipline-ranking', {

          tables: this.getDisciplineRankings(data)
        });

        return true;

      case 'season-trophies':

        this.emit('show-trophies', {

          trophies: this.getPlayerTrophies(),

          projectedChampions: this.getProjectedChampions()
        });

        return true;

      case 'season-selection':

        this.emit('show-selection', {

          selection: this.selection.getPlayerEvaluation()
        });

        return true;

      case 'season-transfer-market':

        this.emit('show-transfer-market', {

          market: this.transfers.getMarket()
        });

        return true;

      case 'season-history':

        this.emit('show-history', {

          seasons: this.getSeasonHistory()
        });

        return true;

      case 'season-next-year':

        return data.confirmed === 'true'

          ? this.advanceSeason()

          : false;

      case 'season-save':

        void this.flushSave();

        return true;

      default:

        return false;
    }
  }


  /* =======================================================
     37. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    return {

      version: SEASON_CONFIG.version,

      initialized: this.initialized,

      disposed: this.disposed,

      ownerId: this.currentOwnerId,

      season: this.dateEngine.getState(),

      statistics: this.getStatistics(),

      countries: Object.keys(CAREER_COUNTRIES).length,

      venueCount: SEASON_VENUES.length,

      ageGroups: Object.keys(CAREER_AGE_GROUPS).length,

      genderGroups: SEASON_GENDERS.length,

      rankingTables: this.rankings.tables.size,

      archivedSeasons: this.archives.length,

      archiveCapacity: SEASON_CONFIG.maxArchivedSeasons,

      transitioning: this.transitioning,

      lastError: this.lastError,

      lastSaveError: this.lastSaveError,

      savePending:

        this.saveRevision !== this.savedRevision,

      integrations: {

        career: Boolean(this.career),

        race: Boolean(this.getRace()),

        raceAI: Boolean(this.getRaceAI()),

        life: Boolean(this.getLife()),

        venueAdapter:

          typeof this.venueAdapter === 'function',

        save:

          Boolean(this.saveAdapter) ||

          Boolean(this.saveManager && this.slotId)
      }
    };
  }


  /* =======================================================
     38. SETTINGS
  ======================================================= */

  applySettings(settings = {}) {

    if (settings.seasonAutoTravel !== undefined) {

      this.autoTravel = Boolean(

        settings.seasonAutoTravel
      );
    }

    if (settings.seasonAutoSave !== undefined) {

      this.autoSave = Boolean(

        settings.seasonAutoSave
      );
    }
  }

  setVenueAdapter(adapter) {

    this.venueAdapter =

      typeof adapter === 'function'

        ? adapter

        : null;
  }


  /* =======================================================
     39. RESOURCE CLEANUP
  ======================================================= */

  dispose() {

    if (this.disposed) return;

    clearTimeout(this.saveTimer);

    this.saveTimer = null;

    this.abortController.abort();

    this.detachCareer();

    this.disposed = true;

    this.initialized = false;

    this.race = null;

    this.raceAI = null;

    this.life = null;

    this.timing = null;

    this.world = null;
  }
}


/* =========================================================
   40. PUBLIC FACTORIES
========================================================= */

export function createSeason(options = {}) {

  const manager = new BWPSeason(options);

  try {

    return manager.initialize();

  } catch (error) {

    manager.dispose();

    throw error;
  }
}

export function createSeasonEngine(options = {}) {

  return createSeason(options);
}

export function createGlobalSeason(options = {}) {

  return createSeason(options);
}


/* =========================================================
   41. PUBLIC CONFIGURATION
========================================================= */

export function getSeasonConfig() {

  return { ...SEASON_CONFIG };
}

export function getSeasonMonths() {

  return copy(SEASON_MONTHS);
}

export function getSeasonVenues(country = null) {

  return SEASON_VENUES.filter(

    row => !country || row.country === country

  ).map(copy);
}

export function getSeasonTrophies() {

  return copy(SEASON_TROPHIES);
}

export function getSeasonDisciplines() {

  return { ...SEASON_DISCIPLINES };
}

export function getSeasonBrands() {

  return [...SEASON_BRANDS];
}

export default createSeason;


/* =========================================================
   BIATHLON WORLD PRO

   EVERY SEASON.
   EVERY NATION.
   EVERY CHAMPION.

   BUILD YOUR LEGACY.

   END OF FILE 22 / 37
========================================================= */
