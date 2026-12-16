// M079 T001 — measure the panel prompt capability, the seven surfaces and the pins this milestone
// touches.
//
// The capability is read today by one service and nowhere else: `ExtensionPromptService` reads
// `globalThis.LanguageModel`, declares the `status` and `availability` signals, answers
// `no LanguageModel` when the global is absent, stores the browser's own availability word
// verbatim (or `'unknown'` when empty) and runs the session. Seven surfaces can call it, and four
// different things happen when they cannot. This suite measures that baseline, the seven surfaces'
// call sites and absent-capability behaviour, the four held-out source pins, the panel counts, the
// budget constants, the test chain, the recordings rows and the cited sources the guide may rest
// on, and publishes them as `research/raw/m079-capability-guidance-inputs.json` behind its own
// armed flag `M079_CAPTURE=1`.
//
// Every measured value is re-read from the tree at the record's own `capture.head` (through
// `git show <head>:<path>` rather than the working tree), so the baseline stays the tree it was
// captured at and a later task that edits a surface, the budget or the recordings manifest moves
// nothing in this derivation. The shared pure readers live in `scripts/capability-guidance-readers.mjs`
// and read only the texts they are handed.
//
// A default run is a read: it derives every invariant field from the tree at `capture.head`,
// asserts the committed record is exactly that derivation, and hashes the record before and after
// so its own bytes did not move.
//
//   node --test scripts/capability-guidance-inputs.test.mjs
//
// `M079_CAPTURE=1` arms the one write. It re-derives, writes only when a value moved, refuses to
// write a candidate that is not the fixed point of its own default derivation, and leaves the bytes
// untouched on a second armed run:
//
//   M079_CAPTURE=1 node --test scripts/capability-guidance-inputs.test.mjs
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

import * as readers from './capability-guidance-readers.mjs';
import {
  SURFACE_FILES,
  readBudgetPins,
  readCapabilityService,
  readGuidanceRender,
  readGuide,
  readPanelCounts,
  readSurfaceWiring,
} from './capability-guidance-readers.mjs';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/capability-guidance-inputs.test.mjs';
const READERS_REL = 'scripts/capability-guidance-readers.mjs';
const RECORD_REL = 'research/raw/m079-capability-guidance-inputs.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));

/** The two rows this task lands beside the suite and the record. */
const RECORDINGS_REL = 'scripts/recordings.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';

/** The measured tree files, all re-read at `capture.head`. */
const SERVICE_REL =
  'apps/angular-ai-devtools/src/app/extension-prompt.service.ts';
const SERVICE_SPEC_REL =
  'apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts';
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const LOADERS_REL = 'apps/angular-ai-devtools/src/app/panel-demo.ts';
const DIGEST_REL = 'extension/copy-digest.json';
const COPY_RECORD_REL = 'research/raw/m048-surface-copy.json';
const M061_REL = 'research/raw/m061-surface.json';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';
const PACKAGE_REL = 'package.json';
const PROJECT_REL = 'apps/angular-ai-devtools/project.json';
const CORPUS_REL = 'scripts/held-out-corpus.mjs';
const PIN_SUITE_REL = 'tests/held-out/fixture-explainers-unchanged.test.mjs';

/** The boundary texts the cited sources are frozen from, read at `capture.head`. */
const SOURCE_PLAN_REL = '.project/plan/PLAN.md';
const SOURCE_INTENT_REL = '.project/intent/INTENT.md';

const CHROME_URL = 'https://developer.chrome.com/docs/ai/prompt-api';
const EDGE_URL =
  'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api';

/** The seven surfaces' expected order and absent-capability kinds, derived from the intent's C2. */
const SURFACE_IDS = [
  'error-explainer',
  'n3-di-doctor',
  'n1-update-cause',
  'n2-signal-provenance',
  'interop',
  'stale-view',
  'story-explain',
];

const SCHEMA = 'm079-capability-guidance-inputs/v1';
const MILESTONE = 'M079';
const TASK = 'T001';
const QUESTION =
  'Which panel Prompt API capability does ExtensionPromptService read at this head, what does each of the seven surfaces that can call it do when the capability is absent, which panel, copy, budget, test-chain, recordings and held-out pins does this milestone touch, and which cited sources may the guide rest on?';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M079_CAPTURE';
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

/** @param {string} text @param {number} index @returns {number} */
function lineNumberAt(text, index) {
  let line = 1;
  const limit = Math.min(index, text.length);
  for (let i = 0; i < limit; i += 1) {
    if (text[i] === '\n') line += 1;
  }
  return line;
}

// ------------------------------------------------------------- measurements ----

/**
 * The capability service's readings from its committed text beside the spec's four words.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureService(head) {
  return {
    file: SERVICE_REL,
    spec: SERVICE_SPEC_REL,
    ...readCapabilityService(
      gitShowText(head, SERVICE_REL),
      gitShowText(head, SERVICE_SPEC_REL),
    ),
  };
}

/**
 * The seven surfaces' prompt call sites and absent-capability behaviour, from their committed
 * texts.
 * @param {string} head
 * @returns {Array<Record<string, any>>}
 */
function measureSurfaces(head) {
  /** @type {Record<string, string>} */
  const files = {};
  for (const surface of SURFACE_FILES) {
    files[surface.component] = gitShowText(head, surface.component);
    if (surface.service !== null) {
      files[surface.service] = gitShowText(head, surface.service);
    }
  }
  return readSurfaceWiring(files);
}

/**
 * The held-out pins: the pin suite's sha256, the four pinned source hashes read from the suite's
 * own PINS table and the sha256 of the sources themselves, plus the lines that carry them.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureHeldOutPins(head) {
  const suiteBytes = gitShowBytes(head, PIN_SUITE_REL);
  const suiteText = suiteBytes.toString('utf8');
  const start = suiteText.indexOf('const PINS = {');
  assert.ok(start >= 0, `${PIN_SUITE_REL} carries no PINS table`);
  const end = suiteText.indexOf('};', start);
  assert.ok(end > start, `${PIN_SUITE_REL} closes no PINS table`);
  const block = suiteText.slice(start, end);
  /** @type {Array<{ file: string, pinnedSha256: string }>} */
  const pinned = [];
  for (const match of block.matchAll(
    /'([^']+\.ts)':\s*\n?\s*'([0-9a-f]{64})'/g,
  )) {
    pinned.push({ file: match[1], pinnedSha256: match[2] });
  }
  assert.equal(
    pinned.length,
    4,
    `${PIN_SUITE_REL} carries ${String(pinned.length)} PINS row(s), where the guard pins four explainer sources`,
  );
  const refreshKey = 'The question each explainer sent, pinned whole.';
  const questionsIndex = suiteText.indexOf(refreshKey);
  assert.ok(
    questionsIndex >= 0,
    `${PIN_SUITE_REL} carries no questions-pinned note`,
  );
  return {
    suite: PIN_SUITE_REL,
    suiteSha256: sha256(suiteBytes),
    pinsAt: {
      startLine: lineNumberAt(suiteText, start),
      endLine: lineNumberAt(suiteText, end + 1),
    },
    questionsAtLine: lineNumberAt(suiteText, questionsIndex),
    pins: pinned.map((row) => ({
      file: row.file,
      sha256: sha256(gitShowBytes(head, row.file)),
      pinnedSha256: row.pinnedSha256,
    })),
  };
}

/**
 * The `test` chain's stages and globs parsed from `package.json`, the held-out corpus runner and
 * the panel test target parsed from `project.json`.
 * @param {string} pkgText
 * @param {string} projectText
 * @param {string} corpusText
 * @returns {Record<string, any>}
 */
function measureTestChain(pkgText, projectText, corpusText) {
  const pkg = JSON.parse(pkgText);
  const testScript = pkg?.scripts?.test;
  assert.equal(
    typeof testScript,
    'string',
    `${PACKAGE_REL} declares no test script`,
  );
  const stages = String(testScript)
    .split(/\s*&&\s*/)
    .map((stage) => stage.trim())
    .filter((stage) => stage !== '');
  assert.ok(stages.length > 0, `${PACKAGE_REL} test script carries no stage`);
  /** @type {string[]} */
  const globs = [];
  /** @param {string} scriptText @returns {void} */
  const addQuotedGlobs = (scriptText) => {
    for (const match of scriptText.matchAll(/"([^"]*)"/g)) {
      if (match[1].includes('*')) globs.push(match[1]);
    }
  };
  for (const stage of stages) {
    addQuotedGlobs(stage);
    const npmRun = /^npm run ([\w:-]+)$/.exec(stage);
    if (npmRun === null) continue;
    const script = pkg?.scripts?.[npmRun[1]];
    assert.equal(
      typeof script,
      'string',
      `${PACKAGE_REL} test script runs ${npmRun[1]}, which the scripts block does not declare`,
    );
    const stageScript = String(script).trim();
    addQuotedGlobs(stageScript);
    const corpusMatch =
      /(?:^|\s)node\s+(scripts\/held-out-corpus\.mjs)(?:\s|$)/.exec(
        stageScript,
      );
    if (corpusMatch === null) continue;
    const segmentsMatch = /const CORPUS_SEGMENTS = \[([^\]]+)\];/.exec(
      corpusText,
    );
    const suffixMatch = /const SUITE_SUFFIX = '([^']+)';/.exec(corpusText);
    assert.ok(segmentsMatch, `${corpusMatch[1]} declares no CORPUS_SEGMENTS`);
    assert.ok(suffixMatch, `${corpusMatch[1]} declares no SUITE_SUFFIX`);
    const segments = [...segmentsMatch[1].matchAll(/'([^']+)'/g)].map(
      (match) => match[1],
    );
    globs.push(`${segments.join('/')}/**/*${suffixMatch[1]}`);
  }
  const project = JSON.parse(projectText);
  const target = project?.targets?.test;
  assert.ok(isObject(target), `${PROJECT_REL} declares no test target`);
  const options = target.options;
  assert.ok(
    isObject(options),
    `${PROJECT_REL} test target declares no options`,
  );
  assert.ok(
    Array.isArray(options.include),
    `${PROJECT_REL} test target declares no include list`,
  );
  assert.ok(
    Array.isArray(options.exclude),
    `${PROJECT_REL} test target declares no exclude list`,
  );
  return {
    script: 'test',
    stages,
    globs: [...new Set(globs)],
    panelTestTarget: {
      project: PROJECT_REL,
      target: 'test',
      include: options.include,
      exclude: options.exclude,
    },
  };
}

/**
 * Every measured panel pin, budget constant, test-chain reading and recordings row count from the
 * tree at `head`.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureMeasured(head) {
  const counts = readPanelCounts({
    routes: gitShowText(head, ROUTES_REL),
    loaders: gitShowText(head, LOADERS_REL),
    digest: gitShowText(head, DIGEST_REL),
    copyRecord: gitShowText(head, COPY_RECORD_REL),
    m061: gitShowText(head, M061_REL),
  });
  const budget = {
    suite: BUDGET_REL,
    ...readBudgetPins(gitShowText(head, BUDGET_REL)),
  };
  const testChain = measureTestChain(
    gitShowText(head, PACKAGE_REL),
    gitShowText(head, PROJECT_REL),
    gitShowText(head, CORPUS_REL),
  );
  const recordings = JSON.parse(gitShowText(head, RECORDINGS_REL));
  assert.ok(
    Array.isArray(recordings),
    `${RECORDINGS_REL} at ${head} is not a list of rows`,
  );
  const ownRows = recordings.filter(
    (/** @type {any} */ row) => isObject(row) && row.recording === RECORD_REL,
  ).length;
  return {
    panelSurfaces: counts.panelSurfaces,
    panelSurfaceNames: counts.panelSurfaceNames,
    writtenRouteLiterals: counts.writtenRouteLiterals,
    writtenRoutes: counts.writtenRoutes,
    loaderKeys: counts.loaderKeys,
    loaderKeyNames: counts.loaderKeyNames,
    orderedPaths: counts.orderedPaths,
    digestRows: counts.digestRows,
    copyRecordSurfaces: counts.copyRecordSurfaces,
    copyRecordSentencesCompared: counts.copyRecordSentencesCompared,
    m061Counts: counts.m061Counts,
    budget,
    testChain,
    recordingsRows: recordings.length - ownRows,
  };
}

/**
 * Split a phrase on a separator that sits outside backticks and parentheses.
 * @param {string} text
 * @param {string} separator
 * @returns {string[]}
 */
function splitTopLevel(text, separator) {
  const parts = [];
  let current = '';
  let paren = 0;
  let inBacktick = false;
  let index = 0;
  while (index < text.length) {
    const ch = text[index];
    if (ch === '`') {
      inBacktick = !inBacktick;
      current += ch;
      index += 1;
      continue;
    }
    if (!inBacktick) {
      if (ch === '(') paren += 1;
      else if (ch === ')') paren -= 1;
      if (paren === 0 && text.startsWith(separator, index)) {
        parts.push(current.trim());
        current = '';
        index += separator.length;
        continue;
      }
    }
    current += ch;
    index += 1;
  }
  if (current.trim() !== '') parts.push(current.trim());
  return parts;
}

/**
 * The cited sources as frozen provenance at `head`: each URL, the status and capture date the
 * boundary observed, and the statements the guide may rest on, re-read from the committed plan and
 * intent at `head` and never from a later tree. A source whose evidence is absent is recorded as
 * absent with no statements rather than guessed.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureSources(head) {
  const planText = gitShowText(head, SOURCE_PLAN_REL);
  const intentText = gitShowText(head, SOURCE_INTENT_REL);
  const boundary = `${planText}\n${intentText}`;
  const captureMatch = /^- C7 (\d{4}-\d{2}-\d{2}):/m.exec(intentText);
  const statusMatch = /answers status (\d{3})/.exec(intentText);
  const lastUpdatedMatch = /last\s+updated\s+(\d{4}-\d{2}-\d{2})/.exec(
    planText,
  );
  const captured = captureMatch === null ? null : captureMatch[1];
  const status = statusMatch === null ? null : Number(statusMatch[1]);
  const lastUpdated = lastUpdatedMatch === null ? null : lastUpdatedMatch[1];

  const c7Line =
    intentText.split('\n').find((line) => line.startsWith('- C7 ')) ?? '';
  const edgeClauseMatch =
    /states, in its own words, ([\s\S]*?); the Chrome page/.exec(c7Line);
  const chromeClauseMatch =
    /the Chrome page (states[\s\S]*?); the backlog ruling/.exec(c7Line);

  /** @type {string[]} */
  let edgeStatements = [];
  if (edgeClauseMatch !== null) {
    edgeStatements = splitTopLevel(edgeClauseMatch[1], ', ').map((part) =>
      part.startsWith('and ') ? part.slice(4) : part,
    );
  }
  /** @type {string[]} */
  let chromeStatements = [];
  if (chromeClauseMatch !== null) {
    chromeStatements = splitTopLevel(chromeClauseMatch[1], ' and that ');
  }

  const chromePresent =
    boundary.includes(CHROME_URL) &&
    chromeClauseMatch !== null &&
    chromeStatements.length > 0 &&
    status !== null &&
    captured !== null;
  const edgePresent =
    boundary.includes(EDGE_URL) &&
    edgeClauseMatch !== null &&
    edgeStatements.length > 0 &&
    status !== null &&
    captured !== null;

  return {
    head,
    rows: {
      chrome: {
        id: 'chrome',
        browser: 'Chrome',
        url: CHROME_URL,
        present: chromePresent,
        status: chromePresent ? status : null,
        lastUpdated: chromePresent ? lastUpdated : null,
        captured: chromePresent ? captured : null,
        statements: chromePresent ? chromeStatements : [],
      },
      edge: {
        id: 'edge',
        browser: 'Edge',
        url: EDGE_URL,
        present: edgePresent,
        status: edgePresent ? status : null,
        lastUpdated: edgePresent ? lastUpdated : null,
        captured: edgePresent ? captured : null,
        statements: edgePresent ? edgeStatements : [],
      },
    },
  };
}

/**
 * The recordings manifest reading at `head`: the row this task lands and the row count beside it.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureRecordings(head) {
  const manifest = JSON.parse(gitShowText(head, RECORDINGS_REL));
  assert.ok(
    Array.isArray(manifest),
    `${RECORDINGS_REL} at ${head} is not a list of rows`,
  );
  const ownRows = manifest.filter(
    (/** @type {any} */ row) => isObject(row) && row.recording === RECORD_REL,
  ).length;
  return {
    manifest: RECORDINGS_REL,
    row: { recording: RECORD_REL, suite: SUITE_REL, arm: ARM },
    rowsAtHead: manifest.length,
    ownRowsAtHead: ownRows,
    rowsBesideOwn: manifest.length - ownRows,
  };
}

/**
 * The whole record as this capture head derives it.
 *
 * @param {string} head the commit the record was captured at
 * @param {Record<string, any>} [options] in-memory overrides the mutants apply; the default
 *   derivation reads every value from the tree at `head`
 * @returns {Record<string, any>}
 */
function derive(head, options = {}) {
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
        'the record is read back by its unarmed run, which re-derives every invariant field from the tree at capture.head and asserts this record is exactly that derivation while writing nothing; its head is held to capture.head rather than HEAD: the record states the commit it was captured at, and a later checkout compares the derivation against the tree at capture.head rather than against its own head, so a later task that edits a surface, the budget or the recordings manifest moves nothing in this baseline; the cited sources are frozen provenance re-read from the committed boundary texts at capture.head and never re-derived from a later tree',
    },
    service: options.service ?? measureService(head),
    surfaces: options.surfaces ?? measureSurfaces(head),
    heldOutPins: options.heldOutPins ?? measureHeldOutPins(head),
    measured: options.measured ?? measureMeasured(head),
    sources: options.sources ?? measureSources(head),
    recordings: options.recordings ?? measureRecordings(head),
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
    `${what}: the recorded value and the capture head's reading first differ at ${difference}`,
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

/** The committed record, read back from disk. @returns {Record<string, any>} */
function recorded() {
  assert.ok(
    existsSync(RECORD_PATH),
    `${RECORD_REL} is missing: run ${ARM} node --test ${SUITE_REL}`,
  );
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
  describe('the capability-guidance baseline and pins, armed', () => {
    it('M079_CAPTURE=1 re-derives, writes only what moved, and a second armed run changes no byte', (t) => {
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

describe('the capability-guidance baseline record', () => {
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
        record.capture.reading.includes('capture.head'),
      `${RECORD_REL} capture.reading does not state that head is held to capture.head rather than HEAD`,
    );
    const derived = derive(head);
    assertMatches(record, derived, `${RECORD_REL} against the derivation`);
    t.diagnostic(
      `record: head ${String(head)}, ${String(readFileSync(RECORD_PATH).length)} bytes, sha256 ${String(sha256(readFileSync(RECORD_PATH)))}`,
    );
  });

  it('the capability service readings are carried with their file and lines', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(record.service, derived.service, `${RECORD_REL} service`);
    const service = record.service;
    assert.equal(service.file, SERVICE_REL);
    assert.equal(service.spec, SERVICE_SPEC_REL);
    assert.equal(service.function.name, 'languageModel');
    assert.equal(service.function.line, 38);
    assert.equal(service.globalRead.global, 'globalThis');
    assert.equal(service.globalRead.property, 'LanguageModel');
    assert.equal(service.globalRead.line, 39);
    assert.equal(service.signals.status.name, 'status');
    assert.equal(service.signals.status.type, 'PromptStatus');
    assert.equal(service.signals.status.initial, 'idle');
    assert.equal(service.signals.status.line, 44);
    assert.equal(service.signals.availability.name, 'availability');
    assert.equal(service.signals.availability.initial, 'unknown');
    assert.equal(service.signals.availability.line, 45);
    assert.equal(service.answers.noLanguageModel.value, 'no LanguageModel');
    assert.equal(service.answers.noLanguageModel.line, 59);
    assert.equal(service.answers.emptyUnknown.value, 'unknown');
    assert.equal(service.answers.emptyUnknown.line, 65);
    assert.equal(service.answers.available.value, 'available');
    assert.equal(service.answers.available.line, 66);
    assert.deepEqual(service.availabilityWords, [
      'available',
      'downloadable',
      'downloading',
      'unavailable',
    ]);
    assert.equal(service.session.create.line, 107);
    assert.equal(service.session.prompt.line, 108);
    assert.equal(service.session.destroy.line, 118);
    t.diagnostic(
      `service: ${SERVICE_REL} globalThis.LanguageModel at :${String(service.globalRead.line)}, status :${String(service.signals.status.line)} idle, availability :${String(service.signals.availability.line)} unknown, no LanguageModel :${String(service.answers.noLanguageModel.line)}, unknown :${String(service.answers.emptyUnknown.line)}, availability words ${service.availabilityWords.join('/')}, session :${String(service.session.create.line)}/:${String(service.session.prompt.line)}/:${String(service.session.destroy.line)}`,
    );
  });

  it('the seven surfaces carry their call site and absent-capability behaviour with file and line', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(record.surfaces, derived.surfaces, `${RECORD_REL} surfaces`);
    assert.equal(
      record.surfaces.length,
      7,
      `${RECORD_REL} carries ${String(record.surfaces.length)} surface rows, where seven surfaces can call the panel Prompt API`,
    );
    assert.deepEqual(
      record.surfaces.map((/** @type {any} */ row) => row.id),
      SURFACE_IDS,
      'the seven surfaced ids are not the measured seven in order',
    );
    /** @type {Record<string, any>} */
    const byId = Object.fromEntries(
      record.surfaces.map((/** @type {any} */ row) => [row.id, row]),
    );
    const expected = [
      {
        id: 'error-explainer',
        file: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
        calls: [69],
        kind: 'silent-return',
        cites: [
          'apps/angular-ai-devtools/src/app/error-explainer.component.ts:67',
          'apps/angular-ai-devtools/src/app/error-explainer.component.ts:68',
        ],
      },
      {
        id: 'n3-di-doctor',
        file: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
        calls: [106],
        kind: 'silent-return',
        cites: [
          'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:104',
          'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:105',
        ],
      },
      {
        id: 'n1-update-cause',
        file: 'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts',
        calls: [243, 255],
        kind: 'raw-availability-word',
        cites: [
          'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:55',
          'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:56',
          'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:57',
          'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:58',
        ],
      },
      {
        id: 'n2-signal-provenance',
        file: 'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts',
        calls: [289],
        kind: 'raw-availability-word',
        cites: [
          'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:90',
          'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:91',
          'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:92',
          'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:93',
        ],
      },
      {
        id: 'interop',
        file: 'apps/angular-ai-devtools/src/app/interop.service.ts',
        calls: [372],
        kind: 'unavailable-signal-graph-destroyed',
        cites: [
          'apps/angular-ai-devtools/src/app/interop.component.ts:21',
          'apps/angular-ai-devtools/src/app/interop.component.ts:22',
          'apps/angular-ai-devtools/src/app/interop.component.ts:23',
          'apps/angular-ai-devtools/src/app/interop.component.ts:24',
          'apps/angular-ai-devtools/src/app/interop.service.ts:367',
          'apps/angular-ai-devtools/src/app/interop.service.ts:368',
          'apps/angular-ai-devtools/src/app/interop.service.ts:369',
          'apps/angular-ai-devtools/src/app/interop.service.ts:370',
          'apps/angular-ai-devtools/src/app/interop.service.ts:371',
        ],
      },
      {
        id: 'stale-view',
        file: 'apps/angular-ai-devtools/src/app/stale-view.service.ts',
        calls: [91],
        kind: 'unavailable-signal-graph-destroyed',
        cites: [
          'apps/angular-ai-devtools/src/app/stale-view.component.ts:18',
          'apps/angular-ai-devtools/src/app/stale-view.component.ts:19',
          'apps/angular-ai-devtools/src/app/stale-view.component.ts:20',
          'apps/angular-ai-devtools/src/app/stale-view.component.ts:21',
          'apps/angular-ai-devtools/src/app/stale-view.service.ts:86',
          'apps/angular-ai-devtools/src/app/stale-view.service.ts:87',
          'apps/angular-ai-devtools/src/app/stale-view.service.ts:88',
          'apps/angular-ai-devtools/src/app/stale-view.service.ts:89',
          'apps/angular-ai-devtools/src/app/stale-view.service.ts:90',
        ],
      },
      {
        id: 'story-explain',
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        calls: [180],
        kind: 'no-language-model',
        cites: [
          'apps/angular-ai-devtools/src/app/story-explain.component.ts:174',
          'apps/angular-ai-devtools/src/app/story-explain.component.ts:175',
          'apps/angular-ai-devtools/src/app/story-explain.component.ts:176',
          'apps/angular-ai-devtools/src/app/story-explain.component.ts:177',
          'apps/angular-ai-devtools/src/app/story-explain.component.ts:178',
        ],
      },
    ];
    for (const row of expected) {
      const surface = byId[row.id];
      assert.ok(surface, `${RECORD_REL} carries no surface row for ${row.id}`);
      assert.deepEqual(
        surface.callSites.map((/** @type {any} */ site) => site.file),
        surface.callSites.map(() => row.file),
        `${row.id} call sites are not in ${row.file}`,
      );
      assert.deepEqual(
        surface.callSites.map((/** @type {any} */ site) => site.line),
        row.calls,
        `${row.id} call site line(s) are ${JSON.stringify(surface.callSites.map((/** @type {any} */ site) => site.line))}, where the tree carries ${JSON.stringify(row.calls)}`,
      );
      assert.equal(
        surface.absent.kind,
        row.kind,
        `${row.id} absent-capability kind is ${JSON.stringify(surface.absent.kind)}, where the measured behaviour is ${JSON.stringify(row.kind)}`,
      );
      assert.ok(
        typeof surface.absent.behaviour === 'string' &&
          surface.absent.behaviour.trim().length > 0,
        `${row.id} carries no absent-capability behaviour sentence`,
      );
      assert.deepEqual(
        surface.absent.cites.map(
          (/** @type {any} */ cite) => `${cite.file}:${String(cite.line)}`,
        ),
        row.cites,
        `${row.id} absent-capability citations are ${JSON.stringify(surface.absent.cites.map((/** @type {any} */ cite) => `${cite.file}:${String(cite.line)}`))}, where the tree carries ${JSON.stringify(row.cites)}`,
      );
      t.diagnostic(
        `${row.id}: call ${row.file}:${row.calls.join('/')}, absent ${row.kind} at ${row.cites.map((cite) => cite.split('/').pop()).join(', ')}`,
      );
    }
  });

  it('the held-out pins hash the four pinned sources and the pin suite', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(
      record.heldOutPins,
      derived.heldOutPins,
      `${RECORD_REL} heldOutPins`,
    );
    assert.equal(record.heldOutPins.suite, PIN_SUITE_REL);
    assert.match(record.heldOutPins.suiteSha256, /^[0-9a-f]{64}$/);
    assert.equal(
      record.heldOutPins.suiteSha256,
      sha256(gitShowBytes(head, PIN_SUITE_REL)),
      `${RECORD_REL} heldOutPins.suiteSha256 is not the sha256 of ${PIN_SUITE_REL} at capture.head`,
    );
    assert.equal(
      record.heldOutPins.pins.length,
      4,
      `${RECORD_REL} holds ${String(record.heldOutPins.pins.length)} held-out pin(s), where the guard pins four explainer sources`,
    );
    assert.deepEqual(
      record.heldOutPins.pins.map((/** @type {any} */ pin) => pin.file),
      [
        'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts',
        'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts',
        'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
        'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
      ],
      'the four held-out pins are not the four pinned explainer sources in order',
    );
    assert.equal(record.heldOutPins.pinsAt.startLine, 79);
    assert.equal(record.heldOutPins.pinsAt.endLine, 88);
    assert.equal(record.heldOutPins.questionsAtLine, 589);
    for (const pin of record.heldOutPins.pins) {
      assert.match(pin.sha256, /^[0-9a-f]{64}$/);
      assert.equal(
        pin.sha256,
        sha256(gitShowBytes(head, pin.file)),
        `${pin.file} sha256 is not the sha256 of the source at capture.head`,
      );
      assert.equal(
        pin.pinnedSha256,
        pin.sha256,
        `${pin.file} pinned sha256 ${pin.pinnedSha256} differs from the captured source sha256 ${pin.sha256}`,
      );
    }
    t.diagnostic(
      `held-out pins: ${PIN_SUITE_REL} sha256 ${record.heldOutPins.suiteSha256}; ${record.heldOutPins.pins.map((/** @type {any} */ pin) => `${pin.file.split('/').pop()}=${pin.sha256}`).join(', ')}; PINS at ${String(record.heldOutPins.pinsAt.startLine)}-${String(record.heldOutPins.pinsAt.endLine)}, questions at :${String(record.heldOutPins.questionsAtLine)}`,
    );
  });

  it('the measured panel counts, budget constants, test chain and recordings rows are the capture head reading', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(record.measured, derived.measured, `${RECORD_REL} measured`);
    const measured = record.measured;
    assert.equal(
      measured.panelSurfaces,
      40,
      `the panel declares ${String(measured.panelSurfaces)} PANEL_SURFACES names, where this head carries 40`,
    );
    assert.equal(measured.panelSurfaceNames.length, 40);
    assert.equal(measured.panelSurfaceNames[0], 'after-render');
    assert.equal(measured.panelSurfaceNames[39], 'what-changed');
    assert.equal(
      measured.writtenRouteLiterals,
      10,
      `the route table writes ${String(measured.writtenRouteLiterals)} path literals, where this head writes 10`,
    );
    assert.deepEqual(measured.writtenRoutes, [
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
      measured.loaderKeys,
      40,
      `LOADERS carries ${String(measured.loaderKeys)} key(s), where this head carries 40`,
    );
    assert.equal(measured.loaderKeyNames.length, 40);
    assert.equal(
      measured.orderedPaths,
      50,
      `the route table orders ${String(measured.orderedPaths)} path(s), where this head carries 50`,
    );
    assert.equal(
      measured.digestRows,
      204,
      `extension/copy-digest.json carries ${String(measured.digestRows)} row(s), where this head carries 204`,
    );
    assert.equal(
      measured.copyRecordSurfaces,
      31,
      `the copy record carries ${String(measured.copyRecordSurfaces)} surface(s), where this head carries 31`,
    );
    assert.equal(
      measured.copyRecordSentencesCompared,
      213,
      `the copy record carries ${String(measured.copyRecordSentencesCompared)} compared sentence(s), where this head carries 213`,
    );
    assert.deepEqual(measured.m061Counts, {
      panelSurfaces: 40,
      loaderKeys: 40,
      orderedPaths: 50,
      digestRows: 204,
      copyRecordSurfaces: 31,
      copyRecordSentencesCompared: 213,
    });
    assert.equal(
      measured.m061Counts.panelSurfaces,
      measured.panelSurfaces,
      'the M061 counts block panelSurfaces disagrees with the route table reading',
    );
    assert.equal(
      measured.m061Counts.loaderKeys,
      measured.loaderKeys,
      'the M061 counts block loaderKeys disagrees with the LOADERS reading',
    );
    assert.equal(
      measured.m061Counts.orderedPaths,
      measured.orderedPaths,
      'the M061 counts block orderedPaths disagrees with the route table reading',
    );
    assert.equal(
      measured.m061Counts.digestRows,
      measured.digestRows,
      'the M061 counts block digestRows disagrees with the digest reading',
    );
    assert.equal(
      measured.m061Counts.copyRecordSurfaces,
      measured.copyRecordSurfaces,
      'the M061 counts block copyRecordSurfaces disagrees with the copy record reading',
    );
    assert.equal(
      measured.m061Counts.copyRecordSentencesCompared,
      measured.copyRecordSentencesCompared,
      'the M061 counts block copyRecordSentencesCompared disagrees with the copy record reading',
    );

    assert.equal(measured.budget.suite, BUDGET_REL);
    assert.deepEqual(
      measured.budget.expectedInitialBudget,
      { maximumWarning: '520kb', maximumError: '1mb' },
      'EXPECTED_INITIAL_BUDGET is not the declared 520kb warning and 1mb error',
    );
    assert.equal(
      measured.budget.preMilestoneInitialKb,
      535.44,
      `PRE_MILESTONE_INITIAL_KB reads ${String(measured.budget.preMilestoneInitialKb)}, where the recorded baseline is 535.44`,
    );
    assert.deepEqual(
      measured.budget.milestoneBudgetMove,
      { milestone: 'M077', costKb: 68.41, ceilingKb: 603.85 },
      `MILESTONE_BUDGET_MOVE is ${JSON.stringify(measured.budget.milestoneBudgetMove)}, where M077 declares 68.41 kB to the 603.85 kB ceiling`,
    );
    assert.equal(
      measured.budget.milestoneBudgetMove.ceilingKb,
      Math.round(
        (measured.budget.preMilestoneInitialKb +
          measured.budget.milestoneBudgetMove.costKb) *
          100,
      ) / 100,
      'the bundle ceiling is not the baseline plus the declared move',
    );
    assert.equal(measured.budget.declarations.EXPECTED_INITIAL_BUDGET.line, 81);
    assert.equal(
      measured.budget.declarations.PRE_MILESTONE_INITIAL_KB.line,
      103,
    );
    assert.equal(measured.budget.declarations.MILESTONE_BUDGET_MOVE.line, 110);
    assert.equal(measured.budget.declarations.MILESTONE_INITIAL_KB.line, 138);

    assert.equal(
      measured.testChain.stages.length,
      5,
      `the test chain carries ${String(measured.testChain.stages.length)} stage(s), where package.json declares five`,
    );
    assert.deepEqual(measured.testChain.globs, [
      'scripts/**/*.test.mjs',
      'extension/**/*.test.mjs',
      'src/**/*.test.ts',
      'src/**/*.spec.ts',
      '.commandcode/skills/**/*.test.mjs',
      'tests/held-out/**/*.test.mjs',
    ]);
    assert.deepEqual(measured.testChain.panelTestTarget, {
      project: PROJECT_REL,
      target: 'test',
      include: ['**/*.spec.ts'],
      exclude: ['**/*.node.test.ts'],
    });
    assert.equal(
      measured.recordingsRows,
      38,
      `measured.recordingsRows is ${String(measured.recordingsRows)}, where ${RECORDINGS_REL} carries 38 rows beside this record own row`,
    );
    t.diagnostic(
      `measured: ${String(measured.panelSurfaces)} panels/${String(measured.writtenRouteLiterals)} routes/${String(measured.loaderKeys)} loaders/${String(measured.orderedPaths)} ordered/${String(measured.digestRows)} digest/${String(measured.copyRecordSurfaces)} copy surfaces/${String(measured.copyRecordSentencesCompared)} sentences; budget ${measured.budget.expectedInitialBudget.maximumWarning}/${measured.budget.expectedInitialBudget.maximumError}, baseline ${String(measured.budget.preMilestoneInitialKb)} kB, move ${measured.budget.milestoneBudgetMove.milestone} ${String(measured.budget.milestoneBudgetMove.costKb)} kB to ${String(measured.budget.milestoneBudgetMove.ceilingKb)} kB; test chain ${String(measured.testChain.stages.length)} stages/${String(measured.testChain.globs.length)} globs; ${String(measured.recordingsRows)} recordings rows beside own`,
    );
  });

  it('the cited sources are frozen provenance at capture.head', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(record.sources, derived.sources, `${RECORD_REL} sources`);
    assert.equal(record.sources.head, head);
    const chrome = record.sources.rows.chrome;
    const edge = record.sources.rows.edge;
    assert.equal(chrome.url, CHROME_URL);
    assert.equal(chrome.browser, 'Chrome');
    assert.equal(chrome.present, true);
    assert.equal(chrome.status, 200);
    assert.equal(chrome.lastUpdated, '2026-11-23');
    assert.equal(chrome.captured, '2026-12-16');
    assert.equal(chrome.statements.length, 2);
    assert.ok(
      chrome.statements.join(' ').includes('the same four answers'),
      `the Chrome source statements do not state the four availability answers: ${JSON.stringify(chrome.statements)}`,
    );
    assert.ok(
      chrome.statements
        .join(' ')
        .includes(
          'the model is downloaded separately the first time an origin uses the API',
        ),
      `the Chrome source statements do not state the first-origin download: ${JSON.stringify(chrome.statements)}`,
    );
    assert.equal(edge.url, EDGE_URL);
    assert.equal(edge.browser, 'Edge');
    assert.equal(edge.present, true);
    assert.equal(edge.status, 200);
    assert.equal(edge.lastUpdated, '2026-11-23');
    assert.equal(edge.captured, '2026-12-16');
    assert.equal(edge.statements.length, 5);
    const edgeJoined = edge.statements.join(' ');
    for (const needle of [
      'four `LanguageModel.availability()` answers',
      'edge://flags',
      'Prompt API',
      'Enabled',
      'edge://on-device-internals',
      'On-device AI',
      'Settings > Copilot and AI',
      'the model downloads on the first call',
    ]) {
      assert.ok(
        edgeJoined.includes(needle),
        `the Edge source statements do not state ${JSON.stringify(needle)}: ${JSON.stringify(edge.statements)}`,
      );
    }
    t.diagnostic(
      `sources at capture.head ${String(record.sources.head)}: Chrome ${chrome.status} captured ${chrome.captured} (${String(chrome.statements.length)} statements), Edge ${edge.status} last updated ${edge.lastUpdated} captured ${edge.captured} (${String(edge.statements.length)} statements)`,
    );
  });

  it('the recordings manifest row and the SUITE_DIFF_REASONS row name this suite and its arm', () => {
    const record = recorded();
    const manifest = JSON.parse(readWorking(RECORDINGS_REL));
    assert.ok(
      Array.isArray(manifest) && manifest.length > 0,
      `${RECORDINGS_REL} is empty`,
    );
    const rows = manifest.filter(
      (/** @type {any} */ entry) =>
        isObject(entry) && entry.recording === RECORD_REL,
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
        (/** @type {any} */ entry) =>
          isObject(entry) && entry.recording === earlier.recording,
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
    const gate = readWorking(GATE_REL);
    assert.ok(
      gate.includes(`'${SUITE_REL}':`),
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}`,
    );
    assert.ok(
      gate.indexOf(`'${SUITE_REL}':`) >
        gate.indexOf("'scripts/m078-verdict-claims.test.mjs':"),
      `${GATE_REL}'s row for ${SUITE_REL} is not appended after the last earlier block, so it would move a cited line above it`,
    );
    assert.deepEqual(record.recordings.row, {
      recording: RECORD_REL,
      suite: SUITE_REL,
      arm: ARM,
    });
    assert.equal(record.recordings.manifest, RECORDINGS_REL);
    assert.equal(
      record.recordings.rowsAtHead,
      headManifest.length,
      `${RECORD_REL} recordings.rowsAtHead is not the rows ${RECORDINGS_REL} carried at capture.head`,
    );
    assert.equal(
      record.measured.recordingsRows,
      record.recordings.rowsBesideOwn,
      `${RECORD_REL} measured.recordingsRows is not the rows ${RECORDINGS_REL} carries beside this record own row`,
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

// ------------------------------------------------------- the pure readers ----

/** A synthetic guide data text for the pure reader's own proof: no checked-in file yet. */
const SAMPLE_GUIDE = [
  '// the guide data file, as T003 will write it',
  "export const GUIDE_STATES = ['no-prompt-api', 'model-downloadable'] as const;",
  'export const PROMPT_CAPABILITY_GUIDE = {',
  "  'no-prompt-api': {",
  "    missing: 'The browser exposes no Prompt API in this panel.',",
  '    rows: [',
  "      { label: 'Edge', step: 'Open edge://flags', source: 'https://example.test/edge', captured: '2026-12-16' },",
  '    ],',
  '  },',
  "  'model-downloadable': {",
  "    missing: 'The model is not downloaded yet.',",
  '    rows: [',
  "      { label: 'Chrome', step: 'The model downloads on first use', source: 'https://example.test/chrome', captured: '2026-12-16' },",
  '    ],',
  '  },',
  '};',
  'export const GUIDE_SOURCES = [',
  "  { url: 'https://example.test/edge', captured: '2026-12-16', statements: ['Open edge://flags'] },",
  "  { url: 'https://example.test/chrome', captured: '2026-12-16', statements: ['The model downloads on first use'] },",
  '];',
].join('\n');

/** A synthetic guidance rendering component text for the pure reader's own proof. */
const SAMPLE_RENDER = [
  "import { Component, input } from '@angular/core';",
  '',
  '@Component({',
  "  selector: 'app-prompt-capability-guidance',",
  '  template: `',
  '    <section data-testid="capability-guidance">',
  '      <p data-testid="capability-guidance-missing">{{ missing }}</p>',
  '      @for (row of rows; track $index) {',
  '        <p data-testid="capability-guidance-row">',
  '          <span data-testid="capability-guidance-label">{{ row.label }}</span>',
  '          <span data-testid="capability-guidance-step">{{ row.step }}</span>',
  '          <span data-testid="capability-guidance-source">{{ row.source }}</span>',
  '          <span data-testid="capability-guidance-captured">{{ row.captured }}</span>',
  '        </p>',
  '      }',
  '    </section>',
  '  `,',
  '})',
  'export class PromptCapabilityGuidanceComponent {',
  "  readonly state = input<PromptCapabilityState>('no-prompt-api');",
  '}',
].join('\n');

describe('the pure readers', () => {
  it('the readers module exports the six readers and reads no file of its own', () => {
    const moduleText = readWorking(READERS_REL);
    const expected = [
      'readCapabilityService',
      'readSurfaceWiring',
      'readGuide',
      'readGuidanceRender',
      'readPanelCounts',
      'readBudgetPins',
    ];
    for (const name of expected) {
      assert.equal(
        typeof readers[name],
        'function',
        `${READERS_REL} exports no ${name} function`,
      );
    }
    assert.ok(
      !/\bfrom\s+['"]node:fs['"]/.test(moduleText) &&
        !/\bfrom\s+['"]fs['"]/.test(moduleText),
      `${READERS_REL} imports a filesystem module, so it is not pure text reading`,
    );
    assert.ok(
      !/\brequire\s*\(/.test(moduleText),
      `${READERS_REL} calls require, so it reads something outside the handed texts`,
    );
    assert.ok(
      !/\bprocess\./.test(moduleText),
      `${READERS_REL} reads process state rather than only the handed texts`,
    );
    assert.ok(
      !/\bfetch\s*\(/.test(moduleText),
      `${READERS_REL} reaches the network rather than only the handed texts`,
    );
    assert.ok(
      !/\breadFile\w*\b/.test(moduleText) &&
        !/\bwriteFile\w*\b/.test(moduleText),
      `${READERS_REL} names a file read or write call, so it is not pure text reading`,
    );
  });

  it('every reader answers deep-equal on a second call and moves nothing in its inputs', () => {
    const head = recorded().capture.head;
    const serviceText = gitShowText(head, SERVICE_REL);
    const specText = gitShowText(head, SERVICE_SPEC_REL);

    const serviceA = readCapabilityService(serviceText, specText);
    const serviceB = readCapabilityService(serviceText, specText);
    assert.deepEqual(serviceA, serviceB);
    serviceA.globalRead.line = -1;
    assert.notEqual(
      readCapabilityService(serviceText, specText).globalRead.line,
      -1,
      'readCapabilityService answered from a shared result that a caller could move',
    );

    /** @type {Record<string, string>} */
    const files = {};
    for (const surface of SURFACE_FILES) {
      files[surface.component] = gitShowText(head, surface.component);
      if (surface.service !== null) {
        files[surface.service] = gitShowText(head, surface.service);
      }
    }
    const keysBefore = JSON.stringify(Object.keys(files).sort());
    const surfacesA = readSurfaceWiring(files);
    const surfacesB = readSurfaceWiring(files);
    assert.deepEqual(surfacesA, surfacesB);
    assert.equal(
      JSON.stringify(Object.keys(files).sort()),
      keysBefore,
      'readSurfaceWiring moved the keys of its input',
    );
    surfacesA[0].absent.kind = 'mutated';
    assert.notEqual(
      readSurfaceWiring(files)[0].absent.kind,
      'mutated',
      'readSurfaceWiring answered from a shared result that a caller could move',
    );

    const routeText = gitShowText(head, ROUTES_REL);
    const countsInput = {
      routes: routeText,
      loaders: gitShowText(head, LOADERS_REL),
      digest: gitShowText(head, DIGEST_REL),
      copyRecord: gitShowText(head, COPY_RECORD_REL),
      m061: gitShowText(head, M061_REL),
    };
    const countsSnapshot = clone(countsInput);
    const countsA = readPanelCounts(countsInput);
    const countsB = readPanelCounts(countsInput);
    assert.deepEqual(countsA, countsB);
    assert.deepEqual(countsInput, countsSnapshot);
    assert.equal(countsInput.routes, routeText);

    const budgetText = gitShowText(head, BUDGET_REL);
    const budgetA = readBudgetPins(budgetText);
    const budgetB = readBudgetPins(budgetText);
    assert.deepEqual(budgetA, budgetB);

    const guideA = readGuide(SAMPLE_GUIDE);
    const guideB = readGuide(SAMPLE_GUIDE);
    assert.deepEqual(guideA, guideB);

    const renderA = readGuidanceRender(SAMPLE_RENDER);
    const renderB = readGuidanceRender(SAMPLE_RENDER);
    assert.deepEqual(renderA, renderB);
  });

  it('every reader refuses an empty or comment-only search space by name', () => {
    const head = recorded().capture.head;
    const specText = gitShowText(head, SERVICE_SPEC_REL);
    const commentOnly = '// only a comment\n/* and a block comment */\n';

    assert.throws(
      () => readCapabilityService('', specText),
      /readCapabilityService\(serviceText\).*empty or comment-only/,
    );
    assert.throws(
      () => readCapabilityService(commentOnly, specText),
      /readCapabilityService\(serviceText\).*empty or comment-only/,
    );
    assert.throws(
      () => readCapabilityService(gitShowText(head, SERVICE_REL), commentOnly),
      /readCapabilityService\(specText\).*empty or comment-only/,
    );

    const filesReal = {};
    for (const surface of SURFACE_FILES) {
      filesReal[surface.component] = gitShowText(head, surface.component);
      if (surface.service !== null) {
        filesReal[surface.service] = gitShowText(head, surface.service);
      }
    }
    const broken = { ...filesReal };
    broken['apps/angular-ai-devtools/src/app/error-explainer.component.ts'] =
      commentOnly;
    assert.throws(
      () => readSurfaceWiring(broken),
      /readSurfaceWiring\(error-explainer: apps\/angular-ai-devtools\/src\/app\/error-explainer\.component\.ts\).*empty or comment-only/,
    );

    assert.throws(
      () => readGuide(commentOnly),
      /readGuide\(text\).*empty or comment-only/,
    );
    assert.throws(
      () => readGuidanceRender(commentOnly),
      /readGuidanceRender\(text\).*empty or comment-only/,
    );
    assert.throws(
      () => readPanelCounts({ routes: commentOnly }),
      /readPanelCounts\(texts\)\.routes.*empty or comment-only/,
    );
    assert.throws(
      () =>
        readPanelCounts({
          routes: gitShowText(head, ROUTES_REL),
          loaders: commentOnly,
        }),
      /readPanelCounts\(texts\)\.loaders.*empty or comment-only/,
    );
    assert.throws(
      () =>
        readPanelCounts({
          routes: gitShowText(head, ROUTES_REL),
          loaders: gitShowText(head, LOADERS_REL),
          digest: '   ',
        }),
      /readPanelCounts\(texts\)\.digest: empty search space/,
    );
    assert.throws(
      () => readBudgetPins(commentOnly),
      /readBudgetPins\(text\).*empty or comment-only/,
    );
  });

  it('readPanelCounts and readBudgetPins distinguish a quotation from a declaration in code', () => {
    const head = recorded().capture.head;
    const routes = gitShowText(head, ROUTES_REL);
    const loaders = gitShowText(head, LOADERS_REL);
    const digest = gitShowText(head, DIGEST_REL);
    const copyRecord = gitShowText(head, COPY_RECORD_REL);
    const m061 = gitShowText(head, M061_REL);
    const baseline = readPanelCounts({
      routes,
      loaders,
      digest,
      copyRecord,
      m061,
    });

    const quotedRoutes = [
      "// const PANEL_SURFACES = ['comment-fake'];",
      'const citation = "const PANEL_SURFACES = [\'string-fake\'];";',
      'const another = \'export const LOADERS = { fake: () => import("./fake") };\';',
      routes,
    ].join('\n');
    const withQuotes = readPanelCounts({
      routes: quotedRoutes,
      loaders,
      digest,
      copyRecord,
      m061,
    });
    assert.equal(withQuotes.panelSurfaces, baseline.panelSurfaces);
    assert.ok(
      !withQuotes.panelSurfaceNames.includes('comment-fake') &&
        !withQuotes.panelSurfaceNames.includes('string-fake'),
      'a PANEL_SURFACES quotation in a comment or string literal was counted as a declaration',
    );
    assert.deepEqual(withQuotes.panelSurfaceNames, baseline.panelSurfaceNames);

    assert.throws(
      () =>
        readPanelCounts({
          routes:
            'const citation = "const PANEL_SURFACES = [\'fake\'];";\n// const PANEL_SURFACES = [];\n',
          loaders,
          digest,
          copyRecord,
          m061,
        }),
      /no PANEL_SURFACES declaration in code/,
    );

    const budgetText = gitShowText(head, BUDGET_REL);
    const realBudget = readBudgetPins(budgetText);
    const quotedBudget = [
      '// export const PRE_MILESTONE_INITIAL_KB = 999;',
      'const citation = "export const PRE_MILESTONE_INITIAL_KB = 999;";',
      budgetText,
    ].join('\n');
    assert.deepEqual(
      {
        expectedInitialBudget:
          readBudgetPins(quotedBudget).expectedInitialBudget,
        preMilestoneInitialKb:
          readBudgetPins(quotedBudget).preMilestoneInitialKb,
        milestoneBudgetMove: readBudgetPins(quotedBudget).milestoneBudgetMove,
      },
      {
        expectedInitialBudget: realBudget.expectedInitialBudget,
        preMilestoneInitialKb: realBudget.preMilestoneInitialKb,
        milestoneBudgetMove: realBudget.milestoneBudgetMove,
      },
    );
    assert.throws(
      () =>
        readBudgetPins(
          "const citation = \"export const PRE_MILESTONE_INITIAL_KB = 999;\";\n// export const EXPECTED_INITIAL_BUDGET = { maximumWarning: '1kb', maximumError: '2kb' };\n",
        ),
      /no EXPECTED_INITIAL_BUDGET declaration in code/,
    );
  });

  it('readGuide and readGuidanceRender read the guide declarations and the rendering component', () => {
    const guide = readGuide(SAMPLE_GUIDE);
    assert.deepEqual(guide.guideStates, [
      'no-prompt-api',
      'model-downloadable',
    ]);
    assert.equal(
      guide.guide['no-prompt-api'].missing,
      'The browser exposes no Prompt API in this panel.',
    );
    assert.equal(guide.guide['no-prompt-api'].rows.length, 1);
    assert.equal(guide.guide['no-prompt-api'].rows[0].label, 'Edge');
    assert.equal(guide.sources.length, 2);
    assert.equal(guide.sources[0].url, 'https://example.test/edge');
    assert.equal(guide.declarations.GUIDE_STATES.line, 2);
    assert.equal(guide.declarations.PROMPT_CAPABILITY_GUIDE.line, 3);
    assert.equal(guide.declarations.GUIDE_SOURCES.line, 17);

    const render = readGuidanceRender(SAMPLE_RENDER);
    assert.equal(render.selector.value, 'app-prompt-capability-guidance');
    assert.equal(render.selector.line, 4);
    assert.equal(render.className.name, 'PromptCapabilityGuidanceComponent');
    assert.equal(render.className.line, 19);
    assert.equal(render.input.name, 'state');
    assert.equal(render.input.line, 20);
    assert.deepEqual(
      render.testIds.map((/** @type {any} */ entry) => entry.id),
      [
        'capability-guidance',
        'capability-guidance-missing',
        'capability-guidance-row',
        'capability-guidance-label',
        'capability-guidance-step',
        'capability-guidance-source',
        'capability-guidance-captured',
      ],
    );
    assert.match(
      render.testIds[0].lineText,
      /data-testid="capability-guidance"/,
    );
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

describe('the mutants', () => {
  it('a changed selector reddens naming selector.value and both values', (t) => {
    const original = readGuidanceRender(SAMPLE_RENDER);
    const mutatedText = SAMPLE_RENDER.replace(
      "selector: 'app-prompt-capability-guidance'",
      "selector: 'app-mutant-guidance'",
    );
    assert.notEqual(
      mutatedText,
      SAMPLE_RENDER,
      'the selector mutant did not move',
    );
    const mutated = readGuidanceRender(mutatedText);
    const failure = reddens(original, mutated, 'a changed selector');
    assert.ok(
      failure.message.includes('selector.value'),
      `the refusal must name selector.value; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(
        'recorded "app-prompt-capability-guidance", derived "app-mutant-guidance"',
      ),
      `the refusal must name both selector values; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `changed-selector mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a changed service reading reddens naming the field and both values', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'service globalThis.LanguageModel line',
        'service.globalRead.line',
        (reported) => {
          reported.service.globalRead.line =
            derived.service.globalRead.line + 1;
        },
      ],
      [
        'service no LanguageModel answer',
        'service.answers.noLanguageModel.value',
        (reported) => {
          reported.service.answers.noLanguageModel.value = 'no model';
        },
      ],
      [
        'service empty answer',
        'service.answers.emptyUnknown.value',
        (reported) => {
          reported.service.answers.emptyUnknown.value = 'empty';
        },
      ],
      [
        'service availability words',
        'service.availabilityWords',
        (reported) => {
          reported.service.availabilityWords.push('available-ish');
        },
      ],
      [
        'service session destroy line',
        'service.session.destroy.line',
        (reported) => {
          reported.service.session.destroy.line += 1;
        },
      ],
    ];
    for (const [what, field, mutate] of cases) {
      const reported = clone(record);
      mutate(reported);
      const failure = reddens(reported, derived, `a mutant ${what}`);
      assert.ok(
        failure.message.includes(field),
        `the refusal for ${what} must name ${field}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      const reportedValue = readPath(reported, field);
      const treeValue = readPath(derived, field);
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
        `the refusal for ${what} must name both values; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });

  it('a changed surface reading reddens naming the surface, the line and both values', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    /** @type {Array<[string, string, string, (reported: any) => void]>} */
    const cases = [
      [
        'error-explainer',
        'surfaces[0].callSites[0].line',
        'the error-explainer surface call site at error-explainer.component.ts:69',
        (reported) => {
          reported.surfaces[0].callSites[0].line =
            derived.surfaces[0].callSites[0].line + 1;
        },
      ],
      [
        'n1-update-cause',
        'surfaces[2].absent.cites[0].line',
        'the n1-update-cause surface absent-capability block at n1-update-cause.component.ts:55',
        (reported) => {
          reported.surfaces[2].absent.cites[0].line =
            derived.surfaces[2].absent.cites[0].line - 1;
        },
      ],
      [
        'story-explain',
        'surfaces[6].absent.kind',
        'the story-explain surface absent behaviour at story-explain.component.ts:174-178',
        (reported) => {
          reported.surfaces[6].absent.kind = 'silent-return';
        },
      ],
      [
        'interop',
        'surfaces[4].callSites[0].line',
        'the interop surface call site at interop.service.ts:372',
        (reported) => {
          reported.surfaces[4].callSites[0].line =
            derived.surfaces[4].callSites[0].line + 1;
        },
      ],
      [
        'stale-view',
        'surfaces[5].absent.cites[0].line',
        'the stale-view surface render line at stale-view.component.ts:18',
        (reported) => {
          reported.surfaces[5].absent.cites[0].line =
            derived.surfaces[5].absent.cites[0].line + 1;
        },
      ],
    ];
    for (const [surface, field, reason, mutate] of cases) {
      const reported = clone(record);
      mutate(reported);
      const failure = reddens(reported, derived, `a mutant moving ${reason}`);
      assert.ok(
        failure.message.includes(surface),
        `the refusal must name the surface ${surface}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(field),
        `the refusal for ${surface} must name ${field}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      const reportedValue = readPath(reported, field);
      const treeValue = readPath(derived, field);
      assert.ok(
        failure.message.includes(
          `recorded ${JSON.stringify(reportedValue)}, derived ${JSON.stringify(treeValue)}`,
        ),
        `the refusal for ${surface} must name both values; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${surface} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });

  it('a moved held-out pin sha256 reddens naming the field and both values', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'pin suite sha256',
        'heldOutPins.suiteSha256',
        (reported) => {
          reported.heldOutPins.suiteSha256 = flipHash(
            derived.heldOutPins.suiteSha256,
          );
        },
      ],
      [
        'first pinned source sha256',
        'heldOutPins.pins[0].sha256',
        (reported) => {
          reported.heldOutPins.pins[0].sha256 = flipHash(
            derived.heldOutPins.pins[0].sha256,
          );
        },
      ],
      [
        'fourth pinned source pinned hash',
        'heldOutPins.pins[3].pinnedSha256',
        (reported) => {
          reported.heldOutPins.pins[3].pinnedSha256 = flipHash(
            derived.heldOutPins.pins[3].pinnedSha256,
          );
        },
      ],
      [
        'held-out pins end line',
        'heldOutPins.pinsAt.endLine',
        (reported) => {
          reported.heldOutPins.pinsAt.endLine =
            derived.heldOutPins.pinsAt.endLine + 1;
        },
      ],
      [
        'held-out questions line',
        'heldOutPins.questionsAtLine',
        (reported) => {
          reported.heldOutPins.questionsAtLine =
            derived.heldOutPins.questionsAtLine + 1;
        },
      ],
    ];
    for (const [what, field, mutate] of cases) {
      const reported = clone(record);
      mutate(reported);
      const failure = reddens(reported, derived, `a mutant moving the ${what}`);
      assert.ok(
        failure.message.includes(field),
        `the refusal for ${what} must name ${field}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      const reportedValue = readPath(reported, field);
      const treeValue = readPath(derived, field);
      assert.ok(
        failure.message.includes(
          `recorded ${JSON.stringify(reportedValue)}, derived ${JSON.stringify(treeValue)}`,
        ),
        `the refusal for ${what} must name both values; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });

  it('a mutant moving any measured count, constant, glob or stage reddens naming it against the capture head reading', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched record');
    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'panel surfaces',
        'measured.panelSurfaces',
        (reported) => {
          reported.measured.panelSurfaces = derived.measured.panelSurfaces + 1;
        },
      ],
      [
        'panel surface names',
        'measured.panelSurfaceNames',
        (reported) => {
          reported.measured.panelSurfaceNames.push('mutant-surface');
        },
      ],
      [
        'written route literals',
        'measured.writtenRouteLiterals',
        (reported) => {
          reported.measured.writtenRouteLiterals =
            derived.measured.writtenRouteLiterals + 1;
        },
      ],
      [
        'written routes',
        'measured.writtenRoutes',
        (reported) => {
          reported.measured.writtenRoutes.push('mutant-route');
        },
      ],
      [
        'loader keys',
        'measured.loaderKeys',
        (reported) => {
          reported.measured.loaderKeys = derived.measured.loaderKeys + 1;
        },
      ],
      [
        'loader key names',
        'measured.loaderKeyNames',
        (reported) => {
          reported.measured.loaderKeyNames.push('mutant-loader');
        },
      ],
      [
        'ordered paths',
        'measured.orderedPaths',
        (reported) => {
          reported.measured.orderedPaths = derived.measured.orderedPaths + 1;
        },
      ],
      [
        'digest rows',
        'measured.digestRows',
        (reported) => {
          reported.measured.digestRows = derived.measured.digestRows + 1;
        },
      ],
      [
        'copy record surfaces',
        'measured.copyRecordSurfaces',
        (reported) => {
          reported.measured.copyRecordSurfaces =
            derived.measured.copyRecordSurfaces + 1;
        },
      ],
      [
        'copy record sentences compared',
        'measured.copyRecordSentencesCompared',
        (reported) => {
          reported.measured.copyRecordSentencesCompared =
            derived.measured.copyRecordSentencesCompared + 1;
        },
      ],
      [
        'm061 panel surfaces count',
        'measured.m061Counts.panelSurfaces',
        (reported) => {
          reported.measured.m061Counts.panelSurfaces =
            derived.measured.m061Counts.panelSurfaces + 1;
        },
      ],
      [
        'm061 ordered paths count',
        'measured.m061Counts.orderedPaths',
        (reported) => {
          reported.measured.m061Counts.orderedPaths =
            derived.measured.m061Counts.orderedPaths + 1;
        },
      ],
      [
        'expected initial budget warning',
        'measured.budget.expectedInitialBudget.maximumWarning',
        (reported) => {
          reported.measured.budget.expectedInitialBudget.maximumWarning =
            '600kb';
        },
      ],
      [
        'expected initial budget error',
        'measured.budget.expectedInitialBudget.maximumError',
        (reported) => {
          reported.measured.budget.expectedInitialBudget.maximumError = '2mb';
        },
      ],
      [
        'pre-milestone baseline',
        'measured.budget.preMilestoneInitialKb',
        (reported) => {
          reported.measured.budget.preMilestoneInitialKb = Number(
            (derived.measured.budget.preMilestoneInitialKb + 0.01).toFixed(2),
          );
        },
      ],
      [
        'budget milestone',
        'measured.budget.milestoneBudgetMove.milestone',
        (reported) => {
          reported.measured.budget.milestoneBudgetMove.milestone =
            derived.measured.budget.milestoneBudgetMove.milestone === 'M077'
              ? 'M076'
              : 'M077';
        },
      ],
      [
        'budget declared move',
        'measured.budget.milestoneBudgetMove.costKb',
        (reported) => {
          reported.measured.budget.milestoneBudgetMove.costKb = Number(
            (derived.measured.budget.milestoneBudgetMove.costKb + 0.01).toFixed(
              2,
            ),
          );
        },
      ],
      [
        'budget ceiling',
        'measured.budget.milestoneBudgetMove.ceilingKb',
        (reported) => {
          reported.measured.budget.milestoneBudgetMove.ceilingKb = Number(
            (
              derived.measured.budget.milestoneBudgetMove.ceilingKb + 0.01
            ).toFixed(2),
          );
        },
      ],
      [
        'budget declaration line',
        'measured.budget.declarations.PRE_MILESTONE_INITIAL_KB.line',
        (reported) => {
          reported.measured.budget.declarations.PRE_MILESTONE_INITIAL_KB.line =
            derived.measured.budget.declarations.PRE_MILESTONE_INITIAL_KB.line +
            1;
        },
      ],
      [
        'test chain stage',
        'measured.testChain.stages[0]',
        (reported) => {
          reported.measured.testChain.stages[0] =
            'node --test "apps/**/*.mutant.ts"';
        },
      ],
      [
        'test chain glob',
        'measured.testChain.globs',
        (reported) => {
          reported.measured.testChain.globs.push('mutant/**/*.test.mjs');
        },
      ],
      [
        'panel test target include',
        'measured.testChain.panelTestTarget.include',
        (reported) => {
          reported.measured.testChain.panelTestTarget.include.push(
            '**/*.mutant.ts',
          );
        },
      ],
      [
        'panel test target exclude',
        'measured.testChain.panelTestTarget.exclude',
        (reported) => {
          reported.measured.testChain.panelTestTarget.exclude.push(
            '**/*.mutant.ts',
          );
        },
      ],
      [
        'recordings rows',
        'measured.recordingsRows',
        (reported) => {
          reported.measured.recordingsRows =
            derived.measured.recordingsRows + 1;
        },
      ],
    ];
    for (const [what, field, mutate] of cases) {
      const reported = clone(record);
      mutate(reported);
      const failure = reddens(reported, derived, `a mutant ${what} pin`);
      assert.ok(
        failure.message.includes(field),
        `the refusal for ${what} must name ${field}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      const reportedValue = readPath(reported, field);
      const treeValue = readPath(derived, field);
      assert.notEqual(
        JSON.stringify(reportedValue),
        JSON.stringify(treeValue),
        `${what} must move`,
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
        `the refusal for ${what} must name the reported value ${JSON.stringify(reportedValue)} against the tree reading ${JSON.stringify(treeValue)}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });

  it('a mutant changing a sources absence or statement reddens naming the source', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched record');
    /** @type {Array<[string, string, string, (reported: any) => void]>} */
    const cases = [
      [
        'chrome',
        'a mutant marking the Chrome source absent',
        'sources.rows.chrome.present',
        (reported) => {
          reported.sources.rows.chrome.present = false;
        },
      ],
      [
        'chrome',
        'a mutant changing the Chrome source status',
        'sources.rows.chrome.status',
        (reported) => {
          reported.sources.rows.chrome.status = 503;
        },
      ],
      [
        'chrome',
        'a mutant changing a Chrome source statement',
        'sources.rows.chrome.statements[0]',
        (reported) => {
          reported.sources.rows.chrome.statements[0] = 'invented statement';
        },
      ],
      [
        'edge',
        'a mutant marking the Edge source absent',
        'sources.rows.edge.present',
        (reported) => {
          reported.sources.rows.edge.present = false;
        },
      ],
      [
        'edge',
        'a mutant changing the Edge source last-updated date',
        'sources.rows.edge.lastUpdated',
        (reported) => {
          reported.sources.rows.edge.lastUpdated = '2026-11-24';
        },
      ],
      [
        'edge',
        'a mutant changing an Edge source statement',
        'sources.rows.edge.statements[0]',
        (reported) => {
          reported.sources.rows.edge.statements[0] = 'invented statement';
        },
      ],
      [
        'edge',
        'a mutant dropping an Edge source statement',
        'sources.rows.edge.statements',
        (reported) => {
          reported.sources.rows.edge.statements.pop();
        },
      ],
      [
        'sources',
        'a mutant moving the frozen head',
        'sources.head',
        (reported) => {
          reported.sources.head = flipHash(derived.sources.head);
        },
      ],
    ];
    for (const [source, what, field, mutate] of cases) {
      const reported = clone(record);
      mutate(reported);
      const failure = reddens(reported, derived, what);
      assert.ok(
        failure.message.includes(field),
        `the refusal must name ${field}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(source),
        `the refusal must name the source ${source}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      const reportedValue = readPath(reported, field);
      const treeValue = readPath(derived, field);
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
        `the refusal must name both values; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${what} red: ${failure.message.split('\n')[0]}`);
    }
  });

  it('a mutant moving the recordings row reddens naming the field and both values', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched record');
    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'recordings row count beside own',
        'recordings.rowsBesideOwn',
        (reported) => {
          reported.recordings.rowsBesideOwn =
            derived.recordings.rowsBesideOwn + 1;
        },
      ],
      [
        'recordings rows at head',
        'recordings.rowsAtHead',
        (reported) => {
          reported.recordings.rowsAtHead = derived.recordings.rowsAtHead + 1;
        },
      ],
      [
        'recordings row suite',
        'recordings.row.suite',
        (reported) => {
          reported.recordings.row.suite = 'scripts/other.test.mjs';
        },
      ],
      [
        'recordings row arm',
        'recordings.row.arm',
        (reported) => {
          reported.recordings.row.arm = 'M078_CAPTURE=1';
        },
      ],
      [
        'recordings row recording',
        'recordings.row.recording',
        (reported) => {
          reported.recordings.row.recording =
            'research/raw/m078-ds-story-inputs.json';
        },
      ],
    ];
    for (const [what, field, mutate] of cases) {
      const reported = clone(record);
      mutate(reported);
      const failure = reddens(reported, derived, `a mutant ${what}`);
      assert.ok(
        failure.message.includes(field),
        `the refusal for ${what} must name ${field}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      const reportedValue = readPath(reported, field);
      const treeValue = readPath(derived, field);
      assert.ok(
        failure.message.includes(
          `recorded ${JSON.stringify(reportedValue)}, derived ${JSON.stringify(treeValue)}`,
        ),
        `the refusal for ${what} must name both values; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });
});
