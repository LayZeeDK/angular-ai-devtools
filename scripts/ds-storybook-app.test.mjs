/**
 * The one Storybook application configuration and its single dependency pin — M078 T003
 * (INTENT.md SC3, SC4; E11, E12, E13, E14, E15, E16), re-baselined by M080 T005 (INTENT.md SC4)
 * to the one glob resolving to eleven story files: the five design-system story files
 * `DS_COMPONENTS` names plus the six showcase story files `SHOWCASE_SURFACES` names.
 *
 * This suite reads the committed texts of `.storybook/main.ts`, `.storybook/preview.ts`,
 * `package.json`, `package-lock.json`, `apps/angular-ai-devtools/project.json`, the design-system
 * declaration `apps/angular-ai-devtools/src/ds/ds-components.ts`, the showcase declaration
 * `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` and the shipped tree's file list,
 * handing the texts to the pure readers of `scripts/ds-story-readers.mjs` (`readStorybookConfig`,
 * `readTestChain`, `readDependencyPin`, `readDsInventory`, `readShowcaseInventory`). Nothing is
 * installed, no Storybook application is started, no listener is opened, no watcher runs and no
 * file is written.
 *
 * SC3 — no Storybook test runs in `npm test`: the `test` script and every `npm run <stage>` it
 * calls and the panel app's test target options are enumerated stage by stage, proving no stage
 * names a Storybook test runner (`test-storybook`, `storybook test`, `@storybook/addon-vitest` or
 * `@storybook/test-runner`) and that applying every chain glob to the shipped tree matches no
 * `.stories.*` file.
 *
 * SC4 — the Storybook application is one declared workspace project: the one story glob in
 * `.storybook/main.ts` resolves from the `.storybook` directory to exactly the eleven story files
 * — the five design-system story files the one declaration names and the six showcase story files
 * the showcase declaration names — and no others; `.storybook/preview.ts` names the design
 * system's own token stylesheet `apps/angular-ai-devtools/src/styles.css` and no second or unknown
 * stylesheet; `@storybook/angular` is pinned at `11.0.6` identically in `package.json` and
 * `package-lock.json` in `devDependencies` with the matching locked entry carrying the same
 * version and no fabricated `resolved` or `integrity` hash; and the project is reachable from
 * neither `build-extension` nor `npm test`.
 *
 * Every mutant is applied to an in-memory copy of one text or tree-file list — never to the tree
 * — and reddens the same check the real run passes, naming the stage, glob, file, stylesheet,
 * manifest or value it moved. The rejected edge E16 is dismissed as concurrency: every committed
 * text is read synchronously as static text, so there is no listener, port or watcher to race.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import {
  readDependencyPin,
  readDsInventory,
  readShowcaseInventory,
  readStorybookConfig,
  readTestChain,
} from './ds-story-readers.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const MAIN_REL = '.storybook/main.ts';
const PREVIEW_REL = '.storybook/preview.ts';
const PACKAGE_REL = 'package.json';
const PACKAGE_LOCK_REL = 'package-lock.json';
const PROJECT_REL = 'apps/angular-ai-devtools/project.json';
const DECL_REL = 'apps/angular-ai-devtools/src/ds/ds-components.ts';
const SHOWCASE_DECL_REL =
  'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts';
const SELF_REL = 'scripts/ds-storybook-app.test.mjs';

/** The design system's one token stylesheet (M069) the preview names. */
const TOKEN_STYLESHEET = 'apps/angular-ai-devtools/src/styles.css';

/**
 * The one story glob the configuration declares and the eleven story files it resolves to: the
 * five design-system story files and the six showcase story files the two declarations name.
 */
const EXPECTED_STORY_GLOB = '../apps/angular-ai-devtools/src/**/*.stories.ts';
const EXPECTED_DS_ROWS = 5;
const EXPECTED_SHOWCASE_ROWS = 6;
const EXPECTED_STORIES = 11;

/** The single dependency pin and the version both manifests agree on. */
const STORYBOOK_PACKAGE = '@storybook/angular';
const STORYBOOK_VERSION = '11.0.6';

/** A story file carries the `.stories.` segment, whatever extension or suffix follows it. */
const STORY_FILE_RE = /\.stories\.[^/]+$/;

/** The file extensions a second story glob list could be written in. */
const SCANNED_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.mts',
  '.cts',
  '.js',
  '.mjs',
  '.cjs',
  '.jsx',
  '.json',
  '.jsonc',
  '.yaml',
  '.yml',
  '.html',
]);

/** Every real file this suite read, by repository-relative path, with the sha256 it carried then. */
const READ_HASHES = new Map();

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {string} rel @returns {string} */
function readReal(rel) {
  const abs = path.join(ROOT, rel);
  if (!existsSync(abs)) {
    throw new Error(
      `${rel} is missing, so the reading this suite makes cannot be taken`,
    );
  }
  const bytes = readFileSync(abs);
  if (!READ_HASHES.has(rel)) READ_HASHES.set(rel, sha256(bytes));
  return bytes.toString('utf8');
}

/** @param {string} message @returns {never} */
function fail(message) {
  throw new Error(message);
}

/** @param {unknown} value @returns {boolean} */
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** @param {unknown} error @returns {string} */
function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}

/** @param {string} text @param {string} rel @returns {any} */
function parseJson(text, rel) {
  if (typeof text !== 'string') {
    fail(`${rel} is missing, so its committed text cannot be read`);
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
 * The suite's own independent comment stripper, so the second-story-glob scan and the E16
 * source check do not depend on the module under test to decide what is code.
 *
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
 * A glob as an anchored regular expression: `**` spans path segments, `*` stays inside one.
 *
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
 * The shipped tree's file list: every tracked path plus every untracked path git does not ignore,
 * read synchronously through `git ls-files`.
 *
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

/**
 * A path relative to one base directory, or null when the path sits outside that base.
 *
 * @param {string} base
 * @param {string} file
 * @returns {string | null}
 */
function relativeToBase(base, file) {
  const normalized = path.posix.normalize(base === '' ? '.' : base);
  if (normalized === '.') return file;
  if (!file.startsWith(`${normalized}/`)) return null;
  return file.slice(normalized.length + 1);
}

/**
 * Every shipped tree path one glob matches, resolved from a base directory relative to the repo
 * root.
 *
 * @param {string} glob
 * @param {string} baseDir
 * @param {string[]} treeFiles
 * @returns {string[]}
 */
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

/**
 * Every string value inside one JSON subtree, with the path it was written at.
 *
 * @param {unknown} value
 * @param {string} at
 * @param {Array<{ at: string, value: string }>} out
 * @returns {void}
 */
function collectStrings(value, at, out) {
  if (typeof value === 'string') {
    out.push({ at, value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) =>
      collectStrings(entry, `${at}[${String(index)}]`, out),
    );
    return;
  }
  if (isObject(value)) {
    for (const [key, entry] of Object.entries(value)) {
      collectStrings(entry, `${at}.${key}`, out);
    }
  }
}

/**
 * The chain stage's Storybook test-runner reasons, if any: explicit runner names first, then a
 * generic Storybook call.
 *
 * @param {string} stage
 * @returns {string[]}
 */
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
 * The panel test target's own options: include and exclude lists plus its source root.
 *
 * @param {string} projectText
 * @returns {{ sourceRoot: string, include: string[], exclude: string[] }}
 */
function panelTestTarget(projectText) {
  const project = parseJson(projectText, PROJECT_REL);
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

/**
 * SC3 over the committed `package.json`, `project.json` and tree file list: the chain stages and
 * globs examined, zero Storybook stages and zero chain glob matching a story file.
 *
 * @param {string} packageJsonText
 * @param {string} projectText
 * @param {string[]} treeFiles
 * @returns {{ stages: string[], globs: Array<{ glob: string, base: string, source: string }>, excludes: Array<{ glob: string, base: string }>, matchedFiles: number, storyMatches: Array<{ file: string, glob: string, source: string }> }}
 */
function verifyTestChain(packageJsonText, projectText, treeFiles) {
  const chain = readTestChain(packageJsonText, projectText);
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

  // Explicit runner tokens across every stage are reported first, so an @storybook/addon-vitest
  // stage reached through an npm run stage names its own stage and token rather than its parent.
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

/**
 * Everything SC3 and SC4 assert over one set of committed texts and tree file list. The real run
 * passes the committed files; every mutant passes an in-memory copy with one text or the tree
 * changed, so the same check proves each rule bites.
 *
 * @param {{ mainText: string | null, previewText: string | null, packageJsonText: string | null, packageLockText: string | null, projectText: string | null, declarationText: string | null, showcaseDeclarationText: string | null, treeFiles: string[] }} inputs
 * @returns {{ stories: string[], storyMatches: string[], declaredStories: string[], stylesheet: { spelled: string, resolved: string }, pin: { packageJsonRange: string | null, lockRootRange: string | null, lockedVersion: string | null }, chain: ReturnType<typeof verifyTestChain>, buildExtensionStrings: number }}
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

  // ------------------------------------------------------- SC4: the configuration ----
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

  const declaredRows = readDsInventory(declarationText).rows;
  if (declaredRows.length !== EXPECTED_DS_ROWS) {
    fail(
      `${DECL_REL} names ${String(declaredRows.length)} row(s), where the design-system inventory is ${String(EXPECTED_DS_ROWS)} rows and the eleven story files are the five DS stories plus the six showcase stories`,
    );
  }
  const declaredShowcaseRows = readShowcaseInventory(
    showcaseDeclarationText,
  ).rows;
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
      `${DECL_REL} and ${SHOWCASE_DECL_REL} name ${String(declaredStories.length)} story file(s) together, where the eleven story files are the ${String(EXPECTED_DS_ROWS)} design-system story files plus the ${String(EXPECTED_SHOWCASE_ROWS)} showcase story files`,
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

  // ---------------------------------------------------- SC4: the dependency pin ----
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

  const packageJson = parseJson(packageJsonText, PACKAGE_REL);
  const packageDeps = isObject(packageJson.dependencies)
    ? packageJson.dependencies
    : {};
  const packageDev = isObject(packageJson.devDependencies)
    ? packageJson.devDependencies
    : {};
  if (packageDeps[STORYBOOK_PACKAGE] !== undefined) {
    fail(
      `${PACKAGE_REL} must declare ${STORYBOOK_PACKAGE} in devDependencies, not dependencies: dependencies carries ${JSON.stringify(packageDeps[STORYBOOK_PACKAGE])}`,
    );
  }
  if (packageDev[STORYBOOK_PACKAGE] !== STORYBOOK_VERSION) {
    fail(
      `${PACKAGE_REL} devDependencies must declare ${STORYBOOK_PACKAGE} at ${STORYBOOK_VERSION}; it declares ${JSON.stringify(packageDev[STORYBOOK_PACKAGE])}`,
    );
  }
  const declaredStorybook = [
    ...Object.keys(packageDeps),
    ...Object.keys(packageDev),
  ]
    .filter((name) => name.startsWith('@storybook/'))
    .sort();
  if (
    declaredStorybook.length !== 1 ||
    declaredStorybook[0] !== STORYBOOK_PACKAGE
  ) {
    fail(
      `${PACKAGE_REL} must declare exactly one @storybook package entry (${STORYBOOK_PACKAGE}) and declares ${JSON.stringify(declaredStorybook)}`,
    );
  }
  for (const refused of ['@angular/material', '@angular/aria']) {
    if (
      packageDeps[refused] !== undefined ||
      packageDev[refused] !== undefined
    ) {
      fail(
        `${PACKAGE_REL} must declare no ${refused} entry beside the design system's own declarations`,
      );
    }
  }

  const packageLock = parseJson(packageLockText, PACKAGE_LOCK_REL);
  const rootManifest =
    isObject(packageLock.packages) && isObject(packageLock.packages[''])
      ? packageLock.packages['']
      : null;
  if (rootManifest === null) {
    fail(`${PACKAGE_LOCK_REL} carries no root manifest under packages[""]`);
  }
  const lockRootDeps = isObject(rootManifest.dependencies)
    ? rootManifest.dependencies
    : {};
  const lockRootDev = isObject(rootManifest.devDependencies)
    ? rootManifest.devDependencies
    : {};
  if (lockRootDeps[STORYBOOK_PACKAGE] !== undefined) {
    fail(
      `${PACKAGE_LOCK_REL} root manifest must declare ${STORYBOOK_PACKAGE} in devDependencies, not dependencies: dependencies carries ${JSON.stringify(lockRootDeps[STORYBOOK_PACKAGE])}`,
    );
  }
  if (lockRootDev[STORYBOOK_PACKAGE] !== STORYBOOK_VERSION) {
    fail(
      `${PACKAGE_LOCK_REL} root manifest devDependencies must declare ${STORYBOOK_PACKAGE} at ${STORYBOOK_VERSION}; it declares ${JSON.stringify(lockRootDev[STORYBOOK_PACKAGE])}`,
    );
  }
  const lockedStorybook = [
    ...Object.keys(lockRootDeps),
    ...Object.keys(lockRootDev),
  ]
    .filter((name) => name.startsWith('@storybook/'))
    .sort();
  if (
    lockedStorybook.length !== 1 ||
    lockedStorybook[0] !== STORYBOOK_PACKAGE
  ) {
    fail(
      `${PACKAGE_LOCK_REL} root manifest must declare exactly one @storybook package entry (${STORYBOOK_PACKAGE}) and declares ${JSON.stringify(lockedStorybook)}`,
    );
  }
  const lockedEntry = isObject(
    packageLock.packages?.[`node_modules/${STORYBOOK_PACKAGE}`],
  )
    ? packageLock.packages[`node_modules/${STORYBOOK_PACKAGE}`]
    : null;
  if (lockedEntry === null) {
    fail(
      `${PACKAGE_LOCK_REL} must carry a packages["node_modules/${STORYBOOK_PACKAGE}"] entry, and it carries none`,
    );
  }
  if (lockedEntry.version !== STORYBOOK_VERSION) {
    fail(
      `${PACKAGE_LOCK_REL} locked node_modules/${STORYBOOK_PACKAGE} entry carries version ${JSON.stringify(lockedEntry.version)}, where ${PACKAGE_REL} pins ${STORYBOOK_VERSION}`,
    );
  }
  if (
    Object.hasOwn(lockedEntry, 'resolved') ||
    Object.hasOwn(lockedEntry, 'integrity')
  ) {
    fail(
      `${PACKAGE_LOCK_REL} locked node_modules/${STORYBOOK_PACKAGE} entry carries a resolved or integrity hash, and no install fetched this pin`,
    );
  }

  // --------------------------------------- SC4: outside build-extension and npm test ----
  const project = parseJson(projectText, PROJECT_REL);
  const buildExtension = isObject(project?.targets?.['build-extension'])
    ? project.targets['build-extension']
    : null;
  if (buildExtension === null) {
    fail(`${PROJECT_REL} declares no build-extension target`);
  }
  const buildExtensionStrings = [];
  collectStrings(
    buildExtension,
    'targets.build-extension',
    buildExtensionStrings,
  );
  const namedByBuildExtension = buildExtensionStrings.find((entry) =>
    /\.storybook|\.stories\b/i.test(entry.value),
  );
  if (namedByBuildExtension !== undefined) {
    fail(
      `the build-extension target in ${PROJECT_REL} names ${JSON.stringify(namedByBuildExtension.value)} at ${namedByBuildExtension.at}, so the Storybook application is reachable from the extension build`,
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
    buildExtensionStrings: buildExtensionStrings.length,
  };
}

/**
 * The story glob lists one text carries in code (not inside a quoted string literal): a `stories`
 * array holding a `.stories.` glob, or a `stories` string naming one. `masked` is the same text with
 * string contents blanked, so a JSON record quoting a glob list as evidence is a citation, not code.
 *
 * @param {string} code
 * @param {string} masked
 * @returns {string[]}
 */
function storyGlobListsIn(code, masked) {
  /** @type {string[]} */
  const found = [];
  for (const match of code.matchAll(/\bstories\s*:\s*\[([^\]]*)\]/g)) {
    if (masked[match.index ?? 0] !== 's') continue;
    const inner = match[1] ?? '';
    if (/\.stories\./.test(inner) || /\*\.stories\b/.test(inner)) {
      found.push(match[0]);
    }
  }
  for (const match of code.matchAll(
    /\bstories\s*:\s*(['"])([^'"]*\.stories[^'"]*)\1/g,
  )) {
    if (masked[match.index ?? 0] !== 's') continue;
    found.push(match[0]);
  }
  return found;
}

/**
 * The second-story-glob scan: the one list lives in `.storybook/main.ts`; a second glob list in
 * code anywhere else is refused naming both, and an empty or comment-only space is refused too.
 * @param {Array<{ path: string, text: string }>} files @param {string} mainPath
 * @returns {{ examined: number, codeFiles: number }}
 */
function scanForSecondStoryGlobLists(files, mainPath) {
  if (!Array.isArray(files) || files.length === 0) {
    fail(
      'the second-story-glob search space is empty: 0 file(s) examined, so the scan is refused rather than passed over nothing',
    );
  }
  let codeFiles = 0;
  /** @type {string[]} */
  const offenders = [];
  for (const file of files) {
    if (file.path === mainPath) continue;
    const code = stripComments(file.text);
    if (code.trim() !== '') codeFiles += 1;
    for (const list of storyGlobListsIn(code, maskStringLiterals(code))) {
      const snippet = list.replace(/\s+/g, ' ').trim();
      offenders.push(`${file.path} (${snippet})`);
    }
  }
  if (codeFiles === 0) {
    fail(
      `the second-story-glob search space is comment-only: ${String(files.length)} file(s) examined and 0 carry code, so the scan is refused rather than passed over nothing`,
    );
  }
  if (offenders.length > 0) {
    fail(
      `the story glob list lives in ${mainPath} and a second story glob list sits in ${offenders.join('; ')} - a second list would let a Storybook application be answered by a configuration this task does not ship`,
    );
  }
  return { examined: files.length, codeFiles };
}
/**
 * Whether a shipped path is a text-like config candidate the second-glob scan reads.
 *
 * @param {string} rel
 * @returns {boolean}
 */
function isScannedCandidate(rel) {
  if (rel === MAIN_REL) return false;
  if (rel.startsWith('.project/')) return false;
  if (
    /(?:^|\/)(?:node_modules|\.git|dist|\.nx|tmp|coverage|test-results)\//.test(
      rel,
    )
  ) {
    return false;
  }
  if (/\.(?:test|spec)\.[^./]+$/.test(rel)) return false;
  return SCANNED_EXTENSIONS.has(path.posix.extname(rel));
}

/** @returns {{ mainText: string, previewText: string, packageJsonText: string, packageLockText: string, projectText: string, declarationText: string, showcaseDeclarationText: string, treeFiles: string[] }} */
let CACHED_INPUTS = null;
function realInputs() {
  if (CACHED_INPUTS === null) {
    CACHED_INPUTS = {
      mainText: readReal(MAIN_REL),
      previewText: readReal(PREVIEW_REL),
      packageJsonText: readReal(PACKAGE_REL),
      packageLockText: readReal(PACKAGE_LOCK_REL),
      projectText: readReal(PROJECT_REL),
      declarationText: readReal(DECL_REL),
      showcaseDeclarationText: readReal(SHOWCASE_DECL_REL),
      treeFiles: shippedTreeFiles(),
    };
  }
  return CACHED_INPUTS;
}

/** @param {ReturnType<typeof realInputs>} inputs */
function cloneInputs(inputs) {
  return { ...inputs, treeFiles: [...inputs.treeFiles] };
}

/** @param {string} packageJsonText @param {(pkg: any) => void} mutate @returns {string} */
function mutatedPackageJson(packageJsonText, mutate) {
  const pkg = JSON.parse(packageJsonText);
  mutate(pkg);
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

// ------------------------------------------------------------------ SC3 ----

test('SC3: the npm test chain runs no Storybook test runner and no chain glob matches a story file', (t) => {
  const inputs = realInputs();
  const chain = verifyTestChain(
    inputs.packageJsonText,
    inputs.projectText,
    inputs.treeFiles,
  );
  t.diagnostic(
    `test chain stages examined (${String(chain.stages.length)}): ${chain.stages.join(' | ')}`,
  );
  t.diagnostic(
    `test chain globs examined (${String(chain.globs.length)}): ${chain.globs
      .map(
        (entry) =>
          `${JSON.stringify(entry.glob)} [${entry.source}, base ${JSON.stringify(entry.base || '.')}]`,
      )
      .join(', ')}`,
  );
  t.diagnostic(
    `test chain excludes examined (${String(chain.excludes.length)}): ${chain.excludes
      .map(
        (entry) =>
          `${JSON.stringify(entry.glob)} [base ${JSON.stringify(entry.base)}]`,
      )
      .join(', ')}`,
  );
  t.diagnostic(
    `the chain globs matched ${String(chain.matchedFiles)} file(s) and ${String(chain.storyMatches.length)} .stories.* file(s)`,
  );
  assert.ok(chain.stages.length > 0, 'the test chain carries no stage');
  assert.ok(chain.globs.length > 0, 'the test chain carries no glob');
  assert.ok(
    chain.matchedFiles > 0,
    'the chain globs matched no file under the shipped tree',
  );
  assert.deepEqual(
    chain.storyMatches,
    [],
    'no chain glob may match a .stories.* file',
  );
  assert.equal(
    chain.stages.some((stage) => /\bstorybook\b/i.test(stage)),
    false,
    'no npm test chain stage names Storybook',
  );
});

test('SC3 mutants: a test-storybook stage, a storybook test stage and an @storybook/addon-vitest stage each redden naming the stage it added', () => {
  const inputs = realInputs();

  {
    const packageJsonText = mutatedPackageJson(
      inputs.packageJsonText,
      (pkg) => {
        pkg.scripts.test = `${pkg.scripts.test} && npm run test-storybook`;
        pkg.scripts['test:storybook'] = 'npx test-storybook';
      },
    );
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), packageJsonText }),
      (error) => {
        const message = messageOf(error);
        assert.match(
          message,
          /test-storybook/,
          `the refusal must name the test-storybook stage: ${message}`,
        );
        assert.match(
          message,
          /npm run test-storybook/,
          `the refusal must name the stage added to the test script: ${message}`,
        );
        return true;
      },
      'a test-storybook stage appended to the test script must redden naming the stage',
    );
  }

  {
    const packageJsonText = mutatedPackageJson(
      inputs.packageJsonText,
      (pkg) => {
        pkg.scripts.test = `${pkg.scripts.test} && npx storybook test`;
      },
    );
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), packageJsonText }),
      (error) => {
        const message = messageOf(error);
        assert.match(
          message,
          /storybook test/,
          `the refusal must name the storybook test stage: ${message}`,
        );
        assert.match(
          message,
          /npx storybook test/,
          `the refusal must name the stage command: ${message}`,
        );
        return true;
      },
      'a storybook test stage appended to the test script must redden naming the stage',
    );
  }

  {
    const packageJsonText = mutatedPackageJson(
      inputs.packageJsonText,
      (pkg) => {
        pkg.scripts.test = `${pkg.scripts.test} && npm run test:storybook`;
        pkg.scripts['test:storybook'] =
          'npx vitest run --project @storybook/addon-vitest';
      },
    );
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), packageJsonText }),
      (error) => {
        const message = messageOf(error);
        assert.match(
          message,
          /@storybook\/addon-vitest/,
          `the refusal must name the @storybook/addon-vitest stage: ${message}`,
        );
        assert.match(
          message,
          /npx vitest run --project @storybook\/addon-vitest/,
          `the refusal must name the stage command: ${message}`,
        );
        return true;
      },
      'an @storybook/addon-vitest stage must redden naming the stage and its token',
    );
  }

  {
    const packageJsonText = mutatedPackageJson(
      inputs.packageJsonText,
      (pkg) => {
        pkg.scripts.test = `${pkg.scripts.test} && npm run test:storybook`;
        pkg.scripts['test:storybook'] =
          'npx playwright test --config @storybook/test-runner';
      },
    );
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), packageJsonText }),
      (error) => {
        const message = messageOf(error);
        assert.match(
          message,
          /@storybook\/test-runner/,
          `the refusal must name the @storybook/test-runner stage: ${message}`,
        );
        assert.match(
          message,
          /npx playwright test --config @storybook\/test-runner/,
          `the refusal must name the stage command: ${message}`,
        );
        return true;
      },
      'an @storybook/test-runner stage must redden naming the stage and its token',
    );
  }
});

test('SC3 mutants: a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file it matched', () => {
  const inputs = realInputs();

  {
    const panelStorySpec =
      'apps/angular-ai-devtools/src/app/panel-demo.stories.spec.ts';
    const treeFiles = [...inputs.treeFiles, panelStorySpec];
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), treeFiles }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes('**/*.spec.ts'),
          `the refusal must name the test:app glob **/*.spec.ts: ${message}`,
        );
        assert.ok(
          message.includes(panelStorySpec),
          `the refusal must name the story file the glob matched: ${message}`,
        );
        return true;
      },
      'a *.spec.ts story file under the panel app must redden naming the glob and the file',
    );
  }

  {
    const sourceStorySpec = 'src/panel/panel-demo.stories.spec.ts';
    const treeFiles = [...inputs.treeFiles, sourceStorySpec];
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), treeFiles }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes('src/**/*.spec.ts'),
          `the refusal must name the chain glob src/**/*.spec.ts: ${message}`,
        );
        assert.ok(
          message.includes(sourceStorySpec),
          `the refusal must name the story file the glob matched: ${message}`,
        );
        return true;
      },
      'a *.spec.ts story file under src must redden naming the glob and the file',
    );
  }
});

// ------------------------------------------------------------------ SC4 ----

test('SC4: the one Storybook configuration names one story glob resolving to the eleven story files — five DS and six showcase — names the token stylesheet, pins @storybook/angular at 11.0.6 in both manifests, and sits outside build-extension and npm test', (t) => {
  const inputs = realInputs();
  const details = verifyStorybookApp(inputs);
  t.diagnostic(
    `${MAIN_REL} story glob list read from the configuration text: ${JSON.stringify(details.stories)}`,
  );
  t.diagnostic(
    `resolved story files (${String(details.storyMatches.length)}): ${details.storyMatches.join(', ')}`,
  );
  t.diagnostic(
    `stylesheet named by ${PREVIEW_REL}: ${details.stylesheet.spelled} -> ${details.stylesheet.resolved}`,
  );
  t.diagnostic(
    `${STORYBOOK_PACKAGE} pin: ${PACKAGE_REL} ${JSON.stringify(details.pin.packageJsonRange)}, ${PACKAGE_LOCK_REL} root ${JSON.stringify(details.pin.lockRootRange)}, locked entry ${JSON.stringify(details.pin.lockedVersion)}`,
  );
  t.diagnostic(
    `build-extension target carries ${String(details.buildExtensionStrings)} string option(s); none names .storybook or .stories`,
  );
  assert.deepEqual(details.stories, [EXPECTED_STORY_GLOB]);
  assert.equal(
    details.storyMatches.length,
    EXPECTED_STORIES,
    `the one story glob must resolve to exactly ${String(EXPECTED_STORIES)} story files — the five DS story files plus the six showcase story files`,
  );
  assert.deepEqual(
    [...details.storyMatches].sort(),
    [...details.declaredStories].sort(),
    'the resolved files must be exactly the eleven story files the two declarations name — five DS and six showcase',
  );
  assert.equal(
    details.stylesheet.resolved,
    TOKEN_STYLESHEET,
    'the one stylesheet the Storybook application loads is the design system token stylesheet',
  );
  assert.equal(details.pin.packageJsonRange, STORYBOOK_VERSION);
  assert.equal(details.pin.lockRootRange, STORYBOOK_VERSION);
  assert.equal(details.pin.lockedVersion, STORYBOOK_VERSION);
});

test('SC4 mutants: an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path', () => {
  const inputs = realInputs();

  {
    const mainText = `export default {
  stories: [],
};
`;
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), mainText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(MAIN_REL),
          `the refusal must name the configuration: ${message}`,
        );
        assert.match(
          message,
          /empty/,
          `the refusal must name the empty story list: ${message}`,
        );
        assert.match(
          message,
          /0 globs/,
          `the refusal must state the glob count is 0: ${message}`,
        );
        return true;
      },
      'an empty story list must redden naming the emptiness and the configuration',
    );
  }

  {
    const emptyGlob =
      '../apps/angular-ai-devtools/src/directory-holding-no-stories/*.stories.ts';
    const mainText = `export default {
  stories: ['${emptyGlob}'],
};
`;
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), mainText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(emptyGlob),
          `the refusal must name the glob aimed at a directory holding no stories: ${message}`,
        );
        assert.match(
          message,
          /zero files/,
          `the refusal must state the glob resolved to zero files: ${message}`,
        );
        assert.ok(
          message.includes(MAIN_REL),
          `the refusal must name the configuration: ${message}`,
        );
        return true;
      },
      'a story glob aimed at a directory holding no stories must redden naming the glob',
    );
  }

  {
    const treeFiles = inputs.treeFiles.filter((file) => file !== MAIN_REL);
    assert.throws(
      () =>
        verifyStorybookApp({
          ...cloneInputs(inputs),
          treeFiles,
        }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(MAIN_REL),
          `the refusal must name the missing configuration path: ${message}`,
        );
        assert.match(
          message,
          /missing/,
          `the refusal must state the path is missing: ${message}`,
        );
        return true;
      },
      'a missing main configuration must redden naming the missing path',
    );
  }

  {
    const treeFiles = inputs.treeFiles.filter((file) => file !== PREVIEW_REL);
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), treeFiles }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(PREVIEW_REL),
          `the refusal must name the missing preview path: ${message}`,
        );
        return true;
      },
      'a missing preview configuration must redden naming the missing path',
    );
  }

  {
    const mainText = null;
    assert.throws(
      () =>
        verifyStorybookApp({
          ...cloneInputs(inputs),
          mainText,
        }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(MAIN_REL),
          `the refusal must name the configuration text that cannot be read: ${message}`,
        );
        assert.match(message, /cannot be found|missing/);
        return true;
      },
      'a configuration text the suite cannot find must be refused naming the missing path',
    );
  }
});

test('SC4 mutants: a second glob covering panel surface showcase stories reddens naming the extra glob and the file it pulled in', () => {
  const inputs = realInputs();
  const showcaseGlob = '../apps/angular-ai-devtools/showcase/*.stories.ts';
  const plantedShowcase =
    'apps/angular-ai-devtools/showcase/panel-demo.stories.ts';
  const mainText = `export default {
  stories: ['${EXPECTED_STORY_GLOB}', '${showcaseGlob}'],
};
`;
  const treeFiles = [...inputs.treeFiles, plantedShowcase];
  assert.throws(
    () =>
      verifyStorybookApp({
        ...cloneInputs(inputs),
        mainText,
        treeFiles,
      }),
    (error) => {
      const message = messageOf(error);
      assert.match(
        message,
        /2 globs/,
        `the refusal must state the glob count moved to 2: ${message}`,
      );
      assert.ok(
        message.includes(showcaseGlob),
        `the refusal must name the second glob: ${message}`,
      );
      assert.ok(
        message.includes(plantedShowcase),
        `the refusal must name the panel showcase story file the second glob pulled in: ${message}`,
      );
      return true;
    },
    'a second glob covering panel surface showcase stories must redden naming the glob and the file',
  );
});

test('SC4 mutants: a showcase story or a DS story removed from the glob match and an extra story added under src each redden naming the glob and the file', () => {
  const inputs = realInputs();
  const showcaseStory = readShowcaseInventory(inputs.showcaseDeclarationText)
    .rows[0].story;
  const dsStory = readDsInventory(inputs.declarationText).rows[0].story;
  const removedShowcase = inputs.treeFiles.filter(
    (file) => file !== showcaseStory,
  );
  assert.throws(
    () =>
      verifyStorybookApp({
        ...cloneInputs(inputs),
        treeFiles: removedShowcase,
      }),
    (error) => {
      const message = messageOf(error);
      assert.ok(
        message.includes(EXPECTED_STORY_GLOB),
        `the refusal must name the one story glob: ${message}`,
      );
      assert.ok(
        message.includes(showcaseStory),
        `the refusal must name the showcase story missing from the glob match: ${message}`,
      );
      assert.match(
        message,
        /missing/,
        `the refusal must state the story is missing: ${message}`,
      );
      return true;
    },
    'a showcase story removed from the glob match must redden naming the glob and the file',
  );
  const removedDs = inputs.treeFiles.filter((file) => file !== dsStory);
  assert.throws(
    () =>
      verifyStorybookApp({
        ...cloneInputs(inputs),
        treeFiles: removedDs,
      }),
    (error) => {
      const message = messageOf(error);
      assert.ok(
        message.includes(dsStory),
        `the refusal must name the DS story missing from the glob match: ${message}`,
      );
      assert.match(message, /missing/);
      return true;
    },
    'a DS story removed from the glob match must redden naming the glob and the file',
  );
  const extraStory = 'apps/angular-ai-devtools/src/not-declared.stories.ts';
  assert.throws(
    () =>
      verifyStorybookApp({
        ...cloneInputs(inputs),
        treeFiles: [...inputs.treeFiles, extraStory],
      }),
    (error) => {
      const message = messageOf(error);
      assert.ok(
        message.includes(extraStory),
        `the refusal must name the extra story the glob matched: ${message}`,
      );
      assert.match(
        message,
        /extra/,
        `the refusal must state the extra file is outside the eleven: ${message}`,
      );
      return true;
    },
    'an extra story file added under src must redden naming the glob and the file',
  );
});

test('SC4 mutants: a stylesheet the design system does not ship and a second stylesheet each redden naming the stylesheet', () => {
  const inputs = realInputs();

  {
    const unknown = '../apps/angular-ai-devtools/src/not-shipped.css';
    const previewText = `import '${unknown}';

export default {};
`;
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), previewText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(unknown),
          `the refusal must name the unshipped stylesheet: ${message}`,
        );
        assert.ok(
          message.includes(TOKEN_STYLESHEET),
          `the refusal must name the design system token stylesheet: ${message}`,
        );
        return true;
      },
      'a stylesheet the design system does not ship must redden naming the stylesheet',
    );
  }

  {
    const second = '../apps/angular-ai-devtools/src/second.css';
    const previewText = `import '../apps/angular-ai-devtools/src/styles.css';
import '${second}';

export default {};
`;
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), previewText }),
      (error) => {
        const message = messageOf(error);
        assert.match(
          message,
          /2 stylesheets/,
          `the refusal must state the stylesheet count moved to 2: ${message}`,
        );
        assert.ok(
          message.includes(second),
          `the refusal must name the second stylesheet: ${message}`,
        );
        return true;
      },
      'a second stylesheet must redden naming the second stylesheet',
    );
  }
});

test('SC4 mutants: one pin manifest edited without the other reddens naming the file pair and both values', () => {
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
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), packageJsonText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(message.includes(PACKAGE_REL));
        assert.ok(message.includes(PACKAGE_LOCK_REL));
        assert.ok(
          message.includes('11.0.7') && message.includes(STORYBOOK_VERSION),
          `the refusal must name both pinned values: ${message}`,
        );
        return true;
      },
      'package.json edited without package-lock.json must redden naming the file pair',
    );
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
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), packageLockText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(message.includes(PACKAGE_REL));
        assert.ok(message.includes(PACKAGE_LOCK_REL));
        assert.ok(
          message.includes('11.0.5') && message.includes(STORYBOOK_VERSION),
          `the refusal must name both pinned values: ${message}`,
        );
        return true;
      },
      'package-lock.json edited without package.json must redden naming the file pair',
    );
  }

  {
    const packageLockText = inputs.packageLockText.replace(
      `    "node_modules/${STORYBOOK_PACKAGE}": {
      "version": "${STORYBOOK_VERSION}",
      "dev": true
    },
`,
      '',
    );
    assert.notEqual(
      packageLockText,
      inputs.packageLockText,
      'the locked-entry mutant could not be applied',
    );
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), packageLockText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(message.includes(PACKAGE_LOCK_REL));
        assert.ok(
          message.includes(STORYBOOK_PACKAGE),
          `the refusal must name the locked package: ${message}`,
        );
        return true;
      },
      'a removed locked entry must redden naming package-lock.json and the package',
    );
  }
});

test('SC4: a second .storybook directory or a second story glob list anywhere in the tree is refused naming the path and the glob', (t) => {
  const inputs = realInputs();

  {
    const secondDirConfig = 'apps/angular-ai-devtools/.storybook/main.ts';
    const treeFiles = [...inputs.treeFiles, secondDirConfig];
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), treeFiles }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(secondDirConfig),
          `the refusal must name the path of the second .storybook directory: ${message}`,
        );
        assert.match(
          message,
          /second \.storybook path/,
          `the refusal must state a second .storybook path exists: ${message}`,
        );
        assert.ok(
          message.includes(MAIN_REL),
          `the refusal must name the one configuration pair: ${message}`,
        );
        return true;
      },
      'a second .storybook directory must redden naming the path',
    );
  }

  {
    const extraRootConfig = '.storybook/manager.ts';
    const treeFiles = [...inputs.treeFiles, extraRootConfig];
    assert.throws(
      () => verifyStorybookApp({ ...cloneInputs(inputs), treeFiles }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(extraRootConfig),
          `the refusal must name the extra .storybook path: ${message}`,
        );
        return true;
      },
      'a second configuration file in .storybook must redden naming the path',
    );
  }

  const candidates = inputs.treeFiles.filter(isScannedCandidate);
  const scanned = candidates.map((rel) => ({ path: rel, text: readReal(rel) }));
  const result = scanForSecondStoryGlobLists(scanned, MAIN_REL);
  t.diagnostic(
    `second-story-glob scan examined ${String(result.examined)} file(s) of which ${String(result.codeFiles)} carry code; the one list is ${MAIN_REL}`,
  );
  assert.ok(result.codeFiles > 0, 'the scan examined no code file');

  const plantedPath = 'apps/angular-ai-devtools/storybook.config.ts';
  const plantedGlob =
    '../apps/angular-ai-devtools/src/app/panel-demo.stories.ts';
  const plantedText = `export default { stories: ['${plantedGlob}'] };
`;
  assert.throws(
    () =>
      scanForSecondStoryGlobLists(
        [...scanned, { path: plantedPath, text: plantedText }],
        MAIN_REL,
      ),
    (error) => {
      const message = messageOf(error);
      assert.ok(
        message.includes(plantedPath),
        `the refusal must name the file the second story glob list sits in: ${message}`,
      );
      assert.ok(
        message.includes(plantedGlob),
        `the refusal must name the second story glob list it found: ${message}`,
      );
      assert.ok(
        message.includes(MAIN_REL),
        `the refusal must name the one configuration: ${message}`,
      );
      return true;
    },
    'a second story glob list must redden naming the file and the glob',
  );

  assert.throws(
    () => scanForSecondStoryGlobLists([], MAIN_REL),
    /is empty/,
    'an empty second-glob search space must be refused by name',
  );
  assert.throws(
    () =>
      scanForSecondStoryGlobLists(
        [{ path: 'apps/planted-comment.ts', text: '// only a comment\n' }],
        MAIN_REL,
      ),
    /comment-only/,
    'a comment-only second-glob search space must be refused by name',
  );
});

test('SC4: build-extension names no .storybook or .stories option, and a mutant naming one reddens naming the target and value', () => {
  const inputs = realInputs();
  const real = verifyStorybookApp(inputs);
  assert.ok(
    real.buildExtensionStrings > 0,
    'the build-extension target carries no option string, so the check would pass over nothing',
  );

  const project = JSON.parse(inputs.projectText);
  project.targets['build-extension'].options.styles = [
    ...project.targets['build-extension'].options.styles,
    '.storybook/preview.ts',
  ];
  const projectText = `${JSON.stringify(project, null, 2)}\n`;
  assert.throws(
    () => verifyStorybookApp({ ...cloneInputs(inputs), projectText }),
    (error) => {
      const message = messageOf(error);
      assert.match(
        message,
        /build-extension/,
        `the refusal must name the build-extension target: ${message}`,
      );
      assert.ok(
        message.includes('.storybook/preview.ts'),
        `the refusal must name the option value that moved: ${message}`,
      );
      return true;
    },
    'a build-extension option naming .storybook must redden naming the target and value',
  );
});

// --------------------------------------------------------------- E16: static ----

test('E16: dismissed as concurrency — configuration, manifests and stories are static committed text read synchronously, with no listener, port or watcher', () => {
  const source = readReal(SELF_REL);
  const code = stripComments(source);
  assert.ok(
    code.includes('readFileSync('),
    'the suite must read its committed texts synchronously',
  );
  assert.equal(
    /\bawait\b/.test(code),
    false,
    'the suite must read static committed text synchronously, with no asynchronous step that could race another writer',
  );
  assert.equal(
    /\basync\b/.test(code),
    false,
    'the suite must carry no asynchronous function over the committed text',
  );
  const forbidden = [
    ['create', 'Server'].join(''),
    ['.', 'listen('].join(''),
    ['set', 'Interval('].join(''),
    ['set', 'Timeout('].join(''),
    ['watch', 'File('].join(''),
    ['fs', '.watch('].join(''),
    ['fetch', '('].join(''),
    ['page', '.goto('].join(''),
    ['http', '://'].join(''),
  ];
  for (const token of forbidden) {
    assert.equal(
      code.includes(token),
      false,
      `E16 is dismissed as concurrency: the suite reads static committed text and opens no listener, port or watcher; found ${JSON.stringify(token)}`,
    );
  }
});

// ---------------------------------------------------------------- the read pin ----

test('every real file this suite read is byte-identical by sha256 at the end', (t) => {
  assert.ok(
    READ_HASHES.size > 0,
    'the suite read no real file, so the read-only pin would pass over nothing',
  );
  const moved = [];
  for (const [rel, before] of READ_HASHES) {
    const after = sha256(readFileSync(path.join(ROOT, rel)));
    if (after !== before) {
      moved.push(`${rel}: ${before} -> ${after}`);
    }
  }
  t.diagnostic(
    `${String(READ_HASHES.size)} real file(s) read, each byte-identical by sha256 at the end`,
  );
  assert.deepEqual(
    moved,
    [],
    `this suite is read-only, and these real files moved during the run: ${moved.join('; ')}`,
  );

  // A record that quotes the configuration's glob list inside a JSON string is a citation, not a
  // second configuration: the scan reads `stories` only where it appears in code.
  const quotedRecord = `${JSON.stringify(
    {
      citations: [
        {
          file: MAIN_REL,
          lineText: `  stories: ['${EXPECTED_STORY_GLOB}'],`,
        },
      ],
    },
    null,
    2,
  )}\n`;
  assert.doesNotThrow(
    () =>
      scanForSecondStoryGlobLists(
        [{ path: 'research/raw/quoted-citation.json', text: quotedRecord }],
        MAIN_REL,
      ),
    'a JSON record quoting the story glob as evidence is a citation, not a second glob list',
  );
  const codeConfig = `export default { stories: ['../apps/angular-ai-devtools/src/app/*.stories.ts'] };\n`;
  assert.throws(
    () =>
      scanForSecondStoryGlobLists(
        [
          {
            path: 'apps/angular-ai-devtools/second.config.ts',
            text: codeConfig,
          },
        ],
        MAIN_REL,
      ),
    (error) => {
      const message = messageOf(error);
      assert.ok(
        message.includes('apps/angular-ai-devtools/second.config.ts'),
        `the second-glob refusal must name the file the list sits in: ${message}`,
      );
      assert.ok(
        message.includes('../apps/angular-ai-devtools/src/app/*.stories.ts'),
        `the second-glob refusal must name the glob it found: ${message}`,
      );
      return true;
    },
    'a second glob declared in code must still redden naming the file and the glob',
  );
});

/**
 * The text with the contents of string and template literals blanked (their delimiters kept and
 * newlines preserved), so a glob list quoted inside a JSON string is read as a citation rather than
 * a declaration. An object key keeps its text because the key is code, and a regex literal is
 * skipped so a quote inside one cannot open a string.
 *
 * @param {string} text comment-stripped text
 * @returns {string}
 */
function maskStringLiterals(text) {
  const out = text.split('');
  let index = 0;
  const REGEX_PREFIX = /[({\[:,;=!&|?+\-*%^~<>]/;
  const REGEX_KEYWORDS = new Set([
    'return',
    'typeof',
    'instanceof',
    'in',
    'of',
    'new',
    'delete',
    'void',
    'throw',
    'case',
    'do',
    'else',
    'yield',
    ['aw', 'ait'].join(''),
  ]);
  const previousSignificant = (at) => {
    for (let cursor = at - 1; cursor >= 0; cursor -= 1) {
      if (!/\s/.test(text[cursor])) return { ch: text[cursor], at: cursor };
    }
    return null;
  };
  const nextSignificant = (at) => {
    for (let cursor = at; cursor < text.length; cursor += 1) {
      if (!/\s/.test(text[cursor])) return text[cursor];
    }
    return '';
  };
  const wordBefore = (at) => {
    let end = at;
    while (end > 0 && /\s/.test(text[end - 1])) end -= 1;
    let start = end;
    while (start > 0 && /[A-Za-z0-9_$]/.test(text[start - 1])) start -= 1;
    return text.slice(start, end);
  };
  const blank = (from, to) => {
    for (let cursor = from; cursor < to; cursor += 1) {
      if (out[cursor] !== '\n') out[cursor] = ' ';
    }
  };
  while (index < text.length) {
    const character = text[index];
    if (character === '/') {
      const previous = previousSignificant(index);
      const startsRegex =
        previous === null ||
        REGEX_PREFIX.test(previous.ch) ||
        (/[A-Za-z0-9_$]/.test(previous.ch) &&
          REGEX_KEYWORDS.has(wordBefore(index)));
      if (startsRegex) {
        let cursor = index + 1;
        let closed = false;
        let inClass = false;
        while (cursor < text.length) {
          const current = text[cursor];
          if (current === '\n') break;
          if (current === '\\') {
            cursor += 2;
            continue;
          }
          if (current === '[') inClass = true;
          else if (current === ']') inClass = false;
          else if (current === '/' && !inClass) {
            closed = true;
            break;
          }
          cursor += 1;
        }
        if (closed) {
          index = cursor + 1;
          continue;
        }
      }
      index += 1;
      continue;
    }
    if (character === "'" || character === '"' || character === '`') {
      const quote = character;
      let cursor = index + 1;
      let closed = false;
      while (cursor < text.length) {
        const current = text[cursor];
        if (current === '\\') {
          cursor += 2;
          continue;
        }
        if (current === quote) {
          closed = true;
          break;
        }
        if ((quote === "'" || quote === '"') && current === '\n') break;
        cursor += 1;
      }
      if (!closed) {
        index += 1;
        continue;
      }
      const previous = previousSignificant(index);
      const isKey =
        previous !== null &&
        (previous.ch === '{' || previous.ch === ',') &&
        nextSignificant(cursor + 1) === ':';
      if (!isKey) blank(index + 1, cursor);
      index = cursor + 1;
      continue;
    }
    index += 1;
  }
  return out.join('');
}
