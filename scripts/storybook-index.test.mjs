// M075 T002 — the pure join: one page reading's Storybook story index, or the named absence, held to
// the fixture T001 recorded and to every index of zero, one, two and three stories.
//
// `extension/storybook-index.js` is evaluated in a bare `node:vm` context from its committed text and
// reads one reading object: whether the page's main frame carried `window.__STORYBOOK_PREVIEW__`, and
// — where it did — the value the index was read from (the global's own `storyStore`, whose `index` is
// the index, or the global's own `index` where the store carries none). The fixture is not typed
// here: `research/raw/m075-storybook-preview.json` holds the fixture page's story index verbatim and
// this suite reads it.
//
// What this suite pins, each with the defect it names:
//
//   AC1  every answer carries exactly the six contract fields and no seventh; a seventh key returning
//        from an in-memory copy reddens, naming the key. The module writes nothing into the page,
//        reads no DOM, no network, no second global and no URL pattern, and runs with every host
//        global trapped to throw.
//   AC2  the index answer carries the index's own entries in the index's own order, each reduced to
//        its own id and title and nothing else; two entries sharing a title stay two rows because
//        their ids differ, and an entry whose title equals another entry's id and an id carrying
//        `--`, `:` and `-` stay one row each with both fields as carried (E3, E4).
//   AC3  the count is the length of the story list the index carries: zero, one, two and three story
//        indexes report zero, one, two and three; a mutant answering one more, a literal, or the
//        count of unique titles reddens naming the number it reported against the index's own length
//        (E1, E2).
//   AC4  a reading whose page carried no global answers `no-storybook-preview-global` with no story
//        row, no count and no remedy, and never an empty story list; a reading whose global carries
//        no readable index answers `story-index-unreadable`, never the non-Storybook word and never
//        count 0; a mutant answering an empty list or count 0 for either reddens naming the absence
//        it replaced (E8, E9, E10, N3, N6).
//   AC5  ids and titles are carried as the exact code points the index's strings carry — no
//        trimming, no case-folding, no Unicode normalisation and no HTML interpretation (E5).
//   AC6  the module runs in a bare context, the record is read and never written, every mutant is
//        applied to an in-memory copy, and the last test proves the committed module's bytes are
//        unchanged.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

/** The record T001 wrote and the module this task writes, both read as they stand. */
const RECORD_REL = 'research/raw/m075-storybook-preview.json';
const MODULE_REL = 'extension/storybook-index.js';

/** @param {string} rel @returns {string} */
function committed(rel) {
  return readFileSync(join(ROOT, ...rel.split('/')), 'utf8');
}

const RECORD_TEXT = committed(RECORD_REL);
const RECORD = JSON.parse(RECORD_TEXT);
const MODULE_SOURCE = committed(MODULE_REL);

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** The committed bytes at load, so the last test can prove no mutant touched the file. */
const MODULE_SHA_AT_LOAD = sha256(MODULE_SOURCE);
const RECORD_SHA_AT_LOAD = sha256(RECORD_TEXT);

/** The one documented global's own name, the source every index answer names. */
const SOURCE = 'window.__STORYBOOK_PREVIEW__';

/** The three states, the three reason words and the six answer fields, and no others. */
const STATES = ['index', 'storybook-absent', 'index-unreadable'];
const REASONS = [
  'no-storybook-preview-global',
  'story-index-unreadable',
  'reading-not-taken',
];
const ANSWER_KEYS = [
  'count',
  'observed',
  'reason',
  'source',
  'stories',
  'state',
];

/** The words a remedy, a cause or a suggestion to add something is written with, and an answer never is. */
const REMEDY =
  /\b(remedy|remedies|fix|fixes|install|installs|addon|addons|configure|suggestion|suggestions|suggest|should|must|scaffold|upgrade|migrate|instead)\b/i;

/** A URL-shaped signal the detection must never read. */
const URL_SIGNAL = /iframe\.html|index\.json|stories\.json|\/mcp|https?:\/\//;

/** The module with its comments removed, so a token scan reads code and not prose. @param {string} source */
function code(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

/** Every string literal a module can answer with, comments already stripped by the caller. @param {string} source */
function literalsOf(source) {
  const found = [];
  const pattern = /'([^'\\]|\\.)*'|"([^"\\]|\\.)*"|`([^`\\]|\\.)*`/g;
  let match = pattern.exec(source);
  while (match !== null) {
    found.push(match[0].slice(1, -1));
    match = pattern.exec(source);
  }
  return found;
}

/**
 * The module in a bare context, holding nothing the caller did not put there. No DOM, no clock, no
 * console and no network are installed by `node:vm` beyond the two every JavaScript context has
 * (`Date` and `Intl`), which the guarded pins below handle.
 * @param {string} [source]
 * @param {Record<string, any>} [sandbox]
 */
function standalone(source = MODULE_SOURCE, sandbox = {}) {
  const context = createContext(sandbox);
  runInContext(source, context);
  const join = context.angularAiStorybookIndex;
  assert.equal(
    typeof join,
    'function',
    'the module must publish the join itself on globalThis.angularAiStorybookIndex',
  );
  assert.equal(
    context.storybookIndex,
    join,
    'the module publishes the same one join under globalThis.storybookIndex, the name the interface contract gives it',
  );
  return join;
}

/** A value from the vm context carries that context's own prototypes, so it is copied here. */
function plain(value) {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
}

/** A value as a message may name it, without asking it to convert itself. @param {any} value */
function label(value) {
  const written = JSON.stringify(value);
  return written === undefined ? String(value) : written;
}

/**
 * The reading a page carries for one index: the main frame carried the documented global and the
 * global's own storyStore carries the index. Every index case is handed over in this one shape,
 * which is the fixture page's measured shape.
 * @param {Array<{ id: string, title: string }>} index
 */
function readingOf(index) {
  return { carried: true, storyStore: { index: index } };
}

/**
 * The globals the join must never reach for. `document`, `window`, `navigator`, `fetch`, the two
 * timers and the browser stores are absent from a `node:vm` context altogether; `Date`, `Intl`,
 * `console` and the two other Storybook global names are present in every context there is, so only
 * a trap can catch a module that used them.
 */
const HOST_GLOBALS = [
  'navigator',
  'window',
  'document',
  'performance',
  'Intl',
  'console',
  'Date',
  'setTimeout',
  'setInterval',
  'fetch',
  'XMLHttpRequest',
  'localStorage',
  'sessionStorage',
  'chrome',
  '__STORYBOOK_PREVIEW__',
  '__STORYBOOK_STORY_STORE__',
  '__STORYBOOK_CLIENT_API__',
];

/** A global that throws when it is read, called or constructed, naming itself in the error. */
function tripwire(name) {
  const reached = () => {
    throw new Error('the module reached for ' + name);
  };
  return new Proxy(function tripwire() {}, {
    get: reached,
    set: reached,
    has: reached,
    apply: reached,
    construct: reached,
  });
}

/** The armed-traps context, for the assertions that prove the guard is live. */
function armedContext() {
  const sandbox = {};
  for (const name of HOST_GLOBALS) sandbox[name] = tripwire(name);
  return createContext(sandbox);
}

/**
 * Runs the join *inside* a context where every one of `HOST_GLOBALS` is a trap, and returns the
 * answer it produced. The reading is handed in through the sandbox, so nothing about the call
 * crosses from this realm except the data.
 * @param {any} reading
 */
function guarded(reading) {
  const sandbox = { __reading: reading };
  for (const name of HOST_GLOBALS) sandbox[name] = tripwire(name);
  const context = createContext(sandbox);
  runInContext(MODULE_SOURCE, context);
  return plain(runInContext('angularAiStorybookIndex(__reading)', context));
}

/** A copy of the module with one anchored substitution, refused unless the anchor is unique. */
function mutate(defect, anchor, replacement) {
  const occurrences = MODULE_SOURCE.split(anchor).length - 1;
  assert.equal(
    occurrences,
    1,
    `the ${defect} mutation anchor must appear once in ${MODULE_REL}; it appears ${String(occurrences)} time(s) — restate the mutant instead of deleting it`,
  );
  const mutated = MODULE_SOURCE.replace(anchor, replacement);
  assert.notEqual(
    mutated,
    MODULE_SOURCE,
    `the ${defect} mutation must change the module`,
  );
  return mutated;
}

/** A pin that must redden on a mutant: returns the failure the pin raises on it. */
function reddens(pin, defect) {
  let failure = null;
  try {
    pin();
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure instanceof Error,
    '"' + defect + '" passed its pin, so the mutation is not caught',
  );
  return failure;
}

/** A frozen value, so a join that writes to what it was handed throws rather than passing. */
function deepFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return value;
}

// ---------------------------------------------------------------------- the pins ----

/**
 * The six-key pin: every answer carries exactly the six contract fields, its state and reason are
 * closed words, and no remedy is named anywhere in it. Names the seventh key it found.
 * @param {any} answer
 * @param {string} what
 */
function pinShape(answer, what) {
  assert.ok(
    answer !== null && typeof answer === 'object' && !Array.isArray(answer),
    `${what}: the join answers ${label(answer)}, and an answer is one object`,
  );
  const keys = Object.keys(answer).sort();
  const extra = keys.filter((key) => !ANSWER_KEYS.includes(key));
  const missing = ANSWER_KEYS.filter((key) => !keys.includes(key));
  assert.equal(
    extra.length,
    0,
    `${what}: the answer carries the keys ${label(keys)} where the contract names exactly the six ${label(ANSWER_KEYS)}; a seventh key (${extra.join(', ')}) is a field the contract does not name`,
  );
  assert.equal(
    missing.length,
    0,
    `${what}: the answer is missing the contract key(s) ${missing.join(', ')}; the six ${label(ANSWER_KEYS)} are carried in every state`,
  );
  assert.ok(
    STATES.includes(answer.state),
    `${what}: the join answers the state ${label(answer.state)}, which is not one of ${label(STATES)}`,
  );
  assert.equal(
    Array.isArray(answer.stories) || answer.stories === null,
    true,
    `${what}: stories is the index's own list or null, never ${label(answer.stories)}`,
  );
  if (answer.state === 'index') {
    assert.equal(
      answer.source,
      SOURCE,
      `${what}: an index answer names the one documented global as its source, and it names ${label(answer.source)}`,
    );
    assert.equal(
      Number.isInteger(answer.count) && answer.count >= 0,
      true,
      `${what}: an index answer's count is the index's own length, and it is ${label(answer.count)}`,
    );
    assert.equal(
      Array.isArray(answer.stories),
      true,
      `${what}: an index answer carries the index's rows as a list, and it carries ${label(answer.stories)}`,
    );
    assert.equal(
      answer.reason,
      null,
      `${what}: the index state names no reason for not answering, and it names ${label(answer.reason)}`,
    );
    for (const row of answer.stories) {
      assert.deepEqual(
        Object.keys(row).sort(),
        ['id', 'title'],
        `${what}: a story row carries the two fields the index carried and no third, and this row carries ${label(Object.keys(row).sort())}`,
      );
      assert.equal(
        typeof row.id === 'string' && typeof row.title === 'string',
        true,
        `${what}: a story row's id and title are the index's own strings, and this row is ${label(row)}`,
      );
    }
  } else {
    assert.equal(
      answer.source,
      null,
      `${what}: the source is the documented global's name only in the index state, and it is ${label(answer.source)}`,
    );
    assert.equal(
      answer.count,
      null,
      `${what}: an absence states no count and never count 0, and this answer states count ${label(answer.count)}`,
    );
    assert.equal(
      answer.stories,
      null,
      `${what}: an absence states no story row and never an empty story list, and this answer states stories ${label(answer.stories)}`,
    );
    assert.ok(
      REASONS.includes(answer.reason),
      `${what}: the reason ${label(answer.reason)} is not one of the closed reason words ${label(REASONS)}`,
    );
  }
  pinNoRemedy(answer, what);
}

/**
 * The remedy pin: no answer names a remedy, a cause or a suggestion to add something — the reason
 * word is the whole of what an absence says.
 * @param {any} answer
 * @param {string} what
 */
function pinNoRemedy(answer, what) {
  const named = REMEDY.exec(JSON.stringify(answer));
  assert.equal(
    named,
    null,
    `${what}: the answer carries a remedy, a cause or a suggestion to add something (${named === null ? '' : named[0]}): ${label(answer)} — an answer is its state, its reason word and what it read, and nothing to do`,
  );
}

/**
 * The index pin: the answer is the index answer for this index — its own source, its own count read
 * from the index's length, its own rows in its own order, its own observed reading.
 * @param {(reading: any) => any} join
 * @param {Array<{ id: string, title: string }>} index
 * @param {string} what
 */
function pinIndex(join, index, what) {
  const reading = readingOf(index);
  const answer = plain(join(reading));
  pinShape(answer, what);
  assert.equal(
    answer.state,
    'index',
    `${what}: an index of ${String(index.length)} story(ies) answered ${label(answer.state)} (reason ${label(answer.reason)}) instead of the index answer`,
  );
  assert.equal(
    answer.source,
    SOURCE,
    `${what}: the index answer names the source it read, ${label(SOURCE)}, and it names ${label(answer.source)}`,
  );
  assert.equal(
    answer.count,
    index.length,
    `${what}: the join reports count ${label(answer.count)} where the index's own length is ${String(index.length)} — the count is the length of the story list the index carries, read from the index and never a number the join writes (E2)`,
  );
  assert.equal(
    Array.isArray(answer.stories),
    true,
    `${what}: the index answer's stories is the index's own list, and it is ${label(answer.stories)}`,
  );
  assert.equal(
    answer.stories.length,
    index.length,
    `${what}: the join answers ${String(answer.stories.length)} story row(s) where the index carries ${String(index.length)} — every entry the index carries stays one row in the index's own order, so a shared title or a colliding id is never merged or dropped (E3)`,
  );
  const expected = index.map((entry) => ({
    id: entry.id,
    title: entry.title,
  }));
  assert.deepEqual(
    answer.stories,
    expected,
    `${what}: the join answers the rows ${label(answer.stories)} where the index carries ${label(expected)} — each row is the two fields the index carried, copied as the exact code points the index carries, with no trimming, case-folding, Unicode normalisation or HTML interpretation (E5)`,
  );
  assert.equal(
    answer.count,
    answer.stories.length,
    `${what}: the count ${label(answer.count)} and the ${String(answer.stories.length)} row(s) it answers disagree — the count is the length of the story list the index carries (E2)`,
  );
  assert.equal(
    answer.reason,
    null,
    `${what}: the index answer names no reason for not answering, and it names ${label(answer.reason)}`,
  );
  assert.deepEqual(
    answer.observed,
    plain(reading),
    `${what}: observed quotes the reading the join was given and adds nothing, and it answered ${label(answer.observed)}`,
  );
  return answer;
}

/**
 * The absence pin: the answer carries this one reason word, no source, no count, no story row and no
 * remedy, and never an empty story list or count 0 in its place.
 * @param {(reading: any) => any} join
 * @param {any} reading
 * @param {string} reasonWord
 * @param {string} what
 */
function pinAbsent(join, reading, reasonWord, what) {
  const answer = plain(join(reading));
  pinShape(answer, what);
  const expectedState =
    reasonWord === 'no-storybook-preview-global'
      ? 'storybook-absent'
      : 'index-unreadable';
  assert.equal(
    answer.state,
    expectedState,
    `${what}: the join answers state ${label(answer.state)} where the absence ${label(reasonWord)} belongs — an empty story list or count 0 never stands in place of the named absence ${label(reasonWord)}, and the absence has its own state and is never folded into another answer`,
  );
  assert.equal(
    answer.reason,
    reasonWord,
    `${what}: the join answers reason ${label(answer.reason)} where the absence ${label(reasonWord)} belongs — a mutant that answers an empty story list or count 0 in place of the named absence replaces ${label(reasonWord)}`,
  );
  assert.equal(
    answer.source,
    null,
    `${what}: an absence names no source, and it names ${label(answer.source)}`,
  );
  assert.equal(
    answer.count,
    null,
    `${what}: the join answers count ${label(answer.count)} where the absence ${label(reasonWord)} belongs — no count and never count 0 stands in place of ${label(reasonWord)}`,
  );
  assert.equal(
    answer.stories,
    null,
    `${what}: the join answers the story rows ${label(answer.stories)} where the absence ${label(reasonWord)} belongs — no story row and never an empty story list stands in place of ${label(reasonWord)}`,
  );
  assert.deepEqual(
    answer.observed,
    plain(reading),
    `${what}: observed quotes the reading the join was given for the absence ${label(reasonWord)}, and it answered ${label(answer.observed)}`,
  );
  return answer;
}

/** The six contract fields over a table of readings, so every state is pinned key for key. @param {(reading: any) => any} join */
function pinEveryShape(join) {
  const table = [
    ['the fixture index', readingOf(fixtureIndex())],
    ['the zero-story index', readingOf([])],
    ['a page carrying no global', { carried: false }],
    ['a global carrying no readable index', { carried: true, storyStore: {} }],
    ['the reading not taken', undefined],
  ];
  for (const [what, reading] of table) {
    const answer = plain(join(reading));
    pinShape(answer, `the six-key pin (${what})`);
  }
}

/** The recorded fixture's story index, read from the record T001 wrote. */
function fixtureIndex() {
  const index = RECORD?.fixture?.storyIndex;
  assert.ok(
    Array.isArray(index),
    `${RECORD_REL} carries no fixture.storyIndex list, so the recorded fixture this suite joins is missing`,
  );
  return index;
}

// ------------------------------------------------------------------ the interface ----

describe('the interface and its purity', () => {
  it('publishes one function over the global object, taking one reading and answering the six contract keys', () => {
    const join = standalone();
    assert.equal(join.length, 1, 'the join takes the one reading it reads');
    assert.equal(typeof join, 'function');
    const context = createContext({});
    runInContext(MODULE_SOURCE, context);
    assert.deepEqual(
      Object.getOwnPropertyNames(context).filter((name) =>
        /^angularAi/.test(name),
      ),
      ['angularAiStorybookIndex'],
      'the module publishes one join of its own and nothing else under the angularAi namespace',
    );
    assert.equal(
      context.storybookIndex,
      context.angularAiStorybookIndex,
      'globalThis.storybookIndex is the same one function as globalThis.angularAiStorybookIndex',
    );
    const signature = code(MODULE_SOURCE).match(
      /function storybookIndex\(([^)]*)\)/,
    );
    assert.ok(
      signature !== null,
      'the join is declared as the named function storybookIndex',
    );
    assert.equal(
      signature[1].trim(),
      'reading',
      `the join takes one argument — the reading — and no second one (${label(signature[1])})`,
    );
    pinEveryShape(join);
  });

  it('is pure: no DOM, no network, no URL pattern, no second global and no dependency', () => {
    const body = code(MODULE_SOURCE);
    assert.equal(
      body.split(SOURCE).length - 1,
      1,
      `the module names the one documented global ${label(SOURCE)} exactly once, as its source, and it names it ${String(body.split(SOURCE).length - 1)} time(s)`,
    );
    assert.ok(
      body.includes(`'${SOURCE}'`),
      `the module states the one documented global's own name ${label(SOURCE)} as its source`,
    );
    const withoutSource = body.split(SOURCE).join('');
    assert.equal(
      /__STORYBOOK_[A-Z_]+/.test(withoutSource),
      false,
      `the module reads a second Storybook global: ${
        (withoutSource.match(/__STORYBOOK_[A-Z_]+/) ?? [''])[0]
      } — detection is by ${SOURCE} and nothing else (E11)`,
    );
    for (const [what, pattern] of [
      ['document read', /\bdocument\b/],
      ['window read', /\bwindow\b/],
      ['navigator read', /\bnavigator\b/],
      ['console call', /\bconsole\b/],
      ['clock read', /\b(Date|performance|setTimeout|setInterval)\b/],
      ['network call', /\b(fetch|XMLHttpRequest)\b/],
      ['browser store', /\b(localStorage|sessionStorage)\b/],
      ['extension API read', /\bchrome\b/],
      [
        'DOM query',
        /\b(querySelector|querySelectorAll|getElementById|createElement|getComputedStyle|getAttribute|closest)\b/,
      ],
      [
        'rendered tree read',
        /\b(textContent|innerText|innerHTML|nodeValue|dataset)\b/,
      ],
      ['module load', /\b(require|import|readFileSync)\b/],
      ['process read', /\bprocess\b/],
      ['dynamic code', /\b(eval|new Function)\b/],
    ]) {
      const found = withoutSource.match(pattern);
      assert.equal(
        found,
        null,
        `the module names a ${what} (${found === null ? '' : label(found[0])}), which is a surface the join must not read`,
      );
    }
    for (const [what, pattern] of [
      ['index.json', /index\.json/],
      ['stories.json', /stories\.json/],
      ['iframe.html', /iframe\.html/],
      ['/mcp', /\/mcp/],
      ['an http address', /https?:\/\//],
    ]) {
      assert.equal(
        pattern.test(body),
        false,
        `the module names ${what}, a URL-shaped signal the detection must never read (SC3, E12)`,
      );
    }
    assert.deepEqual(
      body.match(/globalThis\.[A-Za-z_$][\w$]*/g),
      ['globalThis.angularAiStorybookIndex', 'globalThis.storybookIndex'],
      'the module writes nothing into the page: its only global writes are its one publication',
    );
  });

  it('reads nothing but its one argument: trapped-global node:vm contexts answer identically to the bare realm', () => {
    const armed = armedContext();
    for (const name of [
      'document',
      'window',
      'navigator',
      'fetch',
      'console',
      '__STORYBOOK_STORY_STORE__',
    ]) {
      assert.throws(
        () => runInContext(`${name}.toString()`, armed),
        new RegExp('reached for ' + name),
        `the ${name} trap must bite, or the guard is decoration`,
      );
    }
    assert.throws(
      () => runInContext('Date.now()', armed),
      /reached for Date/,
      'the Date trap must bite, or the guard is decoration',
    );

    const join = standalone();
    const fixture = fixtureIndex();
    const table = [
      ['the fixture index', readingOf(fixture)],
      ['the zero-story index', readingOf([])],
      ['a page carrying no global', { carried: false }],
      [
        'a global carrying no readable index',
        { carried: true, storyStore: {} },
      ],
      ['the reading not taken', undefined],
    ];
    for (const [what, reading] of table) {
      const first = guarded(reading);
      const second = guarded(reading);
      const bare = plain(join(reading));
      assert.deepEqual(
        second,
        first,
        `two trapped node:vm contexts answer ${what} identically`,
      );
      assert.deepEqual(
        first,
        bare,
        `the trapped answer for ${what} is the bare realm's answer, so nothing the traps hide was read`,
      );
    }

    // A second argument is not read: the join takes one reading and no facts beside it.
    const other = readingOf([{ id: 'other--default', title: 'Other' }]);
    assert.notDeepEqual(
      plain(join(other)),
      plain(join(readingOf(fixture))),
      'the second reading must be one that would move the answer if it were read',
    );
    assert.deepEqual(
      plain(join(readingOf(fixture), other)),
      plain(join(readingOf(fixture))),
      'the join reads one argument — the reading — and a second one moves no field of the answer',
    );
    assert.deepEqual(
      plain(join(readingOf(fixture), null, other)),
      plain(join(readingOf(fixture))),
      'nor does a third',
    );
  });

  it('throws on no input and answers reading-not-taken for a reading it was not given', () => {
    const join = standalone();
    const throwing = new Proxy(
      {},
      {
        get() {
          throw new Error('no read');
        },
        has() {
          throw new Error('no has');
        },
        getOwnPropertyDescriptor() {
          return { configurable: true, enumerable: true, value: undefined };
        },
      },
    );
    const inputs = [
      ['undefined', undefined],
      ['null', null],
      ['zero', 0],
      ['a number', 42],
      ['NaN', NaN],
      ['an empty string', ''],
      ['a name', 'storybook'],
      ['a boolean', true],
      ['a function', () => {}],
      ['an array', []],
      ['a date', new Date(0)],
      ['a record whose every read throws', throwing],
      ['an empty object carrying no carried flag', {}],
      ['a carried flag that is not a boolean', { carried: 'yes' }],
      [
        'a carried flag whose getter throws',
        {
          get carried() {
            throw new Error('no carried');
          },
        },
      ],
    ];
    for (const [what, input] of inputs) {
      let answer = null;
      assert.doesNotThrow(() => {
        answer = plain(join(input));
      }, `the join throws on ${what}, and the contract says it throws on no input`);
      pinShape(answer, `the reading-not-taken pin (${what})`);
      assert.equal(
        answer.state,
        'index-unreadable',
        `the reading-not-taken pin (${what}): a reading the join was not given is not an index answer (${label(answer.state)})`,
      );
      assert.equal(
        answer.reason,
        'reading-not-taken',
        `the reading-not-taken pin (${what}): the join answers reason ${label(answer.reason)} where reading-not-taken belongs — a made-up index is not an answer`,
      );
      assert.equal(answer.source, null);
      assert.equal(answer.count, null);
      assert.equal(answer.stories, null);
      if (
        input === undefined ||
        input === null ||
        typeof input !== 'object' ||
        Array.isArray(input)
      ) {
        assert.equal(
          answer.observed,
          null,
          `the reading-not-taken pin (${what}): a reading the join was not given quotes nothing, and observed is ${label(answer.observed)}`,
        );
      }
    }
  });

  it('mutates nothing it is handed and quotes the reading in observed without pointing into it', () => {
    const join = standalone();
    const fixture = fixtureIndex();
    const reading = readingOf(fixture.map((entry) => ({ ...entry })));
    deepFreeze(reading);
    const before = JSON.stringify(reading);
    let answer = null;
    assert.doesNotThrow(() => {
      answer = join(reading);
    }, 'the join wrote to a frozen reading, so it is not a pure read');
    const first = plain(answer);
    pinIndex(join, fixture, 'the frozen reading pin');
    assert.equal(
      JSON.stringify(reading),
      before,
      'the join mutated the reading it was handed',
    );
    assert.notEqual(
      answer.stories,
      reading.storyStore.index,
      'the answer must quote the reading, not point into it',
    );
    assert.notEqual(
      answer.stories[0],
      reading.storyStore.index[0],
      'each row must be a fresh object, so a caller cannot move the reading by writing the answer',
    );
    assert.notEqual(
      answer.observed,
      reading,
      'observed must be a copy of the reading, not the reading itself',
    );
    answer.stories[0].title = 'mutated';
    answer.observed.carried = false;
    assert.equal(
      reading.storyStore.index[0].title,
      fixture[0].title,
      'the reading moved when the answer was written, so the answer points into the reading',
    );
    assert.equal(
      reading.carried,
      true,
      'the observed copy points into the reading',
    );
    const second = plain(join(reading));
    assert.deepEqual(
      second,
      first,
      'two calls over the same reading answer the same value, so the join holds no state',
    );
    assert.notEqual(
      join(reading),
      join(reading),
      'each call answers a fresh object',
    );
  });
});

// ------------------------------------------------------------------ the index answer ----

describe('the index answer', () => {
  it('E1/E2: the recorded fixture index of three stories reports count 3, the index own rows in its own order', () => {
    const index = fixtureIndex();
    assert.equal(
      index.length,
      3,
      `${RECORD_REL} fixture.storyIndex carries ${String(index.length)} stories, and the recorded fixture T001 measured carries 3`,
    );
    const answer = pinIndex(standalone(), index, 'the recorded fixture index');
    assert.deepEqual(
      answer.stories,
      index.map((entry) => ({ id: entry.id, title: entry.title })),
      'the joined rows are the recorded fixture index rows, in the record order',
    );
    assert.equal(
      JSON.stringify(answer.stories[0]),
      '{"id":"storybook-fixture--default","title":"Storybook Fixture — café <b>bold</b>"}',
      `${RECORD_REL} carries the first fixture row verbatim, and the join answered ${label(answer.stories[0])}`,
    );
    console.log(
      `recorded fixture: ${String(index.length)} stories joined, count ${String(answer.count)}, source ${String(answer.source)}`,
    );
  });

  it('E1/E2: indexes of zero, one, two and three stories report zero, one, two and three', () => {
    const join = standalone();
    const one = [{ id: 'one--default', title: 'One' }];
    const two = [
      { id: 'two--default', title: 'Two' },
      { id: 'two--second', title: 'Two second' },
    ];
    const three = [
      { id: 'three--default', title: 'Three' },
      { id: 'three--second', title: 'Three second' },
      { id: 'three--third', title: 'Three third' },
    ];
    const counts = [];
    for (const [what, index] of [
      ['zero', []],
      ['one', one],
      ['two', two],
      ['three', three],
    ]) {
      const answer = pinIndex(join, index, `the index of ${what} stories`);
      counts.push(answer.count);
    }
    assert.deepEqual(
      counts,
      [0, 1, 2, 3],
      `indexes of zero, one, two and three stories reported ${label(counts)} instead of 0, 1, 2 and 3`,
    );
    const zero = pinIndex(join, [], 'the zero-story index');
    assert.equal(
      zero.state,
      'index',
      'an index carrying zero stories is the index answer, never the non-Storybook absence',
    );
    assert.equal(zero.count, 0, 'a zero-story index reports count 0');
    assert.deepEqual(
      zero.stories,
      [],
      'a zero-story index answers no story rows and is still the index answer',
    );
  });

  it('E1: the index is read from the value the global carried — the store own index or the global own index — and from nowhere else', () => {
    const join = standalone();
    const rows = [
      { id: 'scope--first', title: 'First' },
      { id: 'scope--second', title: 'Second' },
    ];
    const fromStore = plain(join(readingOf(rows)));
    assert.equal(fromStore.state, 'index');
    assert.equal(fromStore.count, rows.length);
    assert.deepEqual(fromStore.stories, rows);

    const fromOwnIndex = plain(join({ carried: true, index: rows }));
    assert.equal(
      fromOwnIndex.state,
      'index',
      'the global own index, where the store carries none, is the index the answer reads',
    );
    assert.equal(fromOwnIndex.count, rows.length);
    assert.deepEqual(fromOwnIndex.stories, rows);

    const other = [{ id: 'other--default', title: 'Other' }];
    const storeWins = plain(
      join({ carried: true, storyStore: { index: rows }, index: other }),
    );
    assert.deepEqual(
      storeWins.stories,
      rows,
      'the store own index is the value the index was read from, ahead of a second index beside it',
    );

    for (const reading of [
      { carried: true, stories: rows, entries: rows },
      { carried: true, preview: { storyStore: { index: rows } } },
      { carried: true, storyStore: { entries: rows } },
    ]) {
      const answer = plain(join(reading));
      assert.equal(
        answer.reason,
        'story-index-unreadable',
        `a reading carrying ${label(reading)} names no readable index, and the join answered ${label(answer.reason)}`,
      );
      assert.equal(
        answer.count,
        null,
        'an index read from a field the global did not carry would be a fabricated reading',
      );
    }
  });

  it('E3: the order is the index own and two entries sharing a title stay two rows', () => {
    const join = standalone();
    const fixture = fixtureIndex();
    assert.equal(
      fixture[0].title,
      fixture[1].title,
      'the recorded fixture carries two entries sharing a title',
    );
    assert.notEqual(
      fixture[0].id,
      fixture[1].id,
      'the two entries sharing a title carry different ids',
    );
    const answer = pinIndex(join, fixture, 'the fixture sharing a title');
    assert.deepEqual(
      answer.stories.map((row) => row.id),
      [
        'storybook-fixture--default',
        'storybook-fixture--labeled',
        'example--default',
      ],
      `the joined ids are ${label(answer.stories.map((row) => row.id))}, and the fixture carries three entries in that order`,
    );
    assert.equal(
      answer.stories.filter((row) => row.title === fixture[0].title).length,
      2,
      'two entries sharing a title stay two rows because their ids differ, and the join merged them',
    );

    // The order is the index's own: reversing the index reverses the rows and nothing sorts them.
    const reversed = [...fixture].reverse();
    const backward = pinIndex(join, reversed, 'the reversed fixture');
    assert.deepEqual(
      backward.stories.map((row) => row.id),
      [
        'example--default',
        'storybook-fixture--labeled',
        'storybook-fixture--default',
      ],
      `the joined rows are ${label(backward.stories.map((row) => row.id))}, and the index carries them in that reversed order`,
    );
    assert.notEqual(
      backward.stories[0].id,
      answer.stories[0].id,
      'the join ignores the index order, so a sorted or re-ordered list passes as the index own order',
    );
  });

  it('E4: an entry whose title equals another entry id and an id carrying --, : and - stay one row each with both fields as carried', () => {
    const join = standalone();
    const index = [
      {
        id: 'storybook-fixture--labeled',
        title: 'example--default',
      },
      {
        id: 'example--default',
        title: 'storybook-fixture--labeled',
      },
      {
        id: 'scope:panel--variants-v2',
        title: 'Scope: panel — variants v2',
      },
    ];
    const answer = pinIndex(join, index, 'the colliding ids and titles');
    assert.deepEqual(
      answer.stories.map((row) => row.id),
      [
        'storybook-fixture--labeled',
        'example--default',
        'scope:panel--variants-v2',
      ],
      `the joined ids are ${label(answer.stories.map((row) => row.id))} — an id carrying --, : and - is never split and an entry is never merged`,
    );
    assert.deepEqual(
      answer.stories.map((row) => row.title),
      [
        'example--default',
        'storybook-fixture--labeled',
        'Scope: panel — variants v2',
      ],
      `the joined titles are ${label(answer.stories.map((row) => row.title))} — a title equal to another entry id stays its own row, printed as carried`,
    );
    assert.equal(
      answer.count,
      3,
      'every entry stays one row, so the count is 3',
    );
  });

  it('E5: ids and titles arrive as the exact code points the index carries — no trim, case-fold, normalisation or HTML interpretation', () => {
    const join = standalone();
    const decomposed = 'Cafe\u0301';
    const combined = 'Caf\u00e9';
    assert.notEqual(
      decomposed,
      combined,
      'the two spellings are different code-point sequences, so a normalisation moves one into the other',
    );
    const markup = '  <b>bold</b> café — Ångström \u{1F600}  ';
    const index = [
      { id: 'Example--DEFAULT', title: markup },
      { id: 'example--default', title: decomposed },
    ];
    const answer = pinIndex(join, index, 'the exact code points');
    assert.equal(
      answer.stories[0].id,
      'Example--DEFAULT',
      'the id keeps its own case exactly as the index carried it',
    );
    assert.equal(
      answer.stories[0].title,
      markup,
      `the title is carried verbatim as the index's code points, and the join answered ${label(answer.stories[0].title)}`,
    );
    assert.equal(
      Array.from(answer.stories[0].title).length,
      Array.from(markup).length,
      'the title keeps its leading and trailing spaces and every code point',
    );
    assert.equal(
      answer.stories[0].title.includes('<b>bold</b>'),
      true,
      'markup in a title is carried as characters and never interpreted as HTML',
    );
    assert.equal(
      answer.stories[1].title,
      decomposed,
      `a combining code point is not normalised into its precomposed form: ${label(answer.stories[1].title)}`,
    );
    assert.notEqual(
      answer.stories[1].title,
      combined,
      'the title must not be Unicode-normalised (NFC)',
    );
    assert.equal(
      answer.stories[1].id,
      'example--default',
      'a lower-cased id stays lower-cased as the index carried it',
    );
  });

  it('AC2: every story row carries the two fields the index carried and no third', () => {
    const join = standalone();
    const index = [
      {
        id: 'with--extras',
        title: 'With extras',
        name: 'With extras story',
        importPath: './with.stories.ts',
        meta: { id: 'nested' },
      },
      { id: 'plain--one', title: 'Plain' },
    ];
    const answer = pinIndex(join, index, 'the entries carrying extra fields');
    assert.deepEqual(
      answer.stories.map((row) => Object.keys(row).sort()),
      [
        ['id', 'title'],
        ['id', 'title'],
      ],
      `a row is the two fields the index carried and no third, and the rows carry ${label(answer.stories.map((row) => Object.keys(row).sort()))}`,
    );
    assert.equal(
      JSON.stringify(answer.stories).includes('importPath'),
      false,
      'no field the index carried beyond id and title reaches a row',
    );
  });
});

// ------------------------------------------------------------------ the two absences ----

describe('the two absences', () => {
  it('AC4/E8/N3: a page whose main frame carried no global answers no-storybook-preview-global with no count, no story row and no remedy', () => {
    const join = standalone();
    const fixture = fixtureIndex();
    const readings = [
      ['a plain page carrying nothing', { carried: false }],
      [
        'a page carrying no global and no other field',
        { carried: false, url: '/iframe.html?id=example--default' },
      ],
      [
        'a page carrying no global but an index-shaped field beside the flag',
        { carried: false, storyStore: { index: fixture } },
      ],
    ];
    for (const [what, reading] of readings) {
      const answer = pinAbsent(
        join,
        reading,
        'no-storybook-preview-global',
        `the non-Storybook page (${what})`,
      );
      assert.equal(
        answer.state,
        'storybook-absent',
        `the non-Storybook page (${what}) answers storybook-absent, never an index answer`,
      );
      assert.equal(
        answer.count,
        null,
        `the non-Storybook page (${what}) carries no count and never count 0`,
      );
      assert.equal(
        answer.stories,
        null,
        `the non-Storybook page (${what}) carries no story row and never an empty story list`,
      );
    }
    // The URL in the reading is quoted and never read: a page whose URL looks like a Storybook
    // preview with no global is the non-Storybook absence (E9, E12).
    const urlShaped = pinAbsent(
      join,
      {
        carried: false,
        url: 'http://127.0.0.1:6006/iframe.html?id=example--default',
      },
      'no-storybook-preview-global',
      'the Storybook-looking URL carrying no global',
    );
    assert.equal(urlShaped.state, 'storybook-absent');
  });

  it('AC4/E9/E10: a global carrying no readable index answers story-index-unreadable, never the non-Storybook word and never count 0', () => {
    const join = standalone();
    const readings = [
      ['the global carried no value', { carried: true }],
      ['the store is null', { carried: true, storyStore: null }],
      ['the store is a string', { carried: true, storyStore: 'not a store' }],
      ['the store carries no index', { carried: true, storyStore: {} }],
      [
        'the store index is not a list',
        { carried: true, storyStore: { index: 'not a list' } },
      ],
      [
        'the store index is an object',
        {
          carried: true,
          storyStore: { index: { a: { id: 'a', title: 'A' } } },
        },
      ],
      [
        'the store index carries no entries',
        { carried: true, storyStore: { index: null } },
      ],
      ['an entry is null', { carried: true, storyStore: { index: [null] } }],
      [
        'an entry carries no title',
        { carried: true, storyStore: { index: [{ id: 'example--default' }] } },
      ],
      [
        'an entry id is not a string',
        { carried: true, storyStore: { index: [{ id: 1, title: 'One' }] } },
      ],
      [
        'an entry title is not a string',
        { carried: true, storyStore: { index: [{ id: 'one', title: 2 }] } },
      ],
      [
        'one entry is malformed among readable ones',
        {
          carried: true,
          storyStore: { index: [{ id: 'one', title: 'One' }, 'oops'] },
        },
      ],
      ['the global own index is not a list', { carried: true, index: 7 }],
    ];
    for (const [what, reading] of readings) {
      const answer = pinAbsent(
        join,
        reading,
        'story-index-unreadable',
        `the unreadable index (${what})`,
      );
      assert.notEqual(
        answer.reason,
        'no-storybook-preview-global',
        `the unreadable index (${what}) must never answer the non-Storybook word: the global was carried`,
      );
      assert.notEqual(
        answer.count,
        0,
        `the unreadable index (${what}) must never answer count 0`,
      );
      assert.notEqual(
        JSON.stringify(answer.stories),
        '[]',
        `the unreadable index (${what}) must never answer an empty story list`,
      );
    }
  });

  it('E10/N6: neither absence carries a remedy, and no string the module can answer with names one', () => {
    const join = standalone();
    for (const [what, reading, reason] of [
      [
        'the non-Storybook page',
        { carried: false },
        'no-storybook-preview-global',
      ],
      [
        'the unreadable index',
        { carried: true, storyStore: {} },
        'story-index-unreadable',
      ],
      ['the reading not taken', undefined, 'reading-not-taken'],
    ]) {
      const answer = plain(join(reading));
      assert.equal(answer.reason, reason);
      assert.equal(
        REMEDY.test(JSON.stringify(answer)),
        false,
        `${what} carries a remedy, a cause or a suggestion to add something: ${label(answer)}`,
      );
    }
    const literals = literalsOf(code(MODULE_SOURCE));
    assert.ok(
      literals.length > 0,
      'the literal scan must find the module own string literals, or it reads nothing',
    );
    for (const literal of literals) {
      assert.equal(
        REMEDY.test(literal),
        false,
        `a string the module can answer with names a remedy, a cause or a suggestion to add something: ${label(literal)}`,
      );
      assert.equal(
        URL_SIGNAL.test(literal),
        false,
        `a string the module can answer with is URL-shaped: ${label(literal)}`,
      );
    }
    const contractWords = [
      'index',
      'storybook-absent',
      'index-unreadable',
      'no-storybook-preview-global',
      'story-index-unreadable',
      'reading-not-taken',
    ];
    for (const word of contractWords) {
      assert.ok(
        literals.includes(word),
        `the contract word ${label(word)} is not one the module can answer with; its literals are ${label(literals)}`,
      );
    }
  });

  it('AC4: a reading whose page carried no global does not read an index it happens to carry', () => {
    const join = standalone();
    const fixture = fixtureIndex();
    const answer = pinAbsent(
      join,
      { carried: false, storyStore: { index: fixture }, index: fixture },
      'no-storybook-preview-global',
      'the non-Storybook page carrying an index-shaped field',
    );
    assert.equal(
      answer.reason,
      'no-storybook-preview-global',
      'presence of the global is the only detection: a flag saying it was not carried is answered as the absence',
    );
    assert.equal(answer.count, null);
    assert.equal(answer.stories, null);
  });
});

// ------------------------------------------------------------------ the mutants ----

describe('the mutants', () => {
  it('AC1 mutant: a seventh key returning from an in-memory copy reddens the six-key pin, naming it', (t) => {
    pinEveryShape(standalone());
    const mutated = mutate(
      'the seventh key',
      `      reason: reason,
      observed: observed,
    };`,
      `      reason: reason,
      observed: observed,
      surface: 'story-index',
    };`,
    );
    const join = standalone(mutated);
    const answered = plain(join(readingOf(fixtureIndex())));
    assert.deepEqual(
      Object.keys(answered).sort(),
      [...ANSWER_KEYS, 'surface'].sort(),
      'the mutant answers a seventh field the contract does not name — the bite',
    );
    const failure = reddens(
      () => pinEveryShape(join),
      'a seventh key returning from the answer',
    );
    assert.match(
      failure.message,
      /surface/,
      `the refusal must name the seventh key it found; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /seventh key/,
      `the refusal must say a seventh key is what it found; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /six/,
      `the refusal must state the contract's six keys; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC1 seventh-key mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('E2/AC3 mutant: a count of one more than the index carries reddens the count pin, naming 4 against the index own length 3', (t) => {
    const join = standalone();
    const fixture = fixtureIndex();
    pinIndex(join, fixture, 'the untouched module');
    const mutated = mutate(
      'the count plus one',
      '    return answer(INDEX, SOURCE, read.length, read.rows, null, observed);',
      '    return answer(INDEX, SOURCE, read.length + 1, read.rows, null, observed);',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(readingOf(fixture)));
    assert.equal(
      answered.count,
      fixture.length + 1,
      'the mutant reports one more than the index carries — the bite',
    );
    const failure = reddens(
      () => pinIndex(mutantJoin, fixture, 'the count-plus-one mutant'),
      'a count of one more than the index carries',
    );
    assert.match(
      failure.message,
      /count 4/,
      `the refusal must name the count the mutant reported (4); it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /3/,
      `the refusal must name the index own length (3); it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /own length/,
      `the refusal must say the count is the index own length; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`E2 count+1 mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('E2/AC3 mutant: a literal count reddens the count pin on an index of two stories, naming 3 against 2', (t) => {
    const two = [
      { id: 'two--default', title: 'Two' },
      { id: 'two--second', title: 'Two second' },
    ];
    const join = standalone();
    pinIndex(join, two, 'the untouched module');
    const mutated = mutate(
      'the literal count',
      '    return answer(INDEX, SOURCE, read.length, read.rows, null, observed);',
      '    return answer(INDEX, SOURCE, 3, read.rows, null, observed);',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(readingOf(two)));
    assert.equal(
      answered.count,
      3,
      'the mutant writes the literal 3 where the index carries 2 — the bite',
    );
    const failure = reddens(
      () => pinIndex(mutantJoin, two, 'the literal-count mutant'),
      'a literal count',
    );
    assert.match(
      failure.message,
      /count 3/,
      `the refusal must name the literal the mutant reported (3); it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /own length is 2/,
      `the refusal must name the index own length (2); it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `E2 literal-count mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('E2/AC3 mutant: the count of unique titles reddens the count pin, naming 2 against the index own length 3', (t) => {
    const join = standalone();
    const fixture = fixtureIndex();
    pinIndex(join, fixture, 'the untouched module');
    const uniqueTitles = new Set(fixture.map((entry) => entry.title)).size;
    assert.equal(
      uniqueTitles,
      2,
      `the recorded fixture carries ${String(uniqueTitles)} unique titles among its 3 stories, so the unique-title mutant reports 2`,
    );
    const mutated = mutate(
      'the count of unique titles',
      '    return answer(INDEX, SOURCE, read.length, read.rows, null, observed);',
      '    return answer(INDEX, SOURCE, new Set(read.rows.map((row) => row.title)).size, read.rows, null, observed);',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(readingOf(fixture)));
    assert.equal(
      answered.count,
      2,
      'the mutant counts unique titles where the index carries 3 stories — the bite',
    );
    const failure = reddens(
      () => pinIndex(mutantJoin, fixture, 'the unique-title mutant'),
      'the count of unique titles',
    );
    assert.match(
      failure.message,
      /count 2/,
      `the refusal must name the count the mutant reported (2); it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /3/,
      `the refusal must name the index own length (3); it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `E2 unique-title mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC4/N3 mutant: an empty list and count 0 standing where no-storybook-preview-global belongs reddens the absence pin, naming the absence', (t) => {
    const join = standalone();
    pinAbsent(
      join,
      { carried: false },
      'no-storybook-preview-global',
      'the untouched module',
    );
    const mutated = mutate(
      'the empty list replacing the non-Storybook absence',
      `    if (carried !== true) {
      return answer(
        STORYBOOK_ABSENT,
        null,
        null,
        null,
        NO_STORYBOOK_PREVIEW_GLOBAL,
        observed,
      );
    }`,
      `    if (carried !== true) {
      return answer(INDEX, SOURCE, 0, [], null, observed);
    }`,
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin({ carried: false }));
    assert.equal(answered.count, 0, 'the mutant answers count 0 — the bite');
    assert.deepEqual(
      answered.stories,
      [],
      'the mutant answers an empty story list — the bite',
    );
    const failure = reddens(
      () =>
        pinAbsent(
          mutantJoin,
          { carried: false },
          'no-storybook-preview-global',
          'the empty-list mutant',
        ),
      'an empty list and count 0 standing where the non-Storybook absence belongs',
    );
    assert.match(
      failure.message,
      /no-storybook-preview-global/,
      `the refusal must name the absence the mutant replaced; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /empty story list|count 0|count/,
      `the refusal must name the empty list or count 0 the mutant answered; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`E8 empty-list mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('AC4/N3 mutant: an empty list and count 0 standing where story-index-unreadable belongs reddens the absence pin, naming the absence', (t) => {
    const join = standalone();
    const reading = { carried: true, storyStore: {} };
    pinAbsent(join, reading, 'story-index-unreadable', 'the untouched module');
    const mutated = mutate(
      'the empty list replacing the index-unreadable absence',
      `    if (read === null) {
      return answer(
        INDEX_UNREADABLE,
        null,
        null,
        null,
        STORY_INDEX_UNREADABLE,
        observed,
      );
    }`,
      `    if (read === null) {
      return answer(INDEX, SOURCE, 0, [], null, observed);
    }`,
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(reading));
    assert.equal(answered.count, 0, 'the mutant answers count 0 — the bite');
    assert.deepEqual(
      answered.stories,
      [],
      'the mutant answers an empty story list — the bite',
    );
    const failure = reddens(
      () =>
        pinAbsent(
          mutantJoin,
          reading,
          'story-index-unreadable',
          'the empty-list mutant',
        ),
      'an empty list and count 0 standing where the index-unreadable absence belongs',
    );
    assert.match(
      failure.message,
      /story-index-unreadable/,
      `the refusal must name the absence the mutant replaced; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /empty story list|count 0|count/,
      `the refusal must name the empty list or count 0 the mutant answered; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `E9/E10 empty-list mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('N6 mutant: a remedy sentence added to an absence answer reddens the remedy pin and the six-key pin, naming the remedy', (t) => {
    const join = standalone();
    pinAbsent(
      join,
      { carried: false },
      'no-storybook-preview-global',
      'the untouched module',
    );
    const remedy = 'install Storybook and add its addon';
    const mutated = mutate(
      'the remedy sentence',
      `    if (carried !== true) {
      return answer(
        STORYBOOK_ABSENT,
        null,
        null,
        null,
        NO_STORYBOOK_PREVIEW_GLOBAL,
        observed,
      );
    }`,
      `    if (carried !== true) {
      return {
        ...answer(
          STORYBOOK_ABSENT,
          null,
          null,
          null,
          NO_STORYBOOK_PREVIEW_GLOBAL,
          observed,
        ),
        remedy: '${remedy}',
      };
    }`,
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin({ carried: false }));
    assert.equal(
      answered.remedy,
      remedy,
      'the mutant answers a remedy — the bite',
    );
    assert.match(
      JSON.stringify(answered),
      REMEDY,
      'and the remedy names a suggestion the absence must not carry',
    );
    const shapeFailure = reddens(
      () =>
        pinAbsent(
          mutantJoin,
          { carried: false },
          'no-storybook-preview-global',
          'the remedy mutant',
        ),
      'a remedy sentence in the absence answer',
    );
    assert.match(
      shapeFailure.message,
      /seventh key/,
      `the six-key refusal must name a seventh key; it produced ${label(shapeFailure.message.slice(0, 400))}`,
    );
    assert.match(
      shapeFailure.message,
      /remedy/,
      `the refusal must name the remedy key it found; it produced ${label(shapeFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `N6 remedy mutant red (six-key): ${shapeFailure.message.split('\n')[0]}`,
    );
    const named = reddens(
      () =>
        pinNoRemedy(plain(mutantJoin({ carried: false })), 'the remedy mutant'),
      'a remedy sentence in the absence answer',
    );
    assert.match(
      named.message,
      /carries a remedy/,
      `the remedy refusal must say a remedy is what it found; it produced ${label(named.message.slice(0, 400))}`,
    );
    assert.ok(
      named.message.includes(remedy),
      `the remedy refusal must name the remedy string the mutant added; it produced ${label(named.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `N6 remedy mutant red (remedy scan): ${named.message.split('\n')[0]}`,
    );
  });

  it('E3 mutant: merging entries by title reddens the rows pin, naming the row it lost', (t) => {
    const join = standalone();
    const fixture = fixtureIndex();
    pinIndex(join, fixture, 'the untouched module');
    const mutated = mutate(
      'the merge by title',
      '      rows.push({ id: id, title: title });',
      '      if (!rows.some((row) => row.title === title)) {\n        rows.push({ id: id, title: title });\n      }',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(readingOf(fixture)));
    assert.equal(
      answered.stories.length,
      2,
      'the mutant merges the two entries sharing a title into one row — the bite',
    );
    const failure = reddens(
      () => pinIndex(mutantJoin, fixture, 'the merge-by-title mutant'),
      'merging entries by title',
    );
    assert.match(
      failure.message,
      /2 story row\(s\)/,
      `the refusal must name the rows the mutant answered (2); it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /3/,
      `the refusal must name the rows the index carries (3); it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`E3 merge mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('E5 mutant: trimming and case-folding a title reddens the E5 pin, naming the string it changed', (t) => {
    const join = standalone();
    const markup = '  <b>Bold</b> Café  ';
    const index = [{ id: 'example--default', title: markup }];
    pinIndex(join, index, 'the untouched module');
    const mutated = mutate(
      'the trim and case fold',
      '      rows.push({ id: id, title: title });',
      '      rows.push({ id: id, title: title.trim().toLowerCase() });',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(readingOf(index)));
    assert.equal(
      answered.stories[0].title,
      '<b>bold</b> café',
      'the mutant trims and case-folds the title — the bite',
    );
    assert.notEqual(
      answered.stories[0].title,
      markup,
      'the mutant title must differ from the index own code points',
    );
    const failure = reddens(
      () => pinIndex(mutantJoin, index, 'the trim-and-fold mutant'),
      'trimming and case-folding a title',
    );
    assert.match(
      failure.message,
      /E5/,
      `the refusal must name E5, the encoding edge; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(JSON.stringify(markup)),
      `the refusal must name the string the index carried, and it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`E5 fold mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('AC6: the committed module bytes are unchanged after every mutant ran, and this suite wrote nothing', () => {
    const now = readFileSync(join(ROOT, ...MODULE_REL.split('/')));
    assert.equal(
      sha256(now),
      MODULE_SHA_AT_LOAD,
      `${MODULE_REL} changed across this run: ${String(MODULE_SOURCE.length)} bytes became ${String(now.length)}, and every mutant must be applied to an in-memory copy`,
    );
    assert.equal(
      now.toString('utf8'),
      MODULE_SOURCE,
      `${MODULE_REL} is not the committed text this suite read at load`,
    );
    assert.equal(
      sha256(readFileSync(join(ROOT, ...RECORD_REL.split('/')))),
      RECORD_SHA_AT_LOAD,
      `${RECORD_REL} changed across this run, and this suite reads it and never writes it`,
    );
    const own = readFileSync(SELF_PATH, 'utf8');
    for (const call of [
      'write' + 'FileSync(',
      'append' + 'FileSync(',
      'createWrite' + 'Stream(',
      'rename' + 'Sync(',
    ]) {
      assert.equal(
        own.includes(call),
        false,
        `this suite names ${label(call)}, so it writes a file: the module is read, mutated in memory and pinned, and nothing is captured`,
      );
    }
    assert.ok(
      own.includes('readFileSync('),
      'this suite must read the committed module and record rather than restate them, and it reads nothing',
    );
    console.log(
      `committed module: ${String(MODULE_SHA_AT_LOAD)} (${String(MODULE_SOURCE.length)} bytes) unchanged before and after every mutant`,
    );
  });
});
