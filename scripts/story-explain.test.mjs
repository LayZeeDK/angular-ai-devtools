// M077 T002 — the pure story-explain join: one story index entry explained, or the named absence of
// one of its inputs, held to the recorded fixture index and the measured facts.
//
// `extension/story-explain.js` is evaluated in a bare `node:vm` context from its committed text and
// reads exactly the two inputs it is handed: M075's story index answer (`{ state, source, count,
// stories, reason, observed }`, whose rows carry each story's own `id` and `title` and nothing else)
// and one story id. The fixture index is not typed here: `research/raw/m077-story-explain-inputs.json`
// holds the three recorded entries verbatim beside the derived readings T001 measured over them.
//
// The derivation is stated, never assumed: a story's derived component name is the leading segment
// of its `id` before the first `--` — the whole `id` where it carries none — and its derived variant
// name is the remainder after that first `--` or the named absence `no-variant-in-id` where the id
// carries none or that remainder is empty; the variants are the index's own entries whose derived
// component name equals this story's derived component name, in the index's own order, and their
// count is that list's length. No title, substring, case-fold, selector, file path, `importPath` or
// DOM value is ever a key, and the absence of declared args is the closed word `no-declared-args`.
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

/** The module this task publishes and the recorded fixture facts it is held to, read as they stand. */
const MODULE_REL = 'extension/story-explain.js';
const RECORD_REL = 'research/raw/m077-story-explain-inputs.json';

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

/** The seven answer fields, the four states and the closed reason words, and no others. */
const ANSWER_KEYS = [
  'argsAbsence',
  'observed',
  'reason',
  'state',
  'story',
  'variantCount',
  'variants',
];
const STORY_KEYS = ['component', 'id', 'title', 'variant'];
const VARIANT_ROW_KEYS = ['id', 'variant'];
const STATES = [
  'explained',
  'story-not-in-index',
  'storybook-absent',
  'index-unreadable',
];
const REASONS = [
  'no-storybook-preview-global',
  'story-index-unreadable',
  'reading-not-taken',
  'story-not-in-index',
];
const NO_VARIANT_IN_ID = 'no-variant-in-id';
const NO_DECLARED_ARGS = 'no-declared-args';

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
  const join = context.angularAiStoryExplain;
  assert.equal(
    typeof join,
    'function',
    'the module must publish the join itself on globalThis.angularAiStoryExplain',
  );
  assert.equal(
    context.storyExplain,
    join,
    'the module publishes the same one join under globalThis.storyExplain, the name the interface contract gives it',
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

/** The three recorded fixture entries of `research/raw/m075-storybook-preview.json`, verbatim. */
function fixtureEntries() {
  const entries = RECORD?.storyIndex?.entries;
  assert.ok(
    Array.isArray(entries) && entries.length === 3,
    `${RECORD_REL} carries no storyIndex.entries list of the three recorded entries, so the recorded story index is missing`,
  );
  return entries.map((/** @type {any} */ entry) => ({
    id: entry.id,
    title: entry.title,
  }));
}

/** The derived readings the record carries for those three entries, per story id. */
function recordReadings() {
  const rows = RECORD?.derived?.stories;
  assert.ok(
    Array.isArray(rows) && rows.length === 3,
    `${RECORD_REL} carries no derived.stories list of the three measured readings`,
  );
  return rows;
}

/** A story index answer in M075's readable `index` state over these rows. */
function indexAnswerOf(stories, extra = {}) {
  return {
    state: 'index',
    source: 'window.__STORYBOOK_PREVIEW__',
    count: stories.length,
    stories: stories,
    reason: null,
    observed: null,
    ...extra,
  };
}

/** The recorded fixture index as the M075 answer the join is handed. */
function fixtureIndexAnswer(extra = {}) {
  return indexAnswerOf(fixtureEntries(), extra);
}

/** The observed quote the join answers: both inputs, copied, and nothing added. */
function observedOf(storyIndexAnswer, storyId) {
  return plain({ storyIndexAnswer, storyId });
}

/** A frozen value, so a join that writes to what it was handed throws rather than passing. */
function deepFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return value;
}

/**
 * The shape pin: every answer carries exactly the seven contract fields, its state and reason are
 * closed words, an explained answer carries the four story fields and one `{ id, variant }` row per
 * variant with a count that is that list's length, an absence carries null for story, variants,
 * variantCount and argsAbsence and never an empty list, an empty object or a count 0, and no answer
 * names a remedy, a suggested story or a generated file. Names the eighth key it found.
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
    `${what}: the answer carries the keys ${label(keys)} where the contract names exactly the seven ${label(ANSWER_KEYS)}; an eighth key (${extra.join(', ')}) is a field the contract does not name`,
  );
  assert.equal(
    missing.length,
    0,
    `${what}: the answer is missing the contract key(s) ${missing.join(', ')}; the seven ${label(ANSWER_KEYS)} are carried in every state`,
  );
  assert.ok(
    STATES.includes(answer.state),
    `${what}: the join answers state ${label(answer.state)}, not one of ${label(STATES)}`,
  );
  if (answer.state === 'explained') {
    assert.equal(
      answer.reason,
      null,
      `${what}: an explained answer names no reason, and it names ${label(answer.reason)}`,
    );
    assert.ok(
      answer.story !== null &&
        typeof answer.story === 'object' &&
        !Array.isArray(answer.story),
      `${what}: an explained answer carries story as one object of four fields, and it carries ${label(answer.story)}`,
    );
    assert.deepEqual(
      Object.keys(answer.story).sort(),
      STORY_KEYS,
      `${what}: story carries ${label(Object.keys(answer.story))} where it carries exactly ${label(STORY_KEYS)}`,
    );
    for (const key of STORY_KEYS) {
      assert.equal(
        typeof answer.story[key],
        'string',
        `${what}: story.${key} is a string the index carries or its own text yields, and it is ${label(answer.story[key])}`,
      );
    }
    assert.equal(
      Array.isArray(answer.variants),
      true,
      `${what}: an explained answer carries variants as a list of rows, and it carries ${label(answer.variants)}`,
    );
    for (const row of answer.variants) {
      assert.ok(
        row !== null && typeof row === 'object' && !Array.isArray(row),
        `${what}: a variant row is one object, and this row is ${label(row)}`,
      );
      assert.deepEqual(
        Object.keys(row).sort(),
        VARIANT_ROW_KEYS,
        `${what}: a variant row carries ${label(Object.keys(row))} where it carries exactly ${label(VARIANT_ROW_KEYS)}`,
      );
      assert.equal(
        typeof row.id,
        'string',
        `${what}: a variant row's id is the entry's own string id, and it is ${label(row.id)}`,
      );
      assert.equal(
        typeof row.variant,
        'string',
        `${what}: a variant row's variant is a derived name or ${NO_VARIANT_IN_ID}, and it is ${label(row.variant)}`,
      );
    }
    assert.equal(
      typeof answer.variantCount,
      'number',
      `${what}: an explained answer carries variantCount as a number, and it carries ${label(answer.variantCount)}`,
    );
    assert.equal(
      answer.variantCount,
      answer.variants.length,
      `${what}: variantCount is ${label(answer.variantCount)} where the variant row list carries ${String(answer.variants.length)} row(s) — the count is that list's length and never typed, cached or taken from the index's own count field`,
    );
    assert.ok(
      answer.variantCount >= 1,
      `${what}: an explained story's own entry shares its derived component name, so its variant row list carries at least one row, and this answer carries ${label(answer.variantCount)}`,
    );
    assert.ok(
      answer.variants.some(
        (/** @type {any} */ row) =>
          row.id === answer.story.id && row.variant === answer.story.variant,
      ),
      `${what}: the explained story's own entry is one of its variant rows, and ${label(answer.variants)} carries no row for ${label(answer.story.id)} with variant ${label(answer.story.variant)}`,
    );
    assert.equal(
      answer.argsAbsence,
      NO_DECLARED_ARGS,
      `${what}: an explained answer names the absence of declared args ${label(NO_DECLARED_ARGS)}, and it names ${label(answer.argsAbsence)}`,
    );
    assert.equal(
      Object.hasOwn(answer, 'args'),
      false,
      `${what}: the answer carries an args row, where the index declares none`,
    );
    assert.equal(
      Object.hasOwn(answer, 'argsCount'),
      false,
      `${what}: the answer carries an args count, where the index declares none`,
    );
  } else {
    assert.equal(
      answer.story,
      null,
      `${what}: an absence answers null for story and never an empty explanation, and this answer carries ${label(answer.story)}`,
    );
    assert.equal(
      answer.variants,
      null,
      `${what}: an absence answers null for variants and never an empty list, and this answer carries ${label(answer.variants)}`,
    );
    assert.equal(
      answer.variantCount,
      null,
      `${what}: an absence answers null for variantCount and never a count 0, and this answer carries ${label(answer.variantCount)}`,
    );
    assert.equal(
      answer.argsAbsence,
      null,
      `${what}: an absence answers null for argsAbsence and never the absence word nor an empty list, and this answer carries ${label(answer.argsAbsence)}`,
    );
    assert.ok(
      REASONS.includes(answer.reason),
      `${what}: the reason ${label(answer.reason)} is not one of the closed reason words ${label(REASONS)}`,
    );
    if (answer.state === 'story-not-in-index') {
      assert.equal(
        answer.reason,
        'story-not-in-index',
        `${what}: story-not-in-index answers reason story-not-in-index, and it answers ${label(answer.reason)}`,
      );
    }
    if (answer.state === 'storybook-absent') {
      assert.equal(
        answer.reason,
        'no-storybook-preview-global',
        `${what}: storybook-absent answers no-storybook-preview-global and never the other absence's word, and it answers ${label(answer.reason)}`,
      );
    }
    if (answer.state === 'index-unreadable') {
      assert.ok(
        ['story-index-unreadable', 'reading-not-taken'].includes(answer.reason),
        `${what}: index-unreadable answers story-index-unreadable or reading-not-taken and never the non-Storybook word, and it answers ${label(answer.reason)}`,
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
 * The explained pin: the answer is the explained answer over the expected story fields, variant rows
 * in order, variant count and args absence, with the join's observed quote of the two inputs.
 * @param {any} answer
 * @param {{ id: string, title: string, component: string, variant: string, variants: Array<{ id: string, variant: string }>, variantCount: number }} expected
 * @param {any} observedExpected
 * @param {string} what
 */
function pinExplained(answer, expected, observedExpected, what) {
  pinShape(answer, what);
  assert.equal(
    answer.state,
    'explained',
    `${what}: the join answers state ${label(answer.state)} where the index carries an entry whose id is ${label(expected.id)} — an absence or an empty explanation never stands in place of an explanation the index supports`,
  );
  assert.equal(
    answer.reason,
    null,
    `${what}: an explained answer names no reason, and it names ${label(answer.reason)}`,
  );
  assert.deepEqual(
    answer.story,
    {
      id: expected.id,
      title: expected.title,
      component: expected.component,
      variant: expected.variant,
    },
    `${what}: story is ${label(answer.story)} where the index's own entry carries id ${label(expected.id)} and title ${label(expected.title)} and its own id derives component ${label(expected.component)} and variant ${label(expected.variant)}`,
  );
  assert.deepEqual(
    answer.variants,
    expected.variants,
    `${what}: variants is ${label(answer.variants)} where the index's own entries whose derived component name equals ${label(expected.component)} yield ${label(expected.variants)} in the index's own order`,
  );
  assert.equal(
    answer.variantCount,
    expected.variantCount,
    `${what}: variantCount is ${label(answer.variantCount)} where the index's own entries yield ${label(expected.variantCount)} row(s) for the derived component ${label(expected.component)} — the count is the variant row list's length and never typed, cached or taken from the index's own count field`,
  );
  assert.equal(
    answer.argsAbsence,
    expected.argsAbsence,
    `${what}: argsAbsence is ${label(answer.argsAbsence)} where the absence of declared args is named ${label(expected.argsAbsence)} — an empty list, an empty object, a count 0 or an invented arg never stands in place of the absence`,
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
 * The absence pin: the answer carries this one state and reason word, null for story, variants,
 * variantCount and argsAbsence, and the join's observed quote of the two inputs.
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
    `${what}: the join answers state ${label(answer.state)} where the absence ${label(reason)} belongs (state ${label(state)}) — an empty explanation, an empty variant list or a count 0 never stands in place of the named absence ${label(reason)}`,
  );
  assert.equal(
    answer.reason,
    reason,
    `${what}: the join answers reason ${label(answer.reason)} where the absence ${label(reason)} belongs — an answer replacing one absence with another names the wrong word`,
  );
  assert.equal(
    answer.story,
    null,
    `${what}: the join answers story ${label(answer.story)} where the absence ${label(reason)} belongs — never an empty explanation`,
  );
  assert.equal(
    answer.variants,
    null,
    `${what}: the join answers variants ${label(answer.variants)} where the absence ${label(reason)} belongs — never an empty list`,
  );
  assert.equal(
    answer.variantCount,
    null,
    `${what}: the join answers variantCount ${label(answer.variantCount)} where the absence ${label(reason)} belongs — never a count 0`,
  );
  assert.equal(
    answer.argsAbsence,
    null,
    `${what}: the join answers argsAbsence ${label(answer.argsAbsence)} where the absence ${label(reason)} belongs — never the absence word nor an empty list`,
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
    ['globalThis.angularAiStoryExplain', 'globalThis.storyExplain'],
    `${what}: the module writes nothing into the page: its only global writes are its one publication`,
  );
}

/**
 * The no-write pin: frozen inputs make a write throw, and neither input's bytes may move.
 * @param {(storyIndexAnswer: any, storyId: any) => any} join
 * @param {any} storyIndexAnswer
 * @param {any} storyId
 * @param {string} what
 */
function pinNoWrite(join, storyIndexAnswer, storyId, what) {
  const indexBefore = JSON.stringify(storyIndexAnswer);
  const idBefore = JSON.stringify(storyId);
  deepFreeze(storyIndexAnswer);
  deepFreeze(storyId);
  let answer;
  try {
    answer = join(storyIndexAnswer, storyId);
  } catch (error) {
    assert.fail(
      `${what}: the join wrote into the storyIndexAnswer or storyId it was handed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  assert.equal(
    JSON.stringify(storyIndexAnswer),
    indexBefore,
    `${what}: the join wrote into the storyIndexAnswer it was handed`,
  );
  assert.equal(
    JSON.stringify(storyId),
    idBefore,
    `${what}: the join wrote into the storyId it was handed`,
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
 * @param {any} storyId
 */
function guarded(storyIndexAnswer, storyId) {
  const sandbox = {
    __storyIndexAnswer: storyIndexAnswer,
    __storyId: storyId,
  };
  for (const name of HOST_GLOBALS) sandbox[name] = tripwire(name);
  const context = createContext(sandbox);
  runInContext(MODULE_SOURCE, context);
  return plain(
    runInContext(
      'angularAiStoryExplain(__storyIndexAnswer, __storyId)',
      context,
    ),
  );
}

// ------------------------------------------------------------------ the interface ----

describe('the interface and its purity', () => {
  it('publishes one function on both contract names, taking two inputs and answering the seven contract keys', () => {
    const join = standalone();
    assert.equal(join.length, 2, 'the join takes the two inputs it reads');
    assert.equal(typeof join, 'function');
    const context = createContext({});
    runInContext(MODULE_SOURCE, context);
    assert.deepEqual(
      Object.getOwnPropertyNames(context).filter((name) =>
        /^angularAi/.test(name),
      ),
      ['angularAiStoryExplain'],
      'the module publishes one join of its own and nothing else under the angularAi namespace',
    );
    assert.equal(
      context.storyExplain,
      context.angularAiStoryExplain,
      'globalThis.storyExplain is the same one function as globalThis.angularAiStoryExplain',
    );
    const signature = code(MODULE_SOURCE).match(
      /function storyExplain\(([^)]*)\)/,
    );
    assert.ok(
      signature !== null,
      'the join is declared as the named function storyExplain',
    );
    assert.equal(
      signature[1].trim(),
      'storyIndexAnswer, storyId',
      `the join takes the two inputs the contract names (${label(signature[1])})`,
    );
    const entries = fixtureEntries();
    const table = [
      ['the first recorded fixture story', fixtureIndexAnswer(), entries[0].id],
      ['the zero-story index', indexAnswerOf([]), entries[0].id],
      [
        'storybook-absent',
        { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
        entries[0].id,
      ],
      [
        'index-unreadable',
        { state: 'index-unreadable', reason: 'reading-not-taken' },
        entries[0].id,
      ],
    ];
    for (const [what, storyIndexAnswer, storyId] of table) {
      pinShape(
        plain(join(storyIndexAnswer, storyId)),
        `the seven-key pin (${what})`,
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
    for (const word of [
      ...STATES,
      ...REASONS,
      NO_VARIANT_IN_ID,
      NO_DECLARED_ARGS,
    ]) {
      assert.ok(
        literals.includes(word),
        `the contract word ${label(word)} is not one the module can answer with; its literals are ${label(literals)}`,
      );
    }
  });

  it('reads nothing but the two inputs it is handed: trapped-global contexts answer identically and extra arguments move nothing', () => {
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
    const entries = fixtureEntries();
    const table = [
      ['the fixture explanation', fixtureIndex, entries[0].id],
      ['the zero-story index', indexAnswerOf([]), entries[0].id],
      [
        'the storybook absence',
        { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
        entries[0].id,
      ],
      [
        'the unreadable index',
        { state: 'index-unreadable', reason: 'story-index-unreadable' },
        entries[0].id,
      ],
    ];
    const join = standalone();
    for (const [what, storyIndexAnswer, storyId] of table) {
      const first = guarded(storyIndexAnswer, storyId);
      const second = guarded(storyIndexAnswer, storyId);
      const bare = plain(join(storyIndexAnswer, storyId));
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
      plain(join(otherIndex, 'other--default')),
      plain(join(fixtureIndex, entries[0].id)),
      'the other index must be one that would move the answer if it were read',
    );
    assert.deepEqual(
      plain(join(fixtureIndex, entries[0].id, otherIndex)),
      plain(join(fixtureIndex, entries[0].id)),
      'the join reads two arguments and a third moves no field of the answer',
    );
    assert.deepEqual(
      plain(join(fixtureIndex, entries[0].id, otherIndex, 'extra')),
      plain(join(fixtureIndex, entries[0].id)),
      'nor does a fourth',
    );
  });

  it('writes nothing into either input, copies observed and answers deep-equal on two runs over the same pair', () => {
    const join = standalone();
    const entries = fixtureEntries();
    const first = pinNoWrite(
      join,
      fixtureIndexAnswer(),
      entries[0].id,
      'the recorded fixture index',
    );
    const second = pinNoWrite(
      join,
      fixtureIndexAnswer(),
      entries[0].id,
      'a second recorded fixture index',
    );
    assert.deepEqual(
      second,
      first,
      'two calls over the same pair answer deep-equal values — the same state, story fields, variant rows in the same order, count, args absence word and reason — so the join holds no state',
    );
    const fixtureIndex = fixtureIndexAnswer();
    const rawFirst = join(fixtureIndex, entries[0].id);
    const rawSecond = join(fixtureIndex, entries[0].id);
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
    const observed = plain(rawFirst.observed);
    assert.deepEqual(
      observed,
      observedOf(fixtureIndex, entries[0].id),
      'observed quotes both inputs and adds nothing',
    );
    observed.storyIndexAnswer.stories[0].id = 'mutated';
    assert.equal(
      rawFirst.observed.storyIndexAnswer.stories[0].id,
      fixtureIndex.stories[0].id,
      'plain reading an observed copy must not move the copy inside the answer',
    );
    assert.equal(
      fixtureIndex.stories[0].id,
      entries[0].id,
      'the join moved the recorded index it was handed',
    );
    assert.equal(
      fixtureIndex.stories[0].title,
      entries[0].title,
      'the join moved the recorded title it was handed',
    );
  });

  it('throws on no input: every unreadable input answers a named absence rather than throwing', () => {
    const join = standalone();
    const entries = fixtureEntries();
    const readableIndex = indexAnswerOf(entries);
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
      ['a state outside the closed set', { state: 'explained' }],
      [
        'an index whose stories are not a list',
        { state: 'index', stories: 'no' },
      ],
      [
        'an index whose entry id is not a string',
        { state: 'index', stories: [{ id: 1, title: 'One' }] },
      ],
      [
        'an index whose entry title is not a string',
        { state: 'index', stories: [{ id: 'a--b' }] },
      ],
      ['an index with no stories field', { state: 'index' }],
      [
        'an index whose rows are not objects',
        { state: 'index', stories: ['a--b'] },
      ],
    ];
    for (const [what, bad] of badIndexes) {
      let answer = null;
      assert.doesNotThrow(() => {
        answer = plain(join(bad, entries[0].id));
      }, `the join throws on ${what} as the story index answer`);
      pinAbsent(
        answer,
        'index-unreadable',
        'reading-not-taken',
        `the reading-not-taken pin (${what})`,
      );
    }
    const badIds = [
      ['undefined', undefined],
      ['null', null],
      ['zero', 0],
      ['a number', 42],
      ['NaN', NaN],
      ['a boolean', true],
      ['an array', []],
      ['an object', { id: entries[0].id }],
      ['a function', () => {}],
    ];
    for (const [what, bad] of badIds) {
      let answer = null;
      assert.doesNotThrow(() => {
        answer = plain(join(readableIndex, bad));
      }, `the join throws on ${what} as the story id`);
      pinAbsent(
        answer,
        'story-not-in-index',
        'story-not-in-index',
        `the story-not-in-index pin (${what})`,
      );
    }
  });
});

// ------------------------------------------------- the recorded fixture index ----

describe('the recorded fixture index', () => {
  it('SC1: the recorded fixture s three stories are explained with their own fields, variant rows and counts 2, 2 and 1', (t) => {
    const join = standalone();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    const counts = [];
    for (const reading of readings) {
      const answer = pinExplained(
        plain(join(indexAnswer, reading.id)),
        {
          id: reading.story.id,
          title: reading.story.title,
          component: reading.story.component,
          variant: reading.story.variant,
          variants: reading.variants,
          variantCount: reading.variantCount,
          argsAbsence: reading.argsAbsence,
        },
        observedOf(indexAnswer, reading.id),
        `the recorded fixture reading for ${reading.id}`,
      );
      counts.push(answer.variantCount);
      assert.equal(
        answer.story.id,
        reading.id,
        `the explained story's id is the id the fixture entry carries verbatim, and ${label(reading.id)} explained ${label(answer.story.id)}`,
      );
    }
    assert.deepEqual(
      counts,
      [2, 2, 1],
      `the recorded fixture's three variant counts are ${label(counts)}, where the index's own entries yield 2, 2 and 1`,
    );
    const entries = fixtureEntries();
    assert.deepEqual(
      readings.map((/** @type {any} */ reading) => reading.story.id),
      entries.map((/** @type {any} */ entry) => entry.id),
      'the three readings are the three entries the index carries, in its own order',
    );
    t.diagnostic(
      `fixture readings: ${readings
        .map(
          (/** @type {any} */ reading) =>
            `${reading.id} -> component ${reading.story.component}, variant ${reading.story.variant}, ${String(reading.variantCount)} variant row(s) [${reading.variants
              .map((/** @type {any} */ row) => row.variant)
              .join(', ')}], ${reading.argsAbsence}`,
        )
        .join('; ')}`,
    );
  });

  it('SC3: the variant rows are the index s own entries for the derived component in its own order and the count is that list s length', () => {
    const join = standalone();
    const indexAnswer = fixtureIndexAnswer();
    const entries = fixtureEntries();
    const shared = [
      { id: entries[0].id, variant: 'default' },
      { id: entries[1].id, variant: 'labeled' },
    ];
    const first = plain(join(indexAnswer, entries[0].id));
    const second = plain(join(indexAnswer, entries[1].id));
    const third = plain(join(indexAnswer, entries[2].id));
    assert.deepEqual(
      first.variants,
      shared,
      `the first fixture story lists ${label(first.variants)}, where its derived component's entries are ${label(shared)} in the index's own order with its own entry included`,
    );
    assert.deepEqual(
      second.variants,
      shared,
      `the second fixture story lists ${label(second.variants)}, where the same two entries belong to its derived component`,
    );
    assert.deepEqual(
      third.variants,
      [{ id: entries[2].id, variant: 'default' }],
      `the third fixture story lists ${label(third.variants)}, where its derived component owns its one entry and the other component's entries never become its variants`,
    );
    assert.equal(first.variantCount, 2);
    assert.equal(second.variantCount, 2);
    assert.equal(third.variantCount, 1);
    assert.ok(
      [first, second, third].every(
        (/** @type {any} */ answer) => answer.variantCount < entries.length,
      ),
      `the fixture index's own total of ${String(entries.length)} is no story's variant count here, because no derived component owns all three entries`,
    );
    const staleCount = fixtureIndexAnswer({ count: 97 });
    assert.equal(
      plain(join(staleCount, entries[0].id)).variantCount,
      2,
      'a stale count field on the index answer moves no variant count: the count is the variant row list length read from the index own entries',
    );
  });

  it('SC3: an index putting three stories under one derived component reports 3, and duplicates are separate rows', () => {
    const join = standalone();
    const stories = [
      { id: 'app--default', title: 'App' },
      { id: 'app--labeled', title: 'App' },
      { id: 'app--tight', title: 'App' },
      { id: 'other--default', title: 'Other' },
    ];
    const indexAnswer = indexAnswerOf(stories);
    for (const [id, variant] of [
      ['app--default', 'default'],
      ['app--labeled', 'labeled'],
      ['app--tight', 'tight'],
    ]) {
      const answer = pinExplained(
        plain(join(indexAnswer, id)),
        {
          id: id,
          title: 'App',
          component: 'app',
          variant: variant,
          variants: [
            { id: 'app--default', variant: 'default' },
            { id: 'app--labeled', variant: 'labeled' },
            { id: 'app--tight', variant: 'tight' },
          ],
          variantCount: 3,
          argsAbsence: NO_DECLARED_ARGS,
        },
        observedOf(indexAnswer, id),
        `the three-under-one-component reading for ${id}`,
      );
      assert.equal(answer.variantCount, 3);
    }
    const other = plain(join(indexAnswer, 'other--default'));
    assert.equal(
      other.variantCount,
      1,
      'the other component owns one entry and reports 1 while the three-entry component reports 3',
    );
    const duplicates = indexAnswerOf([
      { id: 'dupe--default', title: 'Dupe One' },
      { id: 'dupe--default', title: 'Dupe Two' },
      { id: 'dupe--other', title: 'Dupe One' },
    ]);
    const answer = plain(join(duplicates, 'dupe--default'));
    assert.deepEqual(
      answer.variants,
      [
        { id: 'dupe--default', variant: 'default' },
        { id: 'dupe--default', variant: 'default' },
        { id: 'dupe--other', variant: 'other' },
      ],
      `two entries sharing an id stay separate variant rows in their index positions, and the join listed ${label(answer.variants)}`,
    );
    assert.equal(
      answer.variantCount,
      3,
      'the variant count counts duplicate entries as separate rows and is never deduplicated',
    );
    assert.equal(
      answer.story.title,
      'Dupe One',
      'two entries sharing the requested id explain the first entry in the index s own order',
    );
  });

  it('SC1: the derived-name boundaries hold — no --, several --, a leading -- and a trailing --', () => {
    const join = standalone();
    const cases = [
      ['example', 'example', NO_VARIANT_IN_ID, 1],
      ['a--b--c', 'a', 'b--c', 1],
      ['a--', 'a', NO_VARIANT_IN_ID, 1],
      ['--default', '', 'default', 1],
      ['--', '', NO_VARIANT_IN_ID, 1],
      ['plain', 'plain', NO_VARIANT_IN_ID, 1],
    ];
    for (const [id, component, variant] of cases) {
      const indexAnswer = indexAnswerOf([{ id: id, title: 'Odd Title' }]);
      const answer = pinExplained(
        plain(join(indexAnswer, id)),
        {
          id: id,
          title: 'Odd Title',
          component: /** @type {string} */ (component),
          variant: /** @type {string} */ (variant),
          variants: [{ id: id, variant: /** @type {string} */ (variant) }],
          variantCount: 1,
          argsAbsence: NO_DECLARED_ARGS,
        },
        observedOf(indexAnswer, id),
        `the derived-name boundary for ${label(id)}`,
      );
      assert.equal(
        answer.story.component,
        component,
        `the id ${label(id)} derives component ${label(component)}, and the join derived ${label(answer.story.component)}`,
      );
      assert.equal(
        answer.story.variant,
        variant,
        `the id ${label(id)} derives variant ${label(variant)}, and the join derived ${label(answer.story.variant)}`,
      );
    }
    const mixed = indexAnswerOf([
      { id: 'app', title: 'App' },
      { id: 'app--default', title: 'App' },
      { id: 'app--a--b', title: 'App' },
    ]);
    const answer = plain(join(mixed, 'app'));
    assert.equal(
      answer.story.variant,
      NO_VARIANT_IN_ID,
      'an id carrying no -- has the whole id as its derived component and no variant segment, and its variant is the named absence no-variant-in-id',
    );
    assert.deepEqual(
      answer.variants,
      [
        { id: 'app', variant: NO_VARIANT_IN_ID },
        { id: 'app--default', variant: 'default' },
        { id: 'app--a--b', variant: 'a--b' },
      ],
      `every entry of the derived component app is a variant row, with a whole-id entry carrying no-variant-in-id, and the join listed ${label(answer.variants)}`,
    );
    assert.equal(answer.variantCount, 3);
  });

  it('SC1: the title is never a key — the derived component match is exact equality, never prefix or substring', () => {
    const join = standalone();
    const indexAnswer = indexAnswerOf([
      { id: 'app--default', title: 'app' },
      { id: 'app-counter--default', title: 'app' },
      { id: 'app--other', title: 'App' },
    ]);
    const answer = pinExplained(
      plain(join(indexAnswer, 'app--default')),
      {
        id: 'app--default',
        title: 'app',
        component: 'app',
        variant: 'default',
        variants: [
          { id: 'app--default', variant: 'default' },
          { id: 'app--other', variant: 'other' },
        ],
        variantCount: 2,
        argsAbsence: NO_DECLARED_ARGS,
      },
      observedOf(indexAnswer, 'app--default'),
      'the exact derived-component equality pin',
    );
    assert.equal(
      answer.variants.some(
        (/** @type {any} */ row) => row.id === 'app-counter--default',
      ),
      false,
      'a component whose derived name merely starts with app is another component, never a variant row of app',
    );
    const titled = indexAnswerOf([
      { id: 'app--default', title: 'app--other' },
      { id: 'app--other', title: 'app--default' },
    ]);
    assert.deepEqual(
      plain(join(titled, 'app--other')).variants,
      [
        { id: 'app--default', variant: 'default' },
        { id: 'app--other', variant: 'other' },
      ],
      'a title equal to another entry s id selects no row: the requested id is matched against ids only',
    );
    assert.equal(
      plain(join(titled, 'app--default')).story.title,
      'app--other',
      'the explained title is the matched entry s own title copied verbatim, never the requested id',
    );
  });

  it('SC2: every explained story names the absence of declared args and carries no args row or count', () => {
    const join = standalone();
    const entries = fixtureEntries();
    for (const entry of entries) {
      const answer = plain(join(fixtureIndexAnswer(), entry.id));
      assert.equal(
        answer.argsAbsence,
        NO_DECLARED_ARGS,
        `the explained answer for ${label(entry.id)} names argsAbsence ${label(answer.argsAbsence)}, where the absence of declared args is named ${label(NO_DECLARED_ARGS)} and never an empty list, an empty object, a count 0 or an invented arg`,
      );
      assert.equal(
        Object.hasOwn(answer, 'args'),
        false,
        `the explained answer for ${label(entry.id)} carries an args row, where the index declares none`,
      );
      assert.equal(
        Object.hasOwn(answer, 'argsCount'),
        false,
        `the explained answer for ${label(entry.id)} carries an args count, where the index declares none`,
      );
      assert.deepEqual(
        Object.keys(answer.story).sort(),
        STORY_KEYS,
        'the story carries the four fields the index and its own id yield and no arg, default, control or type',
      );
    }
    const rich = indexAnswerOf([
      {
        id: 'app--default',
        title: 'App',
        args: { label: 'Label' },
        argTypes: { label: { control: 'text' } },
        variants: ['a'],
      },
    ]);
    const answer = plain(join(rich, 'app--default'));
    assert.equal(
      answer.argsAbsence,
      NO_DECLARED_ARGS,
      'the index answer carries no declared args anywhere, so the answer names the closed absence word whatever else an entry carries',
    );
    assert.equal(
      JSON.stringify({ ...answer, observed: null }).includes('Label'),
      false,
      'the answer carries no arg, default, control or type an entry happened to carry: the absence word is the whole of what it says, and only the observed quote repeats the input',
    );
  });

  it('E2: every id, title, derived component name, derived variant name and variant row is the exact code points the index carries', () => {
    const join = standalone();
    const entries = fixtureEntries();
    const indexAnswer = fixtureIndexAnswer();
    for (const entry of entries) {
      const answer = plain(join(indexAnswer, entry.id));
      assert.equal(
        answer.story.id,
        entry.id,
        `the explained id is ${label(answer.story.id)} where the index carries ${label(entry.id)}`,
      );
      assert.equal(
        answer.story.title,
        entry.title,
        `the explained title is ${label(answer.story.title)} where the index carries ${label(entry.title)}`,
      );
      assert.deepEqual(
        Buffer.from(answer.story.title, 'utf8'),
        Buffer.from(entry.title, 'utf8'),
        `the explained title is not the exact bytes the index carries for ${label(entry.id)}`,
      );
    }
    const first = plain(join(indexAnswer, entries[0].id));
    const third = plain(join(indexAnswer, entries[2].id));
    assert.equal(
      first.story.title,
      entries[1].title,
      'the fixture s two entries share one markup-bearing title, and each explains it verbatim',
    );
    assert.ok(
      first.story.title.includes('café') &&
        first.story.title.includes('<b>bold</b>'),
      `the non-ASCII character and the markup in ${label(first.story.title)} stay verbatim, with no HTML interpretation`,
    );
    assert.equal(
      third.story.title,
      entries[1].id,
      `the third entry s title is another entry s id and stays ${label(third.story.title)} verbatim`,
    );
    assert.equal(
      third.story.component,
      'example',
      'the third entry derives its component from its own id and never from its title',
    );

    const decomposed = 'e\u0301';
    const oddEntries = [
      { id: ` ${decomposed}--Default `, title: `  <i>${decomposed}</i>  ` },
      { id: ` ${decomposed}--other`, title: 'Plain' },
      { id: '007--default', title: '007' },
      { id: '007--second', title: '8' },
      { id: 'café--default', title: 'CAFÉ' },
      { id: 'cafe\u0301--default', title: 'CAFÉ' },
    ];
    const odd = indexAnswerOf(oddEntries);
    const spaced = plain(join(odd, oddEntries[0].id));
    assert.equal(
      spaced.story.component,
      ` ${decomposed}`,
      `the leading space and the combining code point stay verbatim: the join derived ${label(spaced.story.component)}`,
    );
    assert.equal(
      spaced.story.variant,
      'Default ',
      'the variant keeps its case and its trailing space: no case-fold and no trim',
    );
    assert.equal(
      spaced.story.title,
      oddEntries[0].title,
      'the title keeps its whitespace and markup verbatim',
    );
    assert.equal(
      spaced.variantCount,
      2,
      'only the two entries whose derived component name is exactly the combining form belong to this story',
    );
    assert.deepEqual(
      spaced.variants,
      [
        { id: oddEntries[0].id, variant: 'Default ' },
        { id: oddEntries[1].id, variant: 'other' },
      ],
      `the variant rows carry the entries own ids verbatim, and the join listed ${label(spaced.variants)}`,
    );
    assert.equal(
      spaced.variants.some(
        (/** @type {any} */ row) => row.id === 'café--default',
      ),
      false,
      'a precomposed caf\u00e9 is not the combining form: the component match is the exact code points, never a Unicode normalisation',
    );
    const numeric = plain(join(odd, '007--default'));
    assert.strictEqual(
      numeric.story.component,
      '007',
      `a numeric-looking component stays the string the index carries, and the join answered ${label(numeric.story.component)}`,
    );
    assert.equal(
      numeric.variantCount,
      2,
      `the numeric-looking component owns its two entries and reports 2, where the index carries ${String(oddEntries.length)} entries in all`,
    );
    assert.deepEqual(
      numeric.variants,
      [
        { id: '007--default', variant: 'default' },
        { id: '007--second', variant: 'second' },
      ],
      `no numeric coercion joins 007 to 8 or folds two ids together, and the join listed ${label(numeric.variants)}`,
    );
    assert.equal(
      plain(join(odd, 'café--default')).variantCount,
      1,
      'the precomposed form owns only its own entry, never the combining one',
    );
    assert.equal(
      plain(join(odd, 'cafe\u0301--default')).variantCount,
      1,
      'the combining form owns only its own entry, never the precomposed one',
    );
  });
});

// ------------------------------------------------------------------ the absences ----

describe('the named absences', () => {
  it('SC1/E9: a readable index with no entry whose id equals the requested id answers story-not-in-index', () => {
    const join = standalone();
    const entries = fixtureEntries();
    const indexAnswer = fixtureIndexAnswer();
    const cases = [
      ['an id the index does not carry', 'no-such-story--default'],
      ['an id equal only to a title', entries[1].title],
      ['an id differing only in case', entries[2].id.toUpperCase()],
      ['an id that is a prefix of an entry id', 'example'],
      ['an id with a trailing space', `${entries[2].id} `],
      ['the empty id', ''],
    ];
    for (const [what, storyId] of cases) {
      pinAbsent(
        plain(join(indexAnswer, storyId)),
        'story-not-in-index',
        'story-not-in-index',
        `the story-not-in-index pin (${what})`,
        observedOf(indexAnswer, storyId),
      );
    }
    const zero = indexAnswerOf([]);
    pinAbsent(
      plain(join(zero, entries[0].id)),
      'story-not-in-index',
      'story-not-in-index',
      'the story-not-in-index pin (a readable index carrying zero stories)',
      observedOf(zero, entries[0].id),
    );
    const otherComponent = indexAnswerOf([
      { id: 'other--default', title: 'Other' },
    ]);
    pinAbsent(
      plain(join(otherComponent, entries[0].id)),
      'story-not-in-index',
      'story-not-in-index',
      'the story-not-in-index pin (an index whose entries belong only to another component)',
      observedOf(otherComponent, entries[0].id),
    );
  });

  it('SC4: M075 storybook-absent answers storybook-absent with no-storybook-preview-global and null fields', () => {
    const join = standalone();
    const entries = fixtureEntries();
    for (const absent of [
      { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
      {
        state: 'storybook-absent',
        source: null,
        count: null,
        stories: null,
        reason: 'no-storybook-preview-global',
        observed: { carried: false },
      },
    ]) {
      pinAbsent(
        plain(join(absent, entries[0].id)),
        'storybook-absent',
        'no-storybook-preview-global',
        'the storybook-absent pin',
        observedOf(absent, entries[0].id),
      );
    }
    const borrowed = { state: 'storybook-absent', reason: 'story-unreadable' };
    pinAbsent(
      plain(join(borrowed, entries[0].id)),
      'storybook-absent',
      'no-storybook-preview-global',
      'the storybook-absent pin (an answer naming a cause the closed set does not carry)',
    );
  });

  it('SC4: M075 index-unreadable answers its own reason word and never the other absence s word', () => {
    const join = standalone();
    const entries = fixtureEntries();
    for (const reason of ['story-index-unreadable', 'reading-not-taken']) {
      const unreadable = { state: 'index-unreadable', reason: reason };
      const answer = pinAbsent(
        plain(join(unreadable, entries[0].id)),
        'index-unreadable',
        reason,
        `the index-unreadable pin (${reason})`,
        observedOf(unreadable, entries[0].id),
      );
      assert.notEqual(
        answer.reason,
        'no-storybook-preview-global',
        'an unreadable index answer never borrows the non-Storybook absence word',
      );
    }
    const unclosed = { state: 'index-unreadable', reason: 'no-index' };
    pinAbsent(
      plain(join(unclosed, entries[0].id)),
      'index-unreadable',
      'reading-not-taken',
      'the index-unreadable pin (a cause outside the closed set)',
    );
  });

  it('SC4: no readable M075 answer and a shape outside its closed set answer index-unreadable with reading-not-taken', () => {
    const join = standalone();
    const entries = fixtureEntries();
    for (const [what, absent] of [
      ['no answer at all', undefined],
      ['a state outside the closed set', { state: 'explained' }],
      ['an index whose stories are not a list', { state: 'index' }],
      [
        'an index whose rows carry no string title',
        { state: 'index', stories: [{ id: 'a--b' }] },
      ],
    ]) {
      const answer = pinAbsent(
        plain(join(absent, entries[0].id)),
        'index-unreadable',
        'reading-not-taken',
        `the reading-not-taken pin (${what})`,
      );
      assert.notEqual(
        answer.reason,
        'no-storybook-preview-global',
        'no unreadable answer borrows the Storybook absence word',
      );
    }
  });

  it('SC4: every absence carries the state word, its own reason and four nulls and never an empty list or a count 0', () => {
    const join = standalone();
    const entries = fixtureEntries();
    const table = [
      [
        'story-not-in-index',
        indexAnswerOf(entries),
        'no-such--story',
        'story-not-in-index',
      ],
      [
        'storybook-absent',
        { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
        entries[0].id,
        'no-storybook-preview-global',
      ],
      [
        'index-unreadable',
        { state: 'index-unreadable', reason: 'story-index-unreadable' },
        entries[0].id,
        'story-index-unreadable',
      ],
      ['index-unreadable', {}, entries[0].id, 'reading-not-taken'],
    ];
    for (const [state, storyIndexAnswer, storyId, reason] of table) {
      const answer = pinAbsent(
        plain(join(storyIndexAnswer, storyId)),
        state,
        reason,
        `the absence pin for ${state}/${reason}`,
      );
      assert.equal(
        JSON.stringify(answer).includes('no-declared-args'),
        false,
        `an absence answer carries no args absence word, and ${state}/${reason} carried one`,
      );
    }
  });
});

// ------------------------------------------------------------------ the mutants ----

describe('the mutants', () => {
  it('AC1 mutant: an eighth key added to an in-memory copy reddens the seven-key pin, naming it', (t) => {
    const join = standalone();
    const entries = fixtureEntries();
    pinShape(
      plain(join(fixtureIndexAnswer(), entries[0].id)),
      'the untouched module',
    );
    const mutated = mutate(
      'the eighth key',
      `      reason: reason,
      observed: observed,
    };`,
      `      reason: reason,
      observed: observed,
      notes: null,
    };`,
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(fixtureIndexAnswer(), entries[0].id));
    assert.deepEqual(
      Object.keys(answered).sort(),
      [...ANSWER_KEYS, 'notes'].sort(),
      'the mutant answers an eighth field the contract does not name — the bite',
    );
    const failure = reddens(
      () => pinShape(answered, 'the eighth-key mutant'),
      'an eighth key returning from the answer',
    );
    assert.match(
      failure.message,
      /notes/,
      `the refusal must name the eighth key it found; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /eighth key/,
      `the refusal must say an eighth key is what it found; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC1 eighth-key mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC2/SC1 mutant: a dropped contract field reddens the seven-key pin, naming the field it dropped', (t) => {
    const join = standalone();
    const entries = fixtureEntries();
    pinShape(
      plain(join(fixtureIndexAnswer(), entries[0].id)),
      'the untouched module',
    );
    const mutated = mutate(
      'the dropped variant count field',
      `      variantCount: variantCount,
`,
      '',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(fixtureIndexAnswer(), entries[0].id));
    assert.equal(
      Object.hasOwn(answered, 'variantCount'),
      false,
      'the mutant drops the variantCount field — the bite',
    );
    const failure = reddens(
      () => pinShape(answered, 'the dropped-field mutant'),
      'a dropped contract field',
    );
    assert.match(
      failure.message,
      /variantCount/,
      `the refusal must name the dropped field; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC2 dropped-field mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC1 mutant: a document read added to an in-memory copy reddens the purity pin, naming document', (t) => {
    pinPurity(MODULE_SOURCE, 'the untouched module');
    const mutated = mutate(
      'the document read',
      '    const observed = quote(storyIndexAnswer, storyId);',
      '    const heading = document.title;\n    const observed = quote(storyIndexAnswer, storyId);',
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
      '    const observed = quote(storyIndexAnswer, storyId);',
      '    const carried = window.__STORYBOOK_PREVIEW__;\n    const observed = quote(storyIndexAnswer, storyId);',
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
      '    const observed = quote(storyIndexAnswer, storyId);',
      "    const address = 'iframe.html';\n    const observed = quote(storyIndexAnswer, storyId);",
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
      '    const observed = quote(storyIndexAnswer, storyId);',
      "    const response = fetch('/index');\n    const observed = quote(storyIndexAnswer, storyId);",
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
    const entries = fixtureEntries();
    pinNoWrite(
      join,
      fixtureIndexAnswer(),
      entries[0].id,
      'the untouched module',
    );
    const mutated = mutate(
      'the input write',
      '    const rows = index.rows;',
      '    storyIndexAnswer.written = true;\n    const rows = index.rows;',
    );
    const mutantJoin = standalone(mutated);
    const failure = reddens(
      () =>
        pinNoWrite(
          mutantJoin,
          fixtureIndexAnswer(),
          entries[0].id,
          'the input-write mutant',
        ),
      'a write into the story index answer',
    );
    assert.ok(
      failure.message.includes('storyIndexAnswer'),
      `the no-write refusal must name the input it wrote; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC1 input-write mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC2/SC1 mutant: a dropped variant row reddens the explained pin, naming the row and the count it moved', (t) => {
    const join = standalone();
    const entries = fixtureEntries();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    const expected = {
      id: readings[0].story.id,
      title: readings[0].story.title,
      component: readings[0].story.component,
      variant: readings[0].story.variant,
      variants: readings[0].variants,
      variantCount: readings[0].variantCount,
      argsAbsence: readings[0].argsAbsence,
    };
    pinExplained(
      plain(join(indexAnswer, entries[0].id)),
      expected,
      observedOf(indexAnswer, entries[0].id),
      'the untouched module',
    );
    const mutated = mutate(
      'the dropped variant row',
      '      if (derivedComponentName(rows[i].id) === component) {',
      '      if (i === matched) {',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, entries[0].id));
    assert.deepEqual(
      answered.variants,
      [{ id: entries[0].id, variant: 'default' }],
      'the mutant keeps only the explained story s own row and drops the other variant row — the bite',
    );
    assert.equal(
      answered.variantCount,
      1,
      'the dropped row moves the count with it, because the count is the list length',
    );
    const failure = reddens(
      () =>
        pinExplained(
          answered,
          expected,
          observedOf(indexAnswer, entries[0].id),
          'the dropped-row mutant',
        ),
      'a dropped variant row',
    );
    assert.ok(
      failure.message.includes(entries[1].id),
      `the refusal must name the dropped row's id ${entries[1].id}; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /recorded|label|variantCount/,
      `the refusal must name the row or the count it moved; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC2 dropped-variant-row mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC2/SC1 mutant: merging two variant rows sharing an id reddens the explained pin, naming the duplicate', (t) => {
    const join = standalone();
    const stories = [
      { id: 'dupe--default', title: 'Dupe One' },
      { id: 'dupe--default', title: 'Dupe Two' },
      { id: 'dupe--other', title: 'Dupe One' },
    ];
    const indexAnswer = indexAnswerOf(stories);
    const expected = {
      id: 'dupe--default',
      title: 'Dupe One',
      component: 'dupe',
      variant: 'default',
      variants: [
        { id: 'dupe--default', variant: 'default' },
        { id: 'dupe--default', variant: 'default' },
        { id: 'dupe--other', variant: 'other' },
      ],
      variantCount: 3,
      argsAbsence: NO_DECLARED_ARGS,
    };
    pinExplained(
      plain(join(indexAnswer, 'dupe--default')),
      expected,
      observedOf(indexAnswer, 'dupe--default'),
      'the untouched module',
    );
    const mutated = mutate(
      'the merged duplicate',
      '      if (derivedComponentName(rows[i].id) === component) {',
      '      if (derivedComponentName(rows[i].id) === component && variants.every((row) => row.id !== rows[i].id)) {',
    );
    const mutantJoin = standalone(mutated);
    const answered = plain(mutantJoin(indexAnswer, 'dupe--default'));
    assert.equal(
      answered.variants.length,
      2,
      'the mutant merges the two rows sharing an id — the bite',
    );
    assert.equal(answered.variantCount, 2);
    const failure = reddens(
      () =>
        pinExplained(
          answered,
          expected,
          observedOf(indexAnswer, 'dupe--default'),
          'the merged-duplicate mutant',
        ),
      'two variant rows sharing an id merged into one',
    );
    assert.match(
      failure.message,
      /variants|variantCount/,
      `the refusal must name the variant rows or their count; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('dupe--default'),
      `the refusal must name the duplicate row; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC2 merged-duplicate mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC2/SC1 mutant: a title-derived, whitespace-trimmed, case-folded, Unicode-normalised, markup-stripped or invented value reddens naming the field or value it changed', (t) => {
    const join = standalone();
    const entries = fixtureEntries();
    const readings = recordReadings();
    const fixtureIndex = fixtureIndexAnswer();
    const expectedOf = (/** @type {any} */ reading) => ({
      id: reading.story.id,
      title: reading.story.title,
      component: reading.story.component,
      variant: reading.story.variant,
      variants: reading.variants,
      variantCount: reading.variantCount,
      argsAbsence: reading.argsAbsence,
    });
    const spacedId = ' app--Default';
    const spacedIndex = indexAnswerOf([
      { id: spacedId, title: ' App Title ' },
      { id: ' app--other', title: 'App' },
    ]);
    const spacedExpected = {
      id: spacedId,
      title: ' App Title ',
      component: ' app',
      variant: 'Default',
      variants: [
        { id: spacedId, variant: 'Default' },
        { id: ' app--other', variant: 'other' },
      ],
      variantCount: 2,
      argsAbsence: NO_DECLARED_ARGS,
    };
    const decomposed = 'e\u0301';
    const combiningId = `${decomposed}--default`;
    const combiningIndex = indexAnswerOf([
      { id: combiningId, title: `Cafe\u0301` },
    ]);
    const combiningExpected = {
      id: combiningId,
      title: 'Cafe\u0301',
      component: decomposed,
      variant: 'default',
      variants: [{ id: combiningId, variant: 'default' }],
      variantCount: 1,
      argsAbsence: NO_DECLARED_ARGS,
    };
    /** @type {Array<[string, string, string, Record<string, any>, string, any, string, RegExp, string]>} */
    const cases = [
      [
        'title-derived component',
        'the title-derived component',
        '        component: component,',
        '        component: entry.title,',
        fixtureIndex,
        entries[0].id,
        expectedOf(readings[0]),
        /story|component/,
        readings[0].story.title,
      ],
      [
        'whitespace-trimmed component',
        'the trimmed component',
        '    return cut === -1 ? id : id.slice(0, cut);',
        '    return (cut === -1 ? id : id.slice(0, cut)).trim();',
        spacedIndex,
        spacedId,
        spacedExpected,
        /component/,
        '"app"',
      ],
      [
        'case-folded variant',
        'the case-folded variant',
        '        variant: derivedVariantName(entry.id),',
        '        variant: derivedVariantName(entry.id).toUpperCase(),',
        spacedIndex,
        spacedId,
        spacedExpected,
        /variant/,
        '"DEFAULT"',
      ],
      [
        'Unicode-normalised story id',
        'the Unicode-normalised id',
        '        id: entry.id,',
        "        id: entry.id.normalize('NFC'),",
        combiningIndex,
        combiningId,
        combiningExpected,
        /story|id/,
        '\u00e9--default',
      ],
      [
        'markup-stripped title',
        'the markup-stripped title',
        '        title: entry.title,',
        "        title: entry.title.replace(/<[^>]*>/g, ''),",
        fixtureIndex,
        entries[0].id,
        expectedOf(readings[0]),
        /title/,
        '<b>bold</b>',
      ],
    ];
    for (const [
      what,
      defect,
      anchor,
      replacement,
      indexAnswer,
      storyId,
      expected,
      names,
      value,
    ] of cases) {
      pinExplained(
        plain(join(indexAnswer, storyId)),
        expected,
        observedOf(indexAnswer, storyId),
        `the untouched module (${what})`,
      );
      const mutantJoin = standalone(mutate(defect, anchor, replacement));
      const answered = plain(mutantJoin(indexAnswer, storyId));
      assert.notDeepEqual(
        answered,
        plain(join(indexAnswer, storyId)),
        `the ${what} mutant must move the answer — the bite`,
      );
      const failure = reddens(
        () =>
          pinExplained(
            answered,
            expected,
            observedOf(indexAnswer, storyId),
            `the ${what} mutant`,
          ),
        `a ${what} value`,
      );
      assert.match(
        failure.message,
        names,
        `the ${what} refusal must name the field it moved; it produced ${label(failure.message.slice(0, 400))}`,
      );
      const carried = `${failure.message}${label(answered.story)}${label(answered.variants)}`;
      assert.ok(
        carried.includes(value),
        `the ${what} refusal must name the value it reported (${label(value)}); it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });

  it('AC2/SC1 mutant: a component matched by prefix or a row matched by title reddens the explained or absence pin, naming what it moved', (t) => {
    const join = standalone();
    const stories = [
      { id: 'app--default', title: 'target' },
      { id: 'app-counter--default', title: 'app' },
    ];
    const indexAnswer = indexAnswerOf(stories);
    const expected = {
      id: 'app--default',
      title: 'target',
      component: 'app',
      variant: 'default',
      variants: [{ id: 'app--default', variant: 'default' }],
      variantCount: 1,
      argsAbsence: NO_DECLARED_ARGS,
    };
    pinExplained(
      plain(join(indexAnswer, 'app--default')),
      expected,
      observedOf(indexAnswer, 'app--default'),
      'the untouched module',
    );
    const prefixJoin = standalone(
      mutate(
        'the prefix-matched component',
        '      if (derivedComponentName(rows[i].id) === component) {',
        '      if (derivedComponentName(rows[i].id).startsWith(component)) {',
      ),
    );
    const prefixed = plain(prefixJoin(indexAnswer, 'app--default'));
    assert.equal(
      prefixed.variantCount,
      2,
      'the mutant lists the app-counter entry as a variant of app — the bite',
    );
    const prefixFailure = reddens(
      () =>
        pinExplained(
          prefixed,
          expected,
          observedOf(indexAnswer, 'app--default'),
          'the prefix-match mutant',
        ),
      'a component matched by prefix',
    );
    assert.ok(
      prefixFailure.message.includes('app-counter--default'),
      `the refusal must name the row the prefix match added; it produced ${label(prefixFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC2 prefix-match mutant red: ${prefixFailure.message.split('\n')[0]}`,
    );

    pinAbsent(
      plain(join(indexAnswer, 'target')),
      'story-not-in-index',
      'story-not-in-index',
      'the untouched module (an id equal only to a title)',
    );
    const titleJoin = standalone(
      mutate(
        'the title-matched row',
        '        if (rows[i].id === storyId) {',
        '        if (rows[i].id === storyId || rows[i].title === storyId) {',
      ),
    );
    const titled = plain(titleJoin(indexAnswer, 'target'));
    assert.equal(
      titled.state,
      'explained',
      'the mutant matches an entry by its title — the bite',
    );
    const titleFailure = reddens(
      () =>
        pinAbsent(
          titled,
          'story-not-in-index',
          'story-not-in-index',
          'the title-match mutant',
        ),
      'a row matched by its title',
    );
    assert.ok(
      titleFailure.message.includes('story-not-in-index'),
      `the refusal must name the absence the title match replaced; it produced ${label(titleFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC2 title-match mutant red: ${titleFailure.message.split('\n')[0]}`,
    );
  });

  it('AC3/SC2 mutant: an empty list, an empty object, a zero count or an invented arg in place of the absence reddens naming the absence it replaced', (t) => {
    const join = standalone();
    const entries = fixtureEntries();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    const expected = {
      id: readings[0].story.id,
      title: readings[0].story.title,
      component: readings[0].story.component,
      variant: readings[0].story.variant,
      variants: readings[0].variants,
      variantCount: readings[0].variantCount,
      argsAbsence: readings[0].argsAbsence,
    };
    pinExplained(
      plain(join(indexAnswer, entries[0].id)),
      expected,
      observedOf(indexAnswer, entries[0].id),
      'the untouched module',
    );
    const cases = [
      ['an empty list', '      [],\n', []],
      ['an empty object', '      {},\n', {}],
      ['a zero count', '      0,\n', 0],
      [
        'an invented arg',
        "      { name: 'label', default: 'Label', control: 'text' },\n",
        { name: 'label', default: 'Label', control: 'text' },
      ],
    ];
    for (const [what, replacement, value] of cases) {
      const mutantJoin = standalone(
        mutate(
          `the ${what} in place of the absence`,
          `      NO_DECLARED_ARGS,
`,
          replacement,
        ),
      );
      const answered = plain(mutantJoin(indexAnswer, entries[0].id));
      assert.deepEqual(
        answered.argsAbsence,
        value,
        `the mutant answers ${what} in place of the named absence — the bite`,
      );
      const failure = reddens(
        () =>
          pinExplained(
            answered,
            expected,
            observedOf(indexAnswer, entries[0].id),
            `the ${what}-for-absence mutant`,
          ),
        `${what} in place of the named absence`,
      );
      assert.ok(
        failure.message.includes('no-declared-args'),
        `the refusal must name the absence it replaced (no-declared-args); it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(label(value)),
        `the refusal must name the value it reported (${label(value)}); it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `AC3 ${what}-for-absence mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('AC4/SC3 mutant: a hardcoded count, the index total for every story and the index s own count field each redden naming the number reported', (t) => {
    const join = standalone();
    const entries = fixtureEntries();
    const readings = recordReadings();
    const indexAnswer = fixtureIndexAnswer();
    const expectedOf = (/** @type {any} */ reading) => ({
      id: reading.story.id,
      title: reading.story.title,
      component: reading.story.component,
      variant: reading.story.variant,
      variants: reading.variants,
      variantCount: reading.variantCount,
      argsAbsence: reading.argsAbsence,
    });
    for (const reading of readings) {
      pinExplained(
        plain(join(indexAnswer, reading.id)),
        expectedOf(reading),
        observedOf(indexAnswer, reading.id),
        'the untouched module',
      );
    }
    const cases = [
      [
        'a hardcoded two',
        '      2,\n',
        2,
        readings[2],
        'the hardcoded-count mutant reports 2 for the story whose component owns one entry — the bite',
      ],
      [
        'the index total three',
        '      3,\n',
        3,
        readings[1],
        'the index-total mutant reports the index total 3 for a story that owns two entries — the bite',
      ],
      [
        "the index's own count field",
        "      fieldOf(storyIndexAnswer, 'count'),\n",
        97,
        readings[0],
        'the count-field mutant reports the index s own stale count 97 — the bite',
      ],
    ];
    for (const [what, replacement, value, reading, bite] of cases) {
      const mutantJoin = standalone(
        mutate(
          `the count taken from ${what}`,
          `      variants.length,
`,
          replacement,
        ),
      );
      const stale = fixtureIndexAnswer({ count: 97 });
      const answered = plain(mutantJoin(stale, reading.id));
      assert.equal(answered.variantCount, value, bite);
      assert.deepEqual(
        answered.variants,
        reading.variants,
        `the ${what} mutant leaves the variant rows untouched, so only the count moves`,
      );
      const failure = reddens(
        () =>
          pinExplained(
            answered,
            expectedOf(reading),
            observedOf(stale, reading.id),
            `the ${what} mutant`,
          ),
        `a variant count taken from ${what}`,
      );
      assert.ok(
        failure.message.includes('variantCount'),
        `the refusal must name the count that moved; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(String(value)),
        `the refusal must name the number it reported (${String(value)}); it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(String(reading.variantCount)),
        `the refusal must name the count the index's own entries yield (${String(reading.variantCount)}); it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });

  it('AC5 mutant: an empty explanation or a borrowed absence word in place of an absence reddens naming the absence it replaced', (t) => {
    const join = standalone();
    const entries = fixtureEntries();
    pinAbsent(
      plain(join(indexAnswerOf(entries), 'no-such--story')),
      'story-not-in-index',
      'story-not-in-index',
      'the untouched module',
    );
    const emptyExplanation = standalone(
      mutate(
        'the empty explanation in place of an absence',
        `      return answer(
        STORY_NOT_IN_INDEX,
        null,
        null,
        null,
        null,
        STORY_NOT_IN_INDEX,
        observed,
      );`,
        `      return answer(
        EXPLAINED,
        { id: '', title: '', component: '', variant: '' },
        [],
        0,
        NO_DECLARED_ARGS,
        null,
        observed,
      );`,
      ),
    );
    const answered = plain(
      emptyExplanation(indexAnswerOf(entries), 'no-such--story'),
    );
    assert.equal(
      answered.state,
      'explained',
      'the mutant answers an empty explanation where the story is not in the index — the bite',
    );
    assert.equal(answered.variantCount, 0);
    const failure = reddens(
      () =>
        pinAbsent(
          answered,
          'story-not-in-index',
          'story-not-in-index',
          'the empty-explanation mutant',
        ),
      'an empty explanation in place of story-not-in-index',
    );
    assert.ok(
      failure.message.includes('story-not-in-index'),
      `the refusal must name the absence it replaced; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC5 empty-explanation mutant red: ${failure.message.split('\n')[0]}`,
    );

    const absenceTable = [
      [
        { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
        'storybook-absent',
        'no-storybook-preview-global',
      ],
      [
        { state: 'index-unreadable', reason: 'story-index-unreadable' },
        'index-unreadable',
        'story-index-unreadable',
      ],
    ];
    for (const [absent, state, reason] of absenceTable) {
      pinAbsent(
        plain(join(absent, entries[0].id)),
        state,
        reason,
        `the untouched module (${state})`,
      );
      const empty = standalone(
        mutate(
          `the empty explanation in place of ${state}`,
          `      return answer(
        index.state,
        null,
        null,
        null,
        null,
        index.reason,
        observed,
      );`,
          `      return answer(
        EXPLAINED,
        null,
        [],
        0,
        null,
        null,
        observed,
      );`,
        ),
      );
      const emptyAnswered = plain(empty(absent, entries[0].id));
      assert.equal(
        emptyAnswered.state,
        'explained',
        `the mutant answers an empty explanation where ${state} belongs — the bite`,
      );
      const emptyFailure = reddens(
        () =>
          pinAbsent(
            emptyAnswered,
            state,
            reason,
            `the empty-explanation mutant (${state})`,
          ),
        `an empty explanation in place of ${state}`,
      );
      assert.ok(
        emptyFailure.message.includes(reason),
        `the refusal must name the absence ${reason} it replaced; it produced ${label(emptyFailure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `AC5 ${state} empty-explanation mutant red: ${emptyFailure.message.split('\n')[0]}`,
      );
    }

    const borrowed = standalone(
      mutate(
        'the borrowed absence word',
        '        reason: NO_STORYBOOK_PREVIEW_GLOBAL,',
        '        reason: STORY_INDEX_UNREADABLE,',
      ),
    );
    const borrowedAnswer = plain(
      borrowed(
        { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
        entries[0].id,
      ),
    );
    assert.equal(borrowedAnswer.reason, 'story-index-unreadable');
    const borrowedFailure = reddens(
      () =>
        pinAbsent(
          borrowedAnswer,
          'storybook-absent',
          'no-storybook-preview-global',
          'the borrowed-word mutant',
        ),
      'the other absence word in place of no-storybook-preview-global',
    );
    assert.ok(
      borrowedFailure.message.includes('story-index-unreadable') &&
        borrowedFailure.message.includes('no-storybook-preview-global'),
      `the refusal must name both words; it produced ${label(borrowedFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC5 borrowed-word mutant red: ${borrowedFailure.message.split('\n')[0]}`,
    );

    const flattened = standalone(
      mutate(
        'the flattened index-unreadable reason',
        `      const own =
        reason === STORY_INDEX_UNREADABLE || reason === READING_NOT_TAKEN
          ? reason
          : READING_NOT_TAKEN;`,
        '      const own = READING_NOT_TAKEN;',
      ),
    );
    const flattenedAnswer = plain(
      flattened(
        { state: 'index-unreadable', reason: 'story-index-unreadable' },
        entries[0].id,
      ),
    );
    assert.equal(flattenedAnswer.reason, 'reading-not-taken');
    const flattenedFailure = reddens(
      () =>
        pinAbsent(
          flattenedAnswer,
          'index-unreadable',
          'story-index-unreadable',
          'the flattened-reason mutant',
        ),
      'reading-not-taken in place of story-index-unreadable',
    );
    assert.ok(
      flattenedFailure.message.includes('story-index-unreadable'),
      `the refusal must name the absence word it replaced; it produced ${label(flattenedFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC5 flattened-reason mutant red: ${flattenedFailure.message.split('\n')[0]}`,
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
      `committed module: ${MODULE_SHA_AT_LOAD} (${String(MODULE_SOURCE.length)} bytes), record ${RECORD_SHA_AT_LOAD} (${String(RECORD_TEXT.length)} chars) unchanged before and after every mutant; declaration count ${String(declarations)}`,
    );
    console.log(
      `committed module: ${MODULE_SHA_AT_LOAD} (${String(MODULE_SOURCE.length)} bytes), record ${RECORD_SHA_AT_LOAD} unchanged before and after every mutant; declaration count ${String(declarations)}`,
    );
  });
});
