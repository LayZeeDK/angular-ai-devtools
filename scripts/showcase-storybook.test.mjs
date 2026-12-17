// M080 T005 — prove SC4: the one Storybook configuration hosts exactly eleven story files.
//
// The one configuration pair is `.storybook/main.ts` and `.storybook/preview.ts` under the one
// `.storybook` directory. `main.ts` declares one story glob list with exactly one glob,
// `../apps/angular-ai-devtools/src/**/*.stories.ts`, and no `framework` and no addons; applying it
// from `.storybook` to the shipped tree resolves to exactly eleven `.stories.ts` files — the five
// design-system story files `DS_COMPONENTS` names in
// `apps/angular-ai-devtools/src/ds/ds-components.ts` plus the six showcase story files
// `SHOWCASE_SURFACES` names in `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` — and
// no other file. `preview.ts` names only the design system's own token stylesheet
// `apps/angular-ai-devtools/src/styles.css`. `@storybook/angular` 11.0.6 is pinned identically in
// the root `package.json` devDependencies and the locked `package-lock.json` entry, nothing is
// installed (no `node_modules/@storybook` directory exists) and `DS_COMPONENTS` keeps exactly
// five rows with no showcase story as a design-system component row.
//
// The committed texts are read synchronously as static text through the pure readers: the
// Storybook configuration, `DS_COMPONENTS` and the pin through `scripts/showcase-stories-readers.mjs`
// and `scripts/ds-story-readers.mjs` (`readStorybookConfig`, `readDsInventory`,
// `readShowcaseInventory`, `readDependencyPin`), with the shipped tree's file list read through
// `git ls-files`. Nothing is installed, no Storybook server, manager page or preview iframe is
// started, no listener is opened and no file is written.
//
// Every mutant is in-memory — never the tree — and reddens the same check the real run passes,
// naming the glob, path or file pair it changed (E15, E16, E17): a second glob or a second
// `.storybook` directory, a glob at a directory holding no stories, a glob whose match omits a
// showcase story or a DS story or includes a file outside the eleven, a framework or addon key, a
// stylesheet the design system does not ship, one pin manifest edited without the other, a sixth
// DS row naming a showcase story, an installed Storybook package, an absent or empty
// configuration and every empty or comment-only search space by name. At the end the suite proves
// every real file it read byte-identical by sha256.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import {
  readDependencyPin,
  readShowcaseInventory,
} from './ds-story-readers.mjs';
import {
  readDsInventory,
  readStorybookConfig,
} from './showcase-stories-readers.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const MAIN_REL = '.storybook/main.ts';
const PREVIEW_REL = '.storybook/preview.ts';
const PACKAGE_REL = 'package.json';
const PACKAGE_LOCK_REL = 'package-lock.json';
const DS_DECL_REL = 'apps/angular-ai-devtools/src/ds/ds-components.ts';
const SHOWCASE_DECL_REL =
  'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts';

/** The one token stylesheet the design system ships and the preview names. */
const TOKEN_STYLESHEET = 'apps/angular-ai-devtools/src/styles.css';

/** The one story glob the configuration declares and the eleven files it resolves to. */
const EXPECTED_STORY_GLOB = '../apps/angular-ai-devtools/src/**/*.stories.ts';
const EXPECTED_DS_ROWS = 5;
const EXPECTED_SHOWCASE_ROWS = 6;
const EXPECTED_STORIES = 11;

/** The single Storybook pin both manifests agree on, and where an installed copy would sit. */
const STORYBOOK_PACKAGE = '@storybook/angular';
const STORYBOOK_VERSION = '11.0.6';
const STORYBOOK_NODE_MODULES = 'node_modules/@storybook';

/** Every real file this suite read, by repository-relative path, with the sha256 it carried then. */
const READ_HASHES = new Map();

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {string} rel @returns {string} */
function readReal(rel) {
  const abs = path.join(ROOT, ...rel.split('/'));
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

/**
 * The suite's own independent comment stripper, so empty and comment-only search spaces and the
 * shipped-text reads do not depend on the module under test to decide what is code.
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
 * The shipped tree's file list: every tracked path plus every untracked path git does not ignore.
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
 * A glob as an anchored regular expression: `**` spans path segments and `*` stays inside one.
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

/**
 * One committed text required to carry code: a missing, empty or comment-only text is refused by
 * name rather than read as an empty search space.
 *
 * @param {unknown} value
 * @param {string} rel
 * @param {string} what
 * @returns {string}
 */
function requireCodeText(value, rel, what) {
  if (typeof value !== 'string') {
    fail(
      `${rel} is missing: ${what} cannot be read, and a configuration the suite cannot find is refused naming the missing path`,
    );
  }
  if (value.trim() === '') {
    fail(`${rel} is empty: ${what} carries nothing to read`);
  }
  if (stripComments(value).trim() === '') {
    fail(
      `${rel} is comment-only: ${what} carries no code, so a reading over it is refused rather than passed over nothing`,
    );
  }
  return value;
}

/**
 * One committed declaration text required to carry a row list: missing, empty or comment-only is
 * refused by name.
 *
 * @param {unknown} value
 * @param {string} rel
 * @returns {string}
 */
function requireDeclarationText(value, rel) {
  if (typeof value !== 'string') {
    fail(
      `${rel} is missing: the declaration cannot be read, and a missing search space is refused naming the missing path`,
    );
  }
  if (value.trim() === '') {
    fail(`${rel} is empty: the declaration carries nothing to read`);
  }
  if (stripComments(value).trim() === '') {
    fail(
      `${rel} is comment-only: the declaration carries no code, so a reading over it is refused rather than passed over nothing`,
    );
  }
  return value;
}

/**
 * One JSON manifest text, parsed or refused naming its path.
 *
 * @param {unknown} value
 * @param {string} rel
 * @returns {any}
 */
function parseJson(value, rel) {
  if (typeof value !== 'string') {
    fail(
      `${rel} is missing: the manifest cannot be read, and a missing search space is refused naming the missing path`,
    );
  }
  if (value.trim() === '') {
    fail(`${rel} is empty: the manifest carries nothing to read`);
  }
  try {
    return JSON.parse(value);
  } catch (error) {
    fail(`${rel} is not JSON (${messageOf(error)})`);
  }
}

/**
 * The one `.storybook` directory rule: only the root configuration pair may sit in a `.storybook`
 * directory, so a second directory or a second configuration file reddens naming the path.
 *
 * @param {string[]} treeFiles
 * @returns {void}
 */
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
 * Everything SC4 asserts over one set of committed texts and tree file list. The real run passes
 * the committed files; every mutant passes an in-memory copy with one text, the tree list or the
 * installed flag changed, so the same check proves each rule bites.
 *
 * @param {{ mainText: string | null, previewText: string | null, packageJsonText: string | null, packageLockText: string | null, dsDeclarationText: string | null, showcaseDeclarationText: string | null, treeFiles: string[], installedStorybookPresent: boolean }} inputs
 * @returns {{ stories: string[], storyGlob: string, storyMatches: string[], expectedStories: string[], dsRows: Array<Record<string, string>>, showcaseRows: Array<Record<string, string>>, stylesheet: { spelled: string, resolved: string }, pin: { packageJsonRange: string | null, lockRootRange: string | null, lockedVersion: string | null } }}
 */
function verifyShowcaseStorybook(inputs) {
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

  const mainText = requireCodeText(
    inputs.mainText,
    MAIN_REL,
    'the Storybook main configuration',
  );
  const previewText = requireCodeText(
    inputs.previewText,
    PREVIEW_REL,
    'the Storybook preview configuration',
  );
  const packageJsonText = requireCodeText(
    inputs.packageJsonText,
    PACKAGE_REL,
    'the package manifest',
  );
  const packageLockText = requireCodeText(
    inputs.packageLockText,
    PACKAGE_LOCK_REL,
    'the package lock',
  );
  const dsDeclarationText = requireDeclarationText(
    inputs.dsDeclarationText,
    DS_DECL_REL,
  );
  const showcaseDeclarationText = requireDeclarationText(
    inputs.showcaseDeclarationText,
    SHOWCASE_DECL_REL,
  );

  // ------------------------------------------------------- the configuration pair ----
  const config = readStorybookConfig(mainText, previewText);
  if (config.framework) {
    fail(
      `${MAIN_REL} declares a framework key, where the one Storybook configuration declares one story glob list with no framework and no addons`,
    );
  }
  if (config.addons) {
    fail(
      `${MAIN_REL} declares an addons key, where the one Storybook configuration declares one story glob list with no framework and no addons`,
    );
  }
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
      `the story glob list in ${MAIN_REL} carries ${String(stories.length)} globs (${stories.map((glob) => JSON.stringify(glob)).join(', ')}); the one Storybook configuration declares one story glob, and the extra glob ${JSON.stringify(extraGlob)} pulls in ${pulledIn}`,
    );
  }
  const storyGlob = stories[0] ?? '';
  const matches = matchesByGlob[0]?.matches ?? [];
  if (matches.length === 0) {
    fail(
      `the story glob ${JSON.stringify(storyGlob)} in ${MAIN_REL} resolves to zero files under the shipped tree, so the one story glob list names no story file among the eleven story files`,
    );
  }
  if (storyGlob !== EXPECTED_STORY_GLOB) {
    fail(
      `the story glob in ${MAIN_REL} is ${JSON.stringify(storyGlob)} rather than ${JSON.stringify(EXPECTED_STORY_GLOB)}: the configuration declares one story glob list over the eleven story files`,
    );
  }

  // ----------------------------------------------------------- the declarations ----
  let dsRows;
  try {
    dsRows = readDsInventory(dsDeclarationText).rows;
  } catch (error) {
    fail(`${DS_DECL_REL}: ${messageOf(error)}`);
  }
  if (dsRows.length !== EXPECTED_DS_ROWS) {
    fail(
      `${DS_DECL_REL} names ${String(dsRows.length)} row(s), where DS_COMPONENTS keeps exactly ${String(EXPECTED_DS_ROWS)} rows and no showcase story is a design-system component row`,
    );
  }
  let showcaseRows;
  try {
    showcaseRows = readShowcaseInventory(showcaseDeclarationText).rows;
  } catch (error) {
    fail(`${SHOWCASE_DECL_REL}: ${messageOf(error)}`);
  }
  if (showcaseRows.length !== EXPECTED_SHOWCASE_ROWS) {
    fail(
      `${SHOWCASE_DECL_REL} names ${String(showcaseRows.length)} row(s), where SHOWCASE_SURFACES names exactly ${String(EXPECTED_SHOWCASE_ROWS)} showcase story files`,
    );
  }
  const dsStories = dsRows.map((row) => String(row.story ?? ''));
  const showcaseStories = showcaseRows.map((row) => String(row.story ?? ''));
  if (new Set(dsStories).size !== dsStories.length) {
    fail(
      `${DS_DECL_REL} names one story file twice: ${JSON.stringify(dsStories)}`,
    );
  }
  if (new Set(showcaseStories).size !== showcaseStories.length) {
    fail(
      `${SHOWCASE_DECL_REL} names one story file twice: ${JSON.stringify(showcaseStories)}`,
    );
  }
  const sharedStories = showcaseStories.filter((file) =>
    dsStories.includes(file),
  );
  if (sharedStories.length > 0) {
    fail(
      `a showcase story is a design-system component row: ${sharedStories.map((file) => JSON.stringify(file)).join(', ')} is named by both ${DS_DECL_REL} and ${SHOWCASE_DECL_REL}, and no showcase story may be a DS component row`,
    );
  }
  const expectedStories = [...dsStories, ...showcaseStories];
  if (expectedStories.length !== EXPECTED_STORIES) {
    fail(
      `${DS_DECL_REL} and ${SHOWCASE_DECL_REL} name ${String(expectedStories.length)} story file(s) together, where the eleven story files are the ${String(EXPECTED_DS_ROWS)} design-system story files plus the ${String(EXPECTED_SHOWCASE_ROWS)} showcase story files`,
    );
  }
  const extras = matches.filter((file) => !expectedStories.includes(file));
  const missing = expectedStories.filter((file) => !matches.includes(file));
  if (extras.length > 0 || missing.length > 0) {
    fail(
      `the story glob ${JSON.stringify(storyGlob)} in ${MAIN_REL} resolves to ${String(matches.length)} file(s) and not exactly the ${String(EXPECTED_STORIES)} story files ${DS_DECL_REL} and ${SHOWCASE_DECL_REL} name — five DS and six showcase stories${
        extras.length > 0
          ? `; extra: ${extras.map((file) => JSON.stringify(file)).join(', ')}`
          : ''
      }${missing.length > 0 ? `; missing: ${missing.map((file) => JSON.stringify(file)).join(', ')}` : ''}`,
    );
  }

  // --------------------------------------------------------------- the preview ----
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

  // ---------------------------------------------------------- the pin and install ----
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
  if (inputs.installedStorybookPresent) {
    fail(
      `${STORYBOOK_NODE_MODULES} is installed in the working tree, where nothing is installed and no Storybook package directory may exist`,
    );
  }

  return {
    stories,
    storyGlob,
    storyMatches: matches,
    expectedStories,
    dsRows,
    showcaseRows,
    stylesheet: {
      spelled: spelledStylesheet,
      resolved: resolvedStylesheet,
    },
    pin,
  };
}

/** @returns {{ mainText: string, previewText: string, packageJsonText: string, packageLockText: string, dsDeclarationText: string, showcaseDeclarationText: string, treeFiles: string[], installedStorybookPresent: boolean }} */
let CACHED_INPUTS = null;
function realInputs() {
  if (CACHED_INPUTS === null) {
    CACHED_INPUTS = {
      mainText: readReal(MAIN_REL),
      previewText: readReal(PREVIEW_REL),
      packageJsonText: readReal(PACKAGE_REL),
      packageLockText: readReal(PACKAGE_LOCK_REL),
      dsDeclarationText: readReal(DS_DECL_REL),
      showcaseDeclarationText: readReal(SHOWCASE_DECL_REL),
      treeFiles: shippedTreeFiles(),
      installedStorybookPresent: existsSync(
        path.join(ROOT, ...STORYBOOK_NODE_MODULES.split('/')),
      ),
    };
  }
  return CACHED_INPUTS;
}

/** @param {ReturnType<typeof realInputs>} inputs */
function cloneInputs(inputs) {
  return { ...inputs, treeFiles: [...inputs.treeFiles] };
}

// ------------------------------------------------------------------ SC4 ----

test('SC4: the one Storybook configuration hosts exactly eleven story files — the five DS_COMPONENTS stories and the six SHOWCASE_SURFACES stories — and nothing else (E13, E14, E15)', (t) => {
  const inputs = realInputs();
  const details = verifyShowcaseStorybook(inputs);
  t.diagnostic(
    `${MAIN_REL} story glob list read from the configuration text: ${JSON.stringify(details.stories)}`,
  );
  t.diagnostic(
    `resolved story files (${String(details.storyMatches.length)}): ${details.storyMatches.join(', ')}`,
  );
  t.diagnostic(
    `${DS_DECL_REL} rows ${String(details.dsRows.length)}, ${SHOWCASE_DECL_REL} rows ${String(details.showcaseRows.length)}, expected story files ${String(details.expectedStories.length)}`,
  );
  t.diagnostic(
    `stylesheet named by ${PREVIEW_REL}: ${details.stylesheet.spelled} -> ${details.stylesheet.resolved}`,
  );
  t.diagnostic(
    `${STORYBOOK_PACKAGE} pin: ${PACKAGE_REL} ${JSON.stringify(details.pin.packageJsonRange)}, ${PACKAGE_LOCK_REL} root ${JSON.stringify(details.pin.lockRootRange)}, locked entry ${JSON.stringify(details.pin.lockedVersion)}; ${STORYBOOK_NODE_MODULES} installed ${String(inputs.installedStorybookPresent)}`,
  );
  assert.deepEqual(details.stories, [EXPECTED_STORY_GLOB]);
  assert.equal(details.dsRows.length, EXPECTED_DS_ROWS);
  assert.equal(details.showcaseRows.length, EXPECTED_SHOWCASE_ROWS);
  assert.equal(
    details.storyMatches.length,
    EXPECTED_STORIES,
    `the one story glob must resolve to exactly ${String(EXPECTED_STORIES)} story files — the five DS story files plus the six showcase story files`,
  );
  assert.deepEqual(
    [...details.storyMatches].sort(),
    [...details.expectedStories].sort(),
    'the resolved files must be exactly the eleven story files the two declarations name',
  );
  for (const story of details.storyMatches) {
    assert.match(
      story,
      /\.stories\.ts$/,
      `${story} is resolved by the one glob and is not a .stories.ts file`,
    );
  }
  assert.equal(
    details.stylesheet.resolved,
    TOKEN_STYLESHEET,
    'the one stylesheet the Storybook application loads is the design system token stylesheet',
  );
  assert.equal(details.pin.packageJsonRange, STORYBOOK_VERSION);
  assert.equal(details.pin.lockRootRange, STORYBOOK_VERSION);
  assert.equal(details.pin.lockedVersion, STORYBOOK_VERSION);
  assert.equal(
    inputs.installedStorybookPresent,
    false,
    `${STORYBOOK_NODE_MODULES} must not exist, where nothing is installed`,
  );
});

test('SC4 mutants: a second glob and a second .storybook directory each redden naming the glob, file or path (E15)', () => {
  const inputs = realInputs();
  {
    const secondGlob = '../apps/angular-ai-devtools/showcase/*.stories.ts';
    const plantedShowcase =
      'apps/angular-ai-devtools/showcase/panel-demo.stories.ts';
    const mainText = `export default {
  stories: ['${EXPECTED_STORY_GLOB}', '${secondGlob}'],
};
`;
    assert.throws(
      () =>
        verifyShowcaseStorybook({
          ...cloneInputs(inputs),
          mainText,
          treeFiles: [...inputs.treeFiles, plantedShowcase],
        }),
      (error) => {
        const message = messageOf(error);
        assert.match(message, /2 globs/, `must state 2 globs: ${message}`);
        assert.ok(
          message.includes(secondGlob),
          `must name the extra glob: ${message}`,
        );
        assert.ok(
          message.includes(plantedShowcase),
          `must name the file the extra glob pulled in: ${message}`,
        );
        return true;
      },
      'a second glob must redden naming the extra glob and the file it pulled in',
    );
  }
  {
    const secondDirConfig = 'apps/angular-ai-devtools/.storybook/main.ts';
    assert.throws(
      () =>
        verifyShowcaseStorybook({
          ...cloneInputs(inputs),
          treeFiles: [...inputs.treeFiles, secondDirConfig],
        }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(secondDirConfig),
          `must name the second .storybook path: ${message}`,
        );
        assert.match(message, /second \.storybook path/);
        assert.ok(message.includes(MAIN_REL));
        return true;
      },
      'a second .storybook directory must redden naming the path',
    );
  }
});

test('SC4 mutants: a glob at a directory holding no stories, a match omitting a showcase or DS story and a match including a file outside the eleven each redden naming the glob and the file (E15)', () => {
  const inputs = realInputs();
  const real = verifyShowcaseStorybook(inputs);
  {
    const emptyGlob =
      '../apps/angular-ai-devtools/src/directory-holding-no-stories/*.stories.ts';
    const mainText = `export default {
  stories: ['${emptyGlob}'],
};
`;
    assert.throws(
      () => verifyShowcaseStorybook({ ...cloneInputs(inputs), mainText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(emptyGlob),
          `must name the glob: ${message}`,
        );
        assert.match(
          message,
          /zero files/,
          `must state zero files: ${message}`,
        );
        assert.ok(message.includes(MAIN_REL));
        return true;
      },
      'a glob at a directory holding no stories must redden naming the glob',
    );
  }
  {
    const showcaseStory = real.showcaseRows[0]?.story ?? '';
    assert.notEqual(showcaseStory, '');
    assert.throws(
      () =>
        verifyShowcaseStorybook({
          ...cloneInputs(inputs),
          treeFiles: inputs.treeFiles.filter((file) => file !== showcaseStory),
        }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(EXPECTED_STORY_GLOB),
          `must name the glob: ${message}`,
        );
        assert.ok(
          message.includes(showcaseStory),
          `must name the omitted showcase story: ${message}`,
        );
        assert.match(message, /missing/);
        return true;
      },
      'a glob whose match omits a showcase story must redden naming the glob and the story',
    );
  }
  {
    const dsStory = real.dsRows[0]?.story ?? '';
    assert.notEqual(dsStory, '');
    assert.throws(
      () =>
        verifyShowcaseStorybook({
          ...cloneInputs(inputs),
          treeFiles: inputs.treeFiles.filter((file) => file !== dsStory),
        }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(dsStory),
          `must name the omitted DS story: ${message}`,
        );
        assert.match(message, /missing/);
        return true;
      },
      'a glob whose match omits a DS story must redden naming the glob and the story',
    );
  }
  {
    const extraStory =
      'apps/angular-ai-devtools/src/outside-the-eleven.stories.ts';
    assert.throws(
      () =>
        verifyShowcaseStorybook({
          ...cloneInputs(inputs),
          treeFiles: [...inputs.treeFiles, extraStory],
        }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(extraStory),
          `must name the extra file the glob matched: ${message}`,
        );
        assert.match(message, /extra/);
        return true;
      },
      'a glob whose match includes a file outside the eleven must redden naming the glob and the file',
    );
  }
});

test('SC4 mutants: a framework or addon key, an unshipped stylesheet, a second stylesheet and one pin manifest edited without the other each redden naming what they changed (E14, E17)', () => {
  const inputs = realInputs();
  for (const [key, value] of [
    ['framework', "'@storybook/angular'"],
    ['addons', '[]'],
  ]) {
    const mainText = `export default {
  stories: ['${EXPECTED_STORY_GLOB}'],
  ${key}: ${value},
};
`;
    assert.throws(
      () => verifyShowcaseStorybook({ ...cloneInputs(inputs), mainText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(key),
          `must name the ${key} key: ${message}`,
        );
        assert.ok(message.includes(MAIN_REL));
        return true;
      },
      `a ${key} key in ${MAIN_REL} must redden naming the key`,
    );
  }
  {
    const unknown = '../apps/angular-ai-devtools/src/not-shipped.css';
    const previewText = `import '${unknown}';

export default {};
`;
    assert.throws(
      () => verifyShowcaseStorybook({ ...cloneInputs(inputs), previewText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(unknown),
          `must name the unshipped stylesheet: ${message}`,
        );
        assert.ok(message.includes(TOKEN_STYLESHEET));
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
      () => verifyShowcaseStorybook({ ...cloneInputs(inputs), previewText }),
      (error) => {
        const message = messageOf(error);
        assert.match(message, /2 stylesheets/);
        assert.ok(
          message.includes(second),
          `must name the second stylesheet: ${message}`,
        );
        return true;
      },
      'a second stylesheet must redden naming the second stylesheet',
    );
  }
  {
    const packageJsonText = inputs.packageJsonText.replace(
      `"${STORYBOOK_PACKAGE}": "${STORYBOOK_VERSION}"`,
      `"${STORYBOOK_PACKAGE}": "11.0.7"`,
    );
    assert.notEqual(packageJsonText, inputs.packageJsonText);
    assert.throws(
      () =>
        verifyShowcaseStorybook({ ...cloneInputs(inputs), packageJsonText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(message.includes(PACKAGE_REL));
        assert.ok(message.includes(PACKAGE_LOCK_REL));
        assert.ok(
          message.includes('11.0.7') && message.includes(STORYBOOK_VERSION),
          `must name both values: ${message}`,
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
    assert.notEqual(packageLockText, inputs.packageLockText);
    assert.throws(
      () =>
        verifyShowcaseStorybook({ ...cloneInputs(inputs), packageLockText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(message.includes(PACKAGE_REL));
        assert.ok(message.includes(PACKAGE_LOCK_REL));
        assert.ok(
          message.includes('11.0.5') && message.includes(STORYBOOK_VERSION),
          `must name both values: ${message}`,
        );
        return true;
      },
      'package-lock.json edited without package.json must redden naming the file pair',
    );
  }
});

test('SC4 mutants: a sixth DS row naming a showcase story, an installed Storybook package, an absent or empty configuration and every comment-only search space each redden naming the path, row or file (E15, E17)', () => {
  const inputs = realInputs();
  const real = verifyShowcaseStorybook(inputs);
  {
    const showcaseStory = real.showcaseRows[0]?.story ?? '';
    const sixth = `  {
    component: 'ShowcaseAsDsRowComponent',
    selector: 'app-showcase-as-ds-row',
    source: '${SHOWCASE_DECL_REL}',
    story: '${showcaseStory}',
  },
`;
    const dsDeclarationText = inputs.dsDeclarationText.replace(
      /\n\]\s+as\s+const;/,
      `\n${sixth}] as const;`,
    );
    assert.notEqual(dsDeclarationText, inputs.dsDeclarationText);
    assert.throws(
      () =>
        verifyShowcaseStorybook({ ...cloneInputs(inputs), dsDeclarationText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(DS_DECL_REL),
          `must name the declaration: ${message}`,
        );
        assert.match(message, /6 row\(s\)/);
        assert.match(message, /exactly 5 rows/);
        return true;
      },
      'a sixth DS row must redden naming the row count against five',
    );
  }
  {
    const showcaseStory = real.showcaseRows[0]?.story ?? '';
    const dsStory = real.dsRows[0]?.story ?? '';
    const dsDeclarationText = inputs.dsDeclarationText.replace(
      `story: '${dsStory}'`,
      `story: '${showcaseStory}'`,
    );
    assert.notEqual(dsDeclarationText, inputs.dsDeclarationText);
    assert.throws(
      () =>
        verifyShowcaseStorybook({ ...cloneInputs(inputs), dsDeclarationText }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(showcaseStory),
          `must name the showcase story read as a DS row: ${message}`,
        );
        assert.ok(
          message.includes(DS_DECL_REL) && message.includes(SHOWCASE_DECL_REL),
          `must name both declarations: ${message}`,
        );
        return true;
      },
      'a showcase story carried as a DS component row must redden naming the story',
    );
  }
  {
    assert.throws(
      () =>
        verifyShowcaseStorybook({
          ...cloneInputs(inputs),
          installedStorybookPresent: true,
        }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(STORYBOOK_NODE_MODULES),
          `must name the installed Storybook path: ${message}`,
        );
        return true;
      },
      'an installed Storybook package must redden naming the installed path',
    );
  }
  for (const [key, rel] of [
    ['mainText', MAIN_REL],
    ['previewText', PREVIEW_REL],
  ]) {
    for (const [value, pattern] of [
      [null, /missing/],
      ['', /empty/],
      ['// only a comment\n', /comment-only/],
    ]) {
      assert.throws(
        () => verifyShowcaseStorybook({ ...cloneInputs(inputs), [key]: value }),
        (error) => {
          const message = messageOf(error);
          assert.ok(message.includes(rel), `must name ${rel}: ${message}`);
          assert.match(message, pattern);
          return true;
        },
        `an absent, empty or comment-only ${rel} must redden naming the path and the emptiness`,
      );
    }
  }
  for (const [key, rel] of [
    ['dsDeclarationText', DS_DECL_REL],
    ['showcaseDeclarationText', SHOWCASE_DECL_REL],
  ]) {
    for (const [value, pattern] of [
      [null, /missing/],
      ['', /empty/],
      ['// only a comment\n', /comment-only/],
    ]) {
      assert.throws(
        () => verifyShowcaseStorybook({ ...cloneInputs(inputs), [key]: value }),
        (error) => {
          const message = messageOf(error);
          assert.ok(message.includes(rel), `must name ${rel}: ${message}`);
          assert.match(message, pattern);
          return true;
        },
        `an absent, empty or comment-only ${rel} must redden naming the path and the emptiness`,
      );
    }
  }
  for (const [key, rel] of [
    ['packageJsonText', PACKAGE_REL],
    ['packageLockText', PACKAGE_LOCK_REL],
  ]) {
    for (const [value, pattern] of [
      [null, /missing/],
      ['', /empty/],
    ]) {
      assert.throws(
        () => verifyShowcaseStorybook({ ...cloneInputs(inputs), [key]: value }),
        (error) => {
          const message = messageOf(error);
          assert.ok(message.includes(rel), `must name ${rel}: ${message}`);
          assert.match(message, pattern);
          return true;
        },
        `an absent or empty ${rel} must redden naming the path and the emptiness`,
      );
    }
  }
  assert.throws(
    () => verifyShowcaseStorybook({ ...cloneInputs(inputs), treeFiles: [] }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, /0 file\(s\)/);
      return true;
    },
    'an empty tree list must redden naming the empty search space',
  );
  for (const rel of [MAIN_REL, PREVIEW_REL]) {
    assert.throws(
      () =>
        verifyShowcaseStorybook({
          ...cloneInputs(inputs),
          treeFiles: inputs.treeFiles.filter((file) => file !== rel),
        }),
      (error) => {
        const message = messageOf(error);
        assert.ok(
          message.includes(rel),
          `must name the missing ${rel}: ${message}`,
        );
        assert.match(message, /missing/);
        return true;
      },
      `a missing ${rel} in the tree must redden naming the path`,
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
    const after = sha256(readFileSync(path.join(ROOT, ...rel.split('/'))));
    if (after !== before) moved.push(`${rel}: ${before} -> ${after}`);
  }
  t.diagnostic(
    `read-only: ${String(READ_HASHES.size)} real file(s) read (${[...READ_HASHES.entries()].map(([rel, hash]) => `${rel}:${hash}`).join(' ')}), each byte-identical by sha256 at the end`,
  );
  assert.deepEqual(
    moved,
    [],
    `this suite is read-only, and these real files moved during the run: ${moved.join('; ')}`,
  );
});
