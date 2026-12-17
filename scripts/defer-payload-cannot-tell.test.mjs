// M081 T004 — the SC3 proof over the committed join and the committed record: a block with no
// loaded chunk answers cannot-tell with a named closed reason word and never zero bytes (E11), the
// `transferSize` boundary answers `missing-or-non-numeric-size` and never `0` while a measured `0`
// is answered as the `0` the entry states (E12), a shared entry or block answers
// `shared-entry-or-block` and an ordinary single pair states the observation-window attribution
// limit and never claims a recorded chunk (E13), and the join publishes exactly the five closed
// reason words, the two states and the one limit word with no cause and no remedy beside an answer
// (E14).
//
// Everything below is read as committed text or as the committed record through the pure readers of
// `scripts/defer-payload-readers.mjs` (`maskStringLiterals` for the suite's own title scan and
// `readGateReasons` for the gate row), and the join is evaluated from its committed text in bare
// `node:vm` contexts. Nothing is opened, started, installed or written, and every mutant is applied
// to an in-memory copy so the tree is never written; the last test proves every real file this
// suite read is byte-identical by sha256 at the end.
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
} from './defer-payload-readers.mjs';

// ------------------------------------------------------------------ the suite ----

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/defer-payload-cannot-tell.test.mjs';
const MODULE_REL = 'extension/defer-payload-cost.js';
const RECORD_REL = 'research/raw/m081-defer-payload-record.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';
const READERS_REL = 'scripts/defer-payload-readers.mjs';
const PREVIOUS_SUITE_REL = 'scripts/defer-payload-record-shape.test.mjs';

const CONTRACT_STATES = ['answered', 'cannot-tell'];
const CONTRACT_REASONS = [
  'no-paired-entry',
  'block-not-loaded',
  'missing-or-non-numeric-size',
  'shared-entry-or-block',
  'record-unreadable',
];
const CONTRACT_LIMIT = 'observation-window-pairing-no-recorded-chunk-identity';

const ANSWERED = 'answered';
const CANNOT_TELL = 'cannot-tell';
const COST = 'cost';

const NO_PAIRED_ENTRY = 'no-paired-entry';
const BLOCK_NOT_LOADED = 'block-not-loaded';
const MISSING_OR_NON_NUMERIC_SIZE = 'missing-or-non-numeric-size';
const SHARED_ENTRY_OR_BLOCK = 'shared-entry-or-block';
const RECORD_UNREADABLE = 'record-unreadable';

const ROW_KEYS = [
  'id',
  'state',
  'incrementalHydrationState',
  'triggers',
  'outcome',
  'name',
  'transferSize',
  'field',
  'reason',
];
const ANSWER_KEYS = ['state', 'blocks', 'limit', 'reason', 'observed'];

/**
 * The words no answered-cost answer may carry: a cause, a remedy, a suggestion or a remedy-shaped
 * word, each matched as a whole word so a block id such as `ssr-fixture-b0` is not read as `fix`.
 */
const CAUSE_REMEDY_TOKENS = [
  'cause',
  'because',
  'remedy',
  'remedies',
  'suggest',
  'suggests',
  'suggested',
  'suggestion',
  'recommend',
  'recommended',
  'recommendation',
  'fix',
  'advice',
  'preload',
  'preloads',
  'retry',
  'should',
  'mitigate',
  'mitigation',
  'workaround',
  'therefore',
  'so that',
  'to avoid',
];

/** The claim pairs no test title may spell, joined so this suite never writes the claim itself. */
const LIVE_CLAIM_NEEDLES = [
  ['a driven panel', ['the DevTools panel ', 'was driven']],
  ['an opened browser', ['a browser ', 'was opened']],
  ['a taken capture', ['a live ', 'capture was taken']],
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

/**
 * A value read out of the vm realm as a plain host value, keeping every number it carries verbatim
 * so a `NaN` or an `Infinity` answered across the world boundary is judged as the number it is
 * rather than as the `null` a JSON round trip would make of it.
 * @param {any} value
 * @returns {any}
 */
function plain(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    /** @type {any[]} */
    const list = [];
    const length = value.length;
    for (let index = 0; index < length; index += 1) {
      list.push(plain(value[index]));
    }
    return list;
  }
  /** @type {Record<string, any>} */
  const copy = {};
  for (const key of Object.keys(value)) copy[key] = plain(value[key]);
  return copy;
}

/** @param {unknown} value @returns {unknown} */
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
 * Refuse an empty or blank search space by name, so a scan can never pass over nothing.
 * @param {unknown} text
 * @param {string} what
 * @returns {string}
 */
function requireSearchable(text, what) {
  assert.equal(
    typeof text,
    'string',
    `${what}: expected the text to scan as a string, got ${typeof text}`,
  );
  const code = maskStringLiterals(text);
  assert.ok(
    code.trim() !== '',
    `${what}: the scan examined no code — an empty or comment-only search space is refused rather than passed over`,
  );
  return text;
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

// ------------------------------------------------------- the committed texts ----

const MODULE_TEXT = readWorking(MODULE_REL);
const RECORD_TEXT = readWorking(RECORD_REL);
const GATE_TEXT = readWorking(GATE_REL);
const READERS_TEXT = readWorking(READERS_REL);
const SUITE_TEXT = readWorking(SUITE_REL);

/** The committed record, parsed fresh each call so one test cannot move another's input. */
function recorded() {
  return JSON.parse(RECORD_TEXT);
}

/**
 * The committed record's own ordinary single pair: its block and entry, located by the pair the
 * record states rather than spelled here.
 * @returns {{ blockId: string, entryId: string, blockIndex: number, entryIndex: number, block: Record<string, any>, entry: Record<string, any> }}
 */
function committedPair() {
  const record = recorded();
  assert.ok(
    Array.isArray(record.pairs) && record.pairs.length > 0,
    `${RECORD_REL} carries zero pair rows, and an empty search space is refused rather than walked`,
  );
  assert.equal(
    record.pairs.length,
    1,
    `${RECORD_REL} carries ${String(record.pairs.length)} pair rows, where the committed record carries one ordinary single pair`,
  );
  const pair = record.pairs[0];
  const blockIndex = record.blocks.findIndex(
    (block) => block.blockId === pair.blockId,
  );
  const entryIndex = record.resources.findIndex(
    (entry) => entry.entryId === pair.entryId,
  );
  assert.ok(
    blockIndex >= 0,
    `${RECORD_REL} pair names blockId ${JSON.stringify(pair.blockId)} the record does not carry`,
  );
  assert.ok(
    entryIndex >= 0,
    `${RECORD_REL} pair names entryId ${JSON.stringify(pair.entryId)} the record does not carry`,
  );
  return {
    blockId: pair.blockId,
    entryId: pair.entryId,
    blockIndex,
    entryIndex,
    block: record.blocks[blockIndex],
    entry: record.resources[entryIndex],
  };
}

/**
 * The record's block no pair names, located from the record rather than spelled here.
 * @param {Record<string, any>} record
 * @returns {Record<string, any>}
 */
function unpairedBlockOf(record) {
  const unpaired = record.blocks.filter(
    (block) =>
      !record.pairs.some(
        (/** @type {any} */ pair) => pair.blockId === block.blockId,
      ),
  );
  assert.equal(
    unpaired.length,
    1,
    `${RECORD_REL} carries ${String(unpaired.length)} block(s) no pair names, where the committed record carries one unpaired block`,
  );
  return unpaired[0];
}

/**
 * A resource entry the given entry is not.
 * @param {Record<string, any>} record
 * @param {string} entryId
 * @returns {Record<string, any>}
 */
function otherEntryOf(record, entryId) {
  const others = record.resources.filter((entry) => entry.entryId !== entryId);
  assert.ok(
    others.length > 0,
    `${RECORD_REL} carries no resource entry beside ${JSON.stringify(entryId)}, so a shared entry cannot be built and an empty search space is refused rather than walked`,
  );
  return others[0];
}

/**
 * A copy of the record carrying only the block its one pair names, so a cannot-tell answer's own
 * `reason` names that block rather than the unpaired block that stands first in record order.
 * @param {Record<string, any>} record
 * @returns {Record<string, any>}
 */
function onlyPairedBlock(record) {
  const pair = committedPair();
  const copy = clone(record);
  copy.blocks = [
    clone(record.blocks.find((block) => block.blockId === pair.blockId)),
  ];
  copy.pairs = [{ blockId: pair.blockId, entryId: pair.entryId }];
  return copy;
}

/**
 * The resource entry a record carries under one entry id.
 * @param {Record<string, any>} record
 * @param {string} entryId
 * @returns {Record<string, any>}
 */
function entryOf(record, entryId) {
  const entry = record.resources.find((row) => row.entryId === entryId);
  assert.ok(
    entry !== undefined,
    `${RECORD_REL} carries no resource entry ${JSON.stringify(entryId)}`,
  );
  return entry;
}

// ------------------------------------------------------------ the join in a vm ----

/** @param {string} source @returns {Record<string, any>} */
function evaluateContext(source) {
  const context = createContext({});
  runInContext(source, context, { filename: MODULE_REL });
  return context;
}

/**
 * The join and the lists it publishes, read from the module's committed text in a bare vm context.
 * @param {string} source
 * @returns {{ join: (record: any) => any, STATES: string[], REASONS: string[], LIMIT: string }}
 */
function publishedOf(source) {
  const context = evaluateContext(source);
  assert.equal(
    typeof context.deferPayloadCost,
    'function',
    `${MODULE_REL} publishes no deferPayloadCost function`,
  );
  assert.equal(
    context.angularAiDeferPayloadCost,
    context.deferPayloadCost,
    `${MODULE_REL} publishes two different functions under its two names`,
  );
  for (const name of ['document', 'window', 'performance', 'chrome', 'ng']) {
    assert.equal(
      typeof context[name],
      'undefined',
      `the bare vm context this suite runs ${MODULE_REL} in must hold no ${name}, and it holds ${typeof context[name]}`,
    );
  }
  return {
    join: (record) => plain(context.deferPayloadCost(record)),
    STATES: host(context.STATES),
    REASONS: host(context.REASONS),
    LIMIT: context.LIMIT,
  };
}

/** @param {string} source @param {any} record @returns {any} */
function joinOver(source, record) {
  return publishedOf(source).join(record);
}

// -------------------------------------------------------------- the assertions ----

/** @param {any} result @param {string} label */
function assertAnswerKeys(result, label) {
  assert.deepEqual(
    Object.keys(result),
    ANSWER_KEYS,
    `${label}: the answer carries the keys ${JSON.stringify(Object.keys(result))}, where every answer carries exactly ${JSON.stringify(ANSWER_KEYS)}`,
  );
}

/**
 * Assert one cannot-tell row: the outcome, the closed reason word, and no name, size or field
 * beside it. Every refusal names the block and the reason word the row was held to.
 * @param {any} row
 * @param {string} blockId
 * @param {string} reason
 * @param {string} label
 */
function assertCannotTellRow(row, blockId, reason, label) {
  assert.ok(
    isObject(row),
    `${label}: block ${blockId} carries no row, where it answers cannot-tell with reason ${JSON.stringify(reason)}`,
  );
  assert.deepEqual(
    Object.keys(row),
    ROW_KEYS,
    `${label}: block ${blockId} row keys are ${JSON.stringify(Object.keys(row))}, where every row carries exactly ${JSON.stringify(ROW_KEYS)}`,
  );
  assert.equal(
    row.outcome,
    CANNOT_TELL,
    `${label}: block ${blockId} answered outcome ${JSON.stringify(row.outcome)} naming ${JSON.stringify(row.name)} transferSize ${JSON.stringify(row.transferSize)}, where ${CANNOT_TELL} is expected with reason ${JSON.stringify(reason)} and never a cost`,
  );
  assert.equal(
    row.reason,
    reason,
    `${label}: block ${blockId} answered reason ${JSON.stringify(row.reason)}, where ${JSON.stringify(reason)} is expected`,
  );
  assert.equal(
    row.name,
    null,
    `${label}: block ${blockId} cannot-tell row (reason ${JSON.stringify(row.reason)}) names the resource ${JSON.stringify(row.name)}, where no URL stands beside reason ${JSON.stringify(reason)}`,
  );
  assert.equal(
    row.transferSize,
    null,
    `${label}: block ${blockId} cannot-tell row (reason ${JSON.stringify(row.reason)}) states transferSize ${JSON.stringify(row.transferSize)}, where no byte cost stands beside reason ${JSON.stringify(reason)} and never zero bytes`,
  );
  assert.equal(
    row.field,
    null,
    `${label}: block ${blockId} cannot-tell row (reason ${JSON.stringify(row.reason)}) names field ${JSON.stringify(row.field)}, where no field stands beside reason ${JSON.stringify(reason)}`,
  );
  assert.ok(
    CONTRACT_REASONS.includes(row.reason),
    `${label}: block ${blockId} answered reason ${JSON.stringify(row.reason)}, which is not one of the five closed reason words ${JSON.stringify(CONTRACT_REASONS)}`,
  );
}

/**
 * Assert an answer carries no byte cost at all: no numeric `transferSize`, no zero-byte cost, no
 * cost row and no empty cost string in place of the reason.
 * @param {any} result
 * @param {string} label
 */
function assertNoZeroBytes(result, label) {
  const text = requireSearchable(
    JSON.stringify(result),
    `${label}: the answer text`,
  );
  const rows = Array.isArray(result.blocks) ? result.blocks : [];
  const numeric = rows.filter((row) => typeof row.transferSize === 'number');
  assert.deepEqual(
    numeric.map((row) => row.id),
    [],
    `${label}: block(s) ${JSON.stringify(numeric.map((row) => row.id))} answer a numeric transferSize ${JSON.stringify(numeric.map((row) => row.transferSize))} with outcome(s) ${JSON.stringify(numeric.map((row) => row.outcome))}, where a block with no loaded chunk answers cannot-tell with no byte cost and never zero bytes`,
  );
  const zero = /"(?:transferSize|bytes|size)":\s*0(?:[,.}])/i.exec(text);
  assert.equal(
    zero,
    null,
    `${label}: the answer writes ${JSON.stringify(zero === null ? '' : zero[0])}, where a zero-byte cost never stands in place of the reason`,
  );
  const costRows = rows.filter((row) => row.outcome !== CANNOT_TELL);
  assert.deepEqual(
    costRows.map((row) => row.id),
    [],
    `${label}: block(s) ${JSON.stringify(costRows.map((row) => row.id))} answer outcome(s) ${JSON.stringify(costRows.map((row) => row.outcome))}, where every block with no loaded chunk answers cannot-tell`,
  );
  const emptyNames = rows.filter(
    (row) => typeof row.name === 'string' && row.name.trim() === '',
  );
  assert.deepEqual(
    emptyNames.map((row) => row.id),
    [],
    `${label}: block(s) ${JSON.stringify(emptyNames.map((row) => row.id))} answer an empty cost string (${JSON.stringify('')}) in place of the reason, where no cost string stands beside a reason`,
  );
}

/** @param {unknown} result @param {string} label */
function assertNoChunkIdentity(result, costBlockId, label) {
  const withoutLimit = host(clone(result));
  delete withoutLimit.limit;
  const text = requireSearchable(
    JSON.stringify(withoutLimit),
    `${label}: the answer text beside the limit word`,
  );
  const claim = /chunk|recorded|angular/i.exec(text);
  assert.equal(
    claim,
    null,
    `${label}: block ${costBlockId} answers cost with the limit ${CONTRACT_LIMIT} and the answer claims a recorded chunk identity (${JSON.stringify(claim === null ? '' : claim[0])}) in ${text}, where the pairing is the record own observation-window pairing and never a chunk identity the defer record names`,
  );
  const filename = /[A-Za-z0-9_$-]+\.(?:m?js|json)(?=["?#]|$)/i.exec(text);
  assert.equal(
    filename,
    null,
    `${label}: block ${costBlockId} answers cost with the limit ${CONTRACT_LIMIT} and the answer names the file ${JSON.stringify(filename === null ? '' : filename[0])}, where no chunk name is claimed`,
  );
  /** @type {string[]} */
  const keys = [];
  /** @param {any} value */
  const walk = (value) => {
    if (Array.isArray(value)) {
      for (const entry of value) walk(entry);
      return;
    }
    if (!isObject(value)) return;
    for (const key of Object.keys(value)) {
      keys.push(key);
      walk(value[key]);
    }
  };
  walk(withoutLimit);
  const chunkKeys = keys.filter((key) =>
    /chunk|url|module|file|script|bundle/i.test(key),
  );
  assert.deepEqual(
    chunkKeys,
    [],
    `${label}: block ${costBlockId} answers cost with the limit ${CONTRACT_LIMIT} and carries the chunk-shaped key(s) ${JSON.stringify(chunkKeys)}, where no chunk identity is claimed`,
  );
}

/**
 * Scan an answered-cost answer for a cause, a remedy, a suggestion or a remedy-shaped token, and
 * refuse an empty answer or an answer carrying no cost row by name.
 * @param {any} result
 * @param {string} label
 */
function scanCauseOrRemedy(result, label) {
  assert.ok(
    isObject(result) && Array.isArray(result.blocks),
    `${label}: the answer is no joined answer object, so the cause and remedy scan would pass over nothing`,
  );
  assert.ok(
    result.blocks.length > 0,
    `${label}: the answer carries zero block rows, and an empty search space is refused rather than passed over`,
  );
  /** @type {{ path: string, key: string }[]} */
  const keys = [];
  /** @type {{ path: string, value: string }[]} */
  const strings = [];
  /** @param {any} value @param {string} at */
  const walk = (value, at) => {
    if (typeof value === 'string') {
      strings.push({ path: at, value });
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((entry, index) => walk(entry, `${at}[${String(index)}]`));
      return;
    }
    if (!isObject(value)) return;
    for (const key of Object.keys(value)) {
      const path = at === '' ? key : `${at}.${key}`;
      keys.push({ path, key });
      walk(value[key], path);
    }
  };
  walk(result, '');
  /** @type {string[]} */
  const findings = [];
  for (const token of CAUSE_REMEDY_TOKENS) {
    const whole = new RegExp(
      `(?:^|[^a-z0-9])${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|[^a-z0-9])`,
    );
    for (const entry of keys) {
      if (whole.test(entry.key.toLowerCase())) {
        findings.push(
          `key ${JSON.stringify(entry.path)} carries the token ${JSON.stringify(token)}`,
        );
      }
    }
    for (const entry of strings) {
      if (whole.test(entry.value.toLowerCase())) {
        findings.push(
          `value ${entry.path} = ${JSON.stringify(entry.value)} carries the token ${JSON.stringify(token)}`,
        );
      }
    }
  }
  const named = result.blocks
    .map((row) => `${String(row.id)} (${String(row.outcome)})`)
    .join(', ');
  assert.deepEqual(
    findings,
    [],
    `${label}: block ${named} carries cause- or remedy-shaped text: ${findings.join('; ')}, where an answered-cost answer carries no cause, no remedy and no suggestion`,
  );
  const costRows = result.blocks.filter((row) => row.outcome === COST);
  assert.ok(
    costRows.length > 0,
    `${label}: the answer carries no cost row, so the scan examined nothing an answered-cost answer carries and an empty search space is refused rather than passed over`,
  );
  for (const row of costRows) {
    assert.equal(
      row.reason,
      null,
      `${label}: cost row for block ${String(row.id)} carries reason ${JSON.stringify(row.reason)}, where an answered-cost row carries no reason word and no cause`,
    );
  }
  assert.equal(
    result.reason,
    null,
    `${label}: the answered answer carries reason ${JSON.stringify(result.reason)}, where an answered answer carries no reason word and no cause`,
  );
}

/**
 * Assert the join publishes exactly the five closed reason words, the two states and the one limit.
 * @param {string} source
 * @param {string} label
 */
function assertClosedReasonWords(source, label) {
  const published = publishedOf(source);
  const added = published.REASONS.filter(
    (word) => !CONTRACT_REASONS.includes(word),
  );
  const dropped = CONTRACT_REASONS.filter(
    (word) => !published.REASONS.includes(word),
  );
  assert.deepEqual(
    published.REASONS,
    CONTRACT_REASONS,
    `${label}: ${MODULE_REL} publishes REASONS ${JSON.stringify(published.REASONS)}, where the five closed reason words are ${JSON.stringify(CONTRACT_REASONS)}; it adds ${JSON.stringify(added)} and drops ${JSON.stringify(dropped)}`,
  );
  assert.equal(
    published.REASONS.length,
    5,
    `${label}: ${MODULE_REL} publishes ${String(published.REASONS.length)} reason word(s) ${JSON.stringify(published.REASONS)}, where exactly five are closed`,
  );
  assert.deepEqual(
    published.STATES,
    CONTRACT_STATES,
    `${label}: ${MODULE_REL} publishes STATES ${JSON.stringify(published.STATES)}, where the two states are ${JSON.stringify(CONTRACT_STATES)}`,
  );
  assert.equal(
    published.LIMIT,
    CONTRACT_LIMIT,
    `${label}: ${MODULE_REL} publishes LIMIT ${JSON.stringify(published.LIMIT)}, where the one limit word is ${JSON.stringify(CONTRACT_LIMIT)}`,
  );
}

// ------------------------------------------------------------- the E11 pins ----

/**
 * Every no-loaded-chunk lifecycle case: the block's state or its incremental hydration state is not
 * the loaded one, so it answers cannot-tell with `block-not-loaded`, no cost and no URL.
 * @param {string} source
 * @param {string} label
 */
function assertNotLoadedAnswers(source, label) {
  const pair = committedPair();
  const entryName = pair.entry.name;
  const cases = [
    [
      'state initial',
      (/** @type {any} */ block) => {
        block.state = 'initial';
      },
    ],
    [
      'state placeholder',
      (/** @type {any} */ block) => {
        block.state = 'placeholder';
      },
    ],
    [
      'state loading',
      (/** @type {any} */ block) => {
        block.state = 'loading';
      },
    ],
    [
      'state error',
      (/** @type {any} */ block) => {
        block.state = 'error';
      },
    ],
    [
      'incrementalHydrationState not-configured',
      (/** @type {any} */ block) => {
        block.incrementalHydrationState = 'not-configured';
      },
    ],
    [
      'incrementalHydrationState dehydrated',
      (/** @type {any} */ block) => {
        block.incrementalHydrationState = 'dehydrated';
      },
    ],
  ];
  for (const [what, mutate] of cases) {
    const record = onlyPairedBlock(recorded());
    mutate(record.blocks[0]);
    const result = joinOver(source, record);
    const where = `${label}: ${what} over ${RECORD_REL}`;
    assertAnswerKeys(result, where);
    assert.equal(
      result.blocks.length,
      1,
      `${where}: block ${pair.blockId} carries ${String(result.blocks.length)} row(s) ${JSON.stringify(result.blocks)}, where the record carries one block`,
    );
    assertCannotTellRow(
      result.blocks[0],
      pair.blockId,
      BLOCK_NOT_LOADED,
      where,
    );
    assert.equal(
      result.state,
      CANNOT_TELL,
      `${where}: block ${pair.blockId} answered state ${JSON.stringify(result.state)} with reason ${JSON.stringify(result.reason)}, where ${CANNOT_TELL} is expected with reason ${JSON.stringify(BLOCK_NOT_LOADED)} and never zero bytes`,
    );
    assert.equal(
      result.reason,
      BLOCK_NOT_LOADED,
      `${where}: block ${pair.blockId} answered reason ${JSON.stringify(result.reason)}, where ${JSON.stringify(BLOCK_NOT_LOADED)} is expected`,
    );
    assert.equal(
      result.limit,
      null,
      `${where}: block ${pair.blockId} answered limit ${JSON.stringify(result.limit)}, where a cannot-tell answer states null`,
    );
    assertNoZeroBytes(result, where);
    assert.equal(
      JSON.stringify(result).includes(entryName),
      false,
      `${where}: block ${pair.blockId} cannot-tell answer names the paired entry URL ${JSON.stringify(entryName)}, where no URL stands beside reason ${JSON.stringify(BLOCK_NOT_LOADED)}`,
    );
  }
}

/**
 * Every no-paired-entry case: the committed record's unpaired block, an empty pair list, an empty
 * resource list and a record whose paired entry is gone each answer `no-paired-entry` with no cost.
 * @param {string} source
 * @param {string} label
 */
function assertNoPairedEntryAnswers(source, label) {
  const record = recorded();
  const pair = committedPair();
  const unpaired = unpairedBlockOf(record);

  const full = joinOver(source, record);
  const fullWhere = `${label}: the committed record`;
  assertAnswerKeys(full, fullWhere);
  const unpairedIndex = record.blocks.findIndex(
    (block) => block.blockId === unpaired.blockId,
  );
  assertCannotTellRow(
    full.blocks[unpairedIndex],
    unpaired.blockId,
    NO_PAIRED_ENTRY,
    fullWhere,
  );

  const noPairs = clone(record);
  noPairs.pairs = [];
  const noPairsAnswer = joinOver(source, noPairs);
  const noPairsWhere = `${label}: a record with no pair at all`;
  assertAnswerKeys(noPairsAnswer, noPairsWhere);
  assert.equal(
    noPairsAnswer.blocks.length,
    noPairs.blocks.length,
    `${noPairsWhere}: the answer carries ${String(noPairsAnswer.blocks.length)} row(s), where the record carries ${String(noPairs.blocks.length)} blocks`,
  );
  for (const [index, block] of noPairs.blocks.entries()) {
    assertCannotTellRow(
      noPairsAnswer.blocks[index],
      block.blockId,
      NO_PAIRED_ENTRY,
      noPairsWhere,
    );
  }
  assert.equal(
    noPairsAnswer.state,
    CANNOT_TELL,
    `${noPairsWhere}: block ${unpaired.blockId} answered state ${JSON.stringify(noPairsAnswer.state)}, where ${CANNOT_TELL} is expected with reason ${JSON.stringify(NO_PAIRED_ENTRY)}`,
  );
  assert.equal(
    noPairsAnswer.reason,
    NO_PAIRED_ENTRY,
    `${noPairsWhere}: block ${unpaired.blockId} answered reason ${JSON.stringify(noPairsAnswer.reason)}, where ${JSON.stringify(NO_PAIRED_ENTRY)} is expected`,
  );
  assert.equal(noPairsAnswer.limit, null);
  assertNoZeroBytes(noPairsAnswer, noPairsWhere);

  const noResources = clone(record);
  noResources.resources = [];
  const noResourcesAnswer = joinOver(source, noResources);
  const noResourcesWhere = `${label}: a record whose resource list is empty`;
  assertAnswerKeys(noResourcesAnswer, noResourcesWhere);
  for (const [index, block] of noResources.blocks.entries()) {
    assertCannotTellRow(
      noResourcesAnswer.blocks[index],
      block.blockId,
      NO_PAIRED_ENTRY,
      noResourcesWhere,
    );
  }
  assert.equal(
    noResourcesAnswer.state,
    CANNOT_TELL,
    `${noResourcesWhere}: block ${pair.blockId} answered state ${JSON.stringify(noResourcesAnswer.state)}, where ${CANNOT_TELL} is expected with reason ${JSON.stringify(NO_PAIRED_ENTRY)} and no entry may be invented`,
  );
  assert.equal(
    noResourcesAnswer.reason,
    NO_PAIRED_ENTRY,
    `${noResourcesWhere}: block ${pair.blockId} answered reason ${JSON.stringify(noResourcesAnswer.reason)}, where ${JSON.stringify(NO_PAIRED_ENTRY)} is expected`,
  );
  assert.deepEqual(
    noResourcesAnswer.observed,
    {
      blockCount: noResources.blocks.length,
      resourceCount: 0,
      window: record.observation.window,
    },
    `${noResourcesWhere}: the answer quotes observed ${JSON.stringify(noResourcesAnswer.observed)}, where the handed record's own counts and window are expected`,
  );
  assertNoZeroBytes(noResourcesAnswer, noResourcesWhere);

  const droppedEntry = clone(record);
  droppedEntry.resources = droppedEntry.resources.filter(
    (entry) => entry.entryId !== pair.entryId,
  );
  const droppedAnswer = joinOver(source, droppedEntry);
  const droppedWhere = `${label}: a record whose paired entry is gone`;
  assertCannotTellRow(
    droppedAnswer.blocks[pair.blockIndex],
    pair.blockId,
    NO_PAIRED_ENTRY,
    droppedWhere,
  );
  assert.equal(
    droppedAnswer.blocks[pair.blockIndex].transferSize,
    null,
    `${droppedWhere}: block ${pair.blockId} answered transferSize ${JSON.stringify(droppedAnswer.blocks[pair.blockIndex].transferSize)} with reason ${JSON.stringify(droppedAnswer.blocks[pair.blockIndex].reason)}, where a missing entry answers ${JSON.stringify(NO_PAIRED_ENTRY)} and never zero bytes`,
  );
}

// ------------------------------------------------------------- the E12 pins ----

/**
 * Every unusable-size case: a paired entry whose `transferSize` is absent, null, NaN, a string, a
 * negative number or infinite answers `missing-or-non-numeric-size`, never `0` and no cost.
 * @param {string} source
 * @param {string} label
 */
function assertSizeBoundaryAnswers(source, label) {
  const pair = committedPair();
  const cases = [
    [
      'an absent transferSize',
      (/** @type {any} */ entry) => {
        delete entry.transferSize;
      },
    ],
    [
      'a null transferSize',
      (/** @type {any} */ entry) => {
        entry.transferSize = null;
      },
    ],
    [
      'a NaN transferSize',
      (/** @type {any} */ entry) => {
        entry.transferSize = NaN;
      },
    ],
    [
      'a string transferSize',
      (/** @type {any} */ entry) => {
        entry.transferSize = '372';
      },
    ],
    [
      'a negative transferSize',
      (/** @type {any} */ entry) => {
        entry.transferSize = -1;
      },
    ],
    [
      'an infinite transferSize',
      (/** @type {any} */ entry) => {
        entry.transferSize = Infinity;
      },
    ],
  ];
  for (const [what, mutate] of cases) {
    const record = onlyPairedBlock(recorded());
    mutate(entryOf(record, pair.entryId));
    const result = joinOver(source, record);
    const where = `${label}: ${what} over ${RECORD_REL}`;
    assertAnswerKeys(result, where);
    assertCannotTellRow(
      result.blocks[0],
      pair.blockId,
      MISSING_OR_NON_NUMERIC_SIZE,
      where,
    );
    assert.equal(
      result.state,
      CANNOT_TELL,
      `${where}: block ${pair.blockId} with ${what} answered state ${JSON.stringify(result.state)}, where ${CANNOT_TELL} is expected with reason ${JSON.stringify(MISSING_OR_NON_NUMERIC_SIZE)}`,
    );
    assert.equal(
      result.reason,
      MISSING_OR_NON_NUMERIC_SIZE,
      `${where}: block ${pair.blockId} with ${what} answered reason ${JSON.stringify(result.reason)}, where ${JSON.stringify(MISSING_OR_NON_NUMERIC_SIZE)} names the unusable field and is expected`,
    );
    assert.equal(
      result.limit,
      null,
      `${where}: block ${pair.blockId} with ${what} answered limit ${JSON.stringify(result.limit)}, where a cannot-tell answer states null`,
    );
    assertNoZeroBytes(result, where);
  }
}

/**
 * Every uncompleted or out-of-window entry answers `no-paired-entry`, while an entry starting
 * inside the observation window — at either inclusive edge — answers a cost.
 * @param {string} source
 * @param {string} label
 */
function assertUnusableEntryAnswers(source, label) {
  const pair = committedPair();
  const window = recorded().observation.window;
  const cases = [
    [
      'an uncompleted entry',
      (/** @type {any} */ entry) => {
        entry.completed = false;
      },
      NO_PAIRED_ENTRY,
    ],
    [
      'an entry starting before the observation window',
      (/** @type {any} */ entry) => {
        entry.startTime = window.startTime - 1;
      },
      NO_PAIRED_ENTRY,
    ],
    [
      'an entry starting after the observation window',
      (/** @type {any} */ entry) => {
        entry.startTime = window.endTime + 1;
      },
      NO_PAIRED_ENTRY,
    ],
  ];
  for (const [what, mutate, reason] of cases) {
    const record = onlyPairedBlock(recorded());
    mutate(entryOf(record, pair.entryId));
    const result = joinOver(source, record);
    const where = `${label}: ${what} over ${RECORD_REL}`;
    assertCannotTellRow(result.blocks[0], pair.blockId, reason, where);
    assert.equal(
      result.state,
      CANNOT_TELL,
      `${where}: block ${pair.blockId} answered state ${JSON.stringify(result.state)}, where ${CANNOT_TELL} is expected with reason ${JSON.stringify(reason)}`,
    );
    assert.equal(
      result.reason,
      reason,
      `${where}: block ${pair.blockId} answered reason ${JSON.stringify(result.reason)}, where ${JSON.stringify(reason)} is expected`,
    );
    assertNoZeroBytes(result, where);
  }
  for (const [what, startTime] of [
    ['the observation window start', window.startTime],
    ['the observation window end', window.endTime],
  ]) {
    const record = onlyPairedBlock(recorded());
    entryOf(record, pair.entryId).startTime = startTime;
    const result = joinOver(source, record);
    const where = `${label}: the entry starts at ${what} (${String(startTime)})`;
    const row = result.blocks[0];
    assert.equal(
      row.outcome,
      COST,
      `${where}: block ${pair.blockId} answered outcome ${JSON.stringify(row.outcome)} with reason ${JSON.stringify(row.reason)}, where an entry starting at ${String(startTime)} lies inside the observation window and answers ${COST}`,
    );
    assert.equal(
      row.transferSize,
      pair.entry.transferSize,
      `${where}: block ${pair.blockId} answered transferSize ${JSON.stringify(row.transferSize)}, where the paired entry states ${JSON.stringify(pair.entry.transferSize)}`,
    );
  }
}

/**
 * A measured `transferSize` of `0` is answered as the `0` the entry states with
 * `field: 'transferSize'`, and never confused with an absent size on the same record.
 * @param {string} source
 * @param {string} label
 */
function assertMeasuredZeroAnswers(source, label) {
  const pair = committedPair();
  const zero = onlyPairedBlock(recorded());
  entryOf(zero, pair.entryId).transferSize = 0;
  const zeroAnswer = joinOver(source, zero);
  const where = `${label}: a measured transferSize of 0`;
  assertAnswerKeys(zeroAnswer, where);
  assert.equal(
    zeroAnswer.state,
    ANSWERED,
    `${where}: block ${pair.blockId} with a measured transferSize of 0 answered state ${JSON.stringify(zeroAnswer.state)} with reason ${JSON.stringify(zeroAnswer.reason)}, where ${ANSWERED} is expected — a measured 0 is a cost and never an absence`,
  );
  assert.equal(
    zeroAnswer.limit,
    CONTRACT_LIMIT,
    `${where}: block ${pair.blockId} with a measured transferSize of 0 answered limit ${JSON.stringify(zeroAnswer.limit)}, where the stated limit ${JSON.stringify(CONTRACT_LIMIT)} is expected`,
  );
  assert.equal(zeroAnswer.reason, null);
  const row = zeroAnswer.blocks[0];
  assert.deepEqual(
    Object.keys(row),
    ROW_KEYS,
    `${where}: block ${pair.blockId} row keys are ${JSON.stringify(Object.keys(row))}, where every row carries exactly ${JSON.stringify(ROW_KEYS)}`,
  );
  assert.equal(
    row.outcome,
    COST,
    `${where}: block ${pair.blockId} with a measured transferSize of 0 answered outcome ${JSON.stringify(row.outcome)} with reason ${JSON.stringify(row.reason)}, where the entry states 0 bytes and the join answers ${COST}`,
  );
  assert.equal(
    row.transferSize,
    0,
    `${where}: block ${pair.blockId} with a measured transferSize of 0 answered transferSize ${JSON.stringify(row.transferSize)}, where the 0 the entry states is reported verbatim`,
  );
  assert.equal(
    typeof row.transferSize,
    'number',
    `${where}: block ${pair.blockId} with a measured transferSize of 0 answered transferSize ${JSON.stringify(row.transferSize)} of type ${typeof row.transferSize}, where the measured 0 is a number and never a null`,
  );
  assert.equal(
    row.field,
    'transferSize',
    `${where}: block ${pair.blockId} with a measured transferSize of 0 answered field ${JSON.stringify(row.field)}, where ${JSON.stringify('transferSize')} is the measured field`,
  );
  assert.equal(
    row.name,
    pair.entry.name,
    `${where}: block ${pair.blockId} with a measured transferSize of 0 named resource ${JSON.stringify(row.name)}, where the paired entry states ${JSON.stringify(pair.entry.name)}`,
  );
  assert.equal(row.reason, null);

  const absent = onlyPairedBlock(recorded());
  delete entryOf(absent, pair.entryId).transferSize;
  const absentAnswer = joinOver(source, absent);
  const absentWhere = `${label}: the absent size beside a measured zero`;
  assertCannotTellRow(
    absentAnswer.blocks[0],
    pair.blockId,
    MISSING_OR_NON_NUMERIC_SIZE,
    absentWhere,
  );
  assert.equal(
    absentAnswer.reason,
    MISSING_OR_NON_NUMERIC_SIZE,
    `${absentWhere}: block ${pair.blockId} answered reason ${JSON.stringify(absentAnswer.reason)}, where ${JSON.stringify(MISSING_OR_NON_NUMERIC_SIZE)} is expected`,
  );
  assert.notDeepEqual(
    [absentAnswer.state, absentAnswer.blocks[0].transferSize],
    [zeroAnswer.state, row.transferSize],
    `${absentWhere}: block ${pair.blockId} answers an absent size and a measured 0 alike (${JSON.stringify(absentAnswer.state)}/${JSON.stringify(absentAnswer.blocks[0].transferSize)}), where the measured 0 is a cost and the absent size is ${JSON.stringify(MISSING_OR_NON_NUMERIC_SIZE)}`,
  );
}

// ------------------------------------------------------------- the E13 pins ----

/**
 * An ordinary single pair answers a cost row with the stated attribution limit, and the answer
 * claims no chunk identity and no recorded chunk for the block.
 * @param {string} source
 * @param {string} label
 */
function assertSinglePairAnswers(source, label) {
  const record = recorded();
  const pair = committedPair();
  const unpaired = unpairedBlockOf(record);
  const result = joinOver(source, record);
  const where = `${label}: the committed record`;
  assertNoChunkIdentity(result, pair.blockId, where);
  assertAnswerKeys(result, where);
  assert.equal(
    result.state,
    ANSWERED,
    `${where}: block ${pair.blockId} answers state ${JSON.stringify(result.state)} with reason ${JSON.stringify(result.reason)}, where an ordinary single pair answers ${ANSWERED}`,
  );
  assert.equal(
    result.limit,
    CONTRACT_LIMIT,
    `${where}: block ${pair.blockId} answers limit ${JSON.stringify(result.limit)}, where the stated limit ${JSON.stringify(CONTRACT_LIMIT)} is expected for the one paired block, because the pairing is the record own observation-window pairing`,
  );
  assert.equal(
    result.reason,
    null,
    `${where}: block ${pair.blockId} answers reason ${JSON.stringify(result.reason)} beside an answered state, where an answered answer carries no reason word`,
  );
  assert.deepEqual(
    result.observed,
    {
      blockCount: record.blocks.length,
      resourceCount: record.resources.length,
      window: record.observation.window,
    },
    `${where}: the answer quotes observed ${JSON.stringify(result.observed)}, where the handed record's own counts and window are expected`,
  );
  assert.deepEqual(
    result.blocks.map((row) => row.id),
    record.blocks.map((block) => block.blockId),
    `${where}: block rows stand in the order ${JSON.stringify(result.blocks.map((row) => row.id))}, where the record own block order is ${JSON.stringify(record.blocks.map((block) => block.blockId))}`,
  );
  const row = result.blocks[pair.blockIndex];
  assert.deepEqual(
    Object.keys(row),
    ROW_KEYS,
    `${where}: block ${pair.blockId} row keys are ${JSON.stringify(Object.keys(row))}, where every row carries exactly ${JSON.stringify(ROW_KEYS)}`,
  );
  assert.equal(
    row.outcome,
    COST,
    `${where}: block ${pair.blockId} answers outcome ${JSON.stringify(row.outcome)} with reason ${JSON.stringify(row.reason)}, where the loaded paired block answers ${COST}`,
  );
  assert.equal(
    row.name,
    pair.entry.name,
    `${where}: block ${pair.blockId} names resource ${JSON.stringify(row.name)}, where the paired entry states ${JSON.stringify(pair.entry.name)} verbatim`,
  );
  assert.equal(
    row.transferSize,
    pair.entry.transferSize,
    `${where}: block ${pair.blockId} states transferSize ${JSON.stringify(row.transferSize)}, where the paired entry states ${JSON.stringify(pair.entry.transferSize)} verbatim`,
  );
  assert.equal(
    row.field,
    'transferSize',
    `${where}: block ${pair.blockId} answers field ${JSON.stringify(row.field)}, where ${JSON.stringify('transferSize')} is the measured field`,
  );
  assert.equal(
    row.reason,
    null,
    `${where}: block ${pair.blockId} answers reason ${JSON.stringify(row.reason)}, where a cost row carries no reason word`,
  );
  assert.equal(row.state, pair.block.state);
  assert.equal(
    row.incrementalHydrationState,
    pair.block.incrementalHydrationState,
  );
  assert.deepEqual(row.triggers, pair.block.triggers);
  const unpairedIndex = record.blocks.findIndex(
    (block) => block.blockId === unpaired.blockId,
  );
  assertCannotTellRow(
    result.blocks[unpairedIndex],
    unpaired.blockId,
    NO_PAIRED_ENTRY,
    where,
  );
}

/**
 * A block paired with more than one entry, or one entry paired with several blocks, answers
 * `shared-entry-or-block`, keeps the record own block order, and never picks one, borrows a size or
 * reports a per-block cost.
 * @param {string} source
 * @param {string} label
 */
function assertSharedAnswers(source, label) {
  const record = recorded();
  const pair = committedPair();
  const otherEntry = otherEntryOf(record, pair.entryId);

  const twoEntries = onlyPairedBlock(record);
  twoEntries.pairs = [
    { blockId: pair.blockId, entryId: pair.entryId },
    { blockId: pair.blockId, entryId: otherEntry.entryId },
  ];
  const twoEntriesAnswer = joinOver(source, twoEntries);
  const where = `${label}: a block paired with more than one entry`;
  assertAnswerKeys(twoEntriesAnswer, where);
  assert.equal(
    twoEntriesAnswer.blocks.length,
    1,
    `${where}: block ${pair.blockId} carries ${String(twoEntriesAnswer.blocks.length)} row(s), where the record carries one block`,
  );
  assertCannotTellRow(
    twoEntriesAnswer.blocks[0],
    pair.blockId,
    SHARED_ENTRY_OR_BLOCK,
    where,
  );
  assert.equal(
    twoEntriesAnswer.state,
    CANNOT_TELL,
    `${where}: block ${pair.blockId} answered state ${JSON.stringify(twoEntriesAnswer.state)} with reason ${JSON.stringify(twoEntriesAnswer.reason)}, where shared entries are never picked and answer ${CANNOT_TELL}/${JSON.stringify(SHARED_ENTRY_OR_BLOCK)}`,
  );
  assert.equal(
    twoEntriesAnswer.reason,
    SHARED_ENTRY_OR_BLOCK,
    `${where}: block ${pair.blockId} answered reason ${JSON.stringify(twoEntriesAnswer.reason)}, where ${JSON.stringify(SHARED_ENTRY_OR_BLOCK)} is expected`,
  );
  assert.equal(twoEntriesAnswer.limit, null);
  assertNoZeroBytes(twoEntriesAnswer, where);
  for (const shared of [pair.entry, otherEntry]) {
    assert.equal(
      JSON.stringify(twoEntriesAnswer).includes(
        `"transferSize":${String(shared.transferSize)}`,
      ),
      false,
      `${where}: block ${pair.blockId} reports a per-block cost of ${String(shared.transferSize)} bytes borrowed from the shared entry ${shared.entryId}, where no shared entry is picked and no size borrowed`,
    );
  }

  const oneEntry = clone(record);
  const unpaired = unpairedBlockOf(record);
  oneEntry.pairs = [
    { blockId: unpaired.blockId, entryId: pair.entryId },
    { blockId: pair.blockId, entryId: pair.entryId },
  ];
  const oneEntryAnswer = joinOver(source, oneEntry);
  const sharedWhere = `${label}: one entry paired with several blocks`;
  assertAnswerKeys(oneEntryAnswer, sharedWhere);
  assert.deepEqual(
    oneEntryAnswer.blocks.map((row) => row.id),
    oneEntry.blocks.map((block) => block.blockId),
    `${sharedWhere}: block rows stand in the order ${JSON.stringify(oneEntryAnswer.blocks.map((row) => row.id))}, where the record own block order is ${JSON.stringify(oneEntry.blocks.map((block) => block.blockId))}`,
  );
  for (const row of oneEntryAnswer.blocks) {
    assertCannotTellRow(row, row.id, SHARED_ENTRY_OR_BLOCK, sharedWhere);
  }
  assert.equal(
    oneEntryAnswer.state,
    CANNOT_TELL,
    `${sharedWhere}: blocks ${JSON.stringify(oneEntryAnswer.blocks.map((row) => row.id))} answered state ${JSON.stringify(oneEntryAnswer.state)} with reason ${JSON.stringify(oneEntryAnswer.reason)}, where one entry shared by several blocks answers ${CANNOT_TELL}/${JSON.stringify(SHARED_ENTRY_OR_BLOCK)}`,
  );
  assert.equal(
    oneEntryAnswer.reason,
    SHARED_ENTRY_OR_BLOCK,
    `${sharedWhere}: the answer states reason ${JSON.stringify(oneEntryAnswer.reason)}, where ${JSON.stringify(SHARED_ENTRY_OR_BLOCK)} is expected`,
  );
  assert.equal(oneEntryAnswer.limit, null);
  assertNoZeroBytes(oneEntryAnswer, sharedWhere);
  assert.equal(
    JSON.stringify(oneEntryAnswer).includes(
      `"transferSize":${String(pair.entry.transferSize)}`,
    ),
    false,
    `${sharedWhere}: the shared entry ${pair.entryId} transfers ${String(pair.entry.transferSize)} bytes into a per-block cost, where no size is borrowed by any of the blocks that share it`,
  );
}

// ------------------------------------------------------------- the E14 pins ----

/**
 * One record per closed reason word, each answering cannot-tell with that word, no cost, no URL and
 * no cause or remedy beside it.
 * @param {string} source
 * @param {string} label
 */
function assertClosedReasonAnswers(source, label) {
  const record = recorded();
  const pair = committedPair();
  const otherEntry = otherEntryOf(record, pair.entryId);
  const scenarios = [
    [
      'a record with no pair at all',
      (() => {
        const copy = clone(record);
        copy.pairs = [];
        return copy;
      })(),
      NO_PAIRED_ENTRY,
    ],
    [
      'a block whose state is not complete',
      (() => {
        const copy = onlyPairedBlock(record);
        copy.blocks[0].state = 'initial';
        return copy;
      })(),
      BLOCK_NOT_LOADED,
    ],
    [
      'a paired entry whose transferSize is a string',
      (() => {
        const copy = onlyPairedBlock(record);
        entryOf(copy, pair.entryId).transferSize = '372';
        return copy;
      })(),
      MISSING_OR_NON_NUMERIC_SIZE,
    ],
    [
      'a block paired with more than one entry',
      (() => {
        const copy = onlyPairedBlock(record);
        copy.pairs.push({
          blockId: pair.blockId,
          entryId: otherEntry.entryId,
        });
        return copy;
      })(),
      SHARED_ENTRY_OR_BLOCK,
    ],
    ['a record that is not an object', null, RECORD_UNREADABLE],
    [
      'a record with no observation span',
      (() => {
        const copy = clone(record);
        delete copy.observation;
        return copy;
      })(),
      RECORD_UNREADABLE,
    ],
  ];
  for (const [what, input, expected] of scenarios) {
    const result = joinOver(source, input);
    const where = `${label}: ${what}`;
    assertAnswerKeys(result, where);
    assert.equal(
      result.state,
      CANNOT_TELL,
      `${where}: answered state ${JSON.stringify(result.state)} with reason ${JSON.stringify(result.reason)}, where ${CANNOT_TELL}/${JSON.stringify(expected)} is expected`,
    );
    assert.equal(
      result.reason,
      expected,
      `${where}: answered reason ${JSON.stringify(result.reason)}, where ${JSON.stringify(expected)} is one of the five closed reason words`,
    );
    assert.ok(
      CONTRACT_REASONS.includes(result.reason),
      `${where}: answered reason ${JSON.stringify(result.reason)}, which is not one of the closed reason words ${JSON.stringify(CONTRACT_REASONS)}`,
    );
    assert.equal(
      result.limit,
      null,
      `${where}: answered limit ${JSON.stringify(result.limit)}, where a cannot-tell answer states null`,
    );
    if (expected === RECORD_UNREADABLE) {
      assert.deepEqual(
        result.blocks,
        [],
        `${where}: the unreadable record fabricated the row(s) ${JSON.stringify(result.blocks)}, where a record that cannot be read answers blocks []`,
      );
    }
    for (const row of result.blocks) {
      assertCannotTellRow(row, row.id, expected, where);
    }
    const text = requireSearchable(
      JSON.stringify(result),
      `${where}: the cannot-tell answer text`,
    );
    assert.equal(
      text.includes('http://'),
      false,
      `${where}: the cannot-tell answer names a URL in ${text}, where no URL stands beside the reason ${JSON.stringify(expected)}`,
    );
    assert.equal(
      /"(?:transferSize|bytes|size)":\s*-?\d/i.test(text),
      false,
      `${where}: the cannot-tell answer writes a byte cost in ${text}, where no cost stands beside the reason ${JSON.stringify(expected)}`,
    );
  }
}

/**
 * An answered-cost answer carries no cause, no remedy, no suggestion and no remedy-shaped token.
 * @param {string} source
 * @param {string} label
 */
function assertNoCauseOrRemedyAnswers(source, label) {
  const result = joinOver(source, recorded());
  scanCauseOrRemedy(result, label);
}

// ------------------------------------------------------------------ the rides ----

/**
 * Assert the gate suite carries a SUITE_DIFF_REASONS row for this suite in an appended
 * `Object.assign` block after the row the previous suite landed, so no cited line above moves.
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
  const previousIndex = gate.rows.indexOf(PREVIOUS_SUITE_REL);
  assert.ok(
    previousIndex >= 0,
    `${label}: ${GATE_REL} carries no SUITE_DIFF_REASONS row for ${PREVIOUS_SUITE_REL}; it carries ${JSON.stringify(gate.rows)}`,
  );
  assert.ok(
    ownIndex > previousIndex,
    `${label}: ${GATE_REL}'s row for ${SUITE_REL} stands at ${String(ownIndex)}, where ${PREVIOUS_SUITE_REL} stands at ${String(previousIndex)}; the row must be appended after it so no cited line above moves`,
  );
  assert.ok(
    ownIndex >= gate.literalRows,
    `${label}: ${GATE_REL}'s row for ${SUITE_REL} stands at row ${String(ownIndex)} inside the literal declaration's ${String(gate.literalRows)} row(s), where the row must travel in an appended Object.assign block after every cited line above it`,
  );
}

// ---------------------------------------------- E11: no loaded chunk, no bytes ----

describe('E11 a block with no loaded chunk answers cannot-tell and never zero bytes', () => {
  it('E11 a block in initial, placeholder, loading or error, or whose incrementalHydrationState is not hydrated, answers cannot-tell with block-not-loaded and no cost and no URL', (t) => {
    assertNotLoadedAnswers(MODULE_TEXT, 'the committed join');
    const pair = committedPair();
    const mutated = replaceOnce(
      MODULE_TEXT,
      "    if (stateValue !== 'complete' || ihState !== 'hydrated') {\n      return cannotRow(block, BLOCK_NOT_LOADED);\n    }",
      "    if (stateValue !== 'complete' || ihState !== 'hydrated') {\n      return costRow(block, 'http://localhost:4223/api/items', 0);\n    }",
      'the zero-byte cost row mutant for a block that is not loaded',
    );
    const failure = reddens(
      'a join answering a zero-byte cost row for a block that is not loaded',
      () => assertNotLoadedAnswers(mutated, 'the zero-byte cost row mutant'),
      [pair.blockId, BLOCK_NOT_LOADED],
    );
    t.diagnostic(
      `E11 not loaded: six lifecycle cases answered cannot-tell/${BLOCK_NOT_LOADED} for block ${pair.blockId} with no cost and no URL; zero-byte cost mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('E11 a block with no paired entry, an empty pair list, an empty resource list and a gone paired entry each answer no-paired-entry, and mutants reporting zero bytes or an empty cost string redden naming the block and the reason', (t) => {
    assertNoPairedEntryAnswers(MODULE_TEXT, 'the committed join');
    const pair = committedPair();
    const unpaired = unpairedBlockOf(recorded());
    const cannotRowAnchor =
      '      CANNOT_TELL,\n      null,\n      null,\n      null,\n      reason,';
    const zeroBytes = replaceOnce(
      MODULE_TEXT,
      cannotRowAnchor,
      '      CANNOT_TELL,\n      null,\n      0,\n      null,\n      reason,',
      'the zero-byte cannot-tell mutant',
    );
    const zeroBytesFailure = reddens(
      'a join writing transferSize 0 in place of the reason word',
      () =>
        assertNoPairedEntryAnswers(
          zeroBytes,
          'the zero-byte cannot-tell mutant',
        ),
      [unpaired.blockId, NO_PAIRED_ENTRY],
    );
    const emptyCost = replaceOnce(
      MODULE_TEXT,
      cannotRowAnchor,
      "      CANNOT_TELL,\n      '',\n      null,\n      null,\n      reason,",
      'the empty cost string mutant',
    );
    const emptyCostFailure = reddens(
      'a join writing an empty cost string in place of the reason word',
      () =>
        assertNoPairedEntryAnswers(emptyCost, 'the empty cost string mutant'),
      [unpaired.blockId, NO_PAIRED_ENTRY],
    );
    const zeroByteCost = replaceOnce(
      MODULE_TEXT,
      '    if (blockPairs.length === 0) {\n      return cannotRow(block, NO_PAIRED_ENTRY);\n    }',
      "    if (blockPairs.length === 0) {\n      return costRow(block, 'http://localhost:4223/api/items', 0);\n    }",
      'the zero-byte cost row mutant for a block with no paired entry',
    );
    const zeroByteCostFailure = reddens(
      'a join answering a zero-byte cost row for a block with no paired entry',
      () =>
        assertNoPairedEntryAnswers(
          zeroByteCost,
          'the zero-byte cost row mutant',
        ),
      [unpaired.blockId, NO_PAIRED_ENTRY],
    );
    t.diagnostic(
      `E11 no paired entry: block ${unpaired.blockId} and block ${pair.blockId} answered cannot-tell/${NO_PAIRED_ENTRY} over the committed record, an empty pair list, an empty resource list and a record whose entry is gone; zero-byte mutant red: ${zeroBytesFailure.message.split('\n')[0]}; empty-cost mutant red: ${emptyCostFailure.message.split('\n')[0]}; zero-byte cost row mutant red: ${zeroByteCostFailure.message.split('\n')[0]}`,
    );
  });
});

// ------------------------------------------------- E12: the transferSize boundary ----

describe('E12 the transferSize boundary answers missing-or-non-numeric-size and never 0', () => {
  it('E12 a paired entry whose transferSize is absent, null, NaN, a string, a negative number or Infinity answers cannot-tell with missing-or-non-numeric-size naming the unusable field and never 0', (t) => {
    assertSizeBoundaryAnswers(MODULE_TEXT, 'the committed join');
    const pair = committedPair();
    const mutated = replaceOnce(
      MODULE_TEXT,
      "    const transferSize = fieldOf(entry, 'transferSize');\n    if (!isNonNegativeFiniteNumber(transferSize)) {\n      return cannotRow(block, MISSING_OR_NON_NUMERIC_SIZE);\n    }",
      "    const rawSize = fieldOf(entry, 'transferSize');\n    const transferSize = isNonNegativeFiniteNumber(rawSize) ? rawSize : 0;",
      'the coerce a missing or non-numeric size to 0 mutant',
    );
    const failure = reddens(
      'a join coercing a missing or non-numeric transferSize to 0',
      () => assertSizeBoundaryAnswers(mutated, 'the coerce-to-0 mutant'),
      [pair.blockId, MISSING_OR_NON_NUMERIC_SIZE],
    );
    t.diagnostic(
      `E12 size boundary: six unusable transferSize cases answered cannot-tell/${MISSING_OR_NON_NUMERIC_SIZE} for block ${pair.blockId} with no cost and never 0; coerce-to-0 mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('E12 an uncompleted entry or one starting outside the observation window answers no-paired-entry, and an entry starting at either inclusive window edge answers cost', (t) => {
    assertUnusableEntryAnswers(MODULE_TEXT, 'the committed join');
    const record = recorded();
    const window = record.observation.window;
    const pair = committedPair();
    const failed = replaceOnce(
      MODULE_TEXT,
      '      !(startTime >= spanStart && startTime <= spanEnd)',
      '      !(startTime >= spanStart && startTime < spanEnd)',
      'the exclusive window end mutant',
    );
    const failure = reddens(
      'a join reading the observation window end as exclusive',
      () =>
        assertUnusableEntryAnswers(failed, 'the exclusive window end mutant'),
      [pair.blockId, String(window.endTime)],
    );
    t.diagnostic(
      `E12 unusable entry: an uncompleted entry and entries starting at ${String(window.startTime - 1)} and ${String(window.endTime + 1)} answered cannot-tell/${NO_PAIRED_ENTRY}; entries starting at the window edges ${String(window.startTime)} and ${String(window.endTime)} answered ${COST}; exclusive window end mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('E12 a measured transferSize of 0 is answered as the 0 the entry states with field transferSize and never confused with an absent size, and mutants coercing an unusable size to 0 or rejecting a measured 0 redden naming which they changed', (t) => {
    assertMeasuredZeroAnswers(MODULE_TEXT, 'the committed join');
    const pair = committedPair();
    const coerce = replaceOnce(
      MODULE_TEXT,
      "    const transferSize = fieldOf(entry, 'transferSize');\n    if (!isNonNegativeFiniteNumber(transferSize)) {\n      return cannotRow(block, MISSING_OR_NON_NUMERIC_SIZE);\n    }",
      "    const rawSize = fieldOf(entry, 'transferSize');\n    const transferSize = isNonNegativeFiniteNumber(rawSize) ? rawSize : 0;",
      'the coerce a missing or non-numeric size to 0 mutant beside a measured zero',
    );
    const coerceFailure = reddens(
      'a join coercing a missing size to 0 beside a measured 0',
      () => assertMeasuredZeroAnswers(coerce, 'the coerce-to-0 mutant'),
      [pair.blockId, MISSING_OR_NON_NUMERIC_SIZE],
    );
    const reject = replaceOnce(
      MODULE_TEXT,
      "  function isNonNegativeFiniteNumber(value) {\n    return typeof value === 'number' && Number.isFinite(value) && value >= 0;\n  }",
      "  function isNonNegativeFiniteNumber(value) {\n    return typeof value === 'number' && Number.isFinite(value) && value > 0;\n  }",
      'the reject a measured 0 mutant',
    );
    const rejectFailure = reddens(
      'a join rejecting a measured transferSize of 0',
      () => assertMeasuredZeroAnswers(reject, 'the reject-a-measured-0 mutant'),
      [pair.blockId, '0'],
    );
    t.diagnostic(
      `E12 measured zero: block ${pair.blockId} answered ${COST} with transferSize 0 and field transferSize beside the absent size ${MISSING_OR_NON_NUMERIC_SIZE}; coerce-to-0 mutant red: ${coerceFailure.message.split('\n')[0]}; reject-a-measured-0 mutant red: ${rejectFailure.message.split('\n')[0]}`,
    );
  });
});

// ------------------------------------------ E13: the sharing rule and the limit ----

describe('E13 the attribution limit and the sharing rule', () => {
  it('E13 an ordinary single pair answers cost with the limit observation-window-pairing-no-recorded-chunk-identity and carries no chunk identity and no claim that Angular recorded the chunk', (t) => {
    assertSinglePairAnswers(MODULE_TEXT, 'the committed join');
    const pair = committedPair();
    const renamed = replaceOnce(
      MODULE_TEXT,
      "  const LIMIT = 'observation-window-pairing-no-recorded-chunk-identity';",
      "  const LIMIT = 'observation-window-pairing';",
      'the dropped limit word mutant',
    );
    const droppedLimit = reddens(
      'a join dropping the stated limit word',
      () => assertSinglePairAnswers(renamed, 'the dropped limit word mutant'),
      [pair.blockId, CONTRACT_LIMIT],
    );
    const claimed = replaceOnce(
      MODULE_TEXT,
      '  function answer(state, blocks, limit, reason, observed) {\n    return {\n      state: state,',
      "  function answer(state, blocks, limit, reason, observed) {\n    return {\n      chunk: state === ANSWERED ? 'chunk-main.js' : null,\n      state: state,",
      'the claimed recorded chunk identity mutant',
    );
    const chunkClaim = reddens(
      'a join claiming a recorded chunk identity beside the limit word',
      () =>
        assertSinglePairAnswers(claimed, 'the claimed chunk identity mutant'),
      [pair.blockId, 'chunk', CONTRACT_LIMIT],
    );
    t.diagnostic(
      `E13 single pair: block ${pair.blockId} answered ${COST} with limit ${CONTRACT_LIMIT} and no chunk identity; dropped-limit mutant red: ${droppedLimit.message.split('\n')[0]}; claimed-chunk mutant red: ${chunkClaim.message.split('\n')[0]}`,
    );
  });

  it('E13 a block paired with more than one entry, or one entry paired with several blocks, answers cannot-tell with shared-entry-or-block in the record own block order and never picks one, borrows a size or reports a per-block cost', (t) => {
    assertSharedAnswers(MODULE_TEXT, 'the committed join');
    const pair = committedPair();
    const unpaired = unpairedBlockOf(recorded());
    const pick = replaceOnce(
      MODULE_TEXT,
      '    if (blockPairs.length > 1) {\n      return cannotRow(block, SHARED_ENTRY_OR_BLOCK);\n    }\n',
      '',
      'the pick one of several shared entries mutant',
    );
    const pickFailure = reddens(
      'a join picking one of several shared entries',
      () => assertSharedAnswers(pick, 'the pick-one mutant'),
      [pair.blockId, SHARED_ENTRY_OR_BLOCK],
    );
    const drop = replaceOnce(
      MODULE_TEXT,
      "      if (\n        fieldOf(pair, 'entryId') === entryId &&\n        fieldOf(pair, 'blockId') !== blockId\n      ) {\n        return true;\n      }",
      "      if (\n        fieldOf(pair, 'entryId') === entryId &&\n        fieldOf(pair, 'blockId') !== blockId\n      ) {\n        return false;\n      }",
      'the drop a shared entry mutant',
    );
    const dropFailure = reddens(
      'a join dropping the shared entry held by several blocks',
      () => assertSharedAnswers(drop, 'the drop-shared-entry mutant'),
      [unpaired.blockId, SHARED_ENTRY_OR_BLOCK],
    );
    t.diagnostic(
      `E13 shared: a block paired with two entries and one entry paired with both blocks each answered cannot-tell/${SHARED_ENTRY_OR_BLOCK} with no cost and no borrowed size; pick-one mutant red: ${pickFailure.message.split('\n')[0]}; drop-shared-entry mutant red: ${dropFailure.message.split('\n')[0]}`,
    );
  });
});

// ------------------------------------------- E14: the closed words and no cause ----

describe('E14 the closed reason words and the no-cause no-remedy rule', () => {
  it('E14 the join publishes exactly the five closed reason words, the two states and the one limit word', (t) => {
    assertClosedReasonWords(MODULE_TEXT, 'the committed join');
    const sixth = replaceOnce(
      MODULE_TEXT,
      '    SHARED_ENTRY_OR_BLOCK,\n    RECORD_UNREADABLE,\n  ]);',
      "    SHARED_ENTRY_OR_BLOCK,\n    RECORD_UNREADABLE,\n    'shared-chunk-identity',\n  ]);",
      'the sixth reason word mutant',
    );
    const failure = reddens(
      'a join publishing a sixth reason word',
      () => assertClosedReasonWords(sixth, 'the sixth reason word mutant'),
      ['shared-chunk-identity', 'REASONS'],
    );
    const published = publishedOf(MODULE_TEXT);
    t.diagnostic(
      `E14 closed words: REASONS ${JSON.stringify(published.REASONS)}, STATES ${JSON.stringify(published.STATES)}, LIMIT ${String(published.LIMIT)}; sixth reason word mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('E14 every cannot-tell answer names exactly one of the five closed reason words and writes no cost, no URL and no cause or remedy beside it', (t) => {
    assertClosedReasonAnswers(MODULE_TEXT, 'the committed join');
    const record = recorded();
    const unpaired = unpairedBlockOf(record);
    const cannotRowAnchor =
      '      CANNOT_TELL,\n      null,\n      null,\n      null,\n      reason,';
    const named = replaceOnce(
      MODULE_TEXT,
      cannotRowAnchor,
      "      CANNOT_TELL,\n      'http://localhost:4223/api/items',\n      null,\n      null,\n      reason,",
      'the URL beside an absence mutant',
    );
    const namedFailure = reddens(
      'a join naming a URL beside a cannot-tell reason',
      () =>
        assertClosedReasonAnswers(named, 'the URL-beside-an-absence mutant'),
      [unpaired.blockId, NO_PAIRED_ENTRY],
    );
    const cost = replaceOnce(
      MODULE_TEXT,
      cannotRowAnchor,
      '      CANNOT_TELL,\n      null,\n      372,\n      null,\n      reason,',
      'the cost beside an absence mutant',
    );
    const costFailure = reddens(
      'a join writing a cost beside a cannot-tell reason',
      () =>
        assertClosedReasonAnswers(cost, 'the cost-beside-an-absence mutant'),
      [unpaired.blockId, NO_PAIRED_ENTRY],
    );
    t.diagnostic(
      `E14 closed answers: six cannot-tell scenarios each named one of the five closed reason words with no cost and no URL; URL-beside-an-absence mutant red: ${namedFailure.message.split('\n')[0]}; cost-beside-an-absence mutant red: ${costFailure.message.split('\n')[0]}`,
    );
  });

  it('E14 an answered-cost answer carries no cause, no remedy, no suggestion and no remedy-shaped token, and a mutant adding one anywhere reddens naming the word or the block', (t) => {
    assertNoCauseOrRemedyAnswers(MODULE_TEXT, 'the committed join');
    const pair = committedPair();
    const remedy = replaceOnce(
      MODULE_TEXT,
      '  function answer(state, blocks, limit, reason, observed) {\n    return {\n      state: state,',
      "  function answer(state, blocks, limit, reason, observed) {\n    return {\n      remedy: 'preload the chunk',\n      state: state,",
      'the remedy key mutant',
    );
    const remedyFailure = reddens(
      'a join answering a remedy key beside a cost',
      () => assertNoCauseOrRemedyAnswers(remedy, 'the remedy key mutant'),
      ['remedy', pair.blockId],
    );
    const cause = replaceOnce(
      MODULE_TEXT,
      '    return costRow(block, name, transferSize);',
      "    return Object.assign(costRow(block, name, transferSize), {\n      cause: 'the resource entry completed',\n    });",
      'the cause key mutant',
    );
    const causeFailure = reddens(
      'a join answering a cause beside a cost',
      () => assertNoCauseOrRemedyAnswers(cause, 'the cause key mutant'),
      ['cause', pair.blockId],
    );
    const shaped = replaceOnce(
      MODULE_TEXT,
      '  function costRow(block, name, transferSize) {\n    return row(',
      "  function costRow(block, name, transferSize) {\n    name = name + ' (suggest preload)';\n    return row(",
      'the remedy-shaped value mutant',
    );
    const shapedFailure = reddens(
      'a join answering a remedy-shaped value beside a cost',
      () =>
        assertNoCauseOrRemedyAnswers(shaped, 'the remedy-shaped value mutant'),
      ['suggest', pair.blockId],
    );
    t.diagnostic(
      `E14 no cause or remedy: the answered answer carries none of ${String(CAUSE_REMEDY_TOKENS.length)} tokens over its keys and values; remedy mutant red: ${remedyFailure.message.split('\n')[0]}; cause mutant red: ${causeFailure.message.split('\n')[0]}; remedy-shaped value mutant red: ${shapedFailure.message.split('\n')[0]}`,
    );
  });
});

// ------------------------------------------------ the gate row and the own text ----

describe('the gate row and the suite own text', () => {
  it('the gate suite carries this suite row appended after the previous suite row, and empty or comment-only gate and answer search spaces are refused by name', (t) => {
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
    assert.throws(
      () => requireSearchable('', 'an empty answer text'),
      /empty or comment-only search space/,
      'an empty answer search space must be refused by name',
    );
    assert.throws(
      () =>
        requireSearchable('// only a comment\n', 'a comment-only answer text'),
      /empty or comment-only search space/,
      'a comment-only answer search space must be refused by name',
    );
    assert.throws(
      () => replaceOnce(MODULE_TEXT, '', 'x', 'the empty anchor mutant'),
      /the search anchor is empty/,
      'an empty mutation anchor must be refused by name',
    );
    const ownIndex = GATE_TEXT.indexOf(`'${SUITE_REL}':`);
    assert.ok(
      ownIndex > 0,
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}`,
    );
    const blockStart = GATE_TEXT.lastIndexOf(
      'Object.assign(SUITE_DIFF_REASONS, {',
      ownIndex,
    );
    assert.ok(
      blockStart > 0,
      `${GATE_REL} carries no appended Object.assign(SUITE_DIFF_REASONS, ...) block holding ${SUITE_REL}`,
    );
    const removed = GATE_TEXT.slice(0, blockStart);
    const failure = reddens(
      'a gate suite without this suite SUITE_DIFF_REASONS row',
      () => assertGateRow(removed, `the gate row for ${SUITE_REL}`),
      [SUITE_REL, GATE_REL],
    );
    const gate = readGateReasons(GATE_TEXT);
    t.diagnostic(
      `gate row: ${GATE_REL} carries ${String(gate.rowCount)} SUITE_DIFF_REASONS rows (${String(gate.literalRows)} literal, ${String(gate.assignedRows)} assigned) with ${SUITE_REL} appended after ${PREVIOUS_SUITE_REL}; removed-row mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('no test title, assertion or annotation of this suite claims a live surface, and every title the suite declares is scanned', (t) => {
    const code = maskStringLiterals(SUITE_TEXT);
    const titles = [
      ...SUITE_TEXT.matchAll(/^[ \t]*it\(\s*'((?:\\'|[^'])*)'/gm),
    ].map((match) => match[1] ?? '');
    const calls = [...code.matchAll(/^[ \t]*it\s*\(/gm)].length;
    assert.ok(
      calls > 0,
      `${SUITE_REL}: the suite declares zero it(...) calls, so the title scan would pass over nothing and an empty search space is refused rather than passed over`,
    );
    assert.equal(
      titles.length,
      calls,
      `${SUITE_REL}: the suite declares ${String(calls)} it(...) call(s) and ${String(titles.length)} readable title(s), so every title is scanned`,
    );
    for (const [what, parts] of LIVE_CLAIM_NEEDLES) {
      const needle = parts.join('');
      const claimed = titles.filter((title) => title.includes(needle));
      assert.deepEqual(
        claimed,
        [],
        `${SUITE_REL}: the test title(s) ${JSON.stringify(claimed)} claim ${what} (${JSON.stringify(needle)}), where this suite reads committed text only and every refusal names the block and the reason word`,
      );
    }
    assert.ok(
      maskStringLiterals(READERS_TEXT).trim() !== '',
      `${READERS_REL}: the readers this suite imports carry no code, so the import itself would rest on nothing`,
    );
    t.diagnostic(
      `own text: ${String(titles.length)} test title(s) scanned over ${String(LIVE_CLAIM_NEEDLES.length)} claim needle(s), none claimed; ${READERS_REL} read through maskStringLiterals and readGateReasons only`,
    );
  });
});

// -------------------------------------------------- the read-only seal ----

describe('the read-only seal', () => {
  it('every real file this suite read is byte-identical by sha256 at the end', (t) => {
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
    const described = [...WORKING_FILES.entries()]
      .map(([rel, digest]) => `${rel} sha256 ${digest.slice(0, 12)}`)
      .join(', ');
    t.diagnostic(
      `seal: ${String(WORKING_FILES.size)} file(s) byte-identical — ${described}`,
    );
  });
});
