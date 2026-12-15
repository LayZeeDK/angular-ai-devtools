// M075 T004 — the MAIN-world reader: it reads only `window.__STORYBOOK_PREVIEW__`, hands the raw
// reading to the join T002 publishes, and announces the join's answer as the window CustomEvent
// `angular-ai:storybook-index` in the page's MAIN world.
//
// The committed `extension/storybook-index.js` and `extension/storybook-preview.js` are evaluated
// from their text in a bare `node:vm` context with a stub window, a deterministic timer queue and a
// stub CustomEvent. `research/raw/m075-storybook-preview.json` holds the fixture page's story index
// verbatim and this suite reads it rather than typing it.
//
// What this suite pins, each with the defect it names:
//
//   AC2  the index answer over the recorded fixture carries the index's own stories in the index's
//        own order, the named source `window.__STORYBOOK_PREVIEW__` and the count the index itself
//        states; indexes of zero, one, two and three stories answer zero, one, two and three;
//        two entries sharing a title stay two rows and an entry whose title equals another entry's
//        id stays one row with both fields as carried (E1, E2, E3, E4).
//   AC3  ids and titles arrive as the exact code points of the index's strings — no trim, no case
//        fold, no Unicode normalisation and no HTML interpretation (E5).
//   AC4  reading the same page twice answers a value deep-equal to the first, and the reader writes
//        nothing into the page: no property assigned and no page object mutated (E6).
//   AC5  a global assigned after the script starts is still read through the window observer and
//        through the bounded re-read; a page that never assigns it answers the named absence at the
//        deadline rather than an empty list; a global carrying no readable index answers the
//        index-unreadable word rather than the non-Storybook one (E7, N3).
//   AC7  the reader contains no URL pattern and no network call, the suite carries no fixed wait,
//        and the committed bytes are proved unchanged by the last test.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const RECORD_REL = 'research/raw/m075-storybook-preview.json';
const JOIN_REL = 'extension/storybook-index.js';
const READER_REL = 'extension/storybook-preview.js';

/** @param {string} rel @returns {string} */
function committed(rel) {
  return readFileSync(join(ROOT, ...rel.split('/')), 'utf8');
}

const RECORD_TEXT = committed(RECORD_REL);
const RECORD = JSON.parse(RECORD_TEXT);
const JOIN_SOURCE = committed(JOIN_REL);
const READER_SOURCE = committed(READER_REL);
const SELF_SOURCE = readFileSync(SELF_PATH, 'utf8');

const SOURCE = 'window.__STORYBOOK_PREVIEW__';
const EVENT_NAME = 'angular-ai:storybook-index';
const ANSWER_KEYS = [
  'count',
  'observed',
  'reason',
  'source',
  'state',
  'stories',
];

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

const RECORD_SHA_AT_LOAD = sha256(RECORD_TEXT);
const READER_SHA_AT_LOAD = sha256(READER_SOURCE);
const JOIN_SHA_AT_LOAD = sha256(JOIN_SOURCE);

/** The reader's own constants, read from its committed source. @param {string} name */
function readerConstant(name) {
  const match = new RegExp(`var ${name} = (\\d+);`).exec(READER_SOURCE);
  assert.ok(match, `${READER_REL} declares ${name} as a numeric constant`);
  const value = Number(match[1]);
  assert.ok(
    Number.isInteger(value) && value > 0,
    `${READER_REL}'s ${name} is a positive integer, and it is ${match[1]}`,
  );
  return value;
}

const DEADLINE_MS = readerConstant('DEADLINE_MS');
const RECHECK_MS = readerConstant('RECHECK_MS');

/** The module text with comments removed, so a token scan reads code and not prose. */
function code(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

/** A value from the vm context carries that context's own prototypes; copy it into this realm. */
function plain(value) {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
}

/** The recorded fixture's story index, read from the record T001 wrote. */
function fixtureIndex() {
  const index = RECORD?.fixture?.storyIndex;
  assert.ok(
    Array.isArray(index),
    `${RECORD_REL} carries no fixture.storyIndex list, so the recorded fixture this suite reads is missing`,
  );
  return index;
}

/** A preview global whose own storyStore carries the index, the fixture page's measured shape. */
function previewOf(index) {
  return { storyStore: { index: index } };
}

/** A frozen value, so a reader that writes into the page throws rather than passing. */
function deepFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return value;
}

/**
 * Boots the committed modules in one node:vm context with a stub window, a deterministic timer
 * queue and a stub CustomEvent. `window` and `globalThis` are the same object, as they are in the
 * MAIN world. The join is loaded before the reader, in the manifest's order.
 *
 * `preview` is assigned to `window.__STORYBOOK_PREVIEW__` before the reader starts unless
 * `carried` is false; a late assignment drives `setPreview`. `joinOverride` replaces the published
 * join after it loaded, so a test can prove the reader announces the join's own answer verbatim.
 */
function bootReader({
  preview,
  carried = true,
  readerSource = READER_SOURCE,
  joinSource = JOIN_SOURCE,
  joinOverride = null,
} = {}) {
  const events = [];
  const listeners = {};
  const timers = new Map();
  let nextTimerId = 1;
  let now = 0;

  const sandbox = {
    console: { log() {}, warn() {}, error() {} },
    addEventListener(type, handler) {
      (listeners[type] = listeners[type] || []).push(handler);
    },
    removeEventListener(type, handler) {
      listeners[type] = (listeners[type] || []).filter((cb) => cb !== handler);
    },
    dispatchEvent(event) {
      events.push(event);
      return true;
    },
    setTimeout(handler, delay) {
      const id = nextTimerId;
      nextTimerId += 1;
      timers.set(id, {
        id: id,
        at: now + delay,
        delay: delay,
        handler: handler,
      });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
  };
  class SandboxCustomEvent {
    constructor(type, init) {
      this.type = type;
      this.detail = init && init.detail !== undefined ? init.detail : null;
    }
  }
  sandbox.CustomEvent = SandboxCustomEvent;
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  if (carried) {
    sandbox.__STORYBOOK_PREVIEW__ = preview;
  }

  const context = createContext(sandbox);
  runInContext(joinSource, context, { filename: JOIN_REL });
  if (joinOverride !== null) {
    context.storybookIndex = joinOverride;
    context.angularAiStorybookIndex = joinOverride;
  }

  const keysBeforeReader = contextGlobalKeys(context);
  if (
    preview !== undefined &&
    typeof preview === 'object' &&
    preview !== null
  ) {
    deepFreeze(preview);
  }

  function runReader() {
    runInContext(readerSource, context, { filename: READER_REL });
  }

  runReader();

  function currentGlobalKeys() {
    return contextGlobalKeys(context);
  }

  /** The next timer due at or before `target`, in insertion order at equal times. */
  function nextDue(target) {
    let next = null;
    for (const timer of timers.values()) {
      if (timer.at > target) continue;
      if (
        next === null ||
        timer.at < next.at ||
        (timer.at === next.at && timer.id < next.id)
      ) {
        next = timer;
      }
    }
    return next;
  }

  /** Advances the deterministic clock, firing every timer due at or before the new instant. */
  function advance(by) {
    const target = now + by;
    let guard = 0;
    while (guard < 10000) {
      guard += 1;
      const next = nextDue(target);
      if (next === null) break;
      timers.delete(next.id);
      now = next.at;
      next.handler();
    }
    now = target;
  }

  /** Fires one window event the way the platform would deliver it. */
  function fire(type) {
    const handlers = (listeners[type] || []).slice();
    for (const handler of handlers) handler({ type: type });
  }

  /** Assigns the documented global after the reader already started. */
  function setPreview(value) {
    sandbox.__STORYBOOK_PREVIEW__ = value;
  }

  return {
    sandbox,
    context,
    events,
    listeners,
    runReader,
    advance,
    fire,
    setPreview,
    globalKeys: currentGlobalKeys,
    keysBeforeReader: keysBeforeReader,
    pendingTimers: () => timers.size,
    now: () => now,
    answer: () =>
      events.length === 0 ? undefined : plain(events[events.length - 1].detail),
    eventTypes: () => events.map((event) => event.type),
  };
}

/** The own global names of a vm context, as a JSON string. */
function contextGlobalKeys(context) {
  return JSON.stringify(
    plain(
      runInContext('Object.getOwnPropertyNames(globalThis).sort()', context),
    ),
  );
}

/** The six-key pin: exactly the six contract fields, no seventh. */
function pinShape(answer, what) {
  assert.ok(
    answer !== null && typeof answer === 'object' && !Array.isArray(answer),
    `${what}: the announced answer is one object, and it is ${JSON.stringify(answer)}`,
  );
  assert.deepEqual(
    Object.keys(answer).sort(),
    ANSWER_KEYS,
    `${what}: the announced answer carries exactly the six contract keys ${JSON.stringify(ANSWER_KEYS)}`,
  );
}

/** The index pin: the answer is the join's answer over this index, in this index's order. */
function pinIndexAnswer(answer, index, what) {
  pinShape(answer, what);
  assert.equal(
    answer.state,
    'index',
    `${what}: an index of ${String(index.length)} story(ies) answered state ${JSON.stringify(answer.state)} (reason ${JSON.stringify(answer.reason)}) instead of the index answer`,
  );
  assert.equal(
    answer.source,
    SOURCE,
    `${what}: the index answer names the source ${JSON.stringify(SOURCE)} and it names ${JSON.stringify(answer.source)}`,
  );
  assert.equal(
    answer.count,
    index.length,
    `${what}: the announced count is ${JSON.stringify(answer.count)} where the index's own length is ${String(index.length)} — the reader announces the join's count and derives no count of its own (E1, E2)`,
  );
  assert.deepEqual(
    answer.stories,
    index.map((entry) => ({ id: entry.id, title: entry.title })),
    `${what}: the announced rows are the index's own rows in the index's own order, each with its own id and title as carried (E3, E4, E5)`,
  );
  assert.equal(
    answer.reason,
    null,
    `${what}: the index answer names no reason and it names ${JSON.stringify(answer.reason)}`,
  );
}

/** The absence pin: the one named reason word, no source, no count, no story row. */
function pinAbsenceAnswer(answer, reasonWord, what) {
  pinShape(answer, what);
  const expectedState =
    reasonWord === 'no-storybook-preview-global'
      ? 'storybook-absent'
      : 'index-unreadable';
  assert.equal(
    answer.state,
    expectedState,
    `${what}: the absence ${JSON.stringify(reasonWord)} answered state ${JSON.stringify(answer.state)}`,
  );
  assert.equal(
    answer.reason,
    reasonWord,
    `${what}: the announced reason is ${JSON.stringify(answer.reason)} where ${JSON.stringify(reasonWord)} belongs`,
  );
  assert.equal(answer.source, null);
  assert.equal(
    answer.count,
    null,
    `${what}: an absence states no count and never count 0`,
  );
  assert.equal(
    answer.stories,
    null,
    `${what}: an absence states no story row and never an empty story list`,
  );
}

const FIXTURE_INDEX = fixtureIndex();

describe('the recorded fixture and the index answer (SC1 AC2)', () => {
  it('announces the index answer for the recorded fixture, with its own stories in its own order, count and source', () => {
    const reader = bootReader({ preview: previewOf(FIXTURE_INDEX) });
    assert.equal(reader.events.length, 1, 'the reader announces one answer');
    assert.deepEqual(reader.eventTypes(), [EVENT_NAME]);
    const answer = reader.answer();
    pinIndexAnswer(answer, FIXTURE_INDEX, 'the recorded fixture');
    assert.equal(answer.count, 3);
    assert.equal(
      answer.observed.carried,
      true,
      'observed quotes the carried reading the join was given',
    );
  });

  it('announces the index answer over indexes of zero, one, two and three stories with their own counts', () => {
    const cases = [
      { index: [], expected: 0 },
      { index: [FIXTURE_INDEX[0]], expected: 1 },
      { index: [FIXTURE_INDEX[0], FIXTURE_INDEX[1]], expected: 2 },
      { index: FIXTURE_INDEX, expected: 3 },
    ];
    for (const { index, expected } of cases) {
      const reader = bootReader({ preview: previewOf(index) });
      assert.equal(
        reader.events.length,
        1,
        `an index of ${String(expected)} story(ies) announces one answer`,
      );
      const answer = reader.answer();
      pinIndexAnswer(answer, index, `an index of ${String(expected)} stories`);
      assert.equal(answer.count, expected);
    }
  });

  it('keeps two entries sharing a title as two rows and a title equal to another id as its own row (E3, E4)', () => {
    const sharedTitle = FIXTURE_INDEX[0].title;
    assert.equal(
      FIXTURE_INDEX[0].title,
      FIXTURE_INDEX[1].title,
      'the recorded fixture carries two entries sharing a title',
    );
    assert.equal(
      FIXTURE_INDEX[2].title,
      FIXTURE_INDEX[1].id,
      "the recorded fixture carries an entry whose title equals another entry's id",
    );
    const reader = bootReader({ preview: previewOf(FIXTURE_INDEX) });
    const answer = reader.answer();
    pinIndexAnswer(answer, FIXTURE_INDEX, 'the shared-title fixture');
    assert.equal(answer.stories.length, 3, 'three entries stay three rows');
    assert.equal(
      answer.stories.filter((row) => row.title === sharedTitle).length,
      2,
      'two entries sharing a title stay two rows because their ids differ',
    );
    const colliding = answer.stories.find(
      (row) => row.id === 'example--default',
    );
    assert.ok(colliding, 'the entry with id example--default stays one row');
    assert.deepEqual(colliding, {
      id: 'example--default',
      title: 'storybook-fixture--labeled',
    });
  });

  it('carries ids and titles as the exact code points of the index strings (E5)', () => {
    const exactIndex = [
      {
        id: 'example--default',
        title: 'Storybook Fixture — café <b>bold</b>',
      },
      {
        id: ' spaces--kept ',
        title: '  MiXeD CaSe  ',
      },
      {
        id: 'unicode--decomposed',
        title: 'cafe\u0301',
      },
      {
        id: 'unicode--composed',
        title: 'caf\u00e9',
      },
    ];
    const reader = bootReader({ preview: previewOf(exactIndex) });
    const answer = reader.answer();
    pinIndexAnswer(answer, exactIndex, 'the exact-code-point fixture');
    assert.equal(answer.stories[0].id, 'example--default');
    assert.equal(
      answer.stories[0].title,
      'Storybook Fixture — café <b>bold</b>',
      'non-ASCII and markup characters arrive verbatim',
    );
    assert.equal(answer.stories[1].id, ' spaces--kept ');
    assert.equal(answer.stories[1].title, '  MiXeD CaSe  ');
    assert.equal(answer.stories[2].title, 'cafe\u0301');
    assert.equal(answer.stories[3].title, 'caf\u00e9');
    assert.notEqual(
      answer.stories[2].title,
      answer.stories[3].title,
      'no Unicode normalisation changes the two code point sequences',
    );
  });

  it("announces the join's own answer and derives no count of its own (E1, E2)", () => {
    const sentinel = {
      state: 'storybook-absent',
      source: null,
      count: 42,
      stories: null,
      reason: 'no-storybook-preview-global',
      observed: null,
    };
    const readings = [];
    const joinOverride = (reading) => {
      readings.push(plain(reading));
      return sentinel;
    };
    const reader = bootReader({
      preview: previewOf(FIXTURE_INDEX),
      joinOverride: joinOverride,
    });
    assert.equal(reader.events.length, 1);
    assert.deepEqual(
      reader.answer(),
      sentinel,
      "the reader announces the join's answer verbatim and replaces none of its fields",
    );
    assert.equal(
      readings.length,
      1,
      'the reader called the join exactly once for its one answer',
    );
    assert.deepEqual(readings[0], {
      carried: true,
      storyStore: { index: FIXTURE_INDEX },
    });
  });

  it('answers the index-unreadable word for a global carrying no readable index, never the non-Storybook word (N3)', () => {
    const cases = [
      ['an empty object', {}],
      ['a store with no index', { storyStore: {} }],
      ['a non-list index', { storyStore: { index: { a: 1 } } }],
      [
        'an entry with no string id',
        { storyStore: { index: [{ id: 1, title: 'x' }] } },
      ],
      ['a primitive global', 'not an object'],
      ['a null global', null],
    ];
    for (const [what, preview] of cases) {
      const reader = bootReader({ preview });
      assert.equal(reader.events.length, 1, `${what}: one answer is announced`);
      pinAbsenceAnswer(
        reader.answer(),
        'story-index-unreadable',
        `a global carrying ${what}`,
      );
      assert.notEqual(
        reader.answer().state,
        'storybook-absent',
        `${what}: a carried global is never answered as the non-Storybook absence`,
      );
    }
  });

  it('answers the index-unreadable word when a property of the preview global throws, and does not throw out of the reader', () => {
    const preview = {};
    Object.defineProperty(preview, 'storyStore', {
      configurable: false,
      enumerable: false,
      get() {
        throw new Error('the storyStore read refused');
      },
    });
    const reader = bootReader({ preview });
    assert.equal(reader.events.length, 1);
    pinAbsenceAnswer(
      reader.answer(),
      'story-index-unreadable',
      'a preview global whose storyStore read throws',
    );
  });
});

describe('the reader writes nothing and reads twice equal (SC1 AC4)', () => {
  it('answers a second read of the same page deep-equal to the first (E6)', () => {
    const reader = bootReader({ preview: previewOf(FIXTURE_INDEX) });
    const first = reader.answer();
    assert.equal(reader.events.length, 1);
    reader.runReader();
    assert.equal(
      reader.events.length,
      2,
      'the second read announces its own answer',
    );
    assert.deepEqual(
      reader.answer(),
      first,
      'the second read answers the same count, the same story order and the same named source',
    );
  });

  it('assigns no property into the page and mutates no page object (E6)', () => {
    const preview = previewOf(
      FIXTURE_INDEX.map((entry) => ({ id: entry.id, title: entry.title })),
    );
    const reader = bootReader({ preview: preview });
    const before = JSON.stringify(preview);
    assert.equal(
      reader.globalKeys(),
      reader.keysBeforeReader,
      'the reader adds no global property to the page window',
    );
    assert.equal(
      JSON.stringify(preview),
      before,
      'the reader mutates no page object it read',
    );
    assert.deepEqual(
      Object.keys(preview.storyStore.index[0]).sort(),
      ['id', 'title'],
      'no field is added to an index entry',
    );
    assert.equal(
      reader.events.length,
      1,
      'the answer was announced over the untouched page',
    );
  });

  it('writes nothing while it waits for a late global, and cleans up its window listeners and timers', () => {
    const reader = bootReader({ carried: false });
    assert.equal(reader.events.length, 0);
    assert.equal(
      reader.globalKeys(),
      reader.keysBeforeReader,
      'waiting assigns no property to the page window',
    );
    assert.ok(
      reader.listeners.load && reader.listeners.load.length === 1,
      'the reader observes a window event while waiting',
    );
    assert.ok(reader.pendingTimers() > 0, 'the reader has a bounded re-read');
    reader.setPreview(previewOf(FIXTURE_INDEX));
    const keysAfterAssignment = reader.globalKeys();
    reader.fire('load');
    assert.equal(reader.events.length, 1);
    assert.equal(
      reader.pendingTimers(),
      0,
      'both the deadline and the re-read timers are cancelled once answered',
    );
    for (const type of Object.keys(reader.listeners)) {
      assert.equal(
        reader.listeners[type].length,
        0,
        `the ${type} listener is removed once answered`,
      );
    }
    assert.equal(
      reader.globalKeys(),
      keysAfterAssignment,
      'the late read adds no page property either',
    );
  });
});

describe('the window observer, the bounded re-read and the deadline (SC1 AC5, E7)', () => {
  it('reads a global assigned after the script starts through each window event observer', () => {
    for (const type of [
      'DOMContentLoaded',
      'load',
      'readystatechange',
      'pageshow',
    ]) {
      const reader = bootReader({ carried: false });
      assert.equal(reader.events.length, 0);
      reader.setPreview(previewOf(FIXTURE_INDEX));
      reader.fire(type);
      assert.equal(
        reader.events.length,
        1,
        `a late global is read when the ${type} window event is observed, before the deadline`,
      );
      pinIndexAnswer(
        reader.answer(),
        FIXTURE_INDEX,
        `the late global observed through ${type}`,
      );
    }
  });

  it('reads a global assigned after the script starts through the bounded re-read', () => {
    const reader = bootReader({ carried: false });
    assert.equal(reader.events.length, 0);
    reader.setPreview(previewOf(FIXTURE_INDEX));
    reader.advance(RECHECK_MS);
    assert.equal(
      reader.events.length,
      1,
      `the bounded re-read finds the late global within the ${String(RECHECK_MS)} ms re-read`,
    );
    pinIndexAnswer(
      reader.answer(),
      FIXTURE_INDEX,
      'the late global found by the bounded re-read',
    );
    assert.equal(reader.pendingTimers(), 0);
  });

  it('answers the named absence at the deadline for a page that never assigns the global, never an empty list (E7, N3)', () => {
    const reader = bootReader({ carried: false });
    reader.advance(DEADLINE_MS - 1);
    assert.equal(
      reader.events.length,
      0,
      `nothing is announced before the ${String(DEADLINE_MS)} ms deadline`,
    );
    reader.advance(1);
    assert.equal(
      reader.events.length,
      1,
      `the deadline ${String(DEADLINE_MS)} ms announces one answer`,
    );
    pinAbsenceAnswer(
      reader.answer(),
      'no-storybook-preview-global',
      'a page that never assigns the global',
    );
    assert.equal(reader.pendingTimers(), 0, 'the deadline stops the re-read');
    reader.advance(DEADLINE_MS * 2);
    assert.equal(
      reader.events.length,
      1,
      'the deadline announces one answer and never a second',
    );
  });

  it('announces one answer even if the page assigns the global and fires events after answering', () => {
    const reader = bootReader({ preview: previewOf(FIXTURE_INDEX) });
    assert.equal(reader.events.length, 1);
    reader.fire('load');
    reader.fire('DOMContentLoaded');
    reader.advance(DEADLINE_MS * 2);
    assert.equal(
      reader.events.length,
      1,
      'the reader announces one answer per run and never an empty list after it',
    );
    for (const type of Object.keys(reader.listeners)) {
      assert.equal(reader.listeners[type].length, 0);
    }
  });

  it('bounds the observation under a deadline that is longer than its re-read and never a fixed wait', () => {
    assert.ok(
      DEADLINE_MS > RECHECK_MS,
      `the ${String(DEADLINE_MS)} ms deadline bounds a re-read that runs every ${String(RECHECK_MS)} ms`,
    );
    const body = code(READER_SOURCE);
    const bannedWait = ['waitFor', 'Timeout'].join('');
    assert.equal(
      body.includes(bannedWait),
      false,
      `${READER_REL} names ${bannedWait}, a fixed wait the reader never uses`,
    );
    const suite = code(SELF_SOURCE);
    assert.equal(
      suite.includes(bannedWait),
      false,
      'this suite carries no fixed wait',
    );
    assert.equal(
      /\bsetTimeout\s*\(\s*[^,)]+,\s*\d+\s*\)/.test(suite),
      false,
      'this suite never calls a timer as a fixed wait',
    );
  });
});

describe('the reader reads only the one documented global and no URL or network (SC1 AC7)', () => {
  it('contains no URL pattern, no network call and no second Storybook global as a detection key', () => {
    const body = code(READER_SOURCE);
    assert.ok(
      body.includes('__STORYBOOK_PREVIEW__'),
      `the reader reads the one documented global ${JSON.stringify(SOURCE)}`,
    );
    const withoutSource = body.split('__STORYBOOK_PREVIEW__').join('');
    const otherStorybook = /__STORYBOOK_[A-Z_]+/.exec(withoutSource);
    assert.equal(
      otherStorybook,
      null,
      `the reader reaches for a second Storybook global (${otherStorybook === null ? '' : otherStorybook[0]}) — detection is by ${SOURCE} and nothing else (E11)`,
    );
    for (const [what, pattern] of [
      ['fetch', /\bfetch\s*\(/],
      ['XMLHttpRequest', /\bXMLHttpRequest\b/],
      ['sendBeacon', /\bsendBeacon\b/],
      ['WebSocket', /\bWebSocket\b/],
      ['EventSource', /\bEventSource\b/],
      ['document read', /\bdocument\b/],
      ['location read', /\blocation\b/],
      ['localStorage', /\blocalStorage\b/],
      ['sessionStorage', /\bsessionStorage\b/],
      ['dynamic code', /\b(eval|new Function)\b/],
    ]) {
      const found = pattern.exec(body);
      assert.equal(
        found,
        null,
        `the reader names ${what} (${found === null ? '' : found[0]}), which the detection path must never use`,
      );
    }
    const urlSignals = [
      ['iframe', '.html'].join(''),
      ['index', '.json'].join(''),
      ['stories', '.json'].join(''),
      ['/', 'mcp'].join(''),
      ['http', '://'].join(''),
    ];
    for (const signal of urlSignals) {
      assert.equal(
        body.includes(signal),
        false,
        `the reader names the URL-shaped signal ${JSON.stringify(signal)} in its code`,
      );
    }
    assert.equal(
      /__STORYBOOK_PREVIEW__/.test(body),
      true,
      'the direct property read is present in the reader code',
    );
  });

  it('carries no URL pattern in the suite either', () => {
    const urlSignals = [
      ['iframe', '.html'].join(''),
      ['index', '.json'].join(''),
      ['stories', '.json'].join(''),
      ['/', 'mcp'].join(''),
      ['http', '://'].join(''),
    ];
    for (const signal of urlSignals) {
      assert.equal(
        SELF_SOURCE.includes(signal),
        false,
        `this suite carries no URL pattern ${JSON.stringify(signal)}`,
      );
    }
  });
});

describe('the committed bytes', () => {
  it('leaves the reader, the join and the recorded fixture byte-identical at the end', () => {
    assert.equal(
      sha256(readFileSync(join(ROOT, ...READER_REL.split('/')), 'utf8')),
      READER_SHA_AT_LOAD,
      `${READER_REL} bytes moved during this suite`,
    );
    assert.equal(
      sha256(readFileSync(join(ROOT, ...JOIN_REL.split('/')), 'utf8')),
      JOIN_SHA_AT_LOAD,
      `${JOIN_REL} bytes moved during this suite`,
    );
    assert.equal(
      sha256(readFileSync(join(ROOT, ...RECORD_REL.split('/')), 'utf8')),
      RECORD_SHA_AT_LOAD,
      `${RECORD_REL} bytes moved during this suite`,
    );
  });
});
