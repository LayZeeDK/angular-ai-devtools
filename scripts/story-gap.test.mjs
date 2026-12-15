// M076 T002 — the pure story-gap join: the two gap kinds over the component record and M075's story
// index answer, or the named absence of one of its inputs, held to the recorded fixture pair.
//
// `extension/story-gap.js` is evaluated in a bare `node:vm` context from its committed text and
// reads exactly the two inputs it is handed: M075's story index answer (`{ state, source, count,
// stories, reason, observed }`) and the component record `extension/component-search.js` reads
// (`{ components: [{ name, instanceCount }], source }`). The fixture is not typed here:
// `research/raw/m076-story-gap-inputs.json` holds the recorded pair T001 published.
//
// The join key is derived, never assumed: a story's derived component name is the leading segment of
// its `id` before the first `--`, or the whole `id` where it carries none, compared code-point for
// code-point with a component's `name`, with no trimming, case-folding, Unicode normalisation,
// substring matching or title matching.
//
// Each mutant the intent names for this join is proved against the untouched module first, applied
// to an in-memory copy, and the last test proves the committed module's bytes are unchanged.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

/** The module this task publishes and the recorded fixture pair it joins, both read as they stand. */
const MODULE_REL = 'extension/story-gap.js';
const RECORD_REL = 'research/raw/m076-story-gap-inputs.json';

/** @param {string} rel @returns {string} */
function committed(rel) {
  return readFileSync(join(ROOT, ...rel.split('/')), 'utf8');
}

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

const MODULE_SOURCE = committed(MODULE_REL);
const RECORD_TEXT = committed(RECORD_REL);
const RECORD = JSON.parse(RECORD_TEXT);
const MODULE_SHA_AT_LOAD = sha256(MODULE_SOURCE);
const RECORD_SHA_AT_LOAD = sha256(RECORD_TEXT);

/** The five answer fields, the five states and the closed reason words, and no others. */
const ANSWER_KEYS = ['observed', 'reason', 'state', 'uncovered', 'unknown'];
const STATES = [
  'gap',
  'covered',
  'storybook-absent',
  'index-unreadable',
  'record-unreadable',
];
const REASONS = [
  'no-storybook-preview-global',
  'story-index-unreadable',
  'reading-not-taken',
  'agent-not-installed',
  'no-profiler',
  'enumerate-without-getter',
  'unreadable-source',
  'unreadable-record',
];
const COMPONENT_REASONS = [
  'agent-not-installed',
  'no-profiler',
  'enumerate-without-getter',
  'unreadable-source',
  'unreadable-record',
];

/** The words a remedy, a suggested story or a generated file is written with, and an answer never is. */
const REMEDY =
  /\b(remedy|remedies|fix|fixes|install|installs|addon|addons|configure|suggestion|suggestions|suggest|should|must|scaffold|upgrade|migrate|instead|generated|generate|generates)\b/i;

/** A URL-shaped signal the join must never read. */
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
  const join = context.angularAiStoryGap;
  assert.equal(
    typeof join,
    'function',
    'the module must publish the join itself on globalThis.angularAiStoryGap',
  );
  assert.equal(
    context.storyGap,
    join,
    'the module publishes the same one join under globalThis.storyGap, the name the interface contract gives it',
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

/** A story index answer in M075's readable `index` state over these rows. */
function indexAnswerOf(stories) {
  return {
    state: 'index',
    source: 'window.__STORYBOOK_PREVIEW__',
    count: stories.length,
    stories: stories,
    reason: null,
    observed: null,
  };
}

/** A component record in the shape `extension/component-search.js` reads. */
function componentRecordOf(names, source = { state: 'read' }) {
  return {
    components: names.map((name) => ({ name: name, instanceCount: null })),
    source: source,
  };
}

/** The recorded fixture pair: M075's recorded index beside the recorded component record. */
function fixtureIndexAnswer() {
  const entries = RECORD?.storyIndex?.entries;
  assert.ok(
    Array.isArray(entries),
    `${RECORD_REL} carries no storyIndex.entries list, so the recorded story index is missing`,
  );
  return indexAnswerOf(
    entries.map((/** @type {any} */ entry) => ({
      id: entry.id,
      title: entry.title,
    })),
  );
}

function fixtureComponentRecord() {
  const record = RECORD?.componentRecord;
  assert.ok(
    record !== null && typeof record === 'object',
    `${RECORD_REL} carries no componentRecord object, so the recorded component record is missing`,
  );
  return JSON.parse(JSON.stringify(record));
}

/** The observed quote the join answers: both inputs, copied, and nothing added. */
function observedOf(storyIndexAnswer, componentRecord) {
  return plain({ storyIndexAnswer, componentRecord });
}

/** A frozen value, so a join that writes to what it was handed throws rather than passing. */
function deepFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return value;
}

/**
 * The shape pin: every answer carries exactly the five contract fields, its state and reason are
 * closed words, an absence carries null for both row lists and never an empty list, and no answer
 * names a remedy, a suggested story or a generated file. Names the sixth key it found.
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
    `${what}: the answer carries the keys ${label(keys)} where the contract names exactly the five ${label(ANSWER_KEYS)}; a sixth key (${extra.join(', ')}) is a field the contract does not name`,
  );
  assert.equal(
    missing.length,
    0,
    `${what}: the answer is missing the contract key(s) ${missing.join(', ')}; the five ${label(ANSWER_KEYS)} are carried in every state`,
  );
  assert.ok(
    STATES.includes(answer.state),
    `${what}: the join answers state ${label(answer.state)}, not one of ${label(STATES)}`,
  );
  const readable = answer.state === 'gap' || answer.state === 'covered';
  if (readable) {
    assert.equal(
      answer.reason,
      null,
      `${what}: a ${answer.state} answer names no reason, and it names ${label(answer.reason)}`,
    );
    assert.equal(
      Array.isArray(answer.uncovered),
      true,
      `${what}: a readable answer carries uncovered as a list of component names, and it carries ${label(answer.uncovered)}`,
    );
    assert.equal(
      Array.isArray(answer.unknown),
      true,
      `${what}: a readable answer carries unknown as a list of story ids, and it carries ${label(answer.unknown)}`,
    );
    for (const name of answer.uncovered) {
      assert.equal(
        typeof name,
        'string',
        `${what}: an uncovered row is a component name string, and this row is ${label(name)}`,
      );
    }
    for (const id of answer.unknown) {
      assert.equal(
        typeof id,
        'string',
        `${what}: an unknown row is a story id string, and this row is ${label(id)}`,
      );
    }
    if (answer.state === 'gap') {
      assert.ok(
        answer.uncovered.length > 0 || answer.unknown.length > 0,
        `${what}: the gap state carries at least one row in uncovered or unknown, and both are empty`,
      );
    }
    if (answer.state === 'covered') {
      assert.equal(
        answer.uncovered.length + answer.unknown.length,
        0,
        `${what}: the covered state carries two empty lists, and it carries ${label(answer.uncovered)} and ${label(answer.unknown)}`,
      );
    }
  } else {
    assert.equal(
      answer.uncovered,
      null,
      `${what}: an absence answers null for uncovered and never an empty list or every component uncovered, and this answer is ${label(answer.uncovered)}`,
    );
    assert.equal(
      answer.unknown,
      null,
      `${what}: an absence answers null for unknown and never an empty list, and this answer is ${label(answer.unknown)}`,
    );
    assert.ok(
      REASONS.includes(answer.reason),
      `${what}: the reason ${label(answer.reason)} is not one of the closed reason words ${label(REASONS)}`,
    );
    if (answer.state === 'storybook-absent') {
      assert.equal(
        answer.reason,
        'no-storybook-preview-global',
        `${what}: storybook-absent answers no-storybook-preview-global, and it answers ${label(answer.reason)}`,
      );
    }
    if (answer.state === 'index-unreadable') {
      assert.ok(
        ['story-index-unreadable', 'reading-not-taken'].includes(answer.reason),
        `${what}: index-unreadable answers story-index-unreadable or reading-not-taken, and it answers ${label(answer.reason)}`,
      );
    }
    if (answer.state === 'record-unreadable') {
      assert.ok(
        COMPONENT_REASONS.includes(answer.reason),
        `${what}: record-unreadable answers one of the component record's closed reason words, and it answers ${label(answer.reason)}`,
      );
    }
  }
  const remedy = REMEDY.exec(JSON.stringify(answer));
  assert.equal(
    remedy,
    null,
    `${what}: the answer carries a remedy, a suggested story or a generated file (${remedy === null ? '' : remedy[0]}): ${label(answer)}`,
  );
  return answer;
}

/**
 * The readable pin: the answer is the gap or covered answer over the two expected lists, in order,
 * with the join's observed quote of the two inputs.
 * @param {any} answer
 * @param {string[]} expectedUncovered
 * @param {string[]} expectedUnknown
 * @param {any} observedExpected
 * @param {string} what
 */
function pinReadable(
  answer,
  expectedUncovered,
  expectedUnknown,
  observedExpected,
  what,
) {
  pinShape(answer, what);
  const expectedState =
    expectedUncovered.length > 0 || expectedUnknown.length > 0
      ? 'gap'
      : 'covered';
  assert.equal(
    answer.state,
    expectedState,
    `${what}: the join answers state ${label(answer.state)} where ${label(expectedState)} follows from uncovered ${label(expectedUncovered)} and unknown ${label(expectedUnknown)}, answered with ${label(answer.uncovered)} and ${label(answer.unknown)}`,
  );
  assert.equal(
    answer.reason,
    null,
    `${what}: a readable answer names no reason, and it names ${label(answer.reason)}`,
  );
  assert.deepEqual(
    answer.uncovered,
    expectedUncovered,
    `${what}: uncovered is ${label(answer.uncovered)} where the expected uncovered components are ${label(expectedUncovered)} and the expected unknown-component stories are ${label(expectedUnknown)} (actual unknown ${label(answer.unknown)}) — one row per distinct component name at its first occurrence in the record's own order, compared code-point for code-point with the story's derived component name`,
  );
  assert.deepEqual(
    answer.unknown,
    expectedUnknown,
    `${what}: unknown is ${label(answer.unknown)} where the expected unknown-component story ids are ${label(expectedUnknown)} and the expected uncovered components are ${label(expectedUncovered)} (actual uncovered ${label(answer.uncovered)}) — one row per index entry in the index's own order, named by its own id verbatim`,
  );
  if (observedExpected !== undefined) {
    assert.deepEqual(
      answer.observed,
      observedExpected,
      `${what}: observed quotes the two inputs the join was handed and adds nothing, and it answered ${label(answer.observed)}`,
    );
  }
  return answer;
}

/**
 * The absence pin: the answer carries this one state and reason word, null for both row lists and
 * the join's observed quote of the two inputs.
 * @param {any} answer
 * @param {string} state
 * @param {string} reason
 * @param {string} what
 * @param {any} [observedExpected]
 */
function pinAbsent(answer, state, reason, what, observedExpected) {
  assert.ok(
    answer !== null && typeof answer === 'object' && !Array.isArray(answer),
    `${what}: the join answers ${label(answer)}, and an answer is one object`,
  );
  assert.equal(
    answer.state,
    state,
    `${what}: the join answers state ${label(answer.state)} where the absence ${label(reason)} belongs (state ${label(state)}) — an empty gap list, a count 0 or every component uncovered never stands in place of the named absence ${label(reason)}`,
  );
  assert.equal(
    answer.reason,
    reason,
    `${what}: the join answers reason ${label(answer.reason)} where the absence ${label(reason)} belongs — a mutant that answers an empty list or count 0 in place of the named absence replaces ${label(reason)}`,
  );
  assert.equal(
    answer.uncovered,
    null,
    `${what}: the join answers uncovered ${label(answer.uncovered)} where the absence ${label(reason)} belongs — never an empty list, count 0 or every component uncovered`,
  );
  assert.equal(
    answer.unknown,
    null,
    `${what}: the join answers unknown ${label(answer.unknown)} where the absence ${label(reason)} belongs — never an empty list or count 0`,
  );
  pinShape(answer, what);
  if (observedExpected !== undefined) {
    assert.deepEqual(
      answer.observed,
      observedExpected,
      `${what}: observed quotes the two inputs the join was handed for the absence ${label(reason)}, and it answered ${label(answer.observed)}`,
    );
  }
  return answer;
}

/**
 * A copy of the module with one anchored substitution, refused unless the anchor is unique.
 * @param {string} defect
 * @param {string} anchor
 * @param {string} replacement
 */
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

/** The purity pin over committed text, so a mutant copy adding a surface reddens naming it. */
function pinPurity(source, what) {
  const body = code(source);
  for (const [name, pattern] of [
    ['document read', /\bdocument\b/],
    ['page global read', /window\.__STORYBOOK_PREVIEW__/],
    ['window read', /\bwindow\b/],
    ['navigator read', /\bnavigator\b/],
    ['console call', /\bconsole\b/],
    ['clock read', /\b(Date|performance|setTimeout|setInterval)\b/],
    ['network call', /\bfetch\s*\(|XMLHttpRequest/],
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
    const found = body.match(pattern);
    assert.equal(
      found,
      null,
      `${what}: the module names a ${name} (${found === null ? '' : label(found[0])}), which is a surface the join must not read`,
    );
  }
  assert.equal(
    /__STORYBOOK_[A-Z_]+/.test(body),
    false,
    `${what}: the module reads a page global (${(body.match(/__STORYBOOK_[A-Z_]+/) ?? [''])[0]}), and the join reads only its two inputs`,
  );
  for (const [name, pattern] of [
    ['index.json', /index\.json/],
    ['stories.json', /stories\.json/],
    ['iframe.html', /iframe\.html/],
    ['/mcp', /\/mcp/],
    ['an http address', /https?:\/\//],
  ]) {
    assert.equal(
      pattern.test(body),
      false,
      `${what}: the module names ${name}, a URL-shaped signal the join must never read`,
    );
  }
  assert.deepEqual(
    body.match(/globalThis\.[A-Za-z_$][\w$]*/g),
    ['globalThis.angularAiStoryGap', 'globalThis.storyGap'],
    `${what}: the module writes nothing into the page: its only global writes are its one publication`,
  );
}

/**
 * The no-write pin: frozen inputs make a write throw, and neither input's bytes may move.
 * @param {(storyIndexAnswer: any, componentRecord: any) => any} join
 * @param {any} storyIndexAnswer
 * @param {any} componentRecord
 * @param {string} what
 */
function pinNoWrite(join, storyIndexAnswer, componentRecord, what) {
  const indexBefore = JSON.stringify(storyIndexAnswer);
  const recordBefore = JSON.stringify(componentRecord);
  deepFreeze(storyIndexAnswer);
  deepFreeze(componentRecord);
  let answer;
  try {
    answer = join(storyIndexAnswer, componentRecord);
  } catch (error) {
    assert.fail(
      `${what}: the join wrote into storyIndexAnswer or componentRecord it was handed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  assert.equal(
    JSON.stringify(storyIndexAnswer),
    indexBefore,
    `${what}: the join wrote into storyIndexAnswer it was handed`,
  );
  assert.equal(
    JSON.stringify(componentRecord),
    recordBefore,
    `${what}: the join wrote into componentRecord it was handed`,
  );
  return plain(answer);
}

/** The globals the join must never reach for. */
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
 * answer it produced.
 * @param {any} storyIndexAnswer
 * @param {any} componentRecord
 */
function guarded(storyIndexAnswer, componentRecord) {
  const sandbox = {
    __storyIndexAnswer: storyIndexAnswer,
    __componentRecord: componentRecord,
  };
  for (const name of HOST_GLOBALS) sandbox[name] = tripwire(name);
  const context = createContext(sandbox);
  runInContext(MODULE_SOURCE, context);
  return plain(
    runInContext(
      'angularAiStoryGap(__storyIndexAnswer, __componentRecord)',
      context,
    ),
  );
}

// ------------------------------------------------------------------ the interface ----

describe('the interface and its purity', () => {
  it('publishes one function on both contract names, taking two inputs and answering the five contract keys', () => {
    const join = standalone();
    assert.equal(join.length, 2, 'the join takes the two inputs it reads');
    assert.equal(typeof join, 'function');
    const context = createContext({});
    runInContext(MODULE_SOURCE, context);
    assert.deepEqual(
      Object.getOwnPropertyNames(context).filter((name) =>
        /^angularAi/.test(name),
      ),
      ['angularAiStoryGap'],
      'the module publishes one join of its own and nothing else under the angularAi namespace',
    );
    assert.equal(
      context.storyGap,
      context.angularAiStoryGap,
      'globalThis.storyGap is the same one function as globalThis.angularAiStoryGap',
    );
    const signature = code(MODULE_SOURCE).match(/function storyGap\(([^)]*)\)/);
    assert.ok(
      signature !== null,
      'the join is declared as the named function storyGap',
    );
    assert.equal(
      signature[1].trim(),
      'storyIndexAnswer, componentRecord',
      `the join takes the two inputs the contract names (${label(signature[1])})`,
    );
    for (const [what, storyIndexAnswer, componentRecord] of [
      ['the fixture gap', fixtureIndexAnswer(), fixtureComponentRecord()],
      ['covered', indexAnswerOf([]), componentRecordOf([])],
      [
        'storybook-absent',
        { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
        componentRecordOf(['app']),
      ],
      [
        'index-unreadable',
        { state: 'index-unreadable', reason: 'reading-not-taken' },
        componentRecordOf(['app']),
      ],
      [
        'record-unreadable',
        indexAnswerOf([]),
        componentRecordOf(['app'], {
          state: 'unreadable',
          reason: 'no-profiler',
        }),
      ],
    ]) {
      pinShape(
        plain(join(storyIndexAnswer, componentRecord)),
        `the five-key pin (${what})`,
      );
    }
  });

  it('is pure: no DOM, no page global, no URL, no clock, no network and no third record', () => {
    pinPurity(MODULE_SOURCE, 'the untouched module');
    const literals = literalsOf(code(MODULE_SOURCE));
    assert.ok(
      literals.length > 0,
      'the literal scan must find the module own string literals, or it reads nothing',
    );
    for (const literal of literals) {
      assert.equal(
        REMEDY.test(literal),
        false,
        `a string the module can answer with names a remedy, a suggested story or a generated file: ${label(literal)}`,
      );
      assert.equal(
        URL_SIGNAL.test(literal),
        false,
        `a string the module can answer with is URL-shaped: ${label(literal)}`,
      );
    }
    for (const word of [...STATES, ...REASONS]) {
      assert.ok(
        literals.includes(word),
        `the contract word ${label(word)} is not one the module can answer with; its literals are ${label(literals)}`,
      );
    }
  });

  it('reads nothing but the two inputs it is handed: trapped-global contexts answer identically and a third argument moves nothing', () => {
    const armed = armedContext();
    for (const name of [
      'document',
      'window',
      'navigator',
      'fetch',
      'console',
      '__STORYBOOK_PREVIEW__',
    ]) {
      assert.throws(
        () => runInContext(`${name}.toString()`, armed),
        new RegExp('reached for ' + name),
        `the ${name} trap must bite, or the guard is decoration`,
      );
    }
    const fixtureIndex = fixtureIndexAnswer();
    const fixtureRecord = fixtureComponentRecord();
    const table = [
      ['the fixture gap', fixtureIndex, fixtureRecord],
      ['the zero-story index', indexAnswerOf([]), componentRecordOf(['app'])],
      [
        'the storybook absence',
        { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
        fixtureRecord,
      ],
      [
        'the unreadable component record',
        fixtureIndex,
        componentRecordOf(['app'], {
          state: 'unreadable',
          reason: 'no-profiler',
        }),
      ],
    ];
    const join = standalone();
    for (const [what, storyIndexAnswer, componentRecord] of table) {
      const first = guarded(storyIndexAnswer, componentRecord);
      const second = guarded(storyIndexAnswer, componentRecord);
      const bare = plain(join(storyIndexAnswer, componentRecord));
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
    const otherIndex = indexAnswerOf([
      { id: 'other--default', title: 'Other' },
    ]);
    assert.notDeepEqual(
      plain(join(otherIndex, fixtureRecord)),
      plain(join(fixtureIndex, fixtureRecord)),
      'the other index must be one that would move the answer if it were read',
    );
    assert.deepEqual(
      plain(join(fixtureIndex, fixtureRecord, otherIndex)),
      plain(join(fixtureIndex, fixtureRecord)),
      'the join reads two arguments and a third moves no field of the answer',
    );
    assert.deepEqual(
      plain(join(fixtureIndex, fixtureRecord, otherIndex, 'extra')),
      plain(join(fixtureIndex, fixtureRecord)),
      'nor does a fourth',
    );
  });

  it('writes nothing into either input, copies observed and answers deep-equal on two runs over the same pair', () => {
    const join = standalone();
    const fixtureIndex = fixtureIndexAnswer();
    const fixtureRecord = fixtureComponentRecord();
    const first = pinNoWrite(
      join,
      fixtureIndex,
      fixtureRecord,
      'the recorded fixture pair',
    );
    const second = pinNoWrite(
      join,
      fixtureIndexAnswer(),
      fixtureComponentRecord(),
      'a second recorded fixture pair',
    );
    assert.deepEqual(
      second,
      first,
      'two calls over the same pair answer deep-equal values, so the join holds no state (E21)',
    );
    const rawFirst = join(fixtureIndex, fixtureRecord);
    const rawSecond = join(fixtureIndex, fixtureRecord);
    assert.notEqual(rawFirst, rawSecond, 'each call answers a fresh object');
    assert.notEqual(
      rawFirst.observed,
      fixtureIndex,
      'observed must be a copy of the inputs, not either input itself',
    );
    assert.notEqual(
      rawFirst.observed.storyIndexAnswer,
      fixtureIndex,
      'observed.storyIndexAnswer must not point into the index answer it was handed',
    );
    assert.notEqual(
      rawFirst.observed.componentRecord,
      fixtureRecord,
      'observed.componentRecord must not point into the component record it was handed',
    );
    const observed = plain(rawFirst.observed);
    assert.deepEqual(
      observed,
      observedOf(fixtureIndex, fixtureRecord),
      'observed quotes both inputs and adds nothing',
    );
    observed.storyIndexAnswer.stories[0].id = 'mutated';
    observed.componentRecord.components[0].name = 'mutated';
    assert.equal(
      rawFirst.observed.storyIndexAnswer.stories[0].id,
      fixtureIndex.stories[0].id,
      'plain reading an observed copy must not move the copy inside the answer',
    );
    assert.equal(
      fixtureIndex.stories[0].id,
      RECORD.storyIndex.entries[0].id,
      'the join moved the recorded index it was handed',
    );
    assert.equal(
      fixtureRecord.components[0].name,
      RECORD.componentRecord.components[0].name,
      'the join moved the recorded component record it was handed',
    );
  });

  it('throws on no input: every unreadable input answers a named absence rather than throwing', () => {
    const join = standalone();
    const readableIndex = indexAnswerOf([{ id: 'app--default', title: 'App' }]);
    const readableRecord = componentRecordOf(['app']);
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
    const badIndexes = [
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
      ['an empty object', {}],
      ['a state outside the closed set', { state: 'gap' }],
      [
        'an index whose stories are not a list',
        { state: 'index', stories: 'no' },
      ],
      [
        'an index whose entry id is not a string',
        { state: 'index', stories: [{ id: 1, title: 'One' }] },
      ],
      ['an index with no stories field', { state: 'index' }],
    ];
    for (const [what, bad] of badIndexes) {
      let answer = null;
      assert.doesNotThrow(() => {
        answer = plain(join(bad, readableRecord));
      }, `the join throws on ${what} as the story index answer`);
      pinAbsent(
        answer,
        'index-unreadable',
        'reading-not-taken',
        `the reading-not-taken pin (${what})`,
      );
    }
    const badRecords = [
      ['undefined', undefined],
      ['null', null],
      ['zero', 0],
      ['a number', 42],
      ['NaN', NaN],
      ['an empty string', ''],
      ['a boolean', true],
      ['a function', () => {}],
      ['an array', []],
    ];
    for (const [what, bad] of badRecords) {
      let answer = null;
      assert.doesNotThrow(() => {
        answer = plain(join(readableIndex, bad));
      }, `the join throws on ${what} as the component record`);
      pinAbsent(
        answer,
        'record-unreadable',
        'unreadable-record',
        `the unreadable-record pin (${what})`,
      );
    }
    for (const [what, unreadable] of [
      ['a date', new Date(0)],
      ['a record whose every read throws', throwing],
    ]) {
      let answer = null;
      assert.doesNotThrow(() => {
        answer = plain(join(readableIndex, unreadable));
      }, `the join throws on ${what} as the component record`);
      pinAbsent(
        answer,
        'record-unreadable',
        'unreadable-source',
        `the unreadable-source pin (${what})`,
      );
    }
  });
});

// ------------------------------------------------------------------ the fixture pair ----

describe('the recorded fixture pair', () => {
  it('SC1/SC2: the recorded pair answers gap with app-counter and app uncovered and all three story ids unknown, in order', (t) => {
    const entries = RECORD?.storyIndex?.entries;
    const record = fixtureComponentRecord();
    assert.equal(
      entries.length,
      3,
      `${RECORD_REL} storyIndex.entries carries ${String(entries.length)} stories, where the recorded fixture carries 3`,
    );
    assert.equal(
      record.components.length,
      2,
      `${RECORD_REL} componentRecord.components carries ${String(record.components.length)} components, where the recorded fixture carries 2`,
    );
    assert.deepEqual(
      record.components.map((/** @type {any} */ entry) => entry.name),
      ['app-counter', 'app'],
      'the recorded component names are app-counter and app',
    );
    assert.deepEqual(
      record.source,
      { state: 'read' },
      'the recorded component source is readable exactly at { state: read }',
    );
    const indexAnswer = fixtureIndexAnswer();
    const answer = plain(standalone()(indexAnswer, record));
    pinReadable(
      answer,
      ['app-counter', 'app'],
      [
        'storybook-fixture--default',
        'storybook-fixture--labeled',
        'example--default',
      ],
      observedOf(indexAnswer, record),
      'the recorded fixture pair',
    );
    assert.equal(answer.state, 'gap');
    assert.equal(
      JSON.stringify(answer.uncovered),
      '["app-counter","app"]',
      `the recorded pair leaves app-counter and app uncovered in that order, and the join answered ${label(answer.uncovered)}`,
    );
    assert.equal(
      JSON.stringify(answer.unknown),
      '["storybook-fixture--default","storybook-fixture--labeled","example--default"]',
      `the recorded pair leaves all three story ids unknown in the index's own order, and the join answered ${label(answer.unknown)}`,
    );
    t.diagnostic(
      `recorded fixture pair: ${String(record.components.length)} component(s), ${String(entries.length)} story(ies); uncovered ${label(answer.uncovered)}, unknown ${label(answer.unknown)}`,
    );
  });

  it('SC1/SC2: an uncovered component is one row per distinct name at its first occurrence in the record order', () => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([{ id: 'alpha--one', title: 'Alpha' }]);
    const record = componentRecordOf([
      'zeta',
      'alpha',
      'zeta',
      'beta',
      'alpha',
    ]);
    const answer = plain(join(indexAnswer, record));
    pinReadable(
      answer,
      ['zeta', 'beta'],
      [],
      observedOf(indexAnswer, record),
      'the duplicated component names',
    );
  });

  it('SC2: an unknown-component story is named by its own id in index order, never merged or dropped', () => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([
      { id: 'app--one', title: 'same' },
      { id: 'orphan--one', title: 'same' },
      { id: 'orphan--one', title: 'same' },
      { id: 'orphan--two', title: 'same' },
    ]);
    const record = componentRecordOf(['app']);
    const answer = plain(join(indexAnswer, record));
    pinReadable(
      answer,
      [],
      ['orphan--one', 'orphan--one', 'orphan--two'],
      observedOf(indexAnswer, record),
      'the duplicate unknown stories sharing an id and a title',
    );
  });

  it('SC1/SC2: the derived key is the segment before the first --, the whole id where it has none, and empty for a leading --', () => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([
      { id: 'plain', title: 'Plain' },
      { id: 'scope:a--variants--v2', title: 'Variants' },
      { id: 'scope:a--b--c', title: 'Second' },
      { id: 'example--default', title: 'Example' },
      { id: '--orphan', title: 'Orphan' },
      { id: 'whole--id', title: 'Whole' },
    ]);
    const record = componentRecordOf([
      'plain',
      'scope:a',
      'example',
      'whole--id',
    ]);
    const answer = plain(join(indexAnswer, record));
    pinReadable(
      answer,
      ['whole--id'],
      ['--orphan', 'whole--id'],
      observedOf(indexAnswer, record),
      'the derived-key boundaries',
    );
  });

  it('SC1: case, superstring, substring and title-only matches do not cover a component', () => {
    const join = standalone();
    const cases = [
      [
        'a case-only difference',
        [{ id: 'App-Counter--default', title: 'App-Counter' }],
        ['app-counter'],
        ['app-counter'],
        ['App-Counter--default'],
      ],
      [
        'a superstring derived name',
        [{ id: 'app-counter--default', title: 'Counter' }],
        ['app'],
        ['app'],
        ['app-counter--default'],
      ],
      [
        'a substring derived name',
        [{ id: 'app--default', title: 'App' }],
        ['app-counter'],
        ['app-counter'],
        ['app--default'],
      ],
      [
        'a title equal to the component name',
        [{ id: 'other--default', title: 'app' }],
        ['app'],
        ['app'],
        ['other--default'],
      ],
      [
        'app beside app-counter with no story deriving either',
        [{ id: 'other--default', title: 'Other' }],
        ['app-counter', 'app'],
        ['app-counter', 'app'],
        ['other--default'],
      ],
    ];
    for (const [what, stories, names, uncovered, unknown] of cases) {
      const indexAnswer = indexAnswerOf(stories);
      const record = componentRecordOf(names);
      const answer = plain(join(indexAnswer, record));
      pinReadable(
        answer,
        uncovered,
        unknown,
        observedOf(indexAnswer, record),
        `the SC1 non-match case (${what})`,
      );
    }
  });

  it('SC2: the title is never the key, and two entries sharing a title stay separate rows', () => {
    const join = standalone();
    const titleOnly = indexAnswerOf([{ id: 'other--default', title: 'app' }]);
    const titleOnlyRecord = componentRecordOf(['app']);
    pinReadable(
      plain(join(titleOnly, titleOnlyRecord)),
      ['app'],
      ['other--default'],
      observedOf(titleOnly, titleOnlyRecord),
      'the title-equals-component case',
    );
    const unrelatedTitle = indexAnswerOf([
      { id: 'app--one', title: 'Totally unrelated title' },
    ]);
    const unrelatedRecord = componentRecordOf(['app']);
    pinReadable(
      plain(join(unrelatedTitle, unrelatedRecord)),
      [],
      [],
      observedOf(unrelatedTitle, unrelatedRecord),
      'the covered story with an unrelated title',
    );
    const titleOfOther = indexAnswerOf([{ id: 'app--one', title: 'other' }]);
    const titleOfOtherRecord = componentRecordOf(['app', 'other']);
    pinReadable(
      plain(join(titleOfOther, titleOfOtherRecord)),
      ['other'],
      [],
      observedOf(titleOfOther, titleOfOtherRecord),
      'the title naming another component',
    );
    const sharedTitle = indexAnswerOf([
      { id: 'orphan--one', title: 'shared' },
      { id: 'orphan--two', title: 'shared' },
    ]);
    const sharedRecord = componentRecordOf(['app']);
    pinReadable(
      plain(join(sharedTitle, sharedRecord)),
      ['app'],
      ['orphan--one', 'orphan--two'],
      observedOf(sharedTitle, sharedRecord),
      'the two unknown stories sharing one title',
    );
  });

  it('a readable pair with zero stories, zero components or both answers the readable state and never an absence', () => {
    const join = standalone();
    const zeroStories = indexAnswerOf([]);
    const components = componentRecordOf(['app-counter', 'app']);
    pinReadable(
      plain(join(zeroStories, components)),
      ['app-counter', 'app'],
      [],
      observedOf(zeroStories, components),
      'the zero-story index',
    );
    const zeroComponents = componentRecordOf([]);
    const stories = indexAnswerOf([
      { id: 'a--x', title: 'A' },
      { id: 'b', title: 'B' },
    ]);
    pinReadable(
      plain(join(stories, zeroComponents)),
      [],
      ['a--x', 'b'],
      observedOf(stories, zeroComponents),
      'the zero-component record',
    );
    const bothEmpty = plain(join(zeroStories, zeroComponents));
    pinReadable(
      bothEmpty,
      [],
      [],
      observedOf(zeroStories, zeroComponents),
      'the zero-story zero-component pair',
    );
    assert.equal(
      bothEmpty.state,
      'covered',
      `both lists empty answer covered, and the join answered ${label(bothEmpty.state)}`,
    );
    assert.equal(bothEmpty.reason, null);
    assert.deepEqual(bothEmpty.uncovered, []);
    assert.deepEqual(bothEmpty.unknown, []);
  });
});

// ------------------------------------------------------------------ the exact code points ----

describe('the exact code points of both sides', () => {
  it('SC1: component names stay verbatim with whitespace, non-ASCII and markup, and whitespace-only is unreadable-record', () => {
    const join = standalone();
    const markupName = '  Café <b>bold</b> 😀  ';
    const markupIndex = indexAnswerOf([
      { id: 'other--default', title: markupName },
    ]);
    const markupRecord = componentRecordOf([markupName]);
    const answer = plain(join(markupIndex, markupRecord));
    pinReadable(
      answer,
      [markupName],
      ['other--default'],
      observedOf(markupIndex, markupRecord),
      'the markup component name',
    );
    assert.equal(
      answer.uncovered[0],
      markupName,
      `the component name is carried verbatim as its exact code points, and the join answered ${label(answer.uncovered[0])}`,
    );
    assert.equal(
      Array.from(answer.uncovered[0]).length,
      Array.from(markupName).length,
      'the name keeps its leading and trailing spaces and every code point',
    );
    assert.equal(
      answer.uncovered[0].includes('<b>bold</b>'),
      true,
      'markup in a component name is carried as characters and never interpreted as HTML',
    );
    const spaced = componentRecordOf([' app ']);
    const spacedIndex = indexAnswerOf([{ id: 'app--default', title: 'app' }]);
    pinReadable(
      plain(join(spacedIndex, spaced)),
      [' app '],
      ['app--default'],
      observedOf(spacedIndex, spaced),
      'the whitespace-wrapped component name',
    );
    const decomposed = 'Cafe\u0301';
    const combined = 'Caf\u00e9';
    assert.notEqual(
      decomposed,
      combined,
      'the two spellings are different code-point sequences, so a normalisation moves one into the other',
    );
    for (const [componentName, storyId] of [
      [decomposed, 'Caf\u00e9--default'],
      [combined, 'Cafe\u0301--default'],
    ]) {
      const indexAnswer = indexAnswerOf([{ id: storyId, title: 'Cafe' }]);
      const record = componentRecordOf([componentName]);
      const normalised = plain(join(indexAnswer, record));
      pinReadable(
        normalised,
        [componentName],
        [storyId],
        observedOf(indexAnswer, record),
        `the unnormalised pair (${label(componentName)} against ${label(storyId)})`,
      );
    }
    for (const whitespaceOnly of ['   ', '\t\n', ' \u00a0 ']) {
      const record = componentRecordOf([whitespaceOnly]);
      const pin = plain(
        join(indexAnswerOf([{ id: 'app--default', title: 'App' }]), record),
      );
      pinAbsent(
        pin,
        'record-unreadable',
        'unreadable-record',
        `the whitespace-only component name (${label(whitespaceOnly)})`,
      );
    }
  });

  it('SC2: story ids stay verbatim, case-only differences are unknown and markup is never interpreted', () => {
    const join = standalone();
    const markupId = '<b>markup</b>--default';
    const decomposedId = 'Cafe\u0301--default';
    const caseId = 'Case--default';
    const indexAnswer = indexAnswerOf([
      { id: 'example--default', title: 'Whatever' },
      { id: 'exämple--default', title: 'Whatever' },
      { id: markupId, title: 'Whatever' },
      { id: decomposedId, title: 'Whatever' },
      { id: caseId, title: 'Whatever' },
    ]);
    const record = componentRecordOf([
      'example',
      'exämple',
      'Caf\u00e9',
      'case',
    ]);
    const answer = plain(join(indexAnswer, record));
    pinReadable(
      answer,
      ['Caf\u00e9', 'case'],
      [markupId, decomposedId, caseId],
      observedOf(indexAnswer, record),
      'the exact story ids',
    );
    assert.equal(
      answer.unknown[0],
      markupId,
      `a markup id stays verbatim as its exact code points, and the join answered ${label(answer.unknown[0])}`,
    );
    assert.equal(
      answer.unknown[0].includes('<b>markup</b>'),
      true,
      'markup in a story id is carried as characters and never interpreted as HTML',
    );
    assert.equal(
      answer.unknown[1],
      decomposedId,
      `a combining code point in an id is not normalised into its precomposed form: ${label(answer.unknown[1])}`,
    );
    assert.equal(
      answer.unknown[2],
      caseId,
      `a story id differing from a component name only in case is unknown, and the join answered ${label(answer.unknown[2])}`,
    );
  });
});

// ------------------------------------------------------------------ the named absences ----

describe('the named absences', () => {
  it('storybook-absent answers no-storybook-preview-global with null for both row lists', () => {
    const join = standalone();
    const record = componentRecordOf(['app-counter', 'app']);
    const cases = [
      [
        'M075 storybook-absent answer',
        {
          state: 'storybook-absent',
          source: null,
          count: null,
          stories: null,
          reason: 'no-storybook-preview-global',
          observed: { carried: false },
        },
      ],
      ['minimal storybook-absent answer', { state: 'storybook-absent' }],
    ];
    for (const [what, storyIndexAnswer] of cases) {
      const answer = plain(join(storyIndexAnswer, record));
      pinAbsent(
        answer,
        'storybook-absent',
        'no-storybook-preview-global',
        `the storybook absence (${what})`,
        observedOf(storyIndexAnswer, record),
      );
      assert.notDeepEqual(
        answer.uncovered,
        [],
        `the storybook absence (${what}) must never answer an empty uncovered list`,
      );
      assert.notDeepEqual(
        answer.unknown,
        [],
        `the storybook absence (${what}) must never answer an empty unknown list`,
      );
    }
  });

  it('index-unreadable answers its own reason word and never the non-Storybook word or an empty list', () => {
    const join = standalone();
    const record = componentRecordOf(['app']);
    const cases = [
      [
        'story-index-unreadable',
        { state: 'index-unreadable', reason: 'story-index-unreadable' },
        'story-index-unreadable',
      ],
      [
        'reading-not-taken',
        { state: 'index-unreadable', reason: 'reading-not-taken' },
        'reading-not-taken',
      ],
      [
        'an invented reason word',
        { state: 'index-unreadable', reason: 'invented-reason' },
        'reading-not-taken',
      ],
      ['no reason word', { state: 'index-unreadable' }, 'reading-not-taken'],
    ];
    for (const [what, storyIndexAnswer, expectedReason] of cases) {
      const answer = plain(join(storyIndexAnswer, record));
      pinAbsent(
        answer,
        'index-unreadable',
        expectedReason,
        `the unreadable index (${what})`,
        observedOf(storyIndexAnswer, record),
      );
      assert.notEqual(
        answer.reason,
        'no-storybook-preview-global',
        `the unreadable index (${what}) must never answer the non-Storybook word`,
      );
      assert.notDeepEqual(
        answer.uncovered,
        [],
        `the unreadable index (${what}) must never answer an empty uncovered list`,
      );
    }
  });

  it('no readable story index answer or one outside M075 closed set answers reading-not-taken', () => {
    const join = standalone();
    const record = componentRecordOf(['app']);
    const cases = [
      ['an empty object', {}],
      ['the gap state', { state: 'gap' }],
      ['the covered state', { state: 'covered' }],
      ['record-unreadable state', { state: 'record-unreadable' }],
      ['an index with no stories list', { state: 'index', count: 3 }],
      ['an index whose stories is a string', { state: 'index', stories: 'no' }],
      ['an index whose row is null', { state: 'index', stories: [null] }],
      [
        'an index whose row id is not a string',
        { state: 'index', stories: [{ id: 7, title: 'Seven' }] },
      ],
      [
        'an index whose row carries no id',
        { state: 'index', stories: [{ title: 'No id' }] },
      ],
      ['an index whose row is an array', { state: 'index', stories: [[1, 2]] }],
    ];
    for (const [what, storyIndexAnswer] of cases) {
      const answer = plain(join(storyIndexAnswer, record));
      pinAbsent(
        answer,
        'index-unreadable',
        'reading-not-taken',
        `the outside-set index (${what})`,
        observedOf(storyIndexAnswer, record),
      );
    }
  });

  it('record-unreadable answers each closed component reason word with null for both row lists', () => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([{ id: 'app--default', title: 'App' }]);
    for (const reason of COMPONENT_REASONS) {
      const record = componentRecordOf(['app'], {
        state: 'unreadable',
        reason: reason,
      });
      const answer = plain(join(indexAnswer, record));
      pinAbsent(
        answer,
        'record-unreadable',
        reason,
        `the unreadable component record (${reason})`,
        observedOf(indexAnswer, record),
      );
      assert.notDeepEqual(
        answer.uncovered,
        [],
        `the unreadable component record (${reason}) must never answer an empty uncovered list`,
      );
    }
    for (const [what, source] of [
      ['no source', undefined],
      ['null source', null],
      ['an empty source', {}],
      ['an unreadable source with no reason', { state: 'unreadable' }],
      [
        'an unreadable source with an invented reason',
        { state: 'unreadable', reason: 'invented-reason' },
      ],
      ['a source outside the closed states', { state: 'missing' }],
      ['a string source', 'read'],
      ['a number source', 7],
    ]) {
      const record = {
        components: [{ name: 'app', instanceCount: null }],
        source,
      };
      const answer = plain(join(indexAnswer, record));
      pinAbsent(
        answer,
        'record-unreadable',
        'unreadable-source',
        `the unreadable source (${what})`,
        observedOf(indexAnswer, record),
      );
    }
  });

  it('an entry with no usable name makes the whole record unreadable-record rather than being dropped', () => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([{ id: 'app--default', title: 'App' }]);
    const records = [
      ['one name not a string', [{ name: 'app' }, { name: 42 }]],
      ['an empty name', [{ name: '' }]],
      ['a whitespace-only name', [{ name: '   ' }]],
      ['a tab and newline name', [{ name: '\t\n' }]],
      ['a null name', [{ name: null }]],
      ['an undefined name', [{ name: undefined }]],
      ['a null entry', [null]],
      ['a string entry', ['app']],
      ['an array entry', [[]]],
      ['components not a list', { name: 'app' }],
      ['components is null', null],
      ['components is a string', 'app'],
    ];
    for (const [what, components] of records) {
      const record = { components: components, source: { state: 'read' } };
      const answer = plain(join(indexAnswer, record));
      pinAbsent(
        answer,
        'record-unreadable',
        'unreadable-record',
        `the unusable component entry (${what})`,
        observedOf(indexAnswer, record),
      );
    }
    for (const [what, record] of [
      ['null record', null],
      ['array record', []],
      ['string record', 'record'],
      ['number record', 42],
    ]) {
      const answer = plain(join(indexAnswer, record));
      pinAbsent(
        answer,
        'record-unreadable',
        'unreadable-record',
        `the unreadable component record (${what})`,
      );
    }
  });

  it('where both inputs are unreadable the story index absence is answered first', () => {
    const join = standalone();
    const badRecord = {
      components: [{ name: 'app', instanceCount: null }],
      source: { state: 'unreadable', reason: 'no-profiler' },
    };
    const cases = [
      [
        'storybook-absent before an unreadable record',
        { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
        'storybook-absent',
        'no-storybook-preview-global',
      ],
      [
        'story-index-unreadable before an unreadable record',
        { state: 'index-unreadable', reason: 'story-index-unreadable' },
        'index-unreadable',
        'story-index-unreadable',
      ],
      [
        'reading-not-taken before an unreadable record',
        { state: 'index-unreadable', reason: 'reading-not-taken' },
        'index-unreadable',
        'reading-not-taken',
      ],
      [
        'a story answer outside the closed set before an unreadable record',
        { state: 'invented' },
        'index-unreadable',
        'reading-not-taken',
      ],
      [
        'an unreadable index shape before an unreadable record',
        { state: 'index', stories: [{ id: 1 }] },
        'index-unreadable',
        'reading-not-taken',
      ],
    ];
    for (const [
      what,
      storyIndexAnswer,
      expectedState,
      expectedReason,
    ] of cases) {
      const answer = plain(join(storyIndexAnswer, badRecord));
      pinAbsent(
        answer,
        expectedState,
        expectedReason,
        `the precedence case (${what})`,
        observedOf(storyIndexAnswer, badRecord),
      );
    }
  });

  it('every answer state is closed and reason is null exactly in gap and covered', () => {
    const join = standalone();
    const answers = [
      plain(
        join(
          indexAnswerOf([{ id: 'app--default', title: 'App' }]),
          componentRecordOf(['app', 'other']),
        ),
      ),
      plain(join(indexAnswerOf([]), componentRecordOf([]))),
      plain(
        join(
          { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
          componentRecordOf(['app']),
        ),
      ),
      plain(
        join(
          { state: 'index-unreadable', reason: 'story-index-unreadable' },
          componentRecordOf(['app']),
        ),
      ),
      plain(
        join(
          { state: 'index-unreadable', reason: 'reading-not-taken' },
          componentRecordOf(['app']),
        ),
      ),
      ...COMPONENT_REASONS.map((reason) =>
        plain(
          join(
            indexAnswerOf([]),
            componentRecordOf(['app'], { state: 'unreadable', reason }),
          ),
        ),
      ),
    ];
    const seen = new Set();
    for (const answer of answers) {
      pinShape(answer, 'the closed-state table');
      seen.add(answer.state);
      if (answer.state === 'gap' || answer.state === 'covered') {
        assert.equal(answer.reason, null);
      } else {
        assert.equal(typeof answer.reason, 'string');
        assert.ok(REASONS.includes(answer.reason));
      }
    }
    for (const state of STATES) {
      assert.ok(
        seen.has(state),
        `the closed-state table must reach the state ${label(state)} at least once`,
      );
    }
  });
});

// ------------------------------------------------------------------ the mutants ----

describe('the mutants', () => {
  it('AC1 mutant: a sixth key added to an in-memory copy reddens the five-key pin, naming it', (t) => {
    const join = standalone();
    pinShape(
      plain(join(fixtureIndexAnswer(), fixtureComponentRecord())),
      'the untouched module',
    );
    const mutated = mutate(
      'the sixth key',
      `      reason: reason,
      observed: observed,
    };`,
      `      reason: reason,
      observed: observed,
      surface: 'story-gap',
    };`,
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(
      mutantJoin(fixtureIndexAnswer(), fixtureComponentRecord()),
    );
    assert.deepEqual(
      Object.keys(answered).sort(),
      [...ANSWER_KEYS, 'surface'].sort(),
      'the mutant answers a sixth field the contract does not name — the bite',
    );
    const failure = reddens(
      () => pinShape(answered, 'the sixth-key mutant'),
      'a sixth key returning from the answer',
    );
    assert.match(
      failure.message,
      /surface/,
      `the refusal must name the sixth key it found; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /sixth key/,
      `the refusal must say a sixth key is what it found; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`AC1 sixth-key mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('AC1 mutant: a document read added to an in-memory copy reddens the purity pin, naming document', (t) => {
    pinPurity(MODULE_SOURCE, 'the untouched module');
    const mutated = mutate(
      'the document read',
      '    const observed = quote(storyIndexAnswer, componentRecord);',
      '    const title = document.title;\n    const observed = quote(storyIndexAnswer, componentRecord);',
    );
    const failure = reddens(
      () => pinPurity(mutated, 'the document-read mutant'),
      'a document read in the module',
    );
    assert.match(
      failure.message,
      /document/,
      `the purity refusal must name document; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC1 document-read mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC1 mutant: a window.__STORYBOOK_PREVIEW__ read added to an in-memory copy reddens the purity pin, naming it', (t) => {
    pinPurity(MODULE_SOURCE, 'the untouched module');
    const mutated = mutate(
      'the page global read',
      '    const observed = quote(storyIndexAnswer, componentRecord);',
      '    const carried = window.__STORYBOOK_PREVIEW__;\n    const observed = quote(storyIndexAnswer, componentRecord);',
    );
    const failure = reddens(
      () => pinPurity(mutated, 'the page-global mutant'),
      'a page global read in the module',
    );
    assert.ok(
      failure.message.includes('window.__STORYBOOK_PREVIEW__'),
      `the purity refusal must name window.__STORYBOOK_PREVIEW__; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC1 page-global mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC1 mutant: a URL pattern added to an in-memory copy reddens the purity pin, naming it', (t) => {
    pinPurity(MODULE_SOURCE, 'the untouched module');
    const mutated = mutate(
      'the URL pattern',
      '    const observed = quote(storyIndexAnswer, componentRecord);',
      "    const url = 'iframe.html';\n    const observed = quote(storyIndexAnswer, componentRecord);",
    );
    const failure = reddens(
      () => pinPurity(mutated, 'the URL-pattern mutant'),
      'a URL pattern in the module',
    );
    assert.match(
      failure.message,
      /iframe\.html/,
      `the purity refusal must name iframe.html; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC1 URL-pattern mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC1 mutant: a fetch( call added to an in-memory copy reddens the purity pin, naming it', (t) => {
    pinPurity(MODULE_SOURCE, 'the untouched module');
    const mutated = mutate(
      'the fetch call',
      '    const observed = quote(storyIndexAnswer, componentRecord);',
      "    const response = fetch('/index');\n    const observed = quote(storyIndexAnswer, componentRecord);",
    );
    const failure = reddens(
      () => pinPurity(mutated, 'the fetch mutant'),
      'a fetch( call in the module',
    );
    assert.match(
      failure.message,
      /fetch/,
      `the purity refusal must name fetch(; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`AC1 fetch mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('AC1 mutant: writing into an input reddens the no-write pin, naming the input it wrote', (t) => {
    const join = standalone();
    pinNoWrite(
      join,
      fixtureIndexAnswer(),
      fixtureComponentRecord(),
      'the untouched module',
    );
    const mutated = mutate(
      'the input write',
      '    const observed = quote(storyIndexAnswer, componentRecord);',
      '    storyIndexAnswer.written = true;\n    const observed = quote(storyIndexAnswer, componentRecord);',
    );
    const mutantJoin = standalone(mutated);
    const failure = reddens(
      () =>
        pinNoWrite(
          mutantJoin,
          fixtureIndexAnswer(),
          fixtureComponentRecord(),
          'the input-write mutant',
        ),
      'a write into the story index answer it was handed',
    );
    assert.match(
      failure.message,
      /storyIndexAnswer|componentRecord/,
      `the no-write refusal must name the input it wrote; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC1 input-write mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC2/SC1 mutant: reporting an uncovered component as covered reddens the gap pin, naming app-counter', (t) => {
    const join = standalone();
    const indexAnswer = fixtureIndexAnswer();
    const record = fixtureComponentRecord();
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app-counter', 'app'],
      [
        'storybook-fixture--default',
        'storybook-fixture--labeled',
        'example--default',
      ],
      observedOf(indexAnswer, record),
      'the untouched module',
    );
    const mutated = mutate(
      'the dropped uncovered component',
      '      if (!includesName(derived, name)) uncovered.push(name);',
      '      if (false && !includesName(derived, name)) uncovered.push(name);',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, record));
    assert.deepEqual(
      answered.uncovered,
      [],
      'the mutant reports every component covered — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app-counter', 'app'],
          [
            'storybook-fixture--default',
            'storybook-fixture--labeled',
            'example--default',
          ],
          observedOf(indexAnswer, record),
          'the uncovered-as-covered mutant',
        ),
      'an uncovered component reported as covered',
    );
    assert.ok(
      failure.message.includes('app-counter'),
      `the refusal must name the uncovered component app-counter; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC2 uncovered-as-covered mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC2/SC1 mutant: matching a component by a story title reddens the gap pin, naming the component', (t) => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([{ id: 'other--default', title: 'app' }]);
    const record = componentRecordOf(['app']);
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app'],
      ['other--default'],
      observedOf(indexAnswer, record),
      'the untouched module',
    );
    const mutated = mutate(
      'the title match over the component',
      '      if (!includesName(derived, name)) uncovered.push(name);',
      "      const titles = fieldOf(storyIndexAnswer, 'stories').map(\n        (entry) => fieldOf(entry, 'title'),\n      );\n      if (!includesName(derived, name) && !includesName(titles, name)) {\n        uncovered.push(name);\n      }",
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, record));
    assert.deepEqual(
      answered.uncovered,
      [],
      'the mutant matches a component by a story title — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app'],
          ['other--default'],
          observedOf(indexAnswer, record),
          'the title-match mutant',
        ),
      'a component matched by a story title',
    );
    assert.ok(
      failure.message.includes('app'),
      `the refusal must name the component app; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC2 title-match mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC2/SC1 mutant: matching a component by substring reddens the gap pin, naming the component', (t) => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([
      { id: 'app-counter--default', title: 'Counter' },
    ]);
    const record = componentRecordOf(['app']);
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app'],
      ['app-counter--default'],
      observedOf(indexAnswer, record),
      'the untouched module',
    );
    const mutated = mutate(
      'the substring match',
      '    return left === right;',
      '    return left.indexOf(right) !== -1 || right.indexOf(left) !== -1;',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, record));
    assert.equal(
      answered.state,
      'covered',
      'the mutant matches app inside app-counter by substring — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app'],
          ['app-counter--default'],
          observedOf(indexAnswer, record),
          'the substring-match mutant',
        ),
      'a component matched by substring',
    );
    assert.ok(
      failure.message.includes('app'),
      `the refusal must name the component app; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC2 substring-match mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC2/SC1 mutant: case-folding a component name reddens the gap pin, naming the component and the story id', (t) => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([
      { id: 'App-Counter--default', title: 'X' },
    ]);
    const record = componentRecordOf(['app-counter']);
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app-counter'],
      ['App-Counter--default'],
      observedOf(indexAnswer, record),
      'the untouched module',
    );
    const mutated = mutate(
      'the case fold',
      '    return left === right;',
      '    return left.toLowerCase() === right.toLowerCase();',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, record));
    assert.equal(
      answered.state,
      'covered',
      'the mutant case-folds the comparison — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app-counter'],
          ['App-Counter--default'],
          observedOf(indexAnswer, record),
          'the case-fold mutant',
        ),
      'a component matched by case-folding',
    );
    assert.ok(
      failure.message.includes('app-counter'),
      `the refusal must name the component app-counter; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('App-Counter--default'),
      `the refusal must name the story id App-Counter--default; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`AC2 case-fold mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('AC3/SC2 mutant: joining by title reddens the gap pin, naming the story id it covered', (t) => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([{ id: 'other--default', title: 'app' }]);
    const record = componentRecordOf(['app']);
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app'],
      ['other--default'],
      observedOf(indexAnswer, record),
      'the untouched module',
    );
    const mutated = mutate(
      'the title-as-key join',
      '    const derived = index.rows.map((row) => derivedComponentName(row.id));',
      "    const derived = fieldOf(storyIndexAnswer, 'stories').map((row) => fieldOf(row, 'title'));",
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, record));
    assert.equal(
      answered.state,
      'covered',
      'the mutant joins by title — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app'],
          ['other--default'],
          observedOf(indexAnswer, record),
          'the title-as-key mutant',
        ),
      'a join by title covering an unknown story',
    );
    assert.ok(
      failure.message.includes('other--default'),
      `the refusal must name the story id other--default; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC3 title-as-key mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC3/SC2 mutant: dropping an unknown-component story reddens the gap pin, naming its id', (t) => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([
      { id: 'app--one', title: 'A' },
      { id: 'orphan--default', title: 'O' },
    ]);
    const record = componentRecordOf(['app']);
    pinReadable(
      plain(join(indexAnswer, record)),
      [],
      ['orphan--default'],
      observedOf(indexAnswer, record),
      'the untouched module',
    );
    const mutated = mutate(
      'the dropped unknown story',
      '      if (!includesName(names, derived[i])) unknown.push(index.rows[i].id);',
      '      if (false && !includesName(names, derived[i])) unknown.push(index.rows[i].id);',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, record));
    assert.deepEqual(
      answered.unknown,
      [],
      'the mutant drops the unknown-component story — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          [],
          ['orphan--default'],
          observedOf(indexAnswer, record),
          'the dropped-unknown mutant',
        ),
      'an unknown-component story dropped from the answer',
    );
    assert.ok(
      failure.message.includes('orphan--default'),
      `the refusal must name the dropped story id orphan--default; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC3 dropped-unknown mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC3/SC2 mutant: merging two unknown entries sharing an id reddens the gap pin, naming the duplicate id', (t) => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([
      { id: 'dup--one', title: 'same' },
      { id: 'dup--one', title: 'same' },
    ]);
    const record = componentRecordOf([]);
    pinReadable(
      plain(join(indexAnswer, record)),
      [],
      ['dup--one', 'dup--one'],
      observedOf(indexAnswer, record),
      'the untouched module',
    );
    const mutated = mutate(
      'the merged duplicate unknown story',
      '      if (!includesName(names, derived[i])) unknown.push(index.rows[i].id);',
      '      if (!includesName(names, derived[i]) && !unknown.includes(index.rows[i].id)) {\n        unknown.push(index.rows[i].id);\n      }',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, record));
    assert.deepEqual(
      answered.unknown,
      ['dup--one'],
      'the mutant merges the two entries into one row — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          [],
          ['dup--one', 'dup--one'],
          observedOf(indexAnswer, record),
          'the merged-duplicate mutant',
        ),
      'two unknown entries merged into one row',
    );
    assert.ok(
      failure.message.includes('["dup--one","dup--one"]'),
      `the refusal must name both duplicate story rows; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC3 duplicate-merge mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC4 mutant: an empty gap answer in place of storybook-absent reddens naming the absence it replaced', (t) => {
    const join = standalone();
    const storyIndexAnswer = {
      state: 'storybook-absent',
      reason: 'no-storybook-preview-global',
    };
    const record = componentRecordOf(['app-counter', 'app']);
    pinAbsent(
      plain(join(storyIndexAnswer, record)),
      'storybook-absent',
      'no-storybook-preview-global',
      'the untouched module',
      observedOf(storyIndexAnswer, record),
    );
    const mutated = mutate(
      'the empty gap answer replacing the story index absence',
      '      return answer(index.state, null, null, index.reason, observed);',
      '      return answer(GAP, [], [], null, observed);',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(storyIndexAnswer, record));
    assert.deepEqual(answered.uncovered, []);
    assert.deepEqual(answered.unknown, []);
    assert.equal(answered.reason, null);
    const failure = reddens(
      () =>
        pinAbsent(
          answered,
          'storybook-absent',
          'no-storybook-preview-global',
          'the empty-gap mutant',
          observedOf(storyIndexAnswer, record),
        ),
      'an empty gap answer standing where storybook-absent belongs',
    );
    assert.ok(
      failure.message.includes('no-storybook-preview-global'),
      `the refusal must name the absence no-storybook-preview-global; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC4 storybook-absent empty-list mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC4 mutant: every component named uncovered in place of storybook-absent reddens naming the absence it replaced', (t) => {
    const join = standalone();
    const storyIndexAnswer = {
      state: 'storybook-absent',
      reason: 'no-storybook-preview-global',
    };
    const record = componentRecordOf(['app-counter', 'app']);
    pinAbsent(
      plain(join(storyIndexAnswer, record)),
      'storybook-absent',
      'no-storybook-preview-global',
      'the untouched module',
    );
    const mutated = mutate(
      'the every-component-uncovered answer replacing the story index absence',
      '      return answer(index.state, null, null, index.reason, observed);',
      "      return answer(GAP, ['app-counter', 'app'], [], null, observed);",
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(storyIndexAnswer, record));
    assert.deepEqual(answered.uncovered, ['app-counter', 'app']);
    const failure = reddens(
      () =>
        pinAbsent(
          answered,
          'storybook-absent',
          'no-storybook-preview-global',
          'the every-component-uncovered mutant',
        ),
      'every component named uncovered in place of the absence',
    );
    assert.ok(
      failure.message.includes('no-storybook-preview-global'),
      `the refusal must name the absence no-storybook-preview-global; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC4 every-component-uncovered mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC4 mutant: an empty gap answer in place of index-unreadable reddens naming each absence word it replaced', (t) => {
    const join = standalone();
    const record = componentRecordOf(['app']);
    pinAbsent(
      plain(
        join(
          { state: 'index-unreadable', reason: 'story-index-unreadable' },
          record,
        ),
      ),
      'index-unreadable',
      'story-index-unreadable',
      'the untouched module',
    );
    const mutated = mutate(
      'the empty gap answer replacing the index-unreadable absence',
      '      return answer(index.state, null, null, index.reason, observed);',
      '      return answer(GAP, [], [], null, observed);',
    );
    const mutantJoin = standalone(mutated);
    for (const [what, storyIndexAnswer, reason] of [
      [
        'the unreadable index',
        { state: 'index-unreadable', reason: 'story-index-unreadable' },
        'story-index-unreadable',
      ],
      [
        'the reading not taken',
        { state: 'index-unreadable', reason: 'reading-not-taken' },
        'reading-not-taken',
      ],
    ]) {
      const answered = plain(mutantJoin(storyIndexAnswer, record));
      assert.deepEqual(answered.uncovered, []);
      assert.deepEqual(answered.unknown, []);
      const failure = reddens(
        () =>
          pinAbsent(
            answered,
            'index-unreadable',
            reason,
            `the empty-gap mutant (${what})`,
            observedOf(storyIndexAnswer, record),
          ),
        `an empty gap answer standing where ${reason} belongs`,
      );
      assert.ok(
        failure.message.includes(reason),
        `the refusal must name the absence ${reason}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `AC4 ${reason} empty-list mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('AC4 mutant: an empty gap answer in place of a component reason reddens naming each closed reason word it replaced', (t) => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([]);
    pinAbsent(
      plain(
        join(
          indexAnswer,
          componentRecordOf(['app'], {
            state: 'unreadable',
            reason: 'no-profiler',
          }),
        ),
      ),
      'record-unreadable',
      'no-profiler',
      'the untouched module',
    );
    const mutated = mutate(
      'the empty gap answer replacing the component reason',
      '      return answer(RECORD_UNREADABLE, null, null, record.reason, observed);',
      '      return answer(GAP, [], [], null, observed);',
    );
    const mutantJoin = standalone(mutated);
    for (const reason of COMPONENT_REASONS) {
      const record = componentRecordOf(['app'], {
        state: 'unreadable',
        reason: reason,
      });
      const answered = plain(mutantJoin(indexAnswer, record));
      assert.deepEqual(answered.uncovered, []);
      assert.deepEqual(answered.unknown, []);
      const failure = reddens(
        () =>
          pinAbsent(
            answered,
            'record-unreadable',
            reason,
            `the empty-gap mutant (${reason})`,
          ),
        `an empty gap answer standing where ${reason} belongs`,
      );
      assert.ok(
        failure.message.includes(reason),
        `the refusal must name the absence ${reason}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `AC4 ${reason} empty-list mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('AC5 mutant: trimming a component name reddens the exact-code-points pin, naming the name it changed', (t) => {
    const join = standalone();
    const name = '  app  ';
    const indexAnswer = indexAnswerOf([]);
    const record = componentRecordOf([name]);
    pinReadable(
      plain(join(indexAnswer, record)),
      [name],
      [],
      observedOf(indexAnswer, record),
      'the untouched module',
    );
    const mutated = mutate(
      'the trimmed component name',
      '      names.push(name);',
      '      names.push(name.trim());',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, record));
    assert.deepEqual(
      answered.uncovered,
      ['app'],
      'the mutant trims the component name — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          [name],
          [],
          observedOf(indexAnswer, record),
          'the trim mutant',
        ),
      'a component name trimmed of its spaces',
    );
    assert.ok(
      failure.message.includes(JSON.stringify(name)),
      `the refusal must name the untrimmed component name; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`AC5 trim mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('AC5 mutant: Unicode-normalising a story id reddens the exact-code-points pin, naming the id it changed', (t) => {
    const join = standalone();
    const decomposedId = 'Cafe\u0301--default';
    const componentName = 'Caf\u00e9';
    const indexAnswer = indexAnswerOf([{ id: decomposedId, title: 'Cafe' }]);
    const record = componentRecordOf([componentName]);
    pinReadable(
      plain(join(indexAnswer, record)),
      [componentName],
      [decomposedId],
      observedOf(indexAnswer, record),
      'the untouched module',
    );
    const mutated = mutate(
      'the Unicode normalisation of the story id',
      "    const cut = id.indexOf('--');\n    return cut === -1 ? id : id.slice(0, cut);",
      "    const normalized = id.normalize('NFC');\n    const cut = normalized.indexOf('--');\n    return cut === -1 ? normalized : normalized.slice(0, cut);",
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, record));
    assert.equal(
      answered.state,
      'covered',
      'the mutant normalises the id into its precomposed form — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          [componentName],
          [decomposedId],
          observedOf(indexAnswer, record),
          'the Unicode-normalisation mutant',
        ),
      'a story id Unicode-normalised before the key is derived',
    );
    assert.ok(
      failure.message.includes(decomposedId),
      `the refusal must name the decomposed story id; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC5 normalisation mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC5 mutant: stripping markup from a component name reddens the exact-code-points pin, naming the markup it changed', (t) => {
    const join = standalone();
    const markupName = '<b>app</b>';
    const markupId = '<b>app</b>--default';
    const indexAnswer = indexAnswerOf([{ id: markupId, title: 'Markup' }]);
    const record = componentRecordOf([markupName]);
    pinReadable(
      plain(join(indexAnswer, record)),
      [],
      [],
      observedOf(indexAnswer, record),
      'the untouched module',
    );
    const mutated = mutate(
      'the HTML interpretation of a component name',
      '      names.push(name);',
      "      names.push(name.replace(/<[^>]*>/g, ''));",
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, record));
    assert.equal(
      answered.state,
      'gap',
      'the mutant strips markup from the component name — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          [],
          [],
          observedOf(indexAnswer, record),
          'the HTML-interpretation mutant',
        ),
      'markup in a component name interpreted as HTML',
    );
    assert.ok(
      failure.message.includes(markupName),
      `the refusal must name the markup component name; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC5 markup-interpretation mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC6: the committed module bytes are unchanged after every mutant ran, and this suite wrote nothing', (t) => {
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
    const declarations = (own.match(/^\s*it\(/gm) ?? []).length;
    assert.ok(
      declarations > 0,
      'this suite declares its tests at the head of a line inside its describe blocks, so the declaration count is readable off its own source',
    );
    t.diagnostic(
      `committed module: ${MODULE_SHA_AT_LOAD} (${String(MODULE_SOURCE.length)} bytes) unchanged before and after every mutant; declaration count ${String(declarations)}`,
    );
    console.log(
      `committed module: ${MODULE_SHA_AT_LOAD} (${String(MODULE_SOURCE.length)} bytes) unchanged before and after every mutant; declaration count ${String(declarations)}`,
    );
  });
});
