// M081 T003 — the SC2 proof over committed text: the record's field list and the join's input list
// are one published list (E6), the join reads nothing but the record it is handed (E7), the record
// writer and the record carry no new page-side instrumentation (E9), the join answers deep-equal
// twice over the same record and touches no forbidden host member (E8) and an empty or
// missing-field record is answered without invention (E10).
//
// Everything below is read as committed text or as the committed record through the pure readers of
// `scripts/defer-payload-readers.mjs` (`maskStringLiterals` for the token scans and
// `readGateReasons` for the gate row), and the join is evaluated from its committed text in bare
// `node:vm` contexts. Nothing is opened, started, installed or written; the last test proves every
// real file this suite read is byte-identical by sha256 at the end.
//
// The record `research/raw/m081-defer-payload-record.json` is written by its own armed writer in
// `scripts/defer-payload-cost.test.mjs` behind `M081_CAPTURE=1`; this suite only reads it and scans
// the writer's committed text for instrumentation. The join `extension/defer-payload-cost.js` is
// read as its committed text and never edited here.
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

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/defer-payload-record-shape.test.mjs';
const MODULE_REL = 'extension/defer-payload-cost.js';
const RECORD_REL = 'research/raw/m081-defer-payload-record.json';
const WRITER_REL = 'scripts/defer-payload-cost.test.mjs';
const GATE_REL = 'scripts/gate-integrity.test.mjs';

const CONTRACT_DEFER_FIELDS = [
  'type',
  'state',
  'incrementalHydrationState',
  'hasErrorBlock',
  'loadingBlock',
  'placeholderBlock',
  'triggers',
  'hostNode',
  'rootNodes',
];
const CONTRACT_RESOURCE_FIELDS = [
  'name',
  'initiatorType',
  'startTime',
  'duration',
  'transferSize',
  'responseStatus',
];
const CONTRACT_PAIRING_FIELDS = [
  'observation',
  'pairs',
  'blockId',
  'entryId',
  'completed',
];
const CONTRACT_STATES = ['answered', 'cannot-tell'];
const CONTRACT_REASONS = [
  'no-paired-entry',
  'block-not-loaded',
  'missing-or-non-numeric-size',
  'shared-entry-or-block',
  'record-unreadable',
];
const CONTRACT_LIMIT = 'observation-window-pairing-no-recorded-chunk-identity';

const TOP_LEVEL_RECORD_FIELDS = ['observation', 'blocks', 'resources', 'pairs'];
const ANSWER_KEYS = ['state', 'blocks', 'limit', 'reason', 'observed'];

const RECORD_TOP_KEYS = [
  'schema',
  'milestone',
  'task',
  'question',
  'capture',
  'observation',
  'blocks',
  'resources',
  'pairs',
  'labelledSample',
];
const CAPTURE_KEYS = [
  'command',
  'check',
  'records',
  'head',
  'armedBy',
  'reading',
];
const LABELLED_KEYS = ['label', 'blockId', 'entryId', 'statement'];
const OBSERVATION_KEYS = ['window'];
const WINDOW_KEYS = ['startTime', 'endTime'];
const PAIR_KEYS = ['blockId', 'entryId'];
const BLOCK_ROW_KEYS = ['blockId', ...CONTRACT_DEFER_FIELDS];
const RESOURCE_ROW_KEYS = ['entryId', 'completed', ...CONTRACT_RESOURCE_FIELDS];

const ARMED_FLAG = 'M081_CAPTURE=1';
const ARMED_COMMAND = `${ARMED_FLAG} node --test ${WRITER_REL}`;
const CHECK_COMMAND = `node --test ${WRITER_REL}`;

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

/** @template T @param {T} value @returns {T} */
function deepFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return value;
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

/**
 * The first place two values differ, named as `path: before -> after`.
 * @param {any} before
 * @param {any} after
 * @param {string} at
 * @returns {string}
 */
function firstDifference(before, after, at) {
  if (Array.isArray(before) && Array.isArray(after)) {
    const common = Math.min(before.length, after.length);
    for (let index = 0; index < common; index += 1) {
      const found = firstDifference(
        before[index],
        after[index],
        `${at}[${String(index)}]`,
      );
      if (found !== '') return found;
    }
    if (before.length !== after.length) {
      return `${at}: before ${String(before.length)} item(s), after ${String(after.length)} item(s)`;
    }
    return '';
  }
  if (isObject(before) && isObject(after)) {
    const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])];
    for (const key of keys) {
      const found = firstDifference(
        before[key],
        after[key],
        at === '' ? key : `${at}.${key}`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (JSON.stringify(before) === JSON.stringify(after)) return '';
  return `${at === '' ? '(root)' : at}: before ${JSON.stringify(before)}, after ${JSON.stringify(after)}`;
}

/**
 * The field names that differ between two lists, each side in its own order.
 * @param {string[]} actual
 * @param {string[]} expected
 * @returns {{ extra: string[], missing: string[] }}
 */
function listDiff(actual, expected) {
  return {
    extra: actual.filter((entry) => !expected.includes(entry)),
    missing: expected.filter((entry) => !actual.includes(entry)),
  };
}

/**
 * A field-list refusal that always names the differing field(s) and both lists.
 * @param {string} what
 * @param {string[]} actual
 * @param {string[]} expected
 * @returns {string}
 */
function listDifferenceText(what, actual, expected) {
  const { extra, missing } = listDiff(actual, expected);
  return `${what}: field(s) ${JSON.stringify([...extra, ...missing])} differ — one list is ${JSON.stringify(actual)} and the other list is ${JSON.stringify(expected)} (field(s) outside the list: ${JSON.stringify(extra)}, field(s) missing from the list: ${JSON.stringify(missing)})`;
}

/**
 * Assert one list equals another, naming the differing field(s) and both lists on refusal.
 * @param {string[]} actual
 * @param {string[]} expected
 * @param {string} what
 * @param {string} listName
 */
function assertFieldListEquals(actual, expected, what, listName) {
  assert.ok(
    Array.isArray(actual) && Array.isArray(expected),
    `${what}: ${listName} is not a list on both sides (reads ${JSON.stringify(actual)} and ${JSON.stringify(expected)})`,
  );
  assert.ok(
    actual.length > 0 && expected.length > 0,
    `${what}: ${listName} carries zero names on one side (${JSON.stringify(actual)} against ${JSON.stringify(expected)}), and an empty list is refused rather than walked`,
  );
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    assert.fail(listDifferenceText(`${what} (${listName})`, actual, expected));
  }
}

/**
 * Assert one row's key list equals the published list, naming the extra or missing field and both
 * lists on refusal.
 * @param {string[]} actual
 * @param {string[]} expected
 * @param {string} what
 * @param {string} listName
 */
function assertKeysEqual(actual, expected, what, listName) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    assert.fail(listDifferenceText(`${what} (${listName})`, actual, expected));
  }
}

// ------------------------------------------------------- the committed texts ----

const MODULE_TEXT = readWorking(MODULE_REL);
const RECORD_TEXT = readWorking(RECORD_REL);
const WRITER_TEXT = readWorking(WRITER_REL);
const GATE_TEXT = readWorking(GATE_REL);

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
 * @returns {{ join: (record: any) => any, DEFER_FIELDS: string[], RESOURCE_FIELDS: string[], PAIRING_FIELDS: string[], STATES: string[], REASONS: string[], LIMIT: string }}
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
  return {
    join: context.deferPayloadCost,
    DEFER_FIELDS: host(context.DEFER_FIELDS),
    RESOURCE_FIELDS: host(context.RESOURCE_FIELDS),
    PAIRING_FIELDS: host(context.PAIRING_FIELDS),
    STATES: host(context.STATES),
    REASONS: host(context.REASONS),
    LIMIT: context.LIMIT,
  };
}

/** @param {string} source @param {any} record @returns {any} */
function joinOver(source, record) {
  const context = evaluateContext(source);
  assert.equal(
    typeof context.deferPayloadCost,
    'function',
    `${MODULE_REL} publishes no deferPayloadCost function`,
  );
  return host(context.deferPayloadCost(record));
}

// --------------------------------------------- E6: the one published list ----

/**
 * Assert the record's own field names and the join's published lists are one list: a block row
 * carries `blockId` plus exactly the nine DEFER_FIELDS, a resource row `entryId`, `completed` plus
 * exactly the six RESOURCE_FIELDS, a pair exactly `blockId` and `entryId`, the observation the
 * window's `startTime` and `endTime`, and every published list equals the record's own names.
 * @param {Record<string, any>} record
 * @param {{ DEFER_FIELDS: string[], RESOURCE_FIELDS: string[], PAIRING_FIELDS: string[], STATES: string[], REASONS: string[], LIMIT: string }} published
 * @param {string} label
 */
function assertOneFieldList(record, published, label) {
  assert.ok(isObject(record), `${label}: the record is not an object`);
  assert.ok(
    Array.isArray(record.blocks) && record.blocks.length > 0,
    `${label}: ${RECORD_REL} carries zero block rows, and an empty search space is refused rather than walked`,
  );
  assert.ok(
    Array.isArray(record.resources) && record.resources.length > 0,
    `${label}: ${RECORD_REL} carries zero resource rows, and an empty search space is refused rather than walked`,
  );
  assert.ok(
    Array.isArray(record.pairs) && record.pairs.length > 0,
    `${label}: ${RECORD_REL} carries zero pair rows, and an empty search space is refused rather than walked`,
  );

  assertFieldListEquals(
    published.DEFER_FIELDS,
    CONTRACT_DEFER_FIELDS,
    `${label}: the join's published list`,
    'DEFER_FIELDS',
  );
  assertFieldListEquals(
    published.RESOURCE_FIELDS,
    CONTRACT_RESOURCE_FIELDS,
    `${label}: the join's published list`,
    'RESOURCE_FIELDS',
  );
  assertFieldListEquals(
    published.PAIRING_FIELDS,
    CONTRACT_PAIRING_FIELDS,
    `${label}: the join's published list`,
    'PAIRING_FIELDS',
  );
  assertFieldListEquals(
    published.STATES,
    CONTRACT_STATES,
    `${label}: the join's published closed list`,
    'STATES',
  );
  assertFieldListEquals(
    published.REASONS,
    CONTRACT_REASONS,
    `${label}: the join's published closed list`,
    'REASONS',
  );
  assert.equal(
    published.LIMIT,
    CONTRACT_LIMIT,
    `${label}: the join's published LIMIT is ${JSON.stringify(published.LIMIT)}, where ${JSON.stringify(CONTRACT_LIMIT)} is expected`,
  );

  const expectedBlockKeys = ['blockId', ...published.DEFER_FIELDS];
  const expectedResourceKeys = [
    'entryId',
    'completed',
    ...published.RESOURCE_FIELDS,
  ];
  for (const block of record.blocks) {
    assertKeysEqual(
      Object.keys(block),
      expectedBlockKeys,
      `${label}: ${RECORD_REL} block row ${JSON.stringify(block.blockId)} carries keys`,
      'DEFER_FIELDS',
    );
  }
  for (const resource of record.resources) {
    assertKeysEqual(
      Object.keys(resource),
      expectedResourceKeys,
      `${label}: ${RECORD_REL} resource row ${JSON.stringify(resource.entryId)} carries keys`,
      'RESOURCE_FIELDS',
    );
  }
  for (const pair of record.pairs) {
    assertKeysEqual(
      Object.keys(pair),
      PAIR_KEYS,
      `${label}: ${RECORD_REL} pair row ${JSON.stringify(pair.blockId)} carries keys`,
      'PAIRING_FIELDS',
    );
  }
  assertKeysEqual(
    Object.keys(record.observation),
    OBSERVATION_KEYS,
    `${label}: ${RECORD_REL} observation carries keys`,
    'PAIRING_FIELDS',
  );
  assertKeysEqual(
    Object.keys(record.observation.window),
    WINDOW_KEYS,
    `${label}: ${RECORD_REL} observation window carries keys`,
    'PAIRING_FIELDS',
  );

  const recordBlockFields = Object.keys(record.blocks[0]).filter(
    (key) => key !== 'blockId',
  );
  assertFieldListEquals(
    recordBlockFields,
    published.DEFER_FIELDS,
    `${label}: ${RECORD_REL} block field names against the join's published list`,
    'DEFER_FIELDS',
  );
  const recordResourceFields = Object.keys(record.resources[0]).filter(
    (key) => key !== 'entryId' && key !== 'completed',
  );
  assertFieldListEquals(
    recordResourceFields,
    published.RESOURCE_FIELDS,
    `${label}: ${RECORD_REL} resource field names against the join's published list`,
    'RESOURCE_FIELDS',
  );
  for (const block of record.blocks) {
    const fields = Object.keys(block).filter((key) => key !== 'blockId');
    assertFieldListEquals(
      fields,
      recordBlockFields,
      `${label}: ${RECORD_REL} block row ${JSON.stringify(block.blockId)} field names against the first block row`,
      'DEFER_FIELDS',
    );
  }
  for (const resource of record.resources) {
    const fields = Object.keys(resource).filter(
      (key) => key !== 'entryId' && key !== 'completed',
    );
    assertFieldListEquals(
      fields,
      recordResourceFields,
      `${label}: ${RECORD_REL} resource row ${JSON.stringify(resource.entryId)} field names against the first resource row`,
      'RESOURCE_FIELDS',
    );
  }

  const derivedPairing = [
    'observation',
    'pairs',
    ...Object.keys(record.pairs[0]),
    ...Object.keys(record.resources[0]).filter((key) => key === 'completed'),
  ];
  assertFieldListEquals(
    derivedPairing,
    published.PAIRING_FIELDS,
    `${label}: ${RECORD_REL} pairing field names against the join's published list`,
    'PAIRING_FIELDS',
  );
}

/**
 * The top-level keys the join reads, observed through a proxy that records every string property
 * read and refuses to pass over an empty read log.
 * @param {string} source
 * @param {Record<string, any>} record
 * @param {string} label
 * @returns {{ keys: string[], answer: any }}
 */
function topLevelKeysRead(source, record, label) {
  /** @type {string[]} */
  const reads = [];
  const proxy = new Proxy(record, {
    get(target, property, receiver) {
      if (typeof property === 'string') reads.push(property);
      return Reflect.get(target, property, receiver);
    },
  });
  const context = evaluateContext(source);
  const answer = host(context.deferPayloadCost(proxy));
  if (reads.length === 0) {
    throw new Error(
      `${label}: the read log is empty, so the top-level read scan examined nothing and an empty search space is refused rather than passed over`,
    );
  }
  const keys = [...new Set(reads)];
  const outside = keys.filter((key) => !TOP_LEVEL_RECORD_FIELDS.includes(key));
  if (outside.length > 0) {
    assert.fail(
      `${label}: ${MODULE_REL} read top-level record field(s) ${JSON.stringify(outside)} outside ${JSON.stringify(TOP_LEVEL_RECORD_FIELDS)} — the top-level fields read were ${JSON.stringify(keys)}`,
    );
  }
  return { keys, answer };
}

// --------------------------------------------- E7: the join purity scan ----

/** @type {Array<[string, string]>} */
const JOIN_FORBIDDEN_IDENTIFIERS = [
  ['document', 'DOM'],
  ['window', 'page global'],
  ['ng', 'page global'],
  ['performance', 'page global'],
  ['navigator', 'page global'],
  ['location', 'page global'],
  ['localStorage', 'page global'],
  ['sessionStorage', 'page global'],
  ['chrome', 'extension API'],
  ['Date', 'clock'],
  ['Intl', 'locale API'],
  ['setTimeout', 'timer'],
  ['setInterval', 'timer'],
  ['setImmediate', 'timer'],
  ['clearTimeout', 'timer'],
  ['clearInterval', 'timer'],
  ['clearImmediate', 'timer'],
  ['requestAnimationFrame', 'timer'],
  ['queueMicrotask', 'timer'],
  ['URL', 'URL'],
  ['URLSearchParams', 'URL'],
  ['fetch', 'network'],
  ['XMLHttpRequest', 'network'],
  ['WebSocket', 'network'],
  ['EventSource', 'network'],
  ['require', 'Node require'],
  ['process', 'Node process'],
  ['eval', 'eval'],
  ['Function', 'Function constructor'],
  ['module', 'module'],
  ['exports', 'exports'],
  ['__dirname', 'path'],
  ['__filename', 'path'],
  ['readFileSync', 'file read'],
  ['writeFileSync', 'file write'],
  ['readdirSync', 'file read'],
  ['existsSync', 'file read'],
  ['otherRecord', 'second record'],
  ['secondRecord', 'second record'],
  ['records', 'second record'],
  ['sendMessage', 'message type'],
  ['onMessage', 'message type'],
  ['postMessage', 'message type'],
  ['createElement', 'DOM node'],
  ['appendChild', 'DOM node'],
  ['insertBefore', 'DOM node'],
  ['addEventListener', 'page listener'],
  ['dispatchEvent', 'page event'],
  ['defineProperty', 'monkey-patch'],
];

/**
 * Strip comments from a source text, keeping its string and template literal contents intact so a
 * URL or a path literal inside a string can be read. The join's committed text carries no regular
 * expression literal, so a line and block comment are all this has to walk past.
 * @param {string} source
 * @returns {string}
 */
function stripComments(source) {
  let out = '';
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === '/' && next === '/') {
      while (i < n && source[i] !== '\n') {
        out += ' ';
        i += 1;
      }
      continue;
    }
    if (ch === '/' && next === '*') {
      out += '  ';
      i += 2;
      while (i < n && !(source[i] === '*' && source[i + 1] === '/')) {
        out += source[i] === '\n' ? '\n' : ' ';
        i += 1;
      }
      if (i < n) {
        out += '  ';
        i += 2;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      out += ch;
      i += 1;
      while (i < n) {
        const c = source[i];
        out += c;
        i += 1;
        if (c === '\\') {
          if (i < n) {
            out += source[i];
            i += 1;
          }
          continue;
        }
        if (c === quote) break;
        if (c === '\n' && quote !== '`') break;
      }
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

/**
 * Scan the join's committed text for a DOM, page-global, extension-API, clock, URL, network,
 * process, require, timer, dynamic-import or second-record read: comments and literal contents are
 * blanked by `maskStringLiterals` so a token in a comment is a citation rather than a read, and the
 * remaining string literals are read back from the comment-stripped text for a URL or path.
 * @param {string} source
 * @param {string} file
 * @returns {string[]}
 */
function scanJoin(source, file) {
  const masked = maskStringLiterals(source);
  if (masked.trim() === '') {
    throw new Error(
      `${file}: the scan examined no code — the text is empty or comment-only, and an empty search space is refused rather than passed over`,
    );
  }
  const identifiers = new Set(masked.match(/[A-Za-z_$][A-Za-z0-9_$]*/g) ?? []);
  /** @type {string[]} */
  const findings = [];
  for (const [token, kind] of JOIN_FORBIDDEN_IDENTIFIERS) {
    if (identifiers.has(token)) {
      findings.push(`${file} reads ${token} (${kind})`);
    }
  }
  if (/\bimport\s*\(/.test(masked)) {
    findings.push(`${file} reads import( (dynamic import)`);
  }
  if (masked.includes('ɵgetControlFlowBlocks')) {
    findings.push(`${file} reads ɵgetControlFlowBlocks (page-side tap)`);
  }
  const ownGlobals = [...new Set(masked.match(/angularAi\w*/g) ?? [])];
  for (const name of ownGlobals) {
    if (name !== 'angularAiDeferPayloadCost') {
      findings.push(`${file} reads ${name} (another module's global)`);
    }
  }
  const stripped = stripComments(source);
  /** @type {string[]} */
  const literals = [];
  for (const match of stripped.matchAll(
    /'([^'\\]*(?:\\.[^'\\]*)*)'|"([^"\\]*(?:\\.[^"\\]*)*)"/g,
  )) {
    literals.push(match[1] ?? match[2] ?? '');
  }
  if (literals.length === 0) {
    throw new Error(
      `${file}: the literal scan examined no string literal, and an empty search space is refused rather than passed over`,
    );
  }
  for (const literal of literals) {
    if (
      /[a-z][a-z0-9+.-]*:\/\//i.test(literal) ||
      /[\\/]/.test(literal) ||
      /\.json\b/i.test(literal)
    ) {
      findings.push(
        `${file} carries URL or path literal ${JSON.stringify(literal)} (a URL or a second record path the join must not read)`,
      );
    }
  }
  return findings;
}

// -------------------------------------- E9: no page-side instrumentation ----

/** @type {Array<[string, string]>} */
const WRITER_INSTRUMENTATION_TOKENS = [
  ['ng', 'page global or defer-loader monkey-patch'],
  ['chrome', 'chrome member or mock'],
  ['document', 'DOM read or node'],
  ['performance', 'page global'],
  ['fetch', 'network read'],
  ['XMLHttpRequest', 'network read'],
  ['WebSocket', 'network read'],
  ['EventSource', 'network read'],
  ['require', 'Node require'],
  ['eval', 'eval'],
  ['createElement', 'DOM node'],
  ['appendChild', 'DOM node'],
  ['insertBefore', 'DOM node'],
  ['addEventListener', 'page listener'],
  ['dispatchEvent', 'page event'],
  ['postMessage', 'message type'],
  ['sendMessage', 'message type'],
  ['onMessage', 'message type'],
  ['messageType', 'message type'],
  ['defineProperty', 'monkey-patch'],
  ['manifest_version', 'manifest entry'],
  ['content_scripts', 'manifest entry'],
  ['web_accessible_resources', 'manifest entry'],
  ['host_permissions', 'manifest entry'],
  ['script', 'injected script'],
  ['injectedScript', 'injected script'],
  ['injectScript', 'injected script'],
  ['__ngContext__', 'page-side tap'],
];

/** @type {Array<[string, string]>} */
const WRITER_INSTRUMENTATION_LITERALS = [
  ['extension/manifest.json', 'manifest entry'],
  ['content_scripts', 'manifest entry'],
  ['manifest_version', 'manifest entry'],
  ['web_accessible_resources', 'manifest entry'],
  ['host_permissions', 'manifest entry'],
  ['node:http', 'network read'],
  ['node:https', 'network read'],
  ['node:net', 'network read'],
  ['node:dgram', 'network read'],
  ['axios', 'network read'],
  ['node-fetch', 'network read'],
];

const WRITER_ALLOWED_IMPORTS = [
  './defer-payload-readers.mjs',
  'node:assert/strict',
  'node:child_process',
  'node:crypto',
  'node:fs',
  'node:path',
  'node:test',
  'node:url',
  'node:vm',
];

const RECORD_INSTRUMENTATION_KEYS = new Set([
  'script',
  'scripts',
  'injectedScript',
  'injectScript',
  'injection',
  'tap',
  'patch',
  'monkeyPatch',
  'chrome',
  'manifest',
  'manifestEntry',
  'messageType',
  'messageTypes',
  'content_scripts',
  'manifest_version',
  'web_accessible_resources',
  'host_permissions',
]);

/**
 * Scan the record writer's committed text for page-side instrumentation: no monkey-patch of `ng`
 * or a defer loader, no injected script, no DOM node, no `chrome.*` member or mock, no manifest
 * entry, no message type and no network read. Comments and literal contents are blanked first so a
 * prohibited token quoted in a test fixture is a citation rather than an executed read, and the
 * literal patterns that name a new manifest entry or a network module are refused by name.
 * @param {string} source
 * @param {string} file
 * @returns {string[]}
 */
function scanWriter(source, file) {
  const masked = maskStringLiterals(source);
  if (masked.trim() === '') {
    throw new Error(
      `${file}: the writer scan examined no code — the text is empty or comment-only, and an empty search space is refused rather than passed over`,
    );
  }
  const identifiers = new Set(masked.match(/[A-Za-z_$][A-Za-z0-9_$]*/g) ?? []);
  /** @type {string[]} */
  const findings = [];
  for (const [token, kind] of WRITER_INSTRUMENTATION_TOKENS) {
    if (identifiers.has(token)) {
      findings.push(`${file} carries ${kind} token ${JSON.stringify(token)}`);
    }
  }
  if (masked.includes('ɵgetControlFlowBlocks')) {
    findings.push(
      `${file} carries page-side tap token ${JSON.stringify('ɵgetControlFlowBlocks')}`,
    );
  }
  for (const [literal, kind] of WRITER_INSTRUMENTATION_LITERALS) {
    if (source.includes(literal)) {
      findings.push(
        `${file} carries ${kind} literal ${JSON.stringify(literal)}`,
      );
    }
  }
  const specifiers = [...source.matchAll(/\bfrom\s+'([^']+)'/g)].map(
    (match) => match[1],
  );
  if (specifiers.length === 0) {
    throw new Error(
      `${file}: the import scan examined no import specifier, and an empty search space is refused rather than passed over`,
    );
  }
  for (const specifier of specifiers) {
    if (!WRITER_ALLOWED_IMPORTS.includes(specifier)) {
      findings.push(
        `${file} imports ${JSON.stringify(specifier)}, which is no allowed reader, git, filesystem, crypto or test module (a network module is a network read)`,
      );
    }
  }
  return findings;
}

/**
 * Assert one object's key list equals the declared list, naming the extra or missing field and
 * both lists on refusal.
 * @param {Record<string, any>} value
 * @param {string[]} expected
 * @param {string} what
 */
function assertRecordKeys(value, expected, what) {
  if (!isObject(value)) {
    assert.fail(`${what}: ${RECORD_REL} carries no object there`);
  }
  const actual = Object.keys(value);
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    assert.fail(listDifferenceText(`${what} carries keys`, actual, expected));
  }
}

/**
 * Assert the structural scan found no instrumentation in the record, naming every finding and the
 * record on refusal.
 * @param {Record<string, any>} record
 * @param {string} label
 */
function assertRecordClean(record, label) {
  const findings = scanRecord(record);
  assert.deepEqual(
    findings,
    [],
    `${label}: ${RECORD_REL} must carry no page-side instrumentation; findings ${JSON.stringify(findings)}`,
  );
}

/**
 * Scan the committed record structurally for page-side instrumentation: its top-level keys are the
 * record's own, capture and label blocks are the armed writer's own, every row carries exactly its
 * declared fields, and no key anywhere in the record names a script, manifest, message type, mock,
 * tap or patch.
 * @param {Record<string, any>} record
 * @returns {string[]}
 */
function scanRecord(record) {
  // The structural scan refuses a record that is not an object by returning the finding; the
  // caller below asserts the returned list is empty so a mutant reddens naming the field.
  /** @type {string[]} */
  const findings = [];
  if (!isObject(record)) {
    return [`${RECORD_REL} is not a record object`];
  }
  const top = Object.keys(record);
  if (JSON.stringify(top) !== JSON.stringify(RECORD_TOP_KEYS)) {
    findings.push(
      listDifferenceText(`${RECORD_REL} top-level keys`, top, RECORD_TOP_KEYS),
    );
  }
  assertRecordKeys(record.capture, CAPTURE_KEYS, `${RECORD_REL} capture`);
  for (const [field, expected] of [
    ['armedBy', ARMED_FLAG],
    ['command', ARMED_COMMAND],
    ['check', CHECK_COMMAND],
    ['records', RECORD_REL],
  ]) {
    if (record.capture?.[field] !== expected) {
      findings.push(
        `${RECORD_REL} capture.${field} is ${JSON.stringify(record.capture?.[field])}, where the armed writer states ${JSON.stringify(expected)}`,
      );
    }
  }
  if (!/^[0-9a-f]{40}$/.test(String(record.capture?.head))) {
    findings.push(
      `${RECORD_REL} capture.head is ${JSON.stringify(record.capture?.head)}, not the full commit the writer captured at`,
    );
  }
  assertRecordKeys(
    record.labelledSample,
    LABELLED_KEYS,
    `${RECORD_REL} labelledSample`,
  );
  assertRecordKeys(
    record.observation,
    OBSERVATION_KEYS,
    `${RECORD_REL} observation`,
  );
  assertRecordKeys(
    record.observation?.window,
    WINDOW_KEYS,
    `${RECORD_REL} observation.window`,
  );
  for (const block of record.blocks) {
    assertRecordKeys(
      block,
      BLOCK_ROW_KEYS,
      `${RECORD_REL} block row ${JSON.stringify(block.blockId)}`,
    );
  }
  for (const resource of record.resources) {
    assertRecordKeys(
      resource,
      RESOURCE_ROW_KEYS,
      `${RECORD_REL} resource row ${JSON.stringify(resource.entryId)}`,
    );
  }
  for (const pair of record.pairs) {
    assertRecordKeys(
      pair,
      PAIR_KEYS,
      `${RECORD_REL} pair row ${JSON.stringify(pair.blockId)}`,
    );
  }
  /** @param {any} value @param {string} at */
  const walk = (value, at) => {
    if (Array.isArray(value)) {
      value.forEach((entry, index) => walk(entry, `${at}[${String(index)}]`));
      return;
    }
    if (!isObject(value)) return;
    for (const key of Object.keys(value)) {
      if (RECORD_INSTRUMENTATION_KEYS.has(key)) {
        findings.push(
          `${RECORD_REL} carries instrumentation key ${JSON.stringify(key)} at ${at === '' ? key : `${at}.${key}`}`,
        );
      }
      walk(value[key], at === '' ? key : `${at}.${key}`);
    }
  };
  walk(record, '');
  return findings;
}

// ------------------------------------- E8: throw-on-touch host context ----

const HOST_GLOBALS = [
  'document',
  'window',
  'ng',
  'performance',
  'chrome',
  'Date',
  'Intl',
  'fetch',
  'XMLHttpRequest',
  'WebSocket',
  'EventSource',
  'navigator',
  'location',
  'localStorage',
  'sessionStorage',
  'setTimeout',
  'setInterval',
  'requestAnimationFrame',
  'clearTimeout',
  'clearInterval',
  'process',
  'require',
  'URL',
  'URLSearchParams',
];

/**
 * A global that throws when it is read, called or constructed, naming itself in the error and
 * recording the touch so a test can assert none was reached.
 * @param {string} name
 * @param {string[]} touched
 */
function tripwire(name, touched) {
  const reached = () => {
    touched.push(name);
    throw new Error('the module reached for ' + name);
  };
  return new Proxy(function tripwire() {}, {
    get: reached,
    set: reached,
    has: reached,
    apply: reached,
    construct: reached,
    ownKeys: reached,
    getOwnPropertyDescriptor: reached,
  });
}

/** @param {string[]} touched */
function armedTrapsContext(touched) {
  const sandbox = {};
  for (const name of HOST_GLOBALS) sandbox[name] = tripwire(name, touched);
  return createContext(sandbox);
}

/**
 * Evaluate the join from its committed text inside a context where every forbidden host member is
 * a throw-on-touch trap, call it twice over the same record and return both answers and the
 * touches recorded.
 * @param {string} source
 * @param {any} record
 * @returns {{ first: any, second: any, touched: string[] }}
 */
function guardedRun(source, record) {
  const touched = [];
  const sandbox = { __record: record };
  for (const name of HOST_GLOBALS) sandbox[name] = tripwire(name, touched);
  const context = createContext(sandbox);
  runInContext(source, context, { filename: MODULE_REL });
  const join = context.deferPayloadCost;
  assert.equal(
    typeof join,
    'function',
    `${MODULE_REL} publishes no deferPayloadCost function in a throw-on-touch host context`,
  );
  const first = host(join(sandbox.__record));
  const second = host(join(sandbox.__record));
  return { first, second, touched };
}

/**
 * Assert the join answers deep-equal twice in the same block order over one record, writes nothing
 * into the record (compared by a deep clone taken before the calls) and touches no forbidden host
 * member.
 * @param {string} source
 * @param {Record<string, any>} record
 * @param {string} label
 */
function assertIdempotent(source, record, label) {
  const snapshotText = JSON.stringify(record);
  const cloneBefore = clone(record);
  let run;
  try {
    run = guardedRun(source, record);
  } catch (error) {
    assert.fail(
      `${label}: ${MODULE_REL} threw while evaluated in a throw-on-touch host context: ${error?.message ?? String(error)}`,
    );
  }
  const { first, second, touched } = run;
  assert.deepEqual(
    touched,
    [],
    `${label}: ${MODULE_REL} touched forbidden host member(s) ${JSON.stringify(touched)}`,
  );
  assert.deepEqual(
    second,
    first,
    `${label}: ${MODULE_REL} answered differently on a second reading of the same record — first ${JSON.stringify(first)}, second ${JSON.stringify(second)}`,
  );
  assert.deepEqual(
    Object.keys(first),
    ANSWER_KEYS,
    `${label}: ${MODULE_REL} answer keys are ${JSON.stringify(Object.keys(first))}`,
  );
  const recordOrder = record.blocks.map((block) => block.blockId);
  const rowOrder = first.blocks.map((row) => row.id);
  assert.deepEqual(
    rowOrder,
    recordOrder,
    `${label}: ${MODULE_REL} block row order ${JSON.stringify(rowOrder)} differs from the record's block order ${JSON.stringify(recordOrder)}`,
  );
  const difference = firstDifference(cloneBefore, record, '');
  if (difference !== '' || JSON.stringify(record) !== snapshotText) {
    const at = difference === '' ? 'key order' : difference;
    assert.fail(
      `${label}: ${MODULE_REL} wrote into the record it was handed at ${at} — the record now ${JSON.stringify(record)}`,
    );
  }
  const fresh = guardedRun(source, record);
  assert.deepEqual(
    fresh.first,
    first,
    `${label}: ${MODULE_REL} answered differently in a fresh throw-on-touch host context — first ${JSON.stringify(first)}, fresh ${JSON.stringify(fresh.first)}`,
  );
  const frozen = guardedRun(source, deepFreeze(clone(record)));
  assert.deepEqual(
    frozen.first,
    first,
    `${label}: ${MODULE_REL} answered differently over a frozen record`,
  );
}

// --------------------------------------------------------------- E6 tests ----

describe('E6 the record and join input list are one published list', () => {
  it('E6 the record block rows, resource rows, pairs and observation carry exactly the join’s published DEFER_FIELDS, RESOURCE_FIELDS and PAIRING_FIELDS', (t) => {
    const record = recorded();
    const published = publishedOf(MODULE_TEXT);
    const label = `the record ${RECORD_REL} against the join ${MODULE_REL}`;
    assertOneFieldList(record, published, label);
    t.diagnostic(
      `E6 list: DEFER_FIELDS ${String(published.DEFER_FIELDS.length)}, RESOURCE_FIELDS ${String(published.RESOURCE_FIELDS.length)}, PAIRING_FIELDS ${String(published.PAIRING_FIELDS.length)}; record blocks ${String(record.blocks.length)}, resources ${String(record.resources.length)}, pairs ${String(record.pairs.length)}`,
    );

    const blockPublished = published.DEFER_FIELDS;
    const extraBlock = clone(record);
    extraBlock.blocks[0].extraField = 'probe';
    const extraFailure = reddens(
      'a block row carrying an extra field',
      () => assertOneFieldList(extraBlock, published, label),
      [
        'extraField',
        'DEFER_FIELDS',
        JSON.stringify(['blockId', ...blockPublished]),
        JSON.stringify(Object.keys(extraBlock.blocks[0])),
      ],
    );
    t.diagnostic(
      `E6 extra-field mutant red: ${extraFailure.message.split('\n')[0]}`,
    );

    const missingBlock = clone(record);
    delete missingBlock.blocks[1].triggers;
    const missingFailure = reddens(
      'a block row missing a declared field',
      () => assertOneFieldList(missingBlock, published, label),
      [
        'triggers',
        'DEFER_FIELDS',
        JSON.stringify(['blockId', ...blockPublished]),
        JSON.stringify(Object.keys(missingBlock.blocks[1])),
      ],
    );
    t.diagnostic(
      `E6 missing-field mutant red: ${missingFailure.message.split('\n')[0]}`,
    );

    const extraSource = replaceOnce(
      MODULE_TEXT,
      "    'triggers',\n    'hostNode',",
      "    'triggers',\n    'extraField',\n    'hostNode',",
      'the join DEFER_FIELDS extra-field mutant',
    );
    const extraPublished = publishedOf(extraSource);
    const joinExtraFailure = reddens(
      'a join published list carrying an extra field',
      () => assertOneFieldList(record, extraPublished, label),
      [
        'extraField',
        'DEFER_FIELDS',
        JSON.stringify(extraPublished.DEFER_FIELDS),
        JSON.stringify(CONTRACT_DEFER_FIELDS),
      ],
    );
    t.diagnostic(
      `E6 join-extra mutant red: ${joinExtraFailure.message.split('\n')[0]}`,
    );

    const droppedSource = replaceOnce(
      MODULE_TEXT,
      "    'hostNode',\n    'rootNodes',",
      "    'rootNodes',",
      'the join DEFER_FIELDS dropped-field mutant',
    );
    const droppedPublished = publishedOf(droppedSource);
    const joinDroppedFailure = reddens(
      'a join published list missing a field',
      () => assertOneFieldList(record, droppedPublished, label),
      [
        'hostNode',
        'DEFER_FIELDS',
        JSON.stringify(droppedPublished.DEFER_FIELDS),
        JSON.stringify(CONTRACT_DEFER_FIELDS),
      ],
    );
    t.diagnostic(
      `E6 join-dropped mutant red: ${joinDroppedFailure.message.split('\n')[0]}`,
    );

    const resourceSource = replaceOnce(
      MODULE_TEXT,
      "    'responseStatus',\n  ]);",
      "    'responseStatus',\n    'extraResource',\n  ]);",
      'the join RESOURCE_FIELDS extra-field mutant',
    );
    const resourcePublished = publishedOf(resourceSource);
    const resourceFailure = reddens(
      'a join RESOURCE_FIELDS list carrying an extra field',
      () => assertOneFieldList(record, resourcePublished, label),
      [
        'extraResource',
        'RESOURCE_FIELDS',
        JSON.stringify(resourcePublished.RESOURCE_FIELDS),
        JSON.stringify(CONTRACT_RESOURCE_FIELDS),
      ],
    );
    t.diagnostic(
      `E6 resource mutant red: ${resourceFailure.message.split('\n')[0]}`,
    );

    const pairingSource = replaceOnce(
      MODULE_TEXT,
      "    'entryId',\n    'completed',\n  ]);",
      "    'entryId',\n    'done',\n  ]);",
      'the join PAIRING_FIELDS renamed-field mutant',
    );
    const pairingPublished = publishedOf(pairingSource);
    const pairingFailure = reddens(
      'a join PAIRING_FIELDS list naming another field',
      () => assertOneFieldList(record, pairingPublished, label),
      [
        'done',
        'completed',
        'PAIRING_FIELDS',
        JSON.stringify(pairingPublished.PAIRING_FIELDS),
        JSON.stringify(CONTRACT_PAIRING_FIELDS),
      ],
    );
    t.diagnostic(
      `E6 pairing mutant red: ${pairingFailure.message.split('\n')[0]}`,
    );
  });

  it('E6 the join reads no top-level record field outside observation, blocks, resources and pairs, and a mutant reading one reddens naming the field and both lists', (t) => {
    const record = recorded();
    const label = `the join ${MODULE_REL} over ${RECORD_REL}`;
    const read = topLevelKeysRead(MODULE_TEXT, clone(record), label);
    for (const field of TOP_LEVEL_RECORD_FIELDS) {
      assert.ok(
        read.keys.includes(field),
        `${label}: the join read ${JSON.stringify(read.keys)}, which omits the top-level field ${JSON.stringify(field)} it must read`,
      );
    }
    for (const metadata of [
      'schema',
      'milestone',
      'task',
      'question',
      'capture',
      'labelledSample',
    ]) {
      assert.equal(
        read.keys.includes(metadata),
        false,
        `${label}: the join read the record metadata field ${JSON.stringify(metadata)}, which is outside ${JSON.stringify(TOP_LEVEL_RECORD_FIELDS)}`,
      );
    }
    t.diagnostic(
      `E6 top-level reads: ${JSON.stringify(read.keys)} — only observation, blocks, resources and pairs`,
    );

    for (const field of ['capture', 'labelledSample']) {
      const mutated = replaceOnce(
        MODULE_TEXT,
        '    const observed = observedOf(record);\n    if (!readableRecord(record)) {',
        `    const observed = observedOf(record);\n    fieldOf(record, '${field}');\n    if (!readableRecord(record)) {`,
        `the join reading the top-level ${field} field mutant`,
      );
      const failure = reddens(
        `a join reading the top-level ${field} field`,
        () => topLevelKeysRead(mutated, clone(record), label),
        [field, JSON.stringify(TOP_LEVEL_RECORD_FIELDS), MODULE_REL],
      );
      t.diagnostic(
        `E6 top-level ${field} mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
  });
});

// --------------------------------------------------------------- E7 tests ----

describe('E7 the join reads only the record it is handed', () => {
  it('E7 the join’s committed text names no DOM, page global, chrome member, clock, URL, network, process, require, timer, dynamic import or second-record path', (t) => {
    const findings = scanJoin(MODULE_TEXT, MODULE_REL);
    assert.deepEqual(
      findings,
      [],
      `${MODULE_REL} must name no forbidden read or URL or path literal`,
    );
    assert.throws(
      () => scanJoin('', MODULE_REL),
      /examined no code/,
      'an empty search space must be refused by name',
    );
    assert.throws(
      () => scanJoin('// only a comment\n', MODULE_REL),
      /examined no code/,
      'a comment-only search space must be refused by name',
    );
    t.diagnostic(
      `E7 scan: ${MODULE_REL} clean over ${String(JOIN_FORBIDDEN_IDENTIFIERS.length)} forbidden identifiers, import( and URL/path literals`,
    );
  });

  it('E7 a mutant adding any forbidden read, timer, URL literal or second-record path to the join reddens naming the token and the file', (t) => {
    const anchor = '  globalThis.angularAiDeferPayloadCost = deferPayloadCost;';
    const cases = [
      ['document', 'const probe = document.title;'],
      ['window', 'const probe = window.location.href;'],
      ['ng', 'const probe = ng.getComponent(null);'],
      ['performance', 'const probe = performance.now();'],
      ['chrome', "const probe = chrome.runtime.getURL('x');"],
      ['Date', 'const probe = Date.now();'],
      ['Intl', "const probe = new Intl.NumberFormat('en-US');"],
      ['fetch', "const probe = fetch('http://localhost/');"],
      ['XMLHttpRequest', 'const probe = new XMLHttpRequest();'],
      ['WebSocket', "const probe = new WebSocket('ws://localhost/');"],
      ['EventSource', "const probe = new EventSource('http://localhost/');"],
      ['require', "const probe = require('node:fs');"],
      ['process', 'const probe = process.env.HOME;'],
      ['setTimeout', 'const probe = setTimeout(function () {}, 0);'],
      ['setInterval', 'const probe = setInterval(function () {}, 0);'],
      [
        'requestAnimationFrame',
        'const probe = requestAnimationFrame(function () {});',
      ],
      ['URL', "const probe = new URL('http://localhost/');"],
      ['URLSearchParams', "const probe = new URLSearchParams('a=1');"],
      ['navigator', 'const probe = navigator.userAgent;'],
      ['location', 'const probe = location.href;'],
      ['localStorage', "const probe = localStorage.getItem('x');"],
      ['sessionStorage', "const probe = sessionStorage.getItem('x');"],
      ['import(', "const probe = import('node:fs');"],
      ['eval', 'const probe = eval("1");'],
      ['Function', 'const probe = Function("return 1")();'],
      ['otherRecord', 'const probe = otherRecord;'],
    ];
    for (const [token, statement] of cases) {
      const mutated = replaceOnce(
        MODULE_TEXT,
        anchor,
        `  ${statement}\n${anchor}`,
        `the ${token} read mutant`,
      );
      const findings = scanJoin(mutated, MODULE_REL);
      assert.ok(
        findings.length > 0,
        `${token} mutant must redden the scan, and it examined the mutated text clean`,
      );
      assert.ok(
        findings.some(
          (finding) => finding.includes(token) && finding.includes(MODULE_REL),
        ),
        `the ${token} mutant must redden naming the token and ${MODULE_REL}; it produced ${JSON.stringify(findings)}`,
      );
    }
    const literalCases = [
      [
        'https://localhost/other-record',
        "const probe = 'https://localhost/other-record';",
      ],
      [
        'research/raw/m081-defer-payload-cost-inputs.json',
        "const probe = 'research/raw/m081-defer-payload-cost-inputs.json';",
      ],
    ];
    for (const [needle, statement] of literalCases) {
      const mutated = replaceOnce(
        MODULE_TEXT,
        anchor,
        `  ${statement}\n${anchor}`,
        `the ${needle} literal mutant`,
      );
      const findings = scanJoin(mutated, MODULE_REL);
      assert.ok(
        findings.some(
          (finding) => finding.includes(needle) && finding.includes(MODULE_REL),
        ),
        `the ${needle} literal mutant must redden naming the literal and ${MODULE_REL}; it produced ${JSON.stringify(findings)}`,
      );
    }
    t.diagnostic(
      `E7 mutants: ${String(cases.length + literalCases.length)} in-memory mutations reddened naming the token or literal and ${MODULE_REL}`,
    );
  });
});

// --------------------------------------------------------------- E9 tests ----

describe('E9 no new page-side instrumentation', () => {
  it('E9 the record writer and the record carry no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read, and the record is the armed writer’s own', (t) => {
    const findings = scanWriter(WRITER_TEXT, WRITER_REL);
    assert.deepEqual(
      findings,
      [],
      `${WRITER_REL} must carry no page-side instrumentation`,
    );
    assert.throws(
      () => scanWriter('', WRITER_REL),
      /examined no code/,
      'an empty writer search space must be refused by name',
    );
    assert.throws(
      () => scanWriter('// only a comment\n', WRITER_REL),
      /examined no code/,
      'a comment-only writer search space must be refused by name',
    );

    const record = recorded();
    assertRecordClean(record, 'the committed record');
    assert.equal(
      record.capture.armedBy,
      ARMED_FLAG,
      `${RECORD_REL} capture.armedBy is ${JSON.stringify(record.capture.armedBy)}, where the armed writer states ${JSON.stringify(ARMED_FLAG)}`,
    );
    assert.equal(
      record.capture.command,
      ARMED_COMMAND,
      `${RECORD_REL} capture.command is ${JSON.stringify(record.capture.command)}, where the armed writer command is ${JSON.stringify(ARMED_COMMAND)}`,
    );
    assert.equal(
      record.capture.check,
      CHECK_COMMAND,
      `${RECORD_REL} capture.check is ${JSON.stringify(record.capture.check)}, where the unarmed check is ${JSON.stringify(CHECK_COMMAND)}`,
    );
    assert.equal(
      record.capture.records,
      RECORD_REL,
      `${RECORD_REL} capture.records is ${JSON.stringify(record.capture.records)}, where this record is the one file the writer writes`,
    );
    assert.match(
      String(record.capture.head),
      /^[0-9a-f]{40}$/,
      `${RECORD_REL} capture.head is ${JSON.stringify(record.capture.head)}, not the full commit the writer captured at`,
    );
    const maskedWriter = maskStringLiterals(WRITER_TEXT);
    const writes = [...maskedWriter.matchAll(/\bwriteFileSync\s*\(/g)].length;
    assert.equal(
      writes,
      1,
      `${WRITER_REL} carries ${String(writes)} writeFileSync call(s), where the armed writer writes the record once`,
    );
    t.diagnostic(
      `E9: ${WRITER_REL} clean (${String(WRITER_INSTRUMENTATION_TOKENS.length)} code tokens, ${String(WRITER_INSTRUMENTATION_LITERALS.length)} literal patterns, ${String(WRITER_ALLOWED_IMPORTS.length)} allowed imports); ${RECORD_REL} clean over ${String(Object.keys(record).length)} top-level keys; armed writer ${ARMED_FLAG} writes ${RECORD_REL} once`,
    );
  });

  it('E9 a mutant adding a tap, patch, injected script, DOM node, chrome mock, manifest entry, message type or network read reddens naming the token and the file', (t) => {
    const anchor = 'const SELF_PATH = fileURLToPath(import.meta.url);';
    const codeCases = [
      ['ng', 'const probe = ng.ɵgetControlFlowBlocks;'],
      ['document', "const probe = document.createElement('script');"],
      ['chrome', "const probe = chrome.runtime.getURL('x');"],
      ['performance', 'const probe = performance.now();'],
      ['fetch', "const probe = fetch('http://localhost/');"],
      ['XMLHttpRequest', 'const probe = new XMLHttpRequest();'],
      ['WebSocket', "const probe = new WebSocket('ws://localhost/');"],
      [
        'defineProperty',
        "Object.defineProperty(globalThis, 'probe', { value: 1 });",
      ],
      ['postMessage', 'const probe = postMessage;'],
      ['messageType', 'const probe = messageType;'],
      ['script', 'const probe = script;'],
    ];
    for (const [needle, statement] of codeCases) {
      const mutated = replaceOnce(
        WRITER_TEXT,
        anchor,
        `${statement}\n${anchor}`,
        `the writer ${needle} instrumentation mutant`,
      );
      const findings = scanWriter(mutated, WRITER_REL);
      assert.ok(
        findings.some(
          (finding) => finding.includes(needle) && finding.includes(WRITER_REL),
        ),
        `the writer ${needle} mutant must redden naming the token and ${WRITER_REL}; it produced ${JSON.stringify(findings)}`,
      );
    }
    const literalCases = [
      ['extension/manifest.json', "const probe = 'extension/manifest.json';"],
      ['content_scripts', "const probe = 'content_scripts';"],
    ];
    for (const [needle, statement] of literalCases) {
      const mutated = replaceOnce(
        WRITER_TEXT,
        anchor,
        `${statement}\n${anchor}`,
        `the writer ${needle} manifest-entry mutant`,
      );
      const findings = scanWriter(mutated, WRITER_REL);
      assert.ok(
        findings.some(
          (finding) => finding.includes(needle) && finding.includes(WRITER_REL),
        ),
        `the writer ${needle} literal mutant must redden naming the literal and ${WRITER_REL}; it produced ${JSON.stringify(findings)}`,
      );
    }
    const importMutant = replaceOnce(
      WRITER_TEXT,
      "import assert from 'node:assert/strict';",
      "import { request } from 'node:https';\nimport assert from 'node:assert/strict';",
      'the writer network-module mutant',
    );
    const importFindings = scanWriter(importMutant, WRITER_REL);
    assert.ok(
      importFindings.some(
        (finding) =>
          finding.includes('node:https') && finding.includes(WRITER_REL),
      ),
      `the writer network-module mutant must redden naming node:https and ${WRITER_REL}; it produced ${JSON.stringify(importFindings)}`,
    );

    const record = recorded();
    const recordCases = [
      [
        'messageType',
        'the record top-level messageType mutant',
        (copy) => {
          copy.messageType = 'M081';
          return copy;
        },
      ],
      [
        'script',
        'the record block-row script mutant',
        (copy) => {
          copy.blocks[0].script = 'injected';
          return copy;
        },
      ],
      [
        'armedBy',
        'the record capture.armedBy mutant',
        (copy) => {
          copy.capture.armedBy = 'hand';
          return copy;
        },
      ],
      [
        'manifest',
        'the record capture.manifest mutant',
        (copy) => {
          copy.capture.manifest = 'extension/manifest.json';
          return copy;
        },
      ],
    ];
    for (const [needle, what, mutate] of recordCases) {
      const failure = reddens(
        what,
        () => assertRecordClean(mutate(clone(record)), what),
        [needle, RECORD_REL],
      );
      t.diagnostic(`${what} red: ${failure.message.split('\n')[0]}`);
    }
    t.diagnostic(
      `E9 mutants: ${String(codeCases.length + literalCases.length + 1)} writer mutations and ${String(recordCases.length)} record mutations reddened naming the token, literal or field and the file`,
    );
  });
});

// --------------------------------------------------------------- E8 tests ----

describe('E8 the join answers deep-equal twice and touches no forbidden host member', () => {
  it('E8 the join answers deep-equal twice over the same record in the same block order, writes nothing into the record and touches no forbidden host member', (t) => {
    const touched = [];
    const armed = armedTrapsContext(touched);
    for (const name of HOST_GLOBALS) {
      assert.throws(
        () => runInContext(`${name}.toString()`, armed),
        new RegExp('reached for ' + name),
        `the throw-on-touch trap for ${name} is not armed, so a guarded pin could pass on a module that read it`,
      );
    }
    assert.deepEqual(
      [...new Set(touched)].sort(),
      [...HOST_GLOBALS].sort(),
      `the armed trap context touched ${JSON.stringify(touched)} where every forbidden host member is expected to throw when touched`,
    );

    const record = recorded();
    assertIdempotent(
      MODULE_TEXT,
      record,
      `the committed join ${MODULE_REL} over ${RECORD_REL}`,
    );
    const first = quarantinedAnswer();
    t.diagnostic(
      `E8: two readings deep-equal in the record block order ${JSON.stringify(record.blocks.map((block) => block.blockId))}, frozen record unchanged, ${String(HOST_GLOBALS.length)} throw-on-touch host members armed and none reached; answer state ${JSON.stringify(first.state)}`,
    );
  });

  it('E8 a mutant reader that writes into its input, re-orders rows, answers differently on a second call or touches a forbidden host member reddens naming the field, the second reading or the host member', (t) => {
    const record = recorded();
    const label = `the mutated join ${MODULE_REL} over ${RECORD_REL}`;

    const writesSource = replaceOnce(
      MODULE_TEXT,
      '  function deferPayloadCost(record) {\n    const observed = observedOf(record);',
      '  function deferPayloadCost(record) {\n    if (isObject(record)) record.extra = 1;\n    const observed = observedOf(record);',
      'the join writing into its input mutant',
    );
    const writesFailure = reddens(
      'a join that writes into its input',
      () => assertIdempotent(writesSource, clone(record), label),
      ['extra', MODULE_REL],
    );
    t.diagnostic(
      `E8 input-write mutant red: ${writesFailure.message.split('\n')[0]}`,
    );

    const reorderSource = replaceOnce(
      MODULE_TEXT,
      '    return answer(state, rows, limit, reason, observed);',
      '    return answer(state, rows.slice().reverse(), limit, reason, observed);',
      'the join re-ordering its rows mutant',
    );
    const reorderFailure = reddens(
      'a join that re-orders its rows',
      () => assertIdempotent(reorderSource, clone(record), label),
      ['block order', 'ssr-fixture-b0', 'labelled-sample-b0', MODULE_REL],
    );
    t.diagnostic(
      `E8 reorder mutant red: ${reorderFailure.message.split('\n')[0]}`,
    );

    const secondSource = replaceOnce(
      replaceOnce(
        MODULE_TEXT,
        "  'use strict';",
        "  'use strict';\n  let probeCalls = 0;",
        'the join second-call counter mutant state',
      ),
      '  function answer(state, blocks, limit, reason, observed) {\n    return {\n      state: state,',
      '  function answer(state, blocks, limit, reason, observed) {\n    probeCalls += 1;\n    return {\n      state: probeCalls === 1 ? state : CANNOT_TELL,',
      'the join second-call counter mutant answer',
    );
    const secondFailure = reddens(
      'a join that answers differently on a second call',
      () => assertIdempotent(secondSource, clone(record), label),
      ['second reading', 'state', MODULE_REL],
    );
    t.diagnostic(
      `E8 second-reading mutant red: ${secondFailure.message.split('\n')[0]}`,
    );

    const anchor = '  globalThis.angularAiDeferPayloadCost = deferPayloadCost;';
    const hostTokens = [
      'document',
      'window',
      'ng',
      'performance',
      'chrome',
      'Date',
      'Intl',
      'fetch',
      'XMLHttpRequest',
      'WebSocket',
      'setTimeout',
      'setInterval',
      'URL',
      'process',
      'require',
    ];
    for (const token of hostTokens) {
      const mutated = replaceOnce(
        MODULE_TEXT,
        anchor,
        `  const probe = ${token}.toString;\n${anchor}`,
        `the join touching ${token} mutant`,
      );
      const failure = reddens(
        `a join touching the forbidden host member ${token}`,
        () => assertIdempotent(mutated, clone(record), label),
        ['reached for ' + token, MODULE_REL],
      );
      t.diagnostic(
        `E8 host-touch ${token} mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
    t.diagnostic(
      `E8 mutants: input write, re-ordered rows, second-reading drift and ${String(hostTokens.length)} forbidden host touches each reddened naming the field, the second reading or the host member and ${MODULE_REL}`,
    );
  });
});

/** One unguarded read of the committed answer, for the E8 positive diagnostic only. */
function quarantinedAnswer() {
  return joinOver(MODULE_TEXT, recorded());
}

// -------------------------------------------------------------- E10 tests ----

describe('E10 the empty and missing-field cases answer without invention', () => {
  it('E10 a record with zero blocks answers cannot-tell with blocks [], reason no-paired-entry and limit null, and zero resource entries answer cannot-tell with no-paired-entry for its block', (t) => {
    const record = recorded();
    const zeroBlocks = clone(record);
    zeroBlocks.blocks = [];
    zeroBlocks.pairs = [];
    const zero = joinOver(MODULE_TEXT, zeroBlocks);
    assert.deepEqual(
      zero.blocks,
      [],
      `${RECORD_REL} zero-block record fabricated block row(s) ${JSON.stringify(zero.blocks)}, where blocks [] is expected`,
    );
    assert.equal(
      zero.state,
      'cannot-tell',
      `${RECORD_REL} zero-block record answered state ${JSON.stringify(zero.state)} with rows ${JSON.stringify(zero.blocks)}, where cannot-tell is expected`,
    );
    assert.equal(
      zero.reason,
      'no-paired-entry',
      `${RECORD_REL} zero-block record answered reason ${JSON.stringify(zero.reason)}, where no-paired-entry is expected`,
    );
    assert.equal(
      zero.limit,
      null,
      `${RECORD_REL} zero-block record answered limit ${JSON.stringify(zero.limit)}, where null is expected`,
    );
    assert.deepEqual(
      zero.observed,
      {
        blockCount: 0,
        resourceCount: record.resources.length,
        window: record.observation.window,
      },
      `${RECORD_REL} zero-block record quoted observed ${JSON.stringify(zero.observed)}, where the handed record's own counts and window are expected`,
    );
    assert.equal(
      JSON.stringify(zero).includes('"outcome":"cost"'),
      false,
      `${RECORD_REL} zero-block record invented a cost row`,
    );

    const zeroResources = clone(record);
    zeroResources.resources = [];
    const empty = joinOver(MODULE_TEXT, zeroResources);
    assert.equal(
      empty.state,
      'cannot-tell',
      `${RECORD_REL} zero-resource record answered state ${JSON.stringify(empty.state)} with rows ${JSON.stringify(empty.blocks)}, where cannot-tell is expected and no entry may be fabricated`,
    );
    assert.equal(
      empty.reason,
      'no-paired-entry',
      `${RECORD_REL} zero-resource record answered reason ${JSON.stringify(empty.reason)}, where no-paired-entry is expected`,
    );
    assert.equal(
      empty.limit,
      null,
      `${RECORD_REL} zero-resource record answered limit ${JSON.stringify(empty.limit)}, where null is expected`,
    );
    assert.equal(
      empty.blocks.length,
      record.blocks.length,
      `${RECORD_REL} zero-resource record carried ${String(empty.blocks.length)} row(s) ${JSON.stringify(empty.blocks)}, where the record's ${String(record.blocks.length)} blocks each keep their row`,
    );
    assert.deepEqual(
      empty.blocks.map((row) => row.id),
      record.blocks.map((block) => block.blockId),
      `${RECORD_REL} zero-resource record changed the block order to ${JSON.stringify(empty.blocks.map((row) => row.id))}`,
    );
    for (const row of empty.blocks) {
      assert.equal(
        row.outcome,
        'cannot-tell',
        `${RECORD_REL} zero-resource block ${row.id} answered outcome ${JSON.stringify(row.outcome)} naming ${JSON.stringify(row.name)} ${JSON.stringify(row.transferSize)}, where cannot-tell is expected and no entry may be fabricated`,
      );
      assert.equal(
        row.name,
        null,
        `${RECORD_REL} zero-resource block ${row.id} fabricated name ${JSON.stringify(row.name)}`,
      );
      assert.equal(
        row.transferSize,
        null,
        `${RECORD_REL} zero-resource block ${row.id} fabricated transferSize ${JSON.stringify(row.transferSize)}`,
      );
      assert.equal(
        row.field,
        null,
        `${RECORD_REL} zero-resource block ${row.id} fabricated field ${JSON.stringify(row.field)}`,
      );
      assert.equal(
        row.reason,
        'no-paired-entry',
        `${RECORD_REL} zero-resource block ${row.id} answered reason ${JSON.stringify(row.reason)}, where no-paired-entry is expected`,
      );
    }
    assert.deepEqual(
      empty.observed,
      {
        blockCount: record.blocks.length,
        resourceCount: 0,
        window: record.observation.window,
      },
      `${RECORD_REL} zero-resource record quoted observed ${JSON.stringify(empty.observed)}, where zero resources is the handed record's own count`,
    );
    t.diagnostic(
      `E10 empty: zero blocks -> ${zero.state}/${String(zero.reason)}/limit ${String(zero.limit)} blocks []; zero resources -> ${empty.state}/${String(empty.reason)} with ${String(empty.blocks.length)} cannot-tell rows and no cost`,
    );

    const fabricateBlock = replaceOnce(
      MODULE_TEXT,
      '    let answered = false;',
      "    if (rows.length === 0) rows.push(row('fabricated-block', 'complete', 'hydrated', [], COST, 'http://localhost:4223/fabricated-block', 512, 'transferSize', null));\n    let answered = false;",
      'the join fabricating a block mutant',
    );
    const fabricateBlockFailure = reddens(
      'a join fabricating a block row from a zero-block record',
      () => {
        const result = joinOver(fabricateBlock, zeroBlocks);
        assert.deepEqual(
          result.blocks,
          [],
          `${RECORD_REL} zero-block record fabricated block row(s) ${JSON.stringify(result.blocks)}, where blocks [] is expected`,
        );
      },
      ['fabricated-block', 'blocks', RECORD_REL],
    );
    t.diagnostic(
      `E10 fabricated-block mutant red: ${fabricateBlockFailure.message.split('\n')[0]}`,
    );

    const fabricateEntry = replaceOnce(
      MODULE_TEXT,
      '    const entry = entryById(resources, entryId);',
      "    const entry = entryById(resources, entryId) ?? { entryId: entryId, completed: true, name: 'http://localhost:4223/fabricated-entry', initiatorType: 'fetch', startTime: 51, duration: 5, transferSize: 999, responseStatus: 200 };",
      'the join fabricating a resource entry mutant',
    );
    const fabricateEntryFailure = reddens(
      'a join fabricating a resource entry for a zero-resource record',
      () => {
        const result = joinOver(fabricateEntry, zeroResources);
        assert.equal(
          result.state,
          'cannot-tell',
          `${RECORD_REL} zero-resource record answered state ${JSON.stringify(result.state)} with rows ${JSON.stringify(result.blocks)}, where cannot-tell is expected and no entry may be fabricated`,
        );
      },
      ['fabricated-entry', RECORD_REL],
    );
    t.diagnostic(
      `E10 fabricated-entry mutant red: ${fabricateEntryFailure.message.split('\n')[0]}`,
    );
  });

  it('E10 a record missing observation, blocks, resources or pairs, or a row missing one of its declared fields, answers cannot-tell with blocks [] and reason record-unreadable, and a mutant fabricating a field reddens naming it', (t) => {
    const record = recorded();
    const unreadableCases = [
      [
        'record observation missing',
        (copy) => {
          delete copy.observation;
          return copy;
        },
      ],
      [
        'record observation.window missing',
        (copy) => {
          delete copy.observation.window;
          return copy;
        },
      ],
      [
        'record blocks missing',
        (copy) => {
          delete copy.blocks;
          return copy;
        },
      ],
      [
        'record resources missing',
        (copy) => {
          delete copy.resources;
          return copy;
        },
      ],
      [
        'record pairs missing',
        (copy) => {
          delete copy.pairs;
          return copy;
        },
      ],
    ];
    for (const field of WINDOW_KEYS) {
      unreadableCases.push([
        `observation.window.${field} missing`,
        (copy) => {
          delete copy.observation.window[field];
          return copy;
        },
      ]);
    }
    for (const field of BLOCK_ROW_KEYS) {
      unreadableCases.push([
        `block row field ${field} missing`,
        (copy) => {
          delete copy.blocks[1][field];
          return copy;
        },
      ]);
    }
    for (const field of RESOURCE_ROW_KEYS) {
      if (field === 'transferSize') continue;
      unreadableCases.push([
        `resource row field ${field} missing`,
        (copy) => {
          delete copy.resources[2][field];
          return copy;
        },
      ]);
    }
    for (const field of PAIR_KEYS) {
      unreadableCases.push([
        `pair row field ${field} missing`,
        (copy) => {
          delete copy.pairs[0][field];
          return copy;
        },
      ]);
    }
    const assertUnreadable = (source, label) => {
      for (const [what, mutate] of unreadableCases) {
        const result = joinOver(source, mutate(clone(record)));
        assert.equal(
          result.state,
          'cannot-tell',
          `${what}: ${RECORD_REL} answered state ${JSON.stringify(result.state)} with blocks ${JSON.stringify(result.blocks)} (reason ${JSON.stringify(result.reason)}), where cannot-tell is expected`,
        );
        assert.deepEqual(
          result.blocks,
          [],
          `${what}: ${RECORD_REL} invented block rows ${JSON.stringify(result.blocks)}, where blocks [] is expected`,
        );
        assert.equal(
          result.reason,
          'record-unreadable',
          `${what}: ${RECORD_REL} answered reason ${JSON.stringify(result.reason)}, where record-unreadable is expected`,
        );
        assert.equal(
          result.limit,
          null,
          `${what}: ${RECORD_REL} answered limit ${JSON.stringify(result.limit)}, where null is expected`,
        );
        assert.equal(
          JSON.stringify(result).includes('"outcome":"cost"'),
          false,
          `${what}: ${RECORD_REL} fabricated a cost row`,
        );
      }
      // A missing `transferSize` is the join's named size case rather than record-unreadable: the
      // entry is still readable and the join answers cannot-tell with `missing-or-non-numeric-size`
      // for the paired block and never a fabricated cost.
      const sizeMissing = clone(record);
      delete sizeMissing.resources[2].transferSize;
      const sized = joinOver(source, sizeMissing);
      assert.equal(
        sized.state,
        'cannot-tell',
        `resource row field transferSize missing: ${RECORD_REL} answered state ${JSON.stringify(sized.state)} with blocks ${JSON.stringify(sized.blocks)}, where cannot-tell is expected`,
      );
      assert.equal(
        sized.blocks.length,
        record.blocks.length,
        `resource row field transferSize missing: ${RECORD_REL} dropped or fabricated a block row (${JSON.stringify(sized.blocks)})`,
      );
      const sampleRow = sized.blocks[1];
      assert.equal(
        sampleRow.outcome,
        'cannot-tell',
        `resource row field transferSize missing: ${RECORD_REL} block ${sampleRow.id} answered ${JSON.stringify(sampleRow.outcome)} naming ${JSON.stringify(sampleRow.name)} ${JSON.stringify(sampleRow.transferSize)}, where cannot-tell is expected and no cost may be fabricated`,
      );
      assert.equal(
        sampleRow.reason,
        'missing-or-non-numeric-size',
        `resource row field transferSize missing: ${RECORD_REL} block ${sampleRow.id} answered reason ${JSON.stringify(sampleRow.reason)}`,
      );
      assert.equal(
        sampleRow.name,
        null,
        `resource row field transferSize missing: ${RECORD_REL} fabricated name ${JSON.stringify(sampleRow.name)}`,
      );
      assert.equal(
        sampleRow.transferSize,
        null,
        `resource row field transferSize missing: ${RECORD_REL} fabricated transferSize ${JSON.stringify(sampleRow.transferSize)}`,
      );
      assert.equal(
        sampleRow.field,
        null,
        `resource row field transferSize missing: ${RECORD_REL} fabricated field ${JSON.stringify(sampleRow.field)}`,
      );
    };
    assertUnreadable(MODULE_TEXT, 'the committed join');
    t.diagnostic(
      `E10 missing: ${String(unreadableCases.length)} missing-field records each answered cannot-tell/record-unreadable with blocks []; missing transferSize answered ${JSON.stringify(
        joinOver(
          MODULE_TEXT,
          (() => {
            const c = clone(record);
            delete c.resources[2].transferSize;
            return c;
          })(),
        ).blocks[1].reason,
      )} with no cost`,
    );

    const fabricateField = replaceOnce(
      MODULE_TEXT,
      '      if (!hasField(block, DEFER_FIELDS[i])) return false;',
      "      if (DEFER_FIELDS[i] !== 'hostNode' && !hasField(block, DEFER_FIELDS[i])) return false;",
      'the join fabricating a missing field mutant',
    );
    const fabricateFieldFailure = reddens(
      'a join fabricating a missing declared field',
      () => assertUnreadable(fabricateField, 'the fabricated-field join'),
      ['hostNode', RECORD_REL, 'cannot-tell'],
    );
    t.diagnostic(
      `E10 fabricated-field mutant red: ${fabricateFieldFailure.message.split('\n')[0]}`,
    );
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
  const priorIndex = gate.rows.indexOf('scripts/defer-payload-cost.test.mjs');
  assert.ok(
    priorIndex >= 0,
    `${label}: ${GATE_REL} carries no SUITE_DIFF_REASONS row for scripts/defer-payload-cost.test.mjs; it carries ${JSON.stringify(gate.rows)}`,
  );
  assert.ok(
    ownIndex > priorIndex,
    `${label}: ${GATE_REL}'s row for ${SUITE_REL} stands at ${String(ownIndex)}, where scripts/defer-payload-cost.test.mjs stands at ${String(priorIndex)}; the row must be appended after it`,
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
      `gate row: ${GATE_REL} carries ${String(gate.rowCount)} SUITE_DIFF_REASONS rows (${String(gate.literalRows)} literal, ${String(gate.assignedRows)} assigned) with ${SUITE_REL} appended in an Object.assign block after scripts/defer-payload-cost.test.mjs; removed-row mutant red: ${failure.message.split('\n')[0]}`,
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
