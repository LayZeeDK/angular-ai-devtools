/**
 * The mutants that prove each criterion's check bites — M078 T005 (INTENT.md SC1-SC5; E1-E18,
 * N1-N10), re-baselined by M080 T005 (INTENT.md SC4) to the one story glob resolving to eleven
 * story files: the five design-system story files `DS_COMPONENTS` names plus the six showcase
 * story files `SHOWCASE_SURFACES` names.
 *
 * This suite imports the seven pure readers of `scripts/ds-story-readers.mjs` and reads the
 * committed declaration `apps/angular-ai-devtools/src/ds/ds-components.ts`, the showcase
 * declaration `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts`, the five DS
 * `.stories.ts` files, `.storybook/main.ts` and `.storybook/preview.ts`, `package.json`,
 * `package-lock.json`, `apps/angular-ai-devtools/project.json`,
 * `apps/angular-ai-devtools/src/app/app.routes.ts`, `scripts/panel-bundle-budget.test.mjs`,
 * `apps/angular-ai-devtools/src/main.ts`, `apps/angular-ai-devtools/src/app/app.ts`,
 * `apps/angular-ai-devtools/src/app/app.html` and the baseline
 * `research/raw/m078-ds-story-inputs.json` synchronously as static text. Nothing is built, no
 * Storybook server is started, the panel is not driven and no product source, story,
 * configuration, manifest or record is changed.
 *
 * The untouched files run first so a pin that was never green reddens here. Then every mutant is
 * applied to an in-memory copy (or to a throwaway copy under the OS temp directory, removed in
 * `finally`) and reddens the same check the untouched files pass, naming the component, selector,
 * file, stage, glob, path, manifest, stylesheet, variant, number, value, byte, ceiling or import
 * it moved:
 *
 *   SC1  a removed row, an added sixth row, a zero-row declaration, an absent story, an emptied,
 *        dropped or undefined-only `args` object, an import pointed at a neighbouring component
 *        with a similar selector, an import re-exported through another file and a component copy
 *        declared inside the story (E1-E4, E6-E9, N1-N4).
 *   SC2  a dropped last variant, a default-export-only story, an invented variant, two merged
 *        variants, a hardcoded count including the corpus total of eleven, an override replacing
 *        the meta args and trimmed, case-folded, Unicode-normalised, HTML-interpreted or
 *        number-coerced names, keys or values (E1-E4, E6-E9, N1-N4).
 *   SC3  a test-storybook stage, a storybook test call, an @storybook/addon-vitest stage, an
 *        @storybook/test-runner stage, and a story file named `*.spec.ts` under the panel app and
 *        under `src` that the chain's globs match (E11, E12, N5, N7).
 *   SC4  a story glob pointed at a directory holding no stories, an empty story list, a missing
 *        configuration, a second glob covering panel surface showcase stories outside the one
 *        glob's match, a stylesheet the design system does not ship and one pin manifest edited
 *        without the other (E13-E15, N5, N7).
 *   SC5  a surface added to `PANEL_SURFACES`, a written `path: '` literal added, a rendered value
 *        changed in a declaration, an assertion line changed in a pin suite, `costKb` grown past
 *        the declared move and a `.stories` import added to the panel entry (E17, E18, N8).
 *
 * AC5: no mutant writes a `.stories.` file into the tree, no file is created or modified outside a
 * throwaway copy removed in `finally`, every throwaway copy lives under the OS temp directory, and
 * the suite's own mutants write nothing into the inputs they are handed (E10, N10).
 *
 * AC6: the `SUITE_DIFF_REASONS` row for this suite is appended after the last earlier block in
 * `scripts/gate-integrity.test.mjs` so no cited line above moves.
 *
 * AC7: every real file this suite read is proved byte-identical by sha256 at the end and every
 * throwaway copy is proved removed from the OS temp directory.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  readDependencyPin,
  readDsInventory,
  readPanelPins,
  readShowcaseInventory,
  readStory,
  readStorybookConfig,
  readTestChain,
} from './ds-story-readers.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const SELF_REL = 'scripts/ds-story-mutants.test.mjs';
const READERS_REL = 'scripts/ds-story-readers.mjs';
const DECL_REL = 'apps/angular-ai-devtools/src/ds/ds-components.ts';
const SHOWCASE_DECL_REL =
  'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts';
const MAIN_REL = '.storybook/main.ts';
const PREVIEW_REL = '.storybook/preview.ts';
const PACKAGE_REL = 'package.json';
const PACKAGE_LOCK_REL = 'package-lock.json';
const PROJECT_REL = 'apps/angular-ai-devtools/project.json';
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';
const ENTRY_MAIN_REL = 'apps/angular-ai-devtools/src/main.ts';
const ENTRY_APP_REL = 'apps/angular-ai-devtools/src/app/app.ts';
const ENTRY_HTML_REL = 'apps/angular-ai-devtools/src/app/app.html';
const RECORD_REL = 'research/raw/m078-ds-story-inputs.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';

const TOKEN_STYLESHEET = 'apps/angular-ai-devtools/src/styles.css';
const EXPECTED_STORY_GLOB = '../apps/angular-ai-devtools/src/**/*.stories.ts';
const EXPECTED_ROWS = 5;
const EXPECTED_SHOWCASE_ROWS = 6;
const EXPECTED_STORIES = 11;
const STORYBOOK_PACKAGE = '@storybook/angular';
const STORYBOOK_VERSION = '11.0.6';

const EXPECTED_PANEL_SURFACES = 41;
const EXPECTED_WRITTEN_ROUTES = 10;
const EXPECTED_INITIAL_BUDGET = {
  maximumWarning: '520kb',
  maximumError: '1mb',
};
const EXPECTED_PRE_MILESTONE_INITIAL_KB = 535.44;
const EXPECTED_BUDGET_MOVE_MILESTONE = 'M081';
const EXPECTED_BUDGET_MOVE_COST_KB = 75.97;
const EXPECTED_BUDGET_CEILING_KB = 611.41;
const EXPECTED_DECLARATIONS = 5;
const EXPECTED_PIN_SUITES = 8;
const EXPECTED_HASH_READINGS = EXPECTED_DECLARATIONS + EXPECTED_PIN_SUITES;

/** The panel shell markup app.html mounts, exactly once. */
const SHELL_MARKUP = '<app-panel-shell></app-panel-shell>';
const STORY_REFERENCE = /\.stories(?:\.[A-Za-z0-9]+)?\b/g;
const STORY_FILE_RE = /\.stories\.[^/]+$/;

/** Every real file this suite read, by repository-relative path, with the sha256 it carried then. */
const READ_HASHES = new Map();

/** Every throwaway copy this suite made, so the last test can prove each one is gone. */
const THROWAWAY_ROOTS = [];

const REAL_READERS = { readDsInventory, readStory };

// ------------------------------------------------------------------- helpers ----

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {string} rel @returns {string} */
function absOf(rel) {
  return path.join(ROOT, ...rel.split('/'));
}

/** @param {string} rel @returns {Buffer} */
function readRealBytes(rel) {
  const abs = absOf(rel);
  if (!existsSync(abs)) {
    throw new Error(
      `${rel} is missing, so the reading this suite makes cannot be taken`,
    );
  }
  const bytes = readFileSync(abs);
  if (!READ_HASHES.has(rel)) READ_HASHES.set(rel, sha256(bytes));
  return bytes;
}

/** @param {string} rel @returns {string} */
function readReal(rel) {
  return readRealBytes(rel).toString('utf8');
}

/** @param {string} message @returns {never} */
function fail(message) {
  throw new Error(message);
}

/** @param {unknown} error @returns {string} */
function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}

/** @param {unknown} value @returns {boolean} */
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** @param {string} text @returns {string} */
function escapeForRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * The suite's own independent comment stripper, so a mutant scan reads code and not prose without
 * depending on the module under test.
 * @param {string} text
 * @returns {string}
 */
function stripComments(text) {
  let out = '';
  let index = 0;
  while (index < text.length) {
    const character = text[index];
    const next = text[index + 1];
    if (character === '/' && next === '/') {
      while (index < text.length && text[index] !== '\n') {
        out += ' ';
        index += 1;
      }
      continue;
    }
    if (character === '/' && next === '*') {
      out += '  ';
      index += 2;
      while (
        index < text.length &&
        !(text[index] === '*' && text[index + 1] === '/')
      ) {
        out += text[index] === '\n' ? '\n' : ' ';
        index += 1;
      }
      if (index < text.length) {
        out += '  ';
        index += 2;
      }
      continue;
    }
    if (character === "'" || character === '"' || character === '`') {
      const quote = character;
      out += character;
      index += 1;
      while (index < text.length) {
        const current = text[index];
        if (current === '\\') {
          out += current + (text[index + 1] ?? '');
          index += 2;
          continue;
        }
        out += current;
        index += 1;
        if (current === quote) break;
      }
      continue;
    }
    out += character;
    index += 1;
  }
  return out;
}

/**
 * One anchored edit asserted unique, so a stale anchor fails loudly instead of mutating nothing.
 * @param {string} text
 * @param {string} anchor
 * @param {string} replacement
 * @param {string} what
 * @returns {string}
 */
function mutateText(text, anchor, replacement, what) {
  const occurrences = text.split(anchor).length - 1;
  assert.equal(
    occurrences,
    1,
    `${what}: the mutant's anchor ${JSON.stringify(anchor)} sits ${String(occurrences)} time(s) and the mutation expects exactly 1; the anchor is stale`,
  );
  const mutated = text.replace(anchor, () => replacement);
  assert.notEqual(mutated, text, `${what}: the mutant changed nothing`);
  return mutated;
}

/**
 * A pin that must redden on a mutant: runs the check and returns the failure it raised, refusing a
 * mutant the pin let pass.
 * @param {() => void} check
 * @param {string} what
 * @returns {Error}
 */
function reddens(check, what) {
  /** @type {unknown} */
  let failure = null;
  try {
    check();
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure instanceof Error,
    `"${what}" passed its pin, so the mutant was not caught`,
  );
  return failure;
}

/** @param {string[]} needles @param {Error} failure @param {string} what @returns {void} */
function assertNames(needles, failure, what) {
  for (const needle of needles) {
    assert.ok(
      failure.message.includes(needle),
      `the refusal for ${what} must name ${JSON.stringify(needle)}; it read ${JSON.stringify(failure.message)}`,
    );
  }
}

/**
 * The shipped tree's file list: every tracked path plus every untracked path git does not ignore,
 * read synchronously through `git ls-files`.
 * @returns {string[]}
 */
function shippedTreeFiles() {
  const listed = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard'],
    { cwd: ROOT, encoding: 'utf8' },
  );
  const files = listed
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  if (files.length === 0) {
    fail(
      'the shipped tree carries 0 file(s), so every glob application would pass over nothing',
    );
  }
  return files;
}

// ------------------------------------------------------------- input loading ----

/**
 * The committed texts this suite reads, each through `readReal` so its sha256 is recorded for the
 * byte-identity proof at the end.
 * @returns {{ declarationText: string, showcaseDeclarationText: string, storyTexts: Map<string, string | null>, sourceTexts: Map<string, string | null>, treeFiles: string[], mainText: string, previewText: string, packageJsonText: string, packageLockText: string, projectText: string, routesText: string, budgetText: string, entryMainText: string, entryAppText: string, entryHtmlText: string, recordText: string }}
 */
function loadRealInputs() {
  const declarationText = readReal(DECL_REL);
  const showcaseDeclarationText = readReal(SHOWCASE_DECL_REL);
  const rows = readDsInventory(declarationText).rows;
  /** @type {Map<string, string | null>} */
  const storyTexts = new Map();
  /** @type {Map<string, string | null>} */
  const sourceTexts = new Map();
  for (const row of rows) {
    storyTexts.set(
      row.story,
      existsSync(absOf(row.story)) ? readReal(row.story) : null,
    );
    sourceTexts.set(
      row.source,
      existsSync(absOf(row.source)) ? readReal(row.source) : null,
    );
  }
  return {
    declarationText,
    showcaseDeclarationText,
    storyTexts,
    sourceTexts,
    treeFiles: shippedTreeFiles(),
    mainText: readReal(MAIN_REL),
    previewText: readReal(PREVIEW_REL),
    packageJsonText: readReal(PACKAGE_REL),
    packageLockText: readReal(PACKAGE_LOCK_REL),
    projectText: readReal(PROJECT_REL),
    routesText: readReal(ROUTES_REL),
    budgetText: readReal(BUDGET_REL),
    entryMainText: readReal(ENTRY_MAIN_REL),
    entryAppText: readReal(ENTRY_APP_REL),
    entryHtmlText: readReal(ENTRY_HTML_REL),
    recordText: readReal(RECORD_REL),
  };
}

/** @type {ReturnType<typeof loadRealInputs> | null} */
let CACHED_INPUTS = null;
function realInputs() {
  if (CACHED_INPUTS === null) CACHED_INPUTS = loadRealInputs();
  return CACHED_INPUTS;
}

/** @param {ReturnType<typeof realInputs>} inputs */
function cloneInputs(inputs) {
  return {
    ...inputs,
    storyTexts: new Map(inputs.storyTexts),
    sourceTexts: new Map(inputs.sourceTexts),
    treeFiles: [...inputs.treeFiles],
  };
}

/** @param {ReturnType<typeof realInputs>} inputs */
function snapshotInputs(inputs) {
  return {
    declarationText: inputs.declarationText,
    showcaseDeclarationText: inputs.showcaseDeclarationText,
    storyTexts: Object.fromEntries(inputs.storyTexts),
    sourceTexts: Object.fromEntries(inputs.sourceTexts),
    treeFiles: [...inputs.treeFiles],
    mainText: inputs.mainText,
    previewText: inputs.previewText,
    packageJsonText: inputs.packageJsonText,
    packageLockText: inputs.packageLockText,
    projectText: inputs.projectText,
    routesText: inputs.routesText,
    budgetText: inputs.budgetText,
    entryMainText: inputs.entryMainText,
    entryAppText: inputs.entryAppText,
    entryHtmlText: inputs.entryHtmlText,
    recordText: inputs.recordText,
  };
}

/** @returns {Array<{ component: string, selector: string, source: string, story: string }>} */
function realRows() {
  return readDsInventory(readReal(DECL_REL)).rows;
}

// ------------------------------------------------------------ story check (SC1/SC2) ----

/** @param {{ component: string, selector: string, source: string, story: string }} row */
function describeRow(row) {
  return `${row.component} (selector ${row.selector}) at ${row.source} with story ${row.story}`;
}

/** @param {string} sourceText @returns {string | null} */
function declaredSelector(sourceText) {
  const code = stripComments(sourceText);
  const match = /\bselector:\s*'([^']*)'/.exec(code);
  return match === null ? null : (match[1] ?? '');
}

/** @param {string} sourceText @param {string} component @returns {boolean} */
function sourceDeclaresComponent(sourceText, component) {
  const code = stripComments(sourceText);
  return new RegExp(
    `\\bexport\\s+class\\s+${escapeForRegExp(component)}\\b`,
  ).test(code);
}

/**
 * Every path one relative import specifier could resolve to from the story file's own directory.
 * @param {string} storyRel
 * @param {string} specifier
 * @returns {string[]}
 */
function resolveRelative(storyRel, specifier) {
  const base = path.posix.normalize(
    path.posix.join(path.posix.dirname(storyRel), specifier),
  );
  return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`];
}

/**
 * The story file's own top-level named export names, read independently of the reader so a reader
 * that drops, invents or merges a variant reddens naming it.
 * @param {string} storyText
 * @returns {string[]}
 */
function namedExportsInStory(storyText) {
  const code = stripComments(storyText);
  const names = [];
  for (const match of code.matchAll(
    /^export\s+(?:const|let|var)\s+([\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*)\s*(?::[^=\n]*)?=\s*\{/gmu,
  )) {
    names.push(match[1] ?? '');
  }
  return names;
}

/**
 * A class or @Component copy declared inside the story file, or null when the story text carries
 * only imports and exports of the row it belongs to.
 * @param {string} storyText
 * @returns {string | null}
 */
function detectComponentCopy(storyText) {
  const code = stripComments(storyText);
  if (/@Component\s*\(/.test(code)) return '@Component( ... )';
  const klass = /\bclass\s+([\p{ID_Start}$_][\p{ID_Continue}$]*)/u.exec(code);
  return klass === null ? null : `class ${klass[1] ?? ''}`;
}

/**
 * The meta args must be carried by the story file exactly as reported: each key appears beside its
 * own value, and each value appears verbatim — a trimmed, case-folded, Unicode-normalised,
 * HTML-interpreted or numeric-coerced key or value is not there and reddens naming the arg.
 * @param {string} storyText
 * @param {Record<string, unknown>} args
 * @param {string} where
 * @returns {void}
 */
function assertArgsCarriedVerbatim(storyText, args, where) {
  for (const key of Object.keys(args)) {
    const keyPattern = new RegExp(`(?:^|[{,\\s])${escapeForRegExp(key)}\\s*:`);
    if (!keyPattern.test(storyText)) {
      fail(
        `${where}: meta arg key ${JSON.stringify(key)} is not carried verbatim in the story text beside its value (a trimmed, case-folded or Unicode-normalised key is refused)`,
      );
    }
    const value = args[key];
    if (value === undefined) {
      fail(
        `${where}: meta arg ${JSON.stringify(key)} has value undefined, so the args object is not a declared value`,
      );
    }
    if (typeof value === 'string') {
      const pattern = new RegExp(
        `${escapeForRegExp(key)}\\s*:\\s*(['"])${escapeForRegExp(value)}\\1`,
      );
      if (!pattern.test(storyText)) {
        fail(
          `${where}: meta arg ${JSON.stringify(key)} is reported as ${JSON.stringify(value)}, which the story text does not carry verbatim beside that key (a trimmed, case-folded, Unicode-normalised or HTML-interpreted value is refused)`,
        );
      }
    } else {
      const raw = String(value);
      const pattern = new RegExp(
        `${escapeForRegExp(key)}\\s*:\\s*${escapeForRegExp(raw)}(?=[\\s,}])`,
      );
      if (!pattern.test(storyText)) {
        fail(
          `${where}: meta arg ${JSON.stringify(key)} is reported as ${JSON.stringify(value)}, which the story text does not carry verbatim beside that key (a numeric coercion is refused)`,
        );
      }
    }
  }
}

/**
 * The whole SC1 + SC2 check over one set of texts. The real run passes the committed files; every
 * mutant passes an in-memory copy with one text, the tree list or one reader answer moved, so the
 * same check proves the rule bites.
 * @param {{ declarationText: string, storyTexts: Map<string, string | null>, sourceTexts: Map<string, string | null>, treeFiles: string[] }} inputs
 * @param {{ readers?: { readDsInventory: Function, readStory: Function }, variantCount?: (variants: unknown[]) => number }} [options]
 * @returns {{ rows: Array<{ component: string, selector: string, source: string, story: string }>, storyRows: Array<{ row: any, story: any, count: number }> }}
 */
function verifyInventory(inputs, options = {}) {
  const readers = options.readers ?? REAL_READERS;
  const variantCount = options.variantCount ?? ((variants) => variants.length);
  const treeFiles = Array.isArray(inputs.treeFiles) ? inputs.treeFiles : [];
  if (treeFiles.length === 0) {
    fail(
      'the shipped tree carries 0 file(s), so the declaration and story check would pass over nothing (an empty search space is refused by name)',
    );
  }
  if (!treeFiles.includes(DECL_REL)) {
    fail(
      `${DECL_REL} is missing from the shipped tree: a declaration the suite cannot find is refused naming the missing path`,
    );
  }
  let read;
  try {
    read = readers.readDsInventory(inputs.declarationText);
  } catch (error) {
    fail(`${DECL_REL}: ${messageOf(error)}`);
  }
  const rows = read.rows ?? [];
  if (rows.length !== EXPECTED_ROWS) {
    fail(
      `DS_COMPONENTS must carry exactly ${String(EXPECTED_ROWS)} rows and carries ${String(rows.length)}: ${rows
        .map((row) => `${row.component} (${row.selector})`)
        .join(', ')}`,
    );
  }
  const storyRows = [];
  for (const row of rows) {
    const where = describeRow(row);
    if (!treeFiles.includes(row.source)) {
      fail(
        `${where}: the row names source ${row.source}, which is missing from the shipped tree`,
      );
    }
    const sourceText = inputs.sourceTexts.get(row.source);
    if (typeof sourceText !== 'string') {
      fail(
        `${where}: the row names source ${row.source}, which does not exist in the tree`,
      );
    }
    const selector = declaredSelector(sourceText);
    if (selector === null) {
      fail(
        `${where}: source ${row.source} declares no selector, so the row's selector cannot be re-read from it`,
      );
    }
    if (selector !== row.selector) {
      fail(
        `${where}: the row names selector ${JSON.stringify(row.selector)} while ${row.source} declares selector ${JSON.stringify(selector)}`,
      );
    }
    if (!sourceDeclaresComponent(sourceText, row.component)) {
      fail(
        `${where}: source ${row.source} declares no exported class named ${row.component}`,
      );
    }
    if (!row.story.endsWith('.stories.ts')) {
      fail(
        `${where}: the row names story ${row.story}, which is not a .stories.ts file`,
      );
    }
    if (path.posix.basename(row.story).startsWith('panel-')) {
      fail(
        `${where}: the story file ${row.story} is named panel-*.ts, which the copy-record walk would claim`,
      );
    }
    if (!treeFiles.includes(row.story)) {
      fail(
        `${where}: story file ${row.story} is absent from the shipped tree file list (a removed story is refused)`,
      );
    }
    const storyText = inputs.storyTexts.get(row.story);
    if (typeof storyText !== 'string') {
      fail(
        `${where}: the row names story ${row.story}, which is missing (a removed story file is refused)`,
      );
    }
    const copy = detectComponentCopy(storyText);
    if (copy !== null) {
      fail(
        `${where}: story ${row.story} declares a component copy ${JSON.stringify(copy)} inside the story, so a component copy declared inside the story is refused`,
      );
    }
    let story;
    try {
      story = readers.readStory(storyText);
    } catch (error) {
      fail(`${where}: ${row.story} cannot be read: ${messageOf(error)}`);
    }
    const resolved = resolveRelative(row.story, story.importSpecifier);
    if (!resolved.includes(row.source)) {
      fail(
        `${where}: ${row.story} imports ${JSON.stringify(story.importSpecifier)}, which resolves to ${resolved[0]} and not to the row's declared source ${row.source}`,
      );
    }
    if (story.importName !== row.component) {
      fail(
        `${where}: ${row.story} imports binding ${JSON.stringify(story.importName)} rather than the row's exported name ${row.component}`,
      );
    }
    if (story.storyPath !== null && story.storyPath !== row.story) {
      fail(
        `${where}: ${row.story} carries story path ${JSON.stringify(story.storyPath)}, which is not its row's declared story path ${row.story}`,
      );
    }
    if (story.args === null || !isObject(story.args)) {
      fail(
        `${where}: ${row.story} declares no args object on its default export`,
      );
    }
    const argKeys = Object.keys(story.args);
    if (argKeys.length === 0) {
      fail(
        `${where}: ${row.story} declares an empty args object (0 declared names), which is not a non-empty args object`,
      );
    }
    assertArgsCarriedVerbatim(
      storyText,
      story.args,
      `${where} in story ${row.story}`,
    );
    const exportedNames = namedExportsInStory(storyText);
    const variantNames = story.variants.map((variant) => variant.name);
    if (
      exportedNames.length !== variantNames.length ||
      exportedNames.some((name, index) => name !== variantNames[index])
    ) {
      const dropped = exportedNames.filter(
        (name) => !variantNames.includes(name),
      );
      const invented = variantNames.filter(
        (name) => !exportedNames.includes(name),
      );
      fail(
        `${where}: ${row.story} reports ${String(variantNames.length)} variant row(s) ${JSON.stringify(variantNames)} while the file exports ${String(exportedNames.length)} named story export(s) ${JSON.stringify(exportedNames)}${dropped.length > 0 ? `; dropped ${JSON.stringify(dropped)}` : ''}${invented.length > 0 ? `; invented ${JSON.stringify(invented)}` : ''} (the variant count is the exported list's length, never a typed number)`,
      );
    }
    const count = variantCount(story.variants);
    if (count !== story.variants.length) {
      fail(
        `${where}: ${row.story} reports variant count ${String(count)} while its own variant list carries ${String(story.variants.length)} row(s) (the count is that list's length, never a typed number or the corpus total)`,
      );
    }
    if (story.variants.length === 0) {
      fail(
        `${where}: ${row.story} answers zero variants, so a story must export at least one named variant`,
      );
    }
    for (const variant of story.variants) {
      if (typeof variant.name !== 'string' || variant.name === '') {
        fail(
          `${where}: ${row.story} carries a variant row with no export name`,
        );
      }
      if (JSON.stringify(variant.args) !== JSON.stringify(story.args)) {
        fail(
          `${where}: ${row.story} variant ${variant.name} reports inherited args ${JSON.stringify(variant.args)} rather than the meta args ${JSON.stringify(story.args)} verbatim`,
        );
      }
      if (variant.override === null) continue;
      for (const key of Object.keys(variant.override)) {
        if (!argKeys.includes(key)) {
          fail(
            `${where}: ${row.story} variant ${variant.name} overrides arg ${JSON.stringify(key)}, which the meta args ${JSON.stringify(argKeys)} do not declare, so the override replaces rather than inherits the meta args`,
          );
        }
      }
    }
    storyRows.push({ row, story, count: story.variants.length });
  }
  return { rows, storyRows };
}

// ------------------------------------------------------------ chain check (SC3) ----

/** @param {string} glob @returns {RegExp} */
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

/** @param {string} base @param {string} file @returns {string | null} */
function relativeToBase(base, file) {
  const normalized = path.posix.normalize(base === '' ? '.' : base);
  if (normalized === '.') return file;
  if (!file.startsWith(`${normalized}/`)) return null;
  return file.slice(normalized.length + 1);
}

/** @param {unknown} text @param {string} rel @returns {any} */
function parseJsonText(text, rel) {
  if (typeof text !== 'string') {
    fail(
      `${rel} is missing: a configuration the suite cannot find is refused naming the missing path`,
    );
  }
  const stripped = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  if (stripped.trim() === '') {
    fail(`${rel} is empty, so it carries nothing to read`);
  }
  try {
    return JSON.parse(stripped);
  } catch (error) {
    fail(
      `${rel} is not JSON (${error instanceof Error ? error.message : String(error)})`,
    );
  }
}

/** @param {string} projectText @returns {{ sourceRoot: string, include: string[], exclude: string[] }} */
function panelTestTarget(projectText) {
  const project = parseJsonText(projectText, PROJECT_REL);
  const target = isObject(project?.targets?.test) ? project.targets.test : null;
  const options = isObject(target?.options) ? target.options : null;
  if (options === null) {
    fail(`${PROJECT_REL} declares no test target options`);
  }
  if (!Array.isArray(options.include) || options.include.length === 0) {
    fail(`${PROJECT_REL} test target declares no non-empty include list`);
  }
  if (!Array.isArray(options.exclude)) {
    fail(`${PROJECT_REL} test target declares no exclude list`);
  }
  const sourceRoot =
    typeof project.sourceRoot === 'string' && project.sourceRoot !== ''
      ? project.sourceRoot
      : 'apps/angular-ai-devtools/src';
  const include = options.include.filter(
    (/** @type {unknown} */ entry) => typeof entry === 'string',
  );
  const exclude = options.exclude.filter(
    (/** @type {unknown} */ entry) => typeof entry === 'string',
  );
  if (include.length !== options.include.length) {
    fail(`${PROJECT_REL} test target include carries a non-string entry`);
  }
  return { sourceRoot, include, exclude };
}

/** @param {string} stage @returns {string[]} */
function storybookStageReasons(stage) {
  /** @type {string[]} */
  const reasons = [];
  if (/test-storybook/i.test(stage)) reasons.push('test-storybook');
  if (/@storybook\/addon-vitest/i.test(stage)) {
    reasons.push('@storybook/addon-vitest');
  }
  if (/@storybook\/test-runner/i.test(stage)) {
    reasons.push('@storybook/test-runner');
  }
  if (/\bstorybook\s+test\b/i.test(stage)) reasons.push('storybook test');
  if (reasons.length === 0 && /\bstorybook\b/i.test(stage)) {
    reasons.push('storybook');
  }
  return reasons;
}

/**
 * SC3 over one package.json text, project.json text and tree file list: the chain stages and
 * globs examined, zero Storybook stages and zero chain glob matching a story file.
 * @param {string} packageJsonText
 * @param {string} projectText
 * @param {string[]} treeFiles
 * @returns {{ stages: string[], globs: Array<{ glob: string, base: string, source: string }>, excludes: Array<{ glob: string, base: string }>, matchedFiles: number, storyMatches: Array<{ file: string, glob: string, source: string }> }}
 */
function verifyTestChain(packageJsonText, projectText, treeFiles) {
  if (typeof packageJsonText !== 'string' || packageJsonText.trim() === '') {
    fail(
      `${PACKAGE_REL} is empty: the test chain search space is empty, so a reading over it is refused rather than passed over nothing`,
    );
  }
  if (typeof projectText !== 'string' || projectText.trim() === '') {
    fail(
      `${PROJECT_REL} is empty: the test chain search space is empty, so a reading over it is refused rather than passed over nothing`,
    );
  }
  if (!Array.isArray(treeFiles) || treeFiles.length === 0) {
    fail(
      'the shipped tree carries 0 file(s), so every glob application would pass over nothing',
    );
  }
  let chain;
  try {
    chain = readTestChain(packageJsonText, projectText);
  } catch (error) {
    fail(`${PACKAGE_REL}: ${messageOf(error)}`);
  }
  if (chain.stages.length === 0) {
    fail(
      `the test chain read from ${PACKAGE_REL} carries 0 stage(s), so no stage was examined`,
    );
  }
  if (chain.globs.length === 0) {
    fail(
      `the test chain read from ${PACKAGE_REL} and ${PROJECT_REL} carries 0 glob(s), so no glob was examined`,
    );
  }
  const panel = panelTestTarget(projectText);
  const includeSet = new Set(panel.include);
  const stageHits = [];
  for (const stage of chain.stages) {
    const reasons = storybookStageReasons(stage);
    if (reasons.length > 0) stageHits.push({ stage, reasons });
  }
  const runnerHits = stageHits.filter((hit) =>
    hit.reasons.some((reason) => reason !== 'storybook'),
  );
  const reportedHit = runnerHits[0] ?? stageHits[0];
  if (reportedHit !== undefined) {
    fail(
      `the npm test chain stage ${JSON.stringify(reportedHit.stage)} runs ${reportedHit.reasons.join(' / ')}, so Storybook is reachable from npm test (no test-storybook, storybook test, @storybook/addon-vitest or @storybook/test-runner stage is allowed)`,
    );
  }
  if (chain.storybookStages.length > 0) {
    fail(
      `readTestChain reports Storybook test runner stage(s) in the npm test chain: ${chain.storybookStages.join(' | ')}`,
    );
  }
  const globs = chain.globs.map((glob) => {
    const fromPanel = includeSet.has(glob);
    return {
      glob,
      base: fromPanel ? panel.sourceRoot : '',
      source: fromPanel
        ? `${PROJECT_REL} test target include`
        : 'test chain stage',
    };
  });
  const excludes = panel.exclude.map((glob) => ({
    glob,
    base: panel.sourceRoot,
  }));
  const matched = [];
  for (const file of treeFiles) {
    for (const entry of globs) {
      const relative = relativeToBase(entry.base, file);
      if (relative === null) continue;
      if (!globToRegExp(entry.glob).test(relative)) continue;
      if (
        entry.source.includes('include') &&
        excludes.some((exclude) => {
          const excluded = relativeToBase(exclude.base, file);
          return excluded !== null && globToRegExp(exclude.glob).test(excluded);
        })
      ) {
        continue;
      }
      matched.push({ file, glob: entry.glob, source: entry.source });
    }
  }
  if (matched.length === 0) {
    fail(
      `the ${String(globs.length)} test chain glob(s) matched 0 file(s) under the shipped tree, so the story-file check would pass over nothing`,
    );
  }
  const storyMatches = matched.filter((entry) =>
    STORY_FILE_RE.test(entry.file),
  );
  if (storyMatches.length > 0) {
    const first = storyMatches[0];
    const files = [...new Set(storyMatches.map((entry) => entry.file))];
    fail(
      `the test chain glob ${JSON.stringify(first?.glob)} (${String(first?.source)}) matches story file(s) ${files.map((file) => JSON.stringify(file)).join(', ')}; a chain glob must match no .stories.* file, so npm test runs no story file`,
    );
  }
  return {
    stages: chain.stages,
    globs,
    excludes,
    matchedFiles: matched.length,
    storyMatches,
  };
}

// -------------------------------------------------- Storybook app check (SC3/SC4) ----

/** @param {string} glob @param {string} baseDir @param {string[]} treeFiles @returns {string[]} */
function resolveGlob(glob, baseDir, treeFiles) {
  const pattern = path.posix.normalize(path.posix.join(baseDir, glob));
  if (pattern.startsWith('../')) return [];
  const regex = globToRegExp(pattern);
  return treeFiles.filter((file) => regex.test(file)).sort();
}

/** @param {string[]} treeFiles @returns {void} */
function assertOneStorybookDirectory(treeFiles) {
  const offenders = [];
  for (const rel of treeFiles) {
    const segments = rel.split('/');
    const at = segments.indexOf('.storybook');
    if (at === -1) continue;
    const isRootPair = at === 0 && (rel === MAIN_REL || rel === PREVIEW_REL);
    if (!isRootPair) offenders.push(rel);
  }
  if (offenders.length > 0) {
    fail(
      `the one Storybook configuration pair lives in ${MAIN_REL} and ${PREVIEW_REL}, and a second .storybook path exists in the tree: ${offenders.join(', ')}`,
    );
  }
}

/** @param {unknown} value @param {string} rel @param {string} what @returns {string} */
function requireInputText(value, rel, what) {
  if (typeof value !== 'string') {
    fail(
      `${rel} is missing: ${what} cannot be read, and a configuration the suite cannot find is refused naming the missing path`,
    );
  }
  if (value.trim() === '') {
    fail(`${rel} is empty: ${what} carries nothing to read`);
  }
  return value;
}

/**
 * Everything SC3 and SC4 assert over one set of committed texts and tree file list. The real run
 * passes the committed files; every mutant passes an in-memory copy with one text or the tree
 * changed, so the same check proves each rule bites.
 * @param {{ mainText: string | null, previewText: string | null, packageJsonText: string | null, packageLockText: string | null, projectText: string | null, declarationText: string | null, treeFiles: string[] }} inputs
 * @returns {{ stories: string[], storyMatches: string[], declaredStories: string[], stylesheet: { spelled: string, resolved: string }, pin: { packageJsonRange: string | null, lockRootRange: string | null, lockedVersion: string | null }, chain: ReturnType<typeof verifyTestChain> }}
 */
function verifyStorybookApp(inputs) {
  const treeFiles = Array.isArray(inputs.treeFiles) ? inputs.treeFiles : [];
  if (treeFiles.length === 0) {
    fail(
      'the shipped tree carries 0 file(s), so the Storybook application check would pass over nothing',
    );
  }
  if (!treeFiles.includes(MAIN_REL)) {
    fail(
      `${MAIN_REL} is missing from the shipped tree: a configuration the suite cannot find is refused naming the missing path`,
    );
  }
  if (!treeFiles.includes(PREVIEW_REL)) {
    fail(
      `${PREVIEW_REL} is missing from the shipped tree: a configuration the suite cannot find is refused naming the missing path`,
    );
  }
  assertOneStorybookDirectory(treeFiles);
  const mainText = requireInputText(
    inputs.mainText,
    MAIN_REL,
    'the Storybook main configuration',
  );
  const previewText = requireInputText(
    inputs.previewText,
    PREVIEW_REL,
    'the Storybook preview configuration',
  );
  const packageJsonText = requireInputText(
    inputs.packageJsonText,
    PACKAGE_REL,
    'the package manifest',
  );
  const packageLockText = requireInputText(
    inputs.packageLockText,
    PACKAGE_LOCK_REL,
    'the package lock',
  );
  const projectText = requireInputText(
    inputs.projectText,
    PROJECT_REL,
    'the panel project configuration',
  );
  const declarationText = requireInputText(
    inputs.declarationText,
    DECL_REL,
    'the design-system declaration',
  );
  const showcaseDeclarationText = requireInputText(
    inputs.showcaseDeclarationText,
    SHOWCASE_DECL_REL,
    'the showcase declaration',
  );
  const config = readStorybookConfig(mainText, previewText);
  const stories = config.stories;
  if (stories.length === 0) {
    fail(
      `the story glob list in ${MAIN_REL} is empty: 0 globs declared, where the one Storybook configuration carries one story glob list with one glob`,
    );
  }
  const matchesByGlob = stories.map((glob) => ({
    glob,
    matches: resolveGlob(glob, '.storybook', treeFiles),
  }));
  if (stories.length > 1) {
    const firstMatches = new Set(matchesByGlob[0]?.matches ?? []);
    const extraGlob = stories[1];
    const extraMatches = [
      ...new Set(
        matchesByGlob
          .slice(1)
          .flatMap((entry) => entry.matches)
          .filter((file) => !firstMatches.has(file)),
      ),
    ];
    const pulledIn =
      extraMatches.length > 0
        ? extraMatches.map((file) => JSON.stringify(file)).join(', ')
        : 'no file';
    fail(
      `the story glob list in ${MAIN_REL} carries ${String(stories.length)} globs (${stories.map((glob) => JSON.stringify(glob)).join(', ')}); the Storybook application declares one story glob, and the extra glob ${JSON.stringify(extraGlob)} pulls in ${pulledIn}`,
    );
  }
  const storyGlob = stories[0];
  const matches = matchesByGlob[0]?.matches ?? [];
  if (matches.length === 0) {
    fail(
      `the story glob ${JSON.stringify(storyGlob)} in ${MAIN_REL} resolves to zero files under the shipped tree, so the one story glob list names no story file among the eleven story files`,
    );
  }
  if (storyGlob !== EXPECTED_STORY_GLOB) {
    fail(
      `the story glob in ${MAIN_REL} is ${JSON.stringify(storyGlob)} rather than ${JSON.stringify(EXPECTED_STORY_GLOB)}: the configuration declares one story glob list over the eleven story files — five design-system story files and six showcase story files`,
    );
  }
  let declaredRows;
  try {
    declaredRows = readDsInventory(declarationText).rows;
  } catch (error) {
    fail(`${DECL_REL}: ${messageOf(error)}`);
  }
  let declaredShowcaseRows;
  try {
    declaredShowcaseRows = readShowcaseInventory(showcaseDeclarationText).rows;
  } catch (error) {
    fail(`${SHOWCASE_DECL_REL}: ${messageOf(error)}`);
  }
  if (declaredRows.length !== EXPECTED_ROWS) {
    fail(
      `${DECL_REL} names ${String(declaredRows.length)} row(s), where the design-system inventory is ${String(EXPECTED_ROWS)} rows and the eleven story files are the five DS stories plus the six showcase stories`,
    );
  }
  if (declaredShowcaseRows.length !== EXPECTED_SHOWCASE_ROWS) {
    fail(
      `${SHOWCASE_DECL_REL} names ${String(declaredShowcaseRows.length)} row(s), where the showcase inventory is ${String(EXPECTED_SHOWCASE_ROWS)} rows and the eleven story files are the five DS stories plus the six showcase stories`,
    );
  }
  const declaredDsStories = declaredRows.map((row) => row.story);
  const declaredShowcaseStories = declaredShowcaseRows.map((row) => row.story);
  const sharedStories = declaredShowcaseStories.filter((file) =>
    declaredDsStories.includes(file),
  );
  if (sharedStories.length > 0) {
    fail(
      `a showcase story is a design-system component row: ${sharedStories.map((file) => JSON.stringify(file)).join(', ')} is named by both ${DECL_REL} and ${SHOWCASE_DECL_REL}, and no showcase story may be a DS component row`,
    );
  }
  const declaredStories = [...declaredDsStories, ...declaredShowcaseStories];
  if (declaredStories.length !== EXPECTED_STORIES) {
    fail(
      `${DECL_REL} and ${SHOWCASE_DECL_REL} name ${String(declaredStories.length)} story file(s) together, where the eleven story files are the ${String(EXPECTED_ROWS)} design-system story files plus the ${String(EXPECTED_SHOWCASE_ROWS)} showcase story files`,
    );
  }
  if (new Set(declaredStories).size !== declaredStories.length) {
    fail(
      `${DECL_REL} and ${SHOWCASE_DECL_REL} name one story file twice: ${JSON.stringify(declaredStories)}`,
    );
  }
  const extras = matches.filter((file) => !declaredStories.includes(file));
  const missing = declaredStories.filter((file) => !matches.includes(file));
  if (extras.length > 0 || missing.length > 0) {
    fail(
      `the story glob ${JSON.stringify(storyGlob)} in ${MAIN_REL} resolves to ${String(matches.length)} file(s) and not exactly the ${String(EXPECTED_STORIES)} story files ${DECL_REL} and ${SHOWCASE_DECL_REL} name — five DS and six showcase stories${
        extras.length > 0
          ? `; extra: ${extras.map((file) => JSON.stringify(file)).join(', ')}`
          : ''
      }${missing.length > 0 ? `; missing: ${missing.map((file) => JSON.stringify(file)).join(', ')}` : ''}`,
    );
  }
  const sheets = config.stylesheets;
  if (sheets.length === 0) {
    fail(
      `${PREVIEW_REL} names no stylesheet: the design-system token stylesheet ${TOKEN_STYLESHEET} is the one stylesheet the Storybook application loads`,
    );
  }
  if (sheets.length > 1) {
    fail(
      `the Storybook configuration names ${String(sheets.length)} stylesheets (${sheets.map((sheet) => JSON.stringify(sheet)).join(', ')}); the one stylesheet is ${TOKEN_STYLESHEET} and no second or unknown stylesheet is allowed`,
    );
  }
  const spelledStylesheet = sheets[0] ?? '';
  const resolvedStylesheet = path.posix.normalize(
    path.posix.join('.storybook', spelledStylesheet),
  );
  if (resolvedStylesheet !== TOKEN_STYLESHEET) {
    fail(
      `the Storybook configuration names stylesheet ${JSON.stringify(spelledStylesheet)}, which resolves from .storybook to ${JSON.stringify(resolvedStylesheet)} and is not the design-system token stylesheet ${JSON.stringify(TOKEN_STYLESHEET)}: the design system ships that one stylesheet and no other`,
    );
  }
  if (!treeFiles.includes(TOKEN_STYLESHEET)) {
    fail(
      `${TOKEN_STYLESHEET} is named as the Storybook stylesheet and is missing from the shipped tree`,
    );
  }
  const pin = readDependencyPin(
    packageJsonText,
    packageLockText,
    STORYBOOK_PACKAGE,
  );
  if (
    pin.packageJsonRange !== STORYBOOK_VERSION ||
    pin.lockRootRange !== STORYBOOK_VERSION ||
    pin.lockedVersion !== STORYBOOK_VERSION
  ) {
    fail(
      `${STORYBOOK_PACKAGE} must be pinned at ${STORYBOOK_VERSION} identically in ${PACKAGE_REL} and ${PACKAGE_LOCK_REL} (both manifests or neither): ${PACKAGE_REL} declares ${JSON.stringify(pin.packageJsonRange)}, ${PACKAGE_LOCK_REL} root manifest declares ${JSON.stringify(pin.lockRootRange)} and its locked node_modules/${STORYBOOK_PACKAGE} entry carries ${JSON.stringify(pin.lockedVersion)}`,
    );
  }
  const chain = verifyTestChain(packageJsonText, projectText, treeFiles);
  return {
    stories,
    storyMatches: matches,
    declaredStories,
    stylesheet: {
      spelled: spelledStylesheet,
      resolved: resolvedStylesheet,
    },
    pin,
    chain,
  };
}

// --------------------------------------------------------- panel check (SC5) ----

/**
 * One TypeScript text with every comment blanked to spaces (newlines kept), so a comment answers
 * as prose rather than as code and indices stay where the file carries them.
 * @param {string} text
 * @returns {string}
 */
function blankTsComments(text) {
  let out = '';
  let index = 0;
  while (index < text.length) {
    const character = text[index];
    const next = text[index + 1];
    if (character === '/' && next === '/') {
      while (index < text.length && text[index] !== '\n') {
        out += ' ';
        index += 1;
      }
      continue;
    }
    if (character === '/' && next === '*') {
      out += '  ';
      index += 2;
      while (
        index < text.length &&
        !(text[index] === '*' && text[index + 1] === '/')
      ) {
        out += text[index] === '\n' ? '\n' : ' ';
        index += 1;
      }
      if (index < text.length) {
        out += '  ';
        index += 2;
      }
      continue;
    }
    if (character === "'" || character === '"' || character === '`') {
      const quote = character;
      out += character;
      index += 1;
      while (index < text.length) {
        const current = text[index];
        if (current === '\\') {
          out += current + (text[index + 1] ?? '');
          index += 2;
          continue;
        }
        out += current;
        index += 1;
        if (current === quote) break;
      }
      continue;
    }
    out += character;
    index += 1;
  }
  return out;
}

/** @param {string} text @returns {string} */
function blankHtmlComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, (comment) =>
    comment.replace(/[^\n]/g, ' '),
  );
}

/** @param {unknown} text @param {string} rel @param {'ts' | 'html'} [kind] @returns {string} */
function requireCode(text, rel, kind = 'ts') {
  if (typeof text !== 'string') {
    fail(
      `${rel} is missing: the search space cannot be read, and a missing or empty search space is refused by name (read ${typeof text})`,
    );
  }
  const code =
    kind === 'html' ? blankHtmlComments(text) : blankTsComments(text);
  if (text.trim() === '') {
    fail(
      `${rel} is empty: the search space is empty, so a reading over it is refused rather than passed over nothing`,
    );
  }
  if (code.trim() === '') {
    fail(
      `${rel} is comment-only: the search space carries no code, so a reading over it is refused rather than passed over nothing`,
    );
  }
  return code;
}

/** @param {string} text @param {number} index @returns {number} */
function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

/** @param {string} text @param {number} index @returns {string} */
function sourceLineAt(text, index) {
  return (text.split('\n')[lineOf(text, index) - 1] ?? '').trim();
}

/**
 * Every reference to a story file the code of one entry file carries, each naming the file, the
 * line and the line's own text so a mutant import is named as it was added.
 * @param {string} rel
 * @param {string} text
 * @param {'ts' | 'html'} [kind]
 * @returns {Array<{ file: string, line: number, token: string, text: string }>}
 */
function storyReferences(rel, text, kind = 'ts') {
  const code = requireCode(text, rel, kind);
  const found = [];
  for (const match of code.matchAll(STORY_REFERENCE)) {
    const at = match.index ?? 0;
    found.push({
      file: rel,
      line: lineOf(code, at),
      token: match[0],
      text: sourceLineAt(code, at),
    });
  }
  return found;
}

/** @param {Array<{ file: string, line: number, token: string, text: string }>} refs @returns {string} */
function describeReferences(refs) {
  return refs
    .map(
      (ref) =>
        `${ref.file}:${String(ref.line)} carries ${JSON.stringify(ref.text)} (${ref.token})`,
    )
    .join('; ');
}

/**
 * The panel pins, asserted against the values SC5 holds: 41 surfaces, 10 written routes, the 520kb
 * warning and 1mb error, the 535.44 kB baseline and the M081 75.97 kB move to the 611.41 kB ceiling.
 * @param {ReturnType<typeof readPanelPins>} pins
 * @param {string} source
 * @returns {void}
 */
function assertPanelPins(pins, source) {
  const surfaces = pins.panelSurfaces;
  const routes = pins.writtenRoutes;
  assert.equal(
    surfaces.length,
    EXPECTED_PANEL_SURFACES,
    `${source}: the route table declares ${String(surfaces.length)} PANEL_SURFACES name(s), where the panel surfaces number ${String(EXPECTED_PANEL_SURFACES)} — the count read against 41`,
  );
  assert.equal(
    new Set(surfaces).size,
    surfaces.length,
    `${source}: PANEL_SURFACES carries ${String(surfaces.length)} name(s) but only ${String(new Set(surfaces).size)} are distinct, so a repeated name stands in the list`,
  );
  for (const [index, name] of surfaces.entries()) {
    assert.ok(
      typeof name === 'string' && name.trim() !== '',
      `${source}: PANEL_SURFACES[${String(index)}] is ${JSON.stringify(name)}, not a surface name`,
    );
  }
  assert.equal(
    routes.length,
    EXPECTED_WRITTEN_ROUTES,
    `${source}: the route table writes ${String(routes.length)} path: ' literal(s), where the panel writes ${String(EXPECTED_WRITTEN_ROUTES)} routes — the count read against 10`,
  );
  assert.equal(
    new Set(routes).size,
    routes.length,
    `${source}: the route table writes ${String(routes.length)} path: ' literal(s) but only ${String(new Set(routes).size)} are distinct, so a repeated path stands in the table`,
  );
  for (const [index, route] of routes.entries()) {
    assert.equal(
      typeof route,
      'string',
      `${source}: written route ${String(index)} is ${JSON.stringify(route)}, not a path literal`,
    );
  }
  const budget = pins.budget;
  assert.equal(
    budget.maximumWarning,
    EXPECTED_INITIAL_BUDGET.maximumWarning,
    `${source}: EXPECTED_INITIAL_BUDGET maximumWarning budget reads ${JSON.stringify(budget.maximumWarning)} from ${BUDGET_REL}, where the panel budget is ${JSON.stringify(EXPECTED_INITIAL_BUDGET.maximumWarning)} — the budget warning moved or was widened`,
  );
  assert.equal(
    budget.maximumError,
    EXPECTED_INITIAL_BUDGET.maximumError,
    `${source}: EXPECTED_INITIAL_BUDGET maximumError budget reads ${JSON.stringify(budget.maximumError)} from ${BUDGET_REL}, where the panel budget is ${JSON.stringify(EXPECTED_INITIAL_BUDGET.maximumError)} — the budget error ceiling moved or was widened`,
  );
  const costKb = budget.milestoneBudgetMove.costKb;
  const ceilingKb = budget.milestoneBudgetMove.ceilingKb;
  const baseline = budget.preMilestoneInitialKb;
  assert.equal(
    baseline,
    EXPECTED_PRE_MILESTONE_INITIAL_KB,
    `${source}: PRE_MILESTONE_INITIAL_KB reads ${String(baseline)} kB (${String(Math.round(Number(baseline) * 1000))} B) with ceiling ${String(ceilingKb)} kB, where the recorded baseline is ${String(EXPECTED_PRE_MILESTONE_INITIAL_KB)} kB (${String(Math.round(EXPECTED_PRE_MILESTONE_INITIAL_KB * 1000))} B) — the baseline byte moved`,
  );
  assert.equal(
    budget.milestoneBudgetMove.milestone,
    EXPECTED_BUDGET_MOVE_MILESTONE,
    `${source}: MILESTONE_BUDGET_MOVE names ${JSON.stringify(budget.milestoneBudgetMove.milestone)}, where the declared move is ${JSON.stringify(EXPECTED_BUDGET_MOVE_MILESTONE)}`,
  );
  assert.equal(
    costKb,
    EXPECTED_BUDGET_MOVE_COST_KB,
    `${source}: MILESTONE_BUDGET_MOVE costKb reads ${String(costKb)} kB (${String(Math.round(Number(costKb) * 1000))} B) with ceiling ${String(ceilingKb)} kB, where the ${EXPECTED_BUDGET_MOVE_MILESTONE} declared move is ${String(EXPECTED_BUDGET_MOVE_COST_KB)} kB (${String(Math.round(EXPECTED_BUDGET_MOVE_COST_KB * 1000))} B) to the ${String(EXPECTED_BUDGET_CEILING_KB)} kB ceiling — the budget move byte changed`,
  );
  assert.equal(
    ceilingKb,
    EXPECTED_BUDGET_CEILING_KB,
    `${source}: the declared budget ceiling reads ${String(ceilingKb)} kB (${String(Math.round(Number(ceilingKb) * 1000))} B), where ${String(EXPECTED_PRE_MILESTONE_INITIAL_KB)} kB + ${String(EXPECTED_BUDGET_MOVE_COST_KB)} kB is ${String(EXPECTED_BUDGET_CEILING_KB)} kB (${String(Math.round(EXPECTED_BUDGET_CEILING_KB * 1000))} B) — the ceiling byte moved`,
  );
  assert.equal(
    ceilingKb,
    Math.round((Number(baseline) + Number(costKb)) * 100) / 100,
    `${source}: the budget ceiling ${String(ceilingKb)} kB is not the baseline ${String(baseline)} kB plus the declared move ${String(costKb)} kB`,
  );
}

/**
 * The panel entry pins: no story import or reference in main.ts, app.ts or app.html, the shell
 * mounted once in app.html, and the boot of app.ts through bootstrapApplication in main.ts.
 * @param {ReturnType<typeof readPanelPins>} pins
 * @param {{ main: string, app: string, html: string }} texts
 * @param {string} source
 * @returns {{ shellMounts: number }}
 */
function assertEntryPins(pins, texts, source) {
  const references = [
    ...storyReferences(ENTRY_MAIN_REL, texts.main, 'ts'),
    ...storyReferences(ENTRY_APP_REL, texts.app, 'ts'),
    ...storyReferences(ENTRY_HTML_REL, texts.html, 'html'),
  ];
  assert.equal(
    pins.entryImportsStory,
    false,
    `${source}: readPanelPins answered entryImportsStory true — the panel entry imports a story file${
      references.length > 0 ? `: ${describeReferences(references)}` : ''
    }`,
  );
  assert.equal(
    references.length,
    0,
    `${source}: the panel entry names a story file: ${describeReferences(references)}`,
  );
  const htmlCode = requireCode(texts.html, ENTRY_HTML_REL, 'html');
  const shellMounts = htmlCode.split(SHELL_MARKUP).length - 1;
  assert.equal(
    shellMounts,
    1,
    `${source}: ${ENTRY_HTML_REL} mounts ${SHELL_MARKUP} ${String(shellMounts)} time(s), where the panel shell is mounted exactly once`,
  );
  const mainCode = requireCode(texts.main, ENTRY_MAIN_REL, 'ts');
  const appCode = requireCode(texts.app, ENTRY_APP_REL, 'ts');
  assert.match(
    mainCode,
    /import\s*\{[^}]*\bApp\b[^}]*\}\s*from\s*['"]\.\/app\/app['"]/,
    `${source}: ${ENTRY_MAIN_REL} no longer imports App from ./app/app, so the panel entry does not boot app.ts`,
  );
  assert.match(
    mainCode,
    /\bbootstrapApplication\s*\(\s*App\b/,
    `${source}: ${ENTRY_MAIN_REL} no longer carries bootstrapApplication(App, appConfig), so the panel entry does not boot through bootstrapApplication`,
  );
  assert.match(
    appCode,
    /\bexport\s+class\s+App\b/,
    `${source}: ${ENTRY_APP_REL} declares no exported App class for ${ENTRY_MAIN_REL} to boot`,
  );
  assert.match(
    appCode,
    /\bPanelShellComponent\b/,
    `${source}: ${ENTRY_APP_REL} no longer mounts PanelShellComponent beside the router outlet`,
  );
  assert.match(
    appCode,
    /templateUrl:\s*['"]\.\/app\.html['"]/,
    `${source}: ${ENTRY_APP_REL} no longer renders ./app.html, where the panel shell is mounted`,
  );
  return { shellMounts };
}

/** @param {unknown} text @returns {Record<string, any>} */
function parseRecord(text) {
  if (typeof text !== 'string') {
    fail(
      `${RECORD_REL} is missing: the baseline record cannot be read, and a missing search space is refused by name`,
    );
  }
  if (text.trim() === '') {
    fail(`${RECORD_REL} is empty: the baseline record carries nothing to read`);
  }
  let record;
  try {
    record = JSON.parse(text);
  } catch (error) {
    fail(`${RECORD_REL} is not JSON (${messageOf(error)})`);
  }
  if (!isObject(record)) fail(`${RECORD_REL} is not a record object`);
  return record;
}

/** @param {Record<string, any>} record @param {ReturnType<typeof readPanelPins>} pins @returns {void} */
function assertRecordMatchesPins(record, pins) {
  const measured = record.measured;
  assert.ok(
    measured !== null &&
      typeof measured === 'object' &&
      !Array.isArray(measured),
    `${RECORD_REL} carries no measured block`,
  );
  assert.equal(
    measured.panelSurfaces,
    pins.panelSurfaces.length,
    `${RECORD_REL} measured.panelSurfaces recorded ${String(measured.panelSurfaces)}, where ${ROUTES_REL} declares ${String(pins.panelSurfaces.length)} PANEL_SURFACES name(s)`,
  );
  assert.equal(
    measured.panelSurfaces,
    EXPECTED_PANEL_SURFACES,
    `${RECORD_REL} measured.panelSurfaces recorded ${String(measured.panelSurfaces)}, where the panel surfaces number ${String(EXPECTED_PANEL_SURFACES)}`,
  );
  assert.equal(
    measured.writtenRouteLiterals,
    pins.writtenRoutes.length,
    `${RECORD_REL} measured.writtenRouteLiterals recorded ${String(measured.writtenRouteLiterals)}, where ${ROUTES_REL} writes ${String(pins.writtenRoutes.length)} path: ' literal(s)`,
  );
  assert.equal(
    measured.writtenRouteLiterals,
    EXPECTED_WRITTEN_ROUTES,
    `${RECORD_REL} measured.writtenRouteLiterals recorded ${String(measured.writtenRouteLiterals)}, where the panel writes ${String(EXPECTED_WRITTEN_ROUTES)} routes`,
  );
  const bundle = measured.bundle;
  assert.ok(
    bundle !== null && typeof bundle === 'object' && !Array.isArray(bundle),
    `${RECORD_REL} carries no measured.bundle block`,
  );
  assert.deepEqual(
    bundle.expectedInitialBudget,
    {
      maximumWarning: pins.budget.maximumWarning,
      maximumError: pins.budget.maximumError,
    },
    `${RECORD_REL} measured.bundle.expectedInitialBudget recorded ${JSON.stringify(bundle.expectedInitialBudget)}, where ${BUDGET_REL} declares ${JSON.stringify({ maximumWarning: pins.budget.maximumWarning, maximumError: pins.budget.maximumError })}`,
  );
  assert.equal(
    bundle.preMilestoneInitialKb,
    pins.budget.preMilestoneInitialKb,
    `${RECORD_REL} measured.bundle.preMilestoneInitialKb recorded ${String(bundle.preMilestoneInitialKb)} kB, where ${BUDGET_REL} declares ${String(pins.budget.preMilestoneInitialKb)} kB`,
  );
  assert.deepEqual(
    bundle.milestoneBudgetMove,
    pins.budget.milestoneBudgetMove,
    `${RECORD_REL} measured.bundle.milestoneBudgetMove recorded ${JSON.stringify(bundle.milestoneBudgetMove)}, where ${BUDGET_REL} derives ${JSON.stringify(pins.budget.milestoneBudgetMove)}`,
  );
}

/** @param {Record<string, any>} record @returns {Array<{ rel: string, sha256: string, kind: string }>} */
function baselineEntries(record) {
  assert.ok(
    Array.isArray(record.declarations),
    `${RECORD_REL} carries no declarations list`,
  );
  assert.equal(
    record.declarations.length,
    EXPECTED_DECLARATIONS,
    `${RECORD_REL} carries ${String(record.declarations.length)} declaration row(s), where the design system is ${String(EXPECTED_DECLARATIONS)} declarations`,
  );
  assert.ok(
    Array.isArray(record.pinSuites),
    `${RECORD_REL} carries no pinSuites list`,
  );
  assert.equal(
    record.pinSuites.length,
    EXPECTED_PIN_SUITES,
    `${RECORD_REL} carries ${String(record.pinSuites.length)} pin-suite row(s), where ${String(EXPECTED_PIN_SUITES)} suites pin the design system`,
  );
  const entries = [];
  for (const [index, row] of record.declarations.entries()) {
    assert.equal(
      typeof row?.source,
      'string',
      `${RECORD_REL} declarations[${String(index)}].source is ${JSON.stringify(row?.source)}, not a path`,
    );
    assert.match(
      String(row?.sha256),
      /^[0-9a-f]{64}$/,
      `${RECORD_REL} declarations[${String(index)}].sha256 is ${JSON.stringify(row?.sha256)}, not a sha256`,
    );
    entries.push({
      rel: row.source,
      sha256: row.sha256,
      kind: `design-system declaration ${String(row?.class ?? row?.selector ?? row.source)}`,
    });
  }
  for (const [index, row] of record.pinSuites.entries()) {
    assert.equal(
      typeof row?.path,
      'string',
      `${RECORD_REL} pinSuites[${String(index)}].path is ${JSON.stringify(row?.path)}, not a path`,
    );
    assert.match(
      String(row?.sha256),
      /^[0-9a-f]{64}$/,
      `${RECORD_REL} pinSuites[${String(index)}].sha256 is ${JSON.stringify(row?.sha256)}, not a sha256`,
    );
    entries.push({
      rel: row.path,
      sha256: row.sha256,
      kind: `pin suite ${String(row.path)}`,
    });
  }
  assert.equal(
    entries.length,
    EXPECTED_HASH_READINGS,
    `the baseline names ${String(entries.length)} file(s), where ${String(EXPECTED_HASH_READINGS)} sha256 readings are expected`,
  );
  assert.equal(
    new Set(entries.map((entry) => entry.rel)).size,
    entries.length,
    `the baseline names ${String(entries.length)} row(s) over ${String(new Set(entries.map((entry) => entry.rel)).size)} distinct file(s)`,
  );
  return entries;
}

/**
 * Every baseline file's current bytes hashed against the sha256 the record recorded. A file whose
 * hash moved reddens naming the file, its current sha256 and the recorded baseline.
 * @param {Array<{ rel: string, sha256: string, kind: string }>} entries
 * @param {Map<string, Buffer>} [overrides]
 * @returns {Array<{ rel: string, current: string, recorded: string }>}
 */
function baselineReadings(entries, overrides = new Map()) {
  const readings = [];
  const failures = [];
  for (const entry of entries) {
    const bytes = overrides.has(entry.rel)
      ? overrides.get(entry.rel)
      : readRealBytes(entry.rel);
    const current = sha256(/** @type {Buffer} */ (bytes));
    readings.push({ rel: entry.rel, current, recorded: entry.sha256 });
    if (current !== entry.sha256) {
      failures.push(
        `${entry.rel} (${entry.kind}) now hashes to sha256 ${current}, and the baseline ${RECORD_REL} recorded ${entry.sha256} — the file no longer matches the baseline it was recorded at`,
      );
    }
  }
  if (failures.length > 0) assert.fail(failures.join('; '));
  return readings;
}

/**
 * Everything SC5 asserts over one set of panel texts, the baseline record and optional in-memory
 * overrides for the baseline files.
 * @param {{ routesText: string, budgetText: string, entryMainText: string, entryAppText: string, entryHtmlText: string, recordText: string }} inputs
 * @param {{ overrides?: Map<string, Buffer>, source?: string }} [options]
 * @returns {{ pins: ReturnType<typeof readPanelPins>, entry: { shellMounts: number }, readings: Array<{ rel: string, current: string, recorded: string }> }}
 */
function verifyPanel(inputs, options = {}) {
  const source = options.source ?? 'the untouched tree';
  const routesText = inputs.routesText;
  const budgetText = inputs.budgetText;
  const mainText = inputs.entryMainText;
  const appText = inputs.entryAppText;
  const htmlText = inputs.entryHtmlText;
  requireCode(routesText, ROUTES_REL, 'ts');
  requireCode(budgetText, BUDGET_REL, 'ts');
  requireCode(mainText, ENTRY_MAIN_REL, 'ts');
  requireCode(appText, ENTRY_APP_REL, 'ts');
  requireCode(htmlText, ENTRY_HTML_REL, 'html');
  const pins = readPanelPins(routesText, budgetText, mainText, htmlText);
  assertPanelPins(pins, source);
  const entry = assertEntryPins(
    pins,
    { main: mainText, app: appText, html: htmlText },
    source,
  );
  const record = parseRecord(inputs.recordText);
  assertRecordMatchesPins(record, pins);
  const entries = baselineEntries(record);
  const readings = baselineReadings(entries, options.overrides ?? new Map());
  return { pins, entry, readings };
}

// --------------------------------------------------------- mutation helpers ----

/** @param {string} declarationText @param {string} field @param {string} from @param {string} to @returns {string} */
function moveRowField(declarationText, field, from, to) {
  const pattern = new RegExp(
    `(${escapeForRegExp(field)}:\\s*')${escapeForRegExp(from)}(')`,
  );
  if (!pattern.test(declarationText)) {
    fail(`the declaration carries no ${field} ${JSON.stringify(from)} to move`);
  }
  return declarationText.replace(pattern, `$1${to}$2`);
}

/** @param {string} declarationText @param {string} component @returns {string} */
function dropRow(declarationText, component) {
  const pattern = new RegExp(
    `\\s*\\{[^{}]*component:\\s*'${escapeForRegExp(component)}'[^{}]*\\},`,
  );
  if (!pattern.test(declarationText)) {
    fail(`the declaration carries no row for ${component} to drop`);
  }
  return declarationText.replace(pattern, '');
}

/** @param {string} storyText @returns {{ start: number, end: number }} */
function firstArgsRange(storyText) {
  const start = storyText.indexOf('args: {');
  if (start === -1) fail('the story text carries no args object to move');
  const close = storyText.indexOf('}', start);
  if (close === -1) fail('the story text carries an unclosed args object');
  return { start, end: close + 1 };
}

/** @param {string} packageJsonText @param {(pkg: any) => void} mutate @returns {string} */
function mutatedPackageJson(packageJsonText, mutate) {
  const pkg = JSON.parse(packageJsonText);
  mutate(pkg);
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

// =------------------------------------------------------------------ the tests ----

describe('the untouched files pass first (AC1)', () => {
  it('AC1: the committed declaration, five stories, configuration, manifests, panel pins and baseline all pass before any mutant runs', (t) => {
    const inputs = realInputs();
    const inventory = verifyInventory(inputs);
    assert.equal(
      inventory.rows.length,
      EXPECTED_ROWS,
      `the declaration must carry ${String(EXPECTED_ROWS)} rows and carries ${String(inventory.rows.length)}`,
    );
    assert.equal(
      inventory.storyRows.length,
      inventory.rows.length,
      'one story answers one row, so the story rows must match the declaration rows',
    );
    const app = verifyStorybookApp(inputs);
    assert.deepEqual(app.stories, [EXPECTED_STORY_GLOB]);
    assert.equal(app.storyMatches.length, EXPECTED_STORIES);
    assert.equal(app.stylesheet.resolved, TOKEN_STYLESHEET);
    assert.equal(app.pin.packageJsonRange, STORYBOOK_VERSION);
    assert.equal(app.pin.lockRootRange, STORYBOOK_VERSION);
    assert.equal(app.pin.lockedVersion, STORYBOOK_VERSION);
    assert.ok(app.chain.stages.length > 0, 'the test chain carries no stage');
    assert.ok(app.chain.globs.length > 0, 'the test chain carries no glob');
    assert.ok(
      app.chain.matchedFiles > 0,
      'the chain globs matched no file under the shipped tree',
    );
    assert.deepEqual(app.chain.storyMatches, []);
    const panel = verifyPanel(inputs, { source: 'the untouched tree' });
    assert.equal(panel.pins.panelSurfaces.length, EXPECTED_PANEL_SURFACES);
    assert.equal(panel.pins.writtenRoutes.length, EXPECTED_WRITTEN_ROUTES);
    t.diagnostic(
      `untouched: DS_COMPONENTS rows ${String(inventory.rows.length)}; stories ${String(inventory.storyRows.length)} with variants ${inventory.storyRows
        .map((entry) => `${entry.row.component}=${String(entry.count)}`)
        .join(
          ', ',
        )}; test chain ${String(app.chain.stages.length)} stages and ${String(app.chain.globs.length)} globs matched ${String(app.chain.matchedFiles)} file(s) with ${String(app.chain.storyMatches.length)} story match(es); story glob ${JSON.stringify(app.stories[0] ?? '')} resolved to ${String(app.storyMatches.length)} DS story file(s); stylesheet ${app.stylesheet.spelled} -> ${app.stylesheet.resolved}; pin ${STORYBOOK_PACKAGE} ${String(app.pin.packageJsonRange)}/${String(app.pin.lockRootRange)}/${String(app.pin.lockedVersion)}; panel ${String(panel.pins.panelSurfaces.length)} PANEL_SURFACES and ${String(panel.pins.writtenRoutes.length)} written path: ' literals, budget ${JSON.stringify(panel.pins.budget.maximumWarning)}/${JSON.stringify(panel.pins.budget.maximumError)} with ${String(panel.pins.budget.preMilestoneInitialKb)} kB baseline and ${String(panel.pins.budget.milestoneBudgetMove.costKb)} kB ${String(panel.pins.budget.milestoneBudgetMove.milestone)} move to ${String(panel.pins.budget.milestoneBudgetMove.ceilingKb)} kB; baseline hashes ${String(panel.readings.length)} of ${String(EXPECTED_HASH_READINGS)} matched`,
    );
  });

  it("AC1/E10: the readers answer deep-equal on a second call and the suite's own mutants write nothing into the inputs they are handed", (t) => {
    const inputs = realInputs();
    const before = snapshotInputs(inputs);
    const rows = realRows();
    const inventoryOne = readDsInventory(inputs.declarationText);
    const inventoryTwo = readDsInventory(inputs.declarationText);
    assert.deepEqual(inventoryTwo, inventoryOne);
    assert.notEqual(inventoryTwo, inventoryOne);
    assert.notEqual(inventoryTwo.rows, inventoryOne.rows);
    for (const row of rows) {
      const storyText = inputs.storyTexts.get(row.story);
      assert.ok(typeof storyText === 'string', `${row.story} is not readable`);
      const first = readStory(storyText);
      const second = readStory(storyText);
      assert.deepEqual(second, first);
      assert.notEqual(second, first);
      assert.notEqual(second.variants, first.variants);
    }
    const configOne = readStorybookConfig(inputs.mainText, inputs.previewText);
    const configTwo = readStorybookConfig(inputs.mainText, inputs.previewText);
    assert.deepEqual(configTwo, configOne);
    assert.notEqual(configTwo, configOne);
    const chainOne = readTestChain(inputs.packageJsonText, inputs.projectText);
    const chainTwo = readTestChain(inputs.packageJsonText, inputs.projectText);
    assert.deepEqual(chainTwo, chainOne);
    assert.notEqual(chainTwo, chainOne);
    const pinOne = readDependencyPin(
      inputs.packageJsonText,
      inputs.packageLockText,
      STORYBOOK_PACKAGE,
    );
    const pinTwo = readDependencyPin(
      inputs.packageJsonText,
      inputs.packageLockText,
      STORYBOOK_PACKAGE,
    );
    assert.deepEqual(pinTwo, pinOne);
    assert.notEqual(pinTwo, pinOne);
    const panelOne = readPanelPins(
      inputs.routesText,
      inputs.budgetText,
      inputs.entryMainText,
      inputs.entryHtmlText,
    );
    const panelTwo = readPanelPins(
      inputs.routesText,
      inputs.budgetText,
      inputs.entryMainText,
      inputs.entryHtmlText,
    );
    assert.deepEqual(panelTwo, panelOne);
    assert.notEqual(panelTwo, panelOne);
    assert.notEqual(panelTwo.panelSurfaces, panelOne.panelSurfaces);

    // Mutating a clone's maps and tree list must leave the real inputs untouched.
    const clone = cloneInputs(inputs);
    clone.storyTexts.set(rows[0].story, '// mutated copy\n');
    clone.sourceTexts.set(rows[0].source, '// mutated copy\n');
    clone.treeFiles.push('planted-temp.stories.ts');
    assert.deepEqual(
      snapshotInputs(inputs),
      before,
      "the suite's own mutant helpers wrote into the inputs they were handed",
    );
    // Running a reader mutant over the real inputs moves nothing in them either.
    const dropLast = {
      readDsInventory,
      readStory: (text) => {
        const story = readStory(text);
        return { ...story, variants: story.variants.slice(0, -1) };
      },
    };
    reddens(
      () => verifyInventory(inputs, { readers: dropLast }),
      'the purity probe reader mutant',
    );
    assert.deepEqual(
      snapshotInputs(inputs),
      before,
      'a reader mutant wrote into the real inputs it was handed (E10, N10)',
    );
    t.diagnostic(
      `E10: readDsInventory, readStory, readStorybookConfig, readTestChain, readDependencyPin and readPanelPins each answered deep-equal on a second call with fresh objects; the real inputs are unchanged after every mutant and one clone mutation`,
    );
  });
});

describe('the SC1 mutants redden (AC2; E1-E4, E6-E9, N1-N4)', () => {
  it('SC1: a removed row, an added sixth row and a zero-row declaration each redden naming the count or row moved', (t) => {
    const inputs = realInputs();
    const rows = realRows();
    const last = rows[rows.length - 1];
    assert.ok(last !== undefined, 'the declaration carries no row to drop');

    const dropped = dropRow(inputs.declarationText, last.component);
    const droppedFailure = reddens(
      () => verifyInventory({ ...inputs, declarationText: dropped }),
      'a removed declaration row',
    );
    assertNames(
      ['carries 4', 'exactly 5 rows'],
      droppedFailure,
      'a removed declaration row',
    );
    t.diagnostic(`SC1 removed-row mutant red: ${droppedFailure.message}`);

    const sixth = `  {
    component: 'SyntheticSixthComponent',
    selector: 'app-synthetic-sixth',
    source: 'apps/angular-ai-devtools/src/ds/synthetic-sixth.ts',
    story: 'apps/angular-ai-devtools/src/ds/synthetic-sixth.stories.ts',
  },
`;
    const appended = mutateText(
      inputs.declarationText,
      '\n] as const;',
      `\n${sixth}] as const;`,
      'appending a sixth declaration row',
    );
    const sixthFailure = reddens(
      () => verifyInventory({ ...inputs, declarationText: appended }),
      'an added sixth declaration row',
    );
    assertNames(
      [
        'carries 6',
        'SyntheticSixthComponent',
        'app-synthetic-sixth',
        'exactly 5 rows',
      ],
      sixthFailure,
      'an added sixth declaration row',
    );
    t.diagnostic(`SC1 sixth-row mutant red: ${sixthFailure.message}`);

    const zeroRows = `${['export', 'const', 'DS_COMPONENTS'].join(' ')}: readonly DsComponentRow[] = [
] as const;
`;
    const zeroFailure = reddens(
      () => verifyInventory({ ...inputs, declarationText: zeroRows }),
      'a zero-row declaration',
    );
    assertNames([DECL_REL, 'zero rows'], zeroFailure, 'a zero-row declaration');
    t.diagnostic(`SC1 zero-row mutant red: ${zeroFailure.message}`);
  });

  it('SC1: an absent story and an emptied, dropped or undefined-only args object each redden naming the row and file', (t) => {
    const inputs = realInputs();
    const rows = realRows();
    const first = rows[0];
    const second = rows[1] ?? rows[0];
    assert.ok(first !== undefined && second !== undefined);

    {
      const mutant = cloneInputs(inputs);
      mutant.treeFiles = mutant.treeFiles.filter(
        (file) => file !== first.story,
      );
      const failure = reddens(
        () => verifyInventory(mutant),
        'a story file absent from the tree file list',
      );
      assertNames(
        [
          first.component,
          first.selector,
          first.story,
          'absent from the shipped tree file list',
        ],
        failure,
        'a story file absent from the tree file list',
      );
      t.diagnostic(`SC1 absent-story mutant red: ${failure.message}`);
    }

    const secondText = inputs.storyTexts.get(second.story);
    assert.ok(
      typeof secondText === 'string',
      `${second.story} is not readable`,
    );
    const range = firstArgsRange(secondText);

    {
      const mutant = cloneInputs(inputs);
      mutant.storyTexts.set(
        second.story,
        `${secondText.slice(0, range.start)}args: {}${secondText.slice(range.end)}`,
      );
      const failure = reddens(
        () => verifyInventory(mutant),
        'an emptied args object',
      );
      assertNames(
        [second.component, second.selector, second.story, 'empty args object'],
        failure,
        'an emptied args object',
      );
      t.diagnostic(`SC1 emptied-args mutant red: ${failure.message}`);
    }

    {
      const mutant = cloneInputs(inputs);
      mutant.storyTexts.set(
        second.story,
        `${secondText.slice(0, range.start)}args: { only: undefined }${secondText.slice(range.end)}`,
      );
      const failure = reddens(
        () => verifyInventory(mutant),
        'an args object carrying only undefined',
      );
      assertNames(
        [second.component, second.selector, second.story, 'only', 'undefined'],
        failure,
        'an args object carrying only undefined',
      );
      t.diagnostic(`SC1 undefined-args mutant red: ${failure.message}`);
    }

    {
      const mutant = cloneInputs(inputs);
      const withoutArgs = `${secondText.slice(0, range.start).replace(/,\s*$/, '')}${secondText.slice(range.end).replace(/^\s*,/, '')}`;
      mutant.storyTexts.set(second.story, withoutArgs);
      const failure = reddens(
        () => verifyInventory(mutant),
        'a dropped args object',
      );
      assertNames(
        [second.component, second.selector, second.story, 'no args object'],
        failure,
        'a dropped args object',
      );
      t.diagnostic(`SC1 dropped-args mutant red: ${failure.message}`);
    }
  });

  it('SC1: a neighbour import with a similar selector, a re-exported import and a component copy inside the story each redden naming the component, selector and file', (t) => {
    const inputs = realInputs();
    const rows = realRows();
    const answerRow =
      rows.find((row) => row.selector === 'app-answer') ?? rows[1] ?? rows[0];
    assert.ok(answerRow !== undefined);

    {
      const neighbourSource = answerRow.source.replace(
        /\.ts$/,
        '.neighbour.ts',
      );
      const neighbourText = `@Component({
  selector: 'app-answer-block',
})
export class AnswerBlockNeighbourComponent {}
`;
      const neighbourSpec = path.posix
        .relative(
          path.posix.dirname(answerRow.story),
          neighbourSource.replace(/\.ts$/, ''),
        )
        .split(path.sep)
        .join('/');
      const answerStory = inputs.storyTexts.get(answerRow.story);
      assert.ok(
        typeof answerStory === 'string',
        `${answerRow.story} is not readable`,
      );
      const answerRead = readStory(answerStory);
      assert.ok(answerStory.includes(answerRead.importSpecifier));
      assert.notEqual(neighbourSpec, answerRead.importSpecifier);
      const mutant = cloneInputs(inputs);
      mutant.sourceTexts.set(neighbourSource, neighbourText);
      mutant.treeFiles = [...mutant.treeFiles, neighbourSource];
      mutant.declarationText = moveRowField(
        mutant.declarationText,
        'source',
        answerRow.source,
        neighbourSource,
      );
      mutant.storyTexts.set(
        answerRow.story,
        answerStory.replace(answerRead.importSpecifier, neighbourSpec),
      );
      const failure = reddens(
        () => verifyInventory(mutant),
        'a story pointed at a neighbouring component with a similar selector',
      );
      assertNames(
        [
          answerRow.component,
          answerRow.selector,
          'app-answer-block',
          neighbourSource,
          'declares selector',
        ],
        failure,
        'a story pointed at a neighbouring component with a similar selector',
      );
      t.diagnostic(`SC1 neighbour-import mutant red: ${failure.message}`);
    }

    {
      const row = rows[0];
      assert.ok(row !== undefined);
      const storyText = inputs.storyTexts.get(row.story);
      assert.ok(typeof storyText === 'string');
      const storyRead = readStory(storyText);
      const barrelSpec = '../app/ds-barrel';
      assert.ok(storyText.includes(storyRead.importSpecifier));
      const mutant = cloneInputs(inputs);
      mutant.storyTexts.set(
        row.story,
        storyText.replace(storyRead.importSpecifier, barrelSpec),
      );
      const failure = reddens(
        () => verifyInventory(mutant),
        'a story importing through a re-export file',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          barrelSpec,
          "not to the row's declared source",
        ],
        failure,
        'a story importing through a re-export file',
      );
      t.diagnostic(`SC1 re-exported-import mutant red: ${failure.message}`);
    }

    {
      const row = rows[0];
      assert.ok(row !== undefined);
      const storyText = inputs.storyTexts.get(row.story);
      assert.ok(typeof storyText === 'string');
      const copyCode = '\nclass PanelCopyDeclaredInStory {}\n';
      const mutatedStory = mutateText(
        storyText,
        'export default {',
        `${copyCode}export default {`,
        'declaring a component copy inside the story',
      );
      const mutant = cloneInputs(inputs);
      mutant.storyTexts.set(row.story, mutatedStory);
      const failure = reddens(
        () => verifyInventory(mutant),
        'a component copy declared inside the story',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          'class PanelCopyDeclaredInStory',
          'component copy',
        ],
        failure,
        'a component copy declared inside the story',
      );
      t.diagnostic(`SC1 in-story-copy mutant red: ${failure.message}`);
    }
  });
});

describe('the SC2 mutants redden (AC2; E1-E4, E6-E9, N1-N4)', () => {
  it('SC2: a dropped last variant, a default-export-only story, an invented variant and two merged variants each redden naming the variant or file', (t) => {
    const inputs = realInputs();
    const rows = realRows();
    const row = rows[0];
    assert.ok(row !== undefined);
    const storyText = inputs.storyTexts.get(row.story);
    assert.ok(typeof storyText === 'string');
    const exported = namedExportsInStory(storyText);
    assert.ok(
      exported.length >= 2,
      `${row.story} must export at least two named variants`,
    );
    const lastVariant = exported[exported.length - 1];

    {
      const dropLast = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          return { ...story, variants: story.variants.slice(0, -1) };
        },
      };
      const failure = reddens(
        () => verifyInventory(inputs, { readers: dropLast }),
        'a dropped last variant',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          lastVariant,
          'dropped',
          `${String(exported.length - 1)} variant row(s)`,
          `${String(exported.length)} named story export`,
        ],
        failure,
        'a dropped last variant',
      );
      t.diagnostic(`SC2 dropped-last-variant mutant red: ${failure.message}`);
    }

    {
      const marker = storyText.indexOf('\nexport const ');
      assert.ok(marker > 0, `${row.story} carries no named export marker`);
      const defaultOnly = `${storyText.slice(0, marker)}\n`;
      const mutant = cloneInputs(inputs);
      mutant.storyTexts.set(row.story, defaultOnly);
      const failure = reddens(
        () => verifyInventory(mutant),
        'a default-export-only story',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          'zero variants',
          'default export',
        ],
        failure,
        'a default-export-only story',
      );
      t.diagnostic(`SC2 default-only-story mutant red: ${failure.message}`);
    }

    {
      const inventedName = 'InventedVariant';
      const invent = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          return {
            ...story,
            variants: [
              ...story.variants,
              {
                name: inventedName,
                args: story.args === null ? null : { ...story.args },
                override: null,
              },
            ],
          };
        },
      };
      const failure = reddens(
        () => verifyInventory(inputs, { readers: invent }),
        'a variant reported that the file does not export',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          inventedName,
          'invented',
          `${String(exported.length + 1)} variant row(s)`,
        ],
        failure,
        'a variant reported that the file does not export',
      );
      t.diagnostic(`SC2 invented-variant mutant red: ${failure.message}`);
    }

    {
      const merge = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          if (story.variants.length < 2) return story;
          const [first, second] = story.variants;
          if (first === undefined || second === undefined) return story;
          const merged = {
            name: `${first.name}+${second.name}`,
            args: first.args === null ? null : { ...first.args },
            override: first.override === null ? null : { ...first.override },
          };
          return {
            ...story,
            variants: [merged, ...story.variants.slice(2)],
          };
        },
      };
      const mergedName = `${exported[0] ?? ''}+${exported[1] ?? ''}`;
      const failure = reddens(
        () => verifyInventory(inputs, { readers: merge }),
        'two variants merged into one row',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          mergedName,
          'dropped',
          'invented',
        ],
        failure,
        'two variants merged into one row',
      );
      t.diagnostic(`SC2 merged-variants mutant red: ${failure.message}`);
    }
  });

  it('SC2: a hardcoded count including the corpus total of eleven reddens naming the number and the list length', (t) => {
    const inputs = realInputs();
    const rows = realRows();
    const row = rows[0];
    assert.ok(row !== undefined);
    const real = verifyInventory(inputs);
    const count = real.storyRows[0]?.count;
    assert.ok(typeof count === 'number' && count > 0);
    const corpusTotal = real.storyRows.reduce(
      (sum, entry) => sum + entry.count,
      0,
    );
    assert.equal(
      corpusTotal,
      11,
      `the variant corpus total is ${String(corpusTotal)}, where the committed eleven story files carry eleven variants together`,
    );
    for (const [hardcoded, label] of [
      [1, 'a typed count of 1'],
      [corpusTotal, 'the corpus total of eleven'],
    ]) {
      assert.notEqual(
        hardcoded,
        count,
        `${row.story} carries ${String(count)} variant(s), so ${label} would not move the count`,
      );
      const failure = reddens(
        () => verifyInventory(inputs, { variantCount: () => hardcoded }),
        `${label} hardcoded for every story`,
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          `variant count ${String(hardcoded)}`,
          `${String(count)} row(s)`,
        ],
        failure,
        `${label} hardcoded for every story`,
      );
      t.diagnostic(`SC2 ${label} mutant red: ${failure.message}`);
    }
  });

  it('SC2: an override replacing the meta args and a reader returning only the override each redden naming the variant and arg', (t) => {
    const inputs = realInputs();
    const rows = realRows();
    let target = null;
    for (const row of rows) {
      const storyText = inputs.storyTexts.get(row.story);
      if (typeof storyText !== 'string') continue;
      const story = readStory(storyText);
      const variant = story.variants.find(
        (entry) =>
          entry.override !== null && Object.keys(entry.override).length > 0,
      );
      if (variant !== undefined) {
        target = { row, storyText, story, variant };
        break;
      }
    }
    assert.ok(
      target !== null,
      'no committed variant declares a non-empty override beside the meta args',
    );

    {
      const pattern = new RegExp(
        `(export\\s+const\\s+${escapeForRegExp(target.variant.name)}\\s*=\\s*\\{\\s*args:\\s*\\{)([^}]*)(\\})`,
      );
      const match = pattern.exec(target.storyText);
      assert.ok(
        match !== null,
        `${target.row.story} carries no args object for variant ${target.variant.name}`,
      );
      const inner = (match[2] ?? '').replace(/\s*$/, '');
      const mutatedStory = target.storyText.replace(
        match[0],
        `${match[1] ?? ''}${inner}, inventedArg: 'replacing'${match[3] ?? ''}`,
      );
      assert.notEqual(mutatedStory, target.storyText);
      const mutant = cloneInputs(inputs);
      mutant.storyTexts.set(target.row.story, mutatedStory);
      const failure = reddens(
        () => verifyInventory(mutant),
        'an override replacing rather than sitting beside the meta args',
      );
      assertNames(
        [
          target.row.component,
          target.row.selector,
          target.row.story,
          target.variant.name,
          'inventedArg',
          'replaces rather than inherits the meta args',
        ],
        failure,
        'an override replacing rather than sitting beside the meta args',
      );
      t.diagnostic(`SC2 override-replacing mutant red: ${failure.message}`);
    }

    {
      const replace = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          return {
            ...story,
            variants: story.variants.map((variant) => ({
              ...variant,
              args:
                variant.override === null
                  ? variant.args
                  : { ...variant.override },
            })),
          };
        },
      };
      const failure = reddens(
        () => verifyInventory(inputs, { readers: replace }),
        'a reader returning only the variant override as its inherited args',
      );
      assertNames(
        [
          target.row.component,
          target.row.selector,
          target.row.story,
          'inherited args',
          'rather than the meta args',
        ],
        failure,
        'a reader returning only the variant override as its inherited args',
      );
      t.diagnostic(`SC2 override-replaces-args mutant red: ${failure.message}`);
    }
  });

  it('SC2: trimmed, case-folded, Unicode-normalised, HTML-interpreted and number-coerced names, keys or values each redden naming the value', (t) => {
    const inputs = realInputs();
    const rows = realRows();
    const row = rows[0];
    assert.ok(row !== undefined);
    const storyText = inputs.storyTexts.get(row.story);
    assert.ok(typeof storyText === 'string');
    const realStory = readStory(storyText);
    assert.ok(realStory.args !== null);
    const firstKey = Object.keys(realStory.args)[0];
    assert.ok(firstKey !== undefined);
    const firstValue = realStory.args[firstKey];
    assert.ok(
      typeof firstValue === 'string' && firstValue.trim() !== '',
      `${row.story}'s first meta arg is not a non-empty string`,
    );
    const exported = namedExportsInStory(storyText);
    assert.ok(exported.length > 0);

    {
      const original = exported[0] ?? '';
      const folded = original.toLowerCase();
      assert.notEqual(folded, original);
      const foldNames = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          return {
            ...story,
            variants: story.variants.map((variant) => ({
              ...variant,
              name: variant.name.toLowerCase(),
            })),
          };
        },
      };
      const failure = reddens(
        () => verifyInventory(inputs, { readers: foldNames }),
        'case-folded variant names',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          original,
          folded,
          'dropped',
          'invented',
        ],
        failure,
        'case-folded variant names',
      );
      t.diagnostic(`SC2 case-folded-name mutant red: ${failure.message}`);
    }

    {
      const foldedKey = firstKey.toLowerCase();
      assert.notEqual(foldedKey, firstKey);
      const foldKeys = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          if (story.args === null) return story;
          const folded = {};
          for (const [key, value] of Object.entries(story.args)) {
            folded[key.toLowerCase()] = value;
          }
          return {
            ...story,
            args: folded,
            variants: story.variants.map((variant) => ({
              ...variant,
              args: variant.args === null ? null : { ...folded },
            })),
          };
        },
      };
      const failure = reddens(
        () => verifyInventory(inputs, { readers: foldKeys }),
        'case-folded arg keys',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          foldedKey,
          'not carried verbatim',
        ],
        failure,
        'case-folded arg keys',
      );
      t.diagnostic(`SC2 case-folded-key mutant red: ${failure.message}`);
    }

    {
      const padded = `  ${firstValue}  `;
      const anchor = `${firstKey}: '${firstValue}'`;
      const paddedStory = mutateText(
        storyText,
        anchor,
        `${firstKey}: '${padded}'`,
        'padding a meta arg value',
      );
      const trimValues = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          if (story.args === null) return story;
          const trimmed = {};
          for (const [key, value] of Object.entries(story.args)) {
            trimmed[key] = typeof value === 'string' ? value.trim() : value;
          }
          return {
            ...story,
            args: trimmed,
            variants: story.variants.map((variant) => ({
              ...variant,
              args: variant.args === null ? null : { ...trimmed },
            })),
          };
        },
      };
      const mutant = cloneInputs(inputs);
      mutant.storyTexts.set(row.story, paddedStory);
      const failure = reddens(
        () => verifyInventory(mutant, { readers: trimValues }),
        'trimmed arg values',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          firstKey,
          firstValue,
          'not carry verbatim',
        ],
        failure,
        'trimmed arg values',
      );
      t.diagnostic(`SC2 trimmed-value mutant red: ${failure.message}`);
    }

    {
      const folded = firstValue.toLowerCase();
      assert.notEqual(folded, firstValue);
      const foldValues = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          if (story.args === null) return story;
          const foldedArgs = {};
          for (const [key, value] of Object.entries(story.args)) {
            foldedArgs[key] =
              typeof value === 'string' ? value.toLowerCase() : value;
          }
          return {
            ...story,
            args: foldedArgs,
            variants: story.variants.map((variant) => ({
              ...variant,
              args: variant.args === null ? null : { ...foldedArgs },
            })),
          };
        },
      };
      const failure = reddens(
        () => verifyInventory(inputs, { readers: foldValues }),
        'case-folded arg values',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          firstKey,
          folded,
          'not carry verbatim',
        ],
        failure,
        'case-folded arg values',
      );
      t.diagnostic(`SC2 case-folded-value mutant red: ${failure.message}`);
    }

    {
      let unicodeTarget = null;
      for (const candidate of rows) {
        const candidateText = inputs.storyTexts.get(candidate.story);
        if (typeof candidateText !== 'string') continue;
        const candidateStory = readStory(candidateText);
        if (candidateStory.args === null) continue;
        for (const [key, value] of Object.entries(candidateStory.args)) {
          if (typeof value === 'string' && value.normalize('NFD') !== value) {
            unicodeTarget = {
              row: candidate,
              key,
              normalized: value.normalize('NFD'),
            };
            break;
          }
        }
        if (unicodeTarget !== null) break;
      }
      assert.ok(
        unicodeTarget !== null,
        'no committed meta arg carries a code point NFD would move',
      );
      const normalize = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          if (story.args === null) return story;
          const normalized = {};
          for (const [key, value] of Object.entries(story.args)) {
            normalized[key] =
              typeof value === 'string' ? value.normalize('NFD') : value;
          }
          return {
            ...story,
            args: normalized,
            variants: story.variants.map((variant) => ({
              ...variant,
              args: variant.args === null ? null : { ...normalized },
            })),
          };
        },
      };
      const failure = reddens(
        () => verifyInventory(inputs, { readers: normalize }),
        'Unicode-normalised arg values',
      );
      assertNames(
        [
          unicodeTarget.row.component,
          unicodeTarget.row.selector,
          unicodeTarget.row.story,
          unicodeTarget.key,
          unicodeTarget.normalized,
          'not carry verbatim',
        ],
        failure,
        'Unicode-normalised arg values',
      );
      t.diagnostic(
        `SC2 unicode-normalised-value mutant red: ${failure.message}`,
      );
    }

    {
      let htmlTarget = null;
      for (const candidate of rows) {
        const candidateText = inputs.storyTexts.get(candidate.story);
        if (typeof candidateText !== 'string') continue;
        const candidateStory = readStory(candidateText);
        if (candidateStory.args === null) continue;
        for (const [key, value] of Object.entries(candidateStory.args)) {
          if (typeof value === 'string' && /<[^>]+>/.test(value)) {
            htmlTarget = {
              row: candidate,
              key,
              interpreted: value.replace(/<[^>]+>/g, ''),
            };
            break;
          }
        }
        if (htmlTarget !== null) break;
      }
      assert.ok(
        htmlTarget !== null,
        'no committed meta arg carries markup HTML interpretation would move',
      );
      const interpretHtml = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          if (story.args === null) return story;
          const interpreted = {};
          for (const [key, value] of Object.entries(story.args)) {
            interpreted[key] =
              typeof value === 'string' ? value.replace(/<[^>]+>/g, '') : value;
          }
          return {
            ...story,
            args: interpreted,
            variants: story.variants.map((variant) => ({
              ...variant,
              args: variant.args === null ? null : { ...interpreted },
            })),
          };
        },
      };
      const failure = reddens(
        () => verifyInventory(inputs, { readers: interpretHtml }),
        'HTML-interpreted arg values',
      );
      assertNames(
        [
          htmlTarget.row.component,
          htmlTarget.row.selector,
          htmlTarget.row.story,
          htmlTarget.key,
          htmlTarget.interpreted,
          'not carry verbatim',
        ],
        failure,
        'HTML-interpreted arg values',
      );
      t.diagnostic(`SC2 html-interpreted-value mutant red: ${failure.message}`);
    }

    {
      const anchor = `${firstKey}: '${firstValue}'`;
      const numericStory = mutateText(
        storyText,
        anchor,
        `${firstKey}: '42'`,
        'planting a numeric-looking arg value',
      );
      const coerce = {
        readDsInventory,
        readStory: (text) => {
          const story = readStory(text);
          if (story.args === null) return story;
          const coerced = {};
          for (const [key, value] of Object.entries(story.args)) {
            coerced[key] =
              typeof value === 'string' && /^\d+(?:\.\d+)?$/.test(value)
                ? Number(value)
                : value;
          }
          return {
            ...story,
            args: coerced,
            variants: story.variants.map((variant) => ({
              ...variant,
              args: variant.args === null ? null : { ...coerced },
            })),
          };
        },
      };
      const mutant = cloneInputs(inputs);
      mutant.storyTexts.set(row.story, numericStory);
      const failure = reddens(
        () => verifyInventory(mutant, { readers: coerce }),
        'an arg value coerced to a number',
      );
      assertNames(
        [
          row.component,
          row.selector,
          row.story,
          firstKey,
          '42',
          'numeric coercion',
        ],
        failure,
        'an arg value coerced to a number',
      );
      t.diagnostic(`SC2 numeric-coercion mutant red: ${failure.message}`);
    }
  });
});

describe('the SC3 mutants redden (AC3; E11, E12, N5, N7)', () => {
  it('SC3: a test-storybook stage, a storybook test call, an @storybook/addon-vitest stage and an @storybook/test-runner stage each redden naming the stage', (t) => {
    const inputs = realInputs();
    const cases = [
      {
        label: 'a test-storybook stage',
        mutate: (pkg) => {
          pkg.scripts.test = `${pkg.scripts.test} && npm run test-storybook`;
          pkg.scripts['test:storybook'] = 'npx test-storybook';
        },
        expect: ['test-storybook', 'npm run test-storybook'],
      },
      {
        label: 'a storybook test stage',
        mutate: (pkg) => {
          pkg.scripts.test = `${pkg.scripts.test} && npx storybook test`;
        },
        expect: ['storybook test', 'npx storybook test'],
      },
      {
        label: 'an @storybook/addon-vitest stage',
        mutate: (pkg) => {
          pkg.scripts.test = `${pkg.scripts.test} && npm run test:storybook`;
          pkg.scripts['test:storybook'] =
            'npx vitest run --project @storybook/addon-vitest';
        },
        expect: [
          '@storybook/addon-vitest',
          'npx vitest run --project @storybook/addon-vitest',
        ],
      },
      {
        label: 'an @storybook/test-runner stage',
        mutate: (pkg) => {
          pkg.scripts.test = `${pkg.scripts.test} && npm run test:storybook`;
          pkg.scripts['test:storybook'] =
            'npx playwright test --config @storybook/test-runner';
        },
        expect: [
          '@storybook/test-runner',
          'npx playwright test --config @storybook/test-runner',
        ],
      },
    ];
    for (const one of cases) {
      const packageJsonText = mutatedPackageJson(
        inputs.packageJsonText,
        one.mutate,
      );
      const failure = reddens(
        () =>
          verifyStorybookApp({
            ...cloneInputs(inputs),
            packageJsonText,
          }),
        one.label,
      );
      assertNames(one.expect, failure, one.label);
      t.diagnostic(`SC3 ${one.label} mutant red: ${failure.message}`);
    }
  });

  it('SC3: a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file', (t) => {
    const inputs = realInputs();
    const cases = [
      {
        label: 'a *.spec.ts story file under the panel app',
        file: 'apps/angular-ai-devtools/src/app/panel-demo.stories.spec.ts',
        glob: '**/*.spec.ts',
      },
      {
        label: 'a *.spec.ts story file under src',
        file: 'src/panel/panel-demo.stories.spec.ts',
        glob: 'src/**/*.spec.ts',
      },
    ];
    for (const one of cases) {
      const treeFiles = [...inputs.treeFiles, one.file];
      const failure = reddens(
        () =>
          verifyStorybookApp({
            ...cloneInputs(inputs),
            treeFiles,
          }),
        one.label,
      );
      assertNames([one.glob, one.file], failure, one.label);
      t.diagnostic(`SC3 ${one.label} mutant red: ${failure.message}`);
    }
  });
});

describe('the SC4 mutants redden (AC3; E13, E14, E15, N5, N7)', () => {
  it('SC4: an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path', (t) => {
    const inputs = realInputs();
    {
      const mainText = `export default {
  stories: [],
};
`;
      const failure = reddens(
        () => verifyStorybookApp({ ...cloneInputs(inputs), mainText }),
        'an empty story list',
      );
      assertNames(
        [MAIN_REL, 'empty', '0 globs'],
        failure,
        'an empty story list',
      );
      t.diagnostic(`SC4 empty-story-list mutant red: ${failure.message}`);
    }
    {
      const emptyGlob =
        '../apps/angular-ai-devtools/src/directory-holding-no-stories/*.stories.ts';
      const mainText = `export default {
  stories: ['${emptyGlob}'],
};
`;
      const failure = reddens(
        () => verifyStorybookApp({ ...cloneInputs(inputs), mainText }),
        'a story glob at a directory holding no stories',
      );
      assertNames(
        [emptyGlob, 'zero files', MAIN_REL],
        failure,
        'a story glob at a directory holding no stories',
      );
      t.diagnostic(`SC4 empty-glob mutant red: ${failure.message}`);
    }
    {
      const treeFiles = inputs.treeFiles.filter((file) => file !== MAIN_REL);
      const failure = reddens(
        () =>
          verifyStorybookApp({
            ...cloneInputs(inputs),
            treeFiles,
          }),
        'a missing main configuration in the tree file list',
      );
      assertNames(
        [MAIN_REL, 'missing'],
        failure,
        'a missing main configuration',
      );
      t.diagnostic(`SC4 missing-main-config mutant red: ${failure.message}`);
    }
    {
      const treeFiles = inputs.treeFiles.filter((file) => file !== PREVIEW_REL);
      const failure = reddens(
        () =>
          verifyStorybookApp({
            ...cloneInputs(inputs),
            treeFiles,
          }),
        'a missing preview configuration in the tree file list',
      );
      assertNames(
        [PREVIEW_REL, 'missing'],
        failure,
        'a missing preview configuration',
      );
      t.diagnostic(`SC4 missing-preview-config mutant red: ${failure.message}`);
    }
    {
      const failure = reddens(
        () =>
          verifyStorybookApp({
            ...cloneInputs(inputs),
            mainText: null,
          }),
        'a configuration text the suite cannot find',
      );
      assertNames(
        [MAIN_REL, 'missing'],
        failure,
        'a configuration text the suite cannot find',
      );
      t.diagnostic(`SC4 unfindable-config-text mutant red: ${failure.message}`);
    }
    {
      const root = mkdtempSync(path.join(tmpdir(), 'm078-ds-story-mutants-'));
      THROWAWAY_ROOTS.push(root);
      try {
        const configDir = path.join(root, '.storybook');
        mkdirSync(configDir, { recursive: true });
        writeFileSync(path.join(configDir, 'main.ts'), inputs.mainText, 'utf8');
        writeFileSync(
          path.join(configDir, 'preview.ts'),
          inputs.previewText,
          'utf8',
        );
        const copiedMain = readFileSync(
          path.join(configDir, 'main.ts'),
          'utf8',
        );
        const copiedPreview = readFileSync(
          path.join(configDir, 'preview.ts'),
          'utf8',
        );
        assert.equal(copiedMain, inputs.mainText);
        assert.equal(copiedPreview, inputs.previewText);
        verifyStorybookApp({
          ...cloneInputs(inputs),
          mainText: copiedMain,
          previewText: copiedPreview,
        });
        const mainPath = path.join(configDir, 'main.ts');
        rmSync(mainPath, { force: true });
        const missingMain = existsSync(mainPath)
          ? readFileSync(mainPath, 'utf8')
          : null;
        const failure = reddens(
          () =>
            verifyStorybookApp({
              ...cloneInputs(inputs),
              mainText: missingMain,
            }),
          'a configuration missing from a throwaway copy',
        );
        assertNames(
          [MAIN_REL, 'missing'],
          failure,
          'a configuration missing from a throwaway copy',
        );
        t.diagnostic(
          `SC4 throwaway-copy missing-config mutant red: ${failure.message} (throwaway root ${root})`,
        );
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    }
  });

  it('SC4: a second glob covering panel surface showcase stories reddens naming the extra glob and the file it pulled in', (t) => {
    const inputs = realInputs();
    const showcaseGlob = '../apps/angular-ai-devtools/showcase/*.stories.ts';
    const plantedShowcase =
      'apps/angular-ai-devtools/showcase/panel-demo.stories.ts';
    const mainText = `export default {
  stories: ['${EXPECTED_STORY_GLOB}', '${showcaseGlob}'],
};
`;
    const treeFiles = [...inputs.treeFiles, plantedShowcase];
    const failure = reddens(
      () =>
        verifyStorybookApp({
          ...cloneInputs(inputs),
          mainText,
          treeFiles,
        }),
      'a second glob covering panel surface showcase stories',
    );
    assertNames(
      ['2 globs', showcaseGlob, plantedShowcase],
      failure,
      'a second glob covering panel surface showcase stories',
    );
    t.diagnostic(`SC4 second-glob mutant red: ${failure.message}`);
  });

  it('SC4: a stylesheet the design system does not ship reddens naming the stylesheet and the token stylesheet', (t) => {
    const inputs = realInputs();
    const unknown = '../apps/angular-ai-devtools/src/not-shipped.css';
    const previewText = `import '${unknown}';

export default {};
`;
    const failure = reddens(
      () => verifyStorybookApp({ ...cloneInputs(inputs), previewText }),
      'a stylesheet the design system does not ship',
    );
    assertNames(
      [unknown, TOKEN_STYLESHEET],
      failure,
      'a stylesheet the design system does not ship',
    );
    t.diagnostic(`SC4 unshipped-stylesheet mutant red: ${failure.message}`);
  });

  it('SC4: one pin manifest edited without the other reddens naming both files and both values', (t) => {
    const inputs = realInputs();
    {
      const packageJsonText = inputs.packageJsonText.replace(
        `"${STORYBOOK_PACKAGE}": "${STORYBOOK_VERSION}"`,
        `"${STORYBOOK_PACKAGE}": "11.0.7"`,
      );
      assert.notEqual(
        packageJsonText,
        inputs.packageJsonText,
        'the package.json pin mutant could not be applied',
      );
      const failure = reddens(
        () =>
          verifyStorybookApp({
            ...cloneInputs(inputs),
            packageJsonText,
          }),
        'package.json edited without package-lock.json',
      );
      assertNames(
        [PACKAGE_REL, PACKAGE_LOCK_REL, '11.0.7', STORYBOOK_VERSION],
        failure,
        'package.json edited without package-lock.json',
      );
      t.diagnostic(`SC4 package-only pin mutant red: ${failure.message}`);
    }
    {
      const packageLockText = inputs.packageLockText.replace(
        `"${STORYBOOK_PACKAGE}": "${STORYBOOK_VERSION}"`,
        `"${STORYBOOK_PACKAGE}": "11.0.5"`,
      );
      assert.notEqual(
        packageLockText,
        inputs.packageLockText,
        'the package-lock.json pin mutant could not be applied',
      );
      const failure = reddens(
        () =>
          verifyStorybookApp({
            ...cloneInputs(inputs),
            packageLockText,
          }),
        'package-lock.json edited without package.json',
      );
      assertNames(
        [PACKAGE_REL, PACKAGE_LOCK_REL, '11.0.5', STORYBOOK_VERSION],
        failure,
        'package-lock.json edited without package.json',
      );
      t.diagnostic(`SC4 lock-only pin mutant red: ${failure.message}`);
    }
  });
});

describe('the SC5 mutants redden (AC4; E17, E18, N8)', () => {
  it('SC5: a surface added to PANEL_SURFACES and a written path literal added each redden naming the count against 41 or 10', (t) => {
    const inputs = realInputs();
    {
      const mutatedRoutes = mutateText(
        inputs.routesText,
        'const PANEL_SURFACES = [\n',
        "const PANEL_SURFACES = [\n  'story-variants',\n",
        'adding one surface name',
      );
      const failure = reddens(
        () =>
          verifyPanel(
            { ...cloneInputs(inputs), routesText: mutatedRoutes },
            { source: 'the one-extra-surface mutant' },
          ),
        'a PANEL_SURFACES name added',
      );
      assertNames(
        ['42', '41', 'PANEL_SURFACES'],
        failure,
        'a PANEL_SURFACES name added',
      );
      t.diagnostic(`SC5 surface mutant red: ${failure.message}`);
    }
    {
      const mutatedRoutes = mutateText(
        inputs.routesText,
        'export const appRoutes: Route[] = [\n',
        "export const appRoutes: Route[] = [\n  { path: 'story-variants', loadComponent: loadPanelDemo },\n",
        'adding one written route literal',
      );
      const failure = reddens(
        () =>
          verifyPanel(
            { ...cloneInputs(inputs), routesText: mutatedRoutes },
            { source: 'the one-extra-route mutant' },
          ),
        'a written path: literal added',
      );
      assertNames(
        ['11', '10', "path: '"],
        failure,
        'a written path: literal added',
      );
      t.diagnostic(`SC5 written-route mutant red: ${failure.message}`);
    }
  });

  it('SC5: a rendered value changed in a declaration and an assertion line changed in a pin suite each redden naming the file, its sha256 and the baseline', (t) => {
    const inputs = realInputs();
    const record = parseRecord(inputs.recordText);
    const entries = baselineEntries(record);
    const cases = [
      {
        rel: 'apps/angular-ai-devtools/src/app/panel-shell.component.ts',
        anchor: "const PANEL_SUMMARY = 'Panel shell controls are ready';",
        replacement: "const PANEL_SUMMARY = 'Panel shell controls are stale';",
        label: 'a rendered value changed in one design-system declaration',
      },
      {
        rel: 'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts',
        anchor: "expect(buttons).toContain('Confirm action');",
        replacement: "expect(buttons).toContain('Mutant action');",
        label: 'an assertion line edited in one pin suite',
      },
    ];
    for (const one of cases) {
      const text = readReal(one.rel);
      const mutated = mutateText(text, one.anchor, one.replacement, one.label);
      const current = sha256(Buffer.from(mutated, 'utf8'));
      const recorded = entries.find((entry) => entry.rel === one.rel)?.sha256;
      assert.ok(
        typeof recorded === 'string',
        `${RECORD_REL} carries no baseline sha256 for ${one.rel}`,
      );
      assert.notEqual(
        current,
        recorded,
        `${one.label} must move the sha256 of ${one.rel}`,
      );
      const overrides = new Map([[one.rel, Buffer.from(mutated, 'utf8')]]);
      const failure = reddens(
        () =>
          verifyPanel(
            { ...cloneInputs(inputs) },
            { overrides, source: `the ${one.label} mutant` },
          ),
        one.label,
      );
      assertNames([one.rel, current, recorded], failure, one.label);
      t.diagnostic(`SC5 ${one.label} mutant red: ${failure.message}`);
    }
  });

  it('SC5: costKb grown past the declared move reddens naming the byte, value and ceiling it moved', (t) => {
    const inputs = realInputs();
    const mutatedBudget = mutateText(
      inputs.budgetText,
      'costKb: 75.97,',
      'costKb: 76.05,',
      'growing costKb past the declared move',
    );
    const failure = reddens(
      () =>
        verifyPanel(
          { ...cloneInputs(inputs), budgetText: mutatedBudget },
          { source: 'the grown-costKb mutant' },
        ),
      'costKb grown past the declared move',
    );
    assertNames(
      ['76.05', '75.97', '611.49', '611.41', 'B', 'costKb'],
      failure,
      'costKb grown past the declared move',
    );
    t.diagnostic(`SC5 costKb mutant red: ${failure.message}`);
  });

  it('SC5: a .stories import added to the panel entry reddens naming the file and the import it added', (t) => {
    const inputs = realInputs();
    const storyImport = "import { Default } from './sample.stories';\n";
    const mutatedMain = mutateText(
      inputs.entryMainText,
      "import { bootstrapApplication } from '@angular/platform-browser';\n",
      `${storyImport}import { bootstrapApplication } from '@angular/platform-browser';\n`,
      'adding a story import to the panel entry',
    );
    const failure = reddens(
      () =>
        verifyPanel(
          { ...cloneInputs(inputs), entryMainText: mutatedMain },
          { source: 'the main.ts story-import mutant' },
        ),
      'a story import added to the panel entry',
    );
    assertNames(
      [ENTRY_MAIN_REL, './sample.stories', 'import { Default } from'],
      failure,
      'a story import added to the panel entry',
    );
    t.diagnostic(`SC5 entry-story-import mutant red: ${failure.message}`);
  });
});

describe('the empty search spaces, the census row and the committed bytes (AC1, AC5, AC6, AC7)', () => {
  it('AC1/AC5: every empty, comment-only or missing search space is refused by name rather than passed over nothing', (t) => {
    const inputs = realInputs();
    const rows = realRows();
    {
      const failure = reddens(
        () => verifyInventory({ ...cloneInputs(inputs), treeFiles: [] }),
        'an empty shipped tree list',
      );
      assert.ok(
        failure.message.includes('0 file(s)'),
        `an empty tree list must be refused naming 0 file(s); it read ${JSON.stringify(failure.message)}`,
      );
    }
    {
      const failure = reddens(
        () => verifyInventory({ ...inputs, declarationText: '' }),
        'an empty declaration text',
      );
      assert.ok(
        failure.message.includes(DECL_REL) &&
          /empty|zero rows/i.test(failure.message),
        `an empty declaration must be refused naming ${DECL_REL} and the emptiness; it read ${JSON.stringify(failure.message)}`,
      );
      const missing = reddens(
        () => verifyInventory({ ...inputs, declarationText: null }),
        'a missing declaration text',
      );
      assert.ok(
        missing.message.includes(DECL_REL) &&
          /must be handed as text|missing/i.test(missing.message),
        `a missing declaration must be refused naming ${DECL_REL}; it read ${JSON.stringify(missing.message)}`,
      );
    }
    {
      const row = rows[0];
      assert.ok(row !== undefined);
      for (const [text, what] of [
        ['', 'an empty story text'],
        ['// only a comment\n', 'a comment-only story text'],
      ]) {
        const mutant = cloneInputs(inputs);
        mutant.storyTexts.set(row.story, text);
        const failure = reddens(() => verifyInventory(mutant), what);
        assert.ok(
          failure.message.includes(row.story) &&
            /empty|zero variants|comment/i.test(failure.message),
          `${what} must be refused naming ${row.story} and the emptiness; it read ${JSON.stringify(failure.message)}`,
        );
      }
    }
    {
      const failure = reddens(
        () =>
          verifyPanel(
            { ...cloneInputs(inputs), recordText: '' },
            { source: 'the empty record mutant' },
          ),
        'an empty baseline record',
      );
      assert.ok(
        failure.message.includes(RECORD_REL) && /empty/i.test(failure.message),
        `an empty record must be refused naming ${RECORD_REL}; it read ${JSON.stringify(failure.message)}`,
      );
      const missing = reddens(
        () =>
          verifyPanel(
            { ...cloneInputs(inputs), recordText: null },
            { source: 'the missing record mutant' },
          ),
        'a missing baseline record',
      );
      assert.ok(
        missing.message.includes(RECORD_REL) &&
          /missing/i.test(missing.message),
        `a missing record must be refused naming ${RECORD_REL}; it read ${JSON.stringify(missing.message)}`,
      );
    }
    for (const [rel, key] of [
      [MAIN_REL, 'mainText'],
      [PREVIEW_REL, 'previewText'],
      [PACKAGE_REL, 'packageJsonText'],
      [PACKAGE_LOCK_REL, 'packageLockText'],
      [PROJECT_REL, 'projectText'],
      [SHOWCASE_DECL_REL, 'showcaseDeclarationText'],
    ]) {
      const emptyFailure = reddens(
        () =>
          verifyStorybookApp({
            ...cloneInputs(inputs),
            [key]: '',
          }),
        `an empty ${rel}`,
      );
      assert.ok(
        emptyFailure.message.includes(rel) &&
          /empty/i.test(emptyFailure.message),
        `an empty ${rel} must be refused naming the path and the emptiness; it read ${JSON.stringify(emptyFailure.message)}`,
      );
      const missingFailure = reddens(
        () =>
          verifyStorybookApp({
            ...cloneInputs(inputs),
            [key]: null,
          }),
        `a missing ${rel}`,
      );
      assert.ok(
        missingFailure.message.includes(rel) &&
          /missing|cannot be found/i.test(missingFailure.message),
        `a missing ${rel} must be refused naming the path; it read ${JSON.stringify(missingFailure.message)}`,
      );
    }
    for (const [rel, key, kind] of [
      [ROUTES_REL, 'routesText', 'ts'],
      [BUDGET_REL, 'budgetText', 'ts'],
      [ENTRY_MAIN_REL, 'entryMainText', 'ts'],
      [ENTRY_HTML_REL, 'entryHtmlText', 'html'],
    ]) {
      const emptyFailure = reddens(
        () =>
          verifyPanel(
            { ...cloneInputs(inputs), [key]: '' },
            { source: 'the empty search space' },
          ),
        `an empty ${rel} search space`,
      );
      assert.ok(
        emptyFailure.message.includes(rel) &&
          /empty/i.test(emptyFailure.message),
        `an empty ${rel} search space must be refused naming the path and the emptiness; it read ${JSON.stringify(emptyFailure.message)}`,
      );
      const commentOnly =
        kind === 'html' ? '<!-- only a comment -->\n' : '// only a comment\n';
      const commentFailure = reddens(
        () =>
          verifyPanel(
            { ...cloneInputs(inputs), [key]: commentOnly },
            { source: 'the comment-only search space' },
          ),
        `a comment-only ${rel} search space`,
      );
      assert.ok(
        commentFailure.message.includes(rel) &&
          /comment-only/i.test(commentFailure.message),
        `a comment-only ${rel} search space must be refused naming the path and the comment-only space; it read ${JSON.stringify(commentFailure.message)}`,
      );
    }
    {
      const failure = reddens(
        () => verifyTestChain(inputs.packageJsonText, inputs.projectText, []),
        'an empty tree list for the test chain',
      );
      assert.ok(
        failure.message.includes('0 file(s)'),
        `an empty tree list must be refused naming 0 file(s); it read ${JSON.stringify(failure.message)}`,
      );
    }
    t.diagnostic(
      'empty search spaces: the declaration, story, manifest, configuration, record, route, budget, entry and tree-list search spaces are each refused by name rather than passed over nothing',
    );
  });

  it('AC6: the SUITE_DIFF_REASONS row for this suite is present once, well-formed and appended after the previous block, and a copy without it reddens naming the suite', (t) => {
    const gate = readReal(GATE_REL);
    const rowPattern =
      /Object\.assign\(SUITE_DIFF_REASONS,\s*\{\s*'scripts\/ds-story-mutants\.test\.mjs':\s*\n\s*('[^']+'),?\s*\}\);/;
    const row = rowPattern.exec(gate);
    assert.ok(
      row !== null,
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for '${SELF_REL}': a suite this task adds owes the census its reason in the same task`,
    );
    const reason = row[1];
    assert.ok(
      reason.length > 200,
      `the SUITE_DIFF_REASONS row for this suite is a reading of the suite's own diff rather than a name admitted to the list, and it is ${String(reason.length)} characters long`,
    );
    for (const fragment of [
      'M078 T005',
      'ds-story-mutants.test.mjs',
      'SC1',
      'SC2',
      'SC3',
      'SC4',
      'SC5',
      'mutant',
      'readDsInventory',
      'readPanelPins',
      'byte-identical',
      'throwaway',
    ]) {
      assert.ok(
        reason.includes(fragment),
        `the SUITE_DIFF_REASONS row for this suite names ${JSON.stringify(fragment)}: it is a reading of what the suite is, what it reads and what it refuses`,
      );
    }
    const previous = gate.indexOf("'scripts/ds-panel-unchanged.test.mjs':");
    assert.ok(
      previous >= 0,
      `${GATE_REL} carries no earlier row for the panel-unchanged suite`,
    );
    assert.ok(
      row.index > previous,
      'the row for this suite sits before the earlier panel-unchanged row: it is appended after the previous block so no cited line above moves (AC6)',
    );
    assert.equal(
      gate.split(row[0]).length - 1,
      1,
      `the row for this suite is not carried exactly once in ${GATE_REL}`,
    );
    const mutated = gate.replace(row[0], '');
    assert.notEqual(mutated, gate);
    const failure = reddens(() => {
      const found = rowPattern.exec(mutated);
      assert.ok(
        found !== null,
        `${GATE_REL} carries no SUITE_DIFF_REASONS row for '${SELF_REL}', so the suite reddens gate-integrity with no reason read for it`,
      );
    }, 'the gate-integrity copy without this suite row');
    assert.ok(
      failure.message.includes(SELF_REL),
      `the refusal must name the suite; it produced ${JSON.stringify(failure.message)}`,
    );
    t.diagnostic(
      `AC6 missing-row mutant red: ${failure.message} (row sits at offset ${String(row.index)} after ${GATE_REL} row ${String(previous)})`,
    );
  });

  it('AC5/AC7: every real file is byte-identical by sha256 at the end and every throwaway copy was removed from the OS temp directory', (t) => {
    const paths = [...READ_HASHES.keys()].sort();
    assert.ok(
      paths.length > 0,
      'this suite read no real file, so the read-only proof asserts nothing',
    );
    for (const rel of paths) {
      const abs = absOf(rel);
      assert.ok(existsSync(abs), `${rel} is missing at the end of this suite`);
      const now = sha256(readFileSync(abs));
      const before = READ_HASHES.get(rel);
      assert.equal(
        now,
        before,
        `${rel} changed during this suite: sha256 ${String(before)} at first read, ${now} at the end — every mutation is applied to an in-memory copy or to a throwaway copy under the OS temp directory, and the tree is never mutated`,
      );
    }
    assert.ok(
      THROWAWAY_ROOTS.length > 0,
      'this suite made no throwaway copy, so the temp-directory removal below proves nothing',
    );
    for (const root of THROWAWAY_ROOTS) {
      assert.equal(
        existsSync(root),
        false,
        `the throwaway copy ${root} is still on disk: every copy is removed in finally`,
      );
      assert.ok(
        root.startsWith(tmpdir()),
        `every throwaway copy lives under the OS temp directory ${tmpdir()}, and one did not: ${root}`,
      );
    }
    const readings = paths
      .map((rel) => `${rel}:${String(READ_HASHES.get(rel))}`)
      .join(' ');
    t.diagnostic(
      `read-only: ${String(paths.length)} real file(s) read (${readings}), each byte-identical by sha256 at the end; ${String(THROWAWAY_ROOTS.length)} throwaway copy(ies) removed from ${tmpdir()}`,
    );
    console.log(
      `ds-story mutants: ${String(paths.length)} real files byte-identical by sha256; ${String(THROWAWAY_ROOTS.length)} throwaway copies removed from ${tmpdir()}`,
    );
  });
});
