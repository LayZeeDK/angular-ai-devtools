// M082 T004 — the SC3 proof over committed text: the cannot-tell answers, the observation-window
// limit and the closed reason words (E9-E12).
//
// Everything below is read as committed text or as the committed record through the pure readers
// of `scripts/trigger-payoff-readers.mjs` (`maskStringLiterals` for the token scans and
// `readGateReasons` for the gate row), and the join `extension/trigger-payoff.js` is evaluated
// from its committed text in bare `node:vm` contexts. Nothing is opened, started, installed or
// written; every mutant is applied to an in-memory copy so the tree is never written; and the last
// test proves every real file this suite read is byte-identical by sha256 at the end.
//
// The record `research/raw/m082-trigger-payoff-record.json` is written by its own armed writer in
// `scripts/trigger-payoff.test.mjs` behind `M082_CAPTURE=1`; this suite only reads it. The join
// `extension/trigger-payoff.js` is read as its committed text and never edited here.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import { createContext, runInContext } from 'node:vm';

import {
  maskStringLiterals,
  readGateReasons,
} from './trigger-payoff-readers.mjs';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/trigger-payoff-cannot-tell.test.mjs';
const MODULE_REL = 'extension/trigger-payoff.js';
const RECORD_REL = 'research/raw/m082-trigger-payoff-record.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';
const PRIOR_SUITE_REL = 'scripts/trigger-payoff-record-shape.test.mjs';

const CONTRACT_STATES = ['answered', 'cannot-tell'];
const CONTRACT_OUTCOMES = ['moved', 'cannot-tell'];
const CONTRACT_REASONS = [
  'no-observed-move',
  'no-paired-observation',
  'zero-configured-triggers',
  'shared-or-unreadable-observation',
  'record-unreadable',
];
const CONTRACT_LIMIT = 'observation-window-pairing-no-recorded-fired-trigger';

const ANSWER_KEYS = ['state', 'blocks', 'limit', 'reason', 'observed'];
const ROW_KEYS = [
  'id',
  'triggers',
  'beforeState',
  'beforeIncrementalHydrationState',
  'afterState',
  'afterIncrementalHydrationState',
  'outcome',
  'reason',
];
const STATE_FIELDS = [
  'beforeState',
  'beforeIncrementalHydrationState',
  'afterState',
  'afterIncrementalHydrationState',
];
const COMMITTED_STATE_VALUES = [
  'initial',
  'complete',
  'dehydrated',
  'hydrated',
];

const BLOCK_ID = 'ssr-fixture-b0';
const BEFORE_ID = `${BLOCK_ID}:before`;
const AFTER_ID = `${BLOCK_ID}:after`;
const NEIGHBOUR_BLOCK_ID = 'neighbour-block';
const COMMITTED_TRIGGERS = ['hydrate on interaction', 'on idle'];
const FABRICATED_TRIGGER = 'fabricated-trigger';

/** The words a cause, remedy, suggestion or schematic is written with, and an answer never is. */
const ADVICE_WORD =
  /\b(cause|causes|because|remedy|remedies|fix|fixes|suggestion|suggestions|suggest|schematic|provideClientHydration|provideServerRendering|withComponentInputBinding|afterNextRender|ngAfterViewInit)\b/i;

/** The modern-Angular tokens the join's committed code must never name. */
const MODERN_ANGULAR_TOKEN =
  /\b(provideClientHydration|provideServerRendering|withComponentInputBinding|ɵ[A-Za-z0-9_$]+)\b|@(if|for|switch|defer|let)\b/;

/** The advice identifiers the join's committed code must never name. */
const ADVICE_IDENTIFIERS = [
  'cause',
  'causes',
  'because',
  'remedy',
  'remedies',
  'fix',
  'fixes',
  'suggestion',
  'suggestions',
  'suggest',
  'schematic',
  'provideClientHydration',
  'provideServerRendering',
  'withComponentInputBinding',
  'afterNextRender',
];

/** The working-tree files this suite reads directly, hashed at first read and proved unchanged. */
const WORKING_FILES = new Map();

// ------------------------------------------------------------------- helpers ----

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {unknown} value @returns {boolean} */
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** @template T @param {T} value @returns {T} */
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

/** A value built inside a vm realm as a plain value. @param {unknown} value */
function host(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

/** @param {string} rel @returns {Buffer} */
function readWorkingBytes(rel) {
  const bytes = readFileSync(join(ROOT, ...rel.split('/')));
  if (!WORKING_FILES.has(rel)) WORKING_FILES.set(rel, sha256(bytes));
  return bytes;
}

/** @param {string} rel @returns {string} */
function readWorking(rel) {
  return readWorkingBytes(rel).toString('utf8');
}

/**
 * Replace one anchor in a source text in memory, refusing an empty or ambiguous search space by
 * name so a mutation that matched nothing can never pass as a change.
 * @param {string} source
 * @param {string} anchor
 * @param {string} replacement
 * @param {string} label
 * @returns {string}
 */
function replaceOnce(source, anchor, replacement, label) {
  assert.ok(
    typeof anchor === 'string' && anchor.length > 0,
    `${label}: the search anchor is empty, and an empty search space is refused by name`,
  );
  const first = source.indexOf(anchor);
  assert.notEqual(
    first,
    -1,
    `${label}: the anchor ${JSON.stringify(anchor)} is not in the text, so the in-memory mutation matched nothing and is refused rather than passed over`,
  );
  assert.equal(
    source.indexOf(anchor, first + 1),
    -1,
    `${label}: the anchor ${JSON.stringify(anchor)} appears more than once, so the in-memory mutation is ambiguous and refused`,
  );
  return (
    source.slice(0, first) + replacement + source.slice(first + anchor.length)
  );
}

/**
 * Run a pin that must redden on a mutant and return the failure, naming every needle the refusal
 * must carry so a mutant can never pass silently or name the wrong thing.
 * @param {string} what
 * @param {() => void} run
 * @param {string[]} needles
 * @returns {Error}
 */
function reddens(what, run, needles) {
  let failure = null;
  try {
    run();
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure instanceof Error,
    `${what}: the mutant passed its pin, so the mutation is not caught`,
  );
  for (const needle of needles) {
    assert.ok(
      failure.message.includes(needle),
      `${what}: the refusal must name ${JSON.stringify(needle)}; it produced ${JSON.stringify(failure.message.slice(0, 1200))}`,
    );
  }
  return failure;
}

/** @param {any} answer @returns {string} */
function blockIdsOf(answer) {
  if (!isObject(answer) || !Array.isArray(answer.blocks)) return '(no block)';
  if (answer.blocks.length === 0) return '(no block)';
  return answer.blocks
    .map((row) => (isObject(row) ? String(row.id) : String(row)))
    .join(', ');
}

/**
 * Scan the join's committed code for a cause, remedy, suggestion, schematic or modern-Angular
 * token: comments and literal contents are blanked by `maskStringLiterals` so a quotation is a
 * citation rather than code, and an empty or comment-only search space is refused by name.
 * @param {string} source
 * @param {string} file
 * @returns {string[]}
 */
function scanAdvice(source, file) {
  const masked = maskStringLiterals(source);
  if (masked.trim() === '') {
    throw new Error(
      `${file}: the scan examined no code — the text is empty or comment-only, and an empty search space is refused rather than passed over`,
    );
  }
  const identifiers = new Set(masked.match(/[A-Za-z_$][A-Za-z0-9_$]*/g) ?? []);
  if (identifiers.size === 0) {
    throw new Error(
      `${file}: the scan examined zero identifiers, and an empty search space is refused rather than passed over`,
    );
  }
  /** @type {string[]} */
  const findings = [];
  for (const token of ADVICE_IDENTIFIERS) {
    if (identifiers.has(token)) {
      findings.push(
        `${file} names ${token} (a cause, remedy, suggestion or schematic token the join must never answer with)`,
      );
    }
  }
  const modern = MODERN_ANGULAR_TOKEN.exec(masked);
  if (modern !== null) {
    findings.push(
      `${file} names ${modern[0]} (a modern-Angular token the join must never name)`,
    );
  }
  return findings;
}

// ------------------------------------------------------- the committed texts ----

const MODULE_TEXT = readWorking(MODULE_REL);
const RECORD_TEXT = readWorking(RECORD_REL);
const GATE_TEXT = readWorking(GATE_REL);
const SUITE_TEXT = readWorking(SUITE_REL);

/** The committed record, parsed fresh each call so one test cannot move another's input. */
function recorded() {
  return JSON.parse(RECORD_TEXT);
}

/** A bare vm context holding only the module source. @param {string} source */
function evaluateContext(source) {
  const context = createContext({});
  runInContext(source, context, { filename: MODULE_REL });
  return context;
}

/**
 * The join and its published lists, read from the module's committed text in a bare vm context.
 * @param {string} source
 * @returns {{ join: (record: any) => any, STATES: string[], OUTCOMES: string[], REASONS: string[], LIMIT: string }}
 */
function publishedOf(source) {
  const context = evaluateContext(source);
  assert.equal(
    typeof context.triggerPayoff,
    'function',
    `${MODULE_REL} publishes no triggerPayoff function`,
  );
  assert.equal(
    context.angularAiTriggerPayoff,
    context.triggerPayoff,
    `${MODULE_REL} publishes two different functions under its two names`,
  );
  return {
    join: context.triggerPayoff,
    STATES: host(context.STATES),
    OUTCOMES: host(context.OUTCOMES),
    REASONS: host(context.REASONS),
    LIMIT: context.LIMIT,
  };
}

/** @param {string} source @param {any} record @returns {any} */
function joinOver(source, record) {
  const context = evaluateContext(source);
  assert.equal(
    typeof context.triggerPayoff,
    'function',
    `${MODULE_REL} publishes no triggerPayoff function`,
  );
  return host(context.triggerPayoff(record));
}

/**
 * The closed-list pin: one published list equals the contract list word for word, naming the extra
 * or missing words and both lists on refusal.
 * @param {string[]} actual
 * @param {string[]} expected
 * @param {string} what
 * @param {string} name
 */
function assertClosedList(actual, expected, what, name) {
  assert.ok(
    Array.isArray(actual) && Array.isArray(expected),
    `${what}: ${name} is not a list on both sides (reads ${JSON.stringify(actual)} and ${JSON.stringify(expected)})`,
  );
  assert.ok(
    actual.length > 0 && expected.length > 0,
    `${what}: ${name} carries zero words on one side (${JSON.stringify(actual)} against ${JSON.stringify(expected)}), and an empty list is refused rather than walked`,
  );
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    const extra = actual.filter((word) => !expected.includes(word));
    const missing = expected.filter((word) => !actual.includes(word));
    assert.fail(
      `${what}: the join publishes ${name} ${JSON.stringify(actual)}, where exactly ${JSON.stringify(expected)} is expected (extra word(s) ${JSON.stringify(extra)}, missing word(s) ${JSON.stringify(missing)})`,
    );
  }
}

// --------------------------------------------------------------- E9 / E10 / E11 / E12 pins ----

/**
 * The cannot-tell pin: the answer carries the five contract keys, state cannot-tell, limit null,
 * the one closed reason word, and every block row carries outcome cannot-tell with null triggers,
 * null state values and the same closed reason word, naming no configured trigger string and no
 * state value beside it.
 * @param {any} answer
 * @param {string} expectedReason
 * @param {string} what
 * @param {{ emptyBlocks?: boolean, triggers?: string[], stateValues?: string[], observedExpected?: any }} [options]
 */
function assertCannotTell(answer, expectedReason, what, options = {}) {
  assert.ok(
    isObject(answer),
    `${what}: the join answered ${JSON.stringify(answer)}, and an answer is one object`,
  );
  assert.ok(
    CONTRACT_REASONS.includes(expectedReason),
    `${what}: the pin asks for ${JSON.stringify(expectedReason)}, which is not one of the closed reason words ${JSON.stringify(CONTRACT_REASONS)}`,
  );
  if (JSON.stringify(Object.keys(answer)) !== JSON.stringify(ANSWER_KEYS)) {
    assert.fail(
      `${what}: the join answered key(s) ${JSON.stringify(Object.keys(answer))} for block(s) ${blockIdsOf(answer)}, where the contract names exactly ${JSON.stringify(ANSWER_KEYS)}`,
    );
  }
  assert.equal(
    answer.state,
    'cannot-tell',
    `${what}: block(s) ${blockIdsOf(answer)} answered state ${JSON.stringify(answer.state)} with row(s) ${JSON.stringify(answer.blocks)}, where cannot-tell with the closed reason ${JSON.stringify(expectedReason)} is expected`,
  );
  assert.equal(
    answer.reason,
    expectedReason,
    `${what}: block(s) ${blockIdsOf(answer)} answered reason ${JSON.stringify(answer.reason)}, where the closed reason ${JSON.stringify(expectedReason)} is expected`,
  );
  assert.equal(
    answer.limit,
    null,
    `${what}: block(s) ${blockIdsOf(answer)} answered limit ${JSON.stringify(answer.limit)} beside the cannot-tell reason ${JSON.stringify(expectedReason)}, where null is expected`,
  );
  assert.ok(
    Array.isArray(answer.blocks),
    `${what}: the join answered blocks ${JSON.stringify(answer.blocks)}, where a list of block rows is expected`,
  );
  if (options.emptyBlocks === true) {
    assert.deepEqual(
      answer.blocks,
      [],
      `${what}: block(s) ${blockIdsOf(answer)} invented block row(s) ${JSON.stringify(answer.blocks)}, where blocks [] is expected for the closed reason ${JSON.stringify(expectedReason)}`,
    );
  } else {
    assert.ok(
      answer.blocks.length > 0,
      `${what}: the join answered zero block rows for a record the pin hands one block, where one cannot-tell row is expected for the closed reason ${JSON.stringify(expectedReason)}`,
    );
  }
  for (const row of answer.blocks) {
    assert.ok(
      isObject(row),
      `${what}: a block row is ${JSON.stringify(row)}, not a row object`,
    );
    if (JSON.stringify(Object.keys(row)) !== JSON.stringify(ROW_KEYS)) {
      assert.fail(
        `${what}: block ${String(row.id)} cannot-tell row for ${JSON.stringify(expectedReason)} carries key(s) ${JSON.stringify(Object.keys(row))}, where exactly ${JSON.stringify(ROW_KEYS)} are expected`,
      );
    }
    assert.equal(
      row.outcome,
      'cannot-tell',
      `${what}: block ${String(row.id)} answered outcome ${JSON.stringify(row.outcome)} naming triggers ${JSON.stringify(row.triggers)}, where cannot-tell with the closed reason ${JSON.stringify(expectedReason)} is expected`,
    );
    assert.equal(
      row.triggers,
      null,
      `${what}: block ${String(row.id)} cannot-tell row for ${JSON.stringify(expectedReason)} names triggers ${JSON.stringify(row.triggers)}, where no trigger string is reported`,
    );
    for (const field of STATE_FIELDS) {
      assert.equal(
        row[field],
        null,
        `${what}: block ${String(row.id)} cannot-tell row for ${JSON.stringify(expectedReason)} states ${field} ${JSON.stringify(row[field])}, where no state value is reported`,
      );
    }
    assert.equal(
      row.reason,
      expectedReason,
      `${what}: block ${String(row.id)} answered row reason ${JSON.stringify(row.reason)}, where the closed reason ${JSON.stringify(expectedReason)} is expected`,
    );
  }
  if (answer.blocks.length > 0) {
    assert.equal(
      answer.reason,
      answer.blocks[0].reason,
      `${what}: answer reason ${JSON.stringify(answer.reason)} is not the first cannot-tell row's reason ${JSON.stringify(answer.blocks[0].reason)} in the record's block order`,
    );
  }
  const text = JSON.stringify(answer);
  for (const trigger of options.triggers ?? COMMITTED_TRIGGERS) {
    assert.equal(
      text.includes(trigger),
      false,
      `${what}: block(s) ${blockIdsOf(answer)} cannot-tell answer names the configured trigger string ${JSON.stringify(trigger)} beside the reason ${JSON.stringify(expectedReason)}: ${text}`,
    );
  }
  for (const value of options.stateValues ?? COMMITTED_STATE_VALUES) {
    assert.equal(
      text.includes(value),
      false,
      `${what}: block(s) ${blockIdsOf(answer)} cannot-tell answer states the state value ${JSON.stringify(value)} beside the reason ${JSON.stringify(expectedReason)}: ${text}`,
    );
  }
  const advice = ADVICE_WORD.exec(text);
  assert.equal(
    advice,
    null,
    `${what}: block(s) ${blockIdsOf(answer)} cannot-tell answer for ${JSON.stringify(expectedReason)} carries the cause or remedy token ${JSON.stringify(advice === null ? '' : advice[0])}: ${text}`,
  );
  if (options.observedExpected !== undefined) {
    assert.deepEqual(
      answer.observed,
      options.observedExpected,
      `${what}: observed quotes the record the join was handed and adds nothing, and it answered ${JSON.stringify(answer.observed)}`,
    );
  }
  return answer;
}

/**
 * The moved pin: one moved row naming the block, its configured trigger strings verbatim and the
 * before and after state words verbatim, with the stated limit and no fired-trigger claim, no chunk
 * identity, no timestamp claim and no cause or remedy.
 * @param {any} answer
 * @param {{ id: string, triggers: string[], beforeState: string, beforeIncrementalHydrationState: string, afterState: string, afterIncrementalHydrationState: string }} expected
 * @param {string} what
 * @param {{ observedExpected?: any }} [options]
 */
function assertMovedFinding(answer, expected, what, options = {}) {
  assert.ok(
    isObject(answer),
    `${what}: the join answered ${JSON.stringify(answer)}, and an answer is one object`,
  );
  if (JSON.stringify(Object.keys(answer)) !== JSON.stringify(ANSWER_KEYS)) {
    const extra = Object.keys(answer).filter(
      (key) => !ANSWER_KEYS.includes(key),
    );
    assert.fail(
      `${what}: the join answered key(s) ${JSON.stringify(Object.keys(answer))} for block(s) ${blockIdsOf(answer)}, where exactly ${JSON.stringify(ANSWER_KEYS)} are expected (extra key(s) ${JSON.stringify(extra)})`,
    );
  }
  assert.equal(
    answer.state,
    'answered',
    `${what}: block(s) ${blockIdsOf(answer)} answered state ${JSON.stringify(answer.state)} with row(s) ${JSON.stringify(answer.blocks)}, where the differing state pair answers answered`,
  );
  assert.equal(
    answer.reason,
    null,
    `${what}: block ${blockIdsOf(answer)} answered reason ${JSON.stringify(answer.reason)}, where a moved answer names no cause or remedy and reason null`,
  );
  assert.equal(
    answer.limit,
    CONTRACT_LIMIT,
    `${what}: block ${blockIdsOf(answer)} answered limit ${JSON.stringify(answer.limit)}, where the stated observation-window pairing limit ${JSON.stringify(CONTRACT_LIMIT)} is expected`,
  );
  assert.ok(
    Array.isArray(answer.blocks) && answer.blocks.length === 1,
    `${what}: block ${expected.id} answered ${String(Array.isArray(answer.blocks) ? answer.blocks.length : 0)} block row(s) ${JSON.stringify(answer.blocks)}, where one moved row is expected`,
  );
  const row = answer.blocks[0];
  assert.ok(
    isObject(row),
    `${what}: block ${expected.id} answered row ${JSON.stringify(row)}, not a row object`,
  );
  if (JSON.stringify(Object.keys(row)) !== JSON.stringify(ROW_KEYS)) {
    const extra = Object.keys(row).filter((key) => !ROW_KEYS.includes(key));
    assert.fail(
      `${what}: block ${String(row.id)} moved row carries key(s) ${JSON.stringify(Object.keys(row))}, where exactly ${JSON.stringify(ROW_KEYS)} are expected (extra key(s) ${JSON.stringify(extra)})`,
    );
  }
  assert.equal(
    row.id,
    expected.id,
    `${what}: moved row names block ${JSON.stringify(row.id)}, where ${JSON.stringify(expected.id)} is expected`,
  );
  assert.equal(
    row.outcome,
    'moved',
    `${what}: block ${expected.id} answered outcome ${JSON.stringify(row.outcome)} with reason ${JSON.stringify(row.reason)}, where the differing state pair answers moved`,
  );
  assert.deepEqual(
    row.triggers,
    expected.triggers,
    `${what}: block ${expected.id} names configured trigger strings ${JSON.stringify(row.triggers)}, where the after observation carries ${JSON.stringify(expected.triggers)} verbatim in the record's own order`,
  );
  assert.equal(
    row.beforeState,
    expected.beforeState,
    `${what}: block ${expected.id} beforeState is ${JSON.stringify(row.beforeState)}, where the before observation states ${JSON.stringify(expected.beforeState)}`,
  );
  assert.equal(
    row.beforeIncrementalHydrationState,
    expected.beforeIncrementalHydrationState,
    `${what}: block ${expected.id} beforeIncrementalHydrationState is ${JSON.stringify(row.beforeIncrementalHydrationState)}, where the before observation states ${JSON.stringify(expected.beforeIncrementalHydrationState)}`,
  );
  assert.equal(
    row.afterState,
    expected.afterState,
    `${what}: block ${expected.id} afterState is ${JSON.stringify(row.afterState)}, where the after observation states ${JSON.stringify(expected.afterState)}`,
  );
  assert.equal(
    row.afterIncrementalHydrationState,
    expected.afterIncrementalHydrationState,
    `${what}: block ${expected.id} afterIncrementalHydrationState is ${JSON.stringify(row.afterIncrementalHydrationState)}, where the after observation states ${JSON.stringify(expected.afterIncrementalHydrationState)}`,
  );
  assert.equal(
    row.reason,
    null,
    `${what}: block ${expected.id} moved row answered reason ${JSON.stringify(row.reason)}, where a moved row names no cause, remedy or fired-trigger claim (the stated limit is ${JSON.stringify(CONTRACT_LIMIT)})`,
  );
  const finding = JSON.stringify({
    state: answer.state,
    blocks: answer.blocks,
    limit: answer.limit,
    reason: answer.reason,
  });
  const withoutLimit = finding.split(CONTRACT_LIMIT).join('');
  assert.equal(
    /fired/i.test(withoutLimit),
    false,
    `${what}: block ${expected.id} answered a fired-trigger claim beyond the stated limit ${JSON.stringify(CONTRACT_LIMIT)}: ${withoutLimit}`,
  );
  assert.equal(
    /\bchunk\b/i.test(withoutLimit),
    false,
    `${what}: block ${expected.id} answered a chunk identity: ${withoutLimit}`,
  );
  assert.equal(
    /\btimestamp\b/i.test(withoutLimit) ||
      /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(withoutLimit),
    false,
    `${what}: block ${expected.id} answered a timestamp claim: ${withoutLimit}`,
  );
  const advice = ADVICE_WORD.exec(finding);
  assert.equal(
    advice,
    null,
    `${what}: block ${expected.id} answered the cause, remedy, suggestion or schematic token ${JSON.stringify(advice === null ? '' : advice[0])}: ${finding}`,
  );
  if (options.observedExpected !== undefined) {
    assert.deepEqual(
      answer.observed,
      options.observedExpected,
      `${what}: observed quotes the record the join was handed and adds nothing, and it answered ${JSON.stringify(answer.observed)}`,
    );
  }
  return answer;
}

// ------------------------------------------------------------- record copies ----

/**
 * The record copy whose before and after `state` and `incrementalHydrationState` are equal: no
 * observed state move is recorded, so the block supports no movement.
 * @returns {Record<string, any>}
 */
function equalStateRecord() {
  const copy = clone(recorded());
  copy.observations[1].state = copy.observations[0].state;
  copy.observations[1].incrementalHydrationState =
    copy.observations[0].incrementalHydrationState;
  return copy;
}

/**
 * Two blocks naming the same two observations: the observation pair is shared, so neither block
 * may read a movement from it.
 * @returns {Record<string, any>}
 */
function sharedBorrowingRecord() {
  const copy = clone(recorded());
  copy.blocks.push({
    blockId: NEIGHBOUR_BLOCK_ID,
    beforeId: BEFORE_ID,
    afterId: AFTER_ID,
  });
  return copy;
}

/**
 * The record copy carrying two observation rows under the one after observation id, so one of two
 * shared observations can never be picked for the block.
 * @returns {Record<string, any>}
 */
function duplicateObservationIdRecord() {
  const copy = clone(recorded());
  copy.observations.push(clone(copy.observations[1]));
  return copy;
}

// --------------------------------------------------------------- E9 tests ----

describe('E9 no observed state move answers cannot-tell and never a trigger or a movement', () => {
  it('E9 a block whose before and after state and incrementalHydrationState are equal answers cannot-tell with no-observed-move and never a trigger string, a state value or a movement', (t) => {
    const equal = equalStateRecord();
    assert.deepEqual(
      [equal.observations[0].state, equal.observations[1].state],
      [equal.observations[0].state, equal.observations[0].state],
      'the in-memory equal-state copy must carry equal state values',
    );
    assert.deepEqual(
      [
        equal.observations[0].incrementalHydrationState,
        equal.observations[1].incrementalHydrationState,
      ],
      [
        equal.observations[0].incrementalHydrationState,
        equal.observations[0].incrementalHydrationState,
      ],
      'the in-memory equal-state copy must carry equal incrementalHydrationState values',
    );
    assert.deepEqual(
      equal.observations[1].triggers,
      COMMITTED_TRIGGERS,
      'the in-memory equal-state copy keeps the configured trigger strings on its after observation',
    );
    const what = `the equal-state block ${BLOCK_ID} over ${RECORD_REL}`;
    const answer = joinOver(MODULE_TEXT, equal);
    assertCannotTell(answer, 'no-observed-move', what, {
      observedExpected: {
        blockCount: equal.blocks.length,
        observationCount: equal.observations.length,
        observation: equal.observation,
      },
    });
    assert.equal(
      JSON.stringify(answer).includes('"outcome":"moved"'),
      false,
      `${what}: the answer invented a movement row`,
    );
    t.diagnostic(
      `E9 equal: ${answer.state}/${String(answer.reason)} limit ${String(answer.limit)}; block ${BLOCK_ID} row ${JSON.stringify(answer.blocks[0])}`,
    );
  });

  it('E9 a block whose state moved while incrementalHydrationState is equal, or whose incrementalHydrationState moved while state is equal, answers a moved row naming exactly the field pair the record states', (t) => {
    const stateOnly = clone(recorded());
    stateOnly.observations[1].incrementalHydrationState =
      stateOnly.observations[0].incrementalHydrationState;
    const stateAnswer = joinOver(MODULE_TEXT, stateOnly);
    const stateWhat = `the state-only move of block ${BLOCK_ID} over ${RECORD_REL}`;
    assertMovedFinding(
      stateAnswer,
      {
        id: BLOCK_ID,
        triggers: COMMITTED_TRIGGERS,
        beforeState: 'initial',
        beforeIncrementalHydrationState: 'dehydrated',
        afterState: 'complete',
        afterIncrementalHydrationState: 'dehydrated',
      },
      stateWhat,
      {
        observedExpected: {
          blockCount: stateOnly.blocks.length,
          observationCount: stateOnly.observations.length,
          observation: stateOnly.observation,
        },
      },
    );
    const stateRow = stateAnswer.blocks[0];
    assert.equal(
      stateRow.beforeIncrementalHydrationState,
      stateRow.afterIncrementalHydrationState,
      `${stateWhat}: the equal incrementalHydrationState pair ${JSON.stringify(stateRow.beforeIncrementalHydrationState)} must be named equal, where the record states them equal`,
    );
    assert.notEqual(
      stateRow.beforeState,
      stateRow.afterState,
      `${stateWhat}: the moved state pair must differ, where the record states ${JSON.stringify(stateRow.beforeState)} to ${JSON.stringify(stateRow.afterState)}`,
    );

    const hydrationOnly = clone(recorded());
    hydrationOnly.observations[1].state = hydrationOnly.observations[0].state;
    const hydrationAnswer = joinOver(MODULE_TEXT, hydrationOnly);
    const hydrationWhat = `the incrementalHydrationState-only move of block ${BLOCK_ID} over ${RECORD_REL}`;
    assertMovedFinding(
      hydrationAnswer,
      {
        id: BLOCK_ID,
        triggers: COMMITTED_TRIGGERS,
        beforeState: 'initial',
        beforeIncrementalHydrationState: 'dehydrated',
        afterState: 'initial',
        afterIncrementalHydrationState: 'hydrated',
      },
      hydrationWhat,
      {
        observedExpected: {
          blockCount: hydrationOnly.blocks.length,
          observationCount: hydrationOnly.observations.length,
          observation: hydrationOnly.observation,
        },
      },
    );
    const hydrationRow = hydrationAnswer.blocks[0];
    assert.equal(
      hydrationRow.beforeState,
      hydrationRow.afterState,
      `${hydrationWhat}: the equal state pair ${JSON.stringify(hydrationRow.beforeState)} must be named equal, where the record states them equal`,
    );
    assert.notEqual(
      hydrationRow.beforeIncrementalHydrationState,
      hydrationRow.afterIncrementalHydrationState,
      `${hydrationWhat}: the moved incrementalHydrationState pair must differ, where the record states ${JSON.stringify(hydrationRow.beforeIncrementalHydrationState)} to ${JSON.stringify(hydrationRow.afterIncrementalHydrationState)}`,
    );
    t.diagnostic(
      `E9 boundary: state-only -> ${stateAnswer.state} (${JSON.stringify(stateRow.beforeState)} to ${JSON.stringify(stateRow.afterState)} with ${JSON.stringify(stateRow.beforeIncrementalHydrationState)} equal); incrementalHydrationState-only -> ${hydrationAnswer.state} (${JSON.stringify(hydrationRow.beforeIncrementalHydrationState)} to ${JSON.stringify(hydrationRow.afterIncrementalHydrationState)} with ${JSON.stringify(hydrationRow.beforeState)} equal)`,
    );
  });

  it('E9 a mutant naming a trigger or a state movement for an equal-state block reddens naming the block and the reason', (t) => {
    const equal = equalStateRecord();
    const what = `the equal-state block ${BLOCK_ID} over ${RECORD_REL}`;

    const movedSource = replaceOnce(
      MODULE_TEXT,
      '    if (beforeState === afterState && beforeIh === afterIh) {\n      return cannotRow(block, NO_OBSERVED_MOVE);\n    }',
      '    if (false) {\n      return cannotRow(block, NO_OBSERVED_MOVE);\n    }',
      'the join reporting a movement for an equal-state block mutant',
    );
    const movedFailure = reddens(
      'a join reporting a movement for an equal-state block',
      () =>
        assertCannotTell(
          joinOver(movedSource, equal),
          'no-observed-move',
          what,
        ),
      [BLOCK_ID, 'no-observed-move', '"outcome":"moved"'],
    );
    t.diagnostic(
      `E9 movement mutant red: ${movedFailure.message.split('\n')[0]}`,
    );

    const triggerSource = replaceOnce(
      MODULE_TEXT,
      "  function cannotRow(block, reason) {\n    return row(\n      fieldOf(block, 'blockId'),\n      null,",
      `  function cannotRow(block, reason) {\n    return row(\n      fieldOf(block, 'blockId'),\n      ['${FABRICATED_TRIGGER}'],`,
      'the join naming a trigger beside an equal-state absence mutant',
    );
    const triggerFailure = reddens(
      'a join naming a trigger beside an equal-state absence',
      () =>
        assertCannotTell(
          joinOver(triggerSource, equal),
          'no-observed-move',
          what,
        ),
      [BLOCK_ID, 'no-observed-move', FABRICATED_TRIGGER],
    );
    t.diagnostic(
      `E9 trigger mutant red: ${triggerFailure.message.split('\n')[0]}`,
    );

    const stateSource = replaceOnce(
      MODULE_TEXT,
      "  function cannotRow(block, reason) {\n    return row(\n      fieldOf(block, 'blockId'),\n      null,\n      null,",
      "  function cannotRow(block, reason) {\n    return row(\n      fieldOf(block, 'blockId'),\n      null,\n      'initial',",
      'the join naming a state value beside an equal-state absence mutant',
    );
    const stateFailure = reddens(
      'a join naming a state value beside an equal-state absence',
      () =>
        assertCannotTell(
          joinOver(stateSource, equal),
          'no-observed-move',
          what,
        ),
      [BLOCK_ID, 'no-observed-move', 'beforeState', 'initial'],
    );
    t.diagnostic(
      `E9 state-value mutant red: ${stateFailure.message.split('\n')[0]}`,
    );
  });
});

// -------------------------------------------------------------- E10 tests ----

describe('E10 missing observations and zero configured trigger strings answer cannot-tell without invention', () => {
  it('E10 a block with no paired before or after observation, a block naming an observation the record does not carry and a record with zero observation rows each answer cannot-tell with no-paired-observation', (t) => {
    const record = recorded();
    const cases = [
      [
        'a block whose beforeId names no observation the record carries',
        'no-paired-observation',
        (copy) => {
          copy.blocks[0].beforeId = 'missing-before-observation';
          return copy;
        },
      ],
      [
        'a block whose afterId names no observation the record carries',
        'no-paired-observation',
        (copy) => {
          copy.blocks[0].afterId = 'missing-after-observation';
          return copy;
        },
      ],
      [
        'a block with no beforeId naming an observation (empty string)',
        'no-paired-observation',
        (copy) => {
          copy.blocks[0].beforeId = '';
          return copy;
        },
      ],
      [
        'a block with no afterId naming an observation (empty string)',
        'no-paired-observation',
        (copy) => {
          copy.blocks[0].afterId = '';
          return copy;
        },
      ],
      [
        'a record carrying zero observation rows',
        'no-paired-observation',
        (copy) => {
          copy.observations = [];
          return copy;
        },
      ],
      [
        'a block row missing its beforeId key, which makes the record unreadable',
        'record-unreadable',
        (copy) => {
          delete copy.blocks[0].beforeId;
          return copy;
        },
      ],
      [
        'a block row missing its afterId key, which makes the record unreadable',
        'record-unreadable',
        (copy) => {
          delete copy.blocks[0].afterId;
          return copy;
        },
      ],
    ];
    for (const [what, expectedReason, mutate] of cases) {
      const mutated = mutate(clone(record));
      const answer = joinOver(MODULE_TEXT, mutated);
      assertCannotTell(answer, expectedReason, what, {
        emptyBlocks: expectedReason === 'record-unreadable',
        observedExpected: {
          blockCount: Array.isArray(mutated.blocks) ? mutated.blocks.length : 0,
          observationCount: Array.isArray(mutated.observations)
            ? mutated.observations.length
            : 0,
          observation: mutated.observation,
        },
      });
    }
    t.diagnostic(
      `E10 unpaired: ${String(cases.length)} cases — ${String(cases.length - 2)} answered cannot-tell/no-paired-observation and 2 block rows missing their pairing key answered cannot-tell/record-unreadable with blocks [], none naming a trigger string`,
    );
  });

  it('E10 a block whose after observation carries zero configured trigger strings and a crafted observation carrying a triggers array with no string entry each answer cannot-tell with zero-configured-triggers and never invent or coerce a trigger', (t) => {
    const zeroAfter = clone(recorded());
    zeroAfter.observations[1].triggers = [];
    const zeroAnswer = joinOver(MODULE_TEXT, zeroAfter);
    assertCannotTell(
      zeroAnswer,
      'zero-configured-triggers',
      `block ${BLOCK_ID} whose after observation carries zero configured trigger strings`,
    );

    const craftedZero = clone(recorded());
    craftedZero.observations[0].triggers = [];
    craftedZero.observations[1].triggers = [];
    const craftedAnswer = joinOver(MODULE_TEXT, craftedZero);
    assertCannotTell(
      craftedAnswer,
      'zero-configured-triggers',
      `block ${BLOCK_ID} whose crafted before and after observations both carry a triggers array with no string entry`,
    );

    const coerced = clone(recorded());
    coerced.observations[1].triggers = [42];
    const coercedAnswer = joinOver(MODULE_TEXT, coerced);
    assertCannotTell(
      coercedAnswer,
      'record-unreadable',
      `block ${BLOCK_ID} whose after triggers array carries a non-string entry 42`,
      { emptyBlocks: true },
    );
    assert.equal(
      JSON.stringify(coercedAnswer.blocks),
      '[]',
      `block ${BLOCK_ID}: a non-string trigger entry must not be coerced into a trigger string or a block row`,
    );
    t.diagnostic(
      `E10 zero triggers: committed after [] -> ${zeroAnswer.state}/${String(zeroAnswer.reason)}; crafted []/[] -> ${craftedAnswer.state}/${String(craftedAnswer.reason)}; non-string triggers [42] -> ${coercedAnswer.state}/${String(coercedAnswer.reason)} with blocks []`,
    );
  });

  it('E10 a record missing a declared key of an observation, the record observation object or a top-level key answers cannot-tell with one closed reason word and never invents a trigger string', (t) => {
    const record = recorded();
    const unreadableCases = [
      [
        'observation row missing the defer field hostNode',
        (copy) => {
          delete copy.observations[0].hostNode;
          return copy;
        },
      ],
      [
        'observation row missing the defer field triggers',
        (copy) => {
          delete copy.observations[1].triggers;
          return copy;
        },
      ],
      [
        'observation row missing the pairing field side',
        (copy) => {
          delete copy.observations[0].side;
          return copy;
        },
      ],
      [
        'observation row missing the pairing field observationId',
        (copy) => {
          delete copy.observations[0].observationId;
          return copy;
        },
      ],
      [
        'observation row missing the state word',
        (copy) => {
          delete copy.observations[1].state;
          return copy;
        },
      ],
      [
        'record observation missing its source key',
        (copy) => {
          delete copy.observation.source;
          return copy;
        },
      ],
      [
        'record observation missing its measuredAt key',
        (copy) => {
          delete copy.observation.measuredAt;
          return copy;
        },
      ],
      [
        'record observation object missing',
        (copy) => {
          delete copy.observation;
          return copy;
        },
      ],
      [
        'record observations list missing',
        (copy) => {
          delete copy.observations;
          return copy;
        },
      ],
      [
        'record blocks list missing',
        (copy) => {
          delete copy.blocks;
          return copy;
        },
      ],
    ];
    for (const [what, mutate] of unreadableCases) {
      const mutated = mutate(clone(record));
      const answer = joinOver(MODULE_TEXT, mutated);
      assertCannotTell(answer, 'record-unreadable', what, {
        emptyBlocks: true,
      });
      assert.equal(
        CONTRACT_REASONS.filter((word) => JSON.stringify(answer).includes(word))
          .length,
        1,
        `${what}: the cannot-tell answer names more than the one closed reason word record-unreadable: ${JSON.stringify(answer)}`,
      );
    }
    t.diagnostic(
      `E10 missing keys: ${String(unreadableCases.length)} records missing a declared observation or top-level key each answered cannot-tell/record-unreadable with blocks [] and no trigger string`,
    );
  });

  it('E10 a mutant inventing or coercing a trigger value reddens naming the block and the reason', (t) => {
    const zeroAfter = clone(recorded());
    zeroAfter.observations[1].triggers = [];
    const inventSource = replaceOnce(
      MODULE_TEXT,
      "    if (listLength(fieldOf(after, 'triggers')) < 1) {\n      return cannotRow(block, ZERO_CONFIGURED_TRIGGERS);\n    }",
      `    if (listLength(fieldOf(after, 'triggers')) < 1) {\n      return row(blockId, ['${FABRICATED_TRIGGER}'], 'initial', 'dehydrated', 'complete', 'hydrated', MOVED, null);\n    }`,
      'the join inventing a trigger for a zero-trigger block mutant',
    );
    const inventFailure = reddens(
      'a join inventing a trigger string for a zero-configured-triggers block',
      () =>
        assertCannotTell(
          joinOver(inventSource, zeroAfter),
          'zero-configured-triggers',
          `block ${BLOCK_ID} whose after observation carries zero configured trigger strings`,
        ),
      [BLOCK_ID, 'zero-configured-triggers', FABRICATED_TRIGGER],
    );
    t.diagnostic(
      `E10 invented-trigger mutant red: ${inventFailure.message.split('\n')[0]}`,
    );

    const coerced = clone(recorded());
    coerced.observations[1].triggers = [42];
    const coerceSource = replaceOnce(
      MODULE_TEXT,
      "      if (typeof fieldOf(triggers, i) !== 'string') return false;",
      '      if (fieldOf(triggers, i) === undefined) return false;',
      'the join coercing a non-string trigger entry mutant',
    );
    const coerceFailure = reddens(
      'a join accepting and reporting a non-string trigger entry as a trigger string',
      () =>
        assertCannotTell(
          joinOver(coerceSource, coerced),
          'record-unreadable',
          `block ${BLOCK_ID} whose after triggers array carries a non-string entry 42`,
          { emptyBlocks: true },
        ),
      [BLOCK_ID, 'record-unreadable', '42'],
    );
    t.diagnostic(
      `E10 coerced-trigger mutant red: ${coerceFailure.message.split('\n')[0]}`,
    );
  });
});

// -------------------------------------------------------------- E11 tests ----

describe('E11 the shared or unreadable observation and the attribution limit', () => {
  it('E11 a block whose beforeId and afterId name the same observation, two blocks naming the same observations, an observation paired into the wrong side and an observation row that is no object each answer cannot-tell and never borrow a movement from a neighbour observation', (t) => {
    const record = recorded();

    const sameId = clone(record);
    sameId.blocks[0].afterId = BEFORE_ID;
    const sameWhat = `block ${BLOCK_ID} whose beforeId and afterId both name the shared observation ${BEFORE_ID}`;
    assertCannotTell(
      joinOver(MODULE_TEXT, sameId),
      'shared-or-unreadable-observation',
      sameWhat,
    );

    const shared = sharedBorrowingRecord();
    const sharedWhat = `blocks ${BLOCK_ID} and ${NEIGHBOUR_BLOCK_ID} naming the shared observations ${BEFORE_ID} and ${AFTER_ID}`;
    const sharedAnswer = joinOver(MODULE_TEXT, shared);
    assertCannotTell(
      sharedAnswer,
      'shared-or-unreadable-observation',
      sharedWhat,
    );
    assert.deepEqual(
      sharedAnswer.blocks.map((row) => row.id),
      [BLOCK_ID, NEIGHBOUR_BLOCK_ID],
      `${sharedWhat}: the answer kept ${JSON.stringify(sharedAnswer.blocks.map((row) => row.id))}, where the record's own block order ${JSON.stringify([BLOCK_ID, NEIGHBOUR_BLOCK_ID])} is expected and no row is dropped or re-sorted`,
    );

    const duplicate = duplicateObservationIdRecord();
    const duplicateWhat = `block ${BLOCK_ID} naming two observation rows under the one shared observation id ${AFTER_ID}`;
    assertCannotTell(
      joinOver(MODULE_TEXT, duplicate),
      'shared-or-unreadable-observation',
      duplicateWhat,
    );

    const wrongSide = clone(record);
    wrongSide.observations[1].side = 'before';
    assertCannotTell(
      joinOver(MODULE_TEXT, wrongSide),
      'shared-or-unreadable-observation',
      `block ${BLOCK_ID} whose after observation ${AFTER_ID} carries the wrong side before`,
    );

    const wrongBeforeSide = clone(record);
    wrongBeforeSide.observations[0].side = 'after';
    assertCannotTell(
      joinOver(MODULE_TEXT, wrongBeforeSide),
      'shared-or-unreadable-observation',
      `block ${BLOCK_ID} whose before observation ${BEFORE_ID} carries the wrong side after`,
    );

    const neighbourObservation = clone(record);
    neighbourObservation.observations[1].blockId = NEIGHBOUR_BLOCK_ID;
    assertCannotTell(
      joinOver(MODULE_TEXT, neighbourObservation),
      'shared-or-unreadable-observation',
      `block ${BLOCK_ID} whose after observation ${AFTER_ID} names the unreadable neighbour block ${NEIGHBOUR_BLOCK_ID}`,
    );

    const nullRow = clone(record);
    nullRow.observations[0] = null;
    assertCannotTell(
      joinOver(MODULE_TEXT, nullRow),
      'record-unreadable',
      `block ${BLOCK_ID} whose observation row ${BEFORE_ID} is no object`,
      { emptyBlocks: true },
    );

    const stringRow = clone(record);
    stringRow.observations[1] = 'not-an-observation';
    assertCannotTell(
      joinOver(MODULE_TEXT, stringRow),
      'record-unreadable',
      `block ${BLOCK_ID} whose observation row ${AFTER_ID} is a string, not an object`,
      { emptyBlocks: true },
    );
    t.diagnostic(
      `E11 shared/unreadable: same id, two blocks sharing both observations, duplicate observation id, wrong before side, wrong after side and a neighbour block observation each answered cannot-tell/shared-or-unreadable-observation with no borrowed movement or trigger string; an observation row that is no object answered cannot-tell/record-unreadable with blocks []`,
    );
  });

  it('E11 an ordinary moved pair answers moved with the stated observation-window pairing limit, names no fired trigger, no chunk identity and no timestamp claim, and carries no cause or remedy', (t) => {
    const record = recorded();
    const what = `the ordinary moved pair of block ${BLOCK_ID} over ${RECORD_REL}`;
    const answer = joinOver(MODULE_TEXT, record);
    assertMovedFinding(
      answer,
      {
        id: BLOCK_ID,
        triggers: COMMITTED_TRIGGERS,
        beforeState: 'initial',
        beforeIncrementalHydrationState: 'dehydrated',
        afterState: 'complete',
        afterIncrementalHydrationState: 'hydrated',
      },
      what,
      {
        observedExpected: {
          blockCount: 1,
          observationCount: 2,
          observation: record.observation,
        },
      },
    );
    assert.deepEqual(
      Object.keys(answer),
      ANSWER_KEYS,
      `${what}: the answer carries the key(s) ${JSON.stringify(Object.keys(answer))}, where exactly ${JSON.stringify(ANSWER_KEYS)} are expected`,
    );
    t.diagnostic(
      `E11 moved: ${answer.state} limit ${String(answer.limit)}; block ${BLOCK_ID} triggers ${JSON.stringify(answer.blocks[0].triggers)}; ${JSON.stringify(answer.blocks[0].beforeState)}/${JSON.stringify(answer.blocks[0].beforeIncrementalHydrationState)} to ${JSON.stringify(answer.blocks[0].afterState)}/${JSON.stringify(answer.blocks[0].afterIncrementalHydrationState)}`,
    );
  });

  it('E11 a mutant borrowing an observation across blocks, picking one of two shared observations, dropping the limit word or claiming a recorded fired trigger reddens naming the block and the limit it changed', (t) => {
    const sharedWhat = `blocks ${BLOCK_ID} and ${NEIGHBOUR_BLOCK_ID} naming the shared observations ${BEFORE_ID} and ${AFTER_ID}`;
    const borrowStep = replaceOnce(
      MODULE_TEXT,
      '    if (\n      referencesTo(blocks, beforeId) > 1 ||\n      referencesTo(blocks, afterId) > 1\n    ) {\n      return cannotRow(block, SHARED_OR_UNREADABLE_OBSERVATION);\n    }\n',
      '',
      'the join ignoring a shared observation mutant (references)',
    );
    const borrowSource = replaceOnce(
      borrowStep,
      "    if (\n      fieldOf(before, 'blockId') !== blockId ||\n      fieldOf(after, 'blockId') !== blockId\n    ) {\n      return cannotRow(block, SHARED_OR_UNREADABLE_OBSERVATION);\n    }\n",
      '',
      'the join borrowing a neighbour observation mutant (block id)',
    );
    const borrowFailure = reddens(
      'a join borrowing an observation across blocks',
      () =>
        assertCannotTell(
          joinOver(borrowSource, sharedBorrowingRecord()),
          'shared-or-unreadable-observation',
          sharedWhat,
        ),
      [
        BLOCK_ID,
        NEIGHBOUR_BLOCK_ID,
        'shared-or-unreadable-observation',
        BEFORE_ID,
      ],
    );
    t.diagnostic(
      `E11 borrowed-observation mutant red: ${borrowFailure.message.split('\n')[0]}`,
    );

    const duplicateWhat = `block ${BLOCK_ID} naming two observation rows under the one shared observation id ${AFTER_ID}`;
    const pickSource = replaceOnce(
      MODULE_TEXT,
      '        found = row;\n        count += 1;',
      '        found = row;\n        count = 1;',
      'the join picking one of two shared observations mutant',
    );
    const pickFailure = reddens(
      'a join picking one of two observation rows under one observation id',
      () =>
        assertCannotTell(
          joinOver(pickSource, duplicateObservationIdRecord()),
          'shared-or-unreadable-observation',
          duplicateWhat,
        ),
      [BLOCK_ID, AFTER_ID, 'shared-or-unreadable-observation'],
    );
    t.diagnostic(
      `E11 picked-shared-observation mutant red: ${pickFailure.message.split('\n')[0]}`,
    );

    const record = recorded();
    const movedWhat = `the ordinary moved pair of block ${BLOCK_ID} over ${RECORD_REL}`;
    const expectedMoved = {
      id: BLOCK_ID,
      triggers: COMMITTED_TRIGGERS,
      beforeState: 'initial',
      beforeIncrementalHydrationState: 'dehydrated',
      afterState: 'complete',
      afterIncrementalHydrationState: 'hydrated',
    };
    const dropLimitSource = replaceOnce(
      MODULE_TEXT,
      '    const limit = answered ? LIMIT : null;',
      "    const limit = answered ? 'moved-without-limit' : null;",
      'the join dropping the limit word mutant',
    );
    const dropLimitFailure = reddens(
      'a join dropping the stated limit word',
      () =>
        assertMovedFinding(
          joinOver(dropLimitSource, record),
          expectedMoved,
          movedWhat,
        ),
      [BLOCK_ID, 'moved-without-limit', CONTRACT_LIMIT],
    );
    t.diagnostic(
      `E11 dropped-limit mutant red: ${dropLimitFailure.message.split('\n')[0]}`,
    );

    const firedLimitSource = replaceOnce(
      MODULE_TEXT,
      '    const limit = answered ? LIMIT : null;',
      "    const limit = answered ? 'fired trigger hydrate on interaction' : null;",
      'the join claiming a recorded fired trigger in the limit mutant',
    );
    const firedLimitFailure = reddens(
      'a join replacing the limit with a recorded fired trigger claim',
      () =>
        assertMovedFinding(
          joinOver(firedLimitSource, record),
          expectedMoved,
          movedWhat,
        ),
      [BLOCK_ID, 'fired', CONTRACT_LIMIT],
    );
    t.diagnostic(
      `E11 fired-limit mutant red: ${firedLimitFailure.message.split('\n')[0]}`,
    );

    const firedReasonSource = replaceOnce(
      MODULE_TEXT,
      '      MOVED,\n      null,\n    );\n  }',
      "      MOVED,\n      'fired trigger hydrate on interaction',\n    );\n  }",
      'the join claiming a recorded fired trigger on the moved row mutant',
    );
    const firedReasonFailure = reddens(
      'a join claiming a recorded fired trigger on the moved row',
      () =>
        assertMovedFinding(
          joinOver(firedReasonSource, record),
          expectedMoved,
          movedWhat,
        ),
      [BLOCK_ID, 'fired', CONTRACT_LIMIT],
    );
    t.diagnostic(
      `E11 fired-claim mutant red: ${firedReasonFailure.message.split('\n')[0]}`,
    );
  });
});

// -------------------------------------------------------------- E12 tests ----

describe('E12 the closed reason words and the no-cause and no-remedy rule', () => {
  it('E12 the join publishes exactly the five closed reason words, the two states, the two outcomes and the one limit word', (t) => {
    const published = publishedOf(MODULE_TEXT);
    const what = `the join ${MODULE_REL}`;
    assertClosedList(published.REASONS, CONTRACT_REASONS, what, 'REASONS');
    assertClosedList(published.STATES, CONTRACT_STATES, what, 'STATES');
    assertClosedList(published.OUTCOMES, CONTRACT_OUTCOMES, what, 'OUTCOMES');
    assert.equal(
      published.LIMIT,
      CONTRACT_LIMIT,
      `${what}: the published LIMIT is ${JSON.stringify(published.LIMIT)}, where ${JSON.stringify(CONTRACT_LIMIT)} is expected`,
    );
    t.diagnostic(
      `E12 published: REASONS ${String(published.REASONS.length)} ${JSON.stringify(published.REASONS)}; STATES ${JSON.stringify(published.STATES)}; OUTCOMES ${JSON.stringify(published.OUTCOMES)}; LIMIT ${String(published.LIMIT)}`,
    );

    const sixthSource = replaceOnce(
      MODULE_TEXT,
      '    RECORD_UNREADABLE,\n  ]);',
      "    RECORD_UNREADABLE,\n    'sixth-reason-word',\n  ]);",
      'the join publishing a sixth reason word mutant',
    );
    const sixthFailure = reddens(
      'a join publishing a sixth reason word',
      () =>
        assertClosedList(
          publishedOf(sixthSource).REASONS,
          CONTRACT_REASONS,
          what,
          'REASONS',
        ),
      ['sixth-reason-word', 'REASONS'],
    );
    t.diagnostic(
      `E12 sixth-reason mutant red: ${sixthFailure.message.split('\n')[0]}`,
    );
  });

  it('E12 every cannot-tell answer carries exactly one of the five reason words and writes no trigger string and no state value beside it', (t) => {
    const record = recorded();
    const table = [
      [
        'no-observed-move',
        equalStateRecord(),
        `the equal-state block ${BLOCK_ID}`,
      ],
      [
        'no-paired-observation',
        (() => {
          const copy = clone(record);
          copy.observations = [];
          return copy;
        })(),
        `the zero-observation record with block ${BLOCK_ID}`,
      ],
      [
        'zero-configured-triggers',
        (() => {
          const copy = clone(record);
          copy.observations[1].triggers = [];
          return copy;
        })(),
        `the zero-trigger block ${BLOCK_ID}`,
      ],
      [
        'shared-or-unreadable-observation',
        (() => {
          const copy = clone(record);
          copy.blocks[0].afterId = BEFORE_ID;
          return copy;
        })(),
        `the block ${BLOCK_ID} sharing the observation ${BEFORE_ID}`,
      ],
      [
        'record-unreadable',
        (() => {
          const copy = clone(record);
          delete copy.observations[0].hostNode;
          return copy;
        })(),
        `the record missing the observation key hostNode`,
      ],
    ];
    for (const [expected, mutated, what] of table) {
      const answer = joinOver(MODULE_TEXT, mutated);
      assertCannotTell(answer, expected, what, {
        emptyBlocks: expected === 'record-unreadable',
      });
      const namedWords = CONTRACT_REASONS.filter((word) =>
        JSON.stringify(answer).includes(word),
      );
      assert.deepEqual(
        namedWords,
        [expected],
        `${what}: the cannot-tell answer names the closed words ${JSON.stringify(namedWords)}, where exactly the one closed reason word ${JSON.stringify(expected)} is expected`,
      );
      assert.equal(
        /\s/.test(String(answer.reason)),
        false,
        `${what}: the answer reason ${JSON.stringify(answer.reason)} carries whitespace, where one closed reason word is expected`,
      );
    }
    t.diagnostic(
      `E12 cannot-tell: ${String(table.length)} scenarios answered ${table.map(([expected]) => expected).join(', ')}; each named one closed reason word and no trigger string and no state value beside it`,
    );
  });

  it('E12 every moved answer carries no cause, remedy, suggestion, schematic or modern-Angular token, the join committed code names none, and mutants redden naming the word or the block', (t) => {
    const record = recorded();
    const movedWhat = `the ordinary moved pair of block ${BLOCK_ID} over ${RECORD_REL}`;
    const expectedMoved = {
      id: BLOCK_ID,
      triggers: COMMITTED_TRIGGERS,
      beforeState: 'initial',
      beforeIncrementalHydrationState: 'dehydrated',
      afterState: 'complete',
      afterIncrementalHydrationState: 'hydrated',
    };
    assertMovedFinding(joinOver(MODULE_TEXT, record), expectedMoved, movedWhat);

    const adviceFindings = scanAdvice(MODULE_TEXT, MODULE_REL);
    assert.deepEqual(
      adviceFindings,
      [],
      `${MODULE_REL} must name no cause, remedy, suggestion, schematic or modern-Angular token`,
    );
    assert.throws(
      () => scanAdvice('', MODULE_REL),
      /examined no code/,
      'an empty advice search space must be refused by name',
    );
    assert.throws(
      () => scanAdvice('// only a comment\n', MODULE_REL),
      /examined no code/,
      'a comment-only advice search space must be refused by name',
    );

    const triggerBesideAbsence = replaceOnce(
      MODULE_TEXT,
      "  function cannotRow(block, reason) {\n    return row(\n      fieldOf(block, 'blockId'),\n      null,",
      `  function cannotRow(block, reason) {\n    return row(\n      fieldOf(block, 'blockId'),\n      ['${FABRICATED_TRIGGER}'],`,
      'the join naming a trigger beside an absence mutant',
    );
    const triggerFailure = reddens(
      'a join naming a trigger beside a cannot-tell absence',
      () =>
        assertCannotTell(
          joinOver(triggerBesideAbsence, equalStateRecord()),
          'no-observed-move',
          `the equal-state block ${BLOCK_ID}`,
        ),
      [BLOCK_ID, 'no-observed-move', FABRICATED_TRIGGER],
    );
    t.diagnostic(
      `E12 trigger-beside-absence mutant red: ${triggerFailure.message.split('\n')[0]}`,
    );

    const stateBesideAbsence = replaceOnce(
      MODULE_TEXT,
      "  function cannotRow(block, reason) {\n    return row(\n      fieldOf(block, 'blockId'),\n      null,\n      null,",
      "  function cannotRow(block, reason) {\n    return row(\n      fieldOf(block, 'blockId'),\n      null,\n      'complete',",
      'the join naming a state value beside an absence mutant',
    );
    const stateFailure = reddens(
      'a join naming a state value beside a cannot-tell absence',
      () =>
        assertCannotTell(
          joinOver(stateBesideAbsence, equalStateRecord()),
          'no-observed-move',
          `the equal-state block ${BLOCK_ID}`,
        ),
      [BLOCK_ID, 'no-observed-move', 'beforeState', 'complete'],
    );
    t.diagnostic(
      `E12 state-beside-absence mutant red: ${stateFailure.message.split('\n')[0]}`,
    );

    const remedyAnswerSource = replaceOnce(
      MODULE_TEXT,
      '      reason: reason,\n      observed: observed,\n    };',
      "      reason: reason,\n      observed: observed,\n      remedy: 'add provideClientHydration()',\n    };",
      'the join adding a remedy to its answer mutant',
    );
    const remedyAnswerFailure = reddens(
      'a join adding a remedy key and modern-Angular value to its answer',
      () =>
        assertMovedFinding(
          joinOver(remedyAnswerSource, record),
          expectedMoved,
          movedWhat,
        ),
      ['remedy', BLOCK_ID],
    );
    t.diagnostic(
      `E12 remedy-answer mutant red: ${remedyAnswerFailure.message.split('\n')[0]}`,
    );

    const causeRowSource = replaceOnce(
      MODULE_TEXT,
      '      outcome: outcome,\n      reason: reason,\n    };',
      "      outcome: outcome,\n      reason: reason,\n      cause: 'state differed',\n    };",
      'the join adding a cause to its row mutant',
    );
    const causeRowFailure = reddens(
      'a join adding a cause key to a moved row',
      () =>
        assertMovedFinding(
          joinOver(causeRowSource, record),
          expectedMoved,
          movedWhat,
        ),
      ['cause', BLOCK_ID],
    );
    t.diagnostic(
      `E12 cause-row mutant red: ${causeRowFailure.message.split('\n')[0]}`,
    );

    const adviceCodeSource = replaceOnce(
      MODULE_TEXT,
      '  globalThis.angularAiTriggerPayoff = triggerPayoff;',
      `  const remedy = 'add provideClientHydration()';\n  globalThis.angularAiTriggerPayoff = triggerPayoff;`,
      'the join naming a remedy in its committed code mutant',
    );
    const adviceCodeFindings = scanAdvice(adviceCodeSource, MODULE_REL);
    assert.ok(
      adviceCodeFindings.some(
        (finding) => finding.includes('remedy') && finding.includes(MODULE_REL),
      ),
      `the module remedy-identifier mutant must redden naming remedy and ${MODULE_REL}; it produced ${JSON.stringify(adviceCodeFindings)}`,
    );
    t.diagnostic(`E12 remedy-code mutant red: ${adviceCodeFindings[0]}`);
  });
});

// -------------------------------------------------------------- gate row ----

/**
 * Assert the gate suite carries a SUITE_DIFF_REASONS row for this suite appended after its last
 * block, so no cited line above moves.
 * @param {string} gateText
 * @param {string} label
 */
function assertGateRow(gateText, label) {
  const gate = readGateReasons(gateText);
  assert.ok(
    gate.rows.includes(SUITE_REL),
    `${label}: ${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}; it carries ${JSON.stringify(gate.rows)}`,
  );
  const ownIndex = gate.rows.indexOf(SUITE_REL);
  assert.ok(
    ownIndex >= gate.literalRows,
    `${label}: ${GATE_REL}'s SUITE_DIFF_REASONS row for ${SUITE_REL} stands at row ${String(ownIndex)} inside the literal declaration's ${String(gate.literalRows)} row(s), where the row must travel in an appended Object.assign block after every cited line above it; a later suite that appends its own row after this one moves no cited line above`,
  );
  const priorIndex = gate.rows.indexOf(PRIOR_SUITE_REL);
  assert.ok(
    priorIndex >= 0,
    `${label}: ${GATE_REL} carries no SUITE_DIFF_REASONS row for ${PRIOR_SUITE_REL}; it carries ${JSON.stringify(gate.rows)}`,
  );
  assert.ok(
    ownIndex > priorIndex,
    `${label}: ${GATE_REL}'s row for ${SUITE_REL} stands at ${String(ownIndex)}, where ${PRIOR_SUITE_REL} stands at ${String(priorIndex)}; the row must be appended after it`,
  );
}

describe('the gate row', () => {
  it('the gate suite carries this suite’s SUITE_DIFF_REASONS row appended after its last block', (t) => {
    assertGateRow(GATE_TEXT, `the gate row for ${SUITE_REL}`);
    assert.throws(
      () => readGateReasons(''),
      /empty or comment-only search space/,
      'an empty gate search space must be refused by name',
    );
    assert.throws(
      () => readGateReasons('// only a comment\n'),
      /empty or comment-only search space/,
      'a comment-only gate search space must be refused by name',
    );
    const ownRow = GATE_TEXT.indexOf(`'${SUITE_REL}':`);
    assert.ok(
      ownRow > 0,
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}`,
    );
    const ownBlock = GATE_TEXT.lastIndexOf(
      'Object.assign(SUITE_DIFF_REASONS, {',
      ownRow,
    );
    assert.ok(
      ownBlock > 0,
      `${GATE_REL} carries no appended Object.assign(SUITE_DIFF_REASONS, ...) block holding ${SUITE_REL}`,
    );
    const removed = GATE_TEXT.slice(0, ownBlock);
    const failure = reddens(
      'a gate suite without this suite’s SUITE_DIFF_REASONS row',
      () => assertGateRow(removed, `the gate row for ${SUITE_REL}`),
      [SUITE_REL, GATE_REL],
    );
    const gate = readGateReasons(GATE_TEXT);
    t.diagnostic(
      `gate row: ${GATE_REL} carries ${String(gate.rowCount)} SUITE_DIFF_REASONS rows (${String(gate.literalRows)} literal, ${String(gate.assignedRows)} assigned) with ${SUITE_REL} appended in an Object.assign block after ${PRIOR_SUITE_REL}; removed-row mutant red: ${failure.message.split('\n')[0]}`,
    );
  });
});

// --------------------------------------------------------------- N12 ----

const CLAIM_TITLE_PATTERNS = [
  {
    pattern: /\bpanel\b[^']*\b(?:driven|operated)\b/i,
    label: 'the panel ' + 'was driven',
  },
  {
    pattern: /\bbrowser\b[^']*\b(?:opened|launched|started)\b/i,
    label: 'a browser ' + 'was opened',
  },
  {
    pattern: /\blive capture\b/i,
    label: 'a live capture ' + 'was taken',
  },
];

/** Claim pairs no suite text may spell joined; assembled so this suite never writes them. */
const LIVE_CLAIM_PAIRS = [
  ['the DevTools panel ', 'was driven'],
  ['a browser ', 'was opened'],
  ['a live capture ', 'was taken'],
];

/**
 * Scan one suite's committed text for a live-surface claim in a test title, an assertion or an
 * annotation: the titles are read from their own lines and every joined claim pair is refused by
 * name; a text carrying zero titles is an empty search space refused by name.
 * @param {string} source
 * @param {string} file
 * @returns {string[]}
 */
function scanLiveClaims(source, file) {
  const titles = [
    ...source.matchAll(/^\s*(?:it|test)\(\s*'((?:[^'\\]|\\.)*)'/gm),
  ].map((match) => match[1]);
  if (titles.length === 0) {
    throw new Error(
      `${file}: examined zero test titles — the text is empty or carries no title, and an empty search space is refused rather than passed over`,
    );
  }
  /** @type {string[]} */
  const findings = [];
  for (const title of titles) {
    for (const claim of CLAIM_TITLE_PATTERNS) {
      const match = claim.pattern.exec(title);
      if (match !== null) {
        findings.push(
          `${file} declares the test title ${JSON.stringify(title)}, which claims ${claim.label} (${JSON.stringify(match[0])})`,
        );
      }
    }
  }
  for (const [lead, tail] of LIVE_CLAIM_PAIRS) {
    const joined = lead + tail;
    if (source.includes(joined)) {
      findings.push(
        `${file} carries the claim ${JSON.stringify(joined)} (a live-surface claim)`,
      );
    }
  }
  return findings;
}

describe('N12 no live-surface claim', () => {
  it('N12 no test title, assertion or annotation of this suite makes a live-surface claim', (t) => {
    const findings = scanLiveClaims(SUITE_TEXT, SUITE_REL);
    assert.deepEqual(
      findings,
      [],
      `${SUITE_REL} must make no live-surface claim: ${JSON.stringify(findings)}`,
    );
    assert.throws(
      () => scanLiveClaims('', SUITE_REL),
      /examined zero test titles/,
      'an empty search space must be refused by name',
    );
    assert.throws(
      () => scanLiveClaims('// only a comment\n', SUITE_REL),
      /examined zero test titles/,
      'a comment-only search space must be refused by name',
    );
    const claimed = LIVE_CLAIM_PAIRS.map(([lead, tail]) => lead + tail).join(
      '; ',
    );
    const titleMutant = `${SUITE_TEXT}\nit('${claimed}', () => {});\n`;
    const titleFailure = reddens(
      'a test title claiming a live surface',
      () => {
        const found = scanLiveClaims(titleMutant, SUITE_REL);
        assert.deepEqual(
          found,
          [],
          `${SUITE_REL} carries a live-surface claim: ${JSON.stringify(found)}`,
        );
      },
      [SUITE_REL, claimed, 'claim'],
    );
    const annotationMutant = `${SUITE_TEXT}\n// ${claimed}\n`;
    const annotationFailure = reddens(
      'an annotation claiming a live surface',
      () => {
        const found = scanLiveClaims(annotationMutant, SUITE_REL);
        assert.deepEqual(
          found,
          [],
          `${SUITE_REL} carries a live-surface claim: ${JSON.stringify(found)}`,
        );
      },
      [SUITE_REL, LIVE_CLAIM_PAIRS[0][0] + LIVE_CLAIM_PAIRS[0][1], 'claim'],
    );
    t.diagnostic(
      `N12: ${String(CLAIM_TITLE_PATTERNS.length)} claim title patterns and ${String(LIVE_CLAIM_PAIRS.length)} joined claim pairs scanned; none claimed; title mutant red: ${titleFailure.message.split('\n')[0]}; annotation mutant red: ${annotationFailure.message.split('\n')[0]}`,
    );
  });
});

// -------------------------------------------------- the read-only seal ----

describe('the read-only seal', () => {
  it('every real file this suite read is byte-identical by sha256 at the end', () => {
    assert.ok(
      WORKING_FILES.size > 0,
      'the suite read zero real files, and an empty seal is refused rather than passed over',
    );
    for (const [rel, atLoad] of WORKING_FILES) {
      const now = sha256(readFileSync(join(ROOT, ...rel.split('/'))));
      assert.equal(
        now,
        atLoad,
        `${rel} changed during this run (was ${atLoad}, now ${now}), so the suite is not read-only`,
      );
    }
  });
});
