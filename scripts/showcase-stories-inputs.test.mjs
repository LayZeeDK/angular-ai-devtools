// M080 T001 — measure the Storybook configuration, the six explainer surfaces, the recorded facts
// and the pins this milestone touches.
//
// The Storybook is declared and not installed at this head: `.storybook/main.ts` is one default
// export carrying one story glob list with the single glob over the design system's five story
// files, with no `framework` and no addons; `.storybook/preview.ts` names only the token stylesheet;
// `@storybook/angular` 11.0.6 is pinned in `package.json` and in `package-lock.json` with its locked
// entry, and no Storybook package directory exists under `node_modules`. The six panel surfaces this
// milestone hosts are the six explainer surfaces one recorded answer suite declares, and the facts
// SC2 compares against are the fixtures that suite drives each of them with. This suite measures all
// of that — the configuration pair, the pin, the five design-system story files and `DS_COMPONENTS`,
// the six surfaces and their recorded facts, the FACTS keys of `panel-demo.ts`, the panel counts and
// budget constants, the tsconfig and test-chain readings, the M078 pins and the records this
// milestone stales — and publishes it as `research/raw/m080-showcase-stories-inputs.json` behind its
// own armed flag `M080_CAPTURE=1`.
//
// Every measured value is re-read from the tree at the record's own `capture.head` (through
// `git show <head>:<path>` rather than the working tree), so the baseline stays the tree it was
// captured at and a later task that lands the showcase stories, the configuration or a recordings
// row moves nothing in this derivation. The one reading taken from the working tree is the absence
// of `node_modules/@storybook`, because `node_modules` is not committed and the absence is the
// invariant. The shared pure readers live in `scripts/showcase-stories-readers.mjs` and read only
// the texts they are handed.
//
// A default run is a read: it derives every invariant field from the tree at `capture.head`, asserts
// the committed record is exactly that derivation, and hashes the record before and after so its own
// bytes did not move.
//
//   node --test scripts/showcase-stories-inputs.test.mjs
//
// `M080_CAPTURE=1` arms the one write. It re-derives, writes only when a value moved, refuses to
// write a candidate that is not the fixed point of its own default derivation, and leaves the bytes
// untouched on a second armed run:
//
//   M080_CAPTURE=1 node --test scripts/showcase-stories-inputs.test.mjs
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

import * as readers from './showcase-stories-readers.mjs';
import {
  maskStringLiterals,
  readDsInventory,
  readPanelPins,
  readRecordedFacts,
  readStory,
  readStorybookConfig,
  readSurfaceSpec,
  readTestChain,
} from './showcase-stories-readers.mjs';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/showcase-stories-inputs.test.mjs';
const READERS_REL = 'scripts/showcase-stories-readers.mjs';
const RECORD_REL = 'research/raw/m080-showcase-stories-inputs.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));

/** The two rows this task lands beside the suite and the record. */
const RECORDINGS_REL = 'scripts/recordings.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';

/** The Storybook configuration pair and the pin it rests on. */
const STORYBOOK_MAIN_REL = '.storybook/main.ts';
const STORYBOOK_PREVIEW_REL = '.storybook/preview.ts';
const PACKAGE_REL = 'package.json';
const PACKAGE_LOCK_REL = 'package-lock.json';
const STORYBOOK_PACKAGE = '@storybook/angular';
const STORYBOOK_VERSION = '11.0.6';
const STORYBOOK_NODE_MODULES = 'node_modules/@storybook';

/** The design system's one declaration and the directory its five story files live under. */
const DS_DECL_REL = 'apps/angular-ai-devtools/src/ds/ds-components.ts';
const DS_STORY_DIR = 'apps/angular-ai-devtools/src/ds/';
const STORY_FILE_RE = /\.stories\.[^/]+$/;

/** The panel texts every measured pin is read from. */
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const DEMO_REL = 'apps/angular-ai-devtools/src/app/panel-demo.ts';
const DIGEST_REL = 'extension/copy-digest.json';
const COPY_RECORD_REL = 'research/raw/m048-surface-copy.json';
const M061_REL = 'research/raw/m061-surface.json';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';
const TSCONFIG_CHECK_REL = 'apps/angular-ai-devtools/tsconfig.check.json';
const TSCONFIG_APP_REL = 'apps/angular-ai-devtools/tsconfig.app.json';
const PROJECT_REL = 'apps/angular-ai-devtools/project.json';
const CORPUS_REL = 'scripts/held-out-corpus.mjs';

/** The recorded answer suite, the record it feeds and the suite that holds its shape. */
const SPEC_REL =
  'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts';
const M070_REL = 'research/raw/m070-answer-blocks.json';
const ANSWER_SHAPE_REL = 'scripts/answer-record-shape.test.mjs';

/** The two M078 suites that pin the story glob, the story count and the design-system row count. */
const DS_STORYBOOK_APP_REL = 'scripts/ds-storybook-app.test.mjs';
const DS_STORY_VARIANTS_REL = 'scripts/ds-story-variants.test.mjs';

/** The records this milestone stales, each re-derived later by its own armed writer. */
const STALE_RECORDS = [
  'research/raw/m078-ds-story-inputs.json',
  'research/raw/m078-verdict-claims.json',
  'research/raw/m076-story-gap-inputs.json',
  'research/raw/m077-story-explain-inputs.json',
  'research/raw/m044-gate-shapes.json',
  'research/raw/m059-record-shapes.json',
  'research/raw/m055-record-shapes.json',
  'research/raw/m056-gate-stability.json',
];

/** The one probe path a story glob is applied to beside the committed story files. */
const STORY_GLOB_PROBE = 'apps/angular-ai-devtools/src/ds/sample.stories.ts';

const SCHEMA = 'm080-showcase-stories-inputs/v1';
const MILESTONE = 'M080';
const TASK = 'T001';
const QUESTION =
  'Which Storybook configuration, which package pin, which design-system inventory, which six explainer surfaces with which recorded facts and which panel pins does this milestone host at this head, and which records does it stale?';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M080_CAPTURE';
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

/** @param {string} text @returns {number} */
function countLines(text) {
  return text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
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

/** @param {string} text @param {number} line @returns {string} */
function lineText(text, line) {
  return (text.split('\n')[line - 1] ?? '').trim();
}

/** @param {string} text @param {string} needle @returns {number | null} */
function lineOfNeedle(text, needle) {
  const lines = text.split('\n');
  for (let index = 0; index < lines.length; index += 1) {
    if ((lines[index] ?? '').includes(needle)) return index + 1;
  }
  return null;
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

/**
 * A glob as an anchored regular expression: `**` spans path segments and `*` stays inside one.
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

// ------------------------------------------------------------- measurements ----

/**
 * The Storybook configuration pair as `capture.head` carries it: the main file's line count, byte
 * length and sha256 beside the one story glob list and the absence of a framework and any addon, the
 * preview file's line count, byte length and sha256, and every stylesheet the pair names.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureStorybook(head) {
  const mainBytes = gitShowBytes(head, STORYBOOK_MAIN_REL);
  const previewBytes = gitShowBytes(head, STORYBOOK_PREVIEW_REL);
  const mainText = mainBytes.toString('utf8');
  const previewText = previewBytes.toString('utf8');
  const config = readStorybookConfig(mainText, previewText);
  return {
    main: {
      path: STORYBOOK_MAIN_REL,
      lines: countLines(mainText),
      bytes: mainBytes.length,
      sha256: sha256(mainBytes),
      stories: config.stories,
      framework: config.framework,
      addons: config.addons,
      byteStatement: `The Storybook main configuration this record measures is ${String(mainBytes.length)} bytes, the total storybook.main.bytes carries — stated here in prose because scripts/recording-consistency.test.mjs holds a recording that measures bytes to say that total in a sentence, and a scan that examined no sentence of a recording proves nothing, while the number stated stays the one the field beside the sentence records, so the prose cannot drift from the measurement it repeats.`,
    },
    preview: {
      path: STORYBOOK_PREVIEW_REL,
      lines: countLines(previewText),
      bytes: previewBytes.length,
      sha256: sha256(previewBytes),
      byteStatement: `The Storybook preview configuration this record measures is ${String(previewBytes.length)} bytes, the total storybook.preview.bytes carries — stated here in prose because scripts/recording-consistency.test.mjs holds a recording that measures bytes to say that total in a sentence, and a scan that examined no sentence of a recording proves nothing, while the number stated stays the one the field beside the sentence records, so the prose cannot drift from the measurement it repeats.`,
    },
    stylesheets: config.stylesheets,
  };
}

/**
 * The `@storybook/angular` pin: the range `package.json` declares beside the line that declares it,
 * the range the lock's root manifest declares beside its line, the locked entry's own version and
 * the line span it stands on, and whether any Storybook package directory is installed.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measurePin(head) {
  const packageJsonText = gitShowText(head, PACKAGE_REL);
  const packageLockText = gitShowText(head, PACKAGE_LOCK_REL);
  const packageJson = JSON.parse(packageJsonText);
  const packageLock = JSON.parse(packageLockText);
  const declared = packageJson?.devDependencies?.[STORYBOOK_PACKAGE];
  assert.equal(
    typeof declared,
    'string',
    `${PACKAGE_REL} declares no ${STORYBOOK_PACKAGE} devDependency`,
  );
  const rootDeclared =
    packageLock?.packages?.['']?.devDependencies?.[STORYBOOK_PACKAGE];
  assert.equal(
    typeof rootDeclared,
    'string',
    `${PACKAGE_LOCK_REL} declares no ${STORYBOOK_PACKAGE} devDependency in its root manifest`,
  );
  const lockedEntry =
    packageLock?.packages?.[`node_modules/${STORYBOOK_PACKAGE}`];
  assert.ok(
    isObject(lockedEntry) && typeof lockedEntry.version === 'string',
    `${PACKAGE_LOCK_REL} carries no locked entry for node_modules/${STORYBOOK_PACKAGE}`,
  );
  const packageLine = lineOfNeedle(packageJsonText, `"${STORYBOOK_PACKAGE}"`);
  const lockRootLine = lineOfNeedle(packageLockText, `"${STORYBOOK_PACKAGE}"`);
  const lockedHeader = lineOfNeedle(
    packageLockText,
    `"node_modules/${STORYBOOK_PACKAGE}": {`,
  );
  assert.ok(
    packageLine !== null,
    `${PACKAGE_REL} names no ${STORYBOOK_PACKAGE} line`,
  );
  assert.ok(
    lockRootLine !== null,
    `${PACKAGE_LOCK_REL} names no ${STORYBOOK_PACKAGE} line`,
  );
  assert.ok(
    lockedHeader !== null,
    `${PACKAGE_LOCK_REL} names no locked ${STORYBOOK_PACKAGE} entry line`,
  );
  const lockLines = packageLockText.split('\n');
  let lockedClose = lockedHeader;
  for (let line = lockedHeader; line <= lockLines.length; line += 1) {
    if (/^\s*\},?\s*$/.test(lockLines[line - 1] ?? '')) {
      lockedClose = line;
      break;
    }
  }
  return {
    name: STORYBOOK_PACKAGE,
    version: STORYBOOK_VERSION,
    packageJson: {
      file: PACKAGE_REL,
      line: packageLine,
      range: declared,
      lineText: lineText(packageJsonText, packageLine),
    },
    packageLock: {
      file: PACKAGE_LOCK_REL,
      rootLine: lockRootLine,
      rootRange: rootDeclared,
      rootLineText: lineText(packageLockText, lockRootLine),
      lockedPath: `node_modules/${STORYBOOK_PACKAGE}`,
      lockedVersion: lockedEntry.version,
      lockedLines: `${String(lockedHeader)}-${String(lockedClose)}`,
    },
    installed: {
      path: STORYBOOK_NODE_MODULES,
      present: existsSync(join(ROOT, ...STORYBOOK_NODE_MODULES.split('/'))),
    },
  };
}

/**
 * The design system's one declaration and the five story files it names, each read from its own
 * committed text: the rows verbatim as the declaration carries them, each story file's line count,
 * byte length and sha256 beside its one relative import, its story path and its variants.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureDesignSystem(head) {
  const declarationBytes = gitShowBytes(head, DS_DECL_REL);
  const declarationText = declarationBytes.toString('utf8');
  const inventory = readDsInventory(declarationText);
  const storyFiles = gitTree(head).filter(
    (file) => file.startsWith(DS_STORY_DIR) && STORY_FILE_RE.test(file),
  );
  const stories = storyFiles.map((rel, index) => {
    const bytes = gitShowBytes(head, rel);
    const text = bytes.toString('utf8');
    const story = readStory(text);
    return {
      path: rel,
      lines: countLines(text),
      bytes: bytes.length,
      sha256: sha256(bytes),
      importSpecifier: story.importSpecifier,
      importName: story.importName,
      storyPath: story.storyPath,
      args: story.args,
      variantNames: story.variants.map((variant) => variant.name),
      variantCount: story.variants.length,
      byteStatement: `The design-system story file ${rel} this record measures is ${String(bytes.length)} bytes, the total designSystem.stories[${String(index)}].bytes carries — stated here in prose because scripts/recording-consistency.test.mjs holds a recording that measures bytes to say that total in a sentence, and a scan that examined no sentence of a recording proves nothing, while the number stated stays the one the field beside the sentence records, so the prose cannot drift from the measurement it repeats.`,
    };
  });
  return {
    declaration: {
      path: DS_DECL_REL,
      lines: countLines(declarationText),
      bytes: declarationBytes.length,
      sha256: sha256(declarationBytes),
      byteStatement: `The design-system inventory declaration this record measures is ${String(declarationBytes.length)} bytes, the total designSystem.declaration.bytes carries — stated here in prose because scripts/recording-consistency.test.mjs holds a recording that measures bytes to say that total in a sentence, and a scan that examined no sentence of a recording proves nothing, while the number stated stays the one the field beside the sentence records, so the prose cannot drift from the measurement it repeats.`,
    },
    rowCount: inventory.rows.length,
    rows: inventory.rows,
    storyFiles,
    stories,
  };
}

/**
 * The six explainer surfaces: the recorded suite's own table beside each surface's committed source
 * sha256, the route its class stands at and the recorded fact its drive uses.
 * @param {string} head
 * @returns {Array<Record<string, any>>}
 */
function measureSurfaces(head) {
  const spec = readSurfaceSpec(
    gitShowText(head, SPEC_REL),
    gitShowText(head, ROUTES_REL),
  );
  return spec.rows.map((row) => ({
    surface: row.surface,
    selector: row.selector,
    component: row.component,
    source: row.file,
    route: row.route,
    fact: row.fact,
    sha256: sha256(gitShowBytes(head, row.file)),
  }));
}

/**
 * The recorded facts the six surfaces are driven with, read from the recorded answer suite's own
 * text, beside the FACTS keys of `panel-demo.ts`, the M070 record that mirrors the six row for row
 * and the sha256 of the three texts the reading rests on.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureRecordedFacts(head) {
  const specText = gitShowText(head, SPEC_REL);
  const demoText = gitShowText(head, DEMO_REL);
  const facts = readRecordedFacts(specText, demoText);
  const demoCode = maskStringLiterals(demoText);
  const factsIndex = /\bexport\s+const\s+FACTS\b/.exec(demoCode)?.index ?? 0;
  const m070 = JSON.parse(gitShowText(head, M070_REL));
  assert.ok(
    Array.isArray(m070?.surfaces),
    `${M070_REL} carries no surfaces list`,
  );
  return {
    source: SPEC_REL,
    answer: facts.answer,
    cycle: facts.cycle,
    diPath: facts.diPath,
    error: facts.error,
    graph: facts.graph,
    finding: facts.finding,
    facts: {
      file: DEMO_REL,
      line: lineNumberAt(demoText, factsIndex),
      keys: facts.facts.keys,
      count: facts.facts.count,
      namedSurfaces: facts.facts.namedSurfaces,
      namedCount: facts.facts.namedCount,
    },
    mirror: {
      path: M070_REL,
      surfaceCount: m070.surfaces.length,
      siteCount: Array.isArray(m070?.sites) ? m070.sites.length : 0,
      surfaces: m070.surfaces.map((row) => row.surface),
      statedCounts: isObject(m070?.counts)
        ? { surfaces: m070.counts.surfaces, sites: m070.counts.sites }
        : null,
    },
    sources: [SPEC_REL, M070_REL, ANSWER_SHAPE_REL].map((rel) => ({
      path: rel,
      sha256: sha256(gitShowBytes(head, rel)),
    })),
  };
}

/**
 * One tsconfig's include and exclude lists, parsed from the text the commit carries.
 * @param {string} head
 * @param {string} rel
 * @returns {{ path: string, include: string[], exclude: string[] }}
 */
function measureTsconfig(head, rel) {
  const parsed = JSON.parse(stripJsonComments(gitShowText(head, rel)));
  assert.ok(Array.isArray(parsed?.include), `${rel} declares no include list`);
  return {
    path: rel,
    include: parsed.include.map((entry) => String(entry)),
    exclude: Array.isArray(parsed.exclude)
      ? parsed.exclude.map((entry) => String(entry))
      : [],
  };
}

/**
 * The rows `scripts/recordings.json` carries at one commit, read from the commit rather than the
 * working tree so a row a later task lands cannot move this baseline.
 * @param {string} head
 * @returns {any[]}
 */
function manifestAt(head) {
  const manifest = JSON.parse(gitShowText(head, RECORDINGS_REL));
  assert.ok(
    Array.isArray(manifest),
    `${RECORDINGS_REL} at ${head} is not a list of rows`,
  );
  return manifest;
}

/**
 * Every measured panel pin, re-read from the tree at `head`: the counts, the budget constants, the
 * tsconfig lists, the panel test target, the test chain's stages and globs with the story glob match
 * count and the recordings row count beside this record's own row.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measurePanelPins(head) {
  const pins = readPanelPins({
    routes: gitShowText(head, ROUTES_REL),
    loaders: gitShowText(head, DEMO_REL),
    budget: gitShowText(head, BUDGET_REL),
    digest: gitShowText(head, DIGEST_REL),
    copyRecord: gitShowText(head, COPY_RECORD_REL),
    m061: gitShowText(head, M061_REL),
  });
  const chain = readTestChain(
    gitShowText(head, PACKAGE_REL),
    gitShowText(head, PROJECT_REL),
    gitShowText(head, CORPUS_REL),
  );
  const storyFiles = gitTree(head).filter(
    (file) => file.startsWith(DS_STORY_DIR) && STORY_FILE_RE.test(file),
  );
  const probes = [...storyFiles, STORY_GLOB_PROBE];
  const storyGlobMatches = chain.globs.filter((glob) => {
    const pattern = globToRegExp(glob);
    return probes.some((probe) => pattern.test(probe));
  }).length;
  const manifest = manifestAt(head);
  const ownRows = manifest.filter(
    (row) => isObject(row) && row.recording === RECORD_REL,
  ).length;
  return {
    panelSurfaces: pins.panelSurfaces,
    panelSurfaceNames: pins.panelSurfaceNames,
    writtenRouteLiterals: pins.writtenRouteLiterals,
    writtenRoutes: pins.writtenRoutes,
    loaderKeys: pins.loaderKeys,
    loaderKeyNames: pins.loaderKeyNames,
    orderedPaths: pins.orderedPaths,
    digestRows: pins.digestRows,
    copyRecordSurfaces: pins.copyRecordSurfaces,
    copyRecordSentencesCompared: pins.copyRecordSentencesCompared,
    m061Counts: pins.m061Counts,
    budget: pins.budget,
    tsconfigCheck: measureTsconfig(head, TSCONFIG_CHECK_REL),
    tsconfigApp: measureTsconfig(head, TSCONFIG_APP_REL),
    panelTestTarget: chain.panelTestTarget,
    testChain: {
      script: chain.script,
      stages: chain.stages,
      globs: chain.globs,
      storybookStages: chain.storybookStages,
      storyGlobProbes: probes,
      storyGlobMatches,
    },
    recordingsRows: manifest.length - ownRows,
  };
}

/**
 * The M078 pins this milestone re-baselines later: the one story glob and the story count the
 * Storybook suite declares and the row count the variant suite declares, each found in code and its
 * value read back from the committed text at that offset, beside each suite's sha256.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureM078Pins(head) {
  const appText = gitShowText(head, DS_STORYBOOK_APP_REL);
  const variantsText = gitShowText(head, DS_STORY_VARIANTS_REL);
  const appCode = maskStringLiterals(appText);
  const variantsCode = maskStringLiterals(variantsText);
  const globIndex = /\bEXPECTED_STORY_GLOB\b/.exec(appCode)?.index;
  const storiesIndex = /\bEXPECTED_STORIES\b/.exec(appCode)?.index;
  const rowsIndex = /\bEXPECTED_ROWS\b/.exec(variantsCode)?.index;
  assert.ok(
    globIndex !== undefined && storiesIndex !== undefined,
    `${DS_STORYBOOK_APP_REL} declares no EXPECTED_STORY_GLOB and EXPECTED_STORIES in code`,
  );
  assert.ok(
    rowsIndex !== undefined,
    `${DS_STORY_VARIANTS_REL} declares no EXPECTED_ROWS in code`,
  );
  const globLiteral = /^EXPECTED_STORY_GLOB\s*=\s*'([^']*)'/.exec(
    appText.slice(globIndex),
  );
  const storiesLiteral = /^EXPECTED_STORIES\s*=\s*(\d+)/.exec(
    appText.slice(storiesIndex),
  );
  const rowsLiteral = /^EXPECTED_ROWS\s*=\s*(\d+)/.exec(
    variantsText.slice(rowsIndex),
  );
  assert.ok(
    globLiteral !== null,
    `${DS_STORYBOOK_APP_REL} EXPECTED_STORY_GLOB is not a string literal`,
  );
  assert.ok(
    storiesLiteral !== null,
    `${DS_STORYBOOK_APP_REL} EXPECTED_STORIES is not a number literal`,
  );
  assert.ok(
    rowsLiteral !== null,
    `${DS_STORY_VARIANTS_REL} EXPECTED_ROWS is not a number literal`,
  );
  return {
    suite: DS_STORYBOOK_APP_REL,
    variantsSuite: DS_STORY_VARIANTS_REL,
    expectedStoryGlob: globLiteral[1],
    expectedStories: Number(storiesLiteral[1]),
    expectedRows: Number(rowsLiteral[1]),
    lines: {
      EXPECTED_STORY_GLOB: lineNumberAt(appText, globIndex),
      EXPECTED_STORIES: lineNumberAt(appText, storiesIndex),
      EXPECTED_ROWS: lineNumberAt(variantsText, rowsIndex),
    },
    sources: [DS_STORYBOOK_APP_REL, DS_STORY_VARIANTS_REL].map((rel) => ({
      path: rel,
      sha256: sha256(gitShowBytes(head, rel)),
    })),
  };
}

/**
 * The recordings manifest at `head`: the row this task lands, the row count beside it and every
 * record this milestone stales with the arm its own capture command carries.
 * @param {string} head
 * @returns {Record<string, any>}
 */
function measureRecordings(head) {
  const manifest = manifestAt(head);
  const ownRows = manifest.filter(
    (row) => isObject(row) && row.recording === RECORD_REL,
  ).length;
  return {
    manifest: RECORDINGS_REL,
    row: { recording: RECORD_REL, suite: SUITE_REL, arm: ARM },
    rowsAtHead: manifest.length,
    ownRowsAtHead: ownRows,
    rowsBesideOwn: manifest.length - ownRows,
    staleRecords: STALE_RECORDS.map((rel) => {
      const record = JSON.parse(gitShowText(head, rel));
      const command = String(record?.capture?.command ?? '');
      const arm = /M\d{3}_CAPTURE=1/.exec(command)?.[0] ?? null;
      return {
        record: rel,
        arm,
        manifestRow: manifest.some(
          (row) => isObject(row) && row.recording === rel,
        ),
      };
    }),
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
        'the record is read back by its unarmed run, which re-derives every invariant field from the tree at capture.head and asserts this record is exactly that derivation while writing nothing; its head is held to capture.head rather than HEAD: the record states the commit it was captured at, and a later checkout compares the derivation against the tree at capture.head rather than against its own head, so a later task that lands the showcase stories, the Storybook configuration or a recordings row moves nothing in this baseline; the one reading taken from the working tree is the absence of node_modules/@storybook, because node_modules is not committed and the absence is the invariant',
    },
    storybook: options.storybook ?? measureStorybook(head),
    pin: options.pin ?? measurePin(head),
    designSystem: options.designSystem ?? measureDesignSystem(head),
    surfaces: options.surfaces ?? measureSurfaces(head),
    recordedFacts: options.recordedFacts ?? measureRecordedFacts(head),
    panelPins: options.panelPins ?? measurePanelPins(head),
    m078Pins: options.m078Pins ?? measureM078Pins(head),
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
  describe('the showcase-stories baseline and pins, armed', () => {
    it('M080_CAPTURE=1 re-derives, writes only what moved, and a second armed run changes no byte', (t) => {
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

describe('the showcase-stories baseline record', () => {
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

  it('the Storybook configuration pair is carried with its lines, bytes, sha256, one glob and no framework or addon', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(
      record.storybook,
      derived.storybook,
      `${RECORD_REL} storybook`,
    );
    const { main, preview, stylesheets } = record.storybook;
    assert.equal(main.path, STORYBOOK_MAIN_REL);
    assert.equal(
      main.lines,
      6,
      `${RECORD_REL} storybook.main.lines is ${String(main.lines)}, where ${STORYBOOK_MAIN_REL} is 6 lines`,
    );
    assert.equal(
      main.bytes,
      355,
      `${RECORD_REL} storybook.main.bytes is ${String(main.bytes)}, where ${STORYBOOK_MAIN_REL} is 355 bytes`,
    );
    assert.match(main.sha256, /^[0-9a-f]{64}$/);
    assert.deepEqual(
      main.stories,
      ['../apps/angular-ai-devtools/src/ds/*.stories.ts'],
      `${RECORD_REL} storybook.main.stories is ${JSON.stringify(main.stories)}, where the configuration carries one glob list with the one design-system glob`,
    );
    assert.equal(
      main.framework,
      false,
      `${RECORD_REL} storybook.main.framework is ${JSON.stringify(main.framework)}, where the configuration declares no framework`,
    );
    assert.equal(
      main.addons,
      false,
      `${RECORD_REL} storybook.main.addons is ${JSON.stringify(main.addons)}, where the configuration declares no addons`,
    );
    assert.equal(preview.path, STORYBOOK_PREVIEW_REL);
    assert.equal(
      preview.lines,
      5,
      `${RECORD_REL} storybook.preview.lines is ${String(preview.lines)}, where ${STORYBOOK_PREVIEW_REL} is 5 lines`,
    );
    assert.equal(
      preview.bytes,
      249,
      `${RECORD_REL} storybook.preview.bytes is ${String(preview.bytes)}, where ${STORYBOOK_PREVIEW_REL} is 249 bytes`,
    );
    assert.match(preview.sha256, /^[0-9a-f]{64}$/);
    assert.equal(
      stylesheets.length,
      1,
      `${RECORD_REL} storybook.stylesheets carries ${String(stylesheets.length)} path(s), where the pair names one stylesheet`,
    );
    assert.deepEqual(
      stylesheets,
      ['../apps/angular-ai-devtools/src/styles.css'],
      `${RECORD_REL} storybook.stylesheets is ${JSON.stringify(stylesheets)}, where preview names the token stylesheet as the pair spells it`,
    );
    const mainAlone = readStorybookConfig(
      gitShowText(head, STORYBOOK_MAIN_REL),
      'export default {};',
    );
    assert.deepEqual(
      mainAlone.stylesheets,
      [],
      `the main configuration names a stylesheet (${JSON.stringify(mainAlone.stylesheets)}), where only preview names one`,
    );
    t.diagnostic(
      `storybook: ${STORYBOOK_MAIN_REL} ${String(main.lines)} lines ${String(main.bytes)} bytes sha256 ${main.sha256.slice(0, 12)}, ${STORYBOOK_PREVIEW_REL} ${String(preview.lines)} lines ${String(preview.bytes)} bytes sha256 ${preview.sha256.slice(0, 12)}, stories ${JSON.stringify(main.stories)}, framework ${String(main.framework)}, addons ${String(main.addons)}, stylesheets ${JSON.stringify(stylesheets)}`,
    );
  });

  it('the pin names @storybook/angular 11.0.6 in both manifests with its locked entry and nothing installed', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(record.pin, derived.pin, `${RECORD_REL} pin`);
    const pin = record.pin;
    assert.equal(pin.name, STORYBOOK_PACKAGE);
    assert.equal(pin.version, STORYBOOK_VERSION);
    assert.equal(pin.packageJson.file, PACKAGE_REL);
    assert.equal(
      pin.packageJson.line,
      42,
      `${RECORD_REL} pin.packageJson.line is ${String(pin.packageJson.line)}, where ${PACKAGE_REL} declares the pin on line 42`,
    );
    assert.equal(
      pin.packageJson.range,
      STORYBOOK_VERSION,
      `${RECORD_REL} pin.packageJson.range is ${JSON.stringify(pin.packageJson.range)}`,
    );
    assert.match(pin.packageJson.lineText, /@storybook\/angular/);
    assert.equal(pin.packageLock.file, PACKAGE_LOCK_REL);
    assert.equal(
      pin.packageLock.rootLine,
      34,
      `${RECORD_REL} pin.packageLock.rootLine is ${String(pin.packageLock.rootLine)}, where ${PACKAGE_LOCK_REL} declares the root pin on line 34`,
    );
    assert.equal(pin.packageLock.rootRange, STORYBOOK_VERSION);
    assert.equal(
      pin.packageLock.lockedPath,
      `node_modules/${STORYBOOK_PACKAGE}`,
    );
    assert.equal(
      pin.packageLock.lockedVersion,
      STORYBOOK_VERSION,
      `${RECORD_REL} pin.packageLock.lockedVersion is ${JSON.stringify(pin.packageLock.lockedVersion)}`,
    );
    assert.equal(
      pin.packageLock.lockedLines,
      '8904-8907',
      `${RECORD_REL} pin.packageLock.lockedLines is ${JSON.stringify(pin.packageLock.lockedLines)}, where the locked entry stands at 8904-8907`,
    );
    assert.equal(pin.installed.path, STORYBOOK_NODE_MODULES);
    assert.equal(
      pin.installed.present,
      false,
      `${RECORD_REL} pin.installed.present is ${JSON.stringify(pin.installed.present)}, where no Storybook package is installed`,
    );
    t.diagnostic(
      `pin: ${STORYBOOK_PACKAGE} ${pin.packageJson.range} at ${PACKAGE_REL}:${String(pin.packageJson.line)} and ${PACKAGE_LOCK_REL}:${String(pin.packageLock.rootLine)}, locked ${pin.packageLock.lockedVersion} at :${pin.packageLock.lockedLines}, ${STORYBOOK_NODE_MODULES} present ${String(pin.installed.present)}`,
    );
  });

  it('the design system is five rows beside the five story files with their bytes and sha256', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(
      record.designSystem,
      derived.designSystem,
      `${RECORD_REL} designSystem`,
    );
    const designSystem = record.designSystem;
    assert.equal(designSystem.declaration.path, DS_DECL_REL);
    assert.equal(designSystem.declaration.lines, 59);
    assert.match(designSystem.declaration.sha256, /^[0-9a-f]{64}$/);
    assert.equal(
      designSystem.rowCount,
      5,
      `${RECORD_REL} designSystem.rowCount is ${String(designSystem.rowCount)}, where DS_COMPONENTS carries five rows`,
    );
    assert.equal(designSystem.rows.length, 5);
    const expectedRows = readDsInventory(gitShowText(head, DS_DECL_REL)).rows;
    assert.deepEqual(
      designSystem.rows,
      expectedRows,
      `${RECORD_REL} designSystem.rows is not the five rows DS_COMPONENTS declares`,
    );
    assert.deepEqual(
      designSystem.storyFiles,
      [
        'apps/angular-ai-devtools/src/ds/answer-block.stories.ts',
        'apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts',
        'apps/angular-ai-devtools/src/ds/shell.stories.ts',
        'apps/angular-ai-devtools/src/ds/toast.stories.ts',
        'apps/angular-ai-devtools/src/ds/tooltip.stories.ts',
      ],
      `${RECORD_REL} designSystem.storyFiles is ${JSON.stringify(designSystem.storyFiles)}`,
    );
    assert.equal(
      designSystem.stories.length,
      5,
      `${RECORD_REL} designSystem.stories carries ${String(designSystem.stories.length)} row(s), where the design system ships five story files`,
    );
    const storiesByPath = new Map(
      designSystem.stories.map((row) => [row.path, row]),
    );
    for (const [index, row] of designSystem.stories.entries()) {
      const inventoryRow = expectedRows.find(
        (entry) => entry.story === row.path,
      );
      assert.ok(
        inventoryRow,
        `${RECORD_REL} designSystem.stories[${String(index)}].path is ${JSON.stringify(row.path)}, which DS_COMPONENTS names no row for`,
      );
      const bytes = gitShowBytes(head, row.path);
      assert.equal(
        row.bytes,
        bytes.length,
        `designSystem.stories[${String(index)}].bytes is ${String(row.bytes)}, where ${row.path} is ${String(bytes.length)} bytes`,
      );
      assert.equal(
        row.sha256,
        sha256(bytes),
        `designSystem.stories[${String(index)}].sha256 is not the sha256 of ${row.path}`,
      );
      assert.equal(
        row.importName,
        inventoryRow.component,
        `designSystem.stories[${String(index)}].importName is ${JSON.stringify(row.importName)}, where the row's component is ${inventoryRow.component}`,
      );
      assert.equal(
        row.storyPath,
        row.path,
        `designSystem.stories[${String(index)}].storyPath is ${JSON.stringify(row.storyPath)}, where the file names itself ${row.path}`,
      );
      assert.ok(
        row.variantCount >= 1 && row.variantNames.length === row.variantCount,
        `designSystem.stories[${String(index)}] carries ${String(row.variantCount)} variant(s) beside ${String(row.variantNames.length)} name(s)`,
      );
      assert.ok(
        row.args !== null,
        `designSystem.stories[${String(index)}] carries no meta args`,
      );
    }
    assert.deepEqual(
      [...storiesByPath.keys()].sort(),
      [...designSystem.storyFiles].sort(),
      `${RECORD_REL} designSystem.stories does not cover the five committed story files`,
    );
    assert.equal(
      designSystem.stories.reduce((sum, row) => sum + row.variantCount, 0) > 5,
      true,
      'the five story files carry more than five variants together, or the variant reading proved nothing',
    );
    t.diagnostic(
      `designSystem: ${DS_DECL_REL} ${String(designSystem.declaration.lines)} lines ${String(designSystem.declaration.bytes)} bytes, ${String(designSystem.rowCount)} rows, ${String(designSystem.stories.length)} story files carrying ${String(designSystem.stories.reduce((sum, row) => sum + row.variantCount, 0))} variants`,
    );
  });

  it('the six explainer surfaces carry their class, selector, source sha256, route and recorded fact', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(record.surfaces, derived.surfaces, `${RECORD_REL} surfaces`);
    assert.equal(
      record.surfaces.length,
      6,
      `${RECORD_REL} carries ${String(record.surfaces.length)} surface rows, where the panel hosts six explainer surfaces and no seventh`,
    );
    const expected = [
      {
        surface: 'n1-update-cause',
        component: 'N1UpdateCauseComponent',
        selector: 'app-n1-update-cause',
        source: 'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts',
        route: '',
        fact: 'cycle',
      },
      {
        surface: 'n2-signal-provenance',
        component: 'N2SignalProvenanceComponent',
        selector: 'app-n2-signal-provenance',
        source:
          'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts',
        route: 'signal-provenance',
        fact: 'cycle',
      },
      {
        surface: 'n3-di-doctor',
        component: 'N3DiDoctorComponent',
        selector: 'app-n3-di-doctor',
        source: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
        route: 'di-doctor',
        fact: 'diPath',
      },
      {
        surface: 'error-explainer',
        component: 'ErrorExplainerComponent',
        selector: 'app-error-explainer',
        source: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
        route: 'error-explainer',
        fact: 'error',
      },
      {
        surface: 'interop',
        component: 'InteropComponent',
        selector: 'app-interop',
        source: 'apps/angular-ai-devtools/src/app/interop.component.ts',
        route: 'interop',
        fact: 'graph',
      },
      {
        surface: 'stale-view',
        component: 'StaleViewComponent',
        selector: 'app-stale-view',
        source: 'apps/angular-ai-devtools/src/app/stale-view.component.ts',
        route: 'stale-view',
        fact: 'finding',
      },
    ];
    assert.deepEqual(
      record.surfaces.map((row) => row.surface),
      expected.map((row) => row.surface),
      'the six surface names are not the measured six in the table order the recorded suite declares',
    );
    for (const [index, row] of record.surfaces.entries()) {
      const want = expected[index];
      for (const field of [
        'surface',
        'component',
        'selector',
        'source',
        'route',
        'fact',
      ]) {
        assert.equal(
          row[field],
          want[field],
          `${RECORD_REL} surfaces[${String(index)}].${field} is ${JSON.stringify(row[field])}, where the tree carries ${JSON.stringify(want[field])}`,
        );
      }
      assert.equal(
        row.sha256,
        sha256(gitShowBytes(head, row.source)),
        `${RECORD_REL} surfaces[${String(index)}].sha256 is not the sha256 of ${row.source}`,
      );
      assert.match(row.sha256, /^[0-9a-f]{64}$/);
    }
    assert.equal(
      new Set(record.surfaces.map((row) => row.sha256)).size,
      6,
      'the six surface rows must name six distinct source files',
    );
    assert.equal(
      new Set(record.surfaces.map((row) => row.selector)).size,
      6,
      'the six surface rows must carry six distinct selectors',
    );
    t.diagnostic(
      `surfaces: ${record.surfaces.map((row) => `${row.surface} (${row.selector}, route ${JSON.stringify(row.route)}, fact ${row.fact})`).join(', ')}`,
    );
  });

  it('the recorded facts are the six fixtures the spec drives beside the FACTS keys naming none of the six', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(
      record.recordedFacts,
      derived.recordedFacts,
      `${RECORD_REL} recordedFacts`,
    );
    const facts = record.recordedFacts;
    assert.equal(facts.source, SPEC_REL);
    assert.equal(
      facts.answer,
      'The answer the record was taken with.',
      `${RECORD_REL} recordedFacts.answer is ${JSON.stringify(facts.answer)}`,
    );
    assert.deepEqual(
      facts.error,
      {
        code: 'NG0100',
        message: 'expression changed after it was checked',
        component: 'CartComponent',
        timestamp: 1,
      },
      `${RECORD_REL} recordedFacts.error is not the captured NG0100 error the spec sets`,
    );
    assert.deepEqual(
      facts.graph,
      { nodes: [{ id: 'node-1', label: 'toSignal.source' }], edges: [] },
      `${RECORD_REL} recordedFacts.graph is not the node-1 graph the spec hands the interop service`,
    );
    assert.deepEqual(
      facts.finding,
      {
        nodeLabel: 'cart',
        field: 'total',
        component: 'CartComponent',
        pattern: 'direct write in subscribe callback',
      },
      `${RECORD_REL} recordedFacts.finding is not the cart/total finding the spec sets`,
    );
    assert.equal(facts.cycle.cycleId, 1);
    assert.equal(facts.cycle.startedAt, 0);
    assert.deepEqual(facts.cycle.trigger, {
      kind: 'output',
      listenerName: 'click',
    });
    assert.equal(
      facts.cycle.checks.length,
      1,
      `${RECORD_REL} recordedFacts.cycle.checks carries ${String(facts.cycle.checks.length)} check(s), where the AppCounter cycle is one`,
    );
    const check = facts.cycle.checks[0];
    assert.equal(check.componentName, 'AppCounter');
    assert.equal(check.className, 'AppCounter');
    assert.equal(check.changeDetection, 0);
    assert.deepEqual(check.graph, {
      nodes: [
        { id: 1, kind: 'template', label: 'AppCounter template' },
        { id: 2, kind: 'signal', label: 'count' },
      ],
      edges: [{ consumer: 1, producer: 2 }],
    });
    assert.deepEqual(check.changedNodeIds, ['2']);
    assert.equal(facts.diPath.component, 'CartComponent');
    assert.equal(facts.diPath.available, true);
    assert.equal(
      facts.diPath.path.length,
      2,
      `${RECORD_REL} recordedFacts.diPath.path carries ${String(facts.diPath.path.length)} injector row(s), where the CartComponent path is two`,
    );
    assert.deepEqual(facts.diPath.path[0].metadata, {
      source: 'ElementInjector',
      type: 'element',
    });
    assert.deepEqual(facts.diPath.path[0].providers, [
      { token: 'CartService', isViewProvider: false, provider: null },
    ]);
    assert.deepEqual(facts.diPath.path[1].metadata, {
      source: 'EnvironmentInjector',
      type: 'environment',
    });
    assert.equal(facts.facts.file, DEMO_REL);
    assert.equal(
      facts.facts.line,
      81,
      `${RECORD_REL} recordedFacts.facts.line is ${String(facts.facts.line)}, where ${DEMO_REL} exports FACTS on line 81`,
    );
    assert.equal(
      facts.facts.count,
      facts.facts.keys.length,
      `${RECORD_REL} recordedFacts.facts.count is ${String(facts.facts.count)} beside ${String(facts.facts.keys.length)} key(s)`,
    );
    assert.equal(
      facts.facts.count,
      24,
      `${RECORD_REL} recordedFacts.facts.count is ${String(facts.facts.count)}, where the FACTS map ${DEMO_REL} exports at line 81 carries 24 keys at this head`,
    );
    assert.equal(new Set(facts.facts.keys).size, facts.facts.count);
    assert.equal(
      facts.facts.namedCount,
      0,
      `${RECORD_REL} recordedFacts.facts.namedCount is ${String(facts.facts.namedCount)}, where FACTS names none of the six surfaces`,
    );
    assert.deepEqual(facts.facts.namedSurfaces, []);
    for (const surface of record.surfaces) {
      assert.equal(
        facts.facts.keys.includes(surface.surface),
        false,
        `${RECORD_REL} recordedFacts.facts.keys names ${surface.surface}, where FACTS names none of the six`,
      );
    }
    assert.equal(facts.mirror.path, M070_REL);
    assert.equal(
      facts.mirror.surfaceCount,
      6,
      `${RECORD_REL} recordedFacts.mirror.surfaceCount is ${String(facts.mirror.surfaceCount)}, where ${M070_REL} mirrors the six poses row for row`,
    );
    assert.deepEqual(
      facts.mirror.surfaces,
      record.surfaces.map((row) => row.surface),
      `${RECORD_REL} recordedFacts.mirror.surfaces is not the six surfaces the recorded suite declares`,
    );
    assert.deepEqual(facts.mirror.statedCounts, { surfaces: 6, sites: 9 });
    assert.equal(
      facts.sources.length,
      3,
      `${RECORD_REL} recordedFacts.sources carries ${String(facts.sources.length)} row(s), where the reading rests on three texts`,
    );
    assert.deepEqual(
      facts.sources.map((row) => row.path),
      [SPEC_REL, M070_REL, ANSWER_SHAPE_REL],
      `${RECORD_REL} recordedFacts.sources is ${JSON.stringify(facts.sources.map((row) => row.path))}`,
    );
    for (const row of facts.sources) {
      assert.equal(
        row.sha256,
        sha256(gitShowBytes(head, row.path)),
        `recordedFacts.sources ${row.path} sha256 is not the sha256 of that file`,
      );
    }
    t.diagnostic(
      `recordedFacts: answer ${JSON.stringify(facts.answer)}, cycle AppCounter changeDetection ${String(check.changeDetection)}, diPath ${facts.diPath.component} with ${String(facts.diPath.path[0].providers.length)} provider, error ${facts.error.code}, graph ${facts.graph.nodes[0].id}, finding ${facts.finding.nodeLabel}/${facts.finding.field}, FACTS ${String(facts.facts.count)} keys naming ${String(facts.facts.namedCount)} of the six, mirror ${M070_REL} ${String(facts.mirror.surfaceCount)} surfaces and ${String(facts.mirror.siteCount)} sites`,
    );
  });

  it('the panel pins are re-measured from the tree at capture.head, constants and globs included', (t) => {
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
      40,
      `${RECORD_REL} panelPins.panelSurfaces is ${String(pins.panelSurfaces)}, where PANEL_SURFACES carries 40 names`,
    );
    assert.equal(pins.panelSurfaceNames.length, 40);
    assert.deepEqual(
      pins.panelSurfaceNames.slice(0, 3),
      ['after-render', 'sanitizer', 'redirect'],
      `${RECORD_REL} panelPins.panelSurfaceNames does not start with the three names PANEL_SURFACES declares first`,
    );
    assert.equal(
      pins.writtenRouteLiterals,
      10,
      `${RECORD_REL} panelPins.writtenRouteLiterals is ${String(pins.writtenRouteLiterals)}, where the route table writes 10 path literals`,
    );
    assert.equal(
      new Set(pins.writtenRoutes).size,
      10,
      `${RECORD_REL} panelPins.writtenRoutes names ${String(new Set(pins.writtenRoutes).size)} distinct route(s) where the route table writes 10`,
    );
    for (const surface of record.surfaces) {
      assert.ok(
        pins.writtenRoutes.includes(surface.route),
        `${RECORD_REL} panelPins.writtenRoutes carries no route ${JSON.stringify(surface.route)} for ${surface.surface}`,
      );
    }
    assert.deepEqual(
      pins.writtenRoutes.slice(6),
      ['chat', 'picker', 'image-budget', 'story-explain'],
      `${RECORD_REL} panelPins.writtenRoutes is ${JSON.stringify(pins.writtenRoutes)}, whose last four are not the four routes beyond the six explainer surfaces`,
    );
    assert.equal(
      pins.loaderKeys,
      40,
      `${RECORD_REL} panelPins.loaderKeys is ${String(pins.loaderKeys)}, where LOADERS carries 40 keys`,
    );
    assert.equal(pins.loaderKeyNames.length, 40);
    assert.equal(
      pins.orderedPaths,
      50,
      `${RECORD_REL} panelPins.orderedPaths is ${String(pins.orderedPaths)}, where the 40 surfaces beside the 10 written routes are 50`,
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
    assert.equal(
      pins.copyRecordSurfaces,
      31,
      `${RECORD_REL} panelPins.copyRecordSurfaces is ${String(pins.copyRecordSurfaces)}, where the copy record carries 31 surfaces`,
    );
    assert.equal(
      pins.copyRecordSentencesCompared,
      213,
      `${RECORD_REL} panelPins.copyRecordSentencesCompared is ${String(pins.copyRecordSentencesCompared)}, where the copy record compares 213 sentences`,
    );
    assert.deepEqual(
      pins.m061Counts,
      {
        panelSurfaces: 40,
        loaderKeys: 40,
        orderedPaths: 50,
        digestRows: 204,
        copyRecordSurfaces: 31,
        copyRecordSentencesCompared: 213,
      },
      `${RECORD_REL} panelPins.m061Counts is not the counts block ${M061_REL} carries`,
    );
    assert.deepEqual(pins.budget.expectedInitialBudget, {
      maximumWarning: '520kb',
      maximumError: '1mb',
    });
    assert.equal(
      pins.budget.preMilestoneInitialKb,
      535.44,
      `${RECORD_REL} panelPins.budget.preMilestoneInitialKb is ${String(pins.budget.preMilestoneInitialKb)}, where PRE_MILESTONE_INITIAL_KB is 535.44`,
    );
    assert.equal(
      pins.budget.milestoneBudgetMove.milestone,
      'M079',
      `${RECORD_REL} panelPins.budget.milestoneBudgetMove.milestone is ${JSON.stringify(pins.budget.milestoneBudgetMove.milestone)}, where the declared move is M079`,
    );
    assert.equal(
      pins.budget.milestoneBudgetMove.costKb,
      75.95,
      `${RECORD_REL} panelPins.budget.milestoneBudgetMove.costKb is ${String(pins.budget.milestoneBudgetMove.costKb)}, where the declared cost is 75.95`,
    );
    assert.equal(
      pins.budget.milestoneBudgetMove.ceilingKb,
      611.39,
      `${RECORD_REL} panelPins.budget.milestoneBudgetMove.ceilingKb is ${String(pins.budget.milestoneBudgetMove.ceilingKb)}, where 535.44 + 75.95 is 611.39`,
    );
    assert.equal(
      pins.budget.milestoneBudgetMove.ceilingKb,
      Math.round(
        (pins.budget.preMilestoneInitialKb +
          pins.budget.milestoneBudgetMove.costKb) *
          100,
      ) / 100,
      'the bundle ceiling is not the baseline plus the declared move',
    );
    assert.deepEqual(pins.tsconfigCheck, {
      path: TSCONFIG_CHECK_REL,
      include: ['src/**/*.ts', 'src/**/*.d.ts'],
      exclude: ['src/**/*.node.test.ts', 'src/**/*.node.spec.ts'],
    });
    assert.deepEqual(pins.tsconfigApp, {
      path: TSCONFIG_APP_REL,
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.spec.ts', 'src/**/*.test.ts'],
    });
    assert.deepEqual(
      pins.panelTestTarget,
      { include: ['**/*.spec.ts'], exclude: ['**/*.node.test.ts'] },
      `${RECORD_REL} panelPins.panelTestTarget is not the panel test target's own lists`,
    );
    assert.equal(pins.testChain.script, 'test');
    assert.equal(
      pins.testChain.stages.length,
      5,
      `${RECORD_REL} panelPins.testChain.stages carries ${String(pins.testChain.stages.length)} stage(s), where package.json declares five`,
    );
    assert.deepEqual(
      pins.testChain.globs,
      [
        'scripts/**/*.test.mjs',
        'extension/**/*.test.mjs',
        'src/**/*.test.ts',
        'src/**/*.spec.ts',
        '.commandcode/skills/**/*.test.mjs',
        'tests/held-out/**/*.test.mjs',
      ],
      `${RECORD_REL} panelPins.testChain.globs is ${JSON.stringify(pins.testChain.globs)}`,
    );
    assert.equal(
      pins.testChain.storyGlobMatches,
      0,
      `${RECORD_REL} panelPins.testChain.storyGlobMatches is ${String(pins.testChain.storyGlobMatches)}, where no chain glob matches a .stories.ts file`,
    );
    assert.deepEqual(
      pins.testChain.storybookStages,
      [],
      `${RECORD_REL} panelPins.testChain.storybookStages is ${JSON.stringify(pins.testChain.storybookStages)}, where no chain stage runs a Storybook test runner`,
    );
    assert.deepEqual(
      pins.testChain.storyGlobProbes.slice(-1),
      [STORY_GLOB_PROBE],
      `${RECORD_REL} panelPins.testChain.storyGlobProbes does not end with the fixed probe path`,
    );
    assert.equal(pins.testChain.storyGlobProbes.length, 6);
    assert.equal(
      pins.recordingsRows,
      40,
      `${RECORD_REL} panelPins.recordingsRows is ${String(pins.recordingsRows)}, where ${RECORDINGS_REL} carries 40 rows beside this record's own row at capture.head`,
    );
    t.diagnostic(
      `panelPins: ${String(pins.panelSurfaces)}/${String(pins.loaderKeys)}/${String(pins.writtenRouteLiterals)}/${String(pins.orderedPaths)}/${String(pins.digestRows)}/${String(pins.copyRecordSurfaces)}/${String(pins.copyRecordSentencesCompared)}, budget ${pins.budget.expectedInitialBudget.maximumWarning}/${pins.budget.expectedInitialBudget.maximumError} baseline ${String(pins.budget.preMilestoneInitialKb)} kB move ${pins.budget.milestoneBudgetMove.milestone} ${String(pins.budget.milestoneBudgetMove.costKb)} kB ceiling ${String(pins.budget.milestoneBudgetMove.ceilingKb)} kB, test chain ${String(pins.testChain.stages.length)} stages and ${String(pins.testChain.globs.length)} globs with ${String(pins.testChain.storyGlobMatches)} story matches, ${String(pins.recordingsRows)} recordings rows beside this record's own`,
    );
  });

  it('the M078 pins and the records this milestone stales are carried with their arms', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const derived = derive(head);
    assertMatches(record.m078Pins, derived.m078Pins, `${RECORD_REL} m078Pins`);
    assertMatches(
      record.recordings,
      derived.recordings,
      `${RECORD_REL} recordings`,
    );
    const pins = record.m078Pins;
    assert.equal(pins.suite, DS_STORYBOOK_APP_REL);
    assert.equal(pins.variantsSuite, DS_STORY_VARIANTS_REL);
    assert.equal(
      pins.expectedStoryGlob,
      '../apps/angular-ai-devtools/src/ds/*.stories.ts',
      `${RECORD_REL} m078Pins.expectedStoryGlob is ${JSON.stringify(pins.expectedStoryGlob)}`,
    );
    assert.equal(
      pins.expectedStories,
      5,
      `${RECORD_REL} m078Pins.expectedStories is ${String(pins.expectedStories)}, where ${DS_STORYBOOK_APP_REL} pins five stories`,
    );
    assert.equal(
      pins.expectedRows,
      5,
      `${RECORD_REL} m078Pins.expectedRows is ${String(pins.expectedRows)}, where ${DS_STORY_VARIANTS_REL} pins five rows`,
    );
    assert.equal(pins.lines.EXPECTED_STORY_GLOB, 58);
    assert.equal(pins.lines.EXPECTED_STORIES, 59);
    assert.equal(pins.lines.EXPECTED_ROWS, 49);
    for (const row of pins.sources) {
      assert.equal(
        row.sha256,
        sha256(gitShowBytes(head, row.path)),
        `m078Pins.sources ${row.path} sha256 is not the sha256 of that file`,
      );
    }
    const recordings = record.recordings;
    assert.equal(recordings.manifest, RECORDINGS_REL);
    assert.deepEqual(recordings.row, {
      recording: RECORD_REL,
      suite: SUITE_REL,
      arm: ARM,
    });
    assert.equal(recordings.rowsAtHead, 40);
    assert.equal(
      recordings.ownRowsAtHead,
      0,
      `${RECORD_REL} recordings.ownRowsAtHead is ${String(recordings.ownRowsAtHead)}, where no row for this record stood at capture.head`,
    );
    assert.equal(recordings.rowsBesideOwn, 40);
    assert.equal(
      record.panelPins.recordingsRows,
      recordings.rowsBesideOwn,
      `${RECORD_REL} panelPins.recordingsRows is not the rows ${RECORDINGS_REL} carries beside this record's own row`,
    );
    assert.deepEqual(
      recordings.staleRecords.map((row) => row.record),
      STALE_RECORDS,
      `${RECORD_REL} recordings.staleRecords is ${JSON.stringify(recordings.staleRecords.map((row) => row.record))}`,
    );
    for (const row of recordings.staleRecords) {
      assert.match(
        String(row.arm),
        /^M\d{3}_CAPTURE=1$/,
        `${RECORD_REL} recordings.staleRecords ${row.record} carries arm ${JSON.stringify(row.arm)}, where its own capture command names none`,
      );
      assert.equal(
        row.manifestRow,
        true,
        `${RECORD_REL} recordings.staleRecords ${row.record} is not declared in ${RECORDINGS_REL} at capture.head`,
      );
    }
    t.diagnostic(
      `m078Pins: glob ${pins.expectedStoryGlob} at :${String(pins.lines.EXPECTED_STORY_GLOB)}, ${String(pins.expectedStories)} stories at :${String(pins.lines.EXPECTED_STORIES)}, ${String(pins.expectedRows)} rows at :${String(pins.lines.EXPECTED_ROWS)}; staleRecords ${recordings.staleRecords.map((row) => `${row.record.split('/').pop()}=${String(row.arm)}`).join(', ')}`,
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
    const headManifest = manifestAt(record.capture.head);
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
    assert.deepEqual(
      addedAfterHead.map((entry) => entry.recording).sort(),
      [
        RECORD_REL,
        'research/raw/m080-verdict-claims.json',
        'research/raw/m081-defer-payload-cost-inputs.json',
        'research/raw/m081-defer-payload-record.json',
        'research/raw/m081-verdict-claims.json',
        'research/raw/m082-trigger-payoff-inputs.json',
        'research/raw/m082-trigger-payoff-record.json',
        'research/raw/m082-verdict-claims.json',
      ].sort(),
      `${RECORDINGS_REL} adds ${JSON.stringify(addedAfterHead.map((entry) => entry.recording))} after capture.head, where only this record's own row, the m080-verdict-claims row, the three M081 rows, the m082-trigger-payoff-inputs row M082 T001 landed, the m082-trigger-payoff-record row M082 T002 landed and the m082-verdict-claims census row M082 T008 landed belong there`,
    );
    assert.equal(
      manifest.length - rows.length,
      headManifest.length + 7,
      `${RECORDINGS_REL} carries ${String(manifest.length - rows.length)} row(s) beside this record's own, where ${RECORDINGS_REL} at capture.head carried ${String(headManifest.length)} and seven rows landed after it (this record's own row, research/raw/m080-verdict-claims.json, the three M081 rows, research/raw/m082-trigger-payoff-inputs.json, research/raw/m082-trigger-payoff-record.json and research/raw/m082-verdict-claims.json)`,
    );
    const gate = readWorking(GATE_REL);
    assert.ok(
      gate.includes(`'${SUITE_REL}':`),
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}`,
    );
    assert.ok(
      gate.indexOf(`'${SUITE_REL}':`) >
        gate.indexOf(
          "'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts':",
        ),
      `${GATE_REL}'s row for ${SUITE_REL} is not appended after the last earlier block, so it would move a cited line above it`,
    );
    assert.deepEqual(record.recordings.row, {
      recording: RECORD_REL,
      suite: SUITE_REL,
      arm: ARM,
    });
    assert.equal(
      record.recordings.rowsAtHead,
      headManifest.length,
      `${RECORD_REL} recordings.rowsAtHead is not the rows ${RECORDINGS_REL} carried at capture.head`,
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

// --------------------------------------------------------- the pure readers ----

/** A synthetic configuration pair for the readers' own proofs: nothing here is a checked-in file. */
const SAMPLE_MAIN = [
  '// the one Storybook configuration, as a later task writes it',
  'export default {',
  "  stories: ['../apps/angular-ai-devtools/src/ds/*.stories.ts'],",
  '};',
].join('\n');
const SAMPLE_PREVIEW = [
  '// the one preview configuration',
  "import '../apps/angular-ai-devtools/src/styles.css';",
  '',
  'export default {};',
].join('\n');
/** A synthetic design-system declaration for the inventory reader's own proof. */
const SAMPLE_DECLARATION = [
  'export const DS_COMPONENTS = [',
  '  {',
  "    component: 'WidgetComponent',",
  "    selector: 'app-widget',",
  "    source: 'apps/angular-ai-devtools/src/app/widget.component.ts',",
  "    story: 'apps/angular-ai-devtools/src/ds/widget.stories.ts',",
  '  },',
  '] as const;',
].join('\n');
/** A synthetic story file for the story reader's own proof. */
const SAMPLE_STORY = [
  '// story: apps/angular-ai-devtools/src/ds/widget.stories.ts',
  "import { WidgetComponent } from '../app/widget.component';",
  '',
  'export default {',
  "  title: 'Design System/Widget',",
  '  component: WidgetComponent,',
  "  args: { label: 'A widget' },",
  '};',
  '',
  'export const Default = { args: {} };',
  "export const Busy = { args: { label: 'A busy widget' } };",
].join('\n');

describe('the pure readers', () => {
  it('the readers module exports the eight readers and reads no file of its own', () => {
    const moduleText = readWorking(READERS_REL);
    const expected = [
      'maskStringLiterals',
      'readDsInventory',
      'readPanelPins',
      'readRecordedFacts',
      'readStory',
      'readStorybookConfig',
      'readSurfaceSpec',
      'readTestChain',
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

    const storybookA = readStorybookConfig(SAMPLE_MAIN, SAMPLE_PREVIEW);
    const storybookB = readStorybookConfig(SAMPLE_MAIN, SAMPLE_PREVIEW);
    assert.deepEqual(storybookA, storybookB);
    storybookA.stories.push('mutated');
    assert.deepEqual(
      readStorybookConfig(SAMPLE_MAIN, SAMPLE_PREVIEW).stories,
      ['../apps/angular-ai-devtools/src/ds/*.stories.ts'],
      'readStorybookConfig answered from a shared result that a caller could move',
    );

    const inventoryA = readDsInventory(SAMPLE_DECLARATION);
    const inventoryB = readDsInventory(SAMPLE_DECLARATION);
    assert.deepEqual(inventoryA, inventoryB);
    inventoryA.rows[0].selector = 'mutated';
    assert.equal(
      readDsInventory(SAMPLE_DECLARATION).rows[0].selector,
      'app-widget',
      'readDsInventory answered from a shared result that a caller could move',
    );

    const storyA = readStory(SAMPLE_STORY);
    const storyB = readStory(SAMPLE_STORY);
    assert.deepEqual(storyA, storyB);
    storyA.args.label = 'mutated';
    assert.equal(
      readStory(SAMPLE_STORY).args.label,
      'A widget',
      'readStory answered from a shared result that a caller could move',
    );

    const chainA = readTestChain(
      gitShowText(head, PACKAGE_REL),
      gitShowText(head, PROJECT_REL),
      gitShowText(head, CORPUS_REL),
    );
    const chainB = readTestChain(
      gitShowText(head, PACKAGE_REL),
      gitShowText(head, PROJECT_REL),
      gitShowText(head, CORPUS_REL),
    );
    assert.deepEqual(chainA, chainB);
    chainA.globs.push('mutated');
    assert.equal(
      readTestChain(
        gitShowText(head, PACKAGE_REL),
        gitShowText(head, PROJECT_REL),
        gitShowText(head, CORPUS_REL),
      ).globs.includes('mutated'),
      false,
      'readTestChain answered from a shared result that a caller could move',
    );

    const pinTexts = {
      routes: gitShowText(head, ROUTES_REL),
      loaders: gitShowText(head, DEMO_REL),
      budget: gitShowText(head, BUDGET_REL),
      digest: gitShowText(head, DIGEST_REL),
      copyRecord: gitShowText(head, COPY_RECORD_REL),
      m061: gitShowText(head, M061_REL),
    };
    const pinsSnapshot = clone(pinTexts);
    const pinsA = readPanelPins(pinTexts);
    const pinsB = readPanelPins(pinTexts);
    assert.deepEqual(pinsA, pinsB);
    assert.deepEqual(pinTexts, pinsSnapshot);
    pinsA.panelSurfaceNames.push('mutated');
    assert.equal(
      readPanelPins(pinTexts).panelSurfaceNames.includes('mutated'),
      false,
      'readPanelPins answered from a shared result that a caller could move',
    );

    const specText = gitShowText(head, SPEC_REL);
    const routesText = gitShowText(head, ROUTES_REL);
    const surfacesA = readSurfaceSpec(specText, routesText);
    const surfacesB = readSurfaceSpec(specText, routesText);
    assert.deepEqual(surfacesA, surfacesB);
    surfacesA.rows[0].route = 'mutated';
    assert.equal(
      readSurfaceSpec(specText, routesText).rows[0].route,
      '',
      'readSurfaceSpec answered from a shared result that a caller could move',
    );

    const demoText = gitShowText(head, DEMO_REL);
    const factsA = readRecordedFacts(specText, demoText);
    const factsB = readRecordedFacts(specText, demoText);
    assert.deepEqual(factsA, factsB);
    factsA.cycle.checks[0].graph.nodes.push('mutated');
    factsA.facts.keys.push('mutated');
    const factsC = readRecordedFacts(specText, demoText);
    assert.equal(
      factsC.cycle.checks[0].graph.nodes.includes('mutated'),
      false,
      'readRecordedFacts answered from a shared result that a caller could move',
    );
    assert.equal(
      factsC.facts.keys.includes('mutated'),
      false,
      'readRecordedFacts answered a shared key list a caller could move',
    );

    const masked = maskStringLiterals(SAMPLE_MAIN);
    assert.equal(
      masked.length,
      SAMPLE_MAIN.length,
      'maskStringLiterals answered a text of another length, so its offsets moved',
    );
    assert.equal(maskStringLiterals(SAMPLE_MAIN), masked);
    assert.ok(
      masked.includes('stories:'),
      `maskStringLiterals blanked a declaration in code: ${JSON.stringify(masked)}`,
    );
    assert.ok(
      !masked.includes('*.stories.ts'),
      `maskStringLiterals left a quoted value readable: ${JSON.stringify(masked)}`,
    );
  });

  it('every reader refuses an empty or comment-only search space by name', () => {
    const commentOnly = '// only a comment\n/* and a block comment */\n';
    const head = recorded().capture.head;
    const routesText = gitShowText(head, ROUTES_REL);

    assert.throws(
      () => maskStringLiterals(42),
      /maskStringLiterals\(text\): expected the text to read as a string/,
    );
    assert.equal(
      maskStringLiterals(commentOnly).trim(),
      '',
      'maskStringLiterals left a comment readable, so a comment-only text would not be refused as one',
    );
    assert.throws(
      () => readStorybookConfig('', SAMPLE_PREVIEW),
      /readStorybookConfig\(mainText\): empty or comment-only/,
    );
    assert.throws(
      () => readStorybookConfig(commentOnly, SAMPLE_PREVIEW),
      /readStorybookConfig\(mainText\): empty or comment-only/,
    );
    assert.throws(
      () => readStorybookConfig(SAMPLE_MAIN, commentOnly),
      /readStorybookConfig\(previewText\): empty or comment-only/,
    );
    assert.throws(
      () => readDsInventory(commentOnly),
      /readDsInventory\(declarationText\): empty or comment-only/,
    );
    assert.throws(
      () => readStory(42),
      /readStory\(storyText\): expected the text to read as a string/,
    );
    assert.throws(
      () => readStory(commentOnly),
      /readStory\(storyText\): empty or comment-only/,
    );
    assert.throws(
      () => readTestChain('', gitShowText(head, PROJECT_REL)),
      /readTestChain\(packageJsonText\): empty search space/,
    );
    assert.throws(
      () => readTestChain(commentOnly, gitShowText(head, PROJECT_REL)),
      /readTestChain\(packageJsonText\): not one JSON document/,
    );
    assert.throws(
      () => readPanelPins({ routes: commentOnly }),
      /readPanelPins\(texts\)\.routes: empty or comment-only/,
    );
    assert.throws(
      () =>
        readPanelPins({
          routes: routesText,
          loaders: commentOnly,
        }),
      /readPanelPins\(texts\)\.loaders: empty or comment-only/,
    );
    assert.throws(
      () =>
        readPanelPins({
          routes: routesText,
          loaders: gitShowText(head, DEMO_REL),
          budget: commentOnly,
        }),
      /readPanelPins\(texts\)\.budget: empty or comment-only/,
    );
    assert.throws(
      () =>
        readPanelPins({
          routes: routesText,
          loaders: gitShowText(head, DEMO_REL),
          budget: gitShowText(head, BUDGET_REL),
          digest: '   ',
        }),
      /readPanelPins\(texts\)\.digest: empty search space/,
    );
    assert.throws(
      () => readSurfaceSpec(commentOnly, routesText),
      /readSurfaceSpec\(specText\): empty or comment-only/,
    );
    assert.throws(
      () => readSurfaceSpec(gitShowText(head, SPEC_REL), commentOnly),
      /readSurfaceSpec\(routesText\): empty or comment-only/,
    );
    assert.throws(
      () => readRecordedFacts(commentOnly, gitShowText(head, DEMO_REL)),
      /readRecordedFacts\(specText\): empty or comment-only/,
    );
    assert.throws(
      () => readRecordedFacts(gitShowText(head, SPEC_REL), commentOnly),
      /readRecordedFacts\(demoText\): empty or comment-only/,
    );
  });

  it('the readers distinguish a quotation inside a comment or a string literal from a declaration in code', () => {
    const head = recorded().capture.head;
    const routesText = gitShowText(head, ROUTES_REL);
    const demoText = gitShowText(head, DEMO_REL);
    const budgetText = gitShowText(head, BUDGET_REL);
    const digestText = gitShowText(head, DIGEST_REL);
    const copyRecordText = gitShowText(head, COPY_RECORD_REL);
    const m061Text = gitShowText(head, M061_REL);
    const specText = gitShowText(head, SPEC_REL);

    const baselinePins = readPanelPins({
      routes: routesText,
      loaders: demoText,
      budget: budgetText,
      digest: digestText,
      copyRecord: copyRecordText,
      m061: m061Text,
    });
    const quotedRoutes = [
      "// const PANEL_SURFACES = ['comment-fake'];",
      'const citation = "const PANEL_SURFACES = [\'string-fake\'];";',
      routesText,
    ].join('\n');
    const withQuotes = readPanelPins({
      routes: quotedRoutes,
      loaders: demoText,
      budget: budgetText,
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
    assert.throws(
      () =>
        readPanelPins({
          routes:
            'const citation = "const PANEL_SURFACES = [\'fake\'];";\n// const PANEL_SURFACES = [];\n',
          loaders: demoText,
          budget: budgetText,
          digest: digestText,
          copyRecord: copyRecordText,
          m061: m061Text,
        }),
      /no PANEL_SURFACES declaration in code/,
    );

    const quotedBudget = [
      '// export const PRE_MILESTONE_INITIAL_KB = 999;',
      'const citation = "export const PRE_MILESTONE_INITIAL_KB = 999;";',
      budgetText,
    ].join('\n');
    assert.equal(
      readPanelPins({
        routes: routesText,
        loaders: demoText,
        budget: quotedBudget,
        digest: digestText,
        copyRecord: copyRecordText,
        m061: m061Text,
      }).budget.preMilestoneInitialKb,
      baselinePins.budget.preMilestoneInitialKb,
      'a PRE_MILESTONE_INITIAL_KB quotation in a comment or a string literal was read as the declaration',
    );
    assert.throws(
      () =>
        readPanelPins({
          routes: routesText,
          loaders: demoText,
          budget:
            "const citation = \"export const PRE_MILESTONE_INITIAL_KB = 999;\";\n// export const EXPECTED_INITIAL_BUDGET = { maximumWarning: '1kb', maximumError: '2kb' };\n",
          digest: digestText,
          copyRecord: copyRecordText,
          m061: m061Text,
        }),
      /no EXPECTED_INITIAL_BUDGET declaration in code/,
    );

    const quotedMain = [
      '// export default { stories: ["../fake/*.stories.ts"] };',
      'const citation = "export default { stories: [\'../fake/*.stories.ts\'] };";',
      "export default { stories: ['../apps/angular-ai-devtools/src/ds/*.stories.ts'] };",
    ].join('\n');
    assert.deepEqual(
      readStorybookConfig(quotedMain, SAMPLE_PREVIEW).stories,
      ['../apps/angular-ai-devtools/src/ds/*.stories.ts'],
      'a story glob quoted in a comment or a string literal was read as the declaration',
    );
    assert.throws(
      () =>
        readStorybookConfig(
          'const citation = "export default { stories: [] };";\n// export default { stories: [] };\n',
          SAMPLE_PREVIEW,
        ),
      /no default export object in code/,
    );

    const quotedDeclaration = [
      "// const DS_COMPONENTS = [{ component: 'FakeComponent', selector: 'app-fake', source: 'x.ts', story: 'y.stories.ts' }];",
      'const citation = "const DS_COMPONENTS = [{ component: \'FakeComponent\' }];";',
      SAMPLE_DECLARATION,
    ].join('\n');
    const quotedInventory = readDsInventory(quotedDeclaration);
    assert.equal(
      quotedInventory.rows.length,
      1,
      'a DS_COMPONENTS quotation in a comment or a string literal was counted as a declaration',
    );
    assert.equal(quotedInventory.rows[0].component, 'WidgetComponent');
    assert.throws(
      () => readDsInventory('const citation = "const DS_COMPONENTS = [];";\n'),
      /no DS_COMPONENTS declaration in code/,
    );

    const quotedSpec = [
      "// const SURFACES = [{ surface: 'fake', file: 'x.ts', selector: 'app-fake', type: FakeComponent }];",
      'const citation = "const SURFACES = [{ surface: \'fake\' }];";',
      specText,
    ].join('\n');
    assert.equal(
      readSurfaceSpec(quotedSpec, routesText).rows.length,
      6,
      'a SURFACES quotation in a comment or a string literal was counted as a row',
    );
    assert.throws(
      () =>
        readSurfaceSpec(
          'const citation = "const SURFACES = [];";\n',
          routesText,
        ),
      /no SURFACES declaration in code/,
    );

    const quotedFacts = [
      "// const ANSWER = 'A fake answer';",
      'const citation = "const ANSWER = \'A fake answer\';";',
      specText,
    ].join('\n');
    assert.equal(
      readRecordedFacts(quotedFacts, demoText).answer,
      'The answer the record was taken with.',
      'an ANSWER quotation in a comment or a string literal was read as the declaration',
    );
    assert.throws(
      () =>
        readRecordedFacts(
          'const citation = "const ANSWER = \'fake\';";\n',
          demoText,
        ),
      /no ANSWER declaration in code/,
    );
  });

  it('readStory and readDsInventory read the five committed story files and the five rows', () => {
    const head = recorded().capture.head;
    const rows = readDsInventory(gitShowText(head, DS_DECL_REL)).rows;
    assert.equal(rows.length, 5);
    for (const row of rows) {
      const story = readStory(gitShowText(head, row.story));
      assert.equal(
        story.importName,
        row.component,
        `${row.story} imports ${JSON.stringify(story.importName)}, where the row's component is ${row.component}`,
      );
      assert.equal(
        story.storyPath,
        row.story,
        `${row.story} names itself ${JSON.stringify(story.storyPath)}`,
      );
      assert.ok(story.variants.length >= 1, `${row.story} carries no variant`);
    }
    const sample = readStory(SAMPLE_STORY);
    assert.deepEqual(sample.args, { label: 'A widget' });
    assert.deepEqual(
      sample.variants.map((variant) => variant.name),
      ['Default', 'Busy'],
    );
    assert.deepEqual(sample.variants[1].args, { label: 'A busy widget' });
    assert.throws(
      () =>
        readStory(
          "import { WidgetComponent } from '../app/widget.component';\nexport default { component: WidgetComponent };\n",
        ),
      /declares zero variants/,
    );
    assert.throws(
      () => readDsInventory('export const DS_COMPONENTS = [];'),
      /DS_COMPONENTS declares zero rows/,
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
  it('a changed selector reddens naming surfaces[0].selector and both values', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    const reported = clone(record);
    reported.surfaces[0].selector = 'app-mutant-shell';
    const failure = reddens(reported, derived, 'a changed selector');
    assert.ok(
      failure.message.includes('surfaces[0].selector'),
      `the refusal must name the field that moved; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(
        'recorded "app-mutant-shell", derived "app-n1-update-cause"',
      ),
      `the refusal must name the recorded selector and the tree's reading; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `changed-selector mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a changed Storybook reading reddens naming the file, field and both values', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'the main file line count',
        'storybook.main.lines',
        (reported) => {
          reported.storybook.main.lines = derived.storybook.main.lines + 1;
        },
      ],
      [
        'the main file byte length',
        'storybook.main.bytes',
        (reported) => {
          reported.storybook.main.bytes = derived.storybook.main.bytes + 1;
        },
      ],
      [
        'the main file sha256',
        'storybook.main.sha256',
        (reported) => {
          reported.storybook.main.sha256 = flipHash(
            derived.storybook.main.sha256,
          );
        },
      ],
      [
        'the story glob',
        'storybook.main.stories[0]',
        (reported) => {
          reported.storybook.main.stories[0] =
            '../apps/angular-ai-devtools/src/showcase/*.stories.ts';
        },
      ],
      [
        'the absence of a framework',
        'storybook.main.framework',
        (reported) => {
          reported.storybook.main.framework = true;
        },
      ],
      [
        'the absence of addons',
        'storybook.main.addons',
        (reported) => {
          reported.storybook.main.addons = true;
        },
      ],
      [
        'the preview file line count',
        'storybook.preview.lines',
        (reported) => {
          reported.storybook.preview.lines =
            derived.storybook.preview.lines + 1;
        },
      ],
      [
        'the preview file byte length',
        'storybook.preview.bytes',
        (reported) => {
          reported.storybook.preview.bytes =
            derived.storybook.preview.bytes + 1;
        },
      ],
      [
        'the preview file sha256',
        'storybook.preview.sha256',
        (reported) => {
          reported.storybook.preview.sha256 = flipHash(
            derived.storybook.preview.sha256,
          );
        },
      ],
      [
        'the stylesheet the pair names',
        'storybook.stylesheets[0]',
        (reported) => {
          reported.storybook.stylesheets[0] =
            '../apps/angular-ai-devtools/src/other.css';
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

  it('a changed pin reading reddens naming the field and both values', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'the manifest version',
        'pin.version',
        (reported) => {
          reported.pin.version = '11.0.7';
        },
      ],
      [
        'the package.json range',
        'pin.packageJson.range',
        (reported) => {
          reported.pin.packageJson.range = '^11.0.6';
        },
      ],
      [
        'the package.json line',
        'pin.packageJson.line',
        (reported) => {
          reported.pin.packageJson.line = derived.pin.packageJson.line + 1;
        },
      ],
      [
        'the lock root line',
        'pin.packageLock.rootLine',
        (reported) => {
          reported.pin.packageLock.rootLine =
            derived.pin.packageLock.rootLine + 1;
        },
      ],
      [
        'the locked version',
        'pin.packageLock.lockedVersion',
        (reported) => {
          reported.pin.packageLock.lockedVersion = '11.0.5';
        },
      ],
      [
        'the locked entry line span',
        'pin.packageLock.lockedLines',
        (reported) => {
          reported.pin.packageLock.lockedLines = '8903-8906';
        },
      ],
      [
        'the absence of an installed Storybook package',
        'pin.installed.present',
        (reported) => {
          reported.pin.installed.present = true;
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

  it('a changed design-system row, story file hash or byte length reddens naming the row', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'a story file sha256',
        'designSystem.stories[2].sha256',
        (reported) => {
          reported.designSystem.stories[2].sha256 = flipHash(
            derived.designSystem.stories[2].sha256,
          );
        },
      ],
      [
        'a story file byte length',
        'designSystem.stories[1].bytes',
        (reported) => {
          reported.designSystem.stories[1].bytes =
            derived.designSystem.stories[1].bytes + 1;
        },
      ],
      [
        'a story file import name',
        'designSystem.stories[4].importName',
        (reported) => {
          reported.designSystem.stories[4].importName = 'OtherDirective';
        },
      ],
      [
        'a story file variant list',
        'designSystem.stories[0].variantNames',
        (reported) => {
          reported.designSystem.stories[0].variantNames.push('Mutant');
        },
      ],
      [
        'the declaration sha256',
        'designSystem.declaration.sha256',
        (reported) => {
          reported.designSystem.declaration.sha256 = flipHash(
            derived.designSystem.declaration.sha256,
          );
        },
      ],
      [
        'the row count',
        'designSystem.rowCount',
        (reported) => {
          reported.designSystem.rowCount = derived.designSystem.rowCount + 1;
        },
      ],
      [
        'a declared selector',
        'designSystem.rows[0].selector',
        (reported) => {
          reported.designSystem.rows[0].selector = 'app-mutant-shell';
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

  it('a changed surface or recorded fact reddens naming the surface and field it moved', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched derivation');
    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'a surface recorded fact',
        'surfaces[2].fact',
        (reported) => {
          reported.surfaces[2].fact = 'cycle';
        },
      ],
      [
        'a surface source sha256',
        'surfaces[3].sha256',
        (reported) => {
          reported.surfaces[3].sha256 = flipHash(derived.surfaces[3].sha256);
        },
      ],
      [
        'a surface route',
        'surfaces[4].route',
        (reported) => {
          reported.surfaces[4].route = 'mutant-route';
        },
      ],
      [
        'a surface component class',
        'surfaces[5].component',
        (reported) => {
          reported.surfaces[5].component = 'MutantComponent';
        },
      ],
      [
        'the recorded answer',
        'recordedFacts.answer',
        (reported) => {
          reported.recordedFacts.answer = 'A mutant answer.';
        },
      ],
      [
        'the recorded error code',
        'recordedFacts.error.code',
        (reported) => {
          reported.recordedFacts.error.code = 'NG0101';
        },
      ],
      [
        'the recorded graph node',
        'recordedFacts.graph.nodes[0].id',
        (reported) => {
          reported.recordedFacts.graph.nodes[0].id = 'node-2';
        },
      ],
      [
        'the recorded finding field',
        'recordedFacts.finding.field',
        (reported) => {
          reported.recordedFacts.finding.field = 'subtotal';
        },
      ],
      [
        'the recorded cycle node',
        'recordedFacts.cycle.checks[0].changedNodeIds[0]',
        (reported) => {
          reported.recordedFacts.cycle.checks[0].changedNodeIds[0] = '3';
        },
      ],
      [
        'the recorded DI provider token',
        'recordedFacts.diPath.path[0].providers[0].token',
        (reported) => {
          reported.recordedFacts.diPath.path[0].providers[0].token =
            'OtherService';
        },
      ],
      [
        'the FACTS key count',
        'recordedFacts.facts.count',
        (reported) => {
          reported.recordedFacts.facts.count =
            derived.recordedFacts.facts.count + 1;
        },
      ],
      [
        'the count of the six surfaces FACTS names',
        'recordedFacts.facts.namedCount',
        (reported) => {
          reported.recordedFacts.facts.namedCount = 1;
        },
      ],
      [
        'a FACTS key',
        'recordedFacts.facts.keys[0]',
        (reported) => {
          reported.recordedFacts.facts.keys[0] = 'n1-update-cause';
        },
      ],
      [
        'the M070 mirror surface count',
        'recordedFacts.mirror.surfaceCount',
        (reported) => {
          reported.recordedFacts.mirror.surfaceCount = 7;
        },
      ],
      [
        'a recorded-fact source sha256',
        'recordedFacts.sources[0].sha256',
        (reported) => {
          reported.recordedFacts.sources[0].sha256 = flipHash(
            derived.recordedFacts.sources[0].sha256,
          );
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
      assert.notEqual(
        JSON.stringify(reportedValue),
        JSON.stringify(treeValue),
        `${what} must move`,
      );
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
        'panelPins.panelSurfaces',
        (reported) => {
          reported.panelPins.panelSurfaces =
            derived.panelPins.panelSurfaces + 1;
        },
      ],
      [
        'a panel surface name',
        'panelPins.panelSurfaceNames[0]',
        (reported) => {
          reported.panelPins.panelSurfaceNames[0] = 'mutant-surface';
        },
      ],
      [
        'written route literals',
        'panelPins.writtenRouteLiterals',
        (reported) => {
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
        'loader keys',
        'panelPins.loaderKeys',
        (reported) => {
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
        'ordered paths',
        'panelPins.orderedPaths',
        (reported) => {
          reported.panelPins.orderedPaths = derived.panelPins.orderedPaths + 1;
        },
      ],
      [
        'digest rows',
        'panelPins.digestRows',
        (reported) => {
          reported.panelPins.digestRows = derived.panelPins.digestRows + 1;
        },
      ],
      [
        'copy record surfaces',
        'panelPins.copyRecordSurfaces',
        (reported) => {
          reported.panelPins.copyRecordSurfaces =
            derived.panelPins.copyRecordSurfaces + 1;
        },
      ],
      [
        'copy record sentences compared',
        'panelPins.copyRecordSentencesCompared',
        (reported) => {
          reported.panelPins.copyRecordSentencesCompared =
            derived.panelPins.copyRecordSentencesCompared + 1;
        },
      ],
      [
        'the M061 recorded surface count',
        'panelPins.m061Counts.panelSurfaces',
        (reported) => {
          reported.panelPins.m061Counts.panelSurfaces =
            derived.panelPins.m061Counts.panelSurfaces + 1;
        },
      ],
      [
        'the expected initial budget warning',
        'panelPins.budget.expectedInitialBudget.maximumWarning',
        (reported) => {
          reported.panelPins.budget.expectedInitialBudget.maximumWarning =
            '600kb';
        },
      ],
      [
        'the expected initial budget error',
        'panelPins.budget.expectedInitialBudget.maximumError',
        (reported) => {
          reported.panelPins.budget.expectedInitialBudget.maximumError = '2mb';
        },
      ],
      [
        'the pre-milestone baseline',
        'panelPins.budget.preMilestoneInitialKb',
        (reported) => {
          reported.panelPins.budget.preMilestoneInitialKb = Number(
            (derived.panelPins.budget.preMilestoneInitialKb + 0.01).toFixed(2),
          );
        },
      ],
      [
        'the budget milestone',
        'panelPins.budget.milestoneBudgetMove.milestone',
        (reported) => {
          reported.panelPins.budget.milestoneBudgetMove.milestone = 'M080';
        },
      ],
      [
        'the budget declared move',
        'panelPins.budget.milestoneBudgetMove.costKb',
        (reported) => {
          reported.panelPins.budget.milestoneBudgetMove.costKb = Number(
            (
              derived.panelPins.budget.milestoneBudgetMove.costKb + 0.01
            ).toFixed(2),
          );
        },
      ],
      [
        'the budget ceiling',
        'panelPins.budget.milestoneBudgetMove.ceilingKb',
        (reported) => {
          reported.panelPins.budget.milestoneBudgetMove.ceilingKb = Number(
            (
              derived.panelPins.budget.milestoneBudgetMove.ceilingKb + 0.01
            ).toFixed(2),
          );
        },
      ],
      [
        'the tsconfig.check include',
        'panelPins.tsconfigCheck.include',
        (reported) => {
          reported.panelPins.tsconfigCheck.include.push('src/**/*.stories.ts');
        },
      ],
      [
        'the tsconfig.check exclude',
        'panelPins.tsconfigCheck.exclude[0]',
        (reported) => {
          reported.panelPins.tsconfigCheck.exclude[0] = 'src/**/*.stories.ts';
        },
      ],
      [
        'the tsconfig.app include',
        'panelPins.tsconfigApp.include',
        (reported) => {
          reported.panelPins.tsconfigApp.include.push('src/**/*.stories.ts');
        },
      ],
      [
        'the tsconfig.app exclude',
        'panelPins.tsconfigApp.exclude',
        (reported) => {
          reported.panelPins.tsconfigApp.exclude.push('src/**/*.stories.ts');
        },
      ],
      [
        'the panel test target include',
        'panelPins.panelTestTarget.include',
        (reported) => {
          reported.panelPins.panelTestTarget.include.push('**/*.stories.ts');
        },
      ],
      [
        'the panel test target exclude',
        'panelPins.panelTestTarget.exclude',
        (reported) => {
          reported.panelPins.panelTestTarget.exclude.push('**/*.stories.ts');
        },
      ],
      [
        'a test chain stage',
        'panelPins.testChain.stages[0]',
        (reported) => {
          reported.panelPins.testChain.stages[0] =
            'node --experimental-strip-types --test "apps/**/*.stories.ts"';
        },
      ],
      [
        'a test chain glob',
        'panelPins.testChain.globs',
        (reported) => {
          reported.panelPins.testChain.globs.push('apps/**/*.stories.ts');
        },
      ],
      [
        'the story glob match count',
        'panelPins.testChain.storyGlobMatches',
        (reported) => {
          reported.panelPins.testChain.storyGlobMatches =
            derived.panelPins.testChain.storyGlobMatches + 1;
        },
      ],
      [
        'a Storybook test runner stage',
        'panelPins.testChain.storybookStages',
        (reported) => {
          reported.panelPins.testChain.storybookStages.push(
            'npm run test:stories',
          );
        },
      ],
      [
        'the recordings rows beside this record own row',
        'panelPins.recordingsRows',
        (reported) => {
          reported.panelPins.recordingsRows =
            derived.panelPins.recordingsRows + 1;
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

  it('a mutant moving the M078 pins, a stale record arm or a recordings row reddens naming the field', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched record');
    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'the M078 story glob',
        'm078Pins.expectedStoryGlob',
        (reported) => {
          reported.m078Pins.expectedStoryGlob =
            '../apps/angular-ai-devtools/src/showcase/*.stories.ts';
        },
      ],
      [
        'the M078 story count',
        'm078Pins.expectedStories',
        (reported) => {
          reported.m078Pins.expectedStories =
            derived.m078Pins.expectedStories + 1;
        },
      ],
      [
        'the M078 row count',
        'm078Pins.expectedRows',
        (reported) => {
          reported.m078Pins.expectedRows = derived.m078Pins.expectedRows + 1;
        },
      ],
      [
        'a M078 pin source sha256',
        'm078Pins.sources[0].sha256',
        (reported) => {
          reported.m078Pins.sources[0].sha256 = flipHash(
            derived.m078Pins.sources[0].sha256,
          );
        },
      ],
      [
        'a stale record arm',
        'recordings.staleRecords[0].arm',
        (reported) => {
          reported.recordings.staleRecords[0].arm = 'M079_CAPTURE=1';
        },
      ],
      [
        'a stale record path',
        'recordings.staleRecords[1].record',
        (reported) => {
          reported.recordings.staleRecords[1].record =
            'research/raw/m078-other.json';
        },
      ],
      [
        'a stale record manifest row flag',
        'recordings.staleRecords[6].manifestRow',
        (reported) => {
          reported.recordings.staleRecords[6].manifestRow = false;
        },
      ],
      [
        'the rows the manifest carried at capture.head',
        'recordings.rowsAtHead',
        (reported) => {
          reported.recordings.rowsAtHead = derived.recordings.rowsAtHead + 1;
        },
      ],
      [
        'the rows beside this record own row',
        'recordings.rowsBesideOwn',
        (reported) => {
          reported.recordings.rowsBesideOwn =
            derived.recordings.rowsBesideOwn + 1;
        },
      ],
      [
        'this record own manifest row arm',
        'recordings.row.arm',
        (reported) => {
          reported.recordings.row.arm = 'M081_CAPTURE=1';
        },
      ],
      [
        'this record own manifest row suite',
        'recordings.row.suite',
        (reported) => {
          reported.recordings.row.suite = 'scripts/other.test.mjs';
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

  it('a reader that answers differently, mutates its input or reads a quotation reddens naming what it moved', (t) => {
    const mutatedSelector = SAMPLE_DECLARATION.replace(
      "selector: 'app-widget'",
      "selector: 'app-mutant-widget'",
    );
    assert.notEqual(mutatedSelector, SAMPLE_DECLARATION);
    const mutant = readDsInventory(mutatedSelector);
    assert.equal(
      mutant.rows[0].selector,
      'app-mutant-widget',
      'the inventory reader answered the unmutated selector, so its reading is not the text it was handed',
    );
    const difference = firstDifference(
      readDsInventory(SAMPLE_DECLARATION),
      mutant,
      '',
    );
    assert.ok(
      difference.includes('rows[0].selector'),
      `a mutant reader that answers another selector must redden naming the field; it produced ${JSON.stringify(difference)}`,
    );
    t.diagnostic(`mutant-reader refusal: ${difference}`);

    const mutatedStory = SAMPLE_STORY.replace(
      "label: 'A widget'",
      "label: 'A mutant widget'",
    );
    const storyDifference = firstDifference(
      readStory(SAMPLE_STORY),
      readStory(mutatedStory),
      '',
    );
    assert.ok(
      storyDifference.includes('args.label'),
      `a mutant story text that answers another arg must redden naming the field; it produced ${JSON.stringify(storyDifference)}`,
    );
    t.diagnostic(`mutant-story refusal: ${storyDifference}`);

    const pinTexts = {
      routes: gitShowText(recorded().capture.head, ROUTES_REL),
      loaders: gitShowText(recorded().capture.head, DEMO_REL),
      budget: gitShowText(recorded().capture.head, BUDGET_REL),
      digest: gitShowText(recorded().capture.head, DIGEST_REL),
      copyRecord: gitShowText(recorded().capture.head, COPY_RECORD_REL),
      m061: gitShowText(recorded().capture.head, M061_REL),
    };
    const snapshot = clone(pinTexts);
    readPanelPins(pinTexts);
    assert.deepEqual(
      pinTexts,
      snapshot,
      'readPanelPins wrote into the texts object it was handed',
    );
    const maskedSample = maskStringLiterals(SAMPLE_DECLARATION);
    assert.equal(
      maskStringLiterals(maskedSample),
      maskedSample,
      'maskStringLiterals is not idempotent over its own answer',
    );
    assert.ok(
      !maskedSample.includes('app-widget'),
      'maskStringLiterals left a selector readable in the masked text',
    );
  });
});
