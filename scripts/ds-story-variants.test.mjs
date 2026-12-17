/**
 * The design-system inventory and its story variants — M078 T002 (INTENT.md SC1, SC2; E5, E10).
 *
 * This suite reads the committed declaration `apps/angular-ai-devtools/src/ds/ds-components.ts`
 * and the five `.stories.ts` files as text through the six pure readers the interface contract
 * names (`scripts/ds-story-readers.mjs`). It holds SC1 — the one declaration carries exactly five
 * rows, each row's story imports the shipped declaration from its row's source path through one
 * relative import that resolves to that path, and its default export declares a non-empty `args`
 * object — and SC2 — every story's named exports are read in the file's own declaration order as
 * `{ name, args, override }` rows, the meta args it inherits and its own override are reported
 * verbatim side by side, the variant count is that list's length and never a typed number or the
 * corpus total, and a default-export-only story is refused naming zero variants.
 *
 * None of the five rows is spelled here: every component name, selector, source path and story
 * path is read from the declaration (and held to the shipped source's own selector text), and the
 * suite's own source is checked to carry none of them. A second copy of the row list under `apps/`
 * or `scripts/` is refused naming both files (E5), and a declaration carrying zero rows is refused
 * naming the emptiness.
 *
 * The readers are pure (E10): two calls over the same text answer deep-equal values, nothing is
 * written into the text or into the objects a call answers, and a comparator that names the first
 * field which moved proves a reader that answered differently or mutated a result would redden
 * naming the field.
 *
 * Every mutant is applied to an in-memory copy of the declaration or a story text — never to the
 * tree — and each reddens the same check the real run passes, naming the component, its selector,
 * the file and the variant or number it moved. The suite also proves its own search spaces are
 * non-empty (an empty or comment-only space is refused by name) and, at the end, that every real
 * file it read is byte-identical by sha256.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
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
const DECL_REL = 'apps/angular-ai-devtools/src/ds/ds-components.ts';
const SHOWCASE_DECL_REL =
  'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts';
const READERS_REL = 'scripts/ds-story-readers.mjs';
const SELF_REL = 'scripts/ds-story-variants.test.mjs';
const EXPECTED_ROWS = 5;
const REAL_READERS = { readDsInventory, readStory };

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

/** @param {string} text @returns {string} */
function escapeForRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * The suite's own independent comment stripper, so the second-copy scan and the selector read do
 * not depend on the module under test to decide what is code.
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

/** @param {{ component: string, selector: string, source: string, story: string }} row */
function describeRow(row) {
  return `${row.component} (selector ${row.selector}) at ${row.source} with story ${row.story}`;
}

/**
 * The selector the shipped declaration's own decorator carries, read from its source text.
 *
 * @param {string} sourceText
 * @returns {string | null}
 */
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
 *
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
 * The story file's own top-level named export names, read independently of the reader so a
 * reader that drops or invents a variant reddens naming it.
 *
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
 * The meta args must be carried by the story file exactly as reported: each declared arg's value
 * appears beside its own key in the file's own text, verbatim — a title-derived, case-folded or
 * otherwise rewritten value is not there and reddens naming the arg and both values.
 *
 * @param {string} storyText
 * @param {Record<string, unknown>} args
 * @param {string} where
 * @returns {void}
 */
function assertArgsCarriedVerbatim(storyText, args, where) {
  for (const key of Object.keys(args)) {
    const value = args[key];
    if (value === undefined) {
      fail(
        `${where}: meta arg ${JSON.stringify(key)} has value undefined, so the args object is not a declared value`,
      );
    }
    if (typeof value !== 'string') continue;
    const pattern = new RegExp(
      `${escapeForRegExp(key)}\\s*:\\s*(['"])${escapeForRegExp(value)}\\1`,
    );
    if (!pattern.test(storyText)) {
      fail(
        `${where}: meta arg ${JSON.stringify(key)} is reported as ${JSON.stringify(value)}, which the story text does not carry verbatim beside that key (a title-derived or case-folded value is refused)`,
      );
    }
  }
}

/**
 * The whole SC1 + SC2 check over one set of texts. The real run passes the committed files; every
 * mutant passes an in-memory copy with one text moved, so the same check proves the rule bites.
 *
 * @param {{ declarationText: string, storyTexts: Map<string, string | null>, sourceTexts: Map<string, string | null> }} inputs
 * @param {{ readers?: { readDsInventory: Function, readStory: Function }, variantCount?: (variants: unknown[]) => number }} [options]
 * @returns {{ rows: Array<{ component: string, selector: string, source: string, story: string }>, storyRows: Array<{ row: any, story: any, count: number }> }}
 */
function verifyInventory(inputs, options = {}) {
  const readers = options.readers ?? REAL_READERS;
  const variantCount = options.variantCount ?? ((variants) => variants.length);
  const read = readers.readDsInventory(inputs.declarationText);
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
    const sourceText = inputs.sourceTexts.get(row.source);
    if (sourceText === undefined || sourceText === null) {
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
    const storyText = inputs.storyTexts.get(row.story);
    if (storyText === undefined || storyText === null) {
      fail(
        `${where}: the row names story ${row.story}, which is missing (a removed story file is refused)`,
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

/**
 * The declaration's rows, read from the committed declaration once per run.
 *
 * @returns {Array<{ component: string, selector: string, source: string, story: string }>}
 */
function realRows() {
  return readDsInventory(readReal(DECL_REL)).rows;
}

/**
 * The committed texts handed to the check: the declaration, every row's story file and every
 * row's source file, each read as text through the hash recorder.
 *
 * @returns {{ declarationText: string, storyTexts: Map<string, string | null>, sourceTexts: Map<string, string | null> }}
 */
function loadRealInputs() {
  const declarationText = readReal(DECL_REL);
  const rows = readDsInventory(declarationText).rows;
  /** @type {Map<string, string | null>} */
  const storyTexts = new Map();
  /** @type {Map<string, string | null>} */
  const sourceTexts = new Map();
  for (const row of rows) {
    storyTexts.set(
      row.story,
      existsSync(path.join(ROOT, row.story)) ? readReal(row.story) : null,
    );
    sourceTexts.set(
      row.source,
      existsSync(path.join(ROOT, row.source)) ? readReal(row.source) : null,
    );
  }
  return { declarationText, storyTexts, sourceTexts };
}

/** @param {{ declarationText: string, storyTexts: Map<string, string | null>, sourceTexts: Map<string, string | null> }} inputs */
function cloneInputs(inputs) {
  return {
    declarationText: inputs.declarationText,
    storyTexts: new Map(inputs.storyTexts),
    sourceTexts: new Map(inputs.sourceTexts),
  };
}

/** @returns {{ declarationText: string, storyTexts: Map<string, string | null>, sourceTexts: Map<string, string | null> }} */
let CACHED_INPUTS = null;
function realInputs() {
  if (CACHED_INPUTS === null) CACHED_INPUTS = loadRealInputs();
  return CACHED_INPUTS;
}

// --------------------------------------------------------------- comparators ----

/**
 * The first place two values differ, as `at: left -> right`, arrays walked index by index and
 * objects key by key. Used for E10 so a reader answering a different second value reddens naming
 * the field that moved rather than as an anonymous deepEqual failure.
 *
 * @param {unknown} left
 * @param {unknown} right
 * @param {string} at
 * @returns {string}
 */
function firstDifference(left, right, at) {
  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) {
      return `${at}: ${String(left.length)} row(s) -> ${String(right.length)} row(s)`;
    }
    for (let index = 0; index < left.length; index += 1) {
      const found = firstDifference(
        left[index],
        right[index],
        `${at}[${index}]`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (isObject(left) && isObject(right)) {
    const keys = [...new Set([...Object.keys(left), ...Object.keys(right)])];
    for (const key of keys) {
      const found = firstDifference(
        left[key],
        right[key],
        at === '' ? key : `${at}.${key}`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (JSON.stringify(left) === JSON.stringify(right)) return '';
  return `${at}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
}

/**
 * Two readings of the same text must agree field by field; the failure names the field.
 *
 * @param {unknown} first
 * @param {unknown} second
 * @param {string} what
 * @returns {void}
 */
function assertSameReading(first, second, what) {
  const difference = firstDifference(first, second, what);
  if (difference !== '') {
    fail(
      `a reader answered a different second value at ${difference} (a pure reader answers deep-equal values on a second call)`,
    );
  }
}

/**
 * One reading must still equal the snapshot taken of it before a second call; the failure names
 * the field that moved.
 *
 * @param {unknown} current
 * @param {unknown} snapshot
 * @param {string} what
 * @returns {void}
 */
function assertUnchanged(current, snapshot, what) {
  const difference = firstDifference(snapshot, current, what);
  if (difference !== '') {
    fail(
      `a reader wrote into its own answered value at ${difference} (or into the text it was handed), so the input moved`,
    );
  }
}

// -------------------------------------------------- the second-copy scan (E5) ----

/**
 * The source files under `apps/` and `scripts/`, enumerated from disk so a file this head carries
 * cannot hide by not being tracked yet.
 *
 * @returns {string[]}
 */
function scanFilesOnDisk() {
  const extensions = new Set([
    '.ts',
    '.mts',
    '.cts',
    '.tsx',
    '.mjs',
    '.cjs',
    '.js',
    '.jsx',
  ]);
  const skip = new Set([
    'node_modules',
    '.git',
    'dist',
    '.nx',
    'tmp',
    'coverage',
  ]);
  /** @type {string[]} */
  const files = [];
  /** @param {string} relDir */
  const walk = (relDir) => {
    const abs = path.join(ROOT, relDir);
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      const rel = `${relDir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (skip.has(entry.name)) continue;
        walk(rel);
        continue;
      }
      if (extensions.has(path.extname(entry.name))) files.push(rel);
    }
  };
  walk('apps');
  walk('scripts');
  return files;
}

/**
 * Refuse a second copy of either inventory row list in any file but the one declaration each
 * lives in, naming both files. `SHOWCASE_SURFACES` in the showcase declaration is its own
 * separate inventory — six rows carrying `surface, component, selector, source, story` — and is
 * not a second copy of the five-row `DS_COMPONENTS` list, while a second copy of either list
 * anywhere under `apps/` and `scripts/` is refused. An empty or comment-only search space is
 * refused by name rather than passed over nothing.
 *
 * @param {Array<{ path: string, text: string }>} files
 * @param {string} declarationPath
 * @returns {{ examined: number, codeFiles: number }}
 */
function scanForSecondCopies(files, declarationPath) {
  if (!Array.isArray(files) || files.length === 0) {
    fail(
      'the second-copy search space under apps/ and scripts/ is empty: 0 file(s) examined, so the scan is refused rather than passed over nothing',
    );
  }
  let codeFiles = 0;
  /** @type {string[]} */
  const offenders = [];
  const rowShape =
    /\{\s*component:\s*['"][^'"]+['"]\s*,\s*selector:\s*['"][^'"]+['"]\s*,\s*source:\s*['"][^'"]+['"]\s*,\s*story:\s*['"][^'"]+['"]/g;
  const showcaseRowShape =
    /\{\s*surface:\s*['"][^'"]+['"]\s*,\s*component:\s*['"][^'"]+['"]\s*,\s*selector:\s*['"][^'"]+['"]\s*,\s*source:\s*['"][^'"]+['"]\s*,\s*story:\s*['"][^'"]+['"]/g;
  for (const file of files) {
    const code = maskStringLiterals(stripComments(file.text));
    if (code.trim() !== '') codeFiles += 1;
    if (file.path === declarationPath) continue;
    if (file.path === SHOWCASE_DECL_REL) {
      // The showcase declaration carries its own inventory row list (surface, component, selector,
      // source, story); it is not a second copy of the design-system row list and is held by the
      // showcase inventory suites.
      continue;
    }
    const declaresConstant = /\bconst\s+DS_COMPONENTS\b/.test(code);
    const rows = (code.match(rowShape) ?? []).length;
    if (declaresConstant) {
      offenders.push(`${file.path} (declares DS_COMPONENTS)`);
    } else if (rows >= 2) {
      offenders.push(
        `${file.path} (carries ${String(rows)} inventory-shaped row literal(s))`,
      );
    }
    const declaresShowcase = /\bconst\s+SHOWCASE_SURFACES\b/.test(code);
    const showcaseRows = (code.match(showcaseRowShape) ?? []).length;
    if (declaresShowcase) {
      offenders.push(`${file.path} (declares SHOWCASE_SURFACES)`);
    } else if (showcaseRows >= 2) {
      offenders.push(
        `${file.path} (carries ${String(showcaseRows)} showcase inventory-shaped row literal(s))`,
      );
    }
  }
  if (codeFiles === 0) {
    fail(
      `the second-copy search space is comment-only: ${String(files.length)} file(s) examined and 0 carry code, so the scan is refused rather than passed over nothing`,
    );
  }
  if (offenders.length > 0) {
    fail(
      `the DS_COMPONENTS row list lives in ${declarationPath} and the showcase SHOWCASE_SURFACES row list lives in ${SHOWCASE_DECL_REL}; a second copy sits in ${offenders.join('; ')} - a second copy of either row list would let a suite pass on an inventory this milestone does not ship`,
    );
  }
  return { examined: files.length, codeFiles };
}

/**
 * The declaration text with one row's property value swapped, so a mutant can move a selector or
 * a source path in memory without touching the tree.
 *
 * @param {string} declarationText
 * @param {string} field
 * @param {string} from
 * @param {string} to
 * @returns {string}
 */
function moveRowField(declarationText, field, from, to) {
  const pattern = new RegExp(
    `(${escapeForRegExp(field)}:\\s*')${escapeForRegExp(from)}(')`,
  );
  if (!pattern.test(declarationText)) {
    fail(`the declaration carries no ${field} ${JSON.stringify(from)} to move`);
  }
  return declarationText.replace(pattern, `$1${to}$2`);
}

/**
 * The declaration text with one row's object removed, so a dropped row can be proved.
 *
 * @param {string} declarationText
 * @param {string} component
 * @returns {string}
 */
function dropRow(declarationText, component) {
  const pattern = new RegExp(
    `\\s*\\{[^{}]*component:\\s*'${escapeForRegExp(component)}'[^{}]*\\},`,
  );
  if (!pattern.test(declarationText)) {
    fail(`the declaration carries no row for ${component} to drop`);
  }
  return declarationText.replace(pattern, '');
}

/**
 * The index range of the first `args: { ... }` object in one story text.
 *
 * @param {string} storyText
 * @returns {{ start: number, end: number }}
 */
function firstArgsRange(storyText) {
  const start = storyText.indexOf('args: {');
  if (start === -1) fail('the story text carries no args object to move');
  const close = storyText.indexOf('}', start);
  if (close === -1) fail('the story text carries an unclosed args object');
  return { start, end: close + 1 };
}

// ------------------------------------------------------------------ SC1, SC2 ----

test('SC1/SC2: the committed declaration, the five stories and their sources satisfy every rule', (t) => {
  const inputs = realInputs();
  const { rows, storyRows } = verifyInventory(inputs);
  t.diagnostic(
    `DS_COMPONENTS carries ${String(rows.length)} row(s), all read from ${DECL_REL}`,
  );
  for (const row of rows) {
    t.diagnostic(
      `row: ${row.component} selector=${row.selector} source=${row.source} story=${row.story}`,
    );
  }
  t.diagnostic(
    `stories: ${storyRows
      .map((entry) => `${entry.row.story} -> ${String(entry.count)} variant(s)`)
      .join(', ')}`,
  );
  for (const entry of storyRows) {
    t.diagnostic(
      `${entry.row.component} variants (${String(entry.count)}): ${entry.story.variants
        .map(
          (variant) =>
            `${variant.name} [meta=${JSON.stringify(variant.args)} override=${JSON.stringify(variant.override)}]`,
        )
        .join('; ')}`,
    );
  }
  assert.equal(
    rows.length,
    EXPECTED_ROWS,
    `DS_COMPONENTS must carry exactly ${String(EXPECTED_ROWS)} rows`,
  );
  assert.equal(
    storyRows.length,
    rows.length,
    'one story answers one row, so the story rows must match the declaration rows',
  );
  const storyPaths = rows.map((row) => row.story);
  assert.equal(
    new Set(storyPaths).size,
    storyPaths.length,
    `each row must carry its own story file; two rows share one: ${JSON.stringify(storyPaths)}`,
  );
  const threeVariant = storyRows.filter((entry) => entry.count >= 3);
  assert.ok(
    threeVariant.length >= 1,
    `at least one story must declare three or more named variants so the three-variant case is a committed fact; found counts ${JSON.stringify(storyRows.map((entry) => entry.count))}`,
  );
  const markupBearing = storyRows.filter((entry) =>
    Object.values(entry.story.args ?? {}).some(
      (value) =>
        typeof value === 'string' &&
        (/[<>]/.test(value) || /[^\x20-\x7e]/.test(value)),
    ),
  );
  assert.ok(
    markupBearing.length >= 1,
    'at least one story carries a non-ASCII or markup-bearing meta arg value kept verbatim',
  );
});

test('SC1: the suite spells none of the rows itself — every value comes from the declaration', () => {
  const rows = realRows();
  const self = stripComments(readReal(SELF_REL));
  assert.ok(
    rows.length > 0,
    'the declaration carries zero rows, so the self-spelling check would examine nothing',
  );
  for (const row of rows) {
    for (const field of ['component', 'selector', 'source', 'story']) {
      const value = row[field];
      assert.ok(
        typeof value === 'string' && value !== '',
        `a row carries no ${field}`,
      );
      assert.equal(
        self.includes(value),
        false,
        `this suite spells row ${field} ${JSON.stringify(value)} itself instead of reading it from ${DECL_REL}`,
      );
    }
  }
});

test('E5: a second copy of the row list under apps/ or scripts/ reddens naming both files, and the search space is refused when empty or comment-only', (t) => {
  const declarationText = readReal(DECL_REL);
  const files = scanFilesOnDisk();
  assert.ok(
    files.length > 0,
    'the scan enumerated no file under apps/ or scripts/, so it would pass over nothing',
  );
  const scanned = files.map((rel) => ({ path: rel, text: readReal(rel) }));
  const result = scanForSecondCopies(scanned, DECL_REL);
  t.diagnostic(
    `second-copy scan examined ${String(result.examined)} file(s) of which ${String(result.codeFiles)} carry code; the one declaration is ${DECL_REL}`,
  );
  assert.ok(
    result.codeFiles > 0,
    'the scan found no file carrying code, so the scan would be vacuous',
  );

  // A verbatim copy of the declaration written into a second path is refused naming both files.
  const copyPath = 'scripts/planted-second-copy.ts';
  const copied = [...scanned, { path: copyPath, text: declarationText }];
  assert.throws(
    () => scanForSecondCopies(copied, DECL_REL),
    (error) => {
      const message = messageOf(error);
      assert.match(
        message,
        new RegExp(escapeForRegExp(copyPath)),
        `the second-copy refusal must name the file the copy sits in: ${message}`,
      );
      assert.match(
        message,
        new RegExp(escapeForRegExp(DECL_REL)),
        `the second-copy refusal must name the one declaration: ${message}`,
      );
      return true;
    },
  );

  // The showcase declaration is its own separate inventory, not a second copy of the DS row list:
  // the real scan above reads it without an offender, and a second copy of its row list is refused.
  const showcaseText = readReal(SHOWCASE_DECL_REL);
  const showcaseInventory = readShowcaseInventory(showcaseText);
  assert.ok(
    showcaseInventory.rows.length > 0,
    `${SHOWCASE_DECL_REL} carries no showcase inventory row, so the showcase copy check would pass over nothing`,
  );
  const showcaseCopyPath = 'scripts/planted-showcase-copy.ts';
  assert.throws(
    () =>
      scanForSecondCopies(
        [...scanned, { path: showcaseCopyPath, text: showcaseText }],
        DECL_REL,
      ),
    (error) => {
      const message = messageOf(error);
      assert.match(
        message,
        new RegExp(escapeForRegExp(showcaseCopyPath)),
        `the second-copy refusal must name the file the showcase copy sits in: ${message}`,
      );
      assert.match(
        message,
        new RegExp(escapeForRegExp(SHOWCASE_DECL_REL)),
        `the second-copy refusal must name the showcase declaration: ${message}`,
      );
      assert.match(
        message,
        /SHOWCASE_SURFACES|showcase inventory-shaped row literal/,
        `the second-copy refusal must name the showcase row list it found: ${message}`,
      );
      return true;
    },
    'a second copy of the showcase row list must redden naming both files',
  );
  const renamedShowcase = showcaseText.replace(
    'SHOWCASE_SURFACES',
    'SECOND_SHOWCASE_ROW_LIST',
  );
  assert.notEqual(
    renamedShowcase,
    showcaseText,
    'the unnamed showcase row-list mutant must rename the constant its own check skips',
  );
  assert.throws(
    () =>
      scanForSecondCopies(
        [
          ...scanned,
          { path: 'scripts/planted-showcase-rows.ts', text: renamedShowcase },
        ],
        DECL_REL,
      ),
    /showcase inventory-shaped row literal/,
    'a genuine showcase row list without the SHOWCASE_SURFACES name must still redden',
  );

  // An empty search space and a comment-only one are refused by name, never passed over.
  assert.throws(
    () => scanForSecondCopies([], DECL_REL),
    /search space .* is empty: 0 file\(s\) examined|is empty/,
    'an empty search space must be refused by name',
  );
  assert.throws(
    () =>
      scanForSecondCopies(
        [{ path: 'apps/planted-comment.ts', text: '// only a comment\n' }],
        DECL_REL,
      ),
    /comment-only/,
    'a comment-only search space must be refused by name',
  );

  // The declaration carrying zero rows is refused naming the emptiness, never walked as agreement.
  const emptyDeclaration = [
    'export',
    'const',
    'DS_COMPONENTS',
    '=',
    '[]',
    'as',
    'const;',
  ].join(' ');
  for (const emptyText of ['', '// only a comment\n', emptyDeclaration]) {
    assert.throws(
      () => readDsInventory(emptyText),
      /zero rows|empty/,
      `a declaration carrying zero rows must be refused naming the emptiness; text ${JSON.stringify(emptyText.slice(0, 40))} was not`,
    );
  }
  assert.throws(
    () =>
      verifyInventory({
        ...realInputs(),
        declarationText: emptyDeclaration,
      }),
    /zero rows/,
    'the check must refuse a declaration carrying zero rows naming the emptiness rather than agreeing with it',
  );
});

test('E5: the real declaration carries the rows it names, and dropping or adding a row reddens naming the number and the row it moved', () => {
  const inputs = realInputs();
  const rows = realRows();
  assert.equal(
    rows.length,
    EXPECTED_ROWS,
    `the declaration must carry exactly ${String(EXPECTED_ROWS)} rows, found ${String(rows.length)}`,
  );

  const moved = dropRow(
    inputs.declarationText,
    rows[rows.length - 1].component,
  );
  assert.throws(
    () => verifyInventory({ ...inputs, declarationText: moved }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, /carries 4/);
      assert.match(message, /exactly 5 rows/);
      return true;
    },
    `dropping a row must redden naming the number of rows moved (5 -> 4); dropped ${rows[rows.length - 1].component}`,
  );

  const sixth = `  {
    component: 'SyntheticSixthComponent',
    selector: 'app-synthetic-sixth',
    source: 'apps/angular-ai-devtools/src/ds/synthetic-sixth.ts',
    story: 'apps/angular-ai-devtools/src/ds/synthetic-sixth.stories.ts',
  },
`;
  const appended = inputs.declarationText.replace(
    /\n\]\s+as\s+const;/,
    `\n${sixth}] as const;`,
  );
  assert.notEqual(
    appended,
    inputs.declarationText,
    'the sixth-row mutant could not be inserted into the declaration text',
  );
  assert.throws(
    () => verifyInventory({ ...inputs, declarationText: appended }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, /carries 6/);
      assert.match(message, /SyntheticSixthComponent/);
      assert.match(message, /exactly 5 rows/);
      return true;
    },
    'a sixth row must redden naming the count 6 and the extra row it added',
  );
});

test('SC1 mutants: a removed story, an emptied, dropped or undefined args and a copy, neighbour or wrong import each redden naming the row', () => {
  const inputs = realInputs();
  const rows = realRows();
  const [first, second] = rows;
  assert.ok(
    first !== undefined && second !== undefined,
    'the declaration must carry at least two rows for the import mutants',
  );

  // A removed story file.
  {
    const mutant = cloneInputs(inputs);
    mutant.storyTexts.set(first.story, null);
    assert.throws(
      () => verifyInventory(mutant),
      (error) => {
        const message = messageOf(error);
        assert.match(message, new RegExp(escapeForRegExp(first.component)));
        assert.match(message, new RegExp(escapeForRegExp(first.selector)));
        assert.match(message, new RegExp(escapeForRegExp(first.story)));
        assert.match(message, /missing/);
        return true;
      },
      'a removed story must redden naming the component, its selector and the file',
    );
  }

  const storyOf = (row) => {
    const text = inputs.storyTexts.get(row.story);
    assert.ok(typeof text === 'string', `${row.story} is not readable`);
    return text;
  };

  // An emptied args object on the default export.
  {
    const mutant = cloneInputs(inputs);
    const text = storyOf(second);
    const range = firstArgsRange(text);
    mutant.storyTexts.set(
      second.story,
      `${text.slice(0, range.start)}args: {}${text.slice(range.end)}`,
    );
    assert.throws(
      () => verifyInventory(mutant),
      (error) => {
        const message = messageOf(error);
        assert.match(message, new RegExp(escapeForRegExp(second.component)));
        assert.match(message, new RegExp(escapeForRegExp(second.selector)));
        assert.match(message, new RegExp(escapeForRegExp(second.story)));
        assert.match(message, /empty args object/);
        return true;
      },
      'an emptied args object must redden naming the component, its selector and the file',
    );
  }

  // A dropped args object on the default export.
  {
    const mutant = cloneInputs(inputs);
    const text = storyOf(second);
    const range = firstArgsRange(text);
    const withoutArgs = `${text.slice(0, range.start).replace(/,\s*$/, '')}${text.slice(range.end).replace(/^\s*,/, '')}`;
    mutant.storyTexts.set(second.story, withoutArgs);
    assert.throws(
      () => verifyInventory(mutant),
      (error) => {
        const message = messageOf(error);
        assert.match(message, new RegExp(escapeForRegExp(second.component)));
        assert.match(message, new RegExp(escapeForRegExp(second.selector)));
        assert.match(message, new RegExp(escapeForRegExp(second.story)));
        assert.match(message, /no args object/);
        return true;
      },
      'a dropped args object must redden naming the component, its selector and the file',
    );
  }

  // An args object whose only value is `undefined`.
  {
    const mutant = cloneInputs(inputs);
    const text = storyOf(second);
    const range = firstArgsRange(text);
    mutant.storyTexts.set(
      second.story,
      `${text.slice(0, range.start)}args: { only: undefined }${text.slice(range.end)}`,
    );
    assert.throws(
      () => verifyInventory(mutant),
      (error) => {
        const message = messageOf(error);
        assert.match(message, new RegExp(escapeForRegExp(second.component)));
        assert.match(message, new RegExp(escapeForRegExp(second.selector)));
        assert.match(message, new RegExp(escapeForRegExp(second.story)));
        assert.match(message, /only/);
        assert.match(message, /undefined/);
        return true;
      },
      'an args whose only value is undefined must redden naming the arg and the row',
    );
  }

  // A copy import: the second story pointed at the first row's shipped declaration.
  {
    const mutant = cloneInputs(inputs);
    const text = storyOf(second);
    const secondStory = readStory(text);
    const copySpecifier = path.posix
      .relative(
        path.posix.dirname(second.story),
        first.source.replace(/\.ts$/, ''),
      )
      .split(path.sep)
      .join('/');
    assert.ok(
      text.includes(secondStory.importSpecifier),
      'the story imports no relative specifier to move',
    );
    mutant.storyTexts.set(
      second.story,
      text.replace(secondStory.importSpecifier, copySpecifier),
    );
    assert.throws(
      () => verifyInventory(mutant),
      (error) => {
        const message = messageOf(error);
        assert.match(message, new RegExp(escapeForRegExp(second.component)));
        assert.match(message, new RegExp(escapeForRegExp(second.selector)));
        assert.match(message, new RegExp(escapeForRegExp(second.story)));
        assert.match(message, /not to the row's declared source/);
        return true;
      },
      'a copied or neighbouring import must redden naming the component, its selector and the file',
    );
  }

  // A wrong binding: the one relative import names the neighbouring component instead.
  {
    const mutant = cloneInputs(inputs);
    const text = storyOf(second);
    const secondStory = readStory(text);
    const moved = text.replace(
      `import { ${secondStory.importName} }`,
      `import { ${first.component} }`,
    );
    assert.notEqual(
      moved,
      text,
      'the import binding mutant could not be applied',
    );
    mutant.storyTexts.set(second.story, moved);
    assert.throws(
      () => verifyInventory(mutant),
      (error) => {
        const message = messageOf(error);
        assert.match(message, new RegExp(escapeForRegExp(second.component)));
        assert.match(message, new RegExp(escapeForRegExp(second.selector)));
        assert.match(message, new RegExp(escapeForRegExp(second.story)));
        assert.match(message, /imports binding/);
        assert.match(message, new RegExp(escapeForRegExp(first.component)));
        return true;
      },
      'a wrong import binding must redden naming the row and the neighbour it imported',
    );
  }
});

test('SC1 mutants: an invented selector or a missing source reddens naming the row and the value it moved', () => {
  const inputs = realInputs();
  const rows = realRows();
  const row = rows[0];
  assert.ok(row !== undefined, 'the declaration carries no row to move');

  const inventedSelector = `${row.selector}-invented`;
  const selectorMoved = moveRowField(
    inputs.declarationText,
    'selector',
    row.selector,
    inventedSelector,
  );
  assert.throws(
    () => verifyInventory({ ...inputs, declarationText: selectorMoved }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, new RegExp(escapeForRegExp(row.component)));
      assert.match(message, new RegExp(escapeForRegExp(inventedSelector)));
      assert.match(message, new RegExp(escapeForRegExp(row.source)));
      assert.match(message, /declares selector/);
      return true;
    },
    'a row naming an invented selector must redden naming the component, the selector and the source',
  );

  const missingSource = row.source.replace(/\.ts$/, '.missing.ts');
  const sourceMoved = moveRowField(
    inputs.declarationText,
    'source',
    row.source,
    missingSource,
  );
  assert.throws(
    () => verifyInventory({ ...inputs, declarationText: sourceMoved }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, new RegExp(escapeForRegExp(row.component)));
      assert.match(message, new RegExp(escapeForRegExp(row.selector)));
      assert.match(message, new RegExp(escapeForRegExp(missingSource)));
      assert.match(message, /does not exist/);
      return true;
    },
    'a row naming a missing source must redden naming the component, its selector and the missing source',
  );
});

test('SC2 mutants: a dropped last variant, an invented variant and a hardcoded count (typed or corpus total) each redden naming the variant or number', () => {
  const inputs = realInputs();
  const rows = realRows();
  const row = rows[0];
  assert.ok(row !== undefined, 'the declaration carries no row to move');
  const storyText = inputs.storyTexts.get(row.story);
  assert.ok(typeof storyText === 'string', `${row.story} is not readable`);
  const exported = namedExportsInStory(storyText);
  assert.ok(
    exported.length >= 2,
    `${row.story} must export at least two named variants for the dropped-last mutant`,
  );
  const lastVariant = exported[exported.length - 1];

  // A reader that drops the last variant the file exports (variants slice shorter than the file).
  const dropLast = {
    readDsInventory,
    readStory: (text) => {
      const story = readStory(text);
      return { ...story, variants: story.variants.slice(0, -1) };
    },
  };
  assert.throws(
    () => verifyInventory(inputs, { readers: dropLast }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, new RegExp(escapeForRegExp(row.component)));
      assert.match(message, new RegExp(escapeForRegExp(row.selector)));
      assert.match(message, new RegExp(escapeForRegExp(row.story)));
      assert.match(message, new RegExp(escapeForRegExp(lastVariant)));
      assert.match(message, /dropped/);
      assert.match(
        message,
        new RegExp(
          `${String(exported.length - 1)} variant row\\(s\\).*${String(exported.length)} named story export`,
        ),
      );
      return true;
    },
    'a dropped last variant must redden naming the variant, the component, its selector and the file',
  );

  // A reader that invents a variant the file does not export.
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
  assert.throws(
    () => verifyInventory(inputs, { readers: invent }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, new RegExp(escapeForRegExp(row.component)));
      assert.match(message, new RegExp(escapeForRegExp(row.selector)));
      assert.match(message, new RegExp(escapeForRegExp(row.story)));
      assert.match(message, new RegExp(escapeForRegExp(inventedName)));
      assert.match(message, /invented/);
      assert.match(
        message,
        new RegExp(`${String(exported.length + 1)} variant row\\(s\\)`),
      );
      return true;
    },
    'an invented variant must redden naming the variant it invented and the row',
  );

  // A hardcoded count for a story that carries a different number of variants.
  const real = verifyInventory(inputs);
  const typedCount = 1;
  const notOne = real.storyRows.find((entry) => entry.count !== typedCount);
  assert.ok(
    notOne !== undefined,
    `every story carries ${String(typedCount)} variant(s), so a hardcoded count would not be proved`,
  );
  assert.throws(
    () => verifyInventory(inputs, { variantCount: () => typedCount }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, new RegExp(escapeForRegExp(notOne.row.component)));
      assert.match(message, new RegExp(escapeForRegExp(notOne.row.selector)));
      assert.match(message, new RegExp(escapeForRegExp(notOne.row.story)));
      assert.match(message, new RegExp(`variant count ${String(typedCount)}`));
      assert.match(message, new RegExp(`${String(notOne.count)} row\\(s\\)`));
      return true;
    },
    'a typed count must redden naming the number it reported and the list length it moved',
  );

  const corpusTotal = real.storyRows.reduce(
    (sum, entry) => sum + entry.count,
    0,
  );
  assert.ok(
    corpusTotal > Math.max(...real.storyRows.map((entry) => entry.count)),
    'the corpus total is not larger than one story, so reporting it would not be proved',
  );
  assert.throws(
    () => verifyInventory(inputs, { variantCount: () => corpusTotal }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, new RegExp(escapeForRegExp(row.component)));
      assert.match(message, new RegExp(escapeForRegExp(row.selector)));
      assert.match(message, new RegExp(escapeForRegExp(row.story)));
      assert.match(message, new RegExp(`variant count ${String(corpusTotal)}`));
      assert.match(
        message,
        new RegExp(`${String(real.storyRows[0].count)} row\\(s\\)`),
      );
      return true;
    },
    'the corpus total reported as one story count must redden naming the number and the list length',
  );
});

test('SC2 mutants: a title-derived and a case-folded arg value each redden naming the row, the file and the arg key', () => {
  const inputs = realInputs();
  const rows = realRows();
  const row = rows[0];
  assert.ok(row !== undefined, 'the declaration carries no row to move');
  const storyText = inputs.storyTexts.get(row.story);
  assert.ok(typeof storyText === 'string', `${row.story} is not readable`);
  const realStory = readStory(storyText);
  assert.ok(realStory.args !== null, `${row.story} carries no meta args`);
  const firstKey = Object.keys(realStory.args)[0];
  assert.ok(firstKey !== undefined, `${row.story} carries no meta arg key`);
  const titleMatch = /title:\s*'([^']*)'/.exec(storyText);
  assert.ok(
    titleMatch !== null,
    `${row.story} carries no title to derive from`,
  );
  const title = titleMatch[1] ?? '';
  const originalValue = realStory.args[firstKey];
  assert.ok(
    typeof originalValue === 'string' && originalValue !== title,
    `${row.story}'s first meta arg is not a string distinct from the title`,
  );

  const deriveTitle = {
    readDsInventory,
    readStory: (text) => {
      const story = readStory(text);
      if (story.args === null) return story;
      const key = Object.keys(story.args)[0];
      const titleFound = /title:\s*'([^']*)'/.exec(text)?.[1] ?? '';
      if (key !== undefined) story.args[key] = titleFound;
      return story;
    },
  };
  assert.throws(
    () => verifyInventory(inputs, { readers: deriveTitle }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, new RegExp(escapeForRegExp(row.component)));
      assert.match(message, new RegExp(escapeForRegExp(row.selector)));
      assert.match(message, new RegExp(escapeForRegExp(row.story)));
      assert.match(message, new RegExp(escapeForRegExp(firstKey)));
      assert.match(message, new RegExp(escapeForRegExp(title)));
      assert.match(message, /not carry verbatim/);
      return true;
    },
    'a title-derived arg value must redden naming the component, its selector, the file and the arg key',
  );

  const caseFold = {
    readDsInventory,
    readStory: (text) => {
      const story = readStory(text);
      if (story.args === null) return story;
      const key = Object.keys(story.args)[0];
      const value = key === undefined ? undefined : story.args[key];
      if (key !== undefined && typeof value === 'string') {
        story.args[key] = value.toLowerCase();
      }
      return story;
    },
  };
  assert.ok(
    originalValue.toLowerCase() !== originalValue,
    `${row.story}'s first meta arg ${JSON.stringify(originalValue)} is already lower-case, so case-folding it would not move the value`,
  );
  assert.throws(
    () => verifyInventory(inputs, { readers: caseFold }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, new RegExp(escapeForRegExp(row.component)));
      assert.match(message, new RegExp(escapeForRegExp(row.selector)));
      assert.match(message, new RegExp(escapeForRegExp(row.story)));
      assert.match(message, new RegExp(escapeForRegExp(firstKey)));
      assert.match(
        message,
        new RegExp(escapeForRegExp(originalValue.toLowerCase())),
      );
      assert.match(message, /not carry verbatim/);
      return true;
    },
    'a case-folded arg value must redden naming the component, its selector, the file and the arg key',
  );
});

test('SC2: a one-variant story answers one row, a three-variant story answers three, and a default-export-only story is refused naming zero variants', () => {
  const inputs = realInputs();
  const rows = realRows();
  const row = rows[0];
  assert.ok(row !== undefined, 'the declaration carries no row to move');

  // The committed three-variant story answers its own list length.
  const real = verifyInventory(inputs);
  const three = real.storyRows.find((entry) => entry.count === 3);
  assert.ok(
    three !== undefined,
    `at least one committed story must answer three variants; found ${JSON.stringify(real.storyRows.map((entry) => entry.count))}`,
  );
  assert.equal(
    three.story.variants.length,
    3,
    `${three.row.story} must answer three variant rows`,
  );

  // A synthetic one-variant story answers exactly one row, not the corpus total.
  const oneVariantText = `// story: ${row.story}
import { ${row.component} } from '${readStory(inputs.storyTexts.get(row.story)).importSpecifier}';

export default {
  title: 'Synthetic/One',
  component: ${row.component},
  args: {
    only: 'one',
  },
};

export const One = { args: {} };
`;
  const one = readStory(oneVariantText);
  assert.equal(
    one.variants.length,
    1,
    `a one-variant story must answer one row, answered ${String(one.variants.length)}`,
  );
  assert.equal(
    one.variants.length,
    namedExportsInStory(oneVariantText).length,
    'the variant count is the exported list length',
  );

  // A default-export-only story is refused naming zero variants.
  const defaultOnly = `// story: ${row.story}
import { ${row.component} } from '${readStory(inputs.storyTexts.get(row.story)).importSpecifier}';

export default {
  title: 'Synthetic/DefaultOnly',
  component: ${row.component},
  args: {
    only: 'one',
  },
};
`;
  assert.throws(
    () => readStory(defaultOnly),
    (error) => {
      const message = messageOf(error);
      assert.match(message, /zero variants/);
      return true;
    },
    'a default-export-only story must be refused naming zero variants',
  );
  assert.throws(
    () =>
      verifyInventory({
        ...inputs,
        storyTexts: new Map(inputs.storyTexts).set(row.story, defaultOnly),
      }),
    (error) => {
      const message = messageOf(error);
      assert.match(message, /zero variants/);
      assert.match(message, new RegExp(escapeForRegExp(row.component)));
      assert.match(message, new RegExp(escapeForRegExp(row.selector)));
      assert.match(message, new RegExp(escapeForRegExp(row.story)));
      return true;
    },
    'the story check must refuse a default-export-only story naming zero variants and the row',
  );
});

test('SC2: names, arg keys and arg values are reported as the file carries them — markup, reserved words, quoted and computed spellings, non-ASCII and no coercion', () => {
  const markup = '<b data-x="1">café</b>';
  const decomposed = 're\u0301sume\u0301';
  const entities = '&amp; &lt;b&gt;';
  const synthetic = `import { SyntheticWidget } from '../app/synthetic.component';

export default {
  title: 'Synthetic/Verbatim',
  component: SyntheticWidget,
  args: {
    'data-testid': '${markup}',
    default: '${decomposed}',
    ['data-x']: '${entities}',
    number: 42,
    stringy: '42',
    undef: undefined,
  },
};

export const Café = {
  args: { 'data-testid': '<i>naïve</i>' },
};

export const Reserved = { args: {} };
`;
  const story = readStory(synthetic);
  const args = story.args;
  assert.ok(args !== null, 'the synthetic story carries no meta args');
  const keys = Object.keys(args);
  assert.deepEqual(
    keys,
    ['data-testid', 'default', "'data-x'", 'number', 'stringy', 'undef'],
    `arg keys must be reported verbatim in declaration order (quoted and computed spellings as carried); read ${JSON.stringify(keys)}`,
  );
  assert.equal(
    args['data-testid'],
    markup,
    'a markup-bearing arg value must be carried verbatim with no HTML interpretation',
  );
  assert.equal(
    args.default,
    decomposed,
    'a non-ASCII arg value must be reported code point for code point with no Unicode normalisation',
  );
  assert.equal(
    args["'data-x'"],
    entities,
    'an entity-bearing arg value must be carried verbatim with no HTML interpretation',
  );
  assert.equal(
    args.number,
    '42',
    'a numeric literal must be reported as its source text with no numeric coercion',
  );
  assert.equal(
    typeof args.number,
    'string',
    'a numeric arg value must not be coerced to a number',
  );
  assert.equal(
    args.stringy,
    '42',
    'a numeric-looking string arg must stay the string the file carries',
  );
  assert.equal(
    typeof args.stringy,
    'string',
    'a numeric-looking string arg must stay a string',
  );
  assert.ok(
    Object.prototype.hasOwnProperty.call(args, 'undef'),
    'an arg key whose value is undefined must still be declared',
  );
  assert.equal(
    args.undef,
    undefined,
    'an undefined arg value must be reported as undefined rather than coerced to text',
  );
  const names = story.variants.map((variant) => variant.name);
  assert.deepEqual(
    names,
    ['Café', 'Reserved'],
    `variant names must be reported verbatim in file order (non-ASCII names as carried); read ${JSON.stringify(names)}`,
  );
  const first = story.variants[0];
  assert.ok(
    first !== undefined && first.override !== null,
    'the synthetic variant carries no own args',
  );
  assert.equal(
    first.override['data-testid'],
    '<i>naïve</i>',
    'a variant override must be reported verbatim as the file carries it',
  );
  assert.deepEqual(
    Object.keys(first.override),
    ['data-testid'],
    'the override keys are the export own args, verbatim',
  );
  assert.deepEqual(
    Object.keys(first.args ?? {}),
    keys,
    'each variant row carries the meta args it inherits, keys in declaration order',
  );
});

// ---------------------------------------------------------- E10: pure readers ----

test('E10: readDsInventory and readStory answer deep-equal values on a second call and write nothing into their inputs or answers', () => {
  const inputs = realInputs();
  const rows = realRows();
  const row = rows[0];
  assert.ok(row !== undefined, 'the declaration carries no row to read');
  const declarationBefore = sha256(inputs.declarationText);
  const firstInventory = readDsInventory(inputs.declarationText);
  const inventorySnapshot = structuredClone(firstInventory);
  const secondInventory = readDsInventory(inputs.declarationText);
  assert.notEqual(
    firstInventory,
    secondInventory,
    'a second call must answer a fresh object rather than the same reference',
  );
  assertSameReading(firstInventory, secondInventory, 'readDsInventory');
  assertUnchanged(firstInventory, inventorySnapshot, 'readDsInventory');
  assert.equal(
    sha256(inputs.declarationText),
    declarationBefore,
    'readDsInventory wrote into the declaration text it was handed',
  );

  const storyText = inputs.storyTexts.get(row.story);
  assert.ok(typeof storyText === 'string', `${row.story} is not readable`);
  const storyBefore = sha256(storyText);
  const firstStory = readStory(storyText);
  const storySnapshot = structuredClone(firstStory);
  const secondStory = readStory(storyText);
  assert.notEqual(
    firstStory,
    secondStory,
    'a second readStory call must answer a fresh object rather than the same reference',
  );
  assertSameReading(firstStory, secondStory, 'readStory');
  assertUnchanged(firstStory, storySnapshot, 'readStory');
  assert.equal(
    sha256(storyText),
    storyBefore,
    'readStory wrote into the story text it was handed',
  );

  // A reader that answers a different second value reddens naming the field that moved.
  let calls = 0;
  const wobbly = (text) => {
    calls += 1;
    const answer = readDsInventory(text);
    if (calls === 2) {
      answer.rows[1].selector = `${answer.rows[1].selector}-moved`;
    }
    return answer;
  };
  assert.throws(
    () =>
      assertSameReading(
        wobbly(inputs.declarationText),
        wobbly(inputs.declarationText),
        'readDsInventory',
      ),
    /rows\[1\]\.selector/,
    'a reader answering a different second value must redden naming the field that moved',
  );

  // A reader that writes into its own answered object reddens naming the field that moved.
  const cached = readDsInventory(inputs.declarationText);
  const cachedSnapshot = structuredClone(cached);
  cached.rows[0].component = `${cached.rows[0].component}-changed`;
  assert.throws(
    () => assertUnchanged(cached, cachedSnapshot, 'readDsInventory'),
    /rows\[0\]\.component/,
    'a reader that mutates the object it handed out must redden naming the field that moved',
  );
});

// ------------------------------------------------- the six readers' contract ----

test('the readers module exports the seven pure readers and imports no file-system module or file read', () => {
  const source = readReal(READERS_REL);
  const declared = [
    ...source.matchAll(/^export\s+function\s+([A-Za-z_$][\w$]*)/gm),
  ].map((match) => match[1]);
  assert.deepEqual(
    declared,
    [
      'readDsInventory',
      'readShowcaseInventory',
      'readStory',
      'readStorybookConfig',
      'readTestChain',
      'readDependencyPin',
      'readPanelPins',
    ],
    `the readers module must export the seven contract readers; declared ${JSON.stringify(declared)}`,
  );
  for (const [name, value] of Object.entries({
    readDsInventory,
    readShowcaseInventory,
    readStory,
    readStorybookConfig,
    readTestChain,
    readDependencyPin,
    readPanelPins,
  })) {
    assert.equal(
      typeof value,
      'function',
      `${name} must be an exported function`,
    );
  }
  const code = stripComments(source);
  for (const forbidden of [
    'node:fs',
    'node:path',
    'readFileSync',
    'readFile(',
    'writeFileSync',
    'require(',
    'import(',
    'fetch(',
  ]) {
    assert.equal(
      code.includes(forbidden),
      false,
      `the readers module must import no file-system module and read no file of its own; found ${JSON.stringify(forbidden)}`,
    );
  }
  assert.equal(
    /^\s*import\s/m.test(code),
    false,
    'the readers module must carry no import statement at all',
  );
});

test('readStorybookConfig, readTestChain, readDependencyPin and readPanelPins answer from the text handed and refuse an empty input by name', (t) => {
  const emptyConfig = readStorybookConfig('', '');
  assert.deepEqual(emptyConfig, { stories: [], stylesheets: [] });
  const configured = readStorybookConfig(
    "export default { stories: ['../apps/angular-ai-devtools/src/ds/*.stories.ts'] };",
    "import '../apps/angular-ai-devtools/src/styles.css';",
  );
  assert.deepEqual(configured.stories, [
    '../apps/angular-ai-devtools/src/ds/*.stories.ts',
  ]);
  assert.deepEqual(configured.stylesheets, [
    '../apps/angular-ai-devtools/src/styles.css',
  ]);

  const packageJsonText = readReal('package.json');
  const projectText = readReal('apps/angular-ai-devtools/project.json');
  const chain = readTestChain(packageJsonText, projectText);
  assert.ok(
    chain.stages.length > 0,
    'the test chain reader read zero stages from package.json',
  );
  assert.ok(
    chain.globs.length > 0,
    'the test chain reader read zero globs from package.json and project.json',
  );
  assert.ok(
    chain.globs.some((glob) => glob.includes('spec')),
    `the panel test target's include must be among the chain's globs; read ${JSON.stringify(chain.globs)}`,
  );
  assert.deepEqual(
    chain.storybookStages,
    [],
    `no stage of the test chain names a Storybook test runner; read ${JSON.stringify(chain.storybookStages)}`,
  );
  const mutantChain = readTestChain(
    JSON.stringify({
      scripts: {
        test: 'node --test "scripts/**/*.test.mjs" && npm run test:viewer',
        'test:viewer': 'npx test-storybook --url http://localhost:6006',
      },
    }),
    '{}',
  );
  assert.deepEqual(mutantChain.storybookStages, [
    'npx test-storybook --url http://localhost:6006',
  ]);
  assert.ok(
    mutantChain.globs.includes('scripts/**/*.test.mjs'),
    'the chain reader must read the glob its stage command names',
  );
  assert.throws(
    () => readTestChain('', projectText),
    /empty/,
    'an empty package.json text must be refused by name',
  );

  const packageLockText = readReal('package-lock.json');
  const pinned = readDependencyPin(
    packageJsonText,
    packageLockText,
    '@angular/core',
  );
  assert.equal(typeof pinned.packageJsonRange, 'string');
  assert.equal(pinned.lockRootRange, pinned.packageJsonRange);
  assert.match(
    String(pinned.lockedVersion),
    /^\d+\.\d+\.\d+/,
    `the locked version must be the lock's own version; read ${JSON.stringify(pinned.lockedVersion)}`,
  );
  const absent = readDependencyPin(
    packageJsonText,
    packageLockText,
    'no-such-package-m078',
  );
  assert.deepEqual(absent, {
    packageJsonRange: null,
    lockRootRange: null,
    lockedVersion: null,
  });
  assert.throws(
    () => readDependencyPin('', packageLockText, '@angular/core'),
    /empty/,
    'an empty lock text must be refused by name',
  );

  const pins = readPanelPins(
    readReal('apps/angular-ai-devtools/src/app/app.routes.ts'),
    readReal('scripts/panel-bundle-budget.test.mjs'),
    readReal('apps/angular-ai-devtools/src/main.ts'),
    readReal('extension/panel/index.html'),
  );
  assert.ok(
    pins.panelSurfaces.length > 0,
    'the panel pins reader read zero PANEL_SURFACES names from the routes text',
  );
  assert.ok(
    pins.writtenRoutes.length > 0,
    'the panel pins reader read zero written path literals from the routes text',
  );
  assert.equal(
    typeof pins.budget.maximumWarning,
    'string',
    'the budget reader read no maximumWarning constant',
  );
  assert.equal(
    typeof pins.budget.maximumError,
    'string',
    'the budget reader read no maximumError constant',
  );
  assert.equal(
    typeof pins.budget.preMilestoneInitialKb,
    'number',
    'the budget reader read no PRE_MILESTONE_INITIAL_KB constant',
  );
  assert.equal(
    typeof pins.budget.milestoneBudgetMove.costKb,
    'number',
    'the budget reader read no MILESTONE_BUDGET_MOVE cost',
  );
  assert.equal(
    pins.budget.milestoneBudgetMove.ceilingKb,
    Math.round(
      (pins.budget.preMilestoneInitialKb +
        pins.budget.milestoneBudgetMove.costKb) *
        100,
    ) / 100,
    'the ceiling must be the measurement plus the declared cost, as the budget suite derives it',
  );
  assert.equal(
    pins.entryImportsStory,
    false,
    'the committed panel entry must import no story file',
  );
  const rows = realRows();
  const storyRow = rows[0];
  assert.ok(storyRow !== undefined, 'the declaration carries no row to borrow');
  const mutantEntry = readPanelPins(
    readReal('apps/angular-ai-devtools/src/app/app.routes.ts'),
    readReal('scripts/panel-bundle-budget.test.mjs'),
    `import './${storyRow.story}';`,
    readReal('extension/panel/index.html'),
  );
  assert.equal(
    mutantEntry.entryImportsStory,
    true,
    'an entry that imports a story file must be read as entryImportsStory true',
  );
  t.diagnostic(
    `readPanelPins: ${String(pins.panelSurfaces.length)} surface(s), ${String(pins.writtenRoutes.length)} written route literal(s), budget ${JSON.stringify(pins.budget)}, entryImportsStory ${String(pins.entryImportsStory)}`,
  );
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

  // E5's second-copy scan distinguishes a code declaration from a quoted citation: a census suite
  // that quotes the declaration's own line inside a string literal is not a second copy, while a
  // genuine second declaration or an unnamed row-list copy is still refused.
  const declarationText = readReal(DECL_REL);
  const scanned = scanFilesOnDisk().map((rel) => ({
    path: rel,
    text: readReal(rel),
  }));
  const quotedSingle = `export const CITATION = ${JSON.stringify(declarationText)};\n`;
  const quotedTemplate = `export const CITATION = \`\n${declarationText}\n\`;\n`;
  for (const [quotedPath, quotedText] of [
    ['scripts/quoted-citation.ts', quotedSingle],
    ['scripts/quoted-template-citation.ts', quotedTemplate],
  ]) {
    assert.doesNotThrow(
      () =>
        scanForSecondCopies(
          [...scanned, { path: quotedPath, text: quotedText }],
          DECL_REL,
        ),
      `a declaration quoted inside a string literal in ${quotedPath} is a citation, not a second copy`,
    );
  }
  const renamedPath = 'scripts/planted-row-list.ts';
  const renamed = declarationText.replace('DS_COMPONENTS', 'SECOND_ROW_LIST');
  assert.notEqual(
    renamed,
    declarationText,
    'the unnamed row-list mutant must rename the declaration its copy check skips',
  );
  assert.throws(
    () =>
      scanForSecondCopies(
        [...scanned, { path: renamedPath, text: renamed }],
        DECL_REL,
      ),
    (error) => {
      const message = messageOf(error);
      assert.ok(
        message.includes(renamedPath),
        `the row-list second copy must name the file it sits in: ${message}`,
      );
      assert.match(
        message,
        /inventory-shaped row literal/,
        `the row-list second copy must name the row literals it found: ${message}`,
      );
      return true;
    },
    'a genuine second row list without the DS_COMPONENTS name must still redden',
  );
});

/**
 * The text with the contents of string and template literals blanked (their delimiters kept and
 * newlines preserved), so a declaration quoted inside a string literal is read as a citation rather
 * than a second copy. An object key (`"name": ...`) keeps its text because the key is code, and a
 * regex literal is skipped so a quote inside one cannot open a string.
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
    'await',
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
