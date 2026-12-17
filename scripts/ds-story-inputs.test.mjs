// M078 T001 — measure the five design-system declarations and the pins a Storybook application
// touches.
//
// The design system at this head is five shipped declarations and one stylesheet:
// `PanelShellComponent` (`app-panel-shell`), `AnswerBlockComponent` (`app-answer`),
// `PanelToastOutletComponent` (`app-panel-toast`), `PanelConfirmDialogComponent`
// (`app-panel-confirm-dialog`) and `PanelTooltipDirective` (`[appPanelTooltip]`), styled by
// `apps/angular-ai-devtools/src/styles.css`. No Storybook of any kind exists at this head: no
// `.stories.*` file, no Storybook entry in `package.json` or `package-lock.json` and no
// `.storybook` directory. This suite measures that baseline and writes it as
// `research/raw/m078-ds-story-inputs.json` behind its own armed flag `M078_CAPTURE=1`, so the
// milestone's later tasks can hold the panel unchanged against a recorded baseline.
//
// The record carries:
//
//   - the five declarations with the class name, the selector and the source path parsed from each
//     declaration's own source text, beside the sha256 of its file;
//   - the eight pin suites with their paths and sha256;
//   - the token stylesheet's line count, byte length and sha256;
//   - every panel pin re-measured from the tree on every run rather than typed: the 42
//     `PANEL_SURFACES` names and the 10 written route literals parsed from `app.routes.ts`, the
//     `EXPECTED_INITIAL_BUDGET` 520kb/1mb and `PRE_MILESTONE_INITIAL_KB` 535.44 with the M082
//     `MILESTONE_BUDGET_MOVE` 75.99 kB and its 611.43 kB ceiling parsed from the budget suite's own
//     constants, the `tsconfig.check.json` include and `tsconfig.app.json` include and exclude, the
//     panel test target's include and exclude, the `test` chain's stages and globs parsed from
//     `package.json`, and the recordings rows counted beside this record's own row;
//   - the pre-milestone Storybook absence as frozen provenance at `capture.head`: zero `.stories.*`
//     files, zero Storybook entries in `package.json` and `package-lock.json`, no `.storybook`
//     directory and 36 recordings rows. That block is re-derived from the tree at `capture.head`
//     and never from a later working tree, so the record does not go stale when later tasks land
//     the stories and the storybook pin.
//
// A default run is a read: it derives every invariant field from the tree, asserts the committed
// record is exactly that derivation, and hashes the record before and after so its own bytes did
// not move.
//
//   node --test scripts/ds-story-inputs.test.mjs
//
// `M078_CAPTURE=1` arms the one write. It re-derives, writes only when a value moved, refuses to
// write a candidate that is not the fixed point of its own default derivation, and leaves the bytes
// untouched on a second armed run:
//
//   M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs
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

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/ds-story-inputs.test.mjs';
const RECORD_REL = 'research/raw/m078-ds-story-inputs.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));

/** The two rows this task lands beside the suite and the record. */
const RECORDINGS_REL = 'scripts/recordings.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';

/** The tree files the measured pins are re-read from. */
const STYLES_REL = 'apps/angular-ai-devtools/src/styles.css';
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';
const TSCONFIG_CHECK_REL = 'apps/angular-ai-devtools/tsconfig.check.json';
const TSCONFIG_APP_REL = 'apps/angular-ai-devtools/tsconfig.app.json';
const PROJECT_REL = 'apps/angular-ai-devtools/project.json';
const PACKAGE_REL = 'package.json';
const PACKAGE_LOCK_REL = 'package-lock.json';

/** The five design-system declaration sources, in the order the record carries them. */
const DECLARATION_SOURCES = [
  'apps/angular-ai-devtools/src/app/panel-shell.component.ts',
  'apps/angular-ai-devtools/src/app/answer-block.component.ts',
  'apps/angular-ai-devtools/src/app/panel-toast.service.ts',
  'apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts',
  'apps/angular-ai-devtools/src/app/panel-tooltip.ts',
];

/** The eight suites that pin the five declarations and the token layer. */
const PIN_SUITE_PATHS = [
  'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts',
  'apps/angular-ai-devtools/src/app/answer-block.component.spec.ts',
  'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts',
  'apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts',
  'apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts',
  'scripts/panel-harness-declaration.test.mjs',
  'scripts/ds-tokens.test.mjs',
  'scripts/panel-copy.test.mjs',
];

/** The Storybook directory name and the roots the pre-milestone absence was measured over. */
const STORYBOOK_DIR_NAME = '.storybook';
const STORYBOOK_DIR_ROOTS = ['.', 'apps', 'spikes'];

/** One story-shaped probe the test chain's globs are asked about. */
const STORY_GLOB_PROBE = 'apps/angular-ai-devtools/src/app/sample.stories.ts';
const STORY_FILE_RE = /\.stories\.[^./]+$/;

const SCHEMA = 'm078-ds-story-inputs/v1';
const MILESTONE = 'M078';
const TASK = 'T001';
const QUESTION =
  'Which five design-system declarations and which panel, budget, tsconfig, test-chain, stylesheet and recordings pins does a Storybook application touch at this head, and what pre-milestone Storybook absence does the captured head carry?';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M078_CAPTURE';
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

// ------------------------------------------------------------------- helpers ----

/** @param {string} rel @returns {string} */
function readText(rel) {
  return readFileSync(join(ROOT, ...rel.split('/')), 'utf8');
}

/** @param {string} rel @returns {Buffer} */
function readBytes(rel) {
  return readFileSync(join(ROOT, ...rel.split('/')));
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
 * @returns {{ status: number | null, stdout: string, stderr: string }}
 */
function git(args) {
  const result = spawnSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  assert.equal(
    result.error,
    undefined,
    `git ${args.join(' ')} could not run: ${result.error?.message ?? ''}`,
  );
  return {
    status: result.status,
    stdout: String(result.stdout ?? ''),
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

/**
 * One file's text as one commit carried it, re-read from the commit rather than the working tree so
 * the frozen pre-milestone absence cannot move when a later task edits the file.
 * @param {string} head
 * @param {string} rel
 * @returns {string}
 */
function gitShow(head, rel) {
  const run = git(['show', `${head}:${rel}`]);
  assert.equal(
    run.status,
    0,
    `git show ${head}:${rel} exited ${String(run.status)}: ${run.stderr.trim()}`,
  );
  return run.stdout;
}

/**
 * How many lines of one file carry a needle, case-insensitively: the reading `grep -ic <needle>
 * <file>` takes.
 * @param {string} text
 * @param {string} needle
 * @returns {number}
 */
function matchingLineCount(text, needle) {
  const lower = needle.toLowerCase();
  return text.split('\n').filter((line) => line.toLowerCase().includes(lower))
    .length;
}

/**
 * JSON with `//` and block comments stripped outside strings, so a tsconfig the repository authors
 * with comments is parsed rather than refused.
 * @param {string} text
 * @returns {string}
 */
function stripJsonComments(text) {
  let out = '';
  let inString = false;
  let escaped = false;
  let lineComment = false;
  let blockComment = false;
  for (let index = 0; index < text.length; index += 1) {
    const ch = text[index];
    const next = text[index + 1];
    if (lineComment) {
      if (ch === '\n') {
        lineComment = false;
        out += ch;
      }
      continue;
    }
    if (blockComment) {
      if (ch === '*' && next === '/') {
        blockComment = false;
        index += 1;
      }
      continue;
    }
    if (inString) {
      out += ch;
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }
    if (ch === '/' && next === '/') {
      lineComment = true;
      index += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      blockComment = true;
      index += 1;
      continue;
    }
    out += ch;
  }
  return out;
}

/** @param {string} rel @returns {any} */
function readJsonc(rel) {
  return JSON.parse(stripJsonComments(readText(rel)));
}

/**
 * One declaration's class name and selector, parsed from its own source text rather than typed: the
 * one `selector:` the file's decorator declares, and the first `export class` after it.
 * @param {string} rel
 * @returns {{ className: string, selector: string }}
 */
function parseDeclaration(rel) {
  const source = readText(rel);
  const selectors = [...source.matchAll(/\bselector:\s*'([^']+)'/g)];
  assert.equal(
    selectors.length,
    1,
    `${rel} declares ${String(selectors.length)} selector(s), where one design-system declaration is expected`,
  );
  const selector = selectors[0][1];
  const after = source.slice(selectors[0].index + selectors[0][0].length);
  const classMatch = /export\s+class\s+([A-Za-z_$][\w$]*)/.exec(after);
  assert.ok(
    classMatch,
    `${rel} carries selector ${JSON.stringify(selector)} and no exported class after it`,
  );
  return { className: classMatch[1], selector };
}

/**
 * The five design-system declarations and the sha256 of each file.
 * @returns {Array<{ class: string, selector: string, source: string, sha256: string }>}
 */
function measureDeclarations() {
  return DECLARATION_SOURCES.map((rel) => {
    const parsed = parseDeclaration(rel);
    return {
      class: parsed.className,
      selector: parsed.selector,
      source: rel,
      sha256: sha256(readBytes(rel)),
    };
  });
}

/**
 * The eight pin suites and their sha256.
 * @returns {Array<{ path: string, sha256: string }>}
 */
function measurePinSuites() {
  return PIN_SUITE_PATHS.map((rel) => ({
    path: rel,
    sha256: sha256(readBytes(rel)),
  }));
}

/**
 * The token stylesheet's line count, byte length and sha256, read from its bytes.
 * @returns {{ path: string, lines: number, bytes: number, sha256: string }}
 */
function measureStylesheet() {
  const bytes = readBytes(STYLES_REL);
  const text = bytes.toString('utf8');
  const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
  return {
    path: STYLES_REL,
    lines,
    bytes: bytes.length,
    sha256: sha256(bytes),
    byteStatement: `The stylesheet this record measures is ${String(bytes.length)} bytes, the total stylesheet.bytes carries — stated here in prose because scripts/recording-consistency.test.mjs holds a recording that measures bytes to say that total in a sentence, and a scan that examined no sentence of a recording proves nothing, while the number stated stays the one the field beside the sentence records, so the prose cannot drift from the measurement it repeats.`,
  };
}

/**
 * The panel budget pins, parsed from the budget suite's own constants and the project's own build
 * target rather than typed here.
 * @returns {Record<string, any>}
 */
function measureBundle() {
  const text = readText(BUDGET_REL);
  const expectedBlock =
    /export const EXPECTED_INITIAL_BUDGET = \{([\s\S]*?)\};/.exec(text);
  assert.ok(expectedBlock, `${BUDGET_REL} declares no EXPECTED_INITIAL_BUDGET`);
  const warning = /maximumWarning:\s*'([^']+)'/.exec(expectedBlock[1]);
  const error = /maximumError:\s*'([^']+)'/.exec(expectedBlock[1]);
  assert.ok(
    warning,
    `${BUDGET_REL} EXPECTED_INITIAL_BUDGET declares no maximumWarning`,
  );
  assert.ok(
    error,
    `${BUDGET_REL} EXPECTED_INITIAL_BUDGET declares no maximumError`,
  );
  const baselineMatch =
    /export const PRE_MILESTONE_INITIAL_KB = ([0-9]+(?:\.[0-9]+)?);/.exec(text);
  const moveMilestone =
    /export const MILESTONE_BUDGET_MOVE = \{[\s\S]*?milestone: '([^']+)',/.exec(
      text,
    );
  const moveCost =
    /export const MILESTONE_BUDGET_MOVE = \{[\s\S]*?costKb: ([0-9]+(?:\.[0-9]+)?),/.exec(
      text,
    );
  assert.ok(
    baselineMatch,
    `${BUDGET_REL} declares no PRE_MILESTONE_INITIAL_KB`,
  );
  assert.ok(
    moveMilestone,
    `${BUDGET_REL} declares no MILESTONE_BUDGET_MOVE.milestone`,
  );
  assert.ok(moveCost, `${BUDGET_REL} declares no MILESTONE_BUDGET_MOVE.costKb`);
  const preMilestoneInitialKb = Number(baselineMatch[1]);
  const costKb = Number(moveCost[1]);
  const ceilingKb = Math.round((preMilestoneInitialKb + costKb) * 100) / 100;

  const project = JSON.parse(readText(PROJECT_REL));
  const budgets = project?.targets?.['build-extension']?.options?.budgets;
  assert.ok(
    Array.isArray(budgets),
    `${PROJECT_REL} build-extension options carry no budgets list`,
  );
  const initial = budgets.find(
    (/** @type {any} */ entry) => isObject(entry) && entry.type === 'initial',
  );
  assert.ok(isObject(initial), `${PROJECT_REL} budgets carry no initial entry`);

  return {
    suite: BUDGET_REL,
    expectedInitialBudget: {
      maximumWarning: warning[1],
      maximumError: error[1],
    },
    preMilestoneInitialKb,
    milestoneBudgetMove: {
      milestone: moveMilestone[1],
      costKb,
      ceilingKb,
    },
    projectInitialBudget: {
      maximumWarning: initial.maximumWarning,
      maximumError: initial.maximumError,
    },
  };
}

/**
 * One tsconfig's include and exclude lists, parsed from the file itself.
 * @param {string} rel
 * @returns {{ path: string, include: string[], exclude: string[] }}
 */
function measureTsconfig(rel) {
  const parsed = readJsonc(rel);
  assert.ok(Array.isArray(parsed?.include), `${rel} declares no include list`);
  return {
    path: rel,
    include: parsed.include,
    exclude: Array.isArray(parsed.exclude) ? parsed.exclude : [],
  };
}

/**
 * The panel test target's include and exclude lists, parsed from `project.json`.
 * @returns {Record<string, any>}
 */
function measurePanelTestTarget() {
  const project = JSON.parse(readText(PROJECT_REL));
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
    project: PROJECT_REL,
    target: 'test',
    include: options.include,
    exclude: options.exclude,
  };
}

/**
 * A glob from the test chain as an anchored regular expression: `**` spans path segments and `*`
 * stays inside one, so a story-shaped probe can be tested against each glob.
 * @param {string} glob
 * @returns {RegExp}
 */
function globToRegExp(glob) {
  let out = '^';
  for (let index = 0; index < glob.length; index += 1) {
    const ch = glob[index];
    if (ch === '*') {
      if (glob[index + 1] === '*') {
        if (glob[index + 2] === '/') {
          out += '(?:.*/)?';
          index += 2;
        } else {
          out += '.*';
          index += 1;
        }
      } else {
        out += '[^/]*';
      }
    } else if ('\\^$.|?+()[]{}'.includes(ch)) {
      out += `\\${ch}`;
    } else {
      out += ch;
    }
  }
  return new RegExp(`${out}$`);
}

/**
 * The `test` chain's stages and globs, parsed from `package.json` and, for the held-out corpus the
 * chain delegates to, from that runner's own corpus segments and suite suffix.
 * @returns {Record<string, any>}
 */
function measureTestChain() {
  const pkg = JSON.parse(readText(PACKAGE_REL));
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
      const candidate = match[1];
      if (candidate.includes('*')) globs.push(candidate);
    }
  };
  for (const stage of stages) {
    addQuotedGlobs(stage);
    const npmRun = /^npm run ([\w:-]+)$/.exec(stage);
    if (npmRun === null) continue;
    const name = npmRun[1];
    const script = pkg?.scripts?.[name];
    assert.equal(
      typeof script,
      'string',
      `${PACKAGE_REL} test script runs ${name}, which the scripts block does not declare`,
    );
    const stageScript = String(script).trim();
    addQuotedGlobs(stageScript);
    const corpusMatch =
      /(?:^|\s)node\s+(scripts\/held-out-corpus\.mjs)(?:\s|$)/.exec(
        stageScript,
      );
    if (corpusMatch === null) continue;
    const corpusText = readText(corpusMatch[1]);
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
  const uniqueGlobs = [...new Set(globs)];
  const storyGlobMatches = uniqueGlobs.filter((glob) =>
    globToRegExp(glob).test(STORY_GLOB_PROBE),
  ).length;
  return {
    script: 'test',
    stages,
    globs: uniqueGlobs,
    storyGlobMatches,
  };
}

/**
 * Every measured panel pin, re-derived from the tree on every run and never typed here.
 * @returns {Record<string, any>}
 */
function measurePanelPins() {
  const routes = readText(ROUTES_REL);
  const surfacesStart = routes.indexOf('const PANEL_SURFACES = [');
  assert.ok(surfacesStart >= 0, `${ROUTES_REL} carries no PANEL_SURFACES list`);
  const surfacesEnd = routes.indexOf('];', surfacesStart);
  assert.ok(
    surfacesEnd > surfacesStart,
    `${ROUTES_REL} closes no PANEL_SURFACES list`,
  );
  const panelSurfaces = routes
    .slice(surfacesStart, surfacesEnd)
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith("'") && line.endsWith(',')).length;
  const writtenRouteLiterals = [...routes.matchAll(/path: '/g)].length;

  const recordings = JSON.parse(readText(RECORDINGS_REL));
  assert.ok(
    Array.isArray(recordings),
    `${RECORDINGS_REL} is not a list of rows`,
  );
  const ownRows = recordings.filter(
    (/** @type {any} */ row) => isObject(row) && row.recording === RECORD_REL,
  );
  assert.ok(
    ownRows.length <= 1,
    `${RECORDINGS_REL} carries ${String(ownRows.length)} rows for ${RECORD_REL}, where one record has one row`,
  );
  const recordingsRows = recordings.length - ownRows.length;

  return {
    panelSurfaces,
    writtenRouteLiterals,
    bundle: measureBundle(),
    tsconfigCheck: measureTsconfig(TSCONFIG_CHECK_REL),
    tsconfigApp: measureTsconfig(TSCONFIG_APP_REL),
    panelTestTarget: measurePanelTestTarget(),
    testChain: measureTestChain(),
    recordingsRows,
  };
}

/**
 * The pre-milestone Storybook absence at one commit, read from that commit's own tree rather than
 * from the working tree a later milestone may have changed.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measurePreMilestone(head) {
  const tree = git(['ls-tree', '-r', '--name-only', head]);
  assert.equal(
    tree.status,
    0,
    `git ls-tree -r --name-only ${head} exited ${String(tree.status)}: ${tree.stderr.trim()}`,
  );
  const names = tree.stdout
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  const storyFiles = names.filter((file) => STORY_FILE_RE.test(file)).length;

  const packageText = gitShow(head, PACKAGE_REL);
  const lockText = gitShow(head, PACKAGE_LOCK_REL);
  const packageJson = matchingLineCount(packageText, 'storybook');
  const packageLockJson = matchingLineCount(lockText, 'storybook');

  const storybookDirectories = names.filter((file) => {
    const segments = file.split('/');
    const at = segments.indexOf(STORYBOOK_DIR_NAME);
    if (at === -1) return false;
    if (at === 0) return true;
    return segments[0] === 'apps' || segments[0] === 'spikes';
  });

  const recordingsText = gitShow(head, RECORDINGS_REL);
  const recordings = JSON.parse(recordingsText);
  assert.ok(
    Array.isArray(recordings),
    `${RECORDINGS_REL} at ${head} is not a list of rows`,
  );

  return {
    head,
    storyFiles,
    storybookPackage: {
      files: [PACKAGE_REL, PACKAGE_LOCK_REL],
      packageJson,
      packageLockJson,
      total: packageJson + packageLockJson,
    },
    storybookDirectory: {
      name: STORYBOOK_DIR_NAME,
      roots: [...STORYBOOK_DIR_ROOTS],
      found: storybookDirectories.length,
      present: storybookDirectories.length > 0,
    },
    recordingsRows: recordings.length,
  };
}

/**
 * The whole record as this head derives it, through the head the record states.
 *
 * @param {string} head the commit the record was captured at
 * @param {Record<string, any>} [options] in-memory overrides the mutants apply; the default
 *   derivation reads every value from the tree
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
        'the record is read back by its unarmed run, which re-derives every invariant field from the tree and asserts this record is exactly that derivation while writing nothing; its head is held to capture.head rather than HEAD: the record states the commit it was captured at, and a later checkout compares the derivation against this record rather than against its own head; the pre-milestone Storybook absence is frozen provenance re-derived from the tree at capture.head and never from a later tree',
    },
    declarations: options.declarations ?? measureDeclarations(),
    pinSuites: options.pinSuites ?? measurePinSuites(),
    stylesheet: options.stylesheet ?? measureStylesheet(),
    measured: options.measured ?? measurePanelPins(),
    preMilestone: options.preMilestone ?? measurePreMilestone(head),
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
  describe('the design-system declaration baseline and panel pins, armed', () => {
    it('M078_CAPTURE=1 re-derives, writes only what moved, and a second armed run changes no byte', (t) => {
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

describe('the design-system declaration baseline and the measured pins', () => {
  it('unarmed: the record is exactly what this head derives from the tree', (t) => {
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

  it('the five design-system declarations are carried verbatim with their class, selector, source and sha256', () => {
    const record = recorded();
    const expected = [
      {
        class: 'PanelShellComponent',
        selector: 'app-panel-shell',
        source: 'apps/angular-ai-devtools/src/app/panel-shell.component.ts',
      },
      {
        class: 'AnswerBlockComponent',
        selector: 'app-answer',
        source: 'apps/angular-ai-devtools/src/app/answer-block.component.ts',
      },
      {
        class: 'PanelToastOutletComponent',
        selector: 'app-panel-toast',
        source: 'apps/angular-ai-devtools/src/app/panel-toast.service.ts',
      },
      {
        class: 'PanelConfirmDialogComponent',
        selector: 'app-panel-confirm-dialog',
        source:
          'apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts',
      },
      {
        class: 'PanelTooltipDirective',
        selector: '[appPanelTooltip]',
        source: 'apps/angular-ai-devtools/src/app/panel-tooltip.ts',
      },
    ];
    assert.equal(
      record.declarations.length,
      5,
      `${RECORD_REL} carries ${String(record.declarations.length)} declaration rows, where the design system is five declarations and no sixth belongs to it`,
    );
    assert.deepEqual(
      record.declarations.map((/** @type {any} */ row) => row.class),
      expected.map((row) => row.class),
      'the declaration class names are not the five measured classes in order',
    );
    assert.deepEqual(
      record.declarations.map((/** @type {any} */ row) => row.selector),
      expected.map((row) => row.selector),
      'the declaration selectors are not the five measured selectors in order',
    );
    assert.deepEqual(
      record.declarations.map((/** @type {any} */ row) => row.source),
      expected.map((row) => row.source),
      'the declaration source paths are not the five measured paths in order',
    );
    for (const [index, row] of record.declarations.entries()) {
      assert.equal(
        row.class,
        expected[index].class,
        `declaration row ${String(index)} class is ${JSON.stringify(row.class)}`,
      );
      assert.equal(
        row.selector,
        expected[index].selector,
        `declaration row ${String(index)} selector is ${JSON.stringify(row.selector)}`,
      );
      assert.equal(
        row.source,
        expected[index].source,
        `declaration row ${String(index)} source is ${JSON.stringify(row.source)}`,
      );
      const parsed = parseDeclaration(row.source);
      assert.equal(
        row.selector,
        parsed.selector,
        `declaration row ${String(index)} selector is not the one its own source text declares`,
      );
      assert.equal(
        row.class,
        parsed.className,
        `declaration row ${String(index)} class is not the exported class after its selector`,
      );
      assert.equal(
        row.sha256,
        sha256(readBytes(row.source)),
        `declaration row ${String(index)} sha256 is not the sha256 of ${row.source}`,
      );
      assert.match(row.sha256, /^[0-9a-f]{64}$/);
    }
    assert.equal(
      new Set(record.declarations.map((/** @type {any} */ row) => row.source))
        .size,
      5,
      'the five declaration rows must name five distinct source files',
    );
  });

  it('the eight pin suites carry their paths and sha256, and the stylesheet its lines, bytes and sha256', () => {
    const record = recorded();
    assert.equal(
      record.pinSuites.length,
      8,
      `${RECORD_REL} carries ${String(record.pinSuites.length)} pin-suite rows, where eight suites pin the declarations and the token layer`,
    );
    assert.deepEqual(
      record.pinSuites.map((/** @type {any} */ row) => row.path),
      PIN_SUITE_PATHS,
      'the pin-suite paths are not the eight measured suites in order',
    );
    for (const [index, row] of record.pinSuites.entries()) {
      assert.equal(
        row.path,
        PIN_SUITE_PATHS[index],
        `pin-suite row ${String(index)} path is ${JSON.stringify(row.path)}`,
      );
      assert.ok(
        existsSync(join(ROOT, ...row.path.split('/'))),
        `pin-suite row ${String(index)} names ${row.path}, which the tree does not carry`,
      );
      assert.equal(
        row.sha256,
        sha256(readBytes(row.path)),
        `pin-suite row ${String(index)} sha256 is not the sha256 of ${row.path}`,
      );
      assert.match(row.sha256, /^[0-9a-f]{64}$/);
    }
    const stylesheet = measureStylesheet();
    assert.deepEqual(
      record.stylesheet,
      stylesheet,
      `${RECORD_REL} stylesheet reading is not the one ${STYLES_REL} yields`,
    );
    assert.equal(record.stylesheet.path, STYLES_REL);
    assert.ok(
      record.stylesheet.lines > 0,
      `${RECORD_REL} stylesheet line count is ${String(record.stylesheet.lines)}`,
    );
    assert.ok(
      record.stylesheet.bytes > record.stylesheet.lines,
      `${RECORD_REL} stylesheet byte length ${String(record.stylesheet.bytes)} does not cover ${String(record.stylesheet.lines)} lines`,
    );
  });

  it('the measured panel pins are re-measured from the tree and recorded', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(
      record.measured,
      derived.measured,
      `${RECORD_REL} measured against the tree own reading`,
    );
    const measured = derived.measured;
    assert.equal(
      measured.panelSurfaces,
      42,
      `the panel declares ${String(measured.panelSurfaces)} PANEL_SURFACES names, where this head carries 42`,
    );
    assert.equal(
      measured.writtenRouteLiterals,
      10,
      `the route table writes ${String(measured.writtenRouteLiterals)} path literals, where this head writes 10`,
    );
    assert.deepEqual(
      measured.bundle.expectedInitialBudget,
      { maximumWarning: '520kb', maximumError: '1mb' },
      'EXPECTED_INITIAL_BUDGET is not the declared 520kb warning and 1mb error',
    );
    assert.deepEqual(
      measured.bundle.projectInitialBudget,
      { maximumWarning: '520kb', maximumError: '1mb' },
      'the project build-extension initial budget is not the declared 520kb warning and 1mb error',
    );
    assert.equal(
      measured.bundle.preMilestoneInitialKb,
      535.44,
      `PRE_MILESTONE_INITIAL_KB reads ${String(measured.bundle.preMilestoneInitialKb)}, where the recorded baseline is 535.44`,
    );
    assert.equal(
      measured.bundle.milestoneBudgetMove.milestone,
      'M082',
      `MILESTONE_BUDGET_MOVE names ${JSON.stringify(measured.bundle.milestoneBudgetMove.milestone)}, where the recorded move is M082`,
    );
    assert.equal(
      measured.bundle.milestoneBudgetMove.costKb,
      75.99,
      `MILESTONE_BUDGET_MOVE costKb reads ${String(measured.bundle.milestoneBudgetMove.costKb)}, where the recorded move is 75.99`,
    );
    assert.equal(
      measured.bundle.milestoneBudgetMove.ceilingKb,
      611.43,
      `the declared ceiling reads ${String(measured.bundle.milestoneBudgetMove.ceilingKb)}, where 535.44 + 75.99 is 611.43`,
    );
    assert.equal(
      measured.bundle.milestoneBudgetMove.ceilingKb,
      Math.round(
        (measured.bundle.preMilestoneInitialKb +
          measured.bundle.milestoneBudgetMove.costKb) *
          100,
      ) / 100,
      'the bundle ceiling is not the baseline plus the declared move',
    );
    assert.deepEqual(
      measured.tsconfigCheck.include,
      ['src/**/*.ts', 'src/**/*.d.ts'],
      'tsconfig.check.json include is not the measured panel include',
    );
    assert.deepEqual(
      measured.tsconfigCheck.exclude,
      ['src/**/*.node.test.ts', 'src/**/*.node.spec.ts'],
      'tsconfig.check.json exclude is not the measured panel exclude',
    );
    assert.deepEqual(
      measured.tsconfigApp.include,
      ['src/**/*.ts'],
      'tsconfig.app.json include is not the measured app include',
    );
    assert.deepEqual(
      measured.tsconfigApp.exclude,
      ['src/**/*.spec.ts', 'src/**/*.test.ts'],
      'tsconfig.app.json exclude is not the measured app exclude',
    );
    assert.equal(measured.panelTestTarget.project, PROJECT_REL);
    assert.equal(measured.panelTestTarget.target, 'test');
    assert.deepEqual(
      measured.panelTestTarget.include,
      ['**/*.spec.ts'],
      'the panel test target include is not the measured include',
    );
    assert.deepEqual(
      measured.panelTestTarget.exclude,
      ['**/*.node.test.ts'],
      'the panel test target exclude is not the measured exclude',
    );
    assert.equal(
      measured.testChain.stages.length,
      5,
      `the test chain carries ${String(measured.testChain.stages.length)} stage(s), where package.json declares five`,
    );
    assert.deepEqual(
      measured.testChain.globs,
      [
        'scripts/**/*.test.mjs',
        'extension/**/*.test.mjs',
        'src/**/*.test.ts',
        'src/**/*.spec.ts',
        '.commandcode/skills/**/*.test.mjs',
        'tests/held-out/**/*.test.mjs',
      ],
      'the test chain globs are not the six measured globs in order',
    );
    assert.equal(
      measured.testChain.storyGlobMatches,
      0,
      `the test chain carries ${String(measured.testChain.storyGlobMatches)} glob(s) matching a .stories.ts file, where none matches a story file at this head`,
    );
    assert.equal(
      measured.recordingsRows,
      47,
      `measured.recordingsRows is ${String(measured.recordingsRows)}, where scripts/recordings.json carries 47 rows beside this record own row — 36 at the M078 capture.head plus the rows landed after it, most recently the three M082 rows including the verdict-claims census row`,
    );
    t.diagnostic(
      `measured: ${String(measured.panelSurfaces)} panel surfaces, ${String(measured.writtenRouteLiterals)} written route literals, budget ${measured.bundle.expectedInitialBudget.maximumWarning}/${measured.bundle.expectedInitialBudget.maximumError}, baseline ${String(measured.bundle.preMilestoneInitialKb)} kB, move ${measured.bundle.milestoneBudgetMove.milestone} ${String(measured.bundle.milestoneBudgetMove.costKb)} kB to ceiling ${String(measured.bundle.milestoneBudgetMove.ceilingKb)} kB, test chain ${String(measured.testChain.stages.length)} stages and ${String(measured.testChain.globs.length)} globs with ${String(measured.testChain.storyGlobMatches)} story matches, ${String(measured.recordingsRows)} recordings rows beside this record own row`,
    );
  });

  it('the pre-milestone Storybook absence is frozen provenance at capture.head', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const pre = record.preMilestone;
    assert.equal(
      pre.head,
      head,
      `${RECORD_REL} preMilestone.head is ${JSON.stringify(pre.head)}, where the absence was measured at capture.head ${JSON.stringify(head)}`,
    );
    assert.equal(
      pre.storyFiles,
      0,
      `${RECORD_REL} preMilestone.storyFiles is ${String(pre.storyFiles)}, where no .stories.* file exists at capture.head`,
    );
    assert.deepEqual(
      pre.storybookPackage,
      {
        files: ['package.json', 'package-lock.json'],
        packageJson: 0,
        packageLockJson: 0,
        total: 0,
      },
      `${RECORD_REL} preMilestone.storybookPackage is ${JSON.stringify(pre.storybookPackage)}, where neither package file names Storybook at capture.head`,
    );
    assert.deepEqual(
      pre.storybookDirectory,
      {
        name: STORYBOOK_DIR_NAME,
        roots: STORYBOOK_DIR_ROOTS,
        found: 0,
        present: false,
      },
      `${RECORD_REL} preMilestone.storybookDirectory is ${JSON.stringify(pre.storybookDirectory)}, where no .storybook directory exists at capture.head`,
    );
    assert.equal(
      pre.recordingsRows,
      36,
      `${RECORD_REL} preMilestone.recordingsRows is ${String(pre.recordingsRows)}, where scripts/recordings.json carried 36 rows at capture.head`,
    );
    assertMatches(
      pre,
      measurePreMilestone(head),
      `${RECORD_REL} preMilestone against the tree at capture.head`,
    );
    t.diagnostic(
      `preMilestone: head ${String(pre.head)}, ${String(pre.storyFiles)} .stories.* files, ${String(pre.storybookPackage.total)} Storybook package mentions, ${String(pre.storybookDirectory.found)} .storybook director(ies), ${String(pre.recordingsRows)} recordings rows`,
    );
  });

  it('the manifest row and the census reason row name this suite and its arm', () => {
    const manifest = JSON.parse(readText(RECORDINGS_REL));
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
    assert.ok(
      manifest.some(
        (/** @type {any} */ entry) =>
          isObject(entry) &&
          entry.recording === 'research/raw/m077-story-explain-inputs.json',
      ),
      `${RECORDINGS_REL} dropped the earlier m077 story-explain row`,
    );
    assert.ok(
      manifest.some(
        (/** @type {any} */ entry) =>
          isObject(entry) &&
          entry.recording === 'research/raw/m068-head-record.json',
      ),
      `${RECORDINGS_REL} dropped the earlier m068 head-record row`,
    );
    const gate = readText(GATE_REL);
    assert.ok(
      gate.includes(`'${SUITE_REL}':`),
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}`,
    );
    const record = recorded();
    assert.equal(
      record.measured.recordingsRows,
      manifest.length - rows.length,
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

// ------------------------------------------------------------------- the mutants ----

describe('the mutants', () => {
  it('a changed selector reddens naming declarations[0].selector and both values', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    const reported = clone(record);
    reported.declarations[0].selector = 'app-mutant-shell';
    const failure = reddens(reported, derived, 'a changed selector');
    assert.match(
      failure.message,
      /declarations\[0\]\.selector/,
      `the refusal must name the field that moved; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(
        'recorded "app-mutant-shell", derived "app-panel-shell"',
      ),
      `the refusal must name the recorded selector and the tree's reading; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `changed-selector mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a moved declaration sha256 or pin-suite hash reddens naming the row it changed', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');

    const movedDeclaration = clone(record);
    movedDeclaration.declarations[1].sha256 = flipHash(
      derived.declarations[1].sha256,
    );
    const declarationFailure = reddens(
      movedDeclaration,
      derived,
      'a moved declaration hash',
    );
    assert.ok(
      declarationFailure.message.includes('declarations[1].sha256'),
      `the refusal must name declaration row 1's hash; it produced ${JSON.stringify(declarationFailure.message.slice(0, 400))}`,
    );
    assert.ok(
      declarationFailure.message.includes(
        `recorded ${JSON.stringify(movedDeclaration.declarations[1].sha256)}, derived ${JSON.stringify(derived.declarations[1].sha256)}`,
      ),
      `the refusal must name both declaration hashes; it produced ${JSON.stringify(declarationFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `moved-declaration-hash mutant red: ${declarationFailure.message.split('\n')[0]}`,
    );

    const movedSuite = clone(record);
    movedSuite.pinSuites[2].sha256 = flipHash(derived.pinSuites[2].sha256);
    const suiteFailure = reddens(movedSuite, derived, 'a moved pin-suite hash');
    assert.ok(
      suiteFailure.message.includes('pinSuites[2].sha256'),
      `the refusal must name pin-suite row 2's hash; it produced ${JSON.stringify(suiteFailure.message.slice(0, 400))}`,
    );
    assert.ok(
      suiteFailure.message.includes(
        `recorded ${JSON.stringify(movedSuite.pinSuites[2].sha256)}, derived ${JSON.stringify(derived.pinSuites[2].sha256)}`,
      ),
      `the refusal must name both pin-suite hashes; it produced ${JSON.stringify(suiteFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `moved-pin-suite-hash mutant red: ${suiteFailure.message.split('\n')[0]}`,
    );

    const movedPath = clone(record);
    movedPath.pinSuites[0].path = movedPath.pinSuites[1].path;
    const pathFailure = reddens(movedPath, derived, 'a moved pin-suite path');
    assert.ok(
      pathFailure.message.includes('pinSuites[0].path'),
      `the refusal must name pin-suite row 0's path; it produced ${JSON.stringify(pathFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `moved-pin-suite-path mutant red: ${pathFailure.message.split('\n')[0]}`,
    );

    const droppedSuite = clone(record);
    droppedSuite.pinSuites.pop();
    const dropFailure = reddens(droppedSuite, derived, 'a dropped pin suite');
    assert.ok(
      dropFailure.message.includes('pinSuites'),
      `the refusal must name the pin-suite rows; it produced ${JSON.stringify(dropFailure.message.slice(0, 400))}`,
    );
    assert.ok(
      dropFailure.message.includes('recorded 7 item(s), derived 8 item(s)'),
      `the refusal must name the row counts that moved; it produced ${JSON.stringify(dropFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `dropped-pin-suite mutant red: ${dropFailure.message.split('\n')[0]}`,
    );
  });

  it('a sixth declaration invented reddens naming the row it added', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    const reported = clone(record);
    const sixth = {
      class: 'PanelSixthComponent',
      selector: 'app-sixth',
      source: 'apps/angular-ai-devtools/src/app/panel-sixth.component.ts',
      sha256: 'f'.repeat(64),
    };
    reported.declarations.push(sixth);
    const failure = reddens(reported, derived, 'a sixth declaration');
    assert.ok(
      failure.message.includes('declarations'),
      `the refusal must name the declaration rows; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('recorded 6 item(s), derived 5 item(s)'),
      `the refusal must name the row counts that moved; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('declarations[5]') &&
        failure.message.includes('PanelSixthComponent'),
      `the refusal must name the sixth row it added; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `sixth-declaration mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a changed stylesheet reading reddens naming the field and both values', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'stylesheet lines',
        'stylesheet.lines',
        (reported) => {
          reported.stylesheet.lines = derived.stylesheet.lines + 1;
        },
      ],
      [
        'stylesheet bytes',
        'stylesheet.bytes',
        (reported) => {
          reported.stylesheet.bytes = derived.stylesheet.bytes + 1;
        },
      ],
      [
        'stylesheet sha256',
        'stylesheet.sha256',
        (reported) => {
          reported.stylesheet.sha256 = flipHash(derived.stylesheet.sha256);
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

  it('a mutant moving any measured count, constant or glob reddens naming it against the tree own reading', (t) => {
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
        'written route literals',
        'measured.writtenRouteLiterals',
        (reported) => {
          reported.measured.writtenRouteLiterals =
            derived.measured.writtenRouteLiterals + 1;
        },
      ],
      [
        'expected initial budget warning',
        'measured.bundle.expectedInitialBudget.maximumWarning',
        (reported) => {
          reported.measured.bundle.expectedInitialBudget.maximumWarning =
            '600kb';
        },
      ],
      [
        'expected initial budget error',
        'measured.bundle.expectedInitialBudget.maximumError',
        (reported) => {
          reported.measured.bundle.expectedInitialBudget.maximumError = '2mb';
        },
      ],
      [
        'project initial budget warning',
        'measured.bundle.projectInitialBudget.maximumWarning',
        (reported) => {
          reported.measured.bundle.projectInitialBudget.maximumWarning =
            '600kb';
        },
      ],
      [
        'pre-milestone baseline',
        'measured.bundle.preMilestoneInitialKb',
        (reported) => {
          reported.measured.bundle.preMilestoneInitialKb = Number(
            (derived.measured.bundle.preMilestoneInitialKb + 0.01).toFixed(2),
          );
        },
      ],
      [
        'budget milestone',
        'measured.bundle.milestoneBudgetMove.milestone',
        (reported) => {
          reported.measured.bundle.milestoneBudgetMove.milestone =
            derived.measured.bundle.milestoneBudgetMove.milestone === 'M079'
              ? 'M078'
              : 'M079';
        },
      ],
      [
        'budget declared move',
        'measured.bundle.milestoneBudgetMove.costKb',
        (reported) => {
          reported.measured.bundle.milestoneBudgetMove.costKb = Number(
            (derived.measured.bundle.milestoneBudgetMove.costKb + 0.01).toFixed(
              2,
            ),
          );
        },
      ],
      [
        'budget ceiling',
        'measured.bundle.milestoneBudgetMove.ceilingKb',
        (reported) => {
          reported.measured.bundle.milestoneBudgetMove.ceilingKb = Number(
            (
              derived.measured.bundle.milestoneBudgetMove.ceilingKb + 0.01
            ).toFixed(2),
          );
        },
      ],
      [
        'tsconfig.check include',
        'measured.tsconfigCheck.include',
        (reported) => {
          reported.measured.tsconfigCheck.include.push('src/**/*.spec.ts');
        },
      ],
      [
        'tsconfig.check exclude',
        'measured.tsconfigCheck.exclude[0]',
        (reported) => {
          reported.measured.tsconfigCheck.exclude[0] = 'src/**/*.stories.ts';
        },
      ],
      [
        'tsconfig.app include',
        'measured.tsconfigApp.include',
        (reported) => {
          reported.measured.tsconfigApp.include.push('src/**/*.stories.ts');
        },
      ],
      [
        'tsconfig.app exclude',
        'measured.tsconfigApp.exclude',
        (reported) => {
          reported.measured.tsconfigApp.exclude.push('src/**/*.stories.ts');
        },
      ],
      [
        'panel test target include',
        'measured.panelTestTarget.include',
        (reported) => {
          reported.measured.panelTestTarget.include.push('**/*.stories.ts');
        },
      ],
      [
        'panel test target exclude',
        'measured.panelTestTarget.exclude',
        (reported) => {
          reported.measured.panelTestTarget.exclude.push('**/*.stories.ts');
        },
      ],
      [
        'test chain stage',
        'measured.testChain.stages[0]',
        (reported) => {
          reported.measured.testChain.stages[0] =
            'node --experimental-strip-types --test "apps/**/*.stories.ts"';
        },
      ],
      [
        'test chain glob',
        'measured.testChain.globs',
        (reported) => {
          reported.measured.testChain.globs.push('apps/**/*.stories.ts');
        },
      ],
      [
        'test chain story matches',
        'measured.testChain.storyGlobMatches',
        (reported) => {
          reported.measured.testChain.storyGlobMatches =
            derived.measured.testChain.storyGlobMatches + 1;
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

  it('a mutant changing any absence value reddens naming the field', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched record');

    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'story files',
        'preMilestone.storyFiles',
        (reported) => {
          reported.preMilestone.storyFiles = 1;
        },
      ],
      [
        'storybook package.json mentions',
        'preMilestone.storybookPackage.packageJson',
        (reported) => {
          reported.preMilestone.storybookPackage.packageJson = 1;
        },
      ],
      [
        'storybook package-lock mentions',
        'preMilestone.storybookPackage.packageLockJson',
        (reported) => {
          reported.preMilestone.storybookPackage.packageLockJson = 1;
        },
      ],
      [
        'storybook package total',
        'preMilestone.storybookPackage.total',
        (reported) => {
          reported.preMilestone.storybookPackage.total = 1;
        },
      ],
      [
        'storybook directory found count',
        'preMilestone.storybookDirectory.found',
        (reported) => {
          reported.preMilestone.storybookDirectory.found = 1;
        },
      ],
      [
        'storybook directory presence',
        'preMilestone.storybookDirectory.present',
        (reported) => {
          reported.preMilestone.storybookDirectory.present = true;
        },
      ],
      [
        'pre-milestone recordings rows',
        'preMilestone.recordingsRows',
        (reported) => {
          reported.preMilestone.recordingsRows = 35;
        },
      ],
      [
        'pre-milestone head',
        'preMilestone.head',
        (reported) => {
          reported.preMilestone.head = flipHash(derived.preMilestone.head);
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
      assert.notEqual(reportedValue, treeValue, `${what} must move`);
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
