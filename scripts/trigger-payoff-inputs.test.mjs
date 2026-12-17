// M082 T001 — measure the trigger-payoff baseline, the shared pure readers' inputs and the pins
// this milestone lights on.
//
// The committed observation this milestone's record is written from is
// `research/raw/ssr-defer.json` (the SSR defer block before and after hydration, whose `app-root`
// type-0 defer block carries exactly nine keys in committed order — `type`, `state`,
// `incrementalHydrationState`, `hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`,
// `hostNode` and `rootNodes` — with `state` moving `initial` to `complete`,
// `incrementalHydrationState` moving `dehydrated` to `hydrated`, the triggers
// `["hydrate on interaction", "on idle"]` unchanged on both sides, `hostNode` `"<!--ngh=d0-->"`,
// `rootNodes` `["<app-deferred>"]`, and no field naming a fired trigger, a per-trigger state or a
// timestamp). This suite measures that observation, the panel counts 41/41/10/51/204/31/213, the 24
// `FACTS` keys, the M061 counts 41/41/51/204/31/213 with its 19 surface rows, the four budget
// constants with the M081 move at its 611.41 kB ceiling, the 45 recordings rows and the manifest
// bytes, the `SUITE_DIFF_REASONS` anchor line and row count, the four pinned explainer hashes and
// the two fixture tree hashes, the dependency snapshot and the `devtools-limit.ts` line pair, and
// publishes them as `research/raw/m082-trigger-payoff-inputs.json` behind its own armed flag
// `M082_CAPTURE=1`.
//
// Every measured value is re-read from the tree at the record's own `capture.head` (through
// `git show <head>:<path>` rather than the working tree), so the baseline stays the tree it was
// captured at and a later task that lands the trigger-payoff surface, the budget move or a
// recordings row moves nothing in this derivation. The shared pure readers live in
// `scripts/trigger-payoff-readers.mjs` and read only the texts they are handed.
//
// A default run is a read: it derives every invariant field from the tree at `capture.head`, asserts
// the committed record is exactly that derivation, and hashes the record before and after so its own
// bytes did not move.
//
//   node --test scripts/trigger-payoff-inputs.test.mjs
//
// `M082_CAPTURE=1` arms the one write. It re-derives, writes only when a value moved, refuses to
// write a candidate that is not the fixed point of its own default derivation, and leaves the bytes
// untouched on a second armed run:
//
//   M082_CAPTURE=1 node --test scripts/trigger-payoff-inputs.test.mjs
//
// `capture.head` is the commit the capture ran at, read from `git rev-parse HEAD` when the record is
// first made and held to `capture.head` on every later run rather than to whatever HEAD now is.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

import * as readers from './trigger-payoff-readers.mjs';
import {
  maskStringLiterals,
  readBudgetConstants,
  readGateReasons,
  readHeldOutPins,
  readManifestRows,
  readPackageSnapshot,
  readPanelPins,
  readTriggerBlockShape,
} from './trigger-payoff-readers.mjs';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/trigger-payoff-inputs.test.mjs';
const READERS_REL = 'scripts/trigger-payoff-readers.mjs';
const RECORD_REL = 'research/raw/m082-trigger-payoff-inputs.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));

/** The two rows this task lands beside the suite and the record. */
const RECORDINGS_REL = 'scripts/recordings.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';

/** The committed observation this baseline is written from. */
const SSR_DEFER_REL = 'research/raw/ssr-defer.json';

/** The panel texts every measured pin is read from. */
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const DEMO_REL = 'apps/angular-ai-devtools/src/app/panel-demo.ts';
const DIGEST_REL = 'extension/copy-digest.json';
const COPY_RECORD_REL = 'research/raw/m048-surface-copy.json';
const M061_REL = 'research/raw/m061-surface.json';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';

/** The held-out pin suite, the fixture trees and the DevTools-limit declaration. */
const PIN_SUITE_REL = 'tests/held-out/fixture-explainers-unchanged.test.mjs';
const DEVTOOLS_LIMIT_REL =
  'apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts';
const FIXTURE_TREES = ['spikes/ng222-ssr', 'spikes/ng222-app'];

/** The two dependency manifests. */
const PACKAGE_REL = 'package.json';
const PACKAGE_LOCK_REL = 'package-lock.json';

const SCHEMA = 'm082-trigger-payoff-inputs/v1';
const MILESTONE = 'M082';
const TASK = 'T001';
const QUESTION =
  'Which trigger block keys, before and after readings and provenance does the committed SSR defer observation carry at this head, which fields does it omit, and which panel counts, budget constants, recordings-manifest rows, gate reasons, held-out pins, fixture trees, dependency sets and DevTools-limit lines does this milestone rest on?';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M082_CAPTURE';
const ARM = `${CAPTURE_ENV}=1`;
const CHECK_COMMAND = `node --test ${SUITE_REL}`;
const CAPTURE_COMMAND = `${ARM} ${CHECK_COMMAND}`;
const ARMED = String(process.env[CAPTURE_ENV] ?? '').trim() === '1';

/** The full SHA this record accepts for a head. */
const SHA = /^[0-9a-f]{40}$/;

/** The exact bytes the record is serialised as, so a re-capture reproduces them. */
const RECORD_TEXT_AT_LOAD = existsSync(RECORD_PATH)
  ? readFileSync(RECORD_PATH, 'utf8')
  : null;
const RECORD_SHA_AT_LOAD =
  RECORD_TEXT_AT_LOAD === null ? null : sha256(RECORD_TEXT_AT_LOAD);

/**
 * The bytes the read-only pin holds the file to. An armed run re-bases this after its own write; a
 * default run leaves it at the bytes the file carried at load.
 */
let baseline = RECORD_SHA_AT_LOAD;

/** The working-tree files this suite reads directly, hashed at first read and proved unchanged. */
const WORKING_FILES = new Map();

// ------------------------------------------------------------------- helpers ----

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

/** @param {Buffer | string} bytes @returns {string} */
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
 * The one canonical serialisation this record is written as: two-space indentation, one trailing
 * newline, so an armed run that changes nothing cannot change a byte.
 * @param {unknown} record
 * @returns {string}
 */
function canonical(record) {
  return `${JSON.stringify(record, null, 2)}\n`;
}

/**
 * One read-only git invocation, the only way this suite asks the tree a question git answers.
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
/** @type {Map<string, string[]>} */
const GIT_TREE_CACHE = new Map();

/**
 * One file's bytes as one commit carried it, re-read from the commit rather than the working tree
 * so the measurement stays the tree it was captured at when a later task edits the file.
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

/**
 * One file's text as one commit carried it.
 * @param {string} head
 * @param {string} rel
 * @returns {string}
 */
function gitShowText(head, rel) {
  return gitShowBytes(head, rel).toString('utf8');
}

/**
 * Every path one commit carries under the repository, in git's own order.
 * @param {string} head
 * @returns {string[]}
 */
function gitTree(head) {
  const cached = GIT_TREE_CACHE.get(head);
  if (cached !== undefined) return cached;
  const run = git(['ls-tree', '-r', '--name-only', head]);
  assert.equal(
    run.status,
    0,
    `git ls-tree -r --name-only ${head} exited ${String(run.status)}: ${run.stderr.trim()}`,
  );
  const names = run.stdout
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  GIT_TREE_CACHE.set(head, names);
  return names;
}

/**
 * One path as one commit resolves it to a git object id: a file or a tree, named by its own bytes.
 * @param {string} head
 * @param {string} rel
 * @returns {string}
 */
function gitObjectAt(head, rel) {
  const key = `${head}:${rel}`;
  const run = git(['rev-parse', key]);
  assert.equal(
    run.status,
    0,
    `git rev-parse ${key} exited ${String(run.status)}: ${run.stderr.trim()}`,
  );
  const id = run.stdout.trim();
  assert.match(
    id,
    SHA,
    `git rev-parse ${key} answered ${JSON.stringify(id)}, which is not a full object id`,
  );
  return id;
}

/**
 * The other control-flow blocks the observation carries, one row per block container on each side,
 * each block reduced to its type and its own keys in committed order.
 * @param {any} parsed
 * @returns {{ before: Array<Record<string, any>>, after: Array<Record<string, any>> }}
 */
function measureOtherBlocks(parsed) {
  /** @param {string} side @returns {Array<Record<string, any>>} */
  const oneSide = (side) => {
    const blocks = parsed?.[side]?.blocks;
    assert.ok(
      isObject(blocks),
      `${SSR_DEFER_REL} ${side}.blocks is not an object of block containers`,
    );
    return Object.entries(blocks).map(([container, list]) => {
      assert.ok(
        Array.isArray(list),
        `${SSR_DEFER_REL} ${side}.blocks[${JSON.stringify(container)}] is not a list of blocks`,
      );
      return {
        container,
        count: list.length,
        blocks: list.map((entry) => ({
          type: entry?.type,
          keys: Object.keys(entry ?? {}),
        })),
      };
    });
  };
  return { before: oneSide('before'), after: oneSide('after') };
}

// ------------------------------------------------------------- measurements ----

/**
 * The committed observation at `head`: the defer block's nine keys in their committed order with its
 * own before and after values verbatim, its transition, the observation's provenance, the other
 * block keys it carries and the fact that it names no fired trigger, per-trigger state or timestamp.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureObservation(head) {
  const deferBytes = gitShowBytes(head, SSR_DEFER_REL);
  const deferText = deferBytes.toString('utf8');
  const shape = readTriggerBlockShape(deferText);
  const parsed = JSON.parse(deferText);
  const firedKeys = [
    'firedTrigger',
    'fired',
    'trigger',
    'perTriggerState',
    'triggerState',
    'timestamp',
    'firedAt',
    'triggeredBy',
  ];
  const named = firedKeys.filter((key) => shape.keys.includes(key));
  return {
    path: SSR_DEFER_REL,
    sha256: sha256(deferBytes),
    block: shape.block,
    keys: shape.keys,
    provenance: shape.provenance,
    before: shape.before,
    after: shape.after,
    transition: shape.transition,
    otherBlocks: measureOtherBlocks(parsed),
    firedTrigger: {
      named: named.length > 0,
      absentKeys: firedKeys,
      statement:
        'The committed observation names no fired trigger, no per-trigger state and no timestamp: the type-0 defer block carries the configured trigger strings only, and none of the keys a fired trigger, a per-trigger state or a timestamp would need is present in the block.',
    },
  };
}

/**
 * The observation schema reading: the nine defer-block keys in their committed order beside the
 * observation's own top-level keys.
 * @param {string} head
 * @returns {{ triggerBlock: string[], observationKeys: string[] }}
 */
function measureFields(head) {
  const deferText = gitShowText(head, SSR_DEFER_REL);
  const shape = readTriggerBlockShape(deferText);
  const parsed = JSON.parse(deferText);
  return {
    triggerBlock: shape.keys,
    observationKeys: Object.keys(parsed),
  };
}

/**
 * Every measured panel pin, re-read from the tree at `head`: the counts 41/41/10/51/204/31/213, the
 * 24 `FACTS` keys, the copy record's counts and the M061 counts beside its 19 surface rows.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measurePanelPins(head) {
  return readPanelPins({
    routes: gitShowText(head, ROUTES_REL),
    loaders: gitShowText(head, DEMO_REL),
    digest: gitShowText(head, DIGEST_REL),
    copyRecord: gitShowText(head, COPY_RECORD_REL),
    m061: gitShowText(head, M061_REL),
  });
}

/**
 * The four budget constants of the bundle-budget suite at `head`.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureBudget(head) {
  return {
    suite: BUDGET_REL,
    ...readBudgetConstants(gitShowText(head, BUDGET_REL)),
  };
}

/**
 * The recordings manifest and the gate reasons at `head`: the 45 rows with the manifest's byte total
 * and sha256, and SUITE_DIFF_REASONS' anchor line with its row count.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureManifest(head) {
  const manifestBytes = gitShowBytes(head, RECORDINGS_REL);
  const manifestShape = readManifestRows(manifestBytes.toString('utf8'));
  const ownRows = manifestShape.rows.filter(
    (row) => row.recording === RECORD_REL,
  ).length;
  const gateBytes = gitShowBytes(head, GATE_REL);
  const gateShape = readGateReasons(gateBytes.toString('utf8'));
  return {
    recordings: {
      path: RECORDINGS_REL,
      rowsAtHead: manifestShape.count,
      ownRowsAtHead: ownRows,
      rowsBesideOwn: manifestShape.count - ownRows,
      rows: manifestShape.rows,
      bytes: manifestBytes.length,
      sha256: sha256(manifestBytes),
      byteStatement: `The recordings manifest this record measures is ${String(manifestBytes.length)} bytes, the total manifest.recordings.bytes carries — stated here in prose because scripts/recording-consistency.test.mjs holds a recording that measures bytes to say that total in a sentence, and a scan that examined no sentence of a recording proves nothing, while the number stated stays the one the field beside the sentence records, so the prose cannot drift from the measurement it repeats.`,
    },
    gateReasons: {
      path: GATE_REL,
      anchorLine: gateShape.anchorLine,
      anchor: gateShape.anchor,
      literalRows: gateShape.literalRows,
      assignedRows: gateShape.assignedRows,
      rowCount: gateShape.rowCount,
      rows: gateShape.rows,
      ownRowAtHead: gateShape.rows.includes(SUITE_REL),
      sha256: sha256(gateBytes),
    },
  };
}

/**
 * The DevTools-panel limit declaration at `head`: its path, the two lines the constant spans and its
 * sha256.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureDiagnostics(head) {
  const bytes = gitShowBytes(head, DEVTOOLS_LIMIT_REL);
  const lines = bytes.toString('utf8').split('\n');
  const exportIndex = lines.findIndex((line) =>
    /^export const DEVTOOLS_PANEL_LIMIT\s*=/.test(line),
  );
  assert.ok(
    exportIndex >= 0,
    `${DEVTOOLS_LIMIT_REL} declares no DEVTOOLS_PANEL_LIMIT constant`,
  );
  let valueIndex = exportIndex + 1;
  while (valueIndex < lines.length && (lines[valueIndex] ?? '').trim() === '') {
    valueIndex += 1;
  }
  assert.match(
    (lines[valueIndex] ?? '').trim(),
    /^['"]/,
    `${DEVTOOLS_LIMIT_REL} declares no string initializer beside DEVTOOLS_PANEL_LIMIT`,
  );
  return {
    devtoolsLimit: {
      path: DEVTOOLS_LIMIT_REL,
      linePair: { start: exportIndex + 1, end: valueIndex + 1 },
      lineTexts: [
        (lines[exportIndex] ?? '').trim(),
        (lines[valueIndex] ?? '').trim(),
      ],
      sha256: sha256(bytes),
    },
  };
}

/**
 * The held-out pin suite at `head`: its sha256, the PINS table's line span and questions note line,
 * and each pinned source's pinned sha256 beside the sha256 its committed bytes carry.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measurePins(head) {
  const suiteBytes = gitShowBytes(head, PIN_SUITE_REL);
  const shape = readHeldOutPins(suiteBytes.toString('utf8'));
  return {
    suite: PIN_SUITE_REL,
    suiteSha256: sha256(suiteBytes),
    table: shape.table,
    questionsLine: shape.questionsLine,
    rows: shape.rows.map((row) => ({
      file: row.file,
      pinnedSha256: row.pinnedSha256,
      sha256: sha256(gitShowBytes(head, row.file)),
    })),
  };
}

/**
 * The four pinned explainer sources beside the two fixture trees' git tree hashes and tracked file
 * counts at `head`.
 * @param {string} head
 * @param {Record<string, any>} pins
 * @returns {Record<string, any>}
 */
function measureExplainers(head, pins) {
  const files = gitTree(head);
  return {
    sources: pins.rows.map((row) => ({ file: row.file, sha256: row.sha256 })),
    fixtures: FIXTURE_TREES.map((path) => ({
      path,
      treeHash: gitObjectAt(head, path),
      files: files.filter((file) => file.startsWith(`${path}/`)).length,
    })),
  };
}

/**
 * The dependency snapshot at `head`: `package.json`'s dependency and devDependency name sets beside
 * the lock root entry's own name sets and key list.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureDependencies(head) {
  return {
    package: PACKAGE_REL,
    packageLock: PACKAGE_LOCK_REL,
    ...readPackageSnapshot(
      gitShowText(head, PACKAGE_REL),
      gitShowText(head, PACKAGE_LOCK_REL),
    ),
  };
}

/**
 * The whole record as its capture head derives it.
 *
 * @param {string} head the commit the record was captured at
 * @param {Record<string, any>} [options] in-memory overrides the mutants apply; the default
 *   derivation reads every value from the tree at `head`
 * @returns {Record<string, any>}
 */
function derive(head, options = {}) {
  const pins = options.pins ?? measurePins(head);
  return {
    schema: SCHEMA,
    milestone: MILESTONE,
    task: TASK,
    question: QUESTION,
    capture: {
      command: CAPTURE_COMMAND,
      check: CHECK_COMMAND,
      records: RECORD_REL,
      head,
      armedBy: ARM,
      reading:
        'the record is read back by its unarmed run, which re-derives every invariant field from the tree at capture.head and asserts this record is exactly that derivation while writing nothing; its head is held to capture.head rather than HEAD: the record states the commit it was captured at, and a later checkout compares the derivation against the tree at capture.head rather than against its own head, so a later task that moves the panel counts, the budget constants, the recordings manifest, the gate reasons, the pinned explainers, the fixtures or the dependencies moves nothing in this baseline',
    },
    observation: options.observation ?? measureObservation(head),
    fields: options.fields ?? measureFields(head),
    panelPins: options.panelPins ?? measurePanelPins(head),
    budget: options.budget ?? measureBudget(head),
    manifest: options.manifest ?? measureManifest(head),
    diagnostics: options.diagnostics ?? measureDiagnostics(head),
    pins,
    explainers: options.explainers ?? measureExplainers(head, pins),
    dependencies: options.dependencies ?? measureDependencies(head),
  };
}

/**
 * The first place two values differ, as `path: recorded <value>, derived <value>`. Arrays are walked
 * row by row and objects key by key, and a row count that moved names the first extra row, so a
 * disagreement names the field and both values.
 *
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
  return `${at}: recorded ${JSON.stringify(recordedValue)}, derived ${JSON.stringify(derivedValue)}`;
}

/**
 * The read-only comparison pin: the recorded value and the tree's reading must agree everywhere,
 * and a disagreement names the first field and both of its values.
 *
 * @param {any} recordedValue
 * @param {any} derivedValue
 * @param {string} what
 * @returns {void}
 */
function assertMatches(recordedValue, derivedValue, what) {
  const difference = firstDifference(recordedValue, derivedValue, '');
  assert.equal(
    difference,
    '',
    `${what}: the recorded value and this head's reading first differ at ${difference}`,
  );
}

/**
 * A pin that must redden on a mutant: returns the failure the comparison raises on it.
 *
 * @param {any} recordedValue
 * @param {any} derivedValue
 * @param {string} defect
 * @returns {Error}
 */
function reddens(recordedValue, derivedValue, defect) {
  let failure = null;
  try {
    assertMatches(recordedValue, derivedValue, defect);
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure instanceof Error,
    `"${defect}" passed its pin, so the mutation is not caught`,
  );
  return failure;
}

/** The missing-record refusal this suite raises, named by the record it could not read. */
function missingRecord(rel) {
  return `${rel} is missing: run ${ARM} node --test ${SUITE_REL}`;
}

/**
 * The committed record, read back from disk, refusing a missing file by name.
 * @param {string} [rel]
 * @returns {Record<string, any>}
 */
function recorded(rel = RECORD_REL) {
  assert.ok(existsSync(RECORD_PATH), missingRecord(rel));
  return JSON.parse(readFileSync(RECORD_PATH, 'utf8'));
}

/**
 * One value at a dotted path with array indices, for the mutation's own message assertions.
 * @param {any} value
 * @param {string} path
 * @returns {any}
 */
function readPath(value, path) {
  let current = value;
  for (const segment of path.split('.')) {
    const match = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(segment);
    assert.ok(match, `bad path segment ${JSON.stringify(segment)}`);
    current = current[match[1]];
    if (match[2] !== undefined) current = current[Number(match[2])];
  }
  return current;
}

/** @param {string} hash @returns {string} */
function flipHash(hash) {
  return `${hash.startsWith('0') ? '1' : '0'}${hash.slice(1)}`;
}

// ------------------------------------------------------------------- capture ----

/**
 * The armed capture: re-derive, compare, write only when a value moved, so two armed runs leave the
 * file byte-identical. The writer derives through the recorded head and refuses to write a
 * candidate that is not the fixed point of its own default derivation.
 *
 * @param {string} path
 * @returns {{ wrote: boolean, before: string | null, after: string | null, moved: string[] }}
 */
function captureRecord(path) {
  const present = existsSync(path);
  const beforeText = present ? readFileSync(path, 'utf8') : null;
  const before = beforeText === null ? null : sha256(beforeText);
  const recordedValue = present ? JSON.parse(beforeText) : null;
  const head = recordedValue?.capture?.head ?? gitHead();
  const candidate = derive(head);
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
  const self = firstDifference(check, derive(check.capture.head), '');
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
  describe('the trigger-payoff baseline and pins, armed', () => {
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

// --------------------------------------------------- the recorded baseline ----

describe('the trigger-payoff baseline record', () => {
  it('unarmed: the record is exactly what its capture head derives from the tree', (t) => {
    const record = recorded();
    assert.equal(
      record.schema,
      SCHEMA,
      `${RECORD_REL} schema is ${JSON.stringify(record.schema)}`,
    );
    assert.equal(record.milestone, MILESTONE);
    assert.equal(record.task, TASK);
    assert.equal(
      typeof record.question,
      'string',
      `${RECORD_REL} carries no question string`,
    );
    assert.ok(
      record.question.trim().length > 0,
      `${RECORD_REL} question is empty`,
    );
    const head = record.capture?.head;
    assert.match(
      String(head),
      SHA,
      `${RECORD_REL} capture.head is ${JSON.stringify(head)}, not the full commit it was captured at`,
    );
    assert.equal(
      record.capture.command,
      CAPTURE_COMMAND,
      `${RECORD_REL} capture.command is ${JSON.stringify(record.capture.command)}`,
    );
    assert.equal(record.capture.check, CHECK_COMMAND);
    assert.equal(record.capture.records, RECORD_REL);
    assert.equal(record.capture.armedBy, ARM);
    assert.ok(
      typeof record.capture.reading === 'string' &&
        record.capture.reading.includes('capture.head') &&
        record.capture.reading.includes('rather than HEAD'),
      `${RECORD_REL} capture.reading does not state that head is held to capture.head rather than HEAD`,
    );
    const derived = derive(head);
    assertMatches(record, derived, `${RECORD_REL} against the derivation`);
    t.diagnostic(
      `record: head ${String(head)}, ${String(readFileSync(RECORD_PATH).length)} bytes, sha256 ${String(sha256(readFileSync(RECORD_PATH)))}`,
    );
  });

  it('the observation carries the nine defer keys, the before and after values verbatim, the provenance and no fired trigger', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(
      record.observation,
      derived.observation,
      `${RECORD_REL} observation`,
    );
    assertMatches(record.fields, derived.fields, `${RECORD_REL} fields`);
    const triggerKeys = [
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
    assert.deepEqual(
      record.fields.triggerBlock,
      triggerKeys,
      `${RECORD_REL} fields.triggerBlock is ${JSON.stringify(record.fields.triggerBlock)}, where the committed block carries the nine keys in this order`,
    );
    assert.deepEqual(
      record.fields.observationKeys,
      ['measuredAt', 'base', 'trigger', 'before', 'after'],
      `${RECORD_REL} fields.observationKeys is ${JSON.stringify(record.fields.observationKeys)}`,
    );
    const observation = record.observation;
    assert.equal(observation.path, SSR_DEFER_REL);
    assert.equal(
      observation.sha256,
      sha256(gitShowBytes(head, SSR_DEFER_REL)),
      `${RECORD_REL} observation.sha256 is not the sha256 of ${SSR_DEFER_REL} at capture.head`,
    );
    assert.equal(
      observation.sha256,
      '5bd31833755b2c25160d327a3ac204603b84e162ea2d19c50bed5ec00c740a0f',
    );
    assert.deepEqual(observation.block, { blocksKey: 'app-root', type: 0 });
    assert.deepEqual(observation.keys, triggerKeys);
    assert.deepEqual(observation.before.keys, triggerKeys);
    assert.deepEqual(observation.after.keys, triggerKeys);
    assert.deepEqual(observation.before.values, {
      type: 0,
      state: 'initial',
      incrementalHydrationState: 'dehydrated',
      hasErrorBlock: false,
      loadingBlock: { exists: false, minimumTime: null, afterTime: null },
      placeholderBlock: { exists: true, minimumTime: null },
      triggers: ['hydrate on interaction', 'on idle'],
      hostNode: '<!--ngh=d0-->',
      rootNodes: ['<app-deferred>'],
    });
    assert.deepEqual(observation.after.values, {
      type: 0,
      state: 'complete',
      incrementalHydrationState: 'hydrated',
      hasErrorBlock: false,
      loadingBlock: { exists: false, minimumTime: null, afterTime: null },
      placeholderBlock: { exists: true, minimumTime: null },
      triggers: ['hydrate on interaction', 'on idle'],
      hostNode: '<!--ngh=d0-->',
      rootNodes: ['<app-deferred>'],
    });
    assert.deepEqual(observation.transition, {
      state: { before: 'initial', after: 'complete' },
      incrementalHydrationState: { before: 'dehydrated', after: 'hydrated' },
      changedKeys: ['state', 'incrementalHydrationState'],
    });
    assert.deepEqual(observation.provenance, {
      measuredAt: '2026-10-12T09:50:57.440Z',
      base: 'http://localhost:4223',
      trigger: 'hydrate on interaction; one click on the Deferred click button',
    });
    assert.deepEqual(
      observation.otherBlocks.before.map((row) => row.container),
      ['body', 'app-root', 'app-page', 'app-page h1'],
      `${RECORD_REL} observation.otherBlocks.before containers are not the observation's committed containers`,
    );
    assert.deepEqual(
      observation.otherBlocks.after.map((row) => row.container),
      ['body', 'app-root', 'app-page', 'app-page h1'],
      `${RECORD_REL} observation.otherBlocks.after containers are not the observation's committed containers`,
    );
    assert.deepEqual(
      observation.otherBlocks.before[2].blocks.map((block) => block.type),
      [1, 0],
      `${RECORD_REL} observation.otherBlocks.before[2] is not the app-page type-1 and type-0 pair`,
    );
    assert.deepEqual(
      observation.otherBlocks.before[2].blocks[0].keys,
      [
        'type',
        'items',
        'hasEmptyBlock',
        'rootNodes',
        'hostNode',
        'trackExpression',
      ],
      `${RECORD_REL} observation.otherBlocks.before[2].blocks[0].keys is not the type-1 block's six keys`,
    );
    assert.equal(
      observation.firedTrigger.named,
      false,
      `${RECORD_REL} observation.firedTrigger.named is not false, where the block names no fired trigger`,
    );
    assert.deepEqual(
      observation.firedTrigger.absentKeys,
      [
        'firedTrigger',
        'fired',
        'trigger',
        'perTriggerState',
        'triggerState',
        'timestamp',
        'firedAt',
        'triggeredBy',
      ],
      `${RECORD_REL} observation.firedTrigger.absentKeys is not the key list held absent`,
    );
    for (const key of observation.firedTrigger.absentKeys) {
      assert.equal(
        observation.keys.includes(key),
        false,
        `${RECORD_REL} observation names ${key}, where the committed block carries none of the fired-trigger keys`,
      );
    }
    assert.ok(
      observation.firedTrigger.statement.includes('no fired trigger') &&
        observation.firedTrigger.statement.includes(
          'no per-trigger state and no timestamp',
        ),
      `${RECORD_REL} observation.firedTrigger.statement does not state the three absences`,
    );
    t.diagnostic(
      `observation: sha256 ${observation.sha256.slice(0, 12)} keys ${String(observation.keys.length)} state ${observation.transition.state.before}->${observation.transition.state.after}, hydration ${observation.transition.incrementalHydrationState.before}->${observation.transition.incrementalHydrationState.after}, triggers ${JSON.stringify(observation.after.values.triggers)}, measuredAt ${observation.provenance.measuredAt}, base ${observation.provenance.base}, firedTrigger ${String(observation.firedTrigger.named)}`,
    );
  });

  it('the panel pins are re-measured from the tree at capture.head with 41/41/10/51/204/31/213 and the 24 FACTS keys', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(
      record.panelPins,
      derived.panelPins,
      `${RECORD_REL} panelPins`,
    );
    const pins = record.panelPins;
    assert.equal(
      pins.panelSurfaces,
      41,
      `${RECORD_REL} panelPins.panelSurfaces is ${String(pins.panelSurfaces)}, where PANEL_SURFACES carries 41 names`,
    );
    assert.equal(pins.panelSurfaceNames.length, 41);
    assert.equal(pins.panelSurfaceNames[0], 'after-render');
    assert.equal(pins.panelSurfaceNames[40], 'what-changed');
    assert.equal(
      pins.writtenRouteLiterals,
      10,
      `${RECORD_REL} panelPins.writtenRouteLiterals is ${String(pins.writtenRouteLiterals)}, where the route table writes 10 path literals`,
    );
    assert.deepEqual(pins.writtenRoutes, [
      '',
      'signal-provenance',
      'di-doctor',
      'error-explainer',
      'stale-view',
      'interop',
      'chat',
      'picker',
      'image-budget',
      'story-explain',
    ]);
    assert.equal(
      pins.loaderKeys,
      41,
      `${RECORD_REL} panelPins.loaderKeys is ${String(pins.loaderKeys)}, where LOADERS carries 41 keys`,
    );
    assert.equal(pins.loaderKeyNames.length, 41);
    assert.equal(
      pins.facts.count,
      24,
      `${RECORD_REL} panelPins.facts.count is ${String(pins.facts.count)}, where FACTS carries 24 keys`,
    );
    assert.equal(pins.facts.keys.length, 24);
    assert.equal(new Set(pins.facts.keys).size, 24);
    assert.equal(pins.facts.line, 82);
    assert.equal(
      pins.orderedPaths,
      51,
      `${RECORD_REL} panelPins.orderedPaths is ${String(pins.orderedPaths)}, where the 41 surfaces beside the 10 written routes are 51`,
    );
    assert.equal(
      pins.orderedPaths,
      pins.panelSurfaces + pins.writtenRouteLiterals,
    );
    assert.equal(
      pins.digestRows,
      204,
      `${RECORD_REL} panelPins.digestRows is ${String(pins.digestRows)}, where the copy digest carries 204 entries`,
    );
    assert.deepEqual(pins.copyRecord, {
      surfaces: 31,
      declaredSentences: 179,
      inlineSentences: 34,
      sentencesCompared: 213,
      citations: 582,
    });
    assert.deepEqual(pins.m061, {
      counts: {
        panelSurfaces: 41,
        loaderKeys: 41,
        orderedPaths: 51,
        digestRows: 204,
        copyRecordSurfaces: 31,
        copyRecordSentencesCompared: 213,
      },
      surfaceRows: 19,
    });
    assert.equal(
      pins.m061.surfaceRows,
      19,
      `${RECORD_REL} panelPins.m061.surfaceRows is ${String(pins.m061.surfaceRows)}, where ${M061_REL} carries 19 surface rows`,
    );
    t.diagnostic(
      `panelPins: ${String(pins.panelSurfaces)}/${String(pins.loaderKeys)}/${String(pins.writtenRouteLiterals)}/${String(pins.orderedPaths)}/${String(pins.digestRows)}/${String(pins.copyRecord.surfaces)}/${String(pins.copyRecord.sentencesCompared)}, FACTS ${String(pins.facts.count)} keys at :${String(pins.facts.line)}, copy declared ${String(pins.copyRecord.declaredSentences)} inline ${String(pins.copyRecord.inlineSentences)} citations ${String(pins.copyRecord.citations)}, M061 surfaces ${String(pins.m061.surfaceRows)}`,
    );
  });

  it('the four budget constants carry 520kb/1mb over 535.44 kB with the M081 move at its 611.41 kB ceiling', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(record.budget, derived.budget, `${RECORD_REL} budget`);
    const budget = record.budget;
    assert.equal(budget.suite, BUDGET_REL);
    assert.deepEqual(
      budget.expectedInitialBudget,
      { maximumWarning: '520kb', maximumError: '1mb' },
      `${RECORD_REL} budget.expectedInitialBudget is ${JSON.stringify(budget.expectedInitialBudget)}`,
    );
    assert.equal(
      budget.preMilestoneInitialKb,
      535.44,
      `${RECORD_REL} budget.preMilestoneInitialKb is ${String(budget.preMilestoneInitialKb)}, where PRE_MILESTONE_INITIAL_KB is 535.44`,
    );
    assert.deepEqual(budget.milestoneBudgetMove, {
      milestone: 'M081',
      costKb: 75.97,
      ceilingKb: 611.41,
    });
    assert.equal(
      budget.milestoneInitialKb,
      611.41,
      `${RECORD_REL} budget.milestoneInitialKb is ${String(budget.milestoneInitialKb)}, where MILESTONE_INITIAL_KB holds the 611.41 ceiling`,
    );
    assert.equal(
      budget.milestoneBudgetMove.ceilingKb,
      Math.round(
        (budget.preMilestoneInitialKb + budget.milestoneBudgetMove.costKb) *
          100,
      ) / 100,
      'the bundle ceiling is not the baseline plus the declared move',
    );
    assert.equal(
      budget.milestoneInitialKb,
      budget.milestoneBudgetMove.ceilingKb,
      'the milestone ceiling constant and the declared move ceiling disagree',
    );
    assert.equal(budget.declarations.EXPECTED_INITIAL_BUDGET.line, 81);
    assert.equal(budget.declarations.PRE_MILESTONE_INITIAL_KB.line, 103);
    assert.equal(budget.declarations.MILESTONE_BUDGET_MOVE.line, 110);
    assert.equal(budget.declarations.MILESTONE_INITIAL_KB.line, 138);
    t.diagnostic(
      `budget: ${budget.expectedInitialBudget.maximumWarning}/${budget.expectedInitialBudget.maximumError} baseline ${String(budget.preMilestoneInitialKb)} kB move ${budget.milestoneBudgetMove.milestone} ${String(budget.milestoneBudgetMove.costKb)} kB ceiling ${String(budget.milestoneBudgetMove.ceilingKb)} kB; declarations at :${String(budget.declarations.EXPECTED_INITIAL_BUDGET.line)}/:${String(budget.declarations.PRE_MILESTONE_INITIAL_KB.line)}/:${String(budget.declarations.MILESTONE_BUDGET_MOVE.line)}/:${String(budget.declarations.MILESTONE_INITIAL_KB.line)}`,
    );
  });

  it('the recordings manifest and SUITE_DIFF_REASONS read at capture.head carry 45 rows, the manifest bytes and the gate anchor', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(record.manifest, derived.manifest, `${RECORD_REL} manifest`);
    const manifest = record.manifest;
    assert.equal(manifest.recordings.path, RECORDINGS_REL);
    assert.equal(
      manifest.recordings.rowsAtHead,
      45,
      `${RECORD_REL} manifest.recordings.rowsAtHead is ${String(manifest.recordings.rowsAtHead)}, where ${RECORDINGS_REL} carries 45 rows at capture.head`,
    );
    assert.equal(manifest.recordings.rows.length, 45);
    assert.equal(manifest.recordings.ownRowsAtHead, 0);
    assert.equal(manifest.recordings.rowsBesideOwn, 45);
    assert.equal(
      manifest.recordings.rows[0].recording,
      'research/raw/m044-gate-shapes.json',
    );
    assert.equal(
      manifest.recordings.rows[44].recording,
      'research/raw/m081-verdict-claims.json',
    );
    assert.equal(
      manifest.recordings.bytes,
      gitShowBytes(head, RECORDINGS_REL).length,
      `${RECORD_REL} manifest.recordings.bytes is not the byte length of ${RECORDINGS_REL} at capture.head`,
    );
    assert.equal(manifest.recordings.bytes, 6781);
    assert.equal(
      manifest.recordings.sha256,
      sha256(gitShowBytes(head, RECORDINGS_REL)),
      `${RECORD_REL} manifest.recordings.sha256 is not the sha256 of ${RECORDINGS_REL} at capture.head`,
    );
    assert.equal(
      manifest.recordings.sha256,
      'e967f4ac37e13f2f0d52827c1cc8fb2feaabfd418215aac55b415bccb7c49c5e',
    );
    assert.ok(
      manifest.recordings.byteStatement.includes(
        `${String(manifest.recordings.bytes)} bytes`,
      ),
      `${RECORD_REL} manifest.recordings.byteStatement does not state ${String(manifest.recordings.bytes)} bytes`,
    );
    const gate = manifest.gateReasons;
    assert.equal(gate.path, GATE_REL);
    assert.equal(
      gate.anchorLine,
      3594,
      `${RECORD_REL} manifest.gateReasons.anchorLine is ${String(gate.anchorLine)}, where SUITE_DIFF_REASONS is declared on line 3594`,
    );
    assert.deepEqual(gate.anchor, {
      line: 3594,
      lineText: 'const SUITE_DIFF_REASONS = {',
    });
    assert.equal(gate.literalRows, 24);
    assert.equal(gate.assignedRows, 131);
    assert.equal(
      gate.rowCount,
      155,
      `${RECORD_REL} manifest.gateReasons.rowCount is ${String(gate.rowCount)}, where SUITE_DIFF_REASONS carries 155 rows at capture.head`,
    );
    assert.equal(gate.rows.length, 155);
    assert.equal(gate.ownRowAtHead, false);
    assert.ok(gate.rows.includes('scripts/m081-verdict-claims.test.mjs'));
    assert.equal(
      gate.sha256,
      sha256(gitShowBytes(head, GATE_REL)),
      `${RECORD_REL} manifest.gateReasons.sha256 is not the sha256 of ${GATE_REL} at capture.head`,
    );
    t.diagnostic(
      `manifest: ${RECORDINGS_REL} ${String(manifest.recordings.rowsAtHead)} rows, ${String(manifest.recordings.bytes)} bytes, sha256 ${manifest.recordings.sha256.slice(0, 12)}; gate anchor :${String(gate.anchorLine)} literal ${String(gate.literalRows)} + assigned ${String(gate.assignedRows)} = ${String(gate.rowCount)} rows`,
    );
  });

  it('the DevTools-limit line pair, four pinned explainer hashes, two fixture tree hashes and dependency snapshot are carried', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(
      record.diagnostics,
      derived.diagnostics,
      `${RECORD_REL} diagnostics`,
    );
    assertMatches(record.pins, derived.pins, `${RECORD_REL} pins`);
    assertMatches(
      record.explainers,
      derived.explainers,
      `${RECORD_REL} explainers`,
    );
    assertMatches(
      record.dependencies,
      derived.dependencies,
      `${RECORD_REL} dependencies`,
    );
    const limit = record.diagnostics.devtoolsLimit;
    assert.equal(limit.path, DEVTOOLS_LIMIT_REL);
    assert.deepEqual(limit.linePair, { start: 8, end: 9 });
    assert.deepEqual(limit.lineTexts, [
      'export const DEVTOOLS_PANEL_LIMIT =',
      "'chrome.devtools is undefined outside DevTools, and a devtools:// target is not a page Playwright surfaces, so the DevTools panel cannot be driven.';",
    ]);
    assert.equal(limit.sha256, sha256(gitShowBytes(head, DEVTOOLS_LIMIT_REL)));
    const pins = record.pins;
    assert.equal(pins.suite, PIN_SUITE_REL);
    assert.equal(pins.suiteSha256, sha256(gitShowBytes(head, PIN_SUITE_REL)));
    assert.equal(
      pins.suiteSha256,
      '6e2ebc2e9e60ef45a78ef6994a7d468c06e2c78a5e2a1d6716d170512fc2a2b6',
    );
    assert.deepEqual(pins.table, { startLine: 79, endLine: 88 });
    assert.equal(pins.questionsLine, 589);
    assert.equal(
      pins.rows.length,
      4,
      `${RECORD_REL} pins.rows carries ${String(pins.rows.length)} row(s), where the held-out suite pins four explainer sources`,
    );
    assert.deepEqual(
      pins.rows.map((row) => row.file),
      [
        'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts',
        'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts',
        'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
        'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
      ],
    );
    for (const row of pins.rows) {
      assert.match(row.pinnedSha256, /^[0-9a-f]{64}$/);
      assert.equal(
        row.sha256,
        sha256(gitShowBytes(head, row.file)),
        `pins row ${row.file} sha256 is not the sha256 of that source at capture.head`,
      );
      assert.equal(
        row.pinnedSha256,
        row.sha256,
        `pins row ${row.file} pinned sha256 ${row.pinnedSha256} differs from the captured source sha256 ${row.sha256}`,
      );
    }
    const explainers = record.explainers;
    assert.equal(explainers.sources.length, 4);
    assert.deepEqual(
      explainers.sources,
      pins.rows.map((row) => ({ file: row.file, sha256: row.sha256 })),
      `${RECORD_REL} explainers.sources is not the four pinned explainer source hashes`,
    );
    assert.deepEqual(
      explainers.fixtures.map((row) => row.path),
      FIXTURE_TREES,
      `${RECORD_REL} explainers.fixtures is ${JSON.stringify(explainers.fixtures.map((row) => row.path))}`,
    );
    for (const row of explainers.fixtures) {
      assert.equal(
        row.treeHash,
        gitObjectAt(head, row.path),
        `${RECORD_REL} explainers.fixtures ${row.path} treeHash is not its git tree id at capture.head`,
      );
    }
    assert.equal(
      explainers.fixtures[0].treeHash,
      '7db0d1b35915fcff34d8bc42ceafaa28ef1beabe',
    );
    assert.equal(explainers.fixtures[0].files, 29);
    assert.equal(
      explainers.fixtures[1].treeHash,
      'f91dafbfaf01d24f000cbb3230405ac95d772713',
    );
    assert.equal(explainers.fixtures[1].files, 53);
    const dependencies = record.dependencies;
    assert.equal(dependencies.package, PACKAGE_REL);
    assert.equal(dependencies.packageLock, PACKAGE_LOCK_REL);
    assert.equal(
      dependencies.dependencies.length,
      9,
      `${RECORD_REL} dependencies.dependencies carries ${String(dependencies.dependencies.length)} name(s), where package.json declares 9`,
    );
    assert.equal(
      dependencies.devDependencies.length,
      23,
      `${RECORD_REL} dependencies.devDependencies carries ${String(dependencies.devDependencies.length)} name(s), where package.json declares 23`,
    );
    assert.equal(dependencies.lockRoot.name, 'angular-ai-devtools-workspace');
    assert.deepEqual(dependencies.lockRoot.entryKeys, [
      'name',
      'dependencies',
      'devDependencies',
    ]);
    assert.deepEqual(
      dependencies.lockRoot.dependencies,
      dependencies.dependencies,
    );
    assert.deepEqual(
      dependencies.lockRoot.devDependencies,
      dependencies.devDependencies,
    );
    assert.deepEqual(dependencies.match, {
      dependencies: true,
      devDependencies: true,
    });
    t.diagnostic(
      `diagnostics: devtools-limit.ts lines ${String(limit.linePair.start)}-${String(limit.linePair.end)} sha256 ${limit.sha256.slice(0, 12)}; pins ${String(pins.rows.length)} at :${String(pins.table.startLine)}-${String(pins.table.endLine)}, questions :${String(pins.questionsLine)}; fixtures ${explainers.fixtures.map((row) => `${row.path}=${row.treeHash.slice(0, 12)}/${String(row.files)} files`).join(', ')}; dependencies ${String(dependencies.dependencies.length)} + ${String(dependencies.devDependencies.length)} names, lock root match ${String(dependencies.match.dependencies)}/${String(dependencies.match.devDependencies)}`,
    );
  });

  it('the recordings manifest row and the SUITE_DIFF_REASONS row name this suite and its arm', (t) => {
    const record = recorded();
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
    assert.equal(
      rows[0].suite,
      SUITE_REL,
      `${RECORDINGS_REL} row for ${RECORD_REL} names suite ${JSON.stringify(rows[0].suite)}`,
    );
    assert.equal(
      rows[0].arm,
      ARM,
      `${RECORDINGS_REL} row for ${RECORD_REL} names arm ${JSON.stringify(rows[0].arm)}`,
    );
    const headManifest = JSON.parse(
      gitShowText(record.capture.head, RECORDINGS_REL),
    );
    assert.ok(
      Array.isArray(headManifest),
      `${RECORDINGS_REL} at capture.head is not a list of rows`,
    );
    for (const earlier of headManifest) {
      const kept = manifest.find(
        (entry) => isObject(entry) && entry.recording === earlier.recording,
      );
      assert.ok(
        kept,
        `${RECORDINGS_REL} dropped the earlier row for ${earlier.recording}`,
      );
      assert.equal(
        kept.suite,
        earlier.suite,
        `${RECORDINGS_REL} row for ${earlier.recording} changed its suite from ${earlier.suite} to ${kept.suite}`,
      );
      assert.equal(
        kept.arm,
        earlier.arm,
        `${RECORDINGS_REL} row for ${earlier.recording} changed its arm from ${earlier.arm} to ${kept.arm}`,
      );
    }
    const addedAfterHead = manifest.filter(
      (entry) =>
        isObject(entry) &&
        !headManifest.some((earlier) => earlier.recording === entry.recording),
    );
    assert.ok(
      addedAfterHead.some((entry) => entry.recording === RECORD_REL),
      `${RECORDINGS_REL} adds ${JSON.stringify(addedAfterHead.map((entry) => entry.recording))} after capture.head, where this record's own row ${RECORD_REL} is expected among them`,
    );
    assert.equal(
      manifest.length,
      headManifest.length + addedAfterHead.length,
      `${RECORDINGS_REL} carries ${String(manifest.length)} row(s), where capture.head carried ${String(headManifest.length)} and ${String(addedAfterHead.length)} were added after it`,
    );
    assert.deepEqual(
      manifest.slice(0, headManifest.length).map((entry) => entry.recording),
      headManifest.map((entry) => entry.recording),
      `${RECORDINGS_REL} re-ordered the rows captured at capture.head`,
    );
    for (const entry of addedAfterHead) {
      assert.equal(
        entry.arm,
        ARM,
        `${RECORDINGS_REL} adds ${JSON.stringify(entry.recording)} after capture.head with arm ${JSON.stringify(entry.arm)}, where every M082 row carries ${ARM}`,
      );
      assert.ok(
        manifest.indexOf(entry) >= headManifest.length,
        `${RECORDINGS_REL} placed ${JSON.stringify(entry.recording)} before the rows captured at capture.head`,
      );
    }
    const gate = readWorking(GATE_REL);
    assert.ok(
      gate.includes(`'${SUITE_REL}':`),
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}`,
    );
    assert.ok(
      gate.indexOf(`'${SUITE_REL}':`) >
        gate.indexOf("'scripts/m081-verdict-claims.test.mjs':"),
      `${GATE_REL}'s row for ${SUITE_REL} is not appended after the last earlier block, so it would move a cited line above it`,
    );
    const workingGate = readGateReasons(gate);
    const headGateRows = record.manifest.gateReasons.rows;
    const appendedRows = workingGate.rows.slice(headGateRows.length);
    assert.deepEqual(
      workingGate.rows.slice(0, headGateRows.length),
      headGateRows,
      `${GATE_REL} changed the SUITE_DIFF_REASONS rows captured at capture.head`,
    );
    assert.equal(
      workingGate.rowCount,
      record.manifest.gateReasons.rowCount + appendedRows.length,
      `${GATE_REL} carries ${String(workingGate.rowCount)} row(s), where capture.head carried ${String(record.manifest.gateReasons.rowCount)} and the ${String(appendedRows.length)} appended row(s) follow it`,
    );
    assert.ok(
      appendedRows.length > 0,
      `${GATE_REL} carries no SUITE_DIFF_REASONS row appended after capture.head`,
    );
    assert.ok(
      appendedRows.includes(SUITE_REL),
      `${GATE_REL} carries no appended SUITE_DIFF_REASONS row for ${SUITE_REL}; it appends ${JSON.stringify(appendedRows)}`,
    );
    assert.equal(
      appendedRows.filter((row) => row === SUITE_REL).length,
      1,
      `${GATE_REL} carries ${String(appendedRows.filter((row) => row === SUITE_REL).length)} appended row(s) for ${SUITE_REL}, where one is expected`,
    );
    assert.deepEqual(
      record.manifest.recordings.rowsBesideOwn,
      headManifest.length,
    );
    t.diagnostic(
      `rows: ${RECORDINGS_REL} ${String(manifest.length)} rows (${String(headManifest.length)} at capture.head plus ${String(addedAfterHead.length)} appended, this record among them); ${GATE_REL} row appended at row ${String(workingGate.rows.indexOf(SUITE_REL))} of ${String(workingGate.rowCount)} (${String(headGateRows.length)} at capture.head plus ${String(appendedRows.length)} appended)`,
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

  it('refuses a missing record by name', () => {
    assert.match(
      missingRecord(RECORD_REL),
      /^research\/raw\/m082-trigger-payoff-inputs\.json is missing: run M082_CAPTURE=1 node --test scripts\/trigger-payoff-inputs\.test\.mjs$/,
    );
    assert.throws(() => {
      assert.ok(
        existsSync(join(ROOT, 'research', 'raw', 'm082-absent-record.json')),
        missingRecord(RECORD_REL),
      );
    }, /research\/raw\/m082-trigger-payoff-inputs\.json is missing: run M082_CAPTURE=1 node --test scripts\/trigger-payoff-inputs\.test\.mjs/);
  });
});

// --------------------------------------------------------- the pure readers ----

/** A synthetic text for the readers' own proofs: nothing here is a checked-in file. */
const SAMPLE_ROUTES = [
  '// the surface list a later task writes',
  'const PANEL_SURFACES = [',
  "  'alpha',",
  "  'beta',",
  '];',
  'export const appRoutes = [',
  "  { path: '', component: AlphaComponent },",
  "  { path: 'beta', loadComponent: () => import('./beta') },",
  '];',
].join('\n');
const SAMPLE_LOADERS = [
  'export const demo = 1;',
  'const LOADERS: Record<string, () => Promise<unknown>> = {',
  "  alpha: () => import('./alpha') as never,",
  "  beta: () => import('./beta') as never,",
  '};',
  'export const FACTS: Record<string, unknown> = {',
  '  alpha: { state: 1 },',
  '  beta: { state: 2 },',
  '};',
].join('\n');

describe('the pure readers', () => {
  it('the readers module exports the eight readers and reads no file of its own', () => {
    const moduleText = readWorking(READERS_REL);
    const expected = [
      'maskStringLiterals',
      'readBudgetConstants',
      'readGateReasons',
      'readHeldOutPins',
      'readManifestRows',
      'readPackageSnapshot',
      'readPanelPins',
      'readTriggerBlockShape',
    ];
    assert.deepEqual(
      Object.keys(readers).sort(),
      expected,
      `${READERS_REL} exports ${JSON.stringify(Object.keys(readers).sort())}, where the contract is the eight shared readers`,
    );
    for (const name of expected) {
      assert.equal(
        typeof readers[name],
        'function',
        `${READERS_REL} exports no ${name} function`,
      );
    }
    for (const [token, why] of [
      ["from 'node:fs'", 'imports a filesystem module'],
      ['from "node:fs"', 'imports a filesystem module'],
      ["from 'fs'", 'imports a filesystem module'],
      ["from 'node:path'", 'resolves a path'],
      ["from 'node:child_process'", 'spawns a process'],
      ['require(', 'calls require'],
      ['process.', 'reads process state'],
      ['fetch(', 'reaches the network'],
      ['readFile', 'names a file read'],
      ['writeFile', 'names a file write'],
      ['globalThis', 'reads a page global'],
      ['document.', 'reads the DOM'],
      ['window.', 'reads the DOM'],
      ['navigator', 'reads the browser'],
      ['new Date', 'reads the clock'],
      ['Date.now', 'reads the clock'],
      ['http://', 'reaches a network'],
      ['https://', 'reaches a network'],
    ]) {
      assert.ok(
        !moduleText.includes(token),
        `${READERS_REL} ${why} (${token}), so it is not pure text reading`,
      );
    }
  });

  it('every reader answers deep-equal on a second call and moves nothing in its inputs', () => {
    const head = recorded().capture.head;
    const routes = gitShowText(head, ROUTES_REL);
    const loaders = gitShowText(head, DEMO_REL);
    const digest = gitShowText(head, DIGEST_REL);
    const copyRecord = gitShowText(head, COPY_RECORD_REL);
    const m061Text = gitShowText(head, M061_REL);
    const pinTexts = { routes, loaders, digest, copyRecord, m061: m061Text };
    const pinSnapshot = clone(pinTexts);
    const pinsA = readPanelPins(pinTexts);
    const pinsB = readPanelPins(pinTexts);
    assert.deepEqual(pinsA, pinsB);
    assert.deepEqual(pinTexts, pinSnapshot);
    pinsA.panelSurfaceNames.push('mutated');
    pinsA.facts.keys.push('mutated');
    assert.equal(
      readPanelPins(pinTexts).panelSurfaceNames.includes('mutated'),
      false,
      'readPanelPins answered from a shared result a caller could move',
    );
    assert.equal(
      readPanelPins(pinTexts).facts.keys.includes('mutated'),
      false,
      'readPanelPins answered a shared key list a caller could move',
    );

    const budgetText = gitShowText(head, BUDGET_REL);
    const budgetA = readBudgetConstants(budgetText);
    const budgetB = readBudgetConstants(budgetText);
    assert.deepEqual(budgetA, budgetB);
    budgetA.expectedInitialBudget.maximumWarning = 'mutated';
    assert.equal(
      readBudgetConstants(budgetText).expectedInitialBudget.maximumWarning,
      '520kb',
      'readBudgetConstants answered from a shared result a caller could move',
    );

    const deferText = gitShowText(head, SSR_DEFER_REL);
    const deferA = readTriggerBlockShape(deferText);
    const deferB = readTriggerBlockShape(deferText);
    assert.deepEqual(deferA, deferB);
    deferA.after.values.triggers.push('mutated');
    deferA.keys.push('mutated');
    deferA.provenance.base = 'mutated';
    assert.equal(
      readTriggerBlockShape(deferText).after.values.triggers.includes(
        'mutated',
      ),
      false,
      'readTriggerBlockShape answered from a shared result a caller could move',
    );
    assert.equal(
      readTriggerBlockShape(deferText).keys.includes('mutated'),
      false,
      'readTriggerBlockShape answered a shared key list a caller could move',
    );
    assert.equal(
      readTriggerBlockShape(deferText).provenance.base,
      'http://localhost:4223',
      'readTriggerBlockShape answered from a shared provenance object a caller could move',
    );

    const manifestText = gitShowText(head, RECORDINGS_REL);
    const manifestA = readManifestRows(manifestText);
    const manifestB = readManifestRows(manifestText);
    assert.deepEqual(manifestA, manifestB);
    manifestA.rows[0].suite = 'scripts/mutated.test.mjs';
    manifestA.rows.push({ recording: 'x', suite: 'y', arm: 'z' });
    assert.equal(
      readManifestRows(manifestText).rows[0].suite,
      'scripts/gate-integrity.test.mjs',
      'readManifestRows answered from a shared result a caller could move',
    );
    assert.equal(readManifestRows(manifestText).rows.length, 45);

    const gateText = gitShowText(head, GATE_REL);
    const gateA = readGateReasons(gateText);
    const gateB = readGateReasons(gateText);
    assert.deepEqual(gateA, gateB);
    gateA.rows.push('mutated');
    gateA.rowCount = 0;
    gateA.anchor.lineText = 'mutated';
    assert.equal(
      readGateReasons(gateText).rows.includes('mutated'),
      false,
      'readGateReasons answered from a shared result a caller could move',
    );
    assert.equal(readGateReasons(gateText).rowCount, 155);
    assert.equal(
      readGateReasons(gateText).anchor.lineText,
      'const SUITE_DIFF_REASONS = {',
    );

    const pinText = gitShowText(head, PIN_SUITE_REL);
    const heldA = readHeldOutPins(pinText);
    const heldB = readHeldOutPins(pinText);
    assert.deepEqual(heldA, heldB);
    heldA.rows[0].pinnedSha256 = 'mutated';
    heldA.rows.push({ file: 'x', pinnedSha256: 'y' });
    assert.equal(
      readHeldOutPins(pinText).rows[0].pinnedSha256,
      'caa3823db08959531520d39fe4618d836f0393dca495cd7ad1f6fec5bf3b9ce9',
      'readHeldOutPins answered from a shared result a caller could move',
    );
    assert.equal(readHeldOutPins(pinText).rows.length, 4);

    const packageText = gitShowText(head, PACKAGE_REL);
    const lockText = gitShowText(head, PACKAGE_LOCK_REL);
    const packageA = readPackageSnapshot(packageText, lockText);
    const packageB = readPackageSnapshot(packageText, lockText);
    assert.deepEqual(packageA, packageB);
    packageA.dependencies.push('mutated');
    packageA.lockRoot.entryKeys.push('mutated');
    assert.equal(
      readPackageSnapshot(packageText, lockText).dependencies.includes(
        'mutated',
      ),
      false,
      'readPackageSnapshot answered from a shared result a caller could move',
    );
    assert.equal(
      readPackageSnapshot(packageText, lockText).lockRoot.entryKeys.includes(
        'mutated',
      ),
      false,
      'readPackageSnapshot answered a shared key list a caller could move',
    );

    const masked = maskStringLiterals(SAMPLE_ROUTES);
    assert.equal(
      masked.length,
      SAMPLE_ROUTES.length,
      'maskStringLiterals answered a text of another length, so its offsets moved',
    );
    assert.equal(maskStringLiterals(SAMPLE_ROUTES), masked);
    assert.ok(
      masked.includes('PANEL_SURFACES'),
      `maskStringLiterals blanked a declaration in code: ${JSON.stringify(masked)}`,
    );
    assert.ok(
      !masked.includes("'alpha'"),
      `maskStringLiterals left a quoted value readable: ${JSON.stringify(masked)}`,
    );
    const maskedLoaders = maskStringLiterals(SAMPLE_LOADERS);
    assert.equal(
      maskStringLiterals(maskedLoaders),
      maskedLoaders,
      'maskStringLiterals is not idempotent over its own answer',
    );
    assert.ok(
      !maskedLoaders.includes('./alpha'),
      'maskStringLiterals left a loader import readable in the masked text',
    );
  });

  it('every reader refuses an empty or comment-only search space by name', () => {
    const commentOnly = '// only a comment\n/* and a block comment */\n';
    const head = recorded().capture.head;
    const routesText = gitShowText(head, ROUTES_REL);
    const loadersText = gitShowText(head, DEMO_REL);
    const digestText = gitShowText(head, DIGEST_REL);
    const copyRecordText = gitShowText(head, COPY_RECORD_REL);
    const m061Text = gitShowText(head, M061_REL);
    const lockText = gitShowText(head, PACKAGE_LOCK_REL);

    assert.throws(
      () => maskStringLiterals(42),
      /maskStringLiterals\(text\): expected the text to read as a string/,
    );
    assert.equal(maskStringLiterals(commentOnly).trim(), '');
    assert.throws(
      () => readPanelPins({ routes: commentOnly }),
      /readPanelPins\(texts\)\.routes: empty or comment-only/,
    );
    assert.throws(
      () => readPanelPins({ routes: routesText, loaders: commentOnly }),
      /readPanelPins\(texts\)\.loaders: empty or comment-only/,
    );
    assert.throws(
      () =>
        readPanelPins({
          routes: routesText,
          loaders: loadersText,
          digest: '   ',
        }),
      /readPanelPins\(texts\)\.digest: empty search space/,
    );
    assert.throws(
      () =>
        readPanelPins({
          routes: routesText,
          loaders: loadersText,
          digest: digestText,
          copyRecord: '   ',
        }),
      /readPanelPins\(texts\)\.copyRecord: empty search space/,
    );
    assert.throws(
      () =>
        readPanelPins({
          routes: routesText,
          loaders: loadersText,
          digest: digestText,
          copyRecord: copyRecordText,
          m061: '   ',
        }),
      /readPanelPins\(texts\)\.m061: empty search space/,
    );
    assert.throws(
      () => readBudgetConstants(''),
      /readBudgetConstants\(text\): empty or comment-only/,
    );
    assert.throws(
      () => readBudgetConstants(commentOnly),
      /readBudgetConstants\(text\): empty or comment-only/,
    );
    assert.throws(
      () => readTriggerBlockShape(''),
      /readTriggerBlockShape\(deferText\): empty search space/,
    );
    assert.throws(
      () => readTriggerBlockShape(commentOnly),
      /readTriggerBlockShape\(deferText\): not one JSON document/,
    );
    const minimalBlock = { type: 0, state: 'initial' };
    assert.throws(
      () =>
        readTriggerBlockShape(
          JSON.stringify({
            measuredAt: 'x',
            base: 'y',
            trigger: 'z',
            before: { blocks: { 'app-root': [{ type: 1 }] } },
            after: { blocks: { 'app-root': [minimalBlock] } },
          }),
        ),
      /readTriggerBlockShape\(deferText\): before\.blocks\["app-root"\] carries no type-0 defer block/,
    );
    assert.throws(
      () =>
        readTriggerBlockShape(
          JSON.stringify({
            measuredAt: 'x',
            base: 'y',
            trigger: 'z',
            before: {
              blocks: { 'app-root': [minimalBlock, minimalBlock] },
            },
            after: { blocks: { 'app-root': [minimalBlock] } },
          }),
        ),
      /readTriggerBlockShape\(deferText\): before\.blocks\["app-root"\] carries 2 type-0 blocks where one is expected/,
    );
    assert.throws(
      () =>
        readTriggerBlockShape(
          JSON.stringify({
            base: 'y',
            trigger: 'z',
            before: { blocks: { 'app-root': [minimalBlock] } },
            after: { blocks: { 'app-root': [minimalBlock] } },
          }),
        ),
      /readTriggerBlockShape\(deferText\): the observation carries no measuredAt string/,
    );
    assert.throws(
      () => readManifestRows(''),
      /readManifestRows\(manifestText\): empty search space/,
    );
    assert.throws(
      () => readManifestRows(commentOnly),
      /readManifestRows\(manifestText\): not one JSON document/,
    );
    assert.throws(
      () => readGateReasons(''),
      /readGateReasons\(gateText\): empty or comment-only/,
    );
    assert.throws(
      () => readGateReasons(commentOnly),
      /readGateReasons\(gateText\): empty or comment-only/,
    );
    assert.throws(
      () => readHeldOutPins(42),
      /readHeldOutPins\(suiteText\): expected the text to read as a string/,
    );
    assert.throws(
      () => readHeldOutPins(commentOnly),
      /readHeldOutPins\(suiteText\): empty or comment-only/,
    );
    assert.throws(
      () => readPackageSnapshot('', lockText),
      /readPackageSnapshot\(packageJsonText\): empty search space/,
    );
    assert.throws(
      () => readPackageSnapshot(commentOnly, lockText),
      /readPackageSnapshot\(packageJsonText\): not one JSON document/,
    );
    assert.throws(
      () => readPackageSnapshot('{}', ''),
      /readPackageSnapshot\(packageLockText\): empty search space/,
    );
    assert.throws(
      () => readPackageSnapshot('{}', commentOnly),
      /readPackageSnapshot\(packageLockText\): not one JSON document/,
    );
  });

  it('the readers distinguish a quotation inside a comment or a string literal from a declaration in code', () => {
    const head = recorded().capture.head;
    const routesText = gitShowText(head, ROUTES_REL);
    const loadersText = gitShowText(head, DEMO_REL);
    const digestText = gitShowText(head, DIGEST_REL);
    const copyRecordText = gitShowText(head, COPY_RECORD_REL);
    const m061Text = gitShowText(head, M061_REL);
    const budgetText = gitShowText(head, BUDGET_REL);
    const gateText = gitShowText(head, GATE_REL);
    const pinText = gitShowText(head, PIN_SUITE_REL);

    const baselinePins = readPanelPins({
      routes: routesText,
      loaders: loadersText,
      digest: digestText,
      copyRecord: copyRecordText,
      m061: m061Text,
    });
    const quotedRoutes = [
      "// const PANEL_SURFACES = ['comment-fake'];",
      'const citation = "const PANEL_SURFACES = [\'string-fake\'];";',
      routesText,
    ].join('\n');
    const quotedLoaders = [
      '// const LOADERS = { commentFake: () => 1 };',
      'const citation = "const LOADERS = { stringFake: () => 1 };";',
      '// export const FACTS = { commentFake: 1 };',
      'const citation2 = "export const FACTS = { stringFake: 1 };";',
      loadersText,
    ].join('\n');
    const withQuotes = readPanelPins({
      routes: quotedRoutes,
      loaders: quotedLoaders,
      digest: digestText,
      copyRecord: copyRecordText,
      m061: m061Text,
    });
    assert.equal(
      withQuotes.panelSurfaces,
      baselinePins.panelSurfaces,
      'a PANEL_SURFACES quotation in a comment or a string literal was counted as a declaration',
    );
    assert.deepEqual(
      withQuotes.panelSurfaceNames,
      baselinePins.panelSurfaceNames,
    );
    assert.equal(
      withQuotes.loaderKeys,
      baselinePins.loaderKeys,
      'a LOADERS quotation in a comment or a string literal was counted as a declaration',
    );
    assert.equal(
      withQuotes.facts.count,
      baselinePins.facts.count,
      'a FACTS quotation in a comment or a string literal was counted as a declaration',
    );
    assert.throws(
      () =>
        readPanelPins({
          routes:
            'const citation = "const PANEL_SURFACES = [\'fake\'];";\n// const PANEL_SURFACES = [];\n',
          loaders: loadersText,
          digest: digestText,
          copyRecord: copyRecordText,
          m061: m061Text,
        }),
      /no PANEL_SURFACES declaration in code/,
    );
    assert.throws(
      () =>
        readPanelPins({
          routes: routesText,
          loaders:
            'const citation = "const LOADERS = { fake: () => 1 };";\n// const LOADERS = {};\n',
          digest: digestText,
          copyRecord: copyRecordText,
          m061: m061Text,
        }),
      /no LOADERS declaration in code/,
    );

    const realBudget = readBudgetConstants(budgetText);
    const quotedBudget = [
      '// export const PRE_MILESTONE_INITIAL_KB = 999;',
      'const citation = "export const PRE_MILESTONE_INITIAL_KB = 999;";',
      budgetText,
    ].join('\n');
    assert.deepEqual(
      {
        expectedInitialBudget:
          readBudgetConstants(quotedBudget).expectedInitialBudget,
        preMilestoneInitialKb:
          readBudgetConstants(quotedBudget).preMilestoneInitialKb,
        milestoneBudgetMove:
          readBudgetConstants(quotedBudget).milestoneBudgetMove,
      },
      {
        expectedInitialBudget: realBudget.expectedInitialBudget,
        preMilestoneInitialKb: realBudget.preMilestoneInitialKb,
        milestoneBudgetMove: realBudget.milestoneBudgetMove,
      },
      'a budget constant quoted in a comment or a string literal was read as the declaration',
    );
    assert.throws(
      () =>
        readBudgetConstants(
          "const citation = \"export const PRE_MILESTONE_INITIAL_KB = 999;\";\n// export const EXPECTED_INITIAL_BUDGET = { maximumWarning: '1kb', maximumError: '2kb' };\n",
        ),
      /no EXPECTED_INITIAL_BUDGET declaration in code/,
    );

    const baselineGate = readGateReasons(gateText);
    const quotedGate = [
      "// const SUITE_DIFF_REASONS = { 'scripts/fake.test.mjs': 'comment' };",
      "const citation = \"const SUITE_DIFF_REASONS = { 'scripts/fake.test.mjs': 'string' };\";",
      "const other = \"Object.assign(SUITE_DIFF_REASONS, { 'scripts/fake.test.mjs': 'x' });\";",
      gateText,
    ].join('\n');
    const quotedGateShape = readGateReasons(quotedGate);
    assert.equal(
      quotedGateShape.rowCount,
      baselineGate.rowCount,
      'a SUITE_DIFF_REASONS quotation in a comment or a string literal was counted as a row',
    );
    assert.equal(quotedGateShape.rows.includes('scripts/fake.test.mjs'), false);
    assert.throws(
      () =>
        readGateReasons(
          "const citation = \"const SUITE_DIFF_REASONS = { 'scripts/fake.test.mjs': 'x' };\";\n// const SUITE_DIFF_REASONS = { 'scripts/fake.test.mjs': 'y' };\n",
        ),
      /no SUITE_DIFF_REASONS declaration in code/,
    );

    const baselineHeld = readHeldOutPins(pinText);
    const quotedPin = [
      "// const PINS = { 'apps/fake.ts': '0000000000000000000000000000000000000000000000000000000000000000' };",
      "const citation = \"const PINS = { 'apps/fake.ts': '1111111111111111111111111111111111111111111111111111111111111111' };\";",
      pinText,
    ].join('\n');
    const quotedHeld = readHeldOutPins(quotedPin);
    assert.equal(
      quotedHeld.rows.length,
      baselineHeld.rows.length,
      'a PINS quotation in a comment or a string literal was counted as a row',
    );
    assert.equal(
      quotedHeld.rows.some((row) => row.file === 'apps/fake.ts'),
      false,
    );
    assert.throws(
      () =>
        readHeldOutPins(
          "const citation = \"const PINS = { 'apps/fake.ts': '0000000000000000000000000000000000000000000000000000000000000000' };\";\n// const PINS = { };\n",
        ),
      /no PINS declaration in code/,
    );

    const quotedMask = [
      "// const PANEL_SURFACES = ['comment-fake'];",
      'const citation = "const PANEL_SURFACES = [\'string-fake\'];";',
      "const PANEL_SURFACES = ['real'];",
    ].join('\n');
    const maskedQuoted = maskStringLiterals(quotedMask);
    assert.ok(
      maskedQuoted.includes('const PANEL_SURFACES'),
      'maskStringLiterals blanked the declaration in code',
    );
    assert.ok(
      !maskedQuoted.includes('comment-fake') &&
        !maskedQuoted.includes('string-fake') &&
        !maskedQuoted.includes("'real'"),
      'maskStringLiterals left a quotation or a literal value readable',
    );
  });

  it('the readers read the committed observations, pins, manifest, gate, budget, panel and package texts', () => {
    const head = recorded().capture.head;
    const defer = readTriggerBlockShape(gitShowText(head, SSR_DEFER_REL));
    assert.deepEqual(defer.keys, [
      'type',
      'state',
      'incrementalHydrationState',
      'hasErrorBlock',
      'loadingBlock',
      'placeholderBlock',
      'triggers',
      'hostNode',
      'rootNodes',
    ]);
    assert.equal(defer.transition.state.before, 'initial');
    assert.equal(defer.transition.state.after, 'complete');
    assert.equal(
      defer.transition.incrementalHydrationState.before,
      'dehydrated',
    );
    assert.equal(defer.transition.incrementalHydrationState.after, 'hydrated');
    assert.deepEqual(defer.after.values.triggers, [
      'hydrate on interaction',
      'on idle',
    ]);
    assert.deepEqual(defer.before.values.triggers, [
      'hydrate on interaction',
      'on idle',
    ]);
    assert.equal(defer.after.values.hostNode, '<!--ngh=d0-->');
    assert.deepEqual(defer.after.values.rootNodes, ['<app-deferred>']);
    assert.deepEqual(defer.provenance, {
      measuredAt: '2026-10-12T09:50:57.440Z',
      base: 'http://localhost:4223',
      trigger: 'hydrate on interaction; one click on the Deferred click button',
    });

    const held = readHeldOutPins(gitShowText(head, PIN_SUITE_REL));
    assert.equal(held.rows.length, 4);
    assert.deepEqual(held.table, { startLine: 79, endLine: 88 });
    assert.equal(held.questionsLine, 589);

    const manifest = readManifestRows(gitShowText(head, RECORDINGS_REL));
    assert.equal(manifest.count, 45);

    const gate = readGateReasons(gitShowText(head, GATE_REL));
    assert.equal(gate.anchorLine, 3594);
    assert.equal(gate.rowCount, 155);

    const budget = readBudgetConstants(gitShowText(head, BUDGET_REL));
    assert.deepEqual(budget.expectedInitialBudget, {
      maximumWarning: '520kb',
      maximumError: '1mb',
    });
    assert.equal(budget.preMilestoneInitialKb, 535.44);
    assert.equal(budget.milestoneBudgetMove.milestone, 'M081');
    assert.equal(budget.milestoneBudgetMove.costKb, 75.97);
    assert.equal(budget.milestoneInitialKb, 611.41);

    const samplePins = readPanelPins({
      routes: SAMPLE_ROUTES,
      loaders: SAMPLE_LOADERS,
      digest: '{"entries":[{"id":1}]}',
      copyRecord:
        '{"surfaces":[{"id":"alpha"}],"counts":{"declaredSentences":1,"inlineSentences":2,"citations":3}}',
      m061: '{"counts":{"panelSurfaces":2,"loaderKeys":2,"orderedPaths":3,"digestRows":1,"copyRecordSurfaces":1,"copyRecordSentencesCompared":3},"surfaces":[{"id":"alpha"}]}',
    });
    assert.deepEqual(samplePins.panelSurfaceNames, ['alpha', 'beta']);
    assert.deepEqual(samplePins.writtenRoutes, ['', 'beta']);
    assert.deepEqual(samplePins.loaderKeyNames, ['alpha', 'beta']);
    assert.deepEqual(samplePins.facts.keys, ['alpha', 'beta']);
    assert.equal(samplePins.orderedPaths, 4);
    assert.equal(samplePins.copyRecord.sentencesCompared, 3);

    const packageSnapshot = readPackageSnapshot(
      gitShowText(head, PACKAGE_REL),
      gitShowText(head, PACKAGE_LOCK_REL),
    );
    assert.equal(packageSnapshot.dependencies.length, 9);
    assert.equal(packageSnapshot.devDependencies.length, 23);
    assert.equal(
      packageSnapshot.lockRoot.name,
      'angular-ai-devtools-workspace',
    );
    assert.deepEqual(packageSnapshot.match, {
      dependencies: true,
      devDependencies: true,
    });
  });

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

// ------------------------------------------------------------------- the mutants ----

/**
 * One mutant case: clone the record, move one field, assert the pin reddens naming the field and
 * both values.
 * @param {Array<[string, string, (reported: any, derived: any) => void]>} cases
 * @param {string} label
 * @param {(t: any) => void} diagnostic
 * @returns {void}
 */
function runMutants(cases, label, diagnostic) {
  const record = recorded();
  const derived = derive(record.capture.head);
  assertMatches(record, derived, 'the untouched derivation');
  for (const [what, field, mutate] of cases) {
    const reported = clone(record);
    mutate(reported, derived);
    const failure = reddens(reported, derived, `a mutant ${what}`);
    assert.ok(
      failure.message.includes(field),
      `the refusal for ${label} ${what} must name ${field}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    const reportedValue = readPath(reported, field);
    const treeValue = readPath(derived, field);
    assert.notEqual(
      JSON.stringify(reportedValue),
      JSON.stringify(treeValue),
      `${label} ${what} must move`,
    );
    const scalar = `recorded ${JSON.stringify(reportedValue)}, derived ${JSON.stringify(treeValue)}`;
    const counts =
      Array.isArray(reportedValue) &&
      Array.isArray(treeValue) &&
      reportedValue.length !== treeValue.length
        ? `recorded ${String(reportedValue.length)} item(s), derived ${String(treeValue.length)} item(s)`
        : null;
    assert.ok(
      failure.message.includes(scalar) ||
        (counts !== null && failure.message.includes(counts)),
      `the refusal for ${label} ${what} must name both values; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
  }
}

describe('the mutants', () => {
  it('a changed observation key, value, count or sha256 reddens naming the field and both values', (t) => {
    runMutants(
      [
        [
          'the trigger block key',
          'fields.triggerBlock[1]',
          (reported) => {
            reported.fields.triggerBlock[1] = 'mutantKey';
          },
        ],
        [
          'the observation top-level key list',
          'fields.observationKeys[0]',
          (reported) => {
            reported.fields.observationKeys[0] = 'mutantObservedAt';
          },
        ],
        [
          'the after block state value',
          'observation.after.values.state',
          (reported) => {
            reported.observation.after.values.state = 'error';
          },
        ],
        [
          'the after block hydration value',
          'observation.after.values.incrementalHydrationState',
          (reported) => {
            reported.observation.after.values.incrementalHydrationState =
              'dehydrated';
          },
        ],
        [
          'the after block trigger list',
          'observation.after.values.triggers[1]',
          (reported) => {
            reported.observation.after.values.triggers[1] = 'on load';
          },
        ],
        [
          'the after block host node',
          'observation.after.values.hostNode',
          (reported) => {
            reported.observation.after.values.hostNode = '<!--mutant-->';
          },
        ],
        [
          'the after block error flag',
          'observation.after.values.hasErrorBlock',
          (reported) => {
            reported.observation.after.values.hasErrorBlock = true;
          },
        ],
        [
          'the before block state value',
          'observation.before.values.state',
          (reported) => {
            reported.observation.before.values.state = 'complete';
          },
        ],
        [
          'the hydration transition',
          'observation.transition.incrementalHydrationState.after',
          (reported) => {
            reported.observation.transition.incrementalHydrationState.after =
              'dehydrated';
          },
        ],
        [
          'the transition changed key list',
          'observation.transition.changedKeys[0]',
          (reported) => {
            reported.observation.transition.changedKeys[0] = 'type';
          },
        ],
        [
          'the observation sha256',
          'observation.sha256',
          (reported, derived) => {
            reported.observation.sha256 = flipHash(derived.observation.sha256);
          },
        ],
        [
          'the observation measuredAt provenance',
          'observation.provenance.measuredAt',
          (reported) => {
            reported.observation.provenance.measuredAt =
              '2026-10-12T09:50:57.441Z';
          },
        ],
        [
          'the observation base provenance',
          'observation.provenance.base',
          (reported) => {
            reported.observation.provenance.base = 'http://localhost:4224';
          },
        ],
        [
          'the observation trigger provenance',
          'observation.provenance.trigger',
          (reported) => {
            reported.observation.provenance.trigger = 'mutant trigger';
          },
        ],
        [
          'the other block key list',
          'observation.otherBlocks.before[2].blocks[0].keys[1]',
          (reported) => {
            reported.observation.otherBlocks.before[2].blocks[0].keys[1] =
              'mutantItemKey';
          },
        ],
        [
          'the other block container count',
          'observation.otherBlocks.after[1].count',
          (reported, derived) => {
            reported.observation.otherBlocks.after[1].count =
              derived.observation.otherBlocks.after[1].count + 1;
          },
        ],
        [
          'the fired-trigger flag',
          'observation.firedTrigger.named',
          (reported) => {
            reported.observation.firedTrigger.named = true;
          },
        ],
        [
          'the fired-trigger statement',
          'observation.firedTrigger.statement',
          (reported) => {
            reported.observation.firedTrigger.statement =
              'The committed observation names a fired trigger.';
          },
        ],
      ],
      'observation',
      (message) => t.diagnostic(message),
    );
  });

  it('a changed panel count, selector, budget constant, manifest row or gate reading reddens naming it', (t) => {
    runMutants(
      [
        [
          'the panel surface count',
          'panelPins.panelSurfaces',
          (reported, derived) => {
            reported.panelPins.panelSurfaces =
              derived.panelPins.panelSurfaces + 1;
          },
        ],
        [
          'a panel surface selector',
          'panelPins.panelSurfaceNames[0]',
          (reported) => {
            reported.panelPins.panelSurfaceNames[0] = 'mutant-surface';
          },
        ],
        [
          'the written route count',
          'panelPins.writtenRouteLiterals',
          (reported, derived) => {
            reported.panelPins.writtenRouteLiterals =
              derived.panelPins.writtenRouteLiterals + 1;
          },
        ],
        [
          'a written route',
          'panelPins.writtenRoutes[1]',
          (reported) => {
            reported.panelPins.writtenRoutes[1] = 'mutant-route';
          },
        ],
        [
          'the loader key count',
          'panelPins.loaderKeys',
          (reported, derived) => {
            reported.panelPins.loaderKeys = derived.panelPins.loaderKeys + 1;
          },
        ],
        [
          'a loader key name',
          'panelPins.loaderKeyNames[3]',
          (reported) => {
            reported.panelPins.loaderKeyNames[3] = 'mutant-loader';
          },
        ],
        [
          'the FACTS key count',
          'panelPins.facts.count',
          (reported, derived) => {
            reported.panelPins.facts.count = derived.panelPins.facts.count + 1;
          },
        ],
        [
          'a FACTS key',
          'panelPins.facts.keys[0]',
          (reported) => {
            reported.panelPins.facts.keys[0] = 'mutant-fact';
          },
        ],
        [
          'the FACTS declaration line',
          'panelPins.facts.line',
          (reported, derived) => {
            reported.panelPins.facts.line = derived.panelPins.facts.line + 1;
          },
        ],
        [
          'the ordered path count',
          'panelPins.orderedPaths',
          (reported, derived) => {
            reported.panelPins.orderedPaths =
              derived.panelPins.orderedPaths + 1;
          },
        ],
        [
          'the digest row count',
          'panelPins.digestRows',
          (reported, derived) => {
            reported.panelPins.digestRows = derived.panelPins.digestRows + 1;
          },
        ],
        [
          'the copy record surface count',
          'panelPins.copyRecord.surfaces',
          (reported, derived) => {
            reported.panelPins.copyRecord.surfaces =
              derived.panelPins.copyRecord.surfaces + 1;
          },
        ],
        [
          'the copy record declared sentence count',
          'panelPins.copyRecord.declaredSentences',
          (reported, derived) => {
            reported.panelPins.copyRecord.declaredSentences =
              derived.panelPins.copyRecord.declaredSentences + 1;
          },
        ],
        [
          'the copy record inline sentence count',
          'panelPins.copyRecord.inlineSentences',
          (reported, derived) => {
            reported.panelPins.copyRecord.inlineSentences =
              derived.panelPins.copyRecord.inlineSentences + 1;
          },
        ],
        [
          'the copy record compared sentence count',
          'panelPins.copyRecord.sentencesCompared',
          (reported, derived) => {
            reported.panelPins.copyRecord.sentencesCompared =
              derived.panelPins.copyRecord.sentencesCompared + 1;
          },
        ],
        [
          'the copy record citation count',
          'panelPins.copyRecord.citations',
          (reported, derived) => {
            reported.panelPins.copyRecord.citations =
              derived.panelPins.copyRecord.citations + 1;
          },
        ],
        [
          'the M061 panel surface count',
          'panelPins.m061.counts.panelSurfaces',
          (reported, derived) => {
            reported.panelPins.m061.counts.panelSurfaces =
              derived.panelPins.m061.counts.panelSurfaces + 1;
          },
        ],
        [
          'the M061 loader key count',
          'panelPins.m061.counts.loaderKeys',
          (reported, derived) => {
            reported.panelPins.m061.counts.loaderKeys =
              derived.panelPins.m061.counts.loaderKeys + 1;
          },
        ],
        [
          'the M061 ordered path count',
          'panelPins.m061.counts.orderedPaths',
          (reported, derived) => {
            reported.panelPins.m061.counts.orderedPaths =
              derived.panelPins.m061.counts.orderedPaths + 1;
          },
        ],
        [
          'the M061 digest row count',
          'panelPins.m061.counts.digestRows',
          (reported, derived) => {
            reported.panelPins.m061.counts.digestRows =
              derived.panelPins.m061.counts.digestRows + 1;
          },
        ],
        [
          'the M061 copy record surface count',
          'panelPins.m061.counts.copyRecordSurfaces',
          (reported, derived) => {
            reported.panelPins.m061.counts.copyRecordSurfaces =
              derived.panelPins.m061.counts.copyRecordSurfaces + 1;
          },
        ],
        [
          'the M061 copy record compared sentence count',
          'panelPins.m061.counts.copyRecordSentencesCompared',
          (reported, derived) => {
            reported.panelPins.m061.counts.copyRecordSentencesCompared =
              derived.panelPins.m061.counts.copyRecordSentencesCompared + 1;
          },
        ],
        [
          'the M061 surface row count',
          'panelPins.m061.surfaceRows',
          (reported, derived) => {
            reported.panelPins.m061.surfaceRows =
              derived.panelPins.m061.surfaceRows + 1;
          },
        ],
        [
          'the expected initial budget warning',
          'budget.expectedInitialBudget.maximumWarning',
          (reported) => {
            reported.budget.expectedInitialBudget.maximumWarning = '600kb';
          },
        ],
        [
          'the expected initial budget error',
          'budget.expectedInitialBudget.maximumError',
          (reported) => {
            reported.budget.expectedInitialBudget.maximumError = '2mb';
          },
        ],
        [
          'the pre-milestone baseline',
          'budget.preMilestoneInitialKb',
          (reported, derived) => {
            reported.budget.preMilestoneInitialKb = Number(
              (derived.budget.preMilestoneInitialKb + 0.01).toFixed(2),
            );
          },
        ],
        [
          'the budget milestone',
          'budget.milestoneBudgetMove.milestone',
          (reported) => {
            reported.budget.milestoneBudgetMove.milestone = 'M080';
          },
        ],
        [
          'the budget declared move',
          'budget.milestoneBudgetMove.costKb',
          (reported, derived) => {
            reported.budget.milestoneBudgetMove.costKb = Number(
              (derived.budget.milestoneBudgetMove.costKb + 0.01).toFixed(2),
            );
          },
        ],
        [
          'the budget move ceiling',
          'budget.milestoneBudgetMove.ceilingKb',
          (reported, derived) => {
            reported.budget.milestoneBudgetMove.ceilingKb = Number(
              (derived.budget.milestoneBudgetMove.ceilingKb + 0.01).toFixed(2),
            );
          },
        ],
        [
          'the milestone initial constant',
          'budget.milestoneInitialKb',
          (reported, derived) => {
            reported.budget.milestoneInitialKb = Number(
              (derived.budget.milestoneInitialKb + 0.01).toFixed(2),
            );
          },
        ],
        [
          'the pre-milestone declaration line',
          'budget.declarations.PRE_MILESTONE_INITIAL_KB.line',
          (reported, derived) => {
            reported.budget.declarations.PRE_MILESTONE_INITIAL_KB.line =
              derived.budget.declarations.PRE_MILESTONE_INITIAL_KB.line + 1;
          },
        ],
        [
          'the manifest row count',
          'manifest.recordings.rowsAtHead',
          (reported, derived) => {
            reported.manifest.recordings.rowsAtHead =
              derived.manifest.recordings.rowsAtHead + 1;
          },
        ],
        [
          'the manifest rows beside own',
          'manifest.recordings.rowsBesideOwn',
          (reported, derived) => {
            reported.manifest.recordings.rowsBesideOwn =
              derived.manifest.recordings.rowsBesideOwn + 1;
          },
        ],
        [
          'a manifest row suite',
          'manifest.recordings.rows[0].suite',
          (reported) => {
            reported.manifest.recordings.rows[0].suite =
              'scripts/mutant.test.mjs';
          },
        ],
        [
          'a manifest row arm',
          'manifest.recordings.rows[0].arm',
          (reported) => {
            reported.manifest.recordings.rows[0].arm = 'M099_CAPTURE=1';
          },
        ],
        [
          'the manifest byte total',
          'manifest.recordings.bytes',
          (reported, derived) => {
            reported.manifest.recordings.bytes =
              derived.manifest.recordings.bytes + 1;
          },
        ],
        [
          'the manifest sha256',
          'manifest.recordings.sha256',
          (reported, derived) => {
            reported.manifest.recordings.sha256 = flipHash(
              derived.manifest.recordings.sha256,
            );
          },
        ],
        [
          'the manifest byte statement',
          'manifest.recordings.byteStatement',
          (reported) => {
            reported.manifest.recordings.byteStatement =
              'This recording states no byte total.';
          },
        ],
        [
          'the gate anchor line',
          'manifest.gateReasons.anchorLine',
          (reported, derived) => {
            reported.manifest.gateReasons.anchorLine =
              derived.manifest.gateReasons.anchorLine + 1;
          },
        ],
        [
          'the gate anchor line text',
          'manifest.gateReasons.anchor.lineText',
          (reported) => {
            reported.manifest.gateReasons.anchor.lineText = 'const MUTANT = {';
          },
        ],
        [
          'the gate literal row count',
          'manifest.gateReasons.literalRows',
          (reported, derived) => {
            reported.manifest.gateReasons.literalRows =
              derived.manifest.gateReasons.literalRows + 1;
          },
        ],
        [
          'the gate assigned row count',
          'manifest.gateReasons.assignedRows',
          (reported, derived) => {
            reported.manifest.gateReasons.assignedRows =
              derived.manifest.gateReasons.assignedRows + 1;
          },
        ],
        [
          'the gate total row count',
          'manifest.gateReasons.rowCount',
          (reported, derived) => {
            reported.manifest.gateReasons.rowCount =
              derived.manifest.gateReasons.rowCount + 1;
          },
        ],
        [
          'a gate reason row',
          'manifest.gateReasons.rows[0]',
          (reported) => {
            reported.manifest.gateReasons.rows[0] = 'scripts/mutant.test.mjs';
          },
        ],
        [
          'the gate file sha256',
          'manifest.gateReasons.sha256',
          (reported, derived) => {
            reported.manifest.gateReasons.sha256 = flipHash(
              derived.manifest.gateReasons.sha256,
            );
          },
        ],
      ],
      'panel/budget/manifest',
      (message) => t.diagnostic(message),
    );
  });

  it('a changed limit line, pin hash, fixture tree hash or dependency name reddens naming it', (t) => {
    runMutants(
      [
        [
          'the limit line pair start',
          'diagnostics.devtoolsLimit.linePair.start',
          (reported, derived) => {
            reported.diagnostics.devtoolsLimit.linePair.start =
              derived.diagnostics.devtoolsLimit.linePair.start + 1;
          },
        ],
        [
          'the limit line pair end',
          'diagnostics.devtoolsLimit.linePair.end',
          (reported, derived) => {
            reported.diagnostics.devtoolsLimit.linePair.end =
              derived.diagnostics.devtoolsLimit.linePair.end + 1;
          },
        ],
        [
          'a limit line text',
          'diagnostics.devtoolsLimit.lineTexts[1]',
          (reported) => {
            reported.diagnostics.devtoolsLimit.lineTexts[1] = 'mutant';
          },
        ],
        [
          'the limit declaration sha256',
          'diagnostics.devtoolsLimit.sha256',
          (reported, derived) => {
            reported.diagnostics.devtoolsLimit.sha256 = flipHash(
              derived.diagnostics.devtoolsLimit.sha256,
            );
          },
        ],
        [
          'the pin suite sha256',
          'pins.suiteSha256',
          (reported, derived) => {
            reported.pins.suiteSha256 = flipHash(derived.pins.suiteSha256);
          },
        ],
        [
          'the pins table start line',
          'pins.table.startLine',
          (reported, derived) => {
            reported.pins.table.startLine = derived.pins.table.startLine + 1;
          },
        ],
        [
          'the pins table end line',
          'pins.table.endLine',
          (reported, derived) => {
            reported.pins.table.endLine = derived.pins.table.endLine + 1;
          },
        ],
        [
          'the questions note line',
          'pins.questionsLine',
          (reported, derived) => {
            reported.pins.questionsLine = derived.pins.questionsLine + 1;
          },
        ],
        [
          'a pinned sha256',
          'pins.rows[0].pinnedSha256',
          (reported, derived) => {
            reported.pins.rows[0].pinnedSha256 = flipHash(
              derived.pins.rows[0].pinnedSha256,
            );
          },
        ],
        [
          'a pinned source sha256',
          'pins.rows[2].sha256',
          (reported, derived) => {
            reported.pins.rows[2].sha256 = flipHash(
              derived.pins.rows[2].sha256,
            );
          },
        ],
        [
          'a pinned file path',
          'pins.rows[1].file',
          (reported) => {
            reported.pins.rows[1].file =
              'apps/angular-ai-devtools/src/app/mutant.component.ts';
          },
        ],
        [
          'an explainer source sha256',
          'explainers.sources[1].sha256',
          (reported, derived) => {
            reported.explainers.sources[1].sha256 = flipHash(
              derived.explainers.sources[1].sha256,
            );
          },
        ],
        [
          'the first fixture tree hash',
          'explainers.fixtures[0].treeHash',
          (reported, derived) => {
            reported.explainers.fixtures[0].treeHash = flipHash(
              derived.explainers.fixtures[0].treeHash,
            );
          },
        ],
        [
          'the first fixture file count',
          'explainers.fixtures[0].files',
          (reported, derived) => {
            reported.explainers.fixtures[0].files =
              derived.explainers.fixtures[0].files + 1;
          },
        ],
        [
          'the second fixture path',
          'explainers.fixtures[1].path',
          (reported) => {
            reported.explainers.fixtures[1].path = 'spikes/mutant';
          },
        ],
        [
          'the second fixture tree hash',
          'explainers.fixtures[1].treeHash',
          (reported, derived) => {
            reported.explainers.fixtures[1].treeHash = flipHash(
              derived.explainers.fixtures[1].treeHash,
            );
          },
        ],
        [
          'a dependency name',
          'dependencies.dependencies[0]',
          (reported) => {
            reported.dependencies.dependencies[0] = '@angular/cdk-mutant';
          },
        ],
        [
          'a devDependency name',
          'dependencies.devDependencies[0]',
          (reported) => {
            reported.dependencies.devDependencies[0] = 'mutant-dev';
          },
        ],
        [
          'a lock root dependency name',
          'dependencies.lockRoot.dependencies[1]',
          (reported) => {
            reported.dependencies.lockRoot.dependencies[1] =
              '@angular/common-mutant';
          },
        ],
        [
          'a lock root devDependency name',
          'dependencies.lockRoot.devDependencies[1]',
          (reported) => {
            reported.dependencies.lockRoot.devDependencies[1] = 'mutant-dev';
          },
        ],
        [
          'the lock root name',
          'dependencies.lockRoot.name',
          (reported) => {
            reported.dependencies.lockRoot.name = 'mutant-workspace';
          },
        ],
        [
          'a lock root entry key',
          'dependencies.lockRoot.entryKeys[0]',
          (reported) => {
            reported.dependencies.lockRoot.entryKeys[0] = 'mutant-key';
          },
        ],
        [
          'the dependency match flag',
          'dependencies.match.dependencies',
          (reported) => {
            reported.dependencies.match.dependencies = false;
          },
        ],
        [
          'the devDependency match flag',
          'dependencies.match.devDependencies',
          (reported) => {
            reported.dependencies.match.devDependencies = false;
          },
        ],
      ],
      'pin/dependency',
      (message) => t.diagnostic(message),
    );
  });

  it('a reader that answers differently, mutates its input or reads a quotation reddens naming what it moved', (t) => {
    const head = recorded().capture.head;
    const routesText = gitShowText(head, ROUTES_REL);
    const mutatedRoutes = routesText.replace(
      "'after-render',",
      "'after-mutant',",
    );
    assert.notEqual(mutatedRoutes, routesText, 'the route mutant did not move');
    const loadersText = gitShowText(head, DEMO_REL);
    const digestText = gitShowText(head, DIGEST_REL);
    const copyRecordText = gitShowText(head, COPY_RECORD_REL);
    const m061Text = gitShowText(head, M061_REL);
    const originalPins = readPanelPins({
      routes: routesText,
      loaders: loadersText,
      digest: digestText,
      copyRecord: copyRecordText,
      m061: m061Text,
    });
    const mutantPins = readPanelPins({
      routes: mutatedRoutes,
      loaders: loadersText,
      digest: digestText,
      copyRecord: copyRecordText,
      m061: m061Text,
    });
    const pinsDifference = firstDifference(originalPins, mutantPins, '');
    assert.ok(
      pinsDifference.includes('panelSurfaceNames[0]'),
      `a mutant route text that answers another surface must redden naming the field; it produced ${JSON.stringify(pinsDifference)}`,
    );
    t.diagnostic(`mutant panelPins refusal: ${pinsDifference}`);

    const mutationInput = {
      routes: routesText,
      loaders: loadersText,
      digest: digestText,
      copyRecord: copyRecordText,
      m061: m061Text,
    };
    const snapshot = clone(mutationInput);
    readPanelPins(mutationInput);
    assert.deepEqual(
      mutationInput,
      snapshot,
      'readPanelPins wrote into the texts object it was handed',
    );

    const budgetText = gitShowText(head, BUDGET_REL);
    const mutatedBudget = budgetText.replace(
      "maximumWarning: '520kb'",
      "maximumWarning: '521kb'",
    );
    assert.notEqual(mutatedBudget, budgetText);
    const budgetDifference = firstDifference(
      readBudgetConstants(budgetText),
      readBudgetConstants(mutatedBudget),
      '',
    );
    assert.ok(
      budgetDifference.includes('expectedInitialBudget.maximumWarning'),
      `a mutant budget text must redden naming the field; it produced ${JSON.stringify(budgetDifference)}`,
    );
    t.diagnostic(`mutant budget refusal: ${budgetDifference}`);

    const deferText = gitShowText(head, SSR_DEFER_REL);
    const mutatedDefer = deferText.replace(
      '"state":"complete"',
      '"state":"error"',
    );
    assert.notEqual(mutatedDefer, deferText);
    const deferDifference = firstDifference(
      readTriggerBlockShape(deferText),
      readTriggerBlockShape(mutatedDefer),
      '',
    );
    assert.ok(
      deferDifference.includes('after.values.state'),
      `a mutant defer observation must redden naming the field; it produced ${JSON.stringify(deferDifference)}`,
    );
    t.diagnostic(`mutant trigger block refusal: ${deferDifference}`);

    const manifestText = gitShowText(head, RECORDINGS_REL);
    const mutatedManifest = manifestText.replace(
      '"suite": "scripts/gate-integrity.test.mjs"',
      '"suite": "scripts/mutant.test.mjs"',
    );
    assert.notEqual(mutatedManifest, manifestText);
    const manifestDifference = firstDifference(
      readManifestRows(manifestText),
      readManifestRows(mutatedManifest),
      '',
    );
    assert.ok(
      manifestDifference.includes('rows[0].suite'),
      `a mutant manifest text must redden naming the field; it produced ${JSON.stringify(manifestDifference)}`,
    );
    t.diagnostic(`mutant manifest refusal: ${manifestDifference}`);

    const gateText = gitShowText(head, GATE_REL);
    const mutatedGate = gateText.replace(
      "'scripts/component-search.test.mjs':",
      "'scripts/mutant.test.mjs':",
    );
    assert.notEqual(mutatedGate, gateText);
    const gateOriginal = readGateReasons(gateText);
    const gateMutant = readGateReasons(mutatedGate);
    const gateDifference = firstDifference(gateOriginal, gateMutant, '');
    const movedRow = gateOriginal.rows.indexOf(
      'scripts/component-search.test.mjs',
    );
    assert.ok(
      gateDifference.includes(`rows[${String(movedRow)}]`),
      `a mutant gate text must redden naming the row; it produced ${JSON.stringify(gateDifference)}`,
    );
    t.diagnostic(`mutant gate refusal: ${gateDifference}`);

    const pinText = gitShowText(head, PIN_SUITE_REL);
    const mutatedPin = pinText.replace(
      "'caa3823db08959531520d39fe4618d836f0393dca495cd7ad1f6fec5bf3b9ce9'",
      "'daa3823db08959531520d39fe4618d836f0393dca495cd7ad1f6fec5bf3b9ce9'",
    );
    assert.notEqual(mutatedPin, pinText);
    const pinDifference = firstDifference(
      readHeldOutPins(pinText),
      readHeldOutPins(mutatedPin),
      '',
    );
    assert.ok(
      pinDifference.includes('rows[0].pinnedSha256'),
      `a mutant pin suite must redden naming the field; it produced ${JSON.stringify(pinDifference)}`,
    );
    t.diagnostic(`mutant held-out pins refusal: ${pinDifference}`);

    const packageText = gitShowText(head, PACKAGE_REL);
    const mutatedPackage = packageText.replace(
      '"@angular/cdk": "~22.1.0"',
      '"@angular/cdk-mutant": "~22.1.0"',
    );
    assert.notEqual(mutatedPackage, packageText);
    const packageDifference = firstDifference(
      readPackageSnapshot(packageText, gitShowText(head, PACKAGE_LOCK_REL)),
      readPackageSnapshot(mutatedPackage, gitShowText(head, PACKAGE_LOCK_REL)),
      '',
    );
    assert.ok(
      packageDifference.includes('dependencies[0]'),
      `a mutant package manifest must redden naming the field; it produced ${JSON.stringify(packageDifference)}`,
    );
    t.diagnostic(`mutant package refusal: ${packageDifference}`);
  });
});
