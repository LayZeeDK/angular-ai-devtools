// M082 T002 — the armed writer of `research/raw/m082-trigger-payoff-record.json` and the SC1 proof
// over the pure join `extension/trigger-payoff.js`.
//
// The record is derived from the one committed observation read as text —
// `research/raw/ssr-defer.json`, whose `before.blocks["app-root"]` and `after.blocks["app-root"]`
// type-0 defer block carry the nine defer fields verbatim at each side. The one block
// `ssr-fixture-b0` pairs the observation `ssr-fixture-b0:before` (side `before`) with
// `ssr-fixture-b0:after` (side `after`), and the record's own `observation` carries the committed
// observation's `source`, `measuredAt` and `base` verbatim. The pair is a committed observation and
// no live capture; the top-level `label` says so.
//
// A default run re-derives the record from the committed observation at the record's own
// `capture.head` through `git show` rather than the working tree, asserts the committed record is
// exactly that derivation, and hashes the record before and after so its own bytes did not move.
//
//   node --test scripts/trigger-payoff.test.mjs
//
// `M082_CAPTURE=1` arms the one write. It re-derives, writes only when a value moved, refuses a
// candidate that is not the fixed point of its own default derivation, and a second armed run
// moves no byte:
//
//   M082_CAPTURE=1 node --test scripts/trigger-payoff.test.mjs
//
// The join is evaluated from its committed text in a bare `node:vm` context holding no page global:
// no DOM, no `ng`, no `performance`, no `chrome.*`, no clock, no URL, no network, no `process` or
// `require` and no second record. Its SC1 proof runs over the committed record and over in-memory
// copies, with every mutant applied to an in-memory copy so the tree is never written.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import { createContext, runInContext } from 'node:vm';

import {
  maskStringLiterals,
  readTriggerBlockShape,
} from './trigger-payoff-readers.mjs';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/trigger-payoff.test.mjs';
const MODULE_REL = 'extension/trigger-payoff.js';
const RECORD_REL = 'research/raw/m082-trigger-payoff-record.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));
const RECORDINGS_REL = 'scripts/recordings.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';
const SSR_DEFER_REL = 'research/raw/ssr-defer.json';
const PRIOR_SUITE_REL = 'scripts/trigger-payoff-inputs.test.mjs';

const SCHEMA = 'm082-trigger-payoff-record/v1';
const MILESTONE = 'M082';
const TASK = 'T002';
const QUESTION =
  'Which defer block recorded a before and after state movement, which configured trigger strings does the record carry verbatim in its own order, and what observation-window pairing limit does the joined answer state?';

const CAPTURE_ENV = 'M082_CAPTURE';
const ARM = `${CAPTURE_ENV}=1`;
const CHECK_COMMAND = `node --test ${SUITE_REL}`;
const CAPTURE_COMMAND = `${ARM} ${CHECK_COMMAND}`;
const ARMED = String(process.env[CAPTURE_ENV] ?? '').trim() === '1';

const READING =
  'the record is read back by its unarmed run, which re-derives the record from the committed SSR-fixture observation at capture.head and asserts this record is exactly that derivation while writing nothing; its head is held to capture.head rather than HEAD: the record states the commit it was captured at, and a later checkout compares the derivation against the tree at capture.head rather than against its own head, so a later task that moves the panel, the recordings manifest or anything else moves nothing in this derivation';

const BLOCK_FIELDS = [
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
const PAIRING_FIELDS = [
  'observation',
  'observations',
  'blocks',
  'blockId',
  'observationId',
  'beforeId',
  'afterId',
  'side',
];
const JOINT_STATES = ['answered', 'cannot-tell'];
const JOINT_OUTCOMES = ['moved', 'cannot-tell'];
const JOINT_REASONS = [
  'no-observed-move',
  'no-paired-observation',
  'zero-configured-triggers',
  'shared-or-unreadable-observation',
  'record-unreadable',
];
const LIMIT = 'observation-window-pairing-no-recorded-fired-trigger';
const MOVED = 'moved';
const CANNOT_TELL = 'cannot-tell';

const BLOCK_ID = 'ssr-fixture-b0';
const BEFORE_ID = `${BLOCK_ID}:before`;
const AFTER_ID = `${BLOCK_ID}:after`;
const BORROWER_BLOCK_ID = 'neighbour-block';
const BORROWED_TRIGGER = 'on viewport';
const PAIR_LABEL = 'ssr-fixture-committed-pair';
const PAIR_STATEMENT =
  'This pair is the committed SSR-fixture observation research/raw/ssr-defer.json read as text: the app-root type-0 defer block before and after hydration. It is a committed observation and no live capture was taken.';

const TRIGGERS = ['hydrate on interaction', 'on idle'];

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
const ANSWER_KEYS = ['state', 'blocks', 'limit', 'reason', 'observed'];

const SHA = /^[0-9a-f]{40}$/;

/** The exact bytes the record is serialised as, so a re-capture reproduces them. */
const RECORD_TEXT_AT_LOAD = existsSync(RECORD_PATH)
  ? readFileSync(RECORD_PATH, 'utf8')
  : null;
const RECORD_SHA_AT_LOAD =
  RECORD_TEXT_AT_LOAD === null ? null : sha256(RECORD_TEXT_AT_LOAD);

/** The bytes the read-only pin holds the file to; an armed run re-bases it after its own write. */
let baseline = RECORD_SHA_AT_LOAD;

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

/** @param {unknown} value @returns {unknown} */
function host(value) {
  return JSON.parse(JSON.stringify(value));
}

/** @param {unknown} record @returns {unknown} */
function canonical(record) {
  return `${JSON.stringify(record, null, 2)}\n`;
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
 * One read-only git invocation.
 * @param {string[]} args
 * @param {boolean} [asBuffer]
 * @returns {{ status: number | null, stdout: string, stdoutBytes: Buffer, stderr: string }}
 */
function git(args, asBuffer = false) {
  const result = spawnSync('git', args, {
    cwd: ROOT,
    encoding: asBuffer ? undefined : 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  assert.equal(
    result.error,
    undefined,
    `git ${args.join(' ')} could not run: ${result.error?.message ?? ''}`,
  );
  const raw = result.stdout;
  const stdoutBytes = Buffer.isBuffer(raw)
    ? raw
    : Buffer.from(String(raw ?? ''), 'utf8');
  return {
    status: result.status,
    stdout: Buffer.isBuffer(raw) ? raw.toString('utf8') : String(raw ?? ''),
    stdoutBytes,
    stderr: String(result.stderr ?? ''),
  };
}

/** The commit this checkout stands at, read from git rather than typed. @returns {string} */
function gitHead() {
  const run = git(['rev-parse', 'HEAD']);
  assert.equal(
    run.status,
    0,
    `git rev-parse HEAD exited ${String(run.status)}: ${run.stderr.trim()}`,
  );
  const head = run.stdout.trim();
  assert.match(
    head,
    SHA,
    `git rev-parse HEAD answered ${JSON.stringify(head)}, which is not a full SHA`,
  );
  return head;
}

/** @type {Map<string, Buffer>} */
const GIT_SHOW_CACHE = new Map();

/**
 * One file's bytes as one commit carried it, re-read from the commit rather than the working tree
 * so the derivation stays the tree the record was captured at.
 * @param {string} head
 * @param {string} rel
 * @returns {Buffer}
 */
function gitShowBytes(head, rel) {
  const key = `${head}:${rel}`;
  const cached = GIT_SHOW_CACHE.get(key);
  if (cached !== undefined) return cached;
  const run = git(['show', key], true);
  assert.equal(
    run.status,
    0,
    `git show ${key} exited ${String(run.status)}: ${run.stderr.trim()}`,
  );
  GIT_SHOW_CACHE.set(key, run.stdoutBytes);
  return run.stdoutBytes;
}

/** @param {string} head @param {string} rel @returns {string} */
function gitShowText(head, rel) {
  return gitShowBytes(head, rel).toString('utf8');
}

/**
 * The first place two values differ, as `path: recorded -> derived`.
 * @param {any} recordedValue
 * @param {any} derivedValue
 * @param {string} at
 * @returns {string}
 */
function firstDifference(recordedValue, derivedValue, at) {
  if (Array.isArray(recordedValue) && Array.isArray(derivedValue)) {
    const common = Math.min(recordedValue.length, derivedValue.length);
    for (let index = 0; index < common; index += 1) {
      const found = firstDifference(
        recordedValue[index],
        derivedValue[index],
        `${at}[${String(index)}]`,
      );
      if (found !== '') return found;
    }
    if (recordedValue.length !== derivedValue.length) {
      const extraIndex = common;
      const described = JSON.stringify(
        recordedValue[extraIndex] ?? derivedValue[extraIndex],
      );
      return `${at}: recorded ${String(recordedValue.length)} item(s), derived ${String(derivedValue.length)} item(s) (${at}[${String(extraIndex)}] = ${described})`;
    }
    return '';
  }
  if (isObject(recordedValue) && isObject(derivedValue)) {
    for (const key of [
      ...new Set([...Object.keys(recordedValue), ...Object.keys(derivedValue)]),
    ]) {
      const found = firstDifference(
        recordedValue[key],
        derivedValue[key],
        at === '' ? key : `${at}.${key}`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (JSON.stringify(recordedValue) === JSON.stringify(derivedValue)) return '';
  return `${at === '' ? '(root)' : at}: recorded ${JSON.stringify(recordedValue)}, derived ${JSON.stringify(derivedValue)}`;
}

/** @param {any} recordedValue @param {any} derivedValue @param {string} what */
function assertMatches(recordedValue, derivedValue, what) {
  const difference = firstDifference(recordedValue, derivedValue, '');
  assert.equal(
    difference,
    '',
    `${what}: the recorded value and this head's reading first differ at ${difference}`,
  );
}

/** The committed record, read back from disk. @returns {Record<string, any>} */
function recorded() {
  assert.ok(
    existsSync(RECORD_PATH),
    `${RECORD_REL} is missing: run ${ARM} node --test ${SUITE_REL}`,
  );
  return JSON.parse(readFileSync(RECORD_PATH, 'utf8'));
}

/**
 * The observation one id names in a record handed in, for the pins that compare a row against the
 * record's own observations.
 * @param {Record<string, any>} record
 * @param {string} observationId
 * @returns {Record<string, any>}
 */
function observationOf(record, observationId) {
  const found = record.observations.find(
    (row) => row.observationId === observationId,
  );
  assert.ok(
    found !== undefined,
    `the record carries no observation ${JSON.stringify(observationId)}`,
  );
  return found;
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

// --------------------------------------------------------------- derivation ----

/**
 * One defer-block reading: its pairing fields beside the nine defer-record fields verbatim.
 * @param {string} observationId
 * @param {string} blockId
 * @param {string} side
 * @param {Record<string, any>} values
 * @returns {Record<string, any>}
 */
function observationRow(observationId, blockId, side, values) {
  /** @type {Record<string, any>} */
  const observation = {
    observationId: observationId,
    blockId: blockId,
    side: side,
  };
  for (const field of BLOCK_FIELDS) observation[field] = clone(values[field]);
  return observation;
}

/**
 * The one derivation of the record from the committed SSR-fixture observation at one commit.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function deriveRecord(head) {
  const shape = readTriggerBlockShape(gitShowText(head, SSR_DEFER_REL));
  assert.deepEqual(
    shape.keys,
    BLOCK_FIELDS,
    `${SSR_DEFER_REL} carries the block keys ${JSON.stringify(shape.keys)}, where the nine defer fields ${JSON.stringify(BLOCK_FIELDS)} are expected in that order`,
  );
  const beforeValues = shape.before.values;
  const afterValues = shape.after.values;
  assert.equal(
    beforeValues.state,
    'initial',
    `${SSR_DEFER_REL} before block state is ${JSON.stringify(beforeValues.state)}, where the committed SSR-fixture before block is initial`,
  );
  assert.equal(
    afterValues.state,
    'complete',
    `${SSR_DEFER_REL} after block state is ${JSON.stringify(afterValues.state)}, where the committed SSR-fixture after block is complete`,
  );
  assert.equal(
    beforeValues.incrementalHydrationState,
    'dehydrated',
    `${SSR_DEFER_REL} before block incrementalHydrationState is ${JSON.stringify(beforeValues.incrementalHydrationState)}, where the committed before block is dehydrated`,
  );
  assert.equal(
    afterValues.incrementalHydrationState,
    'hydrated',
    `${SSR_DEFER_REL} after block incrementalHydrationState is ${JSON.stringify(afterValues.incrementalHydrationState)}, where the committed after block is hydrated`,
  );
  return {
    schema: SCHEMA,
    milestone: MILESTONE,
    task: TASK,
    question: QUESTION,
    capture: {
      command: CAPTURE_COMMAND,
      check: CHECK_COMMAND,
      records: RECORD_REL,
      head: head,
      armedBy: ARM,
      reading: READING,
    },
    observation: {
      source: SSR_DEFER_REL,
      measuredAt: shape.provenance.measuredAt,
      base: shape.provenance.base,
    },
    observations: [
      observationRow(BEFORE_ID, BLOCK_ID, 'before', beforeValues),
      observationRow(AFTER_ID, BLOCK_ID, 'after', afterValues),
    ],
    blocks: [{ blockId: BLOCK_ID, beforeId: BEFORE_ID, afterId: AFTER_ID }],
    label: {
      label: PAIR_LABEL,
      blockId: BLOCK_ID,
      statement: PAIR_STATEMENT,
    },
  };
}

// ------------------------------------------------------------------- capture ----

/**
 * The armed capture: re-derive, compare, write only when a value moved, so two armed runs leave the
 * file byte-identical; refuse a candidate that is not the fixed point of its own default
 * derivation.
 * @param {string} path
 * @returns {{ wrote: boolean, before: string | null, after: string | null, moved: string[] }}
 */
function captureRecord(path) {
  const present = existsSync(path);
  const beforeText = present ? readFileSync(path, 'utf8') : null;
  const before = beforeText === null ? null : sha256(beforeText);
  const recordedValue = present ? JSON.parse(beforeText) : null;
  const head = recordedValue?.capture?.head ?? gitHead();
  const candidate = deriveRecord(head);
  /** @type {string[]} */
  const moved = [];
  if (recordedValue === null) {
    moved.push('the record had not been made');
  } else {
    const drift = firstDifference(recordedValue, candidate, '');
    if (drift !== '') moved.push(drift);
  }
  if (moved.length === 0) {
    return { wrote: false, before, after: before, moved };
  }
  const bytes = canonical(candidate);
  const check = JSON.parse(bytes);
  const self = firstDifference(check, deriveRecord(check.capture.head), '');
  assert.equal(
    self,
    '',
    `armed capture refused: the bytes it would write fail this suite's default derivation at ${self}. Nothing was written.`,
  );
  writeFileSync(path, bytes);
  return {
    wrote: true,
    before,
    after: sha256(readFileSync(path)),
    moved,
  };
}

if (ARMED) {
  describe('the trigger-payoff record, armed', () => {
    it('M082_CAPTURE=1 re-derives, writes only what moved, and a second armed run changes no byte', (t) => {
      const first = captureRecord(RECORD_PATH);
      t.diagnostic(
        first.wrote
          ? `armed run wrote ${RECORD_REL}; moved: ${first.moved.slice(0, 4).join('; ')}`
          : 'armed run: nothing moved, nothing written',
      );
      assert.equal(
        first.after,
        sha256(readFileSync(RECORD_PATH)),
        'the bytes the armed run reports are not the bytes on disk',
      );
      const second = captureRecord(RECORD_PATH);
      assert.equal(
        second.wrote,
        false,
        `the second armed run wrote, and nothing had moved: ${second.moved.slice(0, 4).join('; ')}`,
      );
      assert.equal(
        second.after,
        first.after,
        'a second armed run changed the record, so the re-capture is not idempotent',
      );
      t.diagnostic(
        `armed idempotence: ${String(readFileSync(RECORD_PATH).length)} bytes, sha256 ${String(second.after)} before and after the second run`,
      );
      baseline = sha256(readFileSync(RECORD_PATH));
    });
  });
}

// --------------------------------------------------- the recorded record ----

describe('the trigger-payoff record', () => {
  it('unarmed: the record is exactly what its capture head derives from the committed observation', (t) => {
    const record = recorded();
    assert.equal(
      record.schema,
      SCHEMA,
      `${RECORD_REL} schema is ${JSON.stringify(record.schema)}`,
    );
    assert.equal(record.milestone, MILESTONE);
    assert.equal(record.task, TASK);
    assert.ok(
      typeof record.question === 'string' && record.question.trim().length > 0,
      `${RECORD_REL} question is empty`,
    );
    const head = record.capture?.head;
    assert.match(
      String(head),
      SHA,
      `${RECORD_REL} capture.head is ${JSON.stringify(head)}, not the full commit it was captured at`,
    );
    assert.equal(record.capture.command, CAPTURE_COMMAND);
    assert.equal(record.capture.check, CHECK_COMMAND);
    assert.equal(record.capture.records, RECORD_REL);
    assert.equal(record.capture.armedBy, ARM);
    assert.ok(
      record.capture.reading.includes('held to capture.head rather than HEAD'),
      `${RECORD_REL} capture.reading does not state that its head is held to capture.head rather than HEAD`,
    );
    const derived = deriveRecord(head);
    assertMatches(record, derived, `${RECORD_REL} against the derivation`);
    t.diagnostic(
      `record: head ${String(head)}, ${String(readFileSync(RECORD_PATH).length)} bytes, sha256 ${String(sha256(readFileSync(RECORD_PATH)))}`,
    );
  });

  it('the record carries the SSR-fixture block before and after observations verbatim, the observation object verbatim, one pairing block and the committed-pair label', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const shape = readTriggerBlockShape(gitShowText(head, SSR_DEFER_REL));
    const beforeValues = shape.before.values;
    const afterValues = shape.after.values;

    assert.deepEqual(
      Object.keys(record.observation),
      ['source', 'measuredAt', 'base'],
      `${RECORD_REL} observation keys are ${JSON.stringify(Object.keys(record.observation))}`,
    );
    assert.equal(
      record.observation.source,
      SSR_DEFER_REL,
      `${RECORD_REL} observation.source is ${JSON.stringify(record.observation.source)}, where the committed observation is ${SSR_DEFER_REL}`,
    );
    assert.equal(
      record.observation.measuredAt,
      shape.provenance.measuredAt,
      `${RECORD_REL} observation.measuredAt is ${JSON.stringify(record.observation.measuredAt)}, where the committed observation carries ${JSON.stringify(shape.provenance.measuredAt)}`,
    );
    assert.equal(
      record.observation.base,
      shape.provenance.base,
      `${RECORD_REL} observation.base is ${JSON.stringify(record.observation.base)}, where the committed observation carries ${JSON.stringify(shape.provenance.base)}`,
    );

    assert.deepEqual(
      record.observations.map((row) => row.observationId),
      [BEFORE_ID, AFTER_ID],
      `${RECORD_REL} observation order is ${JSON.stringify(record.observations.map((row) => row.observationId))}`,
    );
    const sides = [
      { side: 'before', values: beforeValues, observationId: BEFORE_ID },
      { side: 'after', values: afterValues, observationId: AFTER_ID },
    ];
    for (let index = 0; index < sides.length; index += 1) {
      const expected = sides[index];
      const row = record.observations[index];
      assert.deepEqual(
        Object.keys(row),
        ['observationId', 'blockId', 'side', ...BLOCK_FIELDS],
        `${RECORD_REL} ${expected.side} observation keys are ${JSON.stringify(Object.keys(row))}`,
      );
      assert.equal(row.observationId, expected.observationId);
      assert.equal(
        row.blockId,
        BLOCK_ID,
        `${RECORD_REL} ${expected.side} observation names block ${JSON.stringify(row.blockId)}, where the committed type-0 block is paired as ${JSON.stringify(BLOCK_ID)}`,
      );
      assert.equal(
        row.side,
        expected.side,
        `${RECORD_REL} ${expected.observationId} side is ${JSON.stringify(row.side)}`,
      );
      for (const field of BLOCK_FIELDS) {
        assert.deepEqual(
          row[field],
          expected.values[field],
          `${RECORD_REL} ${expected.observationId} ${field} is ${JSON.stringify(row[field])}, where the committed ${expected.side} block carries ${JSON.stringify(expected.values[field])}`,
        );
      }
    }

    assert.deepEqual(
      record.blocks,
      [{ blockId: BLOCK_ID, beforeId: BEFORE_ID, afterId: AFTER_ID }],
      `${RECORD_REL} blocks are ${JSON.stringify(record.blocks)}`,
    );
    for (const block of record.blocks) {
      assert.deepEqual(
        Object.keys(block),
        ['blockId', 'beforeId', 'afterId'],
        `${RECORD_REL} block ${JSON.stringify(block.blockId)} keys are ${JSON.stringify(Object.keys(block))}`,
      );
    }

    const label = record.label;
    assert.equal(label.label, PAIR_LABEL);
    assert.equal(label.blockId, BLOCK_ID);
    assert.ok(
      typeof label.statement === 'string' &&
        label.statement.includes('committed observation'),
      `${RECORD_REL} label.statement does not state that the pair is a committed observation: ${JSON.stringify(label.statement)}`,
    );
    assert.ok(
      label.statement.includes('no live capture'),
      `${RECORD_REL} label.statement does not state that no live capture was taken: ${JSON.stringify(label.statement)}`,
    );
    t.diagnostic(
      `record rows: ${BLOCK_ID} before ${JSON.stringify(beforeValues.state)}/${JSON.stringify(beforeValues.incrementalHydrationState)} after ${JSON.stringify(afterValues.state)}/${JSON.stringify(afterValues.incrementalHydrationState)}; triggers ${JSON.stringify(afterValues.triggers)}; observation ${record.observation.source} measuredAt ${record.observation.measuredAt} base ${record.observation.base}`,
    );
  });

  it('the recordings manifest and SUITE_DIFF_REASONS carry this record and this suite', (t) => {
    const manifest = JSON.parse(readWorking(RECORDINGS_REL));
    assert.ok(
      Array.isArray(manifest) && manifest.length > 0,
      `${RECORDINGS_REL} is empty`,
    );
    const rows = manifest.filter(
      (entry) => isObject(entry) && entry.recording === RECORD_REL,
    );
    assert.equal(
      rows.length,
      1,
      `${RECORDINGS_REL} carries ${String(rows.length)} row(s) for ${RECORD_REL}, where one record has one row`,
    );
    assert.deepEqual(rows[0], {
      recording: RECORD_REL,
      suite: SUITE_REL,
      arm: ARM,
    });
    const gate = readWorking(GATE_REL);
    assert.ok(
      gate.includes(`'${SUITE_REL}':`),
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}`,
    );
    assert.ok(
      gate.indexOf(`'${SUITE_REL}':`) > gate.indexOf(`'${PRIOR_SUITE_REL}':`),
      `${GATE_REL}'s row for ${SUITE_REL} is not appended after the earlier blocks, so it would move a cited line above it`,
    );
    t.diagnostic(
      `manifest: ${RECORDINGS_REL} row for ${RECORD_REL} names ${SUITE_REL} with ${ARM}; ${GATE_REL} carries its SUITE_DIFF_REASONS row after ${PRIOR_SUITE_REL}`,
    );
  });

  it('a default run is a read: the record bytes hash the same before and after', (t) => {
    const now = sha256(readFileSync(RECORD_PATH));
    t.diagnostic(
      `${RECORD_REL} at load: ${String(Buffer.byteLength(RECORD_TEXT_AT_LOAD ?? '', 'utf8'))} bytes, sha256 ${String(RECORD_SHA_AT_LOAD)}`,
    );
    t.diagnostic(`${RECORD_REL} after the run: sha256 ${now}`);
    assert.equal(
      now,
      baseline,
      `${RECORD_REL} changed during this run, so the suite is not read-only`,
    );
  });
});

// ----------------------------------------------------- the join in a vm ----

/** @param {string} source @returns {Record<string, any>} */
function evaluateContext(source) {
  const context = createContext({});
  runInContext(source, context, { filename: MODULE_REL });
  return context;
}

/** @param {string} source @returns {(record: any) => any} */
function joinFromSource(source) {
  const context = evaluateContext(source);
  assert.equal(
    typeof context.triggerPayoff,
    'function',
    `${MODULE_REL} publishes no triggerPayoff function`,
  );
  return (record) => host(context.triggerPayoff(record));
}

/** @param {string} source @param {any} record @returns {any} */
function joinOver(source, record) {
  return joinFromSource(source)(record);
}

const FORBIDDEN_READS = [
  { token: 'ng', kind: 'page global' },
  { token: 'performance', kind: 'page global' },
  { token: 'window', kind: 'page global' },
  { token: 'document', kind: 'DOM' },
  { token: 'navigator', kind: 'page global' },
  { token: 'location', kind: 'page global' },
  { token: 'localStorage', kind: 'page global' },
  { token: 'sessionStorage', kind: 'page global' },
  { token: 'chrome', kind: 'extension API' },
  { token: 'Date', kind: 'clock' },
  { token: 'setTimeout', kind: 'timer' },
  { token: 'setInterval', kind: 'timer' },
  { token: 'requestAnimationFrame', kind: 'timer' },
  { token: 'Intl', kind: 'locale API' },
  { token: 'URL', kind: 'URL' },
  { token: 'URLSearchParams', kind: 'URL' },
  { token: 'fetch', kind: 'network' },
  { token: 'XMLHttpRequest', kind: 'network' },
  { token: 'WebSocket', kind: 'network' },
  { token: 'EventSource', kind: 'network' },
  { token: 'process', kind: 'Node process' },
  { token: 'require', kind: 'Node require' },
  { token: 'import', kind: 'import' },
  { token: 'eval', kind: 'eval' },
];

/**
 * Scan a module's committed text for a DOM, page-global, extension-API, clock, URL, network,
 * process or require read: comments and the contents of string, template and regular-expression
 * literals are blanked first so a quotation is a citation rather than a read, and an empty or
 * comment-only search space is refused by name.
 * @param {string} source
 * @param {string} file
 * @returns {string[]}
 */
function scanModule(source, file) {
  const masked = maskStringLiterals(source);
  if (masked.trim() === '') {
    throw new Error(
      `${file}: the scan examined no code — the text is empty or comment-only, and an empty search space is refused rather than passed over`,
    );
  }
  const identifiers = new Set(masked.match(/[A-Za-z_$][A-Za-z0-9_$]*/g) ?? []);
  /** @type {string[]} */
  const findings = [];
  for (const entry of FORBIDDEN_READS) {
    if (identifiers.has(entry.token)) {
      findings.push(`${file} reads ${entry.token} (${entry.kind})`);
    }
  }
  return findings;
}

const PUBLISH_ANCHOR = '  globalThis.angularAiTriggerPayoff = triggerPayoff;';

describe('the pure join in a bare vm context', () => {
  it('the module publishes the join and the six field lists on the global object of a bare context', (t) => {
    const source = readWorking(MODULE_REL);
    const context = evaluateContext(source);
    assert.equal(typeof context.triggerPayoff, 'function');
    assert.equal(
      context.angularAiTriggerPayoff,
      context.triggerPayoff,
      `${MODULE_REL} publishes two different functions under its two names`,
    );
    assert.equal(context.triggerPayoff.length, 1);
    assert.deepEqual(host(context.DEFER_FIELDS), BLOCK_FIELDS);
    assert.deepEqual(host(context.PAIRING_FIELDS), PAIRING_FIELDS);
    assert.deepEqual(host(context.STATES), JOINT_STATES);
    assert.deepEqual(host(context.OUTCOMES), JOINT_OUTCOMES);
    assert.deepEqual(host(context.REASONS), JOINT_REASONS);
    assert.equal(context.LIMIT, LIMIT);
    for (const name of [
      'document',
      'window',
      'performance',
      'fetch',
      'chrome',
      'process',
      'require',
      'ng',
    ]) {
      assert.equal(
        typeof context[name],
        'undefined',
        `the bare vm context this suite runs ${MODULE_REL} in must hold no ${name}, and it holds ${typeof context[name]}`,
      );
    }
    t.diagnostic(
      `published: join arity ${String(context.triggerPayoff.length)}, DEFER_FIELDS ${String(host(context.DEFER_FIELDS).length)}, PAIRING_FIELDS ${String(host(context.PAIRING_FIELDS).length)}, STATES ${JSON.stringify(host(context.STATES))}, OUTCOMES ${JSON.stringify(host(context.OUTCOMES))}, REASONS ${String(host(context.REASONS).length)}, LIMIT ${String(context.LIMIT)}`,
    );
  });

  it('the committed module text names no DOM, page global, extension API, clock, URL, network, process or require read, and a mutant adding one reddens naming the token and the file', (t) => {
    const source = readWorking(MODULE_REL);
    assert.deepEqual(
      scanModule(source, MODULE_REL),
      [],
      `${MODULE_REL} must name no forbidden read`,
    );
    assert.throws(
      () => scanModule('', MODULE_REL),
      /examined no code/,
      'an empty search space must be refused by name',
    );
    assert.throws(
      () => scanModule('// only a comment\n', MODULE_REL),
      /examined no code/,
      'a comment-only search space must be refused by name',
    );
    const cases = [
      ['document', 'const probe = document.title;'],
      ['window', 'const probe = window.location.href;'],
      ['performance', 'const probe = performance.now();'],
      ['ng', 'const probe = ng.getComponent(null);'],
      ['navigator', 'const probe = navigator.userAgent;'],
      ['location', 'const probe = location.href;'],
      ['localStorage', "const probe = localStorage.getItem('x');"],
      ['chrome', "const probe = chrome.runtime.getURL('x');"],
      ['Date', 'const probe = Date.now();'],
      ['setTimeout', 'const probe = setTimeout(function () {}, 0);'],
      ['Intl', "const probe = new Intl.NumberFormat('en-US');"],
      ['URL', "const probe = new URL('http://localhost/');"],
      ['fetch', "const probe = fetch('http://localhost/');"],
      ['XMLHttpRequest', 'const probe = new XMLHttpRequest();'],
      ['WebSocket', "const probe = new WebSocket('ws://localhost/');"],
      ['process', 'const probe = process.env.HOME;'],
      ['require', "const probe = require('node:fs');"],
    ];
    for (const [token, statement] of cases) {
      const mutated = replaceOnce(
        source,
        PUBLISH_ANCHOR,
        `  ${statement}\n${PUBLISH_ANCHOR}`,
        `the ${token} read mutant`,
      );
      const findings = scanModule(mutated, MODULE_REL);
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
    t.diagnostic(
      `scan: ${MODULE_REL} clean over ${String(FORBIDDEN_READS.length)} forbidden tokens; ${String(cases.length)} in-memory mutants reddened naming the token and the file`,
    );
  });

  it('the join reads only the record it is handed, writes nothing into it and answers deep-equal on a second call', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const input = deepFreeze(clone(record));
    const before = JSON.stringify(input);
    const context = evaluateContext(source);
    const first = host(context.triggerPayoff(input));
    const second = host(context.triggerPayoff(input));
    assert.deepEqual(
      second,
      first,
      `${MODULE_REL} answered differently on a second reading of the same record`,
    );
    assert.equal(
      JSON.stringify(input),
      before,
      `${MODULE_REL} wrote into the record it was handed`,
    );
    assert.deepEqual(Object.keys(first), ANSWER_KEYS);
    t.diagnostic(
      `purity: second reading deep-equal; frozen record unchanged at ${String(Buffer.byteLength(before, 'utf8'))} bytes before and after two calls`,
    );
  });

  it('a record with zero blocks answers cannot-tell with blocks [], reason no-paired-observation and limit null', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const emptyBlocks = clone(record);
    emptyBlocks.blocks = [];
    const zero = joinOver(source, emptyBlocks);
    assert.equal(zero.state, CANNOT_TELL);
    assert.deepEqual(zero.blocks, []);
    assert.equal(zero.limit, null);
    assert.equal(
      zero.reason,
      'no-paired-observation',
      `${MODULE_REL} answered reason ${JSON.stringify(zero.reason)} for a record carrying zero blocks`,
    );
    assert.deepEqual(zero.observed, {
      blockCount: 0,
      observationCount: record.observations.length,
      observation: record.observation,
    });
    t.diagnostic(
      `empty: zero blocks -> ${zero.state}/${zero.reason}, limit ${String(zero.limit)}, observed ${JSON.stringify(zero.observed.blockCount)} block(s) and ${JSON.stringify(zero.observed.observationCount)} observation(s)`,
    );
  });

  it('a record or row that is not the shape answers record-unreadable with blocks [] and no moved row', (t) => {
    const source = readWorking(MODULE_REL);
    const cases = [
      ['a null record', () => null],
      ['a record that is not an object', () => 'not-a-record'],
      [
        'an absent observation object',
        (copy) => {
          delete copy.observation;
          return copy;
        },
      ],
      [
        'an observation object with no source',
        (copy) => {
          delete copy.observation.source;
          return copy;
        },
      ],
      [
        'an observation object with a non-string measuredAt',
        (copy) => {
          copy.observation.measuredAt = 20261012;
          return copy;
        },
      ],
      [
        'an observation missing one defer field',
        (copy) => {
          delete copy.observations[1].triggers;
          return copy;
        },
      ],
      [
        'an observation whose triggers are not a string list',
        (copy) => {
          copy.observations[1].triggers = 'hydrate on interaction';
          return copy;
        },
      ],
      [
        'an observation with a side outside before and after',
        (copy) => {
          copy.observations[0].side = 'during';
          return copy;
        },
      ],
      [
        'an observation with no observationId',
        (copy) => {
          copy.observations[1].observationId = 7;
          return copy;
        },
      ],
      [
        'a block with a non-string beforeId',
        (copy) => {
          copy.blocks[0].beforeId = 1;
          return copy;
        },
      ],
      [
        'blocks that are not a list',
        (copy) => {
          copy.blocks = {};
          return copy;
        },
      ],
      [
        'observations that are not a list',
        (copy) => {
          copy.observations = 'none';
          return copy;
        },
      ],
    ];
    for (const [what, mutate] of cases) {
      const input = mutate(clone(recorded()));
      const result = joinOver(source, input);
      assert.equal(
        result.state,
        CANNOT_TELL,
        `${what}: state is ${JSON.stringify(result.state)}`,
      );
      assert.deepEqual(
        result.blocks,
        [],
        `${what}: blocks is ${JSON.stringify(result.blocks)}`,
      );
      assert.equal(result.limit, null, `${what}: limit is not null`);
      assert.equal(
        result.reason,
        'record-unreadable',
        `${what}: reason is ${JSON.stringify(result.reason)}`,
      );
      assert.equal(
        JSON.stringify(result).includes(`"outcome":"${MOVED}"`),
        false,
        `${what}: a record-unreadable answer must carry no moved row`,
      );
    }
    t.diagnostic(
      `unreadable: ${String(cases.length)} malformed in-memory records each answered cannot-tell/record-unreadable with blocks []`,
    );
  });
});

// -------------------------------------------------------------- SC1 pins ----

/**
 * Assert one record's answer against explicit expectations, naming the block and both values on
 * every refusal.
 * @param {(record: any) => any} join
 * @param {Record<string, any>} record
 * @param {Array<Record<string, any>>} expectations
 * @param {string} what
 * @returns {Record<string, any>}
 */
function assertScenario(join, record, expectations, what) {
  const result = join(record);
  assert.deepEqual(
    Object.keys(result),
    ANSWER_KEYS,
    `${what}: answer keys are ${JSON.stringify(Object.keys(result))}`,
  );
  assert.equal(
    result.blocks.length,
    record.blocks.length,
    `${what}: row count ${String(result.blocks.length)} where the record carries ${String(record.blocks.length)} block(s) ${JSON.stringify(record.blocks.map((block) => block.blockId))}`,
  );
  for (let index = 0; index < expectations.length; index += 1) {
    const expected = expectations[index];
    const block = record.blocks[index];
    const row = result.blocks[index];
    assert.ok(row !== undefined, `${what}: block ${block.blockId} has no row`);
    assert.equal(
      row.id,
      block.blockId,
      `${what}: row ${String(index)} id is ${JSON.stringify(row.id)}, where the record's block ${String(index)} is ${JSON.stringify(block.blockId)}`,
    );
    assert.deepEqual(
      Object.keys(row),
      ROW_KEYS,
      `${what}: block ${block.blockId} row keys are ${JSON.stringify(Object.keys(row))}`,
    );
    if (expected.outcome === MOVED) {
      const before = observationOf(record, block.beforeId);
      const after = observationOf(record, block.afterId);
      assert.equal(
        row.outcome,
        MOVED,
        `${what}: block ${block.blockId} outcome is ${JSON.stringify(row.outcome)} (reason ${JSON.stringify(row.reason)}), where the before observation ${before.observationId} of block ${before.blockId} and the after observation ${after.observationId} of block ${after.blockId} state ${JSON.stringify(before.state)}/${JSON.stringify(before.incrementalHydrationState)} and ${JSON.stringify(after.state)}/${JSON.stringify(after.incrementalHydrationState)} and the after observation carries the triggers ${JSON.stringify(after.triggers)}`,
      );
      assert.deepEqual(
        row.triggers,
        after.triggers,
        `${what}: block ${block.blockId} triggers are ${JSON.stringify(row.triggers)}, where the after observation ${after.observationId} states ${JSON.stringify(after.triggers)}`,
      );
      assert.equal(
        row.beforeState,
        before.state,
        `${what}: block ${block.blockId} beforeState is ${JSON.stringify(row.beforeState)}, where the before observation ${before.observationId} states ${JSON.stringify(before.state)}`,
      );
      assert.equal(
        row.beforeIncrementalHydrationState,
        before.incrementalHydrationState,
        `${what}: block ${block.blockId} beforeIncrementalHydrationState is ${JSON.stringify(row.beforeIncrementalHydrationState)}, where the before observation ${before.observationId} states ${JSON.stringify(before.incrementalHydrationState)}`,
      );
      assert.equal(
        row.afterState,
        after.state,
        `${what}: block ${block.blockId} afterState is ${JSON.stringify(row.afterState)}, where the after observation ${after.observationId} states ${JSON.stringify(after.state)}`,
      );
      assert.equal(
        row.afterIncrementalHydrationState,
        after.incrementalHydrationState,
        `${what}: block ${block.blockId} afterIncrementalHydrationState is ${JSON.stringify(row.afterIncrementalHydrationState)}, where the after observation ${after.observationId} states ${JSON.stringify(after.incrementalHydrationState)}`,
      );
      assert.equal(
        row.reason,
        null,
        `${what}: block ${block.blockId} moved row reason is ${JSON.stringify(row.reason)}, where a moved row names no cause, remedy or fired trigger and carries reason null`,
      );
    } else {
      assert.equal(
        row.outcome,
        CANNOT_TELL,
        `${what}: block ${block.blockId} outcome is ${JSON.stringify(row.outcome)} naming triggers ${JSON.stringify(row.triggers)} and state ${JSON.stringify(row.beforeState)}/${JSON.stringify(row.beforeIncrementalHydrationState)} to ${JSON.stringify(row.afterState)}/${JSON.stringify(row.afterIncrementalHydrationState)}, where the record supports no movement`,
      );
      assert.equal(
        row.triggers,
        null,
        `${what}: block ${block.blockId} cannot-tell row names triggers ${JSON.stringify(row.triggers)}, where no trigger string is reported`,
      );
      assert.equal(
        row.beforeState,
        null,
        `${what}: block ${block.blockId} cannot-tell row states beforeState ${JSON.stringify(row.beforeState)}, where no state value is reported`,
      );
      assert.equal(
        row.beforeIncrementalHydrationState,
        null,
        `${what}: block ${block.blockId} cannot-tell row states beforeIncrementalHydrationState ${JSON.stringify(row.beforeIncrementalHydrationState)}, where no state value is reported`,
      );
      assert.equal(
        row.afterState,
        null,
        `${what}: block ${block.blockId} cannot-tell row states afterState ${JSON.stringify(row.afterState)}, where no state value is reported`,
      );
      assert.equal(
        row.afterIncrementalHydrationState,
        null,
        `${what}: block ${block.blockId} cannot-tell row states afterIncrementalHydrationState ${JSON.stringify(row.afterIncrementalHydrationState)}, where no state value is reported`,
      );
      assert.equal(
        row.reason,
        expected.reason,
        `${what}: block ${block.blockId} reason is ${JSON.stringify(row.reason)}, where ${JSON.stringify(expected.reason)} is expected`,
      );
    }
  }
  return result;
}

const COMMITTED_EXPECTATIONS = [{ outcome: MOVED }];

/**
 * Assert the answer's stated observation-window pairing limit, naming the module and the word.
 * @param {Record<string, any>} result
 * @param {string} what
 */
function assertLimit(result, what) {
  assert.equal(
    result.limit,
    LIMIT,
    `${what}: ${MODULE_REL} answered limit ${JSON.stringify(result.limit)} where it states the observation-window pairing limit ${JSON.stringify(LIMIT)}`,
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
      `${what}: the refusal must name ${JSON.stringify(needle)}; it produced ${JSON.stringify(failure.message.slice(0, 600))}`,
    );
  }
  return failure;
}

/**
 * One in-memory mutation of the committed module source, evaluated in a fresh bare vm context.
 * @param {string} anchor
 * @param {string} replacement
 * @param {string} label
 * @returns {string}
 */
function mutantSource(anchor, replacement, label) {
  const original = readWorking(MODULE_REL);
  const mutated = replaceOnce(original, anchor, replacement, label);
  assert.notEqual(
    mutated,
    original,
    `${label}: the in-memory mutation did not move the source`,
  );
  return mutated;
}

/**
 * The record copy with its after observation carrying the given triggers, so a trigger pin reads
 * the copy rather than the committed record.
 * @param {string[]} triggers
 * @returns {Record<string, any>}
 */
function withAfterTriggers(triggers) {
  const copy = clone(recorded());
  copy.observations[1].triggers = triggers;
  return copy;
}

/**
 * The record copy whose second block borrows the SSR block's before observation: the one
 * observation `ssr-fixture-b0:before` is named by both blocks' before side, so neither block
 * answers a movement from it.
 * @returns {Record<string, any>}
 */
function sharedBorrowingRecord() {
  const copy = clone(recorded());
  const neighbourAfter = clone(copy.observations[1]);
  neighbourAfter.observationId = `${BORROWER_BLOCK_ID}:after`;
  neighbourAfter.blockId = BORROWER_BLOCK_ID;
  neighbourAfter.state = 'complete';
  neighbourAfter.incrementalHydrationState = 'dehydrated';
  neighbourAfter.triggers = [BORROWED_TRIGGER];
  copy.observations.push(neighbourAfter);
  copy.blocks.push({
    blockId: BORROWER_BLOCK_ID,
    beforeId: BEFORE_ID,
    afterId: `${BORROWER_BLOCK_ID}:after`,
  });
  return copy;
}

/**
 * The record copy whose second block carries its own before and after observations as a genuine
 * movement, so a mutant reading the first block's before observation instead reddens.
 * @returns {Record<string, any>}
 */
function neighbourMovementRecord() {
  const copy = clone(recorded());
  const neighbourBefore = clone(copy.observations[0]);
  neighbourBefore.observationId = `${BORROWER_BLOCK_ID}:before`;
  neighbourBefore.blockId = BORROWER_BLOCK_ID;
  neighbourBefore.triggers = [BORROWED_TRIGGER];
  const neighbourAfter = clone(copy.observations[1]);
  neighbourAfter.observationId = `${BORROWER_BLOCK_ID}:after`;
  neighbourAfter.blockId = BORROWER_BLOCK_ID;
  neighbourAfter.state = 'complete';
  neighbourAfter.incrementalHydrationState = 'dehydrated';
  neighbourAfter.triggers = [BORROWED_TRIGGER];
  copy.observations.push(neighbourBefore, neighbourAfter);
  copy.blocks.push({
    blockId: BORROWER_BLOCK_ID,
    beforeId: `${BORROWER_BLOCK_ID}:before`,
    afterId: `${BORROWER_BLOCK_ID}:after`,
  });
  return copy;
}

/**
 * The pin that no block reads a movement from an observation a neighbour also names: both blocks of
 * the shared record answer cannot-tell with shared-or-unreadable-observation, no trigger string and
 * no state value, and the refusal names both blocks.
 * @param {(record: any) => any} join
 * @param {Record<string, any>} record
 * @param {string} what
 * @returns {Record<string, any>}
 */
function assertNoBorrowing(join, record, what) {
  const result = join(record);
  assert.equal(
    result.blocks.length,
    record.blocks.length,
    `${what}: row count ${String(result.blocks.length)} where the record carries ${String(record.blocks.length)} block(s) ${JSON.stringify(record.blocks.map((block) => block.blockId))}`,
  );
  const sharedId = record.blocks[1].beforeId;
  for (const row of result.blocks) {
    assert.equal(
      row.outcome,
      CANNOT_TELL,
      `${what}: block ${row.id} outcome is ${JSON.stringify(row.outcome)} naming triggers ${JSON.stringify(row.triggers)}, where block ${BLOCK_ID} and block ${BORROWER_BLOCK_ID} share the observation ${sharedId} and neither block answers a movement from a borrowed observation`,
    );
    assert.equal(
      row.triggers,
      null,
      `${what}: block ${row.id} cannot-tell row names triggers ${JSON.stringify(row.triggers)}, where no trigger string is reported`,
    );
    assert.equal(
      row.reason,
      'shared-or-unreadable-observation',
      `${what}: block ${row.id} reason is ${JSON.stringify(row.reason)}, where block ${BLOCK_ID} and block ${BORROWER_BLOCK_ID} share the observation ${sharedId}`,
    );
  }
  assert.equal(
    result.reason,
    'shared-or-unreadable-observation',
    `${what}: answer reason is ${JSON.stringify(result.reason)}, where block ${BLOCK_ID} and block ${BORROWER_BLOCK_ID} share the observation ${sharedId}`,
  );
  return result;
}

describe('SC1 over the committed record', () => {
  it('E1 the block whose recorded before and after states differ answers one moved row naming the block, its configured trigger strings verbatim in record order and the before and after state and incrementalHydrationState, with the stated limit', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const result = joinOver(source, record);
    assert.deepEqual(Object.keys(result), ANSWER_KEYS);
    assert.equal(
      result.state,
      'answered',
      `${MODULE_REL} answers ${JSON.stringify(result.state)} over ${RECORD_REL}`,
    );
    assert.equal(result.reason, null);
    assertLimit(result, `the committed record ${RECORD_REL}`);
    assert.deepEqual(result.observed, {
      blockCount: 1,
      observationCount: 2,
      observation: record.observation,
    });
    assert.deepEqual(
      result.blocks.map((row) => row.id),
      [BLOCK_ID],
      `${MODULE_REL} block row order is ${JSON.stringify(result.blocks.map((row) => row.id))}`,
    );

    const row = result.blocks[0];
    const before = observationOf(record, record.blocks[0].beforeId);
    const after = observationOf(record, record.blocks[0].afterId);
    const shape = readTriggerBlockShape(
      gitShowText(record.capture.head, SSR_DEFER_REL),
    );
    assert.deepEqual(Object.keys(row), ROW_KEYS);
    assert.equal(row.id, BLOCK_ID);
    assert.deepEqual(
      row.triggers,
      TRIGGERS,
      `${MODULE_REL} row for ${BLOCK_ID} names triggers ${JSON.stringify(row.triggers)}, where the record's after observation carries ${JSON.stringify(TRIGGERS)} in its own order`,
    );
    assert.deepEqual(row.triggers, after.triggers);
    assert.deepEqual(row.triggers, shape.after.values.triggers);
    assert.equal(
      row.beforeState,
      'initial',
      `${MODULE_REL} row for ${BLOCK_ID} beforeState is ${JSON.stringify(row.beforeState)}, where the before observation states initial`,
    );
    assert.equal(row.beforeState, before.state);
    assert.equal(row.beforeIncrementalHydrationState, 'dehydrated');
    assert.equal(
      row.beforeIncrementalHydrationState,
      before.incrementalHydrationState,
    );
    assert.equal(
      row.afterState,
      'complete',
      `${MODULE_REL} row for ${BLOCK_ID} afterState is ${JSON.stringify(row.afterState)}, where the after observation states complete`,
    );
    assert.equal(row.afterState, after.state);
    assert.equal(row.afterIncrementalHydrationState, 'hydrated');
    assert.equal(
      row.afterIncrementalHydrationState,
      after.incrementalHydrationState,
    );
    assert.equal(row.outcome, MOVED);
    assert.equal(row.reason, null);
    t.diagnostic(
      `E1: ${result.state} limit ${String(result.limit)}; ${BLOCK_ID} -> ${row.outcome} triggers ${JSON.stringify(row.triggers)}; state ${String(row.beforeState)} to ${String(row.afterState)}; incrementalHydrationState ${String(row.beforeIncrementalHydrationState)} to ${String(row.afterIncrementalHydrationState)}`,
    );
  });

  it('E1 E9 a block whose recorded before and after states are equal answers cannot-tell with no-observed-move and never a movement', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const equal = clone(record);
    equal.observations[1].state = equal.observations[0].state;
    equal.observations[1].incrementalHydrationState =
      equal.observations[0].incrementalHydrationState;
    const result = joinOver(source, equal);
    const row = result.blocks[0];
    assert.equal(
      row.outcome,
      CANNOT_TELL,
      `${MODULE_REL} row for ${BLOCK_ID} is ${JSON.stringify(row.outcome)} naming triggers ${JSON.stringify(row.triggers)}, where equal before and after states support no movement`,
    );
    assert.equal(
      row.reason,
      'no-observed-move',
      `${MODULE_REL} row for ${BLOCK_ID} reason is ${JSON.stringify(row.reason)}`,
    );
    assert.equal(row.triggers, null);
    assert.equal(row.beforeState, null);
    assert.equal(row.beforeIncrementalHydrationState, null);
    assert.equal(row.afterState, null);
    assert.equal(row.afterIncrementalHydrationState, null);
    assert.equal(result.state, CANNOT_TELL);
    assert.equal(result.limit, null);
    assert.equal(result.reason, 'no-observed-move');

    const onlyStateMoved = clone(record);
    onlyStateMoved.observations[1].incrementalHydrationState =
      onlyStateMoved.observations[0].incrementalHydrationState;
    const stateResult = joinOver(source, onlyStateMoved);
    assert.equal(
      stateResult.blocks[0].outcome,
      MOVED,
      `${MODULE_REL} answered ${JSON.stringify(stateResult.blocks[0].outcome)} where the two recorded state words differ`,
    );

    const onlyHydrationMoved = clone(record);
    onlyHydrationMoved.observations[1].state =
      onlyHydrationMoved.observations[0].state;
    const hydrationResult = joinOver(source, onlyHydrationMoved);
    assert.equal(
      hydrationResult.blocks[0].outcome,
      MOVED,
      `${MODULE_REL} answered ${JSON.stringify(hydrationResult.blocks[0].outcome)} where the two recorded incrementalHydrationState words differ`,
    );
    t.diagnostic(
      `E1/E9: equal states -> ${result.state}/${String(result.reason)}; a state-only move and an incrementalHydrationState-only move each answer ${MOVED}`,
    );
  });

  it('E10 E11 a block with no paired observation, no configured trigger string, a shared or unreadable observation answers cannot-tell with its closed reason and no trigger string', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();

    const unpaired = clone(record);
    unpaired.observations = [unpaired.observations[0]];
    const unpairedResult = joinOver(source, unpaired);
    assert.equal(unpairedResult.blocks[0].outcome, CANNOT_TELL);
    assert.equal(
      unpairedResult.blocks[0].reason,
      'no-paired-observation',
      `${MODULE_REL} row for ${BLOCK_ID} reason is ${JSON.stringify(unpairedResult.blocks[0].reason)} where the after observation is absent`,
    );
    assert.equal(unpairedResult.blocks[0].triggers, null);
    assert.equal(unpairedResult.state, CANNOT_TELL);
    assert.equal(unpairedResult.limit, null);

    const zeroTriggers = withAfterTriggers([]);
    const zeroResult = joinOver(source, zeroTriggers);
    assert.equal(zeroResult.blocks[0].outcome, CANNOT_TELL);
    assert.equal(
      zeroResult.blocks[0].reason,
      'zero-configured-triggers',
      `${MODULE_REL} row for ${BLOCK_ID} reason is ${JSON.stringify(zeroResult.blocks[0].reason)} where the after observation carries zero configured trigger strings`,
    );
    assert.equal(zeroResult.blocks[0].triggers, null);
    assert.equal(zeroResult.reason, 'zero-configured-triggers');

    const wrongSide = clone(record);
    wrongSide.observations[1].side = 'before';
    const wrongSideResult = joinOver(source, wrongSide);
    assert.equal(wrongSideResult.blocks[0].outcome, CANNOT_TELL);
    assert.equal(
      wrongSideResult.blocks[0].reason,
      'shared-or-unreadable-observation',
      `${MODULE_REL} row for ${BLOCK_ID} reason is ${JSON.stringify(wrongSideResult.blocks[0].reason)} where the after observation carries the side before`,
    );

    const duplicateId = clone(record);
    duplicateId.observations.push(clone(duplicateId.observations[1]));
    const duplicateResult = joinOver(source, duplicateId);
    assert.equal(duplicateResult.blocks[0].outcome, CANNOT_TELL);
    assert.equal(
      duplicateResult.blocks[0].reason,
      'shared-or-unreadable-observation',
      `${MODULE_REL} row for ${BLOCK_ID} reason is ${JSON.stringify(duplicateResult.blocks[0].reason)} where two observations carry one id`,
    );

    const neighbourBlockId = clone(record);
    neighbourBlockId.observations[1].blockId = 'neighbour-block';
    const neighbourResult = joinOver(source, neighbourBlockId);
    assert.equal(neighbourResult.blocks[0].outcome, CANNOT_TELL);
    assert.equal(
      neighbourResult.blocks[0].reason,
      'shared-or-unreadable-observation',
      `${MODULE_REL} row for ${BLOCK_ID} reason is ${JSON.stringify(neighbourResult.blocks[0].reason)} where the after observation names another block`,
    );

    const sharedResult = assertNoBorrowing(
      joinFromSource(source),
      sharedBorrowingRecord(),
      'an observation shared by two blocks',
    );
    assert.equal(sharedResult.state, CANNOT_TELL);
    assert.equal(sharedResult.limit, null);
    assert.equal(sharedResult.reason, 'shared-or-unreadable-observation');
    t.diagnostic(
      `E10/E11: no paired observation -> no-paired-observation; zero triggers -> zero-configured-triggers; wrong side, duplicate id, another block and a shared observation each answer shared-or-unreadable-observation with no trigger string`,
    );
  });

  it('E2 the trigger strings are the after observation’s own triggers array alone: verbatim, in the record’s order, never borrowed, re-ordered or de-duplicated', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const after = observationOf(record, AFTER_ID);
    const committed = joinOver(source, record).blocks[0];
    assert.deepEqual(
      committed.triggers,
      after.triggers,
      `${MODULE_REL} row for ${BLOCK_ID} names ${JSON.stringify(committed.triggers)}, where the after observation ${AFTER_ID} carries ${JSON.stringify(after.triggers)}`,
    );

    const ordered = withAfterTriggers([
      'zeta on idle',
      'alpha hydrate on interaction',
      'middle on timer',
    ]);
    const orderedRow = joinOver(source, ordered).blocks[0];
    assert.equal(orderedRow.outcome, MOVED);
    assert.deepEqual(
      orderedRow.triggers,
      ['zeta on idle', 'alpha hydrate on interaction', 'middle on timer'],
      `${MODULE_REL} re-sorted or re-ordered the trigger strings of ${BLOCK_ID} to ${JSON.stringify(orderedRow.triggers)}`,
    );

    const duplicated = withAfterTriggers([
      'on idle',
      'on idle',
      'hydrate on interaction',
    ]);
    const duplicatedRow = joinOver(source, duplicated).blocks[0];
    assert.deepEqual(
      duplicatedRow.triggers,
      ['on idle', 'on idle', 'hydrate on interaction'],
      `${MODULE_REL} de-duplicated the trigger strings of ${BLOCK_ID} to ${JSON.stringify(duplicatedRow.triggers)}`,
    );

    const beforeDiffers = clone(record);
    beforeDiffers.observations[0].triggers = ['on viewport', 'on idle'];
    const beforeDiffersRow = joinOver(source, beforeDiffers).blocks[0];
    assert.deepEqual(
      beforeDiffersRow.triggers,
      TRIGGERS,
      `${MODULE_REL} read the trigger strings of ${BLOCK_ID} from the before observation (${JSON.stringify(beforeDiffersRow.triggers)}), where the after observation carries ${JSON.stringify(TRIGGERS)}`,
    );
    t.diagnostic(
      `E2: committed ${JSON.stringify(committed.triggers)}; a three-string array ${JSON.stringify(orderedRow.triggers)} kept in its own order; a repeated string ${JSON.stringify(duplicatedRow.triggers)} kept; the before observation's different array did not reach the row`,
    );
  });

  it('E3 the trigger strings and state words are exact code points: no trimming, case folding, Unicode normalisation or HTML escaping', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const padded = withAfterTriggers([
      '  hydrate on interaction  ',
      'ON IDLE',
      '<b>on idle</b>',
      'e\u0301 on idle',
    ]);
    padded.observations[0].state = ' Initial ';
    padded.observations[1].state = 'COMPLETE';
    padded.observations[0].incrementalHydrationState = 'Dehydrated';
    padded.observations[1].incrementalHydrationState = 'HYDRATED';
    const row = joinOver(source, padded).blocks[0];
    assert.equal(row.outcome, MOVED);
    assert.deepEqual(
      row.triggers,
      [
        '  hydrate on interaction  ',
        'ON IDLE',
        '<b>on idle</b>',
        'e\u0301 on idle',
      ],
      `${MODULE_REL} formatted the trigger strings of ${BLOCK_ID} to ${JSON.stringify(row.triggers)}`,
    );
    assert.equal(
      row.beforeState,
      ' Initial ',
      `${MODULE_REL} formatted the beforeState of ${BLOCK_ID} to ${JSON.stringify(row.beforeState)}`,
    );
    assert.equal(
      row.afterState,
      'COMPLETE',
      `${MODULE_REL} formatted the afterState of ${BLOCK_ID} to ${JSON.stringify(row.afterState)}`,
    );
    assert.equal(
      row.beforeIncrementalHydrationState,
      'Dehydrated',
      `${MODULE_REL} formatted the beforeIncrementalHydrationState of ${BLOCK_ID} to ${JSON.stringify(row.beforeIncrementalHydrationState)}`,
    );
    assert.equal(
      row.afterIncrementalHydrationState,
      'HYDRATED',
      `${MODULE_REL} formatted the afterIncrementalHydrationState of ${BLOCK_ID} to ${JSON.stringify(row.afterIncrementalHydrationState)}`,
    );
    const committed = joinOver(source, record).blocks[0];
    for (const value of committed.triggers) {
      assert.equal(
        value.normalize('NFC') === value,
        true,
        `${MODULE_REL} normalised the trigger string ${JSON.stringify(value)}`,
      );
    }
    t.diagnostic(
      `E3: padded ${JSON.stringify(row.triggers[0])}, folded ${JSON.stringify(row.triggers[1])}, HTML ${JSON.stringify(row.triggers[2])} and decomposed ${JSON.stringify(row.triggers[3])} verbatim; states ${JSON.stringify(row.beforeState)} and ${JSON.stringify(row.afterState)} verbatim`,
    );
  });

  it('E20 N1 N7 the moved finding states the observation-window pairing limit, names no fired trigger and adds no cause, remedy, schematic or modern-Angular pattern', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const result = joinOver(source, record);
    assertLimit(result, `the committed record ${RECORD_REL}`);
    assert.deepEqual(
      Object.keys(result),
      ANSWER_KEYS,
      `${MODULE_REL} answered the extra key(s) ${JSON.stringify(Object.keys(result).filter((key) => !ANSWER_KEYS.includes(key)))}`,
    );
    const row = result.blocks[0];
    assert.deepEqual(
      Object.keys(row),
      ROW_KEYS,
      `${MODULE_REL} row for ${BLOCK_ID} carries the extra key(s) ${JSON.stringify(Object.keys(row).filter((key) => !ROW_KEYS.includes(key)))}`,
    );
    assert.equal(
      row.reason,
      null,
      `${MODULE_REL} row for ${BLOCK_ID} reason is ${JSON.stringify(row.reason)}, where a moved row names no cause, remedy or fired trigger`,
    );
    const withoutLimit = JSON.stringify(result).split(LIMIT).join('');
    assert.equal(
      withoutLimit.includes('fired'),
      false,
      `${MODULE_REL} answer names a fired trigger outside its stated limit: ${withoutLimit}`,
    );
    const masked = maskStringLiterals(source);
    for (const word of [
      'fired',
      'firedTrigger',
      'triggerFired',
      'cause',
      'remedy',
      'schematic',
    ]) {
      assert.equal(
        new RegExp(`\\b${word}\\b`).test(masked),
        false,
        `${MODULE_REL} names ${word} in code, where the finding names the observed states and the configured trigger strings only`,
      );
    }
    t.diagnostic(
      `E20: limit ${String(result.limit)}; the answer names no fired trigger, cause, remedy or schematic beyond the stated limit word`,
    );
  });
});

// ------------------------------------------------------------- the mutants ----

describe('the mutants', () => {
  it('a mutant hardcoding a trigger string reddens naming the block and both values', (t) => {
    const record = recorded();
    const source = mutantSource(
      "      copy(fieldOf(after, 'triggers'), 0, new Set()),",
      "      ['on viewport'],",
      'the hardcoded trigger mutant',
    );
    const failure = reddens(
      'a hardcoded trigger string',
      () =>
        assertScenario(
          joinFromSource(source),
          record,
          COMMITTED_EXPECTATIONS,
          'a hardcoded trigger string',
        ),
      [BLOCK_ID, 'on viewport', 'hydrate on interaction', 'on idle'],
    );
    t.diagnostic(
      `hardcoded trigger mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant taking a trigger string from the before field or from another block reddens naming the block and the string it changed', (t) => {
    const record = recorded();
    const copy = clone(record);
    copy.observations[0].triggers = ['on viewport'];
    const fieldSource = mutantSource(
      "      copy(fieldOf(after, 'triggers'), 0, new Set()),",
      "      copy(fieldOf(before, 'triggers'), 0, new Set()),",
      'the before-field trigger mutant',
    );
    const fieldFailure = reddens(
      'a trigger string taken from the before field',
      () =>
        assertScenario(
          joinFromSource(fieldSource),
          copy,
          COMMITTED_EXPECTATIONS,
          'a trigger string taken from the before field',
        ),
      [BLOCK_ID, 'on viewport', 'hydrate on interaction', 'on idle'],
    );
    t.diagnostic(
      `before-field trigger mutant red: ${fieldFailure.message.split('\n')[0]}`,
    );

    const twoBlocks = clone(record);
    const neighbourBefore = clone(twoBlocks.observations[0]);
    neighbourBefore.observationId = 'neighbour-block:before';
    neighbourBefore.blockId = 'neighbour-block';
    neighbourBefore.triggers = ['on viewport'];
    const neighbourAfter = clone(twoBlocks.observations[1]);
    neighbourAfter.observationId = 'neighbour-block:after';
    neighbourAfter.blockId = 'neighbour-block';
    neighbourAfter.triggers = ['on viewport'];
    twoBlocks.observations.push(neighbourBefore, neighbourAfter);
    twoBlocks.blocks.push({
      blockId: 'neighbour-block',
      beforeId: 'neighbour-block:before',
      afterId: 'neighbour-block:after',
    });
    const blockSource = mutantSource(
      '    return movedRow(block, before, after);',
      '    return movedRow(block, before, fieldOf(observations, 3));',
      'the another-block trigger mutant',
    );
    const blockFailure = reddens(
      'a trigger string taken from another block',
      () =>
        assertScenario(
          joinFromSource(blockSource),
          twoBlocks,
          [{ outcome: MOVED }, { outcome: MOVED }],
          'a trigger string taken from another block',
        ),
      [BLOCK_ID, 'on viewport', 'hydrate on interaction'],
    );
    t.diagnostic(
      `another-block trigger mutant red: ${blockFailure.message.split('\n')[0]}`,
    );
  });

  it('a mutant re-ordering the trigger array reddens naming the block and the order it changed', (t) => {
    const record = recorded();
    const source = mutantSource(
      "      copy(fieldOf(after, 'triggers'), 0, new Set()),",
      "      copy(fieldOf(after, 'triggers'), 0, new Set()).reverse(),",
      'the re-ordered trigger array mutant',
    );
    const failure = reddens(
      'a re-ordered trigger array',
      () =>
        assertScenario(
          joinFromSource(source),
          record,
          COMMITTED_EXPECTATIONS,
          'a re-ordered trigger array',
        ),
      [BLOCK_ID, 'on idle', 'hydrate on interaction'],
    );
    t.diagnostic(
      `re-ordered triggers mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant de-duplicating the trigger array reddens naming the block and the string it dropped', (t) => {
    const record = withAfterTriggers([
      'on idle',
      'on idle',
      'hydrate on interaction',
    ]);
    const source = mutantSource(
      "      copy(fieldOf(after, 'triggers'), 0, new Set()),",
      "      copy(fieldOf(after, 'triggers'), 0, new Set()).filter(function (value, at, all) { return all.indexOf(value) === at; }),",
      'the de-duplicated trigger array mutant',
    );
    const failure = reddens(
      'a de-duplicated trigger array',
      () =>
        assertScenario(
          joinFromSource(source),
          record,
          COMMITTED_EXPECTATIONS,
          'a de-duplicated trigger array',
        ),
      [BLOCK_ID, '["on idle","on idle","hydrate on interaction"]'],
    );
    t.diagnostic(
      `de-duplicated triggers mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant dropping a trigger string reddens naming the block and the string it dropped', (t) => {
    const record = recorded();
    const source = mutantSource(
      "      copy(fieldOf(after, 'triggers'), 0, new Set()),",
      "      copy(fieldOf(after, 'triggers'), 0, new Set()).slice(0, 1),",
      'the dropped trigger string mutant',
    );
    const failure = reddens(
      'a dropped trigger string',
      () =>
        assertScenario(
          joinFromSource(source),
          record,
          COMMITTED_EXPECTATIONS,
          'a dropped trigger string',
        ),
      [BLOCK_ID, 'on idle', 'hydrate on interaction'],
    );
    t.diagnostic(
      `dropped trigger mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant renaming the before state, the after state or the after hydration word reddens naming the block and the value it changed', (t) => {
    const record = recorded();
    const cases = [
      {
        what: 'a renamed before state',
        anchor: "      fieldOf(before, 'state'),",
        replacement: "      'loading',",
        needles: [BLOCK_ID, 'loading', 'initial', 'beforeState'],
      },
      {
        what: 'a renamed after state',
        anchor: "      fieldOf(after, 'state'),",
        replacement: "      'placeholder',",
        needles: [BLOCK_ID, 'placeholder', 'complete', 'afterState'],
      },
      {
        what: 'a renamed after incrementalHydrationState',
        anchor: "      fieldOf(after, 'incrementalHydrationState'),",
        replacement: "      'dehydrated',",
        needles: [
          BLOCK_ID,
          'dehydrated',
          'hydrated',
          'afterIncrementalHydrationState',
        ],
      },
    ];
    for (const entry of cases) {
      const source = mutantSource(
        entry.anchor,
        entry.replacement,
        `the ${entry.what} mutant`,
      );
      const failure = reddens(
        entry.what,
        () =>
          assertScenario(
            joinFromSource(source),
            record,
            COMMITTED_EXPECTATIONS,
            entry.what,
          ),
        entry.needles,
      );
      t.diagnostic(
        `${entry.what} mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('a mutant inventing a state movement the record does not carry, or reporting one for an equal-state block, reddens naming the block and the state', (t) => {
    const record = recorded();
    const equal = clone(record);
    equal.observations[1].state = equal.observations[0].state;
    equal.observations[1].incrementalHydrationState =
      equal.observations[0].incrementalHydrationState;
    const reported = mutantSource(
      '    if (beforeState === afterState && beforeIh === afterIh) {',
      '    if (false) {',
      'the reported movement mutant',
    );
    const reportedFailure = reddens(
      'a movement reported for an equal-state block',
      () =>
        assertScenario(
          joinFromSource(reported),
          equal,
          [{ outcome: CANNOT_TELL, reason: 'no-observed-move' }],
          'a movement reported for an equal-state block',
        ),
      [BLOCK_ID, '"moved"', 'initial'],
    );
    t.diagnostic(
      `reported movement mutant red: ${reportedFailure.message.split('\n')[0]}`,
    );

    const otherField = clone(equal);
    otherField.observations[1].hostNode = '<!--ngh=d9-->';
    const invented = mutantSource(
      '    if (beforeState === afterState && beforeIh === afterIh) {',
      "    if (fieldOf(before, 'hostNode') === fieldOf(after, 'hostNode')) {",
      'the invented movement mutant',
    );
    const inventedFailure = reddens(
      'a movement invented from a field that is not the state',
      () =>
        assertScenario(
          joinFromSource(invented),
          otherField,
          [{ outcome: CANNOT_TELL, reason: 'no-observed-move' }],
          'a movement invented from a field that is not the state',
        ),
      [BLOCK_ID, '"moved"', 'initial', 'dehydrated'],
    );
    t.diagnostic(
      `invented movement mutant red: ${inventedFailure.message.split('\n')[0]}`,
    );
  });

  it('a mutant borrowing an observation across blocks reddens naming both blocks and the borrowed trigger string', (t) => {
    const sharedSource = replaceOnce(
      replaceOnce(
        readWorking(MODULE_REL),
        "    if (\n      fieldOf(before, 'blockId') !== blockId ||\n      fieldOf(after, 'blockId') !== blockId\n    ) {",
        '    if (false) {',
        'the borrowed observation mutant block owner check',
      ),
      '      referencesTo(blocks, beforeId) > 1 ||\n      referencesTo(blocks, afterId) > 1\n',
      '      false\n',
      'the borrowed observation mutant shared check',
    );
    const sharedFailure = reddens(
      'an observation shared by two blocks',
      () =>
        assertNoBorrowing(
          joinFromSource(sharedSource),
          sharedBorrowingRecord(),
          'an observation shared by two blocks',
        ),
      [BLOCK_ID, BORROWER_BLOCK_ID, BEFORE_ID, '"moved"'],
    );
    t.diagnostic(
      `borrowed observation mutant red: ${sharedFailure.message.split('\n')[0]}`,
    );

    const beforeSource = mutantSource(
      '    const before = beforeFound.row;',
      '    const before = fieldOf(observations, 0);',
      'the borrowed before observation mutant',
    );
    const beforeFailure = reddens(
      'a before observation taken from the first block for its neighbour',
      () =>
        assertScenario(
          joinFromSource(beforeSource),
          neighbourMovementRecord(),
          [{ outcome: MOVED }, { outcome: MOVED }],
          'a before observation taken from the first block for its neighbour',
        ),
      [
        BORROWER_BLOCK_ID,
        BORROWED_TRIGGER,
        'cannot-tell',
        'shared-or-unreadable-observation',
      ],
    );
    t.diagnostic(
      `borrowed before observation mutant red: ${beforeFailure.message.split('\n')[0]}`,
    );
  });

  it('a mutant trimming or case-folding a trigger string reddens naming the block and the exact value it changed', (t) => {
    const padded = withAfterTriggers(['  hydrate on interaction  ', 'ON IDLE']);
    const trimmedSource = mutantSource(
      "      copy(fieldOf(after, 'triggers'), 0, new Set()),",
      "      copy(fieldOf(after, 'triggers'), 0, new Set()).map(function (value) { return String(value).trim(); }),",
      'the trimmed trigger string mutant',
    );
    const trimmedFailure = reddens(
      'a trimmed trigger string',
      () =>
        assertScenario(
          joinFromSource(trimmedSource),
          padded,
          COMMITTED_EXPECTATIONS,
          'a trimmed trigger string',
        ),
      [BLOCK_ID, '  hydrate on interaction  ', 'hydrate on interaction'],
    );
    t.diagnostic(
      `trimmed trigger mutant red: ${trimmedFailure.message.split('\n')[0]}`,
    );

    const mixed = withAfterTriggers(['HYDRATE ON INTERACTION', 'On Idle']);
    const foldedSource = mutantSource(
      "      copy(fieldOf(after, 'triggers'), 0, new Set()),",
      "      copy(fieldOf(after, 'triggers'), 0, new Set()).map(function (value) { return String(value).toLowerCase(); }),",
      'the case-folded trigger string mutant',
    );
    const foldedFailure = reddens(
      'a case-folded trigger string',
      () =>
        assertScenario(
          joinFromSource(foldedSource),
          mixed,
          COMMITTED_EXPECTATIONS,
          'a case-folded trigger string',
        ),
      [BLOCK_ID, 'HYDRATE ON INTERACTION', 'hydrate on interaction'],
    );
    t.diagnostic(
      `case-folded trigger mutant red: ${foldedFailure.message.split('\n')[0]}`,
    );
  });

  it('a mutant trimming the trigger array reddens naming the block and the array it changed', (t) => {
    const record = withAfterTriggers([
      'hydrate on interaction',
      ' ',
      'on idle',
    ]);
    const source = mutantSource(
      "      copy(fieldOf(after, 'triggers'), 0, new Set()),",
      "      copy(fieldOf(after, 'triggers'), 0, new Set()).filter(function (value) { return String(value).trim() !== ''; }),",
      'the trimmed trigger array mutant',
    );
    const failure = reddens(
      'a trimmed trigger array',
      () =>
        assertScenario(
          joinFromSource(source),
          record,
          COMMITTED_EXPECTATIONS,
          'a trimmed trigger array',
        ),
      [
        BLOCK_ID,
        '["hydrate on interaction"," ","on idle"]',
        '["hydrate on interaction","on idle"]',
      ],
    );
    t.diagnostic(
      `trimmed trigger array mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant claiming the record named a fired trigger reddens naming the block and the line it changed', (t) => {
    const record = recorded();
    const source = mutantSource(
      '      MOVED,\n      null,\n    );',
      "      MOVED,\n      'fired trigger: on idle',\n    );",
      'the fired-trigger claim mutant',
    );
    const failure = reddens(
      'a claim that the record named a fired trigger',
      () =>
        assertScenario(
          joinFromSource(source),
          record,
          COMMITTED_EXPECTATIONS,
          'a claim that the record named a fired trigger',
        ),
      [BLOCK_ID, 'fired trigger: on idle', 'reason null'],
    );
    t.diagnostic(
      `fired-trigger claim mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant dropping the stated limit word or adding a cause reddens naming the line it changed', (t) => {
    const record = recorded();
    const limitSource = mutantSource(
      '    const limit = answered ? LIMIT : null;',
      '    const limit = null;',
      'the dropped limit mutant',
    );
    const limitFailure = reddens(
      'a dropped observation-window pairing limit',
      () => assertLimit(joinOver(limitSource, record), 'a dropped limit'),
      [LIMIT, 'limit'],
    );
    t.diagnostic(
      `dropped limit mutant red: ${limitFailure.message.split('\n')[0]}`,
    );

    const causeSource = mutantSource(
      '    return {\n      state: state,\n      blocks: blocks,\n      limit: limit,\n      reason: reason,\n      observed: observed,\n    };',
      "    return {\n      state: state,\n      blocks: blocks,\n      limit: limit,\n      reason: reason,\n      observed: observed,\n      cause: 'the trigger never fired',\n    };",
      'the added cause mutant',
    );
    const causeFailure = reddens(
      'a cause added to the answer',
      () =>
        assertScenario(
          joinFromSource(causeSource),
          record,
          COMMITTED_EXPECTATIONS,
          'a cause added to the answer',
        ),
      ['cause', 'answer keys'],
    );
    t.diagnostic(
      `added cause mutant red: ${causeFailure.message.split('\n')[0]}`,
    );
  });
});

// -------------------------------------------------- the read-only seal ----

describe('the read-only seal', () => {
  it('every real file the suite read is byte-identical by sha256 at the end', () => {
    for (const [rel, atLoad] of WORKING_FILES) {
      const now = sha256(readFileSync(join(ROOT, ...rel.split('/'))));
      assert.equal(
        now,
        atLoad,
        `${rel} changed during this run (was ${atLoad}, now ${now}), so the suite is not read-only`,
      );
    }
    if (existsSync(RECORD_PATH)) {
      assert.equal(
        sha256(readFileSync(RECORD_PATH)),
        baseline,
        `${RECORD_REL} changed during this run, so the suite is not read-only`,
      );
    }
  });
});
