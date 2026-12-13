
/* =========================================================
   BIATHLON WORLD PRO
   FILE 09 / 37 - core/save.js

   ADVANCED GAME SAVE ENGINE

   INDEXED DB
   MULTIPLE CAREER SLOTS
   AUTOMATIC SAVE
   CAREER DATA
   RACE RECORDS
   EQUIPMENT
   SPONSOR CONTRACTS
   SEASON HISTORY
   BACKUP & RECOVERY

   VERSION: 0.1.0
   EDITION: TEAM BETA
========================================================= */

'use strict';


/* =========================================================
   01. SAVE CONFIGURATION
========================================================= */

export const SAVE_CONFIG = Object.freeze({

  databaseName: 'biathlon-world-pro',

  databaseVersion: 1,

  schemaVersion: 1,

  gameVersion: '0.1.0',

  exportFormat: 'BWP_SAVE',

  slotStore: 'career_slots',

  backupStore: 'career_backups',

  maxBackups: 5,

  maxRaceRecords: 20000,

  maxSaveBytes: 12 * 1024 * 1024,

  autosaveDelay: 1500

});


/* =========================================================
   02. GENERAL UTILITIES
========================================================= */

const timestamp = () => new Date().toISOString();


function createId(prefix = 'bwp') {

  const random = globalThis.crypto?.randomUUID?.()

    || `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return `${prefix}-${random}`;

}


function isObject(value) {

  return (

    value !== null &&

    typeof value === 'object' &&

    !Array.isArray(value)

  );

}


function validateId(id) {

  if (

    typeof id !== 'string' ||

    !/^[a-zA-Z0-9_-]{1,100}$/.test(id)

  ) {

    throw new Error('잘못된 저장 슬롯 ID입니다.');

  }

  return id;

}


function normalizeName(name, fallback = '새 선수 인생') {

  const value = typeof name === 'string'

    ? name.trim().slice(0, 80)

    : '';

  return value || fallback;

}


/* =========================================================
   03. JSON DATA VALIDATION
========================================================= */

function rejectUnsafeKey(key) {

  if (

    key === '__proto__' ||

    key === 'constructor' ||

    key === 'prototype'

  ) {

    throw new Error('지원하지 않는 데이터 속성입니다.');

  }

}


function cloneJSON(value) {

  const json = JSON.stringify(

    value,

    (key, item) => {

      rejectUnsafeKey(key);

      if (

        typeof item === 'number' &&

        !Number.isFinite(item)

      ) {

        throw new Error('잘못된 숫자 데이터입니다.');

      }

      if (

        typeof item === 'function' ||

        typeof item === 'symbol' ||

        typeof item === 'bigint' ||

        typeof item === 'undefined'

      ) {

        throw new Error('JSON으로 저장할 수 없는 데이터입니다.');

      }

      return item;

    }

  );


  if (typeof json !== 'string') {

    throw new Error('저장 데이터가 비어 있습니다.');

  }


  const bytes = new TextEncoder().encode(json).byteLength;


  if (bytes > SAVE_CONFIG.maxSaveBytes) {

    throw new Error('저장 데이터의 최대 용량을 초과했습니다.');

  }


  return JSON.parse(json);

}


/* =========================================================
   04. DEFAULT CAREER DATA

   Shared data structure for future game modules.
========================================================= */

export function createDefaultCareerData(options = {}) {

  const year = Number.isInteger(options.year)

    ? options.year

    : new Date().getFullYear();


  return {

    schemaVersion: SAVE_CONFIG.schemaVersion,

    gameVersion: SAVE_CONFIG.gameVersion,

    mode: options.mode || 'my-career',

    career: {

      athleteId: createId('athlete'),

      name: normalizeName(options.name, 'PLAYER'),

      country: options.country || 'KOR',

      profession: 'athlete',

      team: null,

      level: 1,

      experience: 0,

      overall: 60,

      reputation: 0,

      popularity: 0,

      careerStartYear: year,

      currentYear: year,

      retired: false,

      achievements: [],

      badges: [],

      relationships: []

    },

    economy: {

      currency: 'BWP',

      balance: 10000,

      income: 0,

      expenses: 0,

      transactions: []

    },

    equipment: {

      equipped: {

        skis: null,

        boots: null,

        poles: null,

        bindings: null,

        goggles: null,

        gloves: null,

        raceSuit: null

      },

      inventory: [],

      presets: [],

      collections: []

    },

    sponsors: [],

    sponsorHistory: [],

    seasons: [],

    races: [],

    records: {

      personalBests: {},

      courseRecords: {},

      rankings: [],

      medals: [],

      trophies: [],

      crystalGlobes: [],

      statistics: {}

    },

    team: {

      country: options.country || 'KOR',

      roster: [],

      staff: [],

      budget: 0,

      teamSponsors: [],

      selectionHistory: []

    },

    world: {

      location: 'athlete-village',

      date: `${year}-01-01`,

      time: '08:00',

      weather: 'clear',

      position: {

        x: 0,

        y: 0,

        z: 0

      },

      visitedLocations: [],

      properties: [],

      vehicles: [],

      messages: [],

      activities: []

    },

    calendar: {

      events: [],

      completedEvents: []

    },

    news: [],

    media: {

      interviews: [],

      photos: [],

      replayReferences: []

    },

    legacy: {

      hallOfFame: false,

      museumItems: [],

      careerMilestones: [],

      retirementYear: null,

      professionHistory: []

    },

    progress: {

      tutorials: [],

      unlockedContent: [],

      completedObjectives: []

    },

    activeSession: null,

    extensions: {}

  };

}


/* =========================================================
   05. SAVE SCHEMA VALIDATION
========================================================= */

export function validateSaveData(input) {

  if (!isObject(input)) {

    throw new Error('저장 데이터 형식이 올바르지 않습니다.');

  }


  const data = cloneJSON(input);


  if (

    data.schemaVersion !== undefined &&

    data.schemaVersion !== SAVE_CONFIG.schemaVersion

  ) {

    throw new Error('지원하지 않는 저장 데이터 버전입니다.');

  }


  data.schemaVersion = SAVE_CONFIG.schemaVersion;

  data.gameVersion ||= SAVE_CONFIG.gameVersion;


  const objectFields = [

    'career',

    'economy',

    'equipment',

    'records',

    'team',

    'world',

    'calendar',

    'media',

    'legacy',

    'progress',

    'extensions'

  ];


  for (const key of objectFields) {

    if (data[key] === undefined) {

      data[key] = {};

    }

    if (!isObject(data[key])) {

      throw new Error(`${key} 데이터 형식이 잘못되었습니다.`);

    }

  }


  const arrayFields = [

    'sponsors',

    'sponsorHistory',

    'seasons',

    'races',

    'news'

  ];


  for (const key of arrayFields) {

    if (data[key] === undefined) {

      data[key] = [];

    }

    if (

      !Array.isArray(data[key]) ||

      !data[key].every(isObject)

    ) {

      throw new Error(`${key} 목록 형식이 잘못되었습니다.`);

    }

  }


  if (data.races.length > SAVE_CONFIG.maxRaceRecords) {

    throw new Error('경기 기록 저장 한도를 초과했습니다.');

  }


  return cloneJSON(data);

}


/* =========================================================
   06. INDEXED DB TRANSACTION HELPER
========================================================= */

function runTransaction(db, stores, mode, executor) {

  return new Promise((resolve, reject) => {

    let transaction;

    let result;

    let customError = null;


    try {

      transaction = db.transaction(stores, mode);

    } catch (error) {

      reject(error);

      return;

    }


    const setResult = value => {

      result = value;

    };


    const fail = error => {

      customError = error instanceof Error

        ? error

        : new Error(String(error));


      try {

        transaction.abort();

      } catch {

        reject(customError);

      }

    };


    transaction.oncomplete = () => {

      resolve(result);

    };


    transaction.onabort = () => {

      reject(

        customError ||

        transaction.error ||

        new Error('저장 작업이 중단되었습니다.')

      );

    };


    transaction.onerror = () => {

      // IndexedDB aborts failed transactions automatically.

    };


    const onSuccess = (request, callback) => {

      request.onsuccess = () => {

        try {

          callback(request.result);

        } catch (error) {

          fail(error);

        }

      };

    };


    try {

      executor(

        transaction,

        setResult,

        onSuccess,

        fail

      );

    } catch (error) {

      fail(error);

    }

  });

}


/* =========================================================
   07. SLOT METADATA
========================================================= */

function summarizeSlot(slot) {

  const career = slot.data.career || {};

  return {

    id: slot.id,

    name: slot.name,

    revision: slot.revision,

    createdAt: slot.createdAt,

    updatedAt: slot.updatedAt,

    mode: slot.data.mode || 'my-career',

    athleteName: career.name || 'PLAYER',

    country: career.country || 'KOR',

    profession: career.profession || 'athlete',

    year: career.currentYear || null,

    overall: career.overall ?? null,

    retired: Boolean(career.retired),

    raceCount: slot.data.races?.length || 0

  };

}


/* =========================================================
   08. SAVE MANAGER CLASS
========================================================= */

export class BWPSaveManager {

  constructor(api = null) {

    this.api = api;

    this.db = null;

    this.opening = null;

    this.disposed = false;

    this.initialized = false;

    this.cache = new Map();

    this.queues = new Map();

    this.pending = new Map();

    this.aborter = new AbortController();

    this.lastSaveTime = null;

    this.lastError = null;

    this.saveCount = 0;

  }


  /* =======================================================
     09. INITIALIZATION
  ======================================================= */

  async initialize() {

    if (this.initialized) {

      return this;

    }


    await this.openDatabase();

    await this.listSlots();


    this.bindLifecycle();

    this.initialized = true;


    console.info('[BWP SAVE] IndexedDB initialized.');

    return this;

  }


  /* =======================================================
     10. DATABASE CONNECTION
  ======================================================= */

  async openDatabase() {

    if (this.disposed) {

      throw new Error('저장 엔진이 종료되었습니다.');

    }


    if (this.db) {

      return this.db;

    }


    if (this.opening) {

      return this.opening;

    }


    if (!globalThis.indexedDB) {

      throw new Error('IndexedDB를 지원하지 않는 환경입니다.');

    }


    this.opening = new Promise((resolve, reject) => {

      let settled = false;


      const request = indexedDB.open(

        SAVE_CONFIG.databaseName,

        SAVE_CONFIG.databaseVersion

      );


      const fail = error => {

        if (!settled) {

          settled = true;

          reject(error);

        }

      };


      request.onupgradeneeded = () => {

        const db = request.result;


        if (!db.objectStoreNames.contains(

          SAVE_CONFIG.slotStore

        )) {

          const slots = db.createObjectStore(

            SAVE_CONFIG.slotStore,

            { keyPath: 'id' }

          );


          slots.createIndex(

            'updatedAt',

            'updatedAt',

            { unique: false }

          );

        }


        if (!db.objectStoreNames.contains(

          SAVE_CONFIG.backupStore

        )) {

          const backups = db.createObjectStore(

            SAVE_CONFIG.backupStore,

            { keyPath: ['slotId', 'revision'] }

          );


          backups.createIndex(

            'slotId',

            'slotId',

            { unique: false }

          );

        }

      };


      request.onerror = () => {

        fail(

          request.error ||

          new Error('데이터베이스를 열 수 없습니다.')

        );

      };


      request.onblocked = () => {

        fail(new Error(

          '다른 게임 탭을 닫고 다시 실행해 주세요.'

        ));

      };


      request.onsuccess = () => {

        const db = request.result;


        if (settled || this.disposed) {

          db.close();

          fail(new Error('저장 엔진 연결이 취소되었습니다.'));

          return;

        }


        settled = true;

        this.db = db;


        db.onversionchange = () => {

          db.close();

          this.db = null;

          this.cache.clear();

        };


        db.onclose = () => {

          if (this.db === db) {

            this.db = null;

            this.cache.clear();

          }

        };


        resolve(db);

      };

    });


    try {

      return await this.opening;

    } finally {

      this.opening = null;

    }

  }


  /* =======================================================
     11. EVENT & ERROR REPORTING
  ======================================================= */

  emit(type, detail = {}) {

    if (typeof document !== 'undefined') {

      document.dispatchEvent(

        new CustomEvent(`bwp:save:${type}`, {

          detail

        })

      );

    }

  }


  reportError(error) {

    this.lastError = {

      message: String(error?.message || error),

      time: timestamp()

    };


    console.error('[BWP SAVE]', error);


    this.emit('error', this.lastError);


    this.api?.toast?.(

      '저장에 실패했습니다. 이전 저장 데이터를 확인하세요.',

      'error',

      5000

    );

  }


  /* =======================================================
     12. PER-SLOT WRITE QUEUE

     Prevent overlapping saves within one game instance.
  ======================================================= */

  enqueue(slotId, task) {

    if (this.disposed) {

      return Promise.reject(

        new Error('저장 엔진이 종료되었습니다.')

      );

    }


    const previous = this.queues.get(slotId)

      || Promise.resolve();


    const next = previous

      .catch(() => {})

      .then(task);


    this.queues.set(slotId, next);


    const cleanup = () => {

      if (this.queues.get(slotId) === next) {

        this.queues.delete(slotId);

      }

    };


    next.then(cleanup, cleanup);


    return next;

  }


  /* =======================================================
     13. LIST CAREER SLOTS
  ======================================================= */

  async listSlots() {

    const db = await this.openDatabase();


    const slots = await runTransaction(

      db,

      [SAVE_CONFIG.slotStore],

      'readonly',

      (tx, result, success) => {

        const store = tx.objectStore(

          SAVE_CONFIG.slotStore

        );


        success(store.getAll(), result);

      }

    );


    const summaries = slots

      .map(summarizeSlot)

      .sort((a, b) =>

        b.updatedAt.localeCompare(a.updatedAt)

      );


    this.cache = new Map(

      summaries.map(slot => [slot.id, slot])

    );


    return cloneJSON(summaries);

  }


  /* =======================================================
     14. SYNCHRONOUS SAVE CHECK

     Compatible with main.js hasSave() checks.
  ======================================================= */

  hasSave() {

    return this.cache.size > 0;

  }


  hasSlot(slotId) {

    return this.cache.has(slotId);

  }


  async getLatestSlot() {

    const slots = await this.listSlots();


    if (!slots.length) {

      return null;

    }


    return this.loadSlot(slots[0].id);

  }


  /* =======================================================
     15. LOAD CAREER SLOT
  ======================================================= */

  async loadSlot(slotId) {

    validateId(slotId);


    const db = await this.openDatabase();


    const slot = await runTransaction(

      db,

      [SAVE_CONFIG.slotStore],

      'readonly',

      (tx, result, success) => {

        const store = tx.objectStore(

          SAVE_CONFIG.slotStore

        );


        success(store.get(slotId), result);

      }

    );


    if (!slot) {

      return null;

    }


    slot.data = validateSaveData(slot.data);

    this.cache.set(slotId, summarizeSlot(slot));


    return slot;

  }


  /* =======================================================
     16. ATOMIC SAVE AND AUTOMATIC BACKUP
  ======================================================= */

  async writeSlot(slotId, data, options = {}) {

    validateId(slotId);


    const snapshot = validateSaveData(data);

    const db = await this.openDatabase();


    const slot = await runTransaction(

      db,

      [

        SAVE_CONFIG.slotStore,

        SAVE_CONFIG.backupStore

      ],

      'readwrite',

      (tx, result, success, fail) => {

        const slots = tx.objectStore(

          SAVE_CONFIG.slotStore

        );


        const backups = tx.objectStore(

          SAVE_CONFIG.backupStore

        );


        success(slots.get(slotId), previous => {

          const oldRevision = previous?.revision || 0;


          if (

            options.expectedRevision !== undefined &&

            options.expectedRevision !== oldRevision

          ) {

            fail(new Error(

              '다른 저장 작업이 먼저 실행되었습니다. ' +

              '최신 데이터를 불러온 뒤 다시 시도하세요.'

            ));

            return;

          }


          const currentTime = timestamp();


          /* Save previous revision before overwriting. */

          if (previous) {

            backups.put({

              slotId,

              revision: previous.revision,

              createdAt: currentTime,

              snapshot: previous

            });

          }


          const next = {

            id: slotId,

            name: normalizeName(

              options.name,

              previous?.name ||

                snapshot.career.name ||

                '새 선수 인생'

            ),

            revision: oldRevision + 1,

            createdAt:

              previous?.createdAt || currentTime,

            updatedAt: currentTime,

            data: snapshot

          };


          slots.put(next);


          /* Keep only the latest backup revisions. */

          const index = backups.index('slotId');


          success(index.getAllKeys(slotId), keys => {

            keys.sort((a, b) => a[1] - b[1]);


            while (keys.length > SAVE_CONFIG.maxBackups) {

              backups.delete(keys.shift());

            }


            result(next);

          });

        });

      }

    );


    this.cache.set(slotId, summarizeSlot(slot));

    this.lastSaveTime = slot.updatedAt;

    this.lastError = null;

    this.saveCount++;


    this.emit('complete', {

      slotId,

      revision: slot.revision,

      updatedAt: slot.updatedAt

    });


    this.api?.refreshMenu?.();


    return slot;

  }


  /* =======================================================
     17. CREATE NEW CAREER
  ======================================================= */

  async createSlot(options = {}) {

    const id = validateId(

      options.id || createId('career')

    );


    const data = options.data

      ? validateSaveData(options.data)

      : createDefaultCareerData(options);


    return this.enqueue(id, () =>

      this.writeSlot(id, data, {

        name: options.name,

        expectedRevision: 0

      })

    );

  }


  /* =======================================================
     18. MANUAL SAVE
  ======================================================= */

  async saveSlot(slotId, data, options = {}) {

    validateId(slotId);


    const snapshot = validateSaveData(data);

    const metadata = { ...options };


    this.cancelAutosave(slotId);


    return this.enqueue(slotId, () =>

      this.writeSlot(slotId, snapshot, metadata)

    );

  }


  /* =======================================================
     19. UPDATE EXISTING SAVE
  ======================================================= */

  async updateSlot(slotId, updater) {

    validateId(slotId);


    if (typeof updater !== 'function') {

      throw new Error('저장 업데이트 함수가 필요합니다.');

    }


    /* Queue any outstanding autosave first. */

    await this.flushAutosave(slotId);


    return this.enqueue(slotId, async () => {

      const slot = await this.loadSlot(slotId);


      if (!slot) {

        throw new Error('저장 슬롯을 찾을 수 없습니다.');

      }


      const draft = cloneJSON(slot.data);

      const changed = updater(draft);


      if (changed?.then) {

        throw new Error(

          '저장 업데이트 함수는 동기 함수여야 합니다.'

        );

      }


      const data = changed === undefined

        ? draft

        : changed;


      return this.writeSlot(slotId, data, {

        expectedRevision: slot.revision,

        name: slot.name

      });

    });

  }


  /* =======================================================
     20. AUTOSAVE SCHEDULER
  ======================================================= */

  scheduleAutosave(slotId, data, options = {}) {

    validateId(slotId);


    if (this.disposed) {

      throw new Error('저장 엔진이 종료되었습니다.');

    }


    const snapshot = validateSaveData(data);


    this.cancelAutosave(slotId);


    const delay = Number.isFinite(options.delay)

      ? Math.max(250, Math.min(10000, options.delay))

      : SAVE_CONFIG.autosaveDelay;


    const pending = {

      data: snapshot,

      options: {

        name: options.name,

        expectedRevision: options.expectedRevision

      },

      timer: null

    };


    pending.timer = setTimeout(() => {

      this.flushAutosave(slotId)

        .catch(error => this.reportError(error));

    }, delay);


    this.pending.set(slotId, pending);


    this.emit('scheduled', {

      slotId,

      delay

    });


    return true;

  }


  /* =======================================================
     21. CANCEL PENDING AUTOSAVE
  ======================================================= */

  cancelAutosave(slotId) {

    const pending = this.pending.get(slotId);


    if (!pending) {

      return false;

    }


    clearTimeout(pending.timer);

    this.pending.delete(slotId);


    return true;

  }


  /* =======================================================
     22. FLUSH AUTOSAVE
  ======================================================= */

  async flushAutosave(slotId = null) {

    if (slotId === null) {

      const ids = [...this.pending.keys()];


      return Promise.all(

        ids.map(id => this.flushAutosave(id))

      );

    }


    validateId(slotId);


    const pending = this.pending.get(slotId);


    if (!pending) {

      return this.queues.get(slotId) || null;

    }


    clearTimeout(pending.timer);

    this.pending.delete(slotId);


    return this.enqueue(slotId, () =>

      this.writeSlot(

        slotId,

        pending.data,

        pending.options

      )

    );

  }


  /* =======================================================
     23. ATHLETE CAREER UPDATE
  ======================================================= */

  async updateCareer(slotId, changes) {

    const patch = cloneJSON(changes);


    if (!isObject(patch)) {

      throw new Error('잘못된 선수 정보입니다.');

    }


    return this.updateSlot(slotId, data => {

      data.career = {

        ...data.career,

        ...patch

      };

    });

  }


  /* =======================================================
     24. RACE RECORD MANAGEMENT
  ======================================================= */

  async recordRace(slotId, result) {

    if (!isObject(result)) {

      throw new Error('잘못된 경기 결과입니다.');

    }


    const record = cloneJSON({

      ...result,

      id: result.id || createId('race'),

      recordedAt: timestamp()

    });


    return this.updateSlot(slotId, data => {

      const exists = data.races.some(

        race => race.id === record.id

      );


      if (exists) {

        return;

      }


      if (

        data.races.length >=

        SAVE_CONFIG.maxRaceRecords

      ) {

        throw new Error('경기 기록 저장 한도에 도달했습니다.');

      }


      data.races.push(record);

    });

  }


  async getRaceHistory(slotId, filters = {}) {

    const slot = await this.loadSlot(slotId);


    if (!slot) {

      return [];

    }


    let records = [...slot.data.races];


    if (filters.season !== undefined) {

      records = records.filter(

        record => record.season === filters.season

      );

    }


    if (filters.mode) {

      records = records.filter(

        record => record.mode === filters.mode

      );

    }


    if (filters.venueId) {

      records = records.filter(

        record => record.venueId === filters.venueId

      );

    }


    records.reverse();


    const offset = Math.max(

      0,

      Math.floor(Number(filters.offset) || 0)

    );


    const limit = Math.max(

      1,

      Math.min(5000, Math.floor(

        Number(filters.limit) || 100

      ))

    );


    return records.slice(offset, offset + limit);

  }


  /* =======================================================
     25. EQUIPMENT SAVE SYSTEM
  ======================================================= */

  async updateEquipment(slotId, changes) {

    if (!isObject(changes)) {

      throw new Error('잘못된 장비 데이터입니다.');

    }


    const patch = cloneJSON(changes);


    return this.updateSlot(slotId, data => {

      const previous = data.equipment || {};


      data.equipment = {

        ...previous,

        ...patch,

        equipped: {

          ...(previous.equipped || {}),

          ...(patch.equipped || {})

        }

      };

    });

  }


  async addEquipmentItem(slotId, item) {

    if (!isObject(item)) {

      throw new Error('잘못된 장비 항목입니다.');

    }


    const entry = cloneJSON({

      ...item,

      id: item.id || createId('equipment'),

      acquiredAt: timestamp()

    });


    return this.updateSlot(slotId, data => {

      data.equipment.inventory ||= [];


      if (!Array.isArray(data.equipment.inventory)) {

        throw new Error('장비 보관함이 손상되었습니다.');

      }


      const exists = data.equipment.inventory.some(

        equipment => equipment.id === entry.id

      );


      if (!exists) {

        data.equipment.inventory.push(entry);

      }

    });

  }


  /* =======================================================
     26. SPONSOR CONTRACT MANAGEMENT

     Fictional in-game sponsorship data.
  ======================================================= */

  async upsertSponsor(slotId, contract) {

    if (!isObject(contract)) {

      throw new Error('잘못된 스폰서 계약입니다.');

    }


    const entry = cloneJSON({

      ...contract,

      id: contract.id || createId('sponsor'),

      updatedAt: timestamp()

    });


    return this.updateSlot(slotId, data => {

      const index = data.sponsors.findIndex(

        sponsor => sponsor.id === entry.id

      );


      if (index === -1) {

        data.sponsors.push(entry);

      } else {

        data.sponsors[index] = {

          ...data.sponsors[index],

          ...entry

        };

      }

    });

  }


  async archiveSponsor(slotId, contractId) {

    return this.updateSlot(slotId, data => {

      const index = data.sponsors.findIndex(

        sponsor => sponsor.id === contractId

      );


      if (index === -1) {

        throw new Error('스폰서 계약을 찾을 수 없습니다.');

      }


      const [contract] = data.sponsors.splice(index, 1);


      data.sponsorHistory.push({

        ...contract,

        status: 'archived',

        archivedAt: timestamp()

      });

    });

  }


  /* =======================================================
     27. SEASON HISTORY
  ======================================================= */

  async upsertSeason(slotId, season) {

    if (!isObject(season)) {

      throw new Error('잘못된 시즌 데이터입니다.');

    }


    const entry = cloneJSON({

      ...season,

      id: String(

        season.id ?? season.year ?? createId('season')

      ),

      updatedAt: timestamp()

    });


    return this.updateSlot(slotId, data => {

      const index = data.seasons.findIndex(

        item => String(item.id) === entry.id

      );


      if (index === -1) {

        data.seasons.push(entry);

      } else {

        data.seasons[index] = {

          ...data.seasons[index],

          ...entry

        };

      }

    });

  }


  /* =======================================================
     28. WORLD AND FREE LIFE SAVE
  ======================================================= */

  async updateWorld(slotId, changes) {

    const patch = cloneJSON(changes);


    if (!isObject(patch)) {

      throw new Error('잘못된 오픈월드 데이터입니다.');

    }


    return this.updateSlot(slotId, data => {

      data.world = {

        ...data.world,

        ...patch

      };

    });

  }


  /* =======================================================
     29. ACTIVE RACE SESSION

     Stores snapshots for future resume integration.
  ======================================================= */

  async saveActiveSession(slotId, session) {

    const snapshot = cloneJSON(session);


    if (

      snapshot !== null &&

      !isObject(snapshot)

    ) {

      throw new Error('잘못된 경기 진행 데이터입니다.');

    }


    return this.updateSlot(slotId, data => {

      data.activeSession = snapshot;

    });

  }


  async clearActiveSession(slotId) {

    return this.saveActiveSession(slotId, null);

  }


  /* =======================================================
     30. CAREER MILESTONES
  ======================================================= */

  async addMilestone(slotId, milestone) {

    if (!isObject(milestone)) {

      throw new Error('잘못된 커리어 업적입니다.');

    }


    const entry = cloneJSON({

      ...milestone,

      id: milestone.id || createId('milestone'),

      recordedAt: timestamp()

    });


    return this.updateSlot(slotId, data => {

      data.legacy.careerMilestones ||= [];


      if (!Array.isArray(data.legacy.careerMilestones)) {

        throw new Error('커리어 업적 데이터가 손상되었습니다.');

      }


      if (!data.legacy.careerMilestones.some(

        item => item.id === entry.id

      )) {

        data.legacy.careerMilestones.push(entry);

      }

    });

  }


  /* =======================================================
     31. LIST AUTOMATIC BACKUPS
  ======================================================= */

  async listBackups(slotId) {

    validateId(slotId);


    const db = await this.openDatabase();


    const backups = await runTransaction(

      db,

      [SAVE_CONFIG.backupStore],

      'readonly',

      (tx, result, success) => {

        const index = tx

          .objectStore(SAVE_CONFIG.backupStore)

          .index('slotId');


        success(index.getAll(slotId), result);

      }

    );


    return backups

      .sort((a, b) => b.revision - a.revision)

      .map(backup => ({

        slotId: backup.slotId,

        revision: backup.revision,

        createdAt: backup.createdAt,

        originalSaveTime:

          backup.snapshot.updatedAt,

        name: backup.snapshot.name

      }));

  }


  /* =======================================================
     32. LOAD SPECIFIC BACKUP
  ======================================================= */

  async loadBackup(slotId, revision) {

    validateId(slotId);


    if (!Number.isInteger(revision) || revision < 1) {

      throw new Error('잘못된 백업 버전입니다.');

    }


    const db = await this.openDatabase();


    const backup = await runTransaction(

      db,

      [SAVE_CONFIG.backupStore],

      'readonly',

      (tx, result, success) => {

        const store = tx.objectStore(

          SAVE_CONFIG.backupStore

        );


        success(

          store.get([slotId, revision]),

          result

        );

      }

    );


    if (!backup) {

      return null;

    }


    backup.snapshot.data = validateSaveData(

      backup.snapshot.data

    );


    return backup;

  }


  /* =======================================================
     33. RESTORE BACKUP

     Creates a new revision rather than rewinding
     the revision counter.
  ======================================================= */

  async restoreBackup(slotId, revision) {

    validateId(slotId);

    this.cancelAutosave(slotId);


    return this.enqueue(slotId, async () => {

      const current = await this.loadSlot(slotId);

      const backup = await this.loadBackup(slotId, revision);


      if (!current || !backup) {

        throw new Error('복구할 저장 데이터를 찾을 수 없습니다.');

      }


      const restored = await this.writeSlot(

        slotId,

        backup.snapshot.data,

        {

          name: backup.snapshot.name,

          expectedRevision: current.revision

        }

      );


      this.emit('restored', {

        slotId,

        sourceRevision: revision,

        newRevision: restored.revision

      });


      return restored;

    });

  }


  /* =======================================================
     34. EXPORT SAVE TO JSON
  ======================================================= */

  async exportSlot(slotId) {

    await this.flushAutosave(slotId);


    const slot = await this.loadSlot(slotId);


    if (!slot) {

      throw new Error('내보낼 저장 슬롯이 없습니다.');

    }


    return {

      format: SAVE_CONFIG.exportFormat,

      schemaVersion: SAVE_CONFIG.schemaVersion,

      gameVersion: SAVE_CONFIG.gameVersion,

      exportedAt: timestamp(),

      slot: {

        name: slot.name,

        createdAt: slot.createdAt,

        updatedAt: slot.updatedAt,

        data: slot.data

      }

    };

  }


  /* =======================================================
     35. DOWNLOAD BACKUP FILE
  ======================================================= */

  async downloadBackup(slotId) {

    const exported = await this.exportSlot(slotId);


    const json = JSON.stringify(exported);


    const blob = new Blob(

      [json],

      { type: 'application/json' }

    );


    const url = URL.createObjectURL(blob);


    const filename =

      `BWP-${validateId(slotId)}-` +

      `${timestamp().slice(0, 10)}.json`;


    const link = document.createElement('a');


    link.href = url;

    link.download = filename;


    document.body.append(link);

    link.click();

    link.remove();


    setTimeout(() => {

      URL.revokeObjectURL(url);

    }, 10000);


    this.emit('exported', {

      slotId,

      filename

    });


    return filename;

  }


  /* =======================================================
     36. IMPORT SAVE DATA
  ======================================================= */

  async importBackup(source, options = {}) {

    let raw;


    if (typeof source === 'string') {

      raw = source;

    } else if (source instanceof Blob) {

      if (

        source.size >

        SAVE_CONFIG.maxSaveBytes + 65536

      ) {

        throw new Error('백업 파일이 너무 큽니다.');

      }


      raw = await source.text();

    } else {

      throw new Error('지원하지 않는 백업 파일입니다.');

    }


    if (

      new TextEncoder().encode(raw).byteLength >

      SAVE_CONFIG.maxSaveBytes + 65536

    ) {

      throw new Error('백업 파일이 너무 큽니다.');

    }


    const imported = JSON.parse(

      raw,

      (key, value) => {

        rejectUnsafeKey(key);

        return value;

      }

    );


    if (

      imported?.format !== SAVE_CONFIG.exportFormat ||

      imported.schemaVersion !== SAVE_CONFIG.schemaVersion ||

      !isObject(imported.slot)

    ) {

      throw new Error('BIATHLON WORLD PRO 백업 파일이 아닙니다.');

    }


    const data = validateSaveData(imported.slot.data);


    /* Default: create a separate slot. */

    if (!options.replaceSlotId) {

      return this.createSlot({

        name: normalizeName(

          options.name,

          `${imported.slot.name || 'CAREER'} (복구)`

        ),

        data

      });

    }


    /* Existing slots are replaced only explicitly. */

    const slotId = validateId(options.replaceSlotId);

    const current = await this.loadSlot(slotId);


    if (!current) {

      throw new Error('교체할 기존 저장 슬롯이 없습니다.');

    }


    return this.saveSlot(slotId, data, {

      name: options.name || imported.slot.name,

      expectedRevision: current.revision

    });

  }


  /* =======================================================
     37. DUPLICATE CAREER SLOT
  ======================================================= */

  async duplicateSlot(slotId, name = null) {

    await this.flushAutosave(slotId);


    const original = await this.loadSlot(slotId);


    if (!original) {

      throw new Error('복제할 저장 슬롯이 없습니다.');

    }


    return this.createSlot({

      name: name || `${original.name} (복제)`,

      data: original.data

    });

  }


  /* =======================================================
     38. RENAME CAREER SLOT
  ======================================================= */

  async renameSlot(slotId, name) {

    validateId(slotId);

    await this.flushAutosave(slotId);


    return this.enqueue(slotId, async () => {

      const current = await this.loadSlot(slotId);


      if (!current) {

        throw new Error('저장 슬롯을 찾을 수 없습니다.');

      }


      return this.writeSlot(slotId, current.data, {

        name: normalizeName(name, current.name),

        expectedRevision: current.revision

      });

    });

  }


  /* =======================================================
     39. DELETE CAREER SLOT
  ======================================================= */

  async deleteSlot(slotId, options = {}) {

    validateId(slotId);


    if (options.confirmed !== true) {

      throw new Error('저장 슬롯 삭제 확인이 필요합니다.');

    }


    this.cancelAutosave(slotId);


    return this.enqueue(slotId, async () => {

      const db = await this.openDatabase();


      await runTransaction(

        db,

        [

          SAVE_CONFIG.slotStore,

          SAVE_CONFIG.backupStore

        ],

        'readwrite',

        (tx, result, success) => {

          const slots = tx.objectStore(

            SAVE_CONFIG.slotStore

          );


          const backups = tx.objectStore(

            SAVE_CONFIG.backupStore

          );


          slots.delete(slotId);


          success(

            backups.index('slotId').getAllKeys(slotId),

            keys => {

              for (const key of keys) {

                backups.delete(key);

              }

              result(true);

            }

          );

        }

      );


      this.cache.delete(slotId);


      this.emit('deleted', { slotId });


      this.api?.refreshMenu?.();


      return true;

    });

  }


  /* =======================================================
     40. STORAGE CAPACITY
  ======================================================= */

  async getStorageInfo() {

    if (!navigator.storage?.estimate) {

      return {

        supported: false,

        usage: null,

        quota: null,

        percentage: null

      };

    }


    const estimate = await navigator.storage.estimate();


    const usage = estimate.usage ?? null;

    const quota = estimate.quota ?? null;


    return {

      supported: true,

      usage,

      quota,

      percentage:

        quota > 0 && usage !== null

          ? usage / quota * 100

          : null

    };

  }


  /* =======================================================
     41. PERSISTENT STORAGE REQUEST

     Call after a user interaction.
  ======================================================= */

  async requestPersistentStorage() {

    if (!navigator.storage?.persist) {

      return false;

    }


    try {

      return await navigator.storage.persist();

    } catch {

      return false;

    }

  }


  async isPersistentStorage() {

    if (!navigator.storage?.persisted) {

      return false;

    }


    try {

      return await navigator.storage.persisted();

    } catch {

      return false;

    }

  }


  /* =======================================================
     42. PAGE LIFECYCLE AUTOSAVE
  ======================================================= */

  bindLifecycle() {

    const signal = this.aborter.signal;


    const flush = () => {

      this.flushAutosave()

        .catch(error => this.reportError(error));

    };


    document.addEventListener(

      'visibilitychange',

      () => {

        if (document.hidden) {

          flush();

        }

      },

      { signal }

    );


    window.addEventListener(

      'pagehide',

      flush,

      { signal }

    );

  }


  /* =======================================================
     43. DIAGNOSTICS
  ======================================================= */

  getDiagnostics() {

    return {

      connected: Boolean(this.db),

      initialized: this.initialized,

      databaseVersion: SAVE_CONFIG.databaseVersion,

      schemaVersion: SAVE_CONFIG.schemaVersion,

      slotCount: this.cache.size,

      pendingAutosaves: this.pending.size,

      activeWriteQueues: this.queues.size,

      completedSaves: this.saveCount,

      lastSaveTime: this.lastSaveTime,

      lastError: this.lastError

        ? { ...this.lastError }

        : null,

      maxBackupsPerSlot: SAVE_CONFIG.maxBackups,

      maxRaceRecords: SAVE_CONFIG.maxRaceRecords,

      maxSaveBytes: SAVE_CONFIG.maxSaveBytes

    };

  }


  /* =======================================================
     44. SAFE ENGINE SHUTDOWN
  ======================================================= */

  async dispose() {

    if (this.disposed) {

      return;

    }


    this.aborter.abort();


    try {

      await this.flushAutosave();


      await Promise.all(

        [...this.queues.values()]

      );

    } finally {

      this.disposed = true;


      for (const pending of this.pending.values()) {

        clearTimeout(pending.timer);

      }


      this.pending.clear();

      this.queues.clear();

      this.cache.clear();


      this.db?.close();

      this.db = null;

      this.initialized = false;

    }

  }

}


/* =========================================================
   45. PUBLIC SAVE ENGINE FACTORY

   Future integration:

   const save = await createSave(api);

   save.hasSave();

   await save.createSlot(options);

   await save.getLatestSlot();

   await save.saveSlot(id, data);

========================================================= */

export async function createSave(api = null) {

  const manager = new BWPSaveManager(api);


  try {

    await manager.initialize();

    return manager;

  } catch (error) {

    manager.aborter.abort();

    manager.db?.close();

    manager.db = null;

    throw error;

  }

}


/* =========================================================
   BIATHLON WORLD PRO

   ONE WORLD.
   ONE CAREER.
   ONE LEGACY.

   END OF FILE 09 / 37
========================================================= */
