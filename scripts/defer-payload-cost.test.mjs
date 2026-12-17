// M081 T002 — the armed writer of `research/raw/m081-defer-payload-record.json` and the SC1 proof
// over the pure join `extension/defer-payload-cost.js`.
//
// The record is derived from the two committed observations read as text —
// `research/raw/ssr-defer.json` (the SSR defer block, `after.blocks["app-root"]` type 0, carrying
// the nine defer fields verbatim under `blockId: 'ssr-fixture-b0'` and paired with no entry) and
// `research/raw/ssr-transfer.json` (the three results' resource entries, whose ids derive from
// their result and entry positions, beside the labelled paired sample entry `labelled-sample-e0`
// carrying the six fields of the committed `/?transfer=0` entry verbatim). The labelled paired
// sample block `labelled-sample-b0` carries the same nine fields at `state: 'complete'` and
// `incrementalHydrationState: 'hydrated'`, the observation window covers its entry's `startTime`,
// and the one pair `{ blockId: 'labelled-sample-b0', entryId: 'labelled-sample-e0' }` names both.
// The record is a recorded sample and no live capture; `labelledSample` says so.
//
// A default run re-derives the record from the committed observations at the record's own
// `capture.head` through `git show` rather than the working tree, asserts the committed record is
// exactly that derivation, and hashes the record before and after so its own bytes did not move.
//
//   node --test scripts/defer-payload-cost.test.mjs
//
// `M081_CAPTURE=1` arms the one write. It re-derives, writes only when a value moved, refuses a
// candidate that is not the fixed point of its own default derivation, and a second armed run
// moves no byte:
//
//   M081_CAPTURE=1 node --test scripts/defer-payload-cost.test.mjs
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
  readDeferBlockShape,
  readResourceShape,
} from './defer-payload-readers.mjs';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/defer-payload-cost.test.mjs';
const MODULE_REL = 'extension/defer-payload-cost.js';
const RECORD_REL = 'research/raw/m081-defer-payload-record.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));
const RECORDINGS_REL = 'scripts/recordings.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';
const SSR_DEFER_REL = 'research/raw/ssr-defer.json';
const SSR_TRANSFER_REL = 'research/raw/ssr-transfer.json';

const SCHEMA = 'm081-defer-payload-record/v1';
const MILESTONE = 'M081';
const TASK = 'T002';
const QUESTION =
  'Which block facts, resource URL and transferSize byte cost does the defer-payload join pair from the record M081 writes, which block answers cannot-tell and what attribution limit does the joined answer state?';

const CAPTURE_ENV = 'M081_CAPTURE';
const ARM = `${CAPTURE_ENV}=1`;
const CHECK_COMMAND = `node --test ${SUITE_REL}`;
const CAPTURE_COMMAND = `${ARM} ${CHECK_COMMAND}`;
const ARMED = String(process.env[CAPTURE_ENV] ?? '').trim() === '1';

const READING =
  'the record is read back by its unarmed run, which re-derives the record from the two committed observations at capture.head and asserts this record is exactly that derivation while writing nothing; its head is held to capture.head rather than HEAD: the record states the commit it was captured at, and a later checkout compares the derivation against the tree at capture.head rather than against its own head, so a later task that moves the panel, the recordings manifest or anything else moves nothing in this derivation';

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
const RESOURCE_FIELDS = [
  'name',
  'initiatorType',
  'startTime',
  'duration',
  'transferSize',
  'responseStatus',
];
const PAIRING_FIELDS = [
  'observation',
  'pairs',
  'blockId',
  'entryId',
  'completed',
];
const JOINT_STATES = ['answered', 'cannot-tell'];
const JOINT_REASONS = [
  'no-paired-entry',
  'block-not-loaded',
  'missing-or-non-numeric-size',
  'shared-entry-or-block',
  'record-unreadable',
];
const LIMIT = 'observation-window-pairing-no-recorded-chunk-identity';
const COST = 'cost';
const CANNOT_TELL = 'cannot-tell';

const SSR_BLOCK_ID = 'ssr-fixture-b0';
const SAMPLE_BLOCK_ID = 'labelled-sample-b0';
const SAMPLE_ENTRY_ID = 'labelled-sample-e0';
const SAMPLE_LABEL = 'labelled-paired-sample';
const SAMPLE_STATEMENT =
  'This labelled paired sample is a recorded sample derived from the two committed observations; no live capture was taken.';
const TRANSFER_SAMPLE_PATH = '/?transfer=0';
const SAMPLE_NAME = 'http://localhost:4223/api/items';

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

/** @param {any[]} resources @param {string} entryId @returns {any} */
function entryById(resources, entryId) {
  return resources.find((entry) => entry.entryId === entryId);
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

/** @param {string} blockId @param {Record<string, any>} values @returns {Record<string, any>} */
function blockRow(blockId, values) {
  /** @type {Record<string, any>} */
  const block = { blockId: blockId };
  for (const field of BLOCK_FIELDS) block[field] = clone(values[field]);
  return block;
}

/** @param {string} entryId @param {Record<string, any>} entry @returns {Record<string, any>} */
function resourceRow(entryId, entry) {
  /** @type {Record<string, any>} */
  const resource = { entryId: entryId, completed: true };
  for (const field of RESOURCE_FIELDS) resource[field] = clone(entry[field]);
  return resource;
}

/**
 * The one derivation of the record from the two committed observations at one commit.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function deriveRecord(head) {
  const deferShape = readDeferBlockShape(gitShowText(head, SSR_DEFER_REL));
  const transferShape = readResourceShape(gitShowText(head, SSR_TRANSFER_REL));
  const afterValues = deferShape.after.values;
  assert.equal(
    deferShape.keys.length,
    BLOCK_FIELDS.length,
    `${SSR_DEFER_REL} carries ${String(deferShape.keys.length)} block keys, where the nine DEFER_FIELDS are expected`,
  );
  assert.equal(
    afterValues.state,
    'complete',
    `${SSR_DEFER_REL} after block state is ${JSON.stringify(afterValues.state)}, where the labelled sample and the SSR after block are complete`,
  );
  assert.equal(
    afterValues.incrementalHydrationState,
    'hydrated',
    `${SSR_DEFER_REL} after block incrementalHydrationState is ${JSON.stringify(afterValues.incrementalHydrationState)}, where it is hydrated`,
  );

  const ssrBlock = blockRow(SSR_BLOCK_ID, afterValues);
  const sampleValues = clone(afterValues);
  sampleValues.state = 'complete';
  sampleValues.incrementalHydrationState = 'hydrated';
  const sampleBlock = blockRow(SAMPLE_BLOCK_ID, sampleValues);

  /** @type {Array<Record<string, any>>} */
  const resources = [];
  let cursor = 0;
  for (
    let resultIndex = 0;
    resultIndex < transferShape.results.length;
    resultIndex += 1
  ) {
    const result = transferShape.results[resultIndex];
    for (let entryIndex = 0; entryIndex < result.entries; entryIndex += 1) {
      const found = transferShape.entries[cursor];
      cursor += 1;
      assert.equal(
        found.result,
        result.path,
        `${SSR_TRANSFER_REL} entry ${JSON.stringify(found.result)} is out of its result order against ${JSON.stringify(result.path)}`,
      );
      resources.push(
        resourceRow(
          `ssr-transfer-r${String(resultIndex)}-e${String(entryIndex)}`,
          found.entry,
        ),
      );
    }
  }
  assert.equal(
    cursor,
    transferShape.entries.length,
    `${SSR_TRANSFER_REL} entries were not all placed in their result positions`,
  );

  const sampleMatches = transferShape.entries.filter(
    (row) => row.result === TRANSFER_SAMPLE_PATH,
  );
  assert.equal(
    sampleMatches.length,
    1,
    `${SSR_TRANSFER_REL} carries ${String(sampleMatches.length)} entry row(s) for ${TRANSFER_SAMPLE_PATH}, where the labelled sample is that one committed entry`,
  );
  const sampleEntry = resourceRow(SAMPLE_ENTRY_ID, sampleMatches[0].entry);
  resources.push(sampleEntry);

  const span = {
    startTime: sampleEntry.startTime,
    endTime: sampleEntry.startTime + sampleEntry.duration,
  };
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
    observation: { window: span },
    blocks: [ssrBlock, sampleBlock],
    resources: resources,
    pairs: [{ blockId: SAMPLE_BLOCK_ID, entryId: SAMPLE_ENTRY_ID }],
    labelledSample: {
      label: SAMPLE_LABEL,
      blockId: SAMPLE_BLOCK_ID,
      entryId: SAMPLE_ENTRY_ID,
      statement: SAMPLE_STATEMENT,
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
  describe('the defer-payload record, armed', () => {
    it('M081_CAPTURE=1 re-derives, writes only what moved, and a second armed run changes no byte', (t) => {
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

describe('the defer-payload record', () => {
  it('unarmed: the record is exactly what its capture head derives from the committed observations', (t) => {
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

  it('the record carries the SSR block verbatim with no pair, the three results resource entries and the labelled paired sample', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const deferShape = readDeferBlockShape(gitShowText(head, SSR_DEFER_REL));
    const transferShape = readResourceShape(
      gitShowText(head, SSR_TRANSFER_REL),
    );
    const afterValues = deferShape.after.values;
    assert.deepEqual(
      record.blocks.map((block) => block.blockId),
      [SSR_BLOCK_ID, SAMPLE_BLOCK_ID],
      `${RECORD_REL} block order is ${JSON.stringify(record.blocks.map((block) => block.blockId))}`,
    );
    const ssrBlock = record.blocks[0];
    assert.equal(ssrBlock.blockId, SSR_BLOCK_ID);
    assert.deepEqual(
      Object.keys(ssrBlock),
      ['blockId', ...BLOCK_FIELDS],
      `${RECORD_REL} SSR block keys are ${JSON.stringify(Object.keys(ssrBlock))}`,
    );
    assert.deepEqual(
      Object.keys(ssrBlock).slice(1),
      deferShape.keys,
      `${RECORD_REL} SSR block fields ${JSON.stringify(Object.keys(ssrBlock).slice(1))} differ from the committed nine ${JSON.stringify(deferShape.keys)}`,
    );
    for (const field of BLOCK_FIELDS) {
      assert.deepEqual(
        ssrBlock[field],
        afterValues[field],
        `${RECORD_REL} SSR block ${field} is ${JSON.stringify(ssrBlock[field])}, where the committed after block carries ${JSON.stringify(afterValues[field])}`,
      );
    }
    const sampleBlock = record.blocks[1];
    assert.equal(sampleBlock.blockId, SAMPLE_BLOCK_ID);
    assert.equal(sampleBlock.state, 'complete');
    assert.equal(sampleBlock.incrementalHydrationState, 'hydrated');
    assert.deepEqual(
      Object.keys(sampleBlock),
      ['blockId', ...BLOCK_FIELDS],
      `${RECORD_REL} labelled sample block keys are ${JSON.stringify(Object.keys(sampleBlock))}`,
    );
    for (const field of BLOCK_FIELDS) {
      assert.deepEqual(
        sampleBlock[field],
        afterValues[field],
        `${RECORD_REL} labelled sample block ${field} is ${JSON.stringify(sampleBlock[field])}, where the after block carries ${JSON.stringify(afterValues[field])}`,
      );
    }

    assert.equal(transferShape.resultCount, 3);
    assert.deepEqual(
      transferShape.results.map((result) => [result.path, result.entries]),
      [
        ['/', 0],
        [TRANSFER_SAMPLE_PATH, 1],
        ['/client', 1],
      ],
      `${SSR_TRANSFER_REL} per-result entry counts moved: ${JSON.stringify(transferShape.results)}`,
    );
    /** @type {Array<{ entryId: string, entry: Record<string, any> }>} */
    const expectedEntries = [];
    let cursor = 0;
    for (
      let resultIndex = 0;
      resultIndex < transferShape.results.length;
      resultIndex += 1
    ) {
      const result = transferShape.results[resultIndex];
      for (let entryIndex = 0; entryIndex < result.entries; entryIndex += 1) {
        expectedEntries.push({
          entryId: `ssr-transfer-r${String(resultIndex)}-e${String(entryIndex)}`,
          entry: transferShape.entries[cursor].entry,
        });
        cursor += 1;
      }
    }
    assert.equal(
      expectedEntries.length,
      2,
      `the three committed results carry ${String(expectedEntries.length)} resource entries, where 0 + 1 + 1 = 2 are expected`,
    );
    assert.equal(
      record.resources.length,
      3,
      `${RECORD_REL} carries ${String(record.resources.length)} resource entries, where the two committed result entries and the labelled sample make three`,
    );
    for (let index = 0; index < expectedEntries.length; index += 1) {
      const row = record.resources[index];
      const expected = expectedEntries[index];
      assert.equal(
        row.entryId,
        expected.entryId,
        `${RECORD_REL} resource ${String(index)} entryId is ${JSON.stringify(row.entryId)}, where result and entry positions derive ${JSON.stringify(expected.entryId)}`,
      );
      assert.equal(row.completed, true);
      assert.deepEqual(
        Object.keys(row),
        ['entryId', 'completed', ...RESOURCE_FIELDS],
        `${RECORD_REL} resource ${expected.entryId} keys are ${JSON.stringify(Object.keys(row))}`,
      );
      for (const field of RESOURCE_FIELDS) {
        assert.deepEqual(
          row[field],
          expected.entry[field],
          `${RECORD_REL} resource ${expected.entryId} ${field} is ${JSON.stringify(row[field])}, where the committed entry carries ${JSON.stringify(expected.entry[field])}`,
        );
      }
    }
    const sampleSource = transferShape.entries.find(
      (row) => row.result === TRANSFER_SAMPLE_PATH,
    ).entry;
    const sampleEntry = record.resources[2];
    assert.equal(sampleEntry.entryId, SAMPLE_ENTRY_ID);
    assert.equal(sampleEntry.completed, true);
    for (const field of RESOURCE_FIELDS) {
      assert.deepEqual(
        sampleEntry[field],
        sampleSource[field],
        `${RECORD_REL} labelled sample entry ${field} is ${JSON.stringify(sampleEntry[field])}, where the committed ${TRANSFER_SAMPLE_PATH} entry carries ${JSON.stringify(sampleSource[field])}`,
      );
    }

    assert.deepEqual(
      record.pairs,
      [{ blockId: SAMPLE_BLOCK_ID, entryId: SAMPLE_ENTRY_ID }],
      `${RECORD_REL} pairs are ${JSON.stringify(record.pairs)}`,
    );
    for (const pair of record.pairs) {
      assert.notEqual(
        pair.blockId,
        SSR_BLOCK_ID,
        `${RECORD_REL} pairs the SSR block ${JSON.stringify(pair)}`,
      );
      assert.ok(
        pair.entryId !== 'ssr-transfer-r1-e0' &&
          pair.entryId !== 'ssr-transfer-r2-e0',
        `${RECORD_REL} pairs a committed result entry ${JSON.stringify(pair)}`,
      );
    }

    assert.deepEqual(Object.keys(record.observation), ['window']);
    const span = record.observation.window;
    assert.deepEqual(Object.keys(span), ['startTime', 'endTime']);
    assert.ok(
      Number.isFinite(span.startTime) &&
        Number.isFinite(span.endTime) &&
        span.startTime >= 0 &&
        span.endTime >= span.startTime,
      `${RECORD_REL} observation window is ${JSON.stringify(span)}`,
    );
    assert.ok(
      span.startTime <= sampleEntry.startTime &&
        sampleEntry.startTime <= span.endTime,
      `${RECORD_REL} observation window ${JSON.stringify(span)} does not cover the labelled sample entry startTime ${String(sampleEntry.startTime)}`,
    );

    const labelled = record.labelledSample;
    assert.equal(labelled.label, SAMPLE_LABEL);
    assert.equal(labelled.blockId, SAMPLE_BLOCK_ID);
    assert.equal(labelled.entryId, SAMPLE_ENTRY_ID);
    assert.ok(
      typeof labelled.statement === 'string' &&
        labelled.statement.includes('recorded sample'),
      `${RECORD_REL} labelledSample.statement does not state that the sample is a recorded sample: ${JSON.stringify(labelled.statement)}`,
    );
    assert.ok(
      labelled.statement.includes('no live capture'),
      `${RECORD_REL} labelledSample.statement does not state that no live capture was taken: ${JSON.stringify(labelled.statement)}`,
    );
    t.diagnostic(
      `record rows: SSR ${SSR_BLOCK_ID} ${JSON.stringify(ssrBlock.state)}/${JSON.stringify(ssrBlock.incrementalHydrationState)} unpaired; sample ${SAMPLE_BLOCK_ID} paired to ${SAMPLE_ENTRY_ID} (${sampleEntry.name}, transferSize ${String(sampleEntry.transferSize)}); window ${JSON.stringify(span)}; resources ${record.resources.map((row) => row.entryId).join(', ')}`,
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
      gate.indexOf(`'${SUITE_REL}':`) >
        gate.indexOf("'scripts/defer-payload-cost-inputs.test.mjs':"),
      `${GATE_REL}'s row for ${SUITE_REL} is not appended after the earlier blocks, so it would move a cited line above it`,
    );
    t.diagnostic(
      `manifest: ${RECORDINGS_REL} row for ${RECORD_REL} names ${SUITE_REL} with ${ARM}; ${GATE_REL} carries its SUITE_DIFF_REASONS row after ${'scripts/defer-payload-cost-inputs.test.mjs'}`,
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
    typeof context.deferPayloadCost,
    'function',
    `${MODULE_REL} publishes no deferPayloadCost function`,
  );
  return (record) => host(context.deferPayloadCost(record));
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

const PUBLISH_ANCHOR =
  '  globalThis.angularAiDeferPayloadCost = deferPayloadCost;';

describe('the pure join in a bare vm context', () => {
  it('the module publishes the join and the six field lists on the global object of a bare context', (t) => {
    const source = readWorking(MODULE_REL);
    const context = evaluateContext(source);
    assert.equal(typeof context.deferPayloadCost, 'function');
    assert.equal(
      context.angularAiDeferPayloadCost,
      context.deferPayloadCost,
      `${MODULE_REL} publishes two different functions under its two names`,
    );
    assert.equal(context.deferPayloadCost.length, 1);
    assert.deepEqual(host(context.DEFER_FIELDS), BLOCK_FIELDS);
    assert.deepEqual(host(context.RESOURCE_FIELDS), RESOURCE_FIELDS);
    assert.deepEqual(host(context.PAIRING_FIELDS), PAIRING_FIELDS);
    assert.deepEqual(host(context.STATES), JOINT_STATES);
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
      `published: join arity ${String(context.deferPayloadCost.length)}, DEFER_FIELDS ${String(host(context.DEFER_FIELDS).length)}, RESOURCE_FIELDS ${String(host(context.RESOURCE_FIELDS).length)}, PAIRING_FIELDS ${String(host(context.PAIRING_FIELDS).length)}, STATES ${JSON.stringify(host(context.STATES))}, REASONS ${String(host(context.REASONS).length)}, LIMIT ${String(context.LIMIT)}`,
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
    const first = host(context.deferPayloadCost(input));
    const second = host(context.deferPayloadCost(input));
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

  it('a record with zero blocks answers cannot-tell with blocks [], reason no-paired-entry and limit null, and an empty resource list answers no-paired-entry', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const emptyBlocks = clone(record);
    emptyBlocks.blocks = [];
    emptyBlocks.pairs = [];
    const zero = joinOver(source, emptyBlocks);
    assert.equal(zero.state, CANNOT_TELL);
    assert.deepEqual(zero.blocks, []);
    assert.equal(zero.limit, null);
    assert.equal(zero.reason, 'no-paired-entry');
    assert.deepEqual(zero.observed, {
      blockCount: 0,
      resourceCount: 3,
      window: record.observation.window,
    });

    const emptyResources = clone(record);
    emptyResources.resources = [];
    const noEntry = joinOver(source, emptyResources);
    assert.equal(noEntry.state, CANNOT_TELL);
    assert.equal(noEntry.limit, null);
    assert.equal(noEntry.reason, 'no-paired-entry');
    assert.equal(noEntry.blocks.length, 2);
    assert.equal(noEntry.blocks[1].outcome, CANNOT_TELL);
    assert.equal(noEntry.blocks[1].reason, 'no-paired-entry');
    assert.equal(noEntry.blocks[1].transferSize, null);
    assert.equal(
      noEntry.blocks.some((row) => row.outcome === COST),
      false,
      'an empty resource list must answer no cost row',
    );
    t.diagnostic(
      `empty: zero blocks -> ${zero.state}/${zero.reason}; empty resources -> ${noEntry.state}/${noEntry.reason}, block ${noEntry.blocks[1].id} ${noEntry.blocks[1].reason}`,
    );
  });

  it('a record or row that is not the shape answers record-unreadable with blocks [] and no cost', (t) => {
    const source = readWorking(MODULE_REL);
    const cases = [
      ['a null record', () => null],
      [
        'an absent observation',
        (copy) => {
          delete copy.observation;
          return copy;
        },
      ],
      [
        'a reversed observation window',
        (copy) => {
          copy.observation.window.endTime =
            copy.observation.window.startTime - 1;
          return copy;
        },
      ],
      [
        'a negative observation window',
        (copy) => {
          copy.observation.window.startTime = -1;
          return copy;
        },
      ],
      [
        'a block missing one defer field',
        (copy) => {
          delete copy.blocks[1].triggers;
          return copy;
        },
      ],
      [
        'a block whose triggers are not a string list',
        (copy) => {
          copy.blocks[1].triggers = 'hydrate on interaction';
          return copy;
        },
      ],
      [
        'a resource missing its name',
        (copy) => {
          delete copy.resources[2].name;
          return copy;
        },
      ],
      [
        'a resource whose completed is not a boolean',
        (copy) => {
          copy.resources[2].completed = 'yes';
          return copy;
        },
      ],
      [
        'a pair with a non-string entry id',
        (copy) => {
          copy.pairs[0].entryId = 372;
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
        JSON.stringify(result).includes('"outcome":"cost"'),
        false,
        `${what}: a record-unreadable answer must carry no cost row`,
      );
    }
    t.diagnostic(
      `unreadable: ${String(cases.length)} malformed in-memory records each answered cannot-tell/record-unreadable with blocks []`,
    );
  });
});

// -------------------------------------------------------------- SC1 pins ----

/**
 * Assert one record's answer against explicit expectations, naming the block, the resource and
 * both values on every refusal.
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
    `${what}: row count ${String(result.blocks.length)} where the record carries ${String(record.blocks.length)} blocks ${JSON.stringify(record.blocks.map((block) => block.blockId))}`,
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
    assert.equal(
      row.state,
      block.state,
      `${what}: block ${block.blockId} state is ${JSON.stringify(row.state)}, where the block states ${JSON.stringify(block.state)}`,
    );
    assert.equal(
      row.incrementalHydrationState,
      block.incrementalHydrationState,
      `${what}: block ${block.blockId} incrementalHydrationState is ${JSON.stringify(row.incrementalHydrationState)}, where the block states ${JSON.stringify(block.incrementalHydrationState)}`,
    );
    assert.deepEqual(
      row.triggers,
      block.triggers,
      `${what}: block ${block.blockId} triggers are ${JSON.stringify(row.triggers)}, where the block states ${JSON.stringify(block.triggers)}`,
    );
    assert.deepEqual(
      Object.keys(row),
      ROW_KEYS,
      `${what}: block ${block.blockId} row keys are ${JSON.stringify(Object.keys(row))}`,
    );
    if (expected.outcome === COST) {
      const entry = entryById(record.resources, expected.entryId);
      assert.ok(
        entry !== undefined,
        `${what}: the expectation names entry ${expected.entryId} the record does not carry`,
      );
      assert.equal(
        row.outcome,
        COST,
        `${what}: block ${block.blockId} outcome is ${JSON.stringify(row.outcome)} (reason ${JSON.stringify(row.reason)}), where the loaded paired block answers a cost row for resource ${JSON.stringify(entry.name)}`,
      );
      assert.equal(
        row.name,
        entry.name,
        `${what}: block ${block.blockId} named resource ${JSON.stringify(row.name)}, where the paired entry ${entry.entryId} carries ${JSON.stringify(entry.name)}`,
      );
      assert.equal(
        row.transferSize,
        entry.transferSize,
        `${what}: block ${block.blockId} resource ${JSON.stringify(entry.name)} transferSize is ${JSON.stringify(row.transferSize)}, where the paired entry states ${JSON.stringify(entry.transferSize)}`,
      );
      assert.equal(
        row.field,
        'transferSize',
        `${what}: block ${block.blockId} resource ${JSON.stringify(entry.name)} field is ${JSON.stringify(row.field)}, where the join read transferSize`,
      );
      assert.equal(
        row.reason,
        null,
        `${what}: block ${block.blockId} resource ${JSON.stringify(entry.name)} reason is ${JSON.stringify(row.reason)}, where a cost row carries no reason`,
      );
    } else {
      assert.equal(
        row.outcome,
        CANNOT_TELL,
        `${what}: block ${block.blockId} outcome is ${JSON.stringify(row.outcome)} naming ${JSON.stringify(row.name)} ${JSON.stringify(row.transferSize)}, where the record supports no cost`,
      );
      assert.equal(
        row.name,
        null,
        `${what}: block ${block.blockId} cannot-tell row names ${JSON.stringify(row.name)}, where no resource is attributed`,
      );
      assert.equal(
        row.transferSize,
        null,
        `${what}: block ${block.blockId} cannot-tell row states ${JSON.stringify(row.transferSize)}, where no cost is reported`,
      );
      assert.equal(
        row.field,
        null,
        `${what}: block ${block.blockId} cannot-tell row names field ${JSON.stringify(row.field)}, where no field is reported`,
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

const COMMITTED_EXPECTATIONS = [
  { outcome: CANNOT_TELL, reason: 'no-paired-entry' },
  { outcome: COST, entryId: SAMPLE_ENTRY_ID },
];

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

describe('SC1 over the committed record', () => {
  it('E1 the loaded-and-paired block answers one cost row naming the block facts, the entry name verbatim, its transferSize verbatim and the field transferSize, with the stated limit', (t) => {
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
    assert.equal(result.limit, LIMIT);
    assert.deepEqual(result.observed, {
      blockCount: 2,
      resourceCount: 3,
      window: record.observation.window,
    });
    assert.deepEqual(
      result.blocks.map((row) => row.id),
      [SSR_BLOCK_ID, SAMPLE_BLOCK_ID],
      `${MODULE_REL} block row order is ${JSON.stringify(result.blocks.map((row) => row.id))}`,
    );

    const ssrRow = result.blocks[0];
    assert.equal(ssrRow.id, SSR_BLOCK_ID);
    assert.equal(ssrRow.state, record.blocks[0].state);
    assert.equal(
      ssrRow.incrementalHydrationState,
      record.blocks[0].incrementalHydrationState,
    );
    assert.deepEqual(ssrRow.triggers, record.blocks[0].triggers);
    assert.equal(
      ssrRow.outcome,
      CANNOT_TELL,
      `${MODULE_REL} row for ${SSR_BLOCK_ID} is ${JSON.stringify(ssrRow.outcome)} (name ${JSON.stringify(ssrRow.name)}, transferSize ${JSON.stringify(ssrRow.transferSize)}), where the unpaired SSR block answers cannot-tell with no cost`,
    );
    assert.equal(ssrRow.name, null);
    assert.equal(ssrRow.transferSize, null);
    assert.equal(ssrRow.field, null);
    assert.equal(ssrRow.reason, 'no-paired-entry');

    const sampleRow = result.blocks[1];
    assert.equal(sampleRow.id, SAMPLE_BLOCK_ID);
    assert.equal(sampleRow.state, 'complete');
    assert.equal(sampleRow.incrementalHydrationState, 'hydrated');
    assert.deepEqual(sampleRow.triggers, ['hydrate on interaction', 'on idle']);
    assert.equal(sampleRow.outcome, COST);
    assert.equal(sampleRow.name, SAMPLE_NAME);
    assert.equal(sampleRow.transferSize, 372);
    assert.equal(sampleRow.field, 'transferSize');
    assert.equal(sampleRow.reason, null);
    const sampleEntry = entryById(record.resources, SAMPLE_ENTRY_ID);
    assert.equal(sampleRow.name, sampleEntry.name);
    assert.equal(sampleRow.transferSize, sampleEntry.transferSize);
    t.diagnostic(
      `E1: ${result.state} limit ${String(result.limit)}; ${SSR_BLOCK_ID} -> ${ssrRow.outcome}/${ssrRow.reason}; ${SAMPLE_BLOCK_ID} -> ${sampleRow.outcome} ${sampleRow.name} transferSize ${String(sampleRow.transferSize)} field ${String(sampleRow.field)}`,
    );
  });

  it('E1 a non-loaded block paired with a completed entry reports cannot-tell and never a cost', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const cases = [
      [
        'state initial',
        (block) => {
          block.state = 'initial';
        },
      ],
      [
        'state placeholder',
        (block) => {
          block.state = 'placeholder';
        },
      ],
      [
        'state loading',
        (block) => {
          block.state = 'loading';
        },
      ],
      [
        'state error',
        (block) => {
          block.state = 'error';
        },
      ],
      [
        'incrementalHydrationState dehydrated',
        (block) => {
          block.incrementalHydrationState = 'dehydrated';
        },
      ],
      [
        'incrementalHydrationState not-configured',
        (block) => {
          block.incrementalHydrationState = 'not-configured';
        },
      ],
    ];
    for (const [what, mutate] of cases) {
      const copy = clone(record);
      mutate(copy.blocks[1]);
      const result = joinOver(source, copy);
      const row = result.blocks[1];
      assert.equal(
        row.outcome,
        CANNOT_TELL,
        `${what}: block ${SAMPLE_BLOCK_ID} outcome is ${JSON.stringify(row.outcome)} naming ${JSON.stringify(row.name)} ${JSON.stringify(row.transferSize)}, where a non-loaded block supports no cost`,
      );
      assert.equal(
        row.reason,
        'block-not-loaded',
        `${what}: block ${SAMPLE_BLOCK_ID} reason is ${JSON.stringify(row.reason)}`,
      );
      assert.equal(row.name, null);
      assert.equal(row.transferSize, null);
      assert.equal(row.field, null);
      assert.equal(
        result.state,
        CANNOT_TELL,
        `${what}: state is ${result.state}`,
      );
      assert.equal(result.limit, null, `${what}: limit is not null`);
      assert.equal(
        result.blocks.some((entry) => entry.outcome === COST),
        false,
        `${what}: a non-loaded block must never answer a cost row`,
      );
    }
    t.diagnostic(
      `E1 non-loaded: ${String(cases.length)} in-memory record copies each answered cannot-tell/block-not-loaded for ${SAMPLE_BLOCK_ID} with no cost`,
    );
  });

  it('E2 the byte cost is the paired entry transferSize alone: 0 is answered as 0 with the field named and every unusable size answers cannot-tell', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const zero = clone(record);
    zero.resources[2].transferSize = 0;
    const zeroResult = joinOver(source, zero);
    assert.equal(zeroResult.state, 'answered');
    const zeroRow = zeroResult.blocks[1];
    assert.equal(zeroRow.outcome, COST);
    assert.equal(zeroRow.transferSize, 0);
    assert.equal(zeroRow.name, SAMPLE_NAME);
    assert.equal(zeroRow.field, 'transferSize');
    assert.equal(zeroRow.reason, null);

    const sizes = [
      [
        'absent',
        (entry) => {
          delete entry.transferSize;
        },
      ],
      [
        'null',
        (entry) => {
          entry.transferSize = null;
        },
      ],
      [
        'NaN',
        (entry) => {
          entry.transferSize = NaN;
        },
      ],
      [
        'a string',
        (entry) => {
          entry.transferSize = '372';
        },
      ],
      [
        'negative',
        (entry) => {
          entry.transferSize = -1;
        },
      ],
      [
        'infinite',
        (entry) => {
          entry.transferSize = Infinity;
        },
      ],
    ];
    for (const [what, mutate] of sizes) {
      const copy = clone(record);
      mutate(copy.resources[2]);
      const result = joinOver(source, copy);
      const row = result.blocks[1];
      assert.equal(
        row.outcome,
        CANNOT_TELL,
        `${what}: block ${SAMPLE_BLOCK_ID} outcome is ${JSON.stringify(row.outcome)} naming ${JSON.stringify(row.name)} ${JSON.stringify(row.transferSize)}, where a ${what} transferSize answers cannot-tell and never 0`,
      );
      assert.equal(
        row.reason,
        'missing-or-non-numeric-size',
        `${what}: block ${SAMPLE_BLOCK_ID} resource ${SAMPLE_NAME} reason is ${JSON.stringify(row.reason)}`,
      );
      assert.equal(
        row.name,
        null,
        `${what}: name is ${JSON.stringify(row.name)}`,
      );
      assert.equal(
        row.transferSize,
        null,
        `${what}: transferSize is ${JSON.stringify(row.transferSize)}, where an unusable size answers no number`,
      );
      assert.equal(row.field, null);
      assert.equal(result.state, CANNOT_TELL);
      assert.equal(result.limit, null);
    }

    const other = clone(record);
    other.resources[2].encodedBodySize = 999;
    other.resources[2].decodedBodySize = 888;
    other.resources[2].duration = 5;
    const otherResult = joinOver(source, other);
    assert.equal(
      otherResult.blocks[1].transferSize,
      372,
      `${MODULE_REL} read a byte-shaped field other than transferSize: ${String(otherResult.blocks[1].transferSize)}`,
    );
    t.diagnostic(
      'E2: measured 0 answers 0 with field transferSize; absent/null/NaN/string/negative/infinite each answer missing-or-non-numeric-size with no name and no number',
    );
  });

  it('E3 the URL and cost are exact code points: no trimming, URL normalisation, rounding or locale grouping', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const padded = clone(record);
    padded.resources[2].name = '  http://localhost:4223/api/items?x=1  ';
    const paddedRow = joinOver(source, padded).blocks[1];
    assert.equal(paddedRow.outcome, COST);
    assert.equal(
      paddedRow.name,
      '  http://localhost:4223/api/items?x=1  ',
      `padded resource URL is trimmed: ${JSON.stringify(paddedRow.name)}`,
    );
    const mixed = clone(record);
    mixed.resources[2].name = 'HTTP://LOCALHOST:4223/API/items';
    const mixedRow = joinOver(source, mixed).blocks[1];
    assert.equal(
      mixedRow.name,
      'HTTP://LOCALHOST:4223/API/items',
      `mixed-case resource URL is normalised: ${JSON.stringify(mixedRow.name)}`,
    );
    const fractional = clone(record);
    fractional.resources[2].transferSize = 1234.567;
    const fractionalRow = joinOver(source, fractional).blocks[1];
    assert.equal(fractionalRow.outcome, COST);
    assert.equal(
      fractionalRow.transferSize,
      1234.567,
      `fractional transferSize is rounded or formatted: ${JSON.stringify(fractionalRow.transferSize)}`,
    );
    assert.notEqual(fractionalRow.transferSize, 1235);
    t.diagnostic(
      `E3: padded ${JSON.stringify(paddedRow.name)}, mixed-case ${JSON.stringify(mixedRow.name)}, fractional ${String(fractionalRow.transferSize)} verbatim`,
    );
  });

  it('E4 blocks and their paired entries keep the record order and are never re-sorted', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const copy = clone(record);
    const extra = clone(copy.blocks[1]);
    extra.blockId = 'zeta-block';
    const extraEntry = clone(copy.resources[2]);
    extraEntry.entryId = 'zeta-entry';
    extraEntry.name = 'http://localhost:4223/zeta';
    extraEntry.transferSize = 20;
    extraEntry.startTime = 52;
    copy.blocks.splice(1, 0, extra);
    copy.resources.push(extraEntry);
    copy.pairs.push({ blockId: 'zeta-block', entryId: 'zeta-entry' });
    const result = joinOver(source, copy);
    assert.deepEqual(
      result.blocks.map((row) => row.id),
      [SSR_BLOCK_ID, 'zeta-block', SAMPLE_BLOCK_ID],
      `${MODULE_REL} re-sorted the block rows to ${JSON.stringify(result.blocks.map((row) => row.id))}, where the record order is ${JSON.stringify(copy.blocks.map((block) => block.blockId))}`,
    );
    assert.equal(result.blocks[1].outcome, COST);
    assert.equal(result.blocks[1].name, 'http://localhost:4223/zeta');
    assert.equal(result.blocks[1].transferSize, 20);
    assert.equal(result.blocks[2].outcome, COST);
    assert.equal(result.blocks[2].name, SAMPLE_NAME);
    assert.equal(result.blocks[2].transferSize, 372);
    t.diagnostic(
      `E4: row order ${JSON.stringify(result.blocks.map((row) => row.id))} preserved; zeta-block ${String(result.blocks[1].transferSize)}, ${SAMPLE_BLOCK_ID} ${String(result.blocks[2].transferSize)}`,
    );
  });

  it('E5 an entry the record pairs with one block is kept to that block and an unpaired entry is never a block cost', (t) => {
    const source = readWorking(MODULE_REL);
    const record = recorded();
    const copy = clone(record);
    copy.resources.unshift({
      entryId: 'unpaired-e0',
      completed: true,
      name: 'http://localhost:4223/unpaired',
      initiatorType: 'fetch',
      startTime: 51,
      duration: 5,
      transferSize: 999,
      responseStatus: 200,
    });
    const result = joinOver(source, copy);
    assert.equal(result.state, 'answered');
    assert.equal(result.blocks[0].outcome, CANNOT_TELL);
    assert.equal(result.blocks[1].outcome, COST);
    assert.equal(result.blocks[1].name, SAMPLE_NAME);
    assert.equal(result.blocks[1].transferSize, 372);
    assert.deepEqual(result.observed, {
      blockCount: 2,
      resourceCount: 4,
      window: record.observation.window,
    });
    for (const row of result.blocks) {
      assert.notEqual(
        row.name,
        'http://localhost:4223/unpaired',
        `${MODULE_REL} attributed the unpaired entry to block ${row.id}`,
      );
      assert.notEqual(
        row.transferSize,
        999,
        `${MODULE_REL} borrowed the unpaired entry transferSize for block ${row.id}`,
      );
    }
    t.diagnostic(
      `E5: unpaired ${'http://localhost:4223/unpaired'} 999 not attributed; ${SAMPLE_BLOCK_ID} stays ${result.blocks[1].name} ${String(result.blocks[1].transferSize)}`,
    );
  });
});

// ------------------------------------------------------------- the mutants ----

describe('the mutants', () => {
  it('a mutant hardcoding the cost reddens naming the block, the resource and both values', (t) => {
    const record = recorded();
    const source = mutantSource(
      '    return costRow(block, name, transferSize);',
      '    return costRow(block, name, 999);',
      'the hardcoded cost mutant',
    );
    const failure = reddens(
      'a hardcoded cost',
      () =>
        assertScenario(
          joinFromSource(source),
          record,
          COMMITTED_EXPECTATIONS,
          'a hardcoded cost',
        ),
      [SAMPLE_BLOCK_ID, SAMPLE_NAME, '999', '372'],
    );
    t.diagnostic(
      `hardcoded cost mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant reading encodedBodySize, decodedBodySize or duration reddens naming the block, the resource and both values', (t) => {
    const record = recorded();
    const cases = [
      ['encodedBodySize', 999],
      ['decodedBodySize', 888],
      ['duration', 77],
    ];
    for (const [field, value] of cases) {
      const copy = clone(record);
      copy.resources[2][field] = value;
      const source = mutantSource(
        "    const transferSize = fieldOf(entry, 'transferSize');",
        `    const transferSize = fieldOf(entry, '${field}');`,
        `the ${field} cost mutant`,
      );
      const failure = reddens(
        `a cost read from ${field}`,
        () =>
          assertScenario(
            joinFromSource(source),
            copy,
            COMMITTED_EXPECTATIONS,
            `a cost read from ${field}`,
          ),
        [SAMPLE_BLOCK_ID, SAMPLE_NAME, String(value), '372'],
      );
      t.diagnostic(`${field} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });

  it('a mutant taking the cost from another entry reddens naming the block, the resource and both values', (t) => {
    const record = recorded();
    const copy = clone(record);
    copy.resources[0].transferSize = 300;
    const source = mutantSource(
      '    const entry = entryById(resources, entryId);',
      '    const entry = fieldOf(resources, 0);',
      'the another-entry cost mutant',
    );
    const failure = reddens(
      'a cost taken from another entry',
      () =>
        assertScenario(
          joinFromSource(source),
          copy,
          COMMITTED_EXPECTATIONS,
          'a cost taken from another entry',
        ),
      [SAMPLE_BLOCK_ID, SAMPLE_NAME, '300', '372'],
    );
    t.diagnostic(`another-entry mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('a mutant adding arithmetic or a unit conversion reddens naming the block, the resource and both values', (t) => {
    const record = recorded();
    const cases = [
      [
        'arithmetic',
        '    return costRow(block, name, transferSize + 1);',
        '373',
      ],
      [
        'unit conversion',
        '    return costRow(block, name, transferSize / 1024);',
        '0.36328125',
      ],
    ];
    for (const [what, replacement, value] of cases) {
      const source = mutantSource(
        '    return costRow(block, name, transferSize);',
        replacement,
        `the ${what} cost mutant`,
      );
      const failure = reddens(
        `a cost with ${what}`,
        () =>
          assertScenario(
            joinFromSource(source),
            record,
            COMMITTED_EXPECTATIONS,
            `a cost with ${what}`,
          ),
        [SAMPLE_BLOCK_ID, SAMPLE_NAME, value, '372'],
      );
      t.diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });

  it('a mutant naming a resource the record did not pair with the block reddens naming the block and the resource it changed', (t) => {
    const record = recorded();
    const copy = clone(record);
    copy.resources[0].name = 'http://localhost:4223/unpaired';
    const source = mutantSource(
      "    const name = fieldOf(entry, 'name');",
      "    const name = fieldOf(fieldOf(resources, 0), 'name');",
      'the unpaired-resource-name mutant',
    );
    const failure = reddens(
      'an unpaired resource name',
      () =>
        assertScenario(
          joinFromSource(source),
          copy,
          COMMITTED_EXPECTATIONS,
          'an unpaired resource name',
        ),
      [SAMPLE_BLOCK_ID, 'http://localhost:4223/unpaired', SAMPLE_NAME],
    );
    t.diagnostic(
      `unpaired-resource-name mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant pairing a non-loaded block or reporting a cost for one reddens naming the block', (t) => {
    const record = recorded();

    const paired = clone(record);
    paired.blocks[0].state = 'initial';
    paired.pairs.push({ blockId: SSR_BLOCK_ID, entryId: 'ssr-transfer-r1-e0' });
    const pairedSource = mutantSource(
      "    if (stateValue !== 'complete' || ihState !== 'hydrated') {",
      '    if (false) {',
      'the non-loaded pairing mutant',
    );
    const pairedFailure = reddens(
      'a pairing of a non-loaded block',
      () =>
        assertScenario(
          joinFromSource(pairedSource),
          paired,
          [
            { outcome: CANNOT_TELL, reason: 'block-not-loaded' },
            { outcome: COST, entryId: SAMPLE_ENTRY_ID },
          ],
          'a pairing of a non-loaded block',
        ),
      [SSR_BLOCK_ID, SAMPLE_NAME],
    );
    t.diagnostic(
      `non-loaded-pairing mutant red: ${pairedFailure.message.split('\n')[0]}`,
    );

    const costed = clone(record);
    costed.blocks[0].state = 'loading';
    const costedSource = mutantSource(
      '      return cannotRow(block, BLOCK_NOT_LOADED);',
      "      return costRow(block, fieldOf(fieldOf(resources, 0), 'name'), 0);",
      'the non-loaded cost mutant',
    );
    const costedFailure = reddens(
      'a cost reported for a non-loaded block',
      () =>
        assertScenario(
          joinFromSource(costedSource),
          costed,
          [
            { outcome: CANNOT_TELL, reason: 'block-not-loaded' },
            { outcome: COST, entryId: SAMPLE_ENTRY_ID },
          ],
          'a cost reported for a non-loaded block',
        ),
      [SSR_BLOCK_ID, '0'],
    );
    t.diagnostic(
      `non-loaded-cost mutant red: ${costedFailure.message.split('\n')[0]}`,
    );
  });

  it('a mutant re-sorting the block list, deduplicating two rows or attributing one block entry to its neighbour reddens naming the block or order it changed', (t) => {
    const record = recorded();

    const sortedSource = mutantSource(
      '    return answer(state, rows, limit, reason, observed);',
      '    return answer(state, rows.slice().reverse(), limit, reason, observed);',
      'the re-sorted block list mutant',
    );
    const sortedFailure = reddens(
      'a re-sorted block list',
      () =>
        assertScenario(
          joinFromSource(sortedSource),
          record,
          COMMITTED_EXPECTATIONS,
          'a re-sorted block list',
        ),
      [SSR_BLOCK_ID, SAMPLE_BLOCK_ID],
    );
    t.diagnostic(
      `re-sorted mutant red: ${sortedFailure.message.split('\n')[0]}`,
    );

    const deduped = clone(record);
    const secondBlock = clone(deduped.blocks[1]);
    secondBlock.blockId = 'labelled-sample-b1';
    const secondEntry = clone(deduped.resources[2]);
    secondEntry.entryId = 'labelled-sample-e1';
    deduped.blocks.push(secondBlock);
    deduped.resources.push(secondEntry);
    deduped.pairs.push({
      blockId: 'labelled-sample-b1',
      entryId: 'labelled-sample-e1',
    });
    const dedupedSource = mutantSource(
      '    return answer(state, rows, limit, reason, observed);',
      '    const deduped = [];\n    for (let i = 0; i < rows.length; i += 1) {\n      let seen = false;\n      for (let j = 0; j < deduped.length; j += 1) {\n        if (deduped[j].name === rows[i].name && deduped[j].outcome === rows[i].outcome && deduped[j].transferSize === rows[i].transferSize) seen = true;\n      }\n      if (!seen) deduped.push(rows[i]);\n    }\n    return answer(state, deduped, limit, reason, observed);',
      'the deduplicating rows mutant',
    );
    const dedupedFailure = reddens(
      'a deduplicated pair of rows',
      () =>
        assertScenario(
          joinFromSource(dedupedSource),
          deduped,
          [
            { outcome: CANNOT_TELL, reason: 'no-paired-entry' },
            { outcome: COST, entryId: SAMPLE_ENTRY_ID },
            { outcome: COST, entryId: 'labelled-sample-e1' },
          ],
          'a deduplicated pair of rows',
        ),
      ['labelled-sample-b1'],
    );
    t.diagnostic(
      `deduplicated mutant red: ${dedupedFailure.message.split('\n')[0]}`,
    );

    const neighbour = clone(record);
    const neighbourBlock = clone(neighbour.blocks[1]);
    neighbourBlock.blockId = 'labelled-sample-b1';
    const neighbourEntry = clone(neighbour.resources[2]);
    neighbourEntry.entryId = 'labelled-sample-e1';
    neighbourEntry.name = 'http://localhost:4223/items-two';
    neighbourEntry.transferSize = 500;
    neighbour.blocks.push(neighbourBlock);
    neighbour.resources.push(neighbourEntry);
    neighbour.pairs.push({
      blockId: 'labelled-sample-b1',
      entryId: 'labelled-sample-e1',
    });
    const neighbourSource = replaceOnce(
      replaceOnce(
        readWorking(MODULE_REL),
        "    const entryId = fieldOf(pair, 'entryId');",
        "    const entryId = fieldOf(fieldOf(pairs, 0), 'entryId');",
        'the neighbour attribution mutant pair lookup',
      ),
      '    if (entryPairedWithAnotherBlock(pairs, entryId, blockId)) {',
      '    if (false) {',
      'the neighbour attribution mutant shared check',
    );
    const neighbourFailure = reddens(
      'one block entry attributed to its neighbour',
      () =>
        assertScenario(
          joinFromSource(neighbourSource),
          neighbour,
          [
            { outcome: CANNOT_TELL, reason: 'no-paired-entry' },
            { outcome: COST, entryId: SAMPLE_ENTRY_ID },
            { outcome: COST, entryId: 'labelled-sample-e1' },
          ],
          'one block entry attributed to its neighbour',
        ),
      ['labelled-sample-b1', 'http://localhost:4223/items-two', SAMPLE_NAME],
    );
    t.diagnostic(
      `neighbour mutant red: ${neighbourFailure.message.split('\n')[0]}`,
    );
  });

  it('a mutant trimming or normalising the URL reddens naming the exact value it changed', (t) => {
    const record = recorded();
    const trimmed = clone(record);
    trimmed.resources[2].name = 'http://localhost:4223/api/items ';
    const trimmedSource = mutantSource(
      "    const name = fieldOf(entry, 'name');",
      "    const name = String(fieldOf(entry, 'name')).trim();",
      'the trimmed URL mutant',
    );
    const trimmedFailure = reddens(
      'a trimmed URL',
      () =>
        assertScenario(
          joinFromSource(trimmedSource),
          trimmed,
          COMMITTED_EXPECTATIONS,
          'a trimmed URL',
        ),
      [SAMPLE_BLOCK_ID, 'http://localhost:4223/api/items '],
    );
    t.diagnostic(
      `trimmed URL mutant red: ${trimmedFailure.message.split('\n')[0]}`,
    );

    const normalisedSource = mutantSource(
      "    const name = fieldOf(entry, 'name');",
      "    const name = String(fieldOf(entry, 'name')).replace('http://', 'https://');",
      'the normalised URL mutant',
    );
    const normalisedFailure = reddens(
      'a normalised URL',
      () =>
        assertScenario(
          joinFromSource(normalisedSource),
          record,
          COMMITTED_EXPECTATIONS,
          'a normalised URL',
        ),
      [
        SAMPLE_BLOCK_ID,
        'https://localhost:4223/api/items',
        'http://localhost:4223/api/items',
      ],
    );
    t.diagnostic(
      `normalised URL mutant red: ${normalisedFailure.message.split('\n')[0]}`,
    );
  });

  it('a mutant rounding or locale-grouping the number reddens naming the exact value it changed', (t) => {
    const record = recorded();
    const rounded = clone(record);
    rounded.resources[2].transferSize = 372.5;
    const roundedSource = mutantSource(
      '    return costRow(block, name, transferSize);',
      '    return costRow(block, name, Math.round(transferSize));',
      'the rounded number mutant',
    );
    const roundedFailure = reddens(
      'a rounded number',
      () =>
        assertScenario(
          joinFromSource(roundedSource),
          rounded,
          COMMITTED_EXPECTATIONS,
          'a rounded number',
        ),
      [SAMPLE_BLOCK_ID, SAMPLE_NAME, '373', '372.5'],
    );
    t.diagnostic(
      `rounded number mutant red: ${roundedFailure.message.split('\n')[0]}`,
    );

    const grouped = clone(record);
    grouped.resources[2].transferSize = 1234;
    const groupedSource = mutantSource(
      '    return costRow(block, name, transferSize);',
      "    return costRow(block, name, transferSize.toLocaleString('en-US'));",
      'the locale-grouped number mutant',
    );
    const groupedFailure = reddens(
      'a locale-grouped number',
      () =>
        assertScenario(
          joinFromSource(groupedSource),
          grouped,
          COMMITTED_EXPECTATIONS,
          'a locale-grouped number',
        ),
      [SAMPLE_BLOCK_ID, SAMPLE_NAME, '1,234', '1234'],
    );
    t.diagnostic(
      `locale-grouped mutant red: ${groupedFailure.message.split('\n')[0]}`,
    );
  });

  it('a mutant renaming the field reddens naming the field it changed', (t) => {
    const record = recorded();
    const source = mutantSource(
      "      'transferSize',\n      null,\n    );",
      "      'bytes',\n      null,\n    );",
      'the renamed field mutant',
    );
    const failure = reddens(
      'a renamed field',
      () =>
        assertScenario(
          joinFromSource(source),
          record,
          COMMITTED_EXPECTATIONS,
          'a renamed field',
        ),
      [SAMPLE_BLOCK_ID, SAMPLE_NAME, 'bytes', 'transferSize'],
    );
    t.diagnostic(`renamed field mutant red: ${failure.message.split('\n')[0]}`);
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
