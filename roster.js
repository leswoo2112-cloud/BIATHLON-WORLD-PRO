
/* =========================================================
   BIATHLON WORLD PRO
   FILE 24 / 37 - career/roster.js

   GLOBAL ATHLETE DATABASE PRO
   VERSION: 0.8.0

   3,600 INITIAL ATHLETES
   24 NATIONAL DATABASES
   MALE / FEMALE ATHLETES
   YOUTH / JUNIOR / SENIOR
   OVR / POT
   NATIONAL TEAM SELECTION
   WORLD CLASS ATHLETES
   ATHLETE DEVELOPMENT
   SCOUTING SYSTEM
   ROSTER EDITOR
   FICTIONAL BRAND CONTRACTS
   TEAM TRANSFERS
   ANNUAL ROOKIE GENERATION
   ATHLETE RETIREMENT
   HALL OF FAME
   OPTIMIZED SEARCH INDEXES
   COMPACT SAVE DATABASE
   CAREER / SEASON / AI / RULES INTEGRATION

   All generated athletes, ratings, contracts and
   competition histories are fictional game data.
========================================================= */

import {
  CAREER_COUNTRIES,
  CAREER_TIERS,
  getCareerAgeGroup
} from './career.js';

import {
  SEASON_BRANDS,
  getSeasonPoints
} from './season.js';


/* =========================================================
   01. MAIN CONFIGURATION
========================================================= */

export const ROSTER_CONFIG = Object.freeze({

  version: '0.8.0',

  defaultYear: 2027,

  initialAthletes: 3600,

  youthAthletes: 1440,

  juniorAthletes: 1200,

  seniorAthletes: 960,

  annualRookies: 288,

  rookiesPerCountryAndGender: 6,

  minimumAge: 13,

  maximumAge: 45,

  minimumAttribute: 30,

  maximumAttribute: 99,

  maximumActiveAthletes: 12000,

  maximumRetiredAthletes: 30000,

  maximumSearchResults: 200,

  maximumTransferHistory: 3000,

  maximumSeasonHistory: 60,

  maximumScoutingList: 500,

  maximumRaceParticipants: 48,

  maximumNews: 300,

  autosaveDelay: 2000,

  storageKey: 'bwp.roster.v1'

});


/* =========================================================
   02. NATIONAL POPULATION

   Total: 3,600

   All numbers are fictional game populations.
========================================================= */

export const ROSTER_COUNTRY_POPULATION = Object.freeze({

  NOR: 300,

  FRA: 280,

  GER: 280,

  SWE: 260,

  ITA: 220,

  FIN: 200,

  AUT: 180,

  KOR: 150,

  JPN: 130,

  SUI: 130,

  CZE: 150,

  USA: 130,

  CAN: 130,

  POL: 120,

  EST: 100,

  LAT: 80,

  LTU: 80,

  UKR: 130,

  SLO: 110,

  SVK: 90,

  BEL: 70,

  ROU: 80,

  KAZ: 110,

  AUS: 90

});


export const ROSTER_GENDERS = Object.freeze([

  'male',

  'female'

]);


export const ROSTER_AGE_GROUPS = Object.freeze({

  youth: {

    label: '유소년',

    minimum: 13,

    maximum: 15

  },

  junior: {

    label: '주니어',

    minimum: 16,

    maximum: 20

  },

  senior: {

    label: '성인',

    minimum: 21,

    maximum: 38

  }

});


/* =========================================================
   03. ATHLETE ATTRIBUTES
========================================================= */

export const ROSTER_ATTRIBUTES = Object.freeze({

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


const ATTRIBUTE_KEYS = Object.keys(ROSTER_ATTRIBUTES);


const ATTRIBUTE_WEIGHTS = [

  0.13,

  0.08,

  0.13,

  0.13,

  0.07,

  0.05,

  0.07,

  0.07,

  0.07,

  0.06,

  0.04,

  0.04,

  0.06

];


/* =========================================================
   04. ATHLETE GRADES
========================================================= */

export const ROSTER_GRADES = Object.freeze([

  { id: 'legend', label: '레전드급', min: 97 },

  { id: 'worldClass', label: '월드클래스', min: 93 },

  { id: 'worldElite', label: '세계 정상급', min: 89 },

  { id: 'national', label: '국가대표급', min: 80 },

  { id: 'development', label: '대표 후보급', min: 72 },

  { id: 'juniorElite', label: '주니어 엘리트급', min: 60 },

  { id: 'prospect', label: '유망주', min: 45 },

  { id: 'rookie', label: '신인', min: 0 }

]);


/* =========================================================
   05. ATHLETE PLAYING STYLES
========================================================= */

export const ROSTER_STYLES = Object.freeze({

  allRounder: {

    label: '올라운더',

    bonuses: {

      adaptability: 3,

      consistency: 3

    }

  },

  speedster: {

    label: '스피드 특화형',

    bonuses: {

      speed: 8,

      acceleration: 7,

      finishing: 3,

      endurance: -4

    }

  },

  endurance: {

    label: '지구력 특화형',

    bonuses: {

      endurance: 9,

      uphill: 4,

      finishing: 5,

      acceleration: -4

    }

  },

  technical: {

    label: '기술 특화형',

    bonuses: {

      technique: 9,

      cornering: 7,

      adaptability: 4,

      speed: -3

    }

  },

  finisher: {

    label: '후반 집중형',

    bonuses: {

      finishing: 9,

      endurance: 4,

      consistency: 4,

      acceleration: -3

    }

  },

  strategist: {

    label: '전략 운영형',

    bonuses: {

      raceIntelligence: 9,

      consistency: 6,

      adaptability: 4,

      speed: -3

    }

  },

  climber: {

    label: '오르막 특화형',

    bonuses: {

      uphill: 9,

      endurance: 5,

      downhill: -3

    }

  },

  descender: {

    label: '내리막 특화형',

    bonuses: {

      downhill: 9,

      cornering: 6,

      uphill: -3

    }

  },

  teamPlayer: {

    label: '팀 경기 특화형',

    bonuses: {

      teamwork: 10,

      consistency: 4,

      adaptability: 3

    }

  },

  challenger: {

    label: '성장형 도전자',

    bonuses: {

      adaptability: 7,

      finishing: 5,

      consistency: -3

    }

  }

});


export const ROSTER_PERSONALITIES = Object.freeze({

  calm: '침착한',

  aggressive: '적극적인',

  analytical: '분석적인',

  competitive: '경쟁심이 강한',

  patient: '꾸준한',

  adaptable: '적응력이 좋은',

  energetic: '활동적인',

  leader: '리더형'

});


/* =========================================================
   06. FICTIONAL NAME GENERATOR DATABASE

   Original combinations of common name components.
   No real athlete roster is used.
========================================================= */

const NAME_DATABASE = {

  KOR: {

    male: ['시현', '도윤', '서준', '유찬', '태린', '재원', '현서', '지완'],

    female: ['서린', '하윤', '유나', '다현', '채원', '지안', '예린', '수아'],

    family: ['강', '윤', '한', '서', '정', '임', '유', '신', '오', '백']

  },

  NOR: {

    male: ['Elias', 'Aksel', 'Sander', 'Mikkel', 'Emil', 'Noah', 'Lukas'],

    female: ['Nora', 'Ingrid', 'Thea', 'Linnea', 'Maja', 'Alva', 'Ella'],

    family: ['Vinter', 'Nordvik', 'Fjell', 'Solheim', 'Lund', 'Berg', 'Hovland']

  },

  FRA: {

    male: ['Mathieu', 'Louis', 'Hugo', 'Jules', 'Gabriel', 'Leo', 'Noel'],

    female: ['Camille', 'Louise', 'Alice', 'Emma', 'Juliette', 'Chloe', 'Lea'],

    family: ['Valmont', 'Varenne', 'Morel', 'Laurent', 'Rivelle', 'Dumas']

  },

  SWE: {

    male: ['Viktor', 'Axel', 'Albin', 'Elliot', 'Anton', 'Ludvig', 'Hugo'],

    female: ['Freja', 'Elsa', 'Saga', 'Alma', 'Linnea', 'Maja', 'Nellie'],

    family: ['Lindberg', 'Lindholm', 'Nordell', 'Ekman', 'Sund', 'Berglund']

  },

  GER: {

    male: ['Leon', 'Felix', 'Emil', 'Jonas', 'Lukas', 'Niklas', 'Finn'],

    female: ['Lena', 'Clara', 'Mila', 'Anna', 'Leonie', 'Emma', 'Hannah'],

    family: ['Falkner', 'Falkenberg', 'Winter', 'Hartmann', 'Bergmann', 'Stein']

  },

  ITA: {

    male: ['Matteo', 'Luca', 'Marco', 'Elia', 'Nico', 'Leonardo', 'Dario'],

    female: ['Sofia', 'Giulia', 'Elena', 'Chiara', 'Alice', 'Marta', 'Livia'],

    family: ['Bellari', 'Montieri', 'Moretti', 'Rivani', 'Sereni', 'Valenti']

  },

  FIN: {

    male: ['Eero', 'Onni', 'Aaro', 'Mika', 'Lauri', 'Oskari', 'Elias'],

    female: ['Aino', 'Lumi', 'Helmi', 'Ella', 'Siiri', 'Venla', 'Aada'],

    family: ['Niemi', 'Lahti', 'Koski', 'Kallio', 'Saarinen', 'Lehto']

  },

  AUT: {

    male: ['Florian', 'Fabian', 'Tobias', 'Lukas', 'Jonas', 'David', 'Simon'],

    female: ['Lara', 'Marie', 'Anna', 'Lea', 'Sophie', 'Laura', 'Mia'],

    family: ['Altenberg', 'Winterer', 'Gruber', 'Leitner', 'Auer', 'Steiner']

  },

  SUI: {

    male: ['Luca', 'Noel', 'Lian', 'Fabio', 'Julian', 'Marc', 'Simon'],

    female: ['Elina', 'Nina', 'Lara', 'Alina', 'Livia', 'Mira', 'Lea'],

    family: ['Bergler', 'Meier', 'Keller', 'Baumann', 'Frei', 'Suter']

  },

  CZE: {

    male: ['Jan', 'Pavel', 'Adam', 'Jakub', 'Tomas', 'Martin', 'Ondrej'],

    female: ['Anna', 'Tereza', 'Eva', 'Eliska', 'Klara', 'Lucie', 'Nela'],

    family: ['Novak', 'Svoboda', 'Dvorak', 'Kral', 'Havel', 'Vesely']

  },

  JPN: {

    male: ['Haruki', 'Ren', 'Sora', 'Yuto', 'Kaito', 'Riku', 'Aoi'],

    female: ['Mio', 'Yui', 'Hana', 'Rin', 'Airi', 'Yuna', 'Hikari'],

    family: ['Aoyama', 'Yukihara', 'Mizuno', 'Moriyama', 'Tachibana', 'Fujino']

  },

  USA: {

    male: ['Evan', 'Noah', 'Liam', 'Mason', 'Owen', 'Logan', 'Miles'],

    female: ['Avery', 'Emma', 'Grace', 'Harper', 'Olivia', 'Maya', 'Ella'],

    family: ['Everin', 'Brooks', 'Reed', 'Parker', 'Summers', 'Hale']

  },

  CAN: {

    male: ['Liam', 'Owen', 'Ethan', 'Lucas', 'Noah', 'Felix', 'Theo'],

    female: ['Ayla', 'Sophie', 'Claire', 'Emma', 'Mila', 'Chloe', 'Nora'],

    family: ['Northwood', 'Lavoie', 'Forest', 'Bennett', 'Roy', 'Sullivan']

  },

  POL: {

    male: ['Adam', 'Kamil', 'Marek', 'Pawel', 'Jan', 'Oskar', 'Filip'],

    female: ['Zofia', 'Maja', 'Anna', 'Julia', 'Lena', 'Oliwia', 'Ewa'],

    family: ['Nowak', 'Kowal', 'Zielinski', 'Lis', 'Wrona', 'Mazur']

  },

  EST: {

    male: ['Rasmus', 'Martin', 'Karl', 'Oskar', 'Markus', 'Hugo', 'Henrik'],

    female: ['Liis', 'Kaisa', 'Emma', 'Mia', 'Laura', 'Anna', 'Grete'],

    family: ['Tamm', 'Saar', 'Kask', 'Mets', 'Kallas', 'Rand']

  },

  LAT: {

    male: ['Janis', 'Rihards', 'Martins', 'Arturs', 'Roberts', 'Karlis'],

    female: ['Elina', 'Laura', 'Anna', 'Ieva', 'Marta', 'Liene'],

    family: ['Berzins', 'Kalns', 'Ozols', 'Liepa', 'Viks', 'Sils']

  },

  LTU: {

    male: ['Mantas', 'Jonas', 'Tomas', 'Lukas', 'Adomas', 'Rokas'],

    female: ['Ieva', 'Austeja', 'Emilija', 'Ruta', 'Milda', 'Lina'],

    family: ['Petraitis', 'Kazlas', 'Vaitkus', 'Brazas', 'Mikas', 'Juras']

  },

  UKR: {

    male: ['Maksym', 'Ivan', 'Andrii', 'Danylo', 'Artem', 'Oleksii'],

    female: ['Olena', 'Sofia', 'Anna', 'Daria', 'Iryna', 'Marta'],

    family: ['Koval', 'Melnyk', 'Bondar', 'Lysenko', 'Savchuk', 'Hrytsenko']

  },

  SLO: {

    male: ['Luka', 'Jan', 'Miha', 'Nejc', 'Rok', 'Tine'],

    female: ['Nika', 'Eva', 'Maja', 'Lara', 'Sara', 'Tina'],

    family: ['Novak', 'Kranjc', 'Zupan', 'Vidmar', 'Kovac', 'Mlakar']

  },

  SVK: {

    male: ['Martin', 'Jakub', 'Peter', 'Adam', 'Lukas', 'Michal'],

    female: ['Nina', 'Emma', 'Lucia', 'Sofia', 'Laura', 'Klara'],

    family: ['Kovac', 'Novak', 'Horvat', 'Urban', 'Hruska', 'Kral']

  },

  BEL: {

    male: ['Louis', 'Arthur', 'Jules', 'Lucas', 'Milan', 'Noah'],

    female: ['Emma', 'Louise', 'Elise', 'Mila', 'Lina', 'Nina'],

    family: ['De Smet', 'Verden', 'Lambert', 'Peeters', 'Laurent', 'Dubois']

  },

  ROU: {

    male: ['Andrei', 'David', 'Matei', 'Alexandru', 'Vlad', 'Radu'],

    female: ['Maria', 'Ana', 'Ioana', 'Elena', 'Sofia', 'Mara'],

    family: ['Popa', 'Dinu', 'Muntean', 'Marin', 'Stan', 'Lupu']

  },

  KAZ: {

    male: ['Arman', 'Alikhan', 'Dias', 'Ayan', 'Timur', 'Sanzhar'],

    female: ['Amina', 'Aylin', 'Dana', 'Aruzhan', 'Asel', 'Alina'],

    family: ['Sarin', 'Nuraliev', 'Alin', 'Arsenov', 'Karimov', 'Amanov']

  },

  AUS: {

    male: ['Oliver', 'Jack', 'Leo', 'Noah', 'Charlie', 'Finn'],

    female: ['Isla', 'Amelia', 'Mia', 'Ruby', 'Ella', 'Chloe'],

    family: ['Summers', 'Ridge', 'Walker', 'Bennett', 'Harris', 'Forest']

  }

};


/* =========================================================
   07. UTILITY FUNCTIONS
========================================================= */

const own = (object, key) =>
  Object.hasOwn(object, key);

const copy = value =>
  value === undefined
    ? undefined
    : JSON.parse(JSON.stringify(value));

const finite = (value, fallback = 0) => {

  if (value === null || value === undefined) {

    return fallback;
  }

  const number = Number(value);

  return Number.isFinite(number)

    ? number

    : fallback;
};

const clamp = (value, min, max) =>

  Math.max(min, Math.min(max, finite(value, min)));

const integer = (value, min, max) =>

  Math.round(clamp(value, min, max));

const text = (value, maximum = 120) =>

  String(value ?? '').trim().slice(0, maximum);

const normalizeName = name =>

  String(name || '')

    .normalize('NFKC')

    .toLowerCase()

    .replace(/\s+/g, ' ')

    .trim();

function normalizeCountry(country) {

  const code = String(country || '').toUpperCase();

  return own(ROSTER_COUNTRY_POPULATION, code)

    ? code

    : 'KOR';
}

function normalizeGender(gender) {

  return ['female', 'women', 'f'].includes(

    String(gender || '').toLowerCase()

  ) ? 'female' : 'male';
}

function normalizeYear(year) {

  const match = String(year ?? '').match(/^\d{4}/);

  return integer(

    match ? Number(match[0]) : ROSTER_CONFIG.defaultYear,

    1900,

    2200
  );
}

function normalizeGroup(group) {

  return own(ROSTER_AGE_GROUPS, group)

    ? group

    : 'senior';
}

function hash(value) {

  let result = 2166136261;

  for (const character of String(value)) {

    result ^= character.charCodeAt(0);

    result = Math.imul(result, 16777619);
  }

  return result >>> 0;
}

function createRandom(seed) {

  let state = hash(seed) || 1;

  return () => {

    state ^= state << 13;

    state ^= state >>> 17;

    state ^= state << 5;

    return (state >>> 0) / 4294967296;
  };
}

function choose(array, random) {

  return array[Math.floor(random() * array.length)];
}

function pushLimited(array, value, maximum) {

  array.push(value);

  if (array.length > maximum) {

    array.splice(0, array.length - maximum);
  }
}

function safeCall(callback, ...args) {

  if (typeof callback !== 'function') return undefined;

  try {

    return callback(...args);

  } catch (error) {

    console.warn('[BWP ROSTER]', error);

    return undefined;
  }
}

function makeId(prefix = 'athlete') {

  return `${prefix}-${globalThis.crypto?.randomUUID?.() ||

    `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`}`;
}

function countryGroupKey(country, gender, group) {

  return `${country}:${gender}:${group}`;
}

function getGrade(overall) {

  return ROSTER_GRADES.find(

    row => overall >= row.min

  ) || ROSTER_GRADES.at(-1);
}


/* =========================================================
   08. EXACT POPULATION ALLOCATION

   Largest-remainder allocation ensures exact global totals.
========================================================= */

function allocatePopulation(rows, target, getWeight) {

  const totalWeight = rows.reduce(

    (sum, row) => sum + getWeight(row),

    0
  );

  if (!totalWeight) {

    return Object.fromEntries(

      rows.map(row => [row.country, 0])
    );
  }

  const allocations = rows.map(row => {

    const exact =

      target * getWeight(row) / totalWeight;

    return {

      country: row.country,

      count: Math.floor(exact),

      remainder: exact - Math.floor(exact)
    };
  });

  let remaining = target - allocations.reduce(

    (sum, row) => sum + row.count,

    0
  );

  allocations.sort((a, b) =>

    b.remainder - a.remainder ||

    a.country.localeCompare(b.country)
  );

  for (let index = 0; remaining > 0; index++, remaining--) {

    allocations[index % allocations.length].count++;
  }

  return Object.fromEntries(

    allocations.map(row => [row.country, row.count])
  );
}


export function createPopulationPlan() {

  const rows = Object.entries(

    ROSTER_COUNTRY_POPULATION

  ).map(([country, total]) => ({

    country,

    total,

    perGender: total / 2
  }));

  const youth = allocatePopulation(

    rows,

    720,

    row => row.perGender
  );

  const junior = allocatePopulation(

    rows,

    600,

    row => row.perGender - youth[row.country]
  );

  return rows.map(row => {

    const senior =

      row.perGender -

      youth[row.country] -

      junior[row.country];

    return {

      country: row.country,

      total: row.total,

      male: {

        youth: youth[row.country],

        junior: junior[row.country],

        senior

      },

      female: {

        youth: youth[row.country],

        junior: junior[row.country],

        senior

      }

    };
  });
}


/* =========================================================
   09. FICTIONAL NAME ENGINE
========================================================= */

export class RosterNameEngine {

  generate(country, gender, id, usedNames = new Set()) {

    country = normalizeCountry(country);

    gender = normalizeGender(gender);

    const database = NAME_DATABASE[country];

    const random = createRandom(`${id}:name`);

    let candidate = '';

    for (let attempt = 0; attempt < 100; attempt++) {

      const first = choose(database[gender], random);

      const family = choose(database.family, random);

      if (country === 'KOR') {

        candidate = `${family}${first}`;

        if (attempt > 45) {

          const extra = choose(

            ['민', '준', '현', '서', '하', '유', '진'],

            random
          );

          candidate = `${family}${extra}${first}`;
        }

      } else {

        const middle = String.fromCharCode(

          65 + Math.floor(random() * 26)
        );

        candidate = attempt < 15

          ? `${first} ${family}`

          : `${first} ${middle}. ${family}`;
      }

      const normalized = normalizeName(candidate);

      if (!usedNames.has(normalized)) {

        usedNames.add(normalized);

        return candidate;
      }
    }

    const base = `${candidate} ${hash(id).toString(36).toUpperCase()}`;

    let suffix = 0;

    do {

      candidate = suffix ? `${base}-${suffix}` : base;

      suffix++;

    } while (usedNames.has(normalizeName(candidate)));

    usedNames.add(normalizeName(candidate));

    return candidate;
  }
}


/* =========================================================
   10. ATHLETE ATTRIBUTE ENGINE
========================================================= */

export class RosterAttributeEngine {

  calculateOverall(attributes = {}) {

    let total = 0;

    ATTRIBUTE_KEYS.forEach((key, index) => {

      total += finite(attributes[key], 50) *

        ATTRIBUTE_WEIGHTS[index];
    });

    return integer(total, 30, 99);
  }

  normalize(attributes = {}, fallback = 50) {

    return Object.fromEntries(

      ATTRIBUTE_KEYS.map(key => [

        key,

        integer(

          finite(attributes[key], fallback),

          ROSTER_CONFIG.minimumAttribute,

          ROSTER_CONFIG.maximumAttribute
        )

      ])
    );
  }

  generate(options = {}) {

    const random = createRandom(

      `${options.id}:attributes`
    );

    const age = finite(options.age, 16);

    const country = normalizeCountry(options.country);

    const group = getCareerAgeGroup(age);

    const nationalRating =

      CAREER_COUNTRIES[country]?.gameLeagueRating || 72;

    const style = ROSTER_STYLES[options.style] ||

      ROSTER_STYLES.allRounder;

    let base =

      group === 'youth'

        ? 46

        : group === 'junior'

          ? 60

          : 72;

    const countryFactor =

      (nationalRating - 75) * 0.25;

    base += countryFactor;

    base += random() * 12 - 6;

    if (group === 'senior') {

      base -= Math.max(0, age - 34) * 0.8;
    }

    if (options.star) {

      base = finite(options.starRating, 94);
    }

    const attributes = {};

    for (const key of ATTRIBUTE_KEYS) {

      const variation = random() * 10 - 5;

      attributes[key] = integer(

        base +

        variation +

        finite(style.bonuses[key]),

        30,

        99
      );
    }

    return attributes;
  }

  calculatePotential(athlete, random = Math.random) {

    const age = athlete.age;

    let growthRoom =

      age <= 15

        ? 12 + random() * 26

        : age <= 20

          ? 8 + random() * 19

          : age <= 26

            ? 3 + random() * 11

            : random() * 5;

    return integer(

      athlete.overall + growthRoom,

      athlete.overall,

      99
    );
  }

  getRadarData(athlete) {

    return [

      { name: '스피드', value: athlete.attributes.speed },

      { name: '지구력', value: athlete.attributes.endurance },

      { name: '스키 기술', value: athlete.attributes.technique },

      { name: '경기 운영', value: athlete.attributes.raceIntelligence },

      { name: '안정성', value: athlete.attributes.consistency },

      { name: '환경 적응', value: athlete.attributes.adaptability }

    ];
  }
}


/* =========================================================
   11. CAREER STATISTICS
========================================================= */

const STAT_KEYS = [

  'starts',

  'finishes',

  'wins',

  'podiums',

  'gold',

  'silver',

  'bronze',

  'domesticWins',

  'internationalWins',

  'worldCupWins',

  'worldTitles',

  'winterTitles',

  'points'

];


const SEASON_STAT_KEYS = [

  'starts',

  'wins',

  'podiums',

  'domesticPoints',

  'internationalPoints',

  'worldPoints',

  'selectionRank'

];


function createStatistics() {

  return Object.fromEntries(

    STAT_KEYS.map(key => [key, 0])
  );
}

function createSeasonStatistics() {

  return {

    starts: 0,

    wins: 0,

    podiums: 0,

    domesticPoints: 0,

    internationalPoints: 0,

    worldPoints: 0,

    selectionRank: null

  };
}


/* =========================================================
   12. ATHLETE FACTORY
========================================================= */

export class RosterAthleteFactory {

  constructor(manager) {

    this.manager = manager;

    this.names = new RosterNameEngine();

    this.attributes = new RosterAttributeEngine();
  }

  create(options = {}, usedNames = this.manager.usedNames) {

    const year = normalizeYear(

      options.year || this.manager.year
    );

    const country = normalizeCountry(options.country);

    const gender = normalizeGender(options.gender);

    const age = integer(options.age ?? 13, 13, 45);

    const id = text(

      options.id || makeId('bwp-athlete'),

      150
    );

    const random = createRandom(`${id}:profile`);

    const styles = Object.keys(ROSTER_STYLES);

    const personalities = Object.keys(ROSTER_PERSONALITIES);

    const style = own(ROSTER_STYLES, options.style)

      ? options.style

      : choose(styles, random);

    let name = text(options.name, 80);

    if (!name || usedNames.has(normalizeName(name))) {

      name = this.names.generate(

        country,

        gender,

        id,

        usedNames
      );

    } else {

      usedNames.add(normalizeName(name));
    }

    const attributes = options.attributes

      ? this.attributes.normalize(

          options.attributes,

          finite(options.overall, 60)
        )

      : this.attributes.generate({

          id,

          age,

          country,

          style,

          star: Boolean(options.star),

          starRating: options.starRating

        });

    const overall = this.attributes.calculateOverall(

      attributes
    );

    const nation = CAREER_COUNTRIES[country];

    const teamIndex = 1 + Math.floor(random() * 4);

    const peakAge = 25 + Math.floor(random() * 5);

    const retirementAge = 35 + Math.floor(random() * 11);

    const athlete = {

      id,

      name,

      country,

      gender,

      age,

      birthYear: year - age,

      debutYear: year - Math.max(0, age - 13),

      ageGroup: getCareerAgeGroup(age),

      team: text(

        options.team ||

        `${nation.name} BWP 스포츠클럽 ${teamIndex}`,

        100
      ),

      tier: 'club',

      style,

      personality: own(ROSTER_PERSONALITIES, options.personality)

        ? options.personality

        : choose(personalities, random),

      attributes,

      overall,

      peakOverall: overall,

      potential: 0,

      peakAge,

      retirementAge,

      form: integer(70 + random() * 25, 0, 100),

      confidence: integer(55 + random() * 40, 0, 100),

      appearanceSeed: hash(`${id}:appearance`),

      source: options.source || 'generated',

      star: Boolean(options.star),

      retired: false,

      retirementYear: null,

      retirementReason: null,

      contract: null,

      statistics: createStatistics(),

      seasonStatistics: createSeasonStatistics(),

      lastSeason: null,

      createdYear: year,

      fictional: true

    };

    athlete.potential = Number.isFinite(options.potential)

      ? integer(options.potential, overall, 99)

      : this.attributes.calculatePotential(athlete, random);

    return athlete;
  }
}


/* =========================================================
   13. ORIGINAL VIRTUAL BRAND CONTRACT ENGINE
========================================================= */

export class RosterContractEngine {

  constructor(manager) {

    this.manager = manager;
  }

  isValidBrand(brand) {

    return SEASON_BRANDS.includes(

      String(brand || '').toUpperCase()
    );
  }

  getContractTier(athlete) {

    if (athlete.overall >= 97) return 'LEGEND';

    if (athlete.overall >= 93) return 'SIGNATURE';

    if (athlete.overall >= 87) return 'ELITE';

    if (athlete.overall >= 78) return 'PRO';

    return 'DEVELOPMENT';
  }

  createContract(athlete, year, options = {}) {

    if (

      athlete.retired ||

      athlete.ageGroup !== 'senior' ||

      athlete.source === 'race-ai'

    ) return null;

    const random = createRandom(

      `${athlete.id}:${year}:contract`
    );

    const brand = this.isValidBrand(options.brand)

      ? String(options.brand).toUpperCase()

      : choose(SEASON_BRANDS, random);

    const duration = integer(

      options.duration ?? 1 + Math.floor(random() * 3),

      1,

      5
    );

    return {

      brand,

      tier: this.getContractTier(athlete),

      startYear: year,

      endYear: year + duration,

      duration,

      currency: 'BWP',

      virtual: true
    };
  }

  getContract(athlete) {

    if (!athlete) return null;

    if (athlete.source === 'race-ai') {

      const ai = this.manager.getRaceAI();

      const contracts = safeCall(

        ai?.getAthleteContracts?.bind(ai),

        athlete.id
      );

      const valid = Array.isArray(contracts)

        ? contracts.filter(row => this.isValidBrand(row.brand))

        : this.isValidBrand(contracts?.brand)

          ? [contracts]

          : [];

      return copy(valid);
    }

    return athlete.contract ? [copy(athlete.contract)] : [];
  }

  updateAnnualContract(athlete, year) {

    if (

      athlete.source === 'race-ai' ||

      athlete.retired ||

      athlete.ageGroup !== 'senior'

    ) return;

    const previous = athlete.contract;

    if (previous && previous.endYear > year) {

      return;
    }

    const random = createRandom(

      `${athlete.id}:${year}:renewal`
    );

    if (

      athlete.overall < 68 &&

      random() < 0.50

    ) {

      athlete.contract = null;

      return;
    }

    const renew = previous && random() < 0.65;

    athlete.contract = this.createContract(

      athlete,

      year,

      {

        brand: renew ? previous.brand : null

      }
    );

    if (previous?.brand !== athlete.contract?.brand) {

      this.manager.recordTransfer({

        type: 'brand-transfer',

        athleteId: athlete.id,

        athleteName: athlete.name,

        from: previous?.brand || null,

        to: athlete.contract?.brand || null,

        year,

        virtual: true
      });
    }
  }
}


/* =========================================================
   14. ATHLETE DEVELOPMENT ENGINE
========================================================= */

export class RosterDevelopmentEngine {

  constructor(manager) {

    this.manager = manager;
  }

  advanceAthlete(athlete, year) {

    if (

      athlete.retired ||

      athlete.source === 'race-ai'

    ) return null;

    const random = createRandom(

      `${athlete.id}:${year}:development`
    );

    const previousOverall = athlete.overall;

    const previousAge = athlete.age;

    const previousGroup = athlete.ageGroup;

    athlete.lastSeason = {

      year: year - 1,

      overall: athlete.overall,

      ...copy(athlete.seasonStatistics)

    };

    athlete.seasonStatistics = createSeasonStatistics();

    athlete.age = year - athlete.birthYear;

    athlete.ageGroup = getCareerAgeGroup(athlete.age);

    if (athlete.age >= athlete.retirementAge) {

      return {

        retired: true,

        athleteId: athlete.id,

        previousOverall,

        previousAge

      };
    }

    const room = Math.max(

      0,

      athlete.potential - athlete.overall
    );

    let growth;

    if (athlete.age <= 17) {

      growth = 1 + random() * 3.5;

    } else if (athlete.age <= 21) {

      growth = 0.8 + random() * 2.8;

    } else if (athlete.age < athlete.peakAge) {

      growth = random() * 2;

    } else if (athlete.age <= athlete.peakAge + 3) {

      growth = random() * 1.6 - 0.8;

    } else {

      growth = -0.5 -

        random() * (

          1.5 + Math.max(0, athlete.age - 34) * 0.25
        );
    }

    if (growth > 0) {

      growth = Math.min(growth, room);
    }

    for (const key of ATTRIBUTE_KEYS) {

      const variation = random() * 1.2 - 0.6;

      athlete.attributes[key] = integer(

        athlete.attributes[key] + growth + variation,

        30,

        99
      );
    }

    const attributeEngine = this.manager.factory.attributes;

    let overall = attributeEngine.calculateOverall(

      athlete.attributes
    );

    if (overall > athlete.potential) {

      const reduction = overall - athlete.potential;

      for (const key of ATTRIBUTE_KEYS) {

        athlete.attributes[key] = integer(

          athlete.attributes[key] - reduction,

          30,

          99
        );
      }

      overall = attributeEngine.calculateOverall(

        athlete.attributes
      );
    }

    athlete.overall = overall;

    athlete.peakOverall = Math.max(

      athlete.peakOverall,

      athlete.overall
    );

    athlete.form = integer(

      65 + random() * 30,

      0,

      100
    );

    athlete.confidence = integer(

      athlete.confidence * 0.75 +

      (50 + random() * 45) * 0.25,

      0,

      100
    );

    athlete.star = athlete.overall >= 93;

    if (previousGroup !== athlete.ageGroup) {

      athlete.tier = 'club';
    }

    this.manager.contracts.updateAnnualContract(

      athlete,

      year
    );

    return {

      athleteId: athlete.id,

      previousOverall,

      overall: athlete.overall,

      change: athlete.overall - previousOverall,

      previousAge,

      age: athlete.age,

      groupChanged: previousGroup !== athlete.ageGroup,

      retired: false

    };
  }
}


/* =========================================================
   15. MAIN ROSTER CONTROLLER
========================================================= */

export class BWPRoster {

  constructor(options = {}) {

    this.api = options.api || null;

    this.career = options.career || null;

    this.season = options.season || null;

    this.race = options.race || null;

    this.raceAI = options.raceAI || null;

    this.rules = options.rules || null;

    this.life = options.life || null;

    this.saveManager = options.saveManager || null;

    this.slotId = options.slotId || null;

    this.saveAdapter = options.saveAdapter || null;

    this.autoSave = options.autoSave !== false;

    this.year = normalizeYear(

      options.year ||

      this.career?.profile?.currentYear ||

      this.season?.dateEngine?.year ||

      ROSTER_CONFIG.defaultYear
    );

    this.ownerId = this.career?.profile?.id || null;

    this.active = new Map();

    this.retired = new Map();

    this.index = new Map();

    this.usedNames = new Set();

    this.scoutingList = new Map();

    this.transferHistory = [];

    this.seasonHistory = [];

    this.news = [];

    this.processedEvents = new Set();

    this.selectionSnapshots = new Map();

    this.totalGenerated = 0;

    this.factory = new RosterAthleteFactory(this);

    this.contracts = new RosterContractEngine(this);

    this.development = new RosterDevelopmentEngine(this);

    this.connections = [];

    this.saveRevision = 0;

    this.savedRevision = 0;

    this.saveTimer = null;

    this.savePromise = null;

    this.lastSaveError = null;

    this.lastError = null;

    this.initialized = false;

    this.disposed = false;

    this.advancing = false;

    this.abortController = new AbortController();

    this.populateInitialRoster();
  }

  initialize() {

    if (this.initialized || this.disposed) {

      return this;
    }

    this.connectModules();

    if (typeof document !== 'undefined') {

      const signal = this.abortController.signal;

      document.addEventListener(

        'bwp:career:career-created',

        () => this.ensureOwner(),

        { signal }
      );

      document.addEventListener(

        'bwp:career:career-restored',

        () => this.ensureOwner(),

        { signal }
      );
    }

    this.initialized = true;

    return this;
  }

  getRaceAI() {

    return this.career?.race?.raceAI ||

      this.race?.raceAI ||

      this.career?.raceAI ||

      this.season?.getRaceAI?.() ||

      this.raceAI ||

      null;
  }

  getRace() {

    return this.career?.race || this.race;
  }

  isRaceActive() {

    return Boolean(

      this.getRace()?.isActive?.() ||

      this.career?.activeCompetition
    );
  }

  ensureOwner() {

    const profile = this.career?.profile;

    if (!profile) return false;

    if (this.ownerId === profile.id) return true;

    if (this.savePromise) return false;

    this.ownerId = profile.id;

    this.year = normalizeYear(profile.currentYear);

    this.populateInitialRoster();

    this.markDirty();

    return true;
  }


  /* =======================================================
     16. DATA INDEXES
  ======================================================= */

  rebuildIndexes() {

    this.index.clear();

    this.usedNames.clear();

    for (const athlete of this.active.values()) {

      const key = countryGroupKey(

        athlete.country,

        athlete.gender,

        athlete.ageGroup
      );

      if (!this.index.has(key)) {

        this.index.set(key, new Set());
      }

      this.index.get(key).add(athlete.id);

      this.usedNames.add(normalizeName(athlete.name));
    }

    for (const athlete of this.retired.values()) {

      this.usedNames.add(normalizeName(athlete.name));
    }
  }

  registerAthlete(athlete) {

    if (

      !athlete?.id ||

      this.active.has(athlete.id) ||

      this.retired.has(athlete.id) ||

      this.active.size >= ROSTER_CONFIG.maximumActiveAthletes

    ) return false;

    this.active.set(athlete.id, athlete);

    const key = countryGroupKey(

      athlete.country,

      athlete.gender,

      athlete.ageGroup
    );

    if (!this.index.has(key)) {

      this.index.set(key, new Set());
    }

    this.index.get(key).add(athlete.id);

    this.usedNames.add(normalizeName(athlete.name));

    this.totalGenerated++;

    return true;
  }


  /* =======================================================
     17. EXISTING RACE-AI DATABASE CONNECTION

     Preserve the existing fictional AI athlete IDs.
  ======================================================= */

  getNativeAthletes() {

    const ai = this.getRaceAI();

    const result = safeCall(

      ai?.getAthletes?.bind(ai),

      {}
    );

    if (!Array.isArray(result)) return [];

    return result.filter(row =>

      row?.id &&

      own(ROSTER_COUNTRY_POPULATION, row.country)
    );
  }

  createNativeAthlete(row) {

    const age = integer(row.age ?? 24, 13, 45);

    const attributes = row.attributes?.values ||

      row.attributes ||

      {};

    const athlete = this.factory.create({

      id: row.id,

      name: row.name,

      country: row.country,

      gender: row.gender,

      age,

      team: row.team,

      style: row.style,

      personality: row.personality,

      attributes,

      overall: finite(

        attributes.overall ??

        row.overall ??

        row.rating,

        75
      ),

      potential: finite(

        attributes.potential ?? row.potential,

        90
      ),

      source: 'race-ai',

      year: this.year,

      star: Boolean(row.star)

    });

    athlete.overall = integer(

      attributes.overall ??

      row.overall ??

      row.rating ??

      athlete.overall,

      30,

      99
    );

    athlete.potential = Math.max(

      athlete.overall,

      athlete.potential
    );

    athlete.peakOverall = athlete.overall;

    return athlete;
  }


  /* =======================================================
     18. EXACT INITIAL 3,600 ATHLETES
  ======================================================= */

  populateInitialRoster() {

    clearTimeout(this.saveTimer);

    this.saveTimer = null;

    this.active.clear();

    this.retired.clear();

    this.index.clear();

    this.usedNames.clear();

    this.scoutingList.clear();

    this.processedEvents.clear();

    this.selectionSnapshots.clear();

    this.transferHistory = [];

    this.seasonHistory = [];

    this.news = [];

    this.totalGenerated = 0;

    const populationPlan = createPopulationPlan();

    const existing = this.getNativeAthletes().filter(

      row => !row.retired
    );

    const existingIds = new Set();

    const starCountries = new Set([

      'NOR',

      'FRA',

      'GER',

      'SWE',

      'ITA',

      'FIN',

      'AUT'

    ]);

    for (const nation of populationPlan) {

      for (const gender of ROSTER_GENDERS) {

        for (const group of Object.keys(ROSTER_AGE_GROUPS)) {

          const target = nation[gender][group];

          const candidates = existing.filter(row =>

            row.country === nation.country &&

            normalizeGender(row.gender) === gender &&

            getCareerAgeGroup(finite(row.age, 24)) === group &&

            !existingIds.has(row.id)
          );

          candidates.sort((a, b) =>

            finite(b.attributes?.overall ?? b.overall) -

            finite(a.attributes?.overall ?? a.overall)
          );

          let count = 0;

          for (const source of candidates.slice(0, target)) {

            const athlete = this.createNativeAthlete(source);

            if (this.registerAthlete(athlete)) {

              existingIds.add(source.id);

              count++;
            }
          }

          const ageRange = ROSTER_AGE_GROUPS[group];

          for (let index = count; index < target; index++) {

            const id =

              `bwp-base-${nation.country}-${gender}-${group}-${index + 1}`;

            const random = createRandom(id);

            const age =

              ageRange.minimum +

              Math.floor(

                random() *

                (ageRange.maximum - ageRange.minimum + 1)
              );

            const isStar =

              group === 'senior' &&

              index < 2 &&

              starCountries.has(nation.country);

            const athlete = this.factory.create({

              id,

              country: nation.country,

              gender,

              age,

              year: this.year,

              star: isStar,

              starRating: 91 + random() * 7

            });

            this.registerAthlete(athlete);

            if (

              athlete.ageGroup === 'senior' &&

              athlete.overall >= 70

            ) {

              athlete.contract = this.contracts.createContract(

                athlete,

                this.year
              );
            }
          }
        }
      }
    }

    this.rebuildIndexes();

    if (this.active.size !== ROSTER_CONFIG.initialAthletes) {

      throw new Error(

        `Invalid initial population: ${this.active.size}`
      );
    }

    this.addNews(

      '세계 선수 데이터베이스 생성',

      `${this.active.size.toLocaleString()}명의 가상 선수가 등록되었습니다.`
    );

    return this.active.size;
  }


  /* =======================================================
     19. NATIVE AI ANNUAL SYNCHRONIZATION
  ======================================================= */

  syncNativeAthletes() {

    const source = this.getNativeAthletes();

    const newcomers = [];

    const retirements = [];

    for (const row of source) {

      const current = this.active.get(row.id);

      if (row.retired) {

        if (current) {

          const retired = this.retireAthlete(

            row.id,

            {

              confirmed: true,

              internal: true,

              reason: 'race-ai-retirement'

            }
          );

          if (retired) retirements.push(row.id);
        }

        continue;
      }

      if (this.retired.has(row.id)) continue;

      if (!current) {

        const athlete = this.createNativeAthlete(row);

        if (this.registerAthlete(athlete)) {

          newcomers.push(athlete.id);
        }

        continue;
      }

      if (current.source !== 'race-ai') continue;

      current.age = integer(row.age ?? current.age, 13, 45);

      current.birthYear = this.year - current.age;

      current.ageGroup = getCareerAgeGroup(current.age);

      const values = row.attributes?.values ||

        row.attributes ||

        {};

      current.attributes = this.factory.attributes.normalize(

        values,

        current.overall
      );

      current.overall = integer(

        values.overall ??

        row.overall ??

        row.rating ??

        this.factory.attributes.calculateOverall(current.attributes),

        30,

        99
      );

      current.potential = integer(

        values.potential ??

        row.potential ??

        current.potential,

        current.overall,

        99
      );

      current.peakOverall = Math.max(

        current.peakOverall,

        current.overall
      );

      current.star = Boolean(row.star) ||

        current.overall >= 93;

      current.form = integer(

        finite(row.form, current.form),

        0,

        100
      );

      current.confidence = integer(

        finite(row.confidence, current.confidence),

        0,

        100
      );

      current.lastSeason = {

        year: this.year - 1,

        ...copy(current.seasonStatistics)

      };

      current.seasonStatistics = createSeasonStatistics();
    }

    this.rebuildIndexes();

    return {

      newcomers,

      retirements
    };
  }


  /* =======================================================
     20. ATHLETE PUBLIC PROFILE
  ======================================================= */

  getAthlete(id, options = {}) {

    const athlete = this.active.get(String(id)) ||

      this.retired.get(String(id));

    if (!athlete) return null;

    const grade = getGrade(athlete.overall);

    return {

      ...copy(athlete),

      ovr: athlete.overall,

      pot: athlete.potential,

      grade: grade.id,

      gradeName: grade.label,

      countryName:

        CAREER_COUNTRIES[athlete.country]?.name ||

        athlete.country,

      ageGroupName:

        ROSTER_AGE_GROUPS[athlete.ageGroup]?.label,

      styleName:

        ROSTER_STYLES[athlete.style]?.label ||

        athlete.style,

      personalityName:

        ROSTER_PERSONALITIES[athlete.personality] ||

        athlete.personality,

      potentialGrowth:

        athlete.potential - athlete.overall,

      contracts:

        options.includeContracts === false

          ? undefined

          : this.contracts.getContract(athlete)

    };
  }

  getAthleteSummary(athlete) {

    if (!athlete) return null;

    return {

      id: athlete.id,

      name: athlete.name,

      country: athlete.country,

      gender: athlete.gender,

      age: athlete.age,

      ageGroup: athlete.ageGroup,

      team: athlete.team,

      style: athlete.style,

      overall: athlete.overall,

      potential: athlete.potential,

      peakOverall: athlete.peakOverall,

      form: athlete.form,

      star: athlete.star,

      retired: athlete.retired,

      grade: getGrade(athlete.overall).id,

      source: athlete.source,

      fictional: true

    };
  }


  /* =======================================================
     21. INDEXED SEARCH ENGINE
  ======================================================= */

  getIndexedAthletes(country, gender, group) {

    const key = countryGroupKey(

      country,

      gender,

      group
    );

    const ids = this.index.get(key);

    if (!ids) return [];

    return [...ids]

      .map(id => this.active.get(id))

      .filter(Boolean);
  }

  searchAthletes(filters = {}) {

    let candidates;

    if (

      filters.country &&

      filters.gender &&

      filters.ageGroup &&

      filters.status !== 'retired' &&

      filters.status !== 'all'

    ) {

      candidates = this.getIndexedAthletes(

        filters.country,

        normalizeGender(filters.gender),

        normalizeGroup(filters.ageGroup)
      );

    } else if (filters.status === 'retired') {

      candidates = [...this.retired.values()];

    } else if (filters.status === 'all') {

      candidates = [

        ...this.active.values(),

        ...this.retired.values()

      ];

    } else {

      candidates = [...this.active.values()];
    }

    const query = normalizeName(filters.query);

    const rows = candidates.filter(athlete => {

      if (

        filters.country &&

        athlete.country !== filters.country

      ) return false;

      if (

        filters.gender &&

        athlete.gender !== normalizeGender(filters.gender)

      ) return false;

      if (

        filters.ageGroup &&

        athlete.ageGroup !== filters.ageGroup

      ) return false;

      if (

        filters.minimumAge != null &&

        athlete.age < Number(filters.minimumAge)

      ) return false;

      if (

        filters.maximumAge != null &&

        athlete.age > Number(filters.maximumAge)

      ) return false;

      if (

        filters.minimumOverall != null &&

        athlete.overall < Number(filters.minimumOverall)

      ) return false;

      if (

        filters.minimumPotential != null &&

        athlete.potential < Number(filters.minimumPotential)

      ) return false;

      if (

        filters.style &&

        athlete.style !== filters.style

      ) return false;

      if (

        filters.team &&

        athlete.team !== filters.team

      ) return false;

      if (

        filters.starsOnly &&

        !athlete.star

      ) return false;

      if (query) {

        const haystack = normalizeName(

          [

            athlete.name,

            athlete.country,

            athlete.team,

            athlete.id

          ].join(' ')
        );

        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    const sortFields = [

      'overall',

      'potential',

      'age',

      'name',

      'form',

      'peakOverall'

    ];

    const sort = sortFields.includes(filters.sort)

      ? filters.sort

      : 'overall';

    const direction = filters.order === 'asc' ? 1 : -1;

    rows.sort((a, b) => {

      const result = sort === 'name'

        ? a.name.localeCompare(b.name)

        : finite(a[sort]) - finite(b[sort]);

      return result * direction ||

        a.id.localeCompare(b.id);
    });

    const pageSize = integer(

      filters.pageSize ?? 50,

      1,

      ROSTER_CONFIG.maximumSearchResults
    );

    const pageCount = Math.max(

      1,

      Math.ceil(rows.length / pageSize)
    );

    const page = integer(filters.page ?? 1, 1, pageCount);

    const start = (page - 1) * pageSize;

    return {

      total: rows.length,

      page,

      pageSize,

      pageCount,

      rows: rows.slice(start, start + pageSize)

        .map(athlete => this.getAthleteSummary(athlete))

    };
  }

  getNationalRoster(country, options = {}) {

    return this.searchAthletes({

      ...options,

      country: normalizeCountry(country)

    });
  }

  getWorldStars(options = {}) {

    return this.searchAthletes({

      ...options,

      ageGroup: 'senior',

      minimumOverall: options.minimumOverall ?? 89,

      sort: 'overall',

      order: 'desc'

    });
  }


  /* =======================================================
     22. ATHLETE COMPARISON
  ======================================================= */

  compareAthletes(firstId, secondId) {

    const first = this.getAthlete(firstId);

    const second = this.getAthlete(secondId);

    if (!first || !second) return null;

    const attributes = ATTRIBUTE_KEYS.map(key => ({

      key,

      name: ROSTER_ATTRIBUTES[key],

      athleteA: first.attributes[key],

      athleteB: second.attributes[key],

      difference:

        first.attributes[key] - second.attributes[key],

      advantage:

        first.attributes[key] === second.attributes[key]

          ? 'equal'

          : first.attributes[key] > second.attributes[key]

            ? first.id

            : second.id

    }));

    return {

      athleteA: first,

      athleteB: second,

      overallDifference:

        first.overall - second.overall,

      potentialDifference:

        first.potential - second.potential,

      attributes,

      radar: {

        athleteA: this.factory.attributes.getRadarData(first),

        athleteB: this.factory.attributes.getRadarData(second)

      },

      fictional: true

    };
  }


  /* =======================================================
     23. NATIONAL TEAM SELECTION
  ======================================================= */

  getSelectionScore(athlete) {

    const stats = athlete.seasonStatistics;

    return (

      athlete.overall * 0.72 +

      athlete.form * 0.08 +

      athlete.attributes.consistency * 0.10 +

      Math.min(10, stats.domesticPoints / 45) +

      Math.min(5, stats.internationalPoints / 60) +

      (

        Number.isInteger(stats.selectionRank)

          ? Math.max(0, 6 - stats.selectionRank)

          : 0
      )
    );
  }

  getNationalTeam(country, options = {}) {

    const nation = normalizeCountry(country);

    const gender = normalizeGender(options.gender);

    const group = normalizeGroup(options.ageGroup);

    const key = countryGroupKey(nation, gender, group);

    const snapshot = this.selectionSnapshots.get(key);

    if (snapshot && options.provisional !== true) {

      return this.materializeSelection(snapshot);
    }

    const candidates = this.getIndexedAthletes(

      nation,

      gender,

      group
    ).sort((a, b) =>

      this.getSelectionScore(b) -

      this.getSelectionScore(a) ||

      b.overall - a.overall
    );

    const quota = safeCall(

      this.rules?.quotas?.getQuota?.bind(this.rules.quotas),

      nation,

      {

        level:

          group === 'senior'

            ? 'worldCup'

            : group === 'junior'

              ? 'juniorCup'

              : 'continental',

        format: 'sprint'

      }
    );

    const nationalCount = integer(

      finite(quota, 4),

      1,

      8
    );

    const developmentCount = group === 'senior' ? 6 : 8;

    const profile = this.career?.profile;

    const playerMatches =

      profile &&

      !profile.retired &&

      profile.country === nation &&

      profile.gender === gender &&

      getCareerAgeGroup(profile.age) === group;

    const playerTier = CAREER_TIERS[profile?.tier]?.order ?? 0;

    const requiredTier =

      group === 'youth'

        ? 2

        : group === 'junior'

          ? 3

          : 5;

    const playerSelected = Boolean(

      playerMatches &&

      playerTier >= requiredTier
    );

    const playerDevelopment = Boolean(

      playerMatches &&

      group === 'senior' &&

      playerTier === 4
    );

    const nationalSlots = Math.max(

      0,

      nationalCount - Number(playerSelected)
    );

    const developmentSlots = Math.max(

      0,

      developmentCount - Number(playerDevelopment)
    );

    const selected = candidates.slice(0, nationalSlots);

    const development = candidates.slice(

      nationalSlots,

      nationalSlots + developmentSlots
    );

    return {

      country: nation,

      gender,

      ageGroup: group,

      season: this.year,

      provisional: true,

      nationalTeam:

        selected.map(athlete => this.getAthleteSummary(athlete)),

      developmentTeam:

        development.map(athlete => this.getAthleteSummary(athlete)),

      player:

        playerSelected || playerDevelopment

          ? this.career.getProfile()

          : null,

      playerSelected,

      playerDevelopment,

      quota: nationalCount,

      gameRules: true

    };
  }

  finalizeNationalSelections(options = {}) {

    if (

      options.confirmed !== true ||

      this.isRaceActive()

    ) return false;

    const window = this.season?.selection?.getWindow?.();

    if (window && !window.open) return false;

    for (const country of Object.keys(ROSTER_COUNTRY_POPULATION)) {

      for (const gender of ROSTER_GENDERS) {

        for (const group of Object.keys(ROSTER_AGE_GROUPS)) {

          const selection = this.getNationalTeam(

            country,

            {

              gender,

              ageGroup: group,

              provisional: true

            }
          );

          const key = countryGroupKey(country, gender, group);

          this.selectionSnapshots.set(key, {

            country,

            gender,

            ageGroup: group,

            season: this.year,

            nationalIds:

              selection.nationalTeam.map(row => row.id),

            developmentIds:

              selection.developmentTeam.map(row => row.id),

            playerSelected: selection.playerSelected,

            playerDevelopment: selection.playerDevelopment,

            quota: selection.quota

          });
        }
      }
    }

    this.markDirty();

    this.emit('national-teams-selected', {

      season: this.year,

      teams: this.selectionSnapshots.size
    });

    return true;
  }

  materializeSelection(snapshot) {

    return {

      ...copy(snapshot),

      provisional: false,

      nationalTeam: snapshot.nationalIds

        .map(id => this.active.get(id))

        .filter(Boolean)

        .map(row => this.getAthleteSummary(row)),

      developmentTeam: snapshot.developmentIds

        .map(id => this.active.get(id))

        .filter(Boolean)

        .map(row => this.getAthleteSummary(row)),

      gameRules: true

    };
  }


  /* =======================================================
     24. EVENT ATHLETE POOL
  ======================================================= */

  getCountryPool(country, gender, group) {

    return this.getIndexedAthletes(

      normalizeCountry(country),

      normalizeGender(gender),

      normalizeGroup(group)

    ).map(athlete => ({

      id: athlete.id,

      name: athlete.name,

      country: athlete.country,

      gender: athlete.gender,

      age: athlete.age,

      rating: athlete.overall,

      overall: athlete.overall,

      potential: athlete.potential,

      generated: athlete.source === 'generated',

      fictional: true

    }));
  }

  getEventQuota(country, event) {

    if (event.domestic) {

      return country === event.country ? 48 : 0;
    }

    const quota = safeCall(

      this.rules?.quotas?.getQuota?.bind(this.rules.quotas),

      country,

      event
    );

    if (Number.isFinite(quota)) {

      return Math.max(0, quota);
    }

    return 4;
  }

  createRaceRoster(event = {}, maximum = 24, options = {}) {

    const gender = normalizeGender(event.gender);

    const group = normalizeGroup(event.ageGroup);

    const random = createRandom(

      `${event.key || event.id || this.year}:roster`
    );

    const max = integer(

      maximum,

      1,

      ROSTER_CONFIG.maximumRaceParticipants
    );

    let countries = Object.keys(ROSTER_COUNTRY_POPULATION);

    if (event.domestic) {

      countries = [normalizeCountry(event.country)];

    } else if (event.continent) {

      countries = countries.filter(country =>

        CAREER_COUNTRIES[country]?.continent === event.continent
      );
    }

    const player = this.career?.profile;

    const candidatePools = [];

    for (const country of countries) {

      let quota = this.getEventQuota(country, event);

      if (

        options.reservePlayer &&

        player?.country === country

      ) {

        quota--;
      }

      if (quota <= 0) continue;

      const athletes = this.getIndexedAthletes(

        country,

        gender,

        group
      );

      const selected = athletes.filter(

        row => row.id !== player?.id

      ).map(athlete => ({

        athlete,

        score:

          athlete.overall * 0.80 +

          athlete.form * 0.12 +

          random() * 18

      })).sort((a, b) => b.score - a.score);

      candidatePools.push(

        ...selected.slice(0, quota)
      );
    }

    candidatePools.sort((a, b) =>

      b.score - a.score ||

      a.athlete.id.localeCompare(b.athlete.id)
    );

    return candidatePools.slice(0, max).map(({ athlete }) => ({

      id: athlete.id,

      name: athlete.name,

      country: athlete.country,

      gender: athlete.gender,

      age: athlete.age,

      rating: athlete.overall,

      potential: athlete.potential,

      style: athlete.style,

      personality: athlete.personality,

      attributes: copy(athlete.attributes),

      player: false,

      profile: {

        id: athlete.id,

        name: athlete.name,

        country: athlete.country,

        gender: athlete.gender,

        appearanceSeed: athlete.appearanceSeed

      },

      fictional: true

    }));
  }


  /* =======================================================
     25. COMPETITION RECORDS
  ======================================================= */

  recordEventResult(event, result) {

    if (!event || !Array.isArray(result?.rows)) {

      return false;
    }

    if (

      event.season &&

      normalizeYear(event.season) !== this.year

    ) return false;

    const key = String(

      result.eventKey ||

      event.key ||

      result.raceId ||

      event.id ||

      ''
    );

    if (!key || this.processedEvents.has(key)) {

      return false;
    }

    this.processedEvents.add(key);

    const counted = new Set();

    for (const row of result.rows) {

      if (

        row.player ||

        counted.has(row.id)

      ) continue;

      const athlete = this.active.get(row.id);

      if (!athlete) continue;

      counted.add(row.id);

      const stats = athlete.statistics;

      const seasonStats = athlete.seasonStatistics;

      if (row.status !== 'dns') {

        stats.starts++;

        seasonStats.starts++;
      }

      if (

        row.status !== 'finished' ||

        !Number.isInteger(row.rank) ||

        row.rank < 1

      ) continue;

      const rank = row.rank;

      const points = getSeasonPoints(rank);

      stats.finishes++;

      stats.points += points;

      if (event.domestic) {

        seasonStats.domesticPoints += points;

      } else {

        seasonStats.internationalPoints += points;
      }

      if (

        ['worldCup', 'worldChampionship', 'winterGames']

          .includes(event.level)

      ) {

        seasonStats.worldPoints += points;
      }

      if (event.selectionEvent) {

        seasonStats.selectionRank =

          seasonStats.selectionRank == null

            ? rank

            : Math.min(seasonStats.selectionRank, rank);
      }

      if (rank === 1) {

        stats.wins++;

        seasonStats.wins++;

        if (event.domestic) {

          stats.domesticWins++;

        } else {

          stats.internationalWins++;
        }

        if (event.level === 'worldCup') {

          stats.worldCupWins++;
        }

        if (event.level === 'worldChampionship') {

          stats.worldTitles++;
        }

        if (event.level === 'winterGames') {

          stats.winterTitles++;
        }
      }

      if (rank <= 3) {

        stats.podiums++;

        seasonStats.podiums++;

        if (rank === 1) stats.gold++;

        if (rank === 2) stats.silver++;

        if (rank === 3) stats.bronze++;
      }

      athlete.confidence = integer(

        athlete.confidence +

        (

          rank <= 3

            ? 2

            : rank <= 10

              ? 1

              : -1
        ),

        0,

        100
      );
    }

    this.markDirty();

    return true;
  }


  /* =======================================================
     26. SCOUTING ENGINE
  ======================================================= */

  getScoutingReport(id) {

    const athlete = this.getAthlete(id);

    if (!athlete) return null;

    const ranked = Object.entries(athlete.attributes)

      .sort((a, b) => b[1] - a[1]);

    const strengths = ranked.slice(0, 3)

      .map(([key, value]) => ({

        attribute: key,

        name: ROSTER_ATTRIBUTES[key],

        value

      }));

    const developmentAreas = ranked.slice(-3).reverse()

      .map(([key, value]) => ({

        attribute: key,

        name: ROSTER_ATTRIBUTES[key],

        value

      }));

    const scoutScore = integer(

      athlete.overall * 0.40 +

      athlete.potential * 0.45 +

      athlete.attributes.adaptability * 0.15,

      0,

      99
    );

    return {

      athlete,

      scoutScore,

      strengths,

      developmentAreas,

      growthRoom: athlete.potential - athlete.overall,

      estimatedGamePeakAge: athlete.peakAge,

      recommendation:

        athlete.retired

          ? '은퇴 선수'

          : athlete.potential >= 95 && athlete.age <= 21

            ? '최우선 영입 대상'

            : athlete.potential >= 88 && athlete.age <= 23

              ? '우수 유망주'

              : athlete.overall >= 90

                ? '즉시 전력 선수'

                : '지속 관찰 대상',

      shortlisted: this.scoutingList.has(athlete.id),

      fictional: true

    };
  }

  findProspects(options = {}) {

    return this.searchAthletes({

      ...options,

      maximumAge: options.maximumAge ?? 20,

      minimumPotential: options.minimumPotential ?? 85,

      sort: 'potential',

      order: 'desc'

    });
  }

  addScoutTarget(id, note = '') {

    if (

      !this.active.has(id) ||

      this.scoutingList.size >= ROSTER_CONFIG.maximumScoutingList

    ) return false;

    this.scoutingList.set(id, {

      athleteId: id,

      note: text(note, 500),

      addedYear: this.year

    });

    this.markDirty();

    return true;
  }

  removeScoutTarget(id) {

    const removed = this.scoutingList.delete(id);

    if (removed) this.markDirty();

    return removed;
  }

  getScoutingList() {

    return [...this.scoutingList.values()]

      .map(row => ({

        ...copy(row),

        athlete: this.getAthlete(

          row.athleteId,

          { includeContracts: false }

        )

      }));
  }


  /* =======================================================
     27. ROSTER EDITOR

     Generated athletes can be edited locally.
     Existing race-ai athletes remain authoritative
     in their original AI database.
  ======================================================= */

  editAthlete(id, updates = {}) {

    if (this.isRaceActive()) return false;

    const athlete = this.active.get(id);

    if (

      !athlete ||

      athlete.source === 'race-ai'

    ) return false;

    if (updates.name !== undefined) {

      const name = text(updates.name, 80);

      const normalized = normalizeName(name);

      if (

        !name ||

        (

          normalized !== normalizeName(athlete.name) &&

          this.usedNames.has(normalized)
        )

      ) return false;

      this.usedNames.delete(normalizeName(athlete.name));

      athlete.name = name;

      this.usedNames.add(normalized);
    }

    if (updates.attributes) {

      athlete.attributes = this.factory.attributes.normalize({

        ...athlete.attributes,

        ...updates.attributes

      });

      athlete.overall =

        this.factory.attributes.calculateOverall(athlete.attributes);

      athlete.peakOverall = Math.max(

        athlete.peakOverall,

        athlete.overall
      );
    }

    if (updates.potential !== undefined) {

      athlete.potential = integer(

        updates.potential,

        athlete.overall,

        99
      );
    }

    athlete.potential = Math.max(

      athlete.potential,

      athlete.overall
    );

    if (own(ROSTER_STYLES, updates.style)) {

      athlete.style = updates.style;
    }

    if (own(ROSTER_PERSONALITIES, updates.personality)) {

      athlete.personality = updates.personality;
    }

    if (updates.appearanceSeed !== undefined) {

      athlete.appearanceSeed = hash(updates.appearanceSeed);
    }

    athlete.star = athlete.overall >= 93;

    this.markDirty();

    this.emit('athlete-edited', {

      athlete: this.getAthlete(id)
    });

    return this.getAthlete(id);