/**
 * The one showcase inventory declaration and the six showcase stories — M080 T002
 * (INTENT.md SC1, C2, C4, C5; E1-E5).
 *
 * This suite reads committed text only, through the pure readers of
 * `scripts/showcase-stories-readers.mjs`: it reads the one declaration
 * `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` and derives the six rows from it
 * without spelling any row itself, asserts exactly six rows with no seventh, reads each row's story
 * file from the shipped tree, parses the story's one relative import and resolves it to the row's
 * source path verbatim, reads the default export's `component`, its `title` and its declared data,
 * and holds the six rows to the six measured explainer surfaces of
 * `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts` read through
 * `readSurfaceSpec`, beside the recorded answer `readRecordedFacts` reads out of that same suite.
 *
 * Every surface name, component class, selector, source path and story path is reported and
 * compared as the exact code points the declaration and the files carry: no trimming, case folding,
 * Unicode normalisation, HTML interpretation or coercion.
 *
 * Every mutant is applied to an in-memory copy — the tree is never written — and each reddens the
 * same check the real run passes, naming the surface, its selector and the file it moved. The
 * held-out E5 test proves that the suite answers every row from the declaration, that a second copy
 * of the row list under `apps/` or `scripts/` reddens naming both files and that a declaration
 * carrying zero rows reddens naming the emptiness. The last test proves every real file this suite
 * read byte-identical by sha256.
 *
 *   node --test scripts/showcase-inventory.test.mjs
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  maskStringLiterals,
  readRecordedFacts,
  readStory,
  readSurfaceSpec,
} from './showcase-stories-readers.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

/** The one declaration, the suite, the readers and the measured explainer surface suite. */
const DECL_REL = 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts';
const SHOWCASE_DIR = 'apps/angular-ai-devtools/src/showcase/';
const SUITE_REL = 'scripts/showcase-inventory.test.mjs';
const READERS_REL = 'scripts/showcase-stories-readers.mjs';
const SPEC_REL =
  'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts';
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const DEMO_REL = 'apps/angular-ai-devtools/src/app/panel-demo.ts';
const PANEL_TREE = 'apps/angular-ai-devtools/src/';

/** The five fields of one row, in the order the one declaration's interface names them. */
const FIELDS = ['surface', 'component', 'selector', 'source', 'story'];

/** The six measured explainer surfaces, in their measured order, and no seventh. */
const EXPECTED_ROWS = 6;

/** The constant the row list lives in, and the title prefix its stories carry. */
const DECLARATION_NAME = 'SHOWCASE_SURFACES';
const TITLE_PREFIX = 'Panel Showcase/';
const ANSWER_KEY = 'answer';
const STORY_SUFFIX = '.stories.ts';

/** Every real file this suite read, by repository-relative path, with the sha256 it carried then. */
const READ_HASHES = new Map();

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {string} rel @returns {string} */
function abs(rel) {
  return path.join(ROOT, ...rel.split('/'));
}

/**
 * One real file of the tree, read once and hashed at first read.
 * @param {string} rel
 * @returns {string}
 */
function readReal(rel) {
  const bytes = readFileSync(abs(rel));
  if (!READ_HASHES.has(rel)) READ_HASHES.set(rel, sha256(bytes));
  return bytes.toString('utf8');
}

/** @param {string} rel @returns {string | null} */
function readRealOrNull(rel) {
  if (!existsSync(abs(rel))) return null;
  return readReal(rel);
}

/** @param {string} value @returns {string} */
function escapeForRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ------------------------------------------------------------ the pure helpers ----

/**
 * The masked reading of one handed text, refusing an empty or comment-only search space by name
 * rather than passing over nothing.
 * @param {unknown} value
 * @param {string} name
 * @returns {string}
 */
function maskedOrRefuse(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(
      `${name}: expected the text to read as a string, got ${typeof value}`,
    );
  }
  const code = maskStringLiterals(value);
  if (code.trim() === '') {
    throw new Error(
      `${name}: empty or comment-only search space - the reader refuses to pass over nothing`,
    );
  }
  return code;
}

/** @param {string} code @param {number} openIndex @returns {number} */
function matchingBracket(code, openIndex) {
  const open = code[openIndex];
  const close =
    open === '[' ? ']' : open === '{' ? '}' : open === '(' ? ')' : null;
  if (close === null) {
    throw new Error(
      `expected an opening bracket at offset ${String(openIndex)}, found ${JSON.stringify(open)}`,
    );
  }
  let depth = 0;
  for (let i = openIndex; i < code.length; i += 1) {
    if (code[i] === open) depth += 1;
    else if (code[i] === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  throw new Error(`the ${open} at offset ${String(openIndex)} is never closed`);
}

/** @param {string} text @param {number} index @returns {number} */
function skipSpace(text, index) {
  let i = index;
  while (i < text.length && /\s/.test(text[i])) i += 1;
  return i;
}

/**
 * The first `=` after `fromIndex` that is not part of `=>`, `==`, `!=`, `>=` or `<=`, so a generic
 * arrow type is not mistaken for the assignment.
 * @param {string} code
 * @param {number} fromIndex
 * @returns {number}
 */
function assignmentEquals(code, fromIndex) {
  const pattern = /(?<![=!<>])=(?![=>])/g;
  pattern.lastIndex = fromIndex;
  const match = pattern.exec(code);
  return match === null ? -1 : match.index;
}

/**
 * The top-level comma-separated spans between two offsets.
 * @param {string} code
 * @param {number} start
 * @param {number} end
 * @returns {Array<{ start: number, end: number }>}
 */
function splitMembers(code, start, end) {
  /** @type {Array<{ start: number, end: number }>} */
  const spans = [];
  let depth = 0;
  let current = start;
  for (let i = start; i < end; i += 1) {
    const ch = code[i];
    if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '}') depth -= 1;
    else if (ch === ',' && depth === 0) {
      spans.push({ start: current, end: i });
      current = i + 1;
    }
  }
  spans.push({ start: current, end });
  return spans;
}

/**
 * One quoted string read out of the original text at the offset a masked scan named. Nothing is
 * interpreted: the exact code points between the quotes are the value.
 * @param {string} text
 * @param {number} offset
 * @param {string} name
 * @returns {{ value: string, end: number }}
 */
function readQuotedAt(text, offset, name) {
  const start = skipSpace(text, offset);
  const quote = text[start];
  if (quote !== "'" && quote !== '"') {
    throw new Error(
      `${name}: expected a quoted string at offset ${String(start)}, found ${JSON.stringify(text.slice(start, start + 24))}`,
    );
  }
  let out = '';
  let i = start + 1;
  while (i < text.length) {
    const c = text[i];
    if (c === '\\') {
      out += text[i + 1] ?? '';
      i += 2;
      continue;
    }
    if (c === quote) return { value: out, end: i + 1 };
    out += c;
    i += 1;
  }
  throw new Error(
    `${name}: unterminated string literal at offset ${String(start)}`,
  );
}

/**
 * The first field of `left` and `right` that differ, named by its trail, or the empty string when
 * they carry the same value.
 * @param {unknown} left
 * @param {unknown} right
 * @param {string} [trail]
 * @returns {string}
 */
function difference(left, right, trail = '') {
  if (left === right) return '';
  if (
    left === null ||
    right === null ||
    typeof left !== 'object' ||
    typeof right !== 'object' ||
    Array.isArray(left) !== Array.isArray(right)
  ) {
    return `${trail || 'value'}: recorded ${JSON.stringify(left)}, read ${JSON.stringify(right)}`;
  }
  if (Array.isArray(left)) {
    const length = Math.max(
      left.length,
      /** @type {unknown[]} */ (right).length,
    );
    for (let i = 0; i < length; i += 1) {
      const moved = difference(left[i], right[i], `${trail}[${String(i)}]`);
      if (moved !== '') return moved;
    }
    return '';
  }
  const keys = new Set([
    ...Object.keys(left),
    ...Object.keys(/** @type {Record<string, unknown>} */ (right)),
  ]);
  for (const key of keys) {
    const moved = difference(
      /** @type {Record<string, unknown>} */ (left)[key],
      /** @type {Record<string, unknown>} */ (right)[key],
      trail === '' ? key : `${trail}.${key}`,
    );
    if (moved !== '') return moved;
  }
  return '';
}

// ------------------------------------------------------- the declaration reader ----

/**
 * `readShowcaseInventory(declarationText)` -> `{ rows, fieldOrders }`: one row per
 * `SHOWCASE_SURFACES` entry in the declaration's own order, each the five string fields the row
 * carries verbatim, beside the order those fields stand in.
 *
 * The declaration is located in masked code (`maskStringLiterals`), so a row quoted inside a
 * comment or a string literal is a citation rather than a declaration, and each value is read back
 * out of the declaration's own text at the offset the mask named. A declaration carrying zero rows
 * is refused naming the emptiness.
 *
 * @param {string} declarationText
 * @returns {{ rows: Array<Record<string, string>>, fieldOrders: string[][] }}
 */
function readShowcaseInventory(declarationText) {
  const name = 'readShowcaseInventory(declarationText)';
  const code = maskedOrRefuse(declarationText, name);
  const pattern = new RegExp(`\\bconst\\s+${DECLARATION_NAME}\\b`, 'g');
  const matches = [...code.matchAll(pattern)];
  if (matches.length === 0) {
    throw new Error(
      `${name}: no ${DECLARATION_NAME} declaration in code - a quotation inside a string literal or a comment is a citation, not a declaration`,
    );
  }
  if (matches.length > 1) {
    throw new Error(
      `${name}: ${String(matches.length)} ${DECLARATION_NAME} declarations in code where one is expected`,
    );
  }
  const from = matches[0].index ?? 0;
  const equals = assignmentEquals(code, from);
  if (equals < 0) {
    throw new Error(`${name}: ${DECLARATION_NAME} carries no assignment`);
  }
  const open = skipSpace(code, equals + 1);
  if (code[open] !== '[') {
    throw new Error(`${name}: ${DECLARATION_NAME} is not an array literal`);
  }
  const close = matchingBracket(code, open);
  const spans = splitMembers(code, open + 1, close).filter(
    (span) => code.slice(span.start, span.end).trim() !== '',
  );
  if (spans.length === 0) {
    throw new Error(
      `${DECLARATION_NAME} declares zero rows: the declaration carries no row, and an empty inventory is refused rather than walked`,
    );
  }

  /** @type {Array<Record<string, string>>} */
  const rows = [];
  /** @type {string[][]} */
  const fieldOrders = [];
  for (const [index, span] of spans.entries()) {
    const braceStart = code.indexOf('{', span.start);
    if (braceStart < 0 || braceStart >= span.end) {
      throw new Error(
        `${name}: ${DECLARATION_NAME} carries an entry at offset ${String(span.start)} that is not an object literal, so its row cannot be read`,
      );
    }
    const braceClose = matchingBracket(code, braceStart);
    /** @type {Record<string, string>} */
    const row = {};
    /** @type {string[]} */
    const order = [];
    for (const part of splitMembers(code, braceStart + 1, braceClose)) {
      const start = skipSpace(code, part.start);
      if (start >= part.end) continue;
      const keyMatch = /^([A-Za-z_$][\w$]*)\s*:/.exec(
        code.slice(start, part.end),
      );
      if (keyMatch === null) {
        throw new Error(
          `${name}: ${DECLARATION_NAME} row ${String(index + 1)} carries a member at offset ${String(start)} that names no field`,
        );
      }
      const key = keyMatch[1] ?? '';
      const colon = start + keyMatch[0].length - 1;
      row[key] = readQuotedAt(declarationText, colon + 1, name).value;
      order.push(key);
    }
    rows.push(row);
    fieldOrders.push(order);
  }
  return { rows, fieldOrders };
}

/**
 * `readMeta(storyText)` -> `{ component, title }`: the identifier the story's default export names
 * as its `component` — null where it declares none — and the exact string its `title` carries.
 *
 * @param {string} storyText
 * @returns {{ component: string | null, title: string | null }}
 */
function readMeta(storyText) {
  const name = 'readMeta(storyText)';
  const code = maskedOrRefuse(storyText, name);
  const defaultMatch = /\bexport\s+default\s*(?=\{)/.exec(code);
  if (defaultMatch === null) {
    throw new Error(
      `${name}: the story declares no default export object, so it carries no meta`,
    );
  }
  const open = skipSpace(
    code,
    (defaultMatch.index ?? 0) + defaultMatch[0].length,
  );
  const close = matchingBracket(code, open);
  /** @type {Record<string, number>} */
  const members = {};
  for (const part of splitMembers(code, open + 1, close)) {
    const start = skipSpace(code, part.start);
    if (start >= part.end) continue;
    const keyMatch = /^([A-Za-z_$][\w$]*)\s*:/.exec(
      code.slice(start, part.end),
    );
    if (keyMatch === null) continue;
    members[keyMatch[1] ?? ''] = start + keyMatch[0].length - 1;
  }

  /** @type {string | null} */
  let component = null;
  const componentAt = members.component;
  if (componentAt !== undefined) {
    const valueAt = skipSpace(code, componentAt + 1);
    const identifier = /^[A-Za-z_$][\w$]*/.exec(code.slice(valueAt));
    component = identifier === null ? null : (identifier[0] ?? null);
  }

  /** @type {string | null} */
  let title = null;
  const titleAt = members.title;
  if (titleAt !== undefined) {
    title = readQuotedAt(storyText, titleAt + 1, name).value;
  }
  return { component, title };
}

/**
 * `resolveImport(fromRel, specifier)` -> the repository-relative path a relative import specifier
 * resolves to, with the `.ts` extension the shipped declaration carries.
 * @param {string} fromRel
 * @param {string} specifier
 * @returns {string}
 */
function resolveImport(fromRel, specifier) {
  const target = path.posix.normalize(
    path.posix.join(path.posix.dirname(fromRel), specifier),
  );
  return /\.(ts|mts|js|mjs)$/.test(target) ? target : `${target}.ts`;
}

// -------------------------------------------------------------- the SC1 check ----

/**
 * The whole SC1 check over one set of texts. The real run passes the committed files; every mutant
 * passes an in-memory copy with one text moved, so the same check proves the rule bites.
 *
 * @param {{ declaration: string, stories: Map<string, string | null>, sources: Map<string, string | null>, spec: string, routes: string, demo: string }} inputs
 * @returns {{ rows: Array<Record<string, string>>, answered: Array<Record<string, unknown>> }}
 */
function verifyShowcase(inputs) {
  const measured = readSurfaceSpec(inputs.spec, inputs.routes).rows;
  if (measured.length !== EXPECTED_ROWS) {
    throw new Error(
      `the measured explainer surface suite declares ${String(measured.length)} surface(s) where the showcase inventory must answer exactly ${String(EXPECTED_ROWS)}: ${measured
        .map((row) => `${row.surface} (${row.selector})`)
        .join(', ')}`,
    );
  }
  const recordedFacts = readRecordedFacts(inputs.spec, inputs.demo);
  const answer = recordedFacts.answer;
  if (typeof answer !== 'string' || answer === '') {
    throw new Error(
      `the measured explainer surface suite declares no recorded answer: read ${JSON.stringify(answer)}`,
    );
  }

  const { rows, fieldOrders } = readShowcaseInventory(inputs.declaration);
  if (rows.length !== EXPECTED_ROWS) {
    const declaredSurfaces = rows.map((row) => String(row.surface));
    const missing = measured
      .filter((row) => !declaredSurfaces.includes(row.surface))
      .map((row) => `${row.surface} (${row.selector})`);
    const extra = rows
      .filter((row) => !measured.some((row2) => row2.surface === row.surface))
      .map((row) => `${row.surface} (${row.selector})`);
    throw new Error(
      `${DECLARATION_NAME} in ${DECL_REL} must carry exactly ${String(EXPECTED_ROWS)} rows and carries ${String(rows.length)}: ${extra.length > 0 ? `the row(s) the six measured explainer surfaces do not carry: ${extra.join(', ')}` : ''}${extra.length > 0 && missing.length > 0 ? '; ' : ''}${missing.length > 0 ? `missing ${missing.join(', ')}` : ''}`,
    );
  }
  for (const [index, order] of fieldOrders.entries()) {
    if (order.join(',') !== FIELDS.join(',')) {
      const row = rows[index] ?? {};
      throw new Error(
        `the showcase row ${String(index + 1)} ${JSON.stringify(row.surface)} (${String(row.selector)}) in ${DECL_REL} declares its fields as ${order.join(', ')} where the one declaration's interface order is ${FIELDS.join(', ')}`,
      );
    }
  }

  /** @type {Array<Record<string, unknown>>} */
  const answered = [];
  for (const [index, row] of rows.entries()) {
    const t = `the showcase row ${String(index + 1)}`;
    const label = `${t} ${JSON.stringify(row.surface)} (selector ${JSON.stringify(row.selector)})`;
    const specRow = measured.find((entry) => entry.surface === row.surface);
    if (specRow === undefined) {
      throw new Error(
        `${label} names a surface the six measured explainer surfaces do not carry, so a seventh row would be answered as a showcase surface: ${DECL_REL} carries ${JSON.stringify(row.surface)} (${String(row.selector)})`,
      );
    }
    const orderRow = measured[index];
    if (orderRow !== undefined && orderRow.surface !== row.surface) {
      throw new Error(
        `${label} stands at row ${String(index + 1)} where the measured explainer surfaces stand in the order ${measured.map((entry) => entry.surface).join(', ')}: ${DECL_REL} carries ${JSON.stringify(row.surface)} at row ${String(index + 1)} and ${JSON.stringify(orderRow.surface)} belongs there`,
      );
    }
    const selectorMoved =
      specRow.selector === row.selector
        ? ''
        : `selector: recorded ${JSON.stringify(specRow.selector)}, declared ${JSON.stringify(row.selector)}`;
    const componentMoved =
      specRow.component === row.component
        ? ''
        : `component: recorded ${JSON.stringify(specRow.component)}, declared ${JSON.stringify(row.component)}`;
    const sourceMoved =
      specRow.file === row.source
        ? ''
        : `source: recorded ${JSON.stringify(specRow.file)}, declared ${JSON.stringify(row.source)}`;
    const moved = selectorMoved || componentMoved || sourceMoved;
    if (moved !== '') {
      throw new Error(
        `${label} disagrees with the measured explainer surface it names (${specRow.surface}): ${moved} in ${DECL_REL}`,
      );
    }

    const expectedStory = `${SHOWCASE_DIR}${row.surface}${STORY_SUFFIX}`;
    if (row.story !== expectedStory) {
      throw new Error(
        `${label} declares its story as ${JSON.stringify(row.story)} where the surface's own story file is ${JSON.stringify(expectedStory)}`,
      );
    }
    const storyText = inputs.stories.get(row.story);
    if (storyText === null || storyText === undefined) {
      throw new Error(
        `${label} names the story file ${row.story}, which does not exist in the tree, so the surface has no showcase story`,
      );
    }

    let story;
    try {
      story = readStory(storyText);
    } catch (error) {
      throw new Error(
        `${label}: the story file ${row.story} cannot be answered - ${/** @type {Error} */ (error).message}`,
      );
    }
    const imported = resolveImport(row.story, story.importSpecifier);
    if (imported !== row.source) {
      throw new Error(
        `${label}: the story file ${row.story} imports ${JSON.stringify(story.importSpecifier)} (${imported}) where the row declares the shipped source ${row.source}`,
      );
    }
    if (story.importName !== row.component) {
      throw new Error(
        `${label}: the story file ${row.story} imports ${JSON.stringify(story.importName)} where the row declares the component class ${JSON.stringify(row.component)} from ${row.source}`,
      );
    }
    if (story.storyPath !== row.story) {
      throw new Error(
        `${label}: the story file ${row.story} names its own story path as ${JSON.stringify(story.storyPath)} where the row declares ${JSON.stringify(row.story)}`,
      );
    }

    const sourceText = inputs.sources.get(row.source);
    if (sourceText === null || sourceText === undefined) {
      throw new Error(
        `${label}: the source ${row.source} does not exist in the tree, so the row answers nothing`,
      );
    }
    const sourceCode = maskStringLiterals(sourceText);
    if (
      !new RegExp(
        `\\bexport\\s+class\\s+${escapeForRegExp(row.component)}\\b`,
      ).test(sourceCode)
    ) {
      throw new Error(
        `${label}: the source ${row.source} declares no exported class ${JSON.stringify(row.component)}, so the row's component cannot be re-read from it`,
      );
    }
    const selectorMatch = /\bselector\s*:/.exec(sourceCode);
    if (selectorMatch === null) {
      throw new Error(
        `${label}: the source ${row.source} declares no selector, so the row's selector ${JSON.stringify(row.selector)} cannot be re-read from it`,
      );
    }
    const declaredSelector = readQuotedAt(
      sourceText,
      (selectorMatch.index ?? 0) + selectorMatch[0].length,
      'selector',
    ).value;
    if (declaredSelector !== row.selector) {
      throw new Error(
        `${label}: the source ${row.source} declares the selector ${JSON.stringify(declaredSelector)} where the row carries ${JSON.stringify(row.selector)}`,
      );
    }

    const meta = readMeta(storyText);
    if (meta.component === null) {
      throw new Error(
        `${label}: the story file ${row.story} names no component in its default export, so the surface's story answers no component`,
      );
    }
    if (meta.component !== row.component) {
      throw new Error(
        `${label}: the story file ${row.story} names ${JSON.stringify(meta.component)} as its default export's component where the row declares ${JSON.stringify(row.component)}`,
      );
    }
    const expectedTitle = `${TITLE_PREFIX}${row.surface}`;
    if (meta.title !== expectedTitle) {
      throw new Error(
        `${label}: the story file ${row.story} carries the title ${JSON.stringify(meta.title)} where the surface's story is ${JSON.stringify(expectedTitle)}`,
      );
    }

    if (story.args === null) {
      throw new Error(
        `${label}: the story file ${row.story} declares no args object, so the surface's recorded data is absent`,
      );
    }
    if (story.args[ANSWER_KEY] !== answer) {
      throw new Error(
        `${label}: the story file ${row.story} declares the answer ${JSON.stringify(story.args[ANSWER_KEY])} where the recorded answer is ${JSON.stringify(answer)}`,
      );
    }
    const fact = specRow.fact;
    const factValue = story.args[fact];
    if (factValue === undefined || factValue === null) {
      throw new Error(
        `${label}: the story file ${row.story} declares no ${fact} arg, so the recorded fact the surface's own suite drives it with is absent`,
      );
    }
    for (const variant of story.variants) {
      if (variant.args === null) continue;
      for (const key of Object.keys(variant.args)) {
        if (!(key in story.args)) {
          throw new Error(
            `${label}: the story file ${row.story} declares the variant ${JSON.stringify(variant.name)} carrying the arg ${JSON.stringify(key)} its meta declares nowhere, so the override answers no declared arg`,
          );
        }
      }
    }
    for (const [what, pattern] of FORBIDDEN) {
      if (pattern.test(storyText)) {
        throw new Error(
          `${label}: the story file ${row.story} carries ${what}, which a showcase story may not`,
        );
      }
    }
    const storyCode = maskStringLiterals(storyText);
    for (const [what, pattern] of FORBIDDEN_CODE) {
      if (pattern.test(storyCode)) {
        throw new Error(
          `${label}: the story file ${row.story} declares ${what}, so a copy of the shipped component lives inside the story rather than being imported from ${row.source}`,
        );
      }
    }

    answered.push({
      surface: row.surface,
      selector: row.selector,
      component: row.component,
      source: row.source,
      story: row.story,
      title: meta.title,
      fact,
      variants: story.variants.map((variant) => variant.name),
    });
  }
  return { rows, answered };
}

/**
 * What a showcase story may not carry: a Storybook package, a `chrome` member, a page global, a
 * `stories:` key, a play function, a clipboard write, a dialog open or the tooltip directive.
 */
const FORBIDDEN = [
  ['a Storybook package import', /@storybook\//],
  ['a chrome member', /\bchrome\s*\./],
  ['a page global', /\b(?:window|document|navigator|globalThis)\s*\./],
  ['a stories key', /\bstories\s*:/],
  ['a play function', /\bplay\s*[:(]/],
  ['a clipboard write', /\bwriteText\s*\(/],
  ['a dialog open', /\bdialog\s*\.\s*open\s*</],
  ['a tooltip directive', /appPanelTooltip/],
];

/**
 * What a showcase story may not declare in its own code: a component decorator or a class of its
 * own, which is a copy of a shipped component rather than an import of it.
 */
const FORBIDDEN_CODE = [
  ['a component decorator of its own', /@Component\b/],
  ['a class of its own', /\bclass\s+[A-Za-z_$]/],
];

// ----------------------------------------------------------- the real readings ----

/** @type {ReturnType<typeof realTexts> | null} */
let REAL = null;

/**
 * The committed texts this suite reads, read once: the declaration, the measured explainer surface
 * suite, the route table, the panel demo, and each row's story and source.
 */
function realTexts() {
  if (REAL !== null) return REAL;
  const declaration = readReal(DECL_REL);
  const spec = readReal(SPEC_REL);
  const routes = readReal(ROUTES_REL);
  const demo = readReal(DEMO_REL);
  const { rows } = readShowcaseInventory(declaration);
  /** @type {Map<string, string | null>} */
  const stories = new Map();
  /** @type {Map<string, string | null>} */
  const sources = new Map();
  for (const row of rows) {
    stories.set(row.story, readRealOrNull(row.story));
    sources.set(row.source, readRealOrNull(row.source));
  }
  REAL = { declaration, spec, routes, demo, stories, sources, rows };
  return REAL;
}

/**
 * The source files under `apps/` and `scripts/`, enumerated from disk so a file this head carries
 * cannot hide by not being tracked yet.
 * @returns {Array<{ path: string, text: string }>}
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
  const names = [];
  /** @param {string} relDir */
  const walk = (relDir) => {
    for (const entry of readdirSync(abs(relDir), { withFileTypes: true })) {
      const rel = `${relDir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (skip.has(entry.name)) continue;
        walk(rel);
        continue;
      }
      if (extensions.has(path.extname(entry.name))) names.push(rel);
    }
  };
  walk('apps');
  walk('scripts');
  return names
    .sort()
    .map((rel) => ({ path: rel, text: readRealOrNull(rel) ?? '' }));
}

/** @type {Array<{ path: string, text: string }> | null} */
let FILES = null;

/** @returns {Array<{ path: string, text: string }>} */
function treeFiles() {
  if (FILES === null) FILES = scanFilesOnDisk();
  return FILES;
}

/**
 * Refuse a second copy of the row list in any file but the one declaration, naming both files. An
 * empty or comment-only search space is refused by name rather than passed over nothing.
 * @param {Array<{ path: string, text: string }>} files
 * @returns {{ examined: number, codeFiles: number }}
 */
function scanForSecondCopies(files) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error(
      'the second-copy search space under apps/ and scripts/ is empty: 0 file(s) examined, so the scan is refused rather than passed over nothing',
    );
  }
  let codeFiles = 0;
  /** @type {string[]} */
  const offenders = [];
  const declares = new RegExp(`\\bconst\\s+${DECLARATION_NAME}\\b`);
  for (const file of files) {
    const code = maskStringLiterals(file.text);
    if (code.trim() !== '') codeFiles += 1;
    if (file.path === DECL_REL) continue;
    if (declares.test(code)) {
      offenders.push(`${file.path} (declares ${DECLARATION_NAME})`);
    }
  }
  if (codeFiles === 0) {
    throw new Error(
      `the second-copy search space is comment-only: ${String(files.length)} file(s) examined and 0 carry code, so the scan is refused rather than passed over nothing`,
    );
  }
  if (offenders.length > 0) {
    throw new Error(
      `the ${DECLARATION_NAME} row list lives in ${DECL_REL} and a second copy sits in ${offenders.join('; ')} - a second copy would let a suite pass on an inventory this milestone does not ship`,
    );
  }
  return { examined: files.length, codeFiles };
}

/**
 * Refuse a panel file that imports the declaration: nothing under the panel's own source tree may
 * carry the row list into the initial bundle.
 * @param {Array<{ path: string, text: string }>} files
 * @returns {number} how many panel files were examined
 */
function assertNoPanelEntryImports(files) {
  /** @type {string[]} */
  const offenders = [];
  let examined = 0;
  for (const file of files) {
    if (!file.path.startsWith(PANEL_TREE)) continue;
    if (file.path === DECL_REL) continue;
    if (!/\.(ts|mts|js|mjs)$/.test(file.path)) continue;
    examined += 1;
    for (const match of file.text.matchAll(/\bfrom\s*(['"])([^'"]+)\1/g)) {
      const specifier = match[2] ?? '';
      if (!specifier.startsWith('.')) continue;
      if (resolveImport(file.path, specifier) === DECL_REL) {
        offenders.push(file.path);
      }
    }
  }
  if (examined === 0) {
    throw new Error(
      `the panel-import search space under ${PANEL_TREE} is empty: 0 file(s) examined, so the scan is refused rather than passed over nothing`,
    );
  }
  if (offenders.length > 0) {
    throw new Error(
      `the showcase declaration ${DECL_REL} is imported by ${[...new Set(offenders)].join(', ')}, so the panel entry would carry the row list into the initial bundle`,
    );
  }
  return examined;
}

/**
 * Refuse a suite that spells a row itself: every surface name, component class, selector, source
 * path and story path is answered from the declaration.
 * @param {Array<Record<string, string>>} rows
 * @param {string} selfText
 */
function assertNoRowSpelled(rows, selfText) {
  /** @type {string[]} */
  const spelled = [];
  for (const row of rows) {
    for (const field of FIELDS) {
      const value = row[field] ?? '';
      if (selfText.includes(value)) {
        spelled.push(`${field} ${JSON.stringify(value)}`);
      }
    }
  }
  if (spelled.length > 0) {
    throw new Error(
      `this suite spells ${spelled.join(', ')} itself where every row must be answered from ${DECL_REL}`,
    );
  }
}

// ------------------------------------------------------------- mutant splicing ----

/**
 * The declaration text with its row list replaced by `middle`, or with one row appended before the
 * closing bracket. Every mutant is built in memory: the tree is never written.
 * @param {string} text
 * @param {{ replace?: string, append?: string }} change
 * @returns {string}
 */
function spliceDeclaration(text, change) {
  const nameAt = text.indexOf(DECLARATION_NAME);
  assert.ok(
    nameAt >= 0,
    `the declaration text carries no ${DECLARATION_NAME} to splice`,
  );
  const equalsAt = text.indexOf('= [', nameAt);
  assert.ok(
    equalsAt >= 0,
    'the declaration carries no `= [` to splice the row list at',
  );
  const close = text.lastIndexOf('];');
  assert.ok(
    close > equalsAt,
    'the declaration carries no closing `];` to splice the row list before',
  );
  if (change.replace !== undefined) {
    return `${text.slice(0, equalsAt + 3)}${change.replace}${text.slice(close)}`;
  }
  return `${text.slice(0, close)}${change.append ?? ''}${text.slice(close)}`;
}

/**
 * One row written as the declaration's own row literal writes it, for a row a mutant adds.
 * @param {Record<string, string>} row
 * @returns {string}
 */
function rowLiteral(row) {
  return `  {\n${FIELDS.map((field) => `    ${field}: '${row[field] ?? ''}',`).join('\n')}\n  },\n`;
}

/** @param {string} text @param {string} field @param {string} value @returns {string} */
function emptyField(text, field, value) {
  const pattern = new RegExp(`${field}:\\s*'${escapeForRegExp(value)}'`);
  assert.ok(
    pattern.test(text),
    `the declaration text carries no ${field} ${JSON.stringify(value)} to empty`,
  );
  return text.replace(pattern, `${field}: ''`);
}

// ------------------------------------------------------------------- the suite ----

test('the one declaration carries exactly six rows: the six measured explainer surfaces, in their measured order, and no seventh', (t) => {
  const texts = realTexts();
  const { rows, answered } = verifyShowcase(texts);
  const measured = readSurfaceSpec(texts.spec, texts.routes).rows;
  assert.equal(
    rows.length,
    EXPECTED_ROWS,
    `${DECLARATION_NAME} must carry exactly ${String(EXPECTED_ROWS)} rows`,
  );
  assert.deepEqual(
    rows.map((row) => row.surface),
    measured.map((row) => row.surface),
    `the showcase rows must be the six measured explainer surfaces in their measured order`,
  );
  for (const entry of answered) {
    t.diagnostic(
      `${entry.surface} (${entry.selector}) -> ${entry.component} from ${entry.source}; story ${entry.story}; title ${JSON.stringify(entry.title)}; fact ${String(entry.fact)}; variants ${entry.variants.join('/')}`,
    );
  }
  t.diagnostic(
    `${String(rows.length)} row(s) read from ${DECL_REL}, each answered from the declaration alone`,
  );
});

test('each row carries its surface field first and the five fields of the one interface in order', (t) => {
  const texts = realTexts();
  const { rows, fieldOrders } = readShowcaseInventory(texts.declaration);
  assert.equal(fieldOrders.length, rows.length, 'one field order per row');
  for (const [index, order] of fieldOrders.entries()) {
    const row = rows[index] ?? {};
    assert.equal(
      order.join(','),
      FIELDS.join(','),
      `row ${String(index + 1)} ${JSON.stringify(row.surface)} (${String(row.selector)}) must declare ${FIELDS.join(', ')} in that order`,
    );
    assert.equal(
      order[0],
      'surface',
      `row ${String(index + 1)} must stand with its surface field first so it carries no DS row shape`,
    );
  }
  t.diagnostic(
    `five fields per row, in the order ${FIELDS.join(', ')}, for ${String(rows.length)} row(s)`,
  );
});

test('each story exists, imports the shipped component from its row source path verbatim and names it as its default export component', (t) => {
  const texts = realTexts();
  const { answered } = verifyShowcase(texts);
  for (const entry of answered) {
    const storyText = texts.stories.get(String(entry.story)) ?? '';
    const story = readStory(storyText);
    assert.equal(
      resolveImport(String(entry.story), story.importSpecifier),
      entry.source,
      `${String(entry.story)} must import ${String(entry.source)}`,
    );
    assert.equal(
      story.importName,
      entry.component,
      `${String(entry.story)} must import the shipped class ${String(entry.component)}`,
    );
    assert.equal(
      readMeta(storyText).component,
      entry.component,
      `${String(entry.story)} must name ${String(entry.component)} as its default export component`,
    );
    t.diagnostic(
      `${entry.story}: ${story.importSpecifier} -> ${String(entry.source)} { ${story.importName} }`,
    );
  }
});

test('each story declares its surface recorded data: the recorded answer and its own recorded fact', (t) => {
  const texts = realTexts();
  const { answered } = verifyShowcase(texts);
  const recorded = readRecordedFacts(texts.spec, texts.demo);
  for (const entry of answered) {
    const storyText = texts.stories.get(String(entry.story)) ?? '';
    const story = readStory(storyText);
    assert.notEqual(
      story.args,
      null,
      `${String(entry.story)} must declare args`,
    );
    const args = story.args ?? {};
    assert.equal(
      args[ANSWER_KEY],
      recorded.answer,
      `${String(entry.story)} must declare the recorded answer verbatim`,
    );
    assert.ok(
      Object.prototype.hasOwnProperty.call(args, String(entry.fact)),
      `${String(entry.story)} must declare the ${String(entry.fact)} arg its own surface is driven with`,
    );
    t.diagnostic(
      `${String(entry.story)}: answer ${JSON.stringify(args[ANSWER_KEY])}, ${String(entry.fact)} args ${JSON.stringify(Object.keys(/** @type {Record<string, unknown>} */ (args[String(entry.fact)])))}`,
    );
  }
  t.diagnostic(
    `recorded answer read from ${SPEC_REL}: ${JSON.stringify(recorded.answer)}`,
  );
});

test('no panel file imports the one declaration, so the initial bundle carries no row of it', (t) => {
  const files = treeFiles();
  const examined = assertNoPanelEntryImports(files);
  t.diagnostic(
    `${String(examined)} panel source file(s) under ${PANEL_TREE} examined, none imports ${DECL_REL}`,
  );
  assert.ok(examined > 0, 'the panel-import search space must not be empty');
});

test('E1: a story pointed at a copy, a re-export or a neighbouring component reddens naming the story file, the path it imported and the path the row declares', (t) => {
  const texts = realTexts();
  const rows = texts.rows;
  const rowsByIndex = rows.map((row) => row);
  const [first, second] = rowsByIndex;
  assert.ok(first !== undefined && second !== undefined, 'two rows to swap');

  const storyText = texts.stories.get(second.story) ?? '';
  const story = readStory(storyText);

  /** @type {Array<[string, string]>} */
  const cases = [];
  // a neighbouring component: the other surface's class imported from the row's own path.
  cases.push([
    'a neighbouring component',
    storyText.replace(`{ ${story.importName} }`, `{ ${first.component} }`),
  ]);
  // a copy: the row's own class imported from a copied file that is not the row's source.
  cases.push([
    'a copy of the declaration',
    storyText.replace(
      `'${story.importSpecifier}'`,
      `'../app/copy-of-${second.surface}.component'`,
    ),
  ]);
  // a re-export: a specifier that resolves to a barrel rather than the shipped declaration.
  cases.push([
    'a re-export',
    storyText.replace(`'${story.importSpecifier}'`, `'../app/index'`),
  ]);

  for (const [what, mutated] of cases) {
    assert.notEqual(mutated, storyText, `${what} must move the story text`);
    const stories = new Map(texts.stories);
    stories.set(second.story, mutated);
    let message = '';
    try {
      verifyShowcase({ ...texts, stories });
    } catch (error) {
      message = /** @type {Error} */ (error).message;
    }
    assert.ok(
      message !== '',
      `${what}: a story importing another path must redden, and ${second.story} passed`,
    );
    assert.ok(
      message.includes(second.surface),
      `${what}: the refusal must name the surface; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    assert.ok(
      message.includes(second.selector),
      `${what}: the refusal must name the selector; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    assert.ok(
      message.includes(second.story),
      `${what}: the refusal must name the story file; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    assert.ok(
      message.includes(second.source),
      `${what}: the refusal must name the path the row declares; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    t.diagnostic(`${what}: ${message.split('\n')[0].slice(0, 260)}`);
  }
});

test('E2: a component copy declared inside a story reddens naming the surface, its selector and the file', (t) => {
  const texts = realTexts();
  const row = texts.rows[0];
  assert.ok(row !== undefined, 'a first row');
  const storyText = texts.stories.get(row.story) ?? '';
  const copy = `${storyText}\n\nexport class ${row.component}Copy {\n  readonly copied = true;\n}\n`;
  assert.notEqual(
    copy,
    storyText,
    'the in-story copy must move the story text',
  );

  const stories = new Map(texts.stories);
  stories.set(row.story, copy);
  let message = '';
  try {
    verifyShowcase({ ...texts, stories });
  } catch (error) {
    message = /** @type {Error} */ (error).message;
  }
  assert.ok(
    message !== '',
    `a component copy declared inside ${row.story} must redden, and it passed`,
  );
  for (const field of [row.surface, row.selector, row.story]) {
    assert.ok(
      message.includes(field),
      `the refusal must name ${field}; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
  }
  t.diagnostic(`in-story copy: ${message.split('\n')[0].slice(0, 260)}`);
});

test('E3: an absent story file or a story naming no component reddens naming the surface and the file, never passing vacuously', (t) => {
  const texts = realTexts();
  const row = texts.rows[0];
  assert.ok(row !== undefined, 'a first row');

  const absent = new Map(texts.stories);
  absent.set(row.story, null);
  let absentMessage = '';
  try {
    verifyShowcase({ ...texts, stories: absent });
  } catch (error) {
    absentMessage = /** @type {Error} */ (error).message;
  }
  assert.ok(
    absentMessage !== '',
    `an absent story file ${row.story} must redden, and it passed`,
  );
  for (const field of [row.surface, row.selector, row.story]) {
    assert.ok(
      absentMessage.includes(field),
      `the absent-story refusal must name ${field}; it produced ${JSON.stringify(absentMessage.slice(0, 300))}`,
    );
  }
  t.diagnostic(`absent story: ${absentMessage.split('\n')[0].slice(0, 260)}`);

  const storyText = texts.stories.get(row.story) ?? '';
  const withoutComponent = storyText.replace(
    new RegExp(`\\n\\s*component:\\s*${escapeForRegExp(row.component)},`),
    '',
  );
  assert.notEqual(
    withoutComponent,
    storyText,
    'dropping the component must move the story text',
  );
  const bodiless = new Map(texts.stories);
  bodiless.set(row.story, withoutComponent);
  let componentMessage = '';
  try {
    verifyShowcase({ ...texts, stories: bodiless });
  } catch (error) {
    componentMessage = /** @type {Error} */ (error).message;
  }
  assert.ok(
    componentMessage !== '',
    `a story naming no component in ${row.story} must redden, and it passed`,
  );
  for (const field of [row.surface, row.selector, row.story]) {
    assert.ok(
      componentMessage.includes(field),
      `the no-component refusal must name ${field}; it produced ${JSON.stringify(componentMessage.slice(0, 300))}`,
    );
  }
  t.diagnostic(
    `no component: ${componentMessage.split('\n')[0].slice(0, 260)}`,
  );
});

test('E4: surface names, component classes, selectors, source paths and story paths are compared as exact code points, and a trimmed, folded or normalised value reddens naming the field and both values', (t) => {
  const texts = realTexts();
  const row = texts.rows[0];
  assert.ok(row !== undefined, 'a first row');

  /** @type {Array<[string, string, string]>} */
  const mutations = [
    ['trim', 'surface', `${row.surface} `],
    [
      'case fold',
      'component',
      row.component.replace(/[A-Z]/, (c) => c.toLowerCase()),
    ],
    ['Unicode normalise', 'selector', `${row.selector}\u00a0`],
    ['HTML interpret', 'source', row.source.replace('src', 'src&#47;')],
    ['coerce', 'story', `${row.story}#`],
  ];
  for (const [what, field, moved] of mutations) {
    assert.notEqual(moved, row[field], `${what} must move the ${field} value`);
    const declaration = emptyField(texts.declaration, field, row[field]);
    const withMoved = declaration.replace(
      new RegExp(`${field}:\\s*''`),
      `${field}: '${moved.replace(/'/g, "\\'")}'`,
    );
    assert.notEqual(
      withMoved,
      texts.declaration,
      `${what} must move the declaration text`,
    );
    let message = '';
    try {
      verifyShowcase({ ...texts, declaration: withMoved });
    } catch (error) {
      message = /** @type {Error} */ (error).message;
    }
    assert.ok(
      message !== '',
      `${what} of ${field} must redden, and the declaration passed`,
    );
    assert.ok(
      message.includes(JSON.stringify(row[field]).slice(1, -1)) ||
        message.includes(row[field]),
      `${what}: the refusal must name the value the row carries; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    assert.ok(
      message.includes(field),
      `${what}: the refusal must name the field ${field}; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    t.diagnostic(`${what} (${field}): ${message.split('\n')[0].slice(0, 240)}`);
  }
});

test('E5 (held out): every row is answered from the declaration, a second copy of the row list reddens naming both files, and a declaration carrying zero rows reddens naming the emptiness', (t) => {
  const texts = realTexts();
  const files = treeFiles();

  // Half one: the suite spells no row itself, and the one declaration is the one place they live.
  assertNoRowSpelled(texts.rows, readReal(SUITE_REL));
  const scanned = scanForSecondCopies(files);
  assert.ok(
    scanned.codeFiles > 0,
    'the second-copy search space must carry code',
  );
  t.diagnostic(
    `the ${DECLARATION_NAME} row list lives in ${DECL_REL} alone: ${String(scanned.examined)} file(s) under apps/ and scripts/ examined, ${String(scanned.codeFiles)} carrying code, 0 second copies`,
  );

  // Half two: a second row list in another file reddens naming both files.
  const secondCopy = [
    ...files,
    { path: 'scripts/second-row-list-in-memory.ts', text: texts.declaration },
  ];
  let secondMessage = '';
  try {
    scanForSecondCopies(secondCopy);
  } catch (error) {
    secondMessage = /** @type {Error} */ (error).message;
  }
  assert.ok(
    secondMessage !== '',
    'a second copy of the row list must redden, and the scan passed',
  );
  assert.ok(
    secondMessage.includes(DECL_REL),
    `the second-copy refusal must name the declaration; it produced ${JSON.stringify(secondMessage.slice(0, 300))}`,
  );
  assert.ok(
    secondMessage.includes('scripts/second-row-list-in-memory.ts'),
    `the second-copy refusal must name the copy; it produced ${JSON.stringify(secondMessage.slice(0, 300))}`,
  );
  t.diagnostic(`second copy: ${secondMessage.split('\n')[0].slice(0, 240)}`);

  // Half three: a declaration carrying zero rows reddens naming the emptiness.
  const zeroRows = spliceDeclaration(texts.declaration, { replace: '\n' });
  assert.notEqual(
    zeroRows,
    texts.declaration,
    'emptying the row list must move the declaration text',
  );
  let zeroMessage = '';
  try {
    readShowcaseInventory(zeroRows);
  } catch (error) {
    zeroMessage = /** @type {Error} */ (error).message;
  }
  assert.ok(
    zeroMessage !== '',
    'a declaration carrying zero rows must redden, and the reader passed',
  );
  assert.ok(
    /zero rows/.test(zeroMessage) && zeroMessage.includes(DECLARATION_NAME),
    `the zero-row refusal must name the emptiness and ${DECLARATION_NAME}; it produced ${JSON.stringify(zeroMessage.slice(0, 300))}`,
  );
  t.diagnostic(`zero rows: ${zeroMessage.slice(0, 240)}`);

  let zeroVerifyMessage = '';
  try {
    verifyShowcase({ ...texts, declaration: zeroRows });
  } catch (error) {
    zeroVerifyMessage = /** @type {Error} */ (error).message;
  }
  assert.ok(
    /zero rows/.test(zeroVerifyMessage),
    `the SC1 check must refuse a zero-row declaration naming the emptiness; it produced ${JSON.stringify(zeroVerifyMessage.slice(0, 300))}`,
  );
});

test('a seventh row added (story-explain, a panel-demo surface or a material aria component) reddens naming the row added', (t) => {
  const texts = realTexts();
  /** @type {Array<Record<string, string>>} */
  const seventhRows = [
    {
      surface: 'story-explain',
      component: 'StoryExplainComponent',
      selector: 'app-story-explain',
      source: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
      story: 'apps/angular-ai-devtools/src/showcase/story-explain.stories.ts',
    },
    {
      surface: 'panel-demo',
      component: 'PanelDemoComponent',
      selector: 'app-panel-demo',
      source: 'apps/angular-ai-devtools/src/app/panel-demo.ts',
      story: 'apps/angular-ai-devtools/src/showcase/panel-demo.stories.ts',
    },
    {
      surface: 'material-aria',
      component: 'MatButton',
      selector: '[matButton]',
      source: 'node_modules/@angular/material/button/index.d.ts',
      story: 'apps/angular-ai-devtools/src/showcase/material-aria.stories.ts',
    },
  ];
  for (const seventh of seventhRows) {
    const declaration = spliceDeclaration(texts.declaration, {
      append: rowLiteral(seventh),
    });
    assert.notEqual(
      declaration,
      texts.declaration,
      `adding the ${seventh.surface} row must move the declaration text`,
    );
    let message = '';
    try {
      verifyShowcase({ ...texts, declaration });
    } catch (error) {
      message = /** @type {Error} */ (error).message;
    }
    assert.ok(
      message !== '',
      `the seventh row ${seventh.surface} must redden, and the inventory passed`,
    );
    assert.ok(
      message.includes(seventh.surface),
      `the seventh-row refusal must name the row added (${seventh.surface}); it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    assert.ok(
      message.includes(seventh.selector),
      `the seventh-row refusal must name the row's selector (${seventh.selector}); it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    t.diagnostic(
      `seventh row ${seventh.surface}: ${message.split('\n')[0].slice(0, 240)}`,
    );
  }
});

test('a row removed or one of its fields emptied reddens naming the surface, its selector and the row it moved', (t) => {
  const texts = realTexts();
  const last = texts.rows[texts.rows.length - 1];
  assert.ok(last !== undefined, 'a last row');

  // the row removed: the declaration carries five
  const fiveRows = texts.declaration.replace(
    new RegExp(
      `\\s*\\{\\s*surface:\\s*'${escapeForRegExp(last.surface)}'[\\s\\S]*?story:\\s*'${escapeForRegExp(last.story)}',\\s*\\},?`,
    ),
    '',
  );
  assert.notEqual(
    fiveRows,
    texts.declaration,
    'removing a row must move the declaration',
  );
  let removedMessage = '';
  try {
    verifyShowcase({ ...texts, declaration: fiveRows });
  } catch (error) {
    removedMessage = /** @type {Error} */ (error).message;
  }
  assert.ok(removedMessage !== '', 'a removed row must redden, and it passed');
  assert.ok(
    removedMessage.includes(last.surface) &&
      removedMessage.includes(last.selector),
    `the removed-row refusal must name the surface ${last.surface} and its selector ${last.selector}; it produced ${JSON.stringify(removedMessage.slice(0, 300))}`,
  );
  t.diagnostic(`row removed: ${removedMessage.split('\n')[0].slice(0, 240)}`);

  // one field emptied: the story path of the first row carries no code point
  const row = texts.rows[0];
  assert.ok(row !== undefined, 'a first row');
  const emptied = emptyField(texts.declaration, 'story', row.story);
  assert.notEqual(
    emptied,
    texts.declaration,
    'emptying the field must move the declaration',
  );
  let emptiedMessage = '';
  try {
    verifyShowcase({ ...texts, declaration: emptied });
  } catch (error) {
    emptiedMessage = /** @type {Error} */ (error).message;
  }
  assert.ok(
    emptiedMessage !== '',
    'an emptied story field must redden, and it passed',
  );
  for (const field of [row.surface, row.selector, row.story]) {
    assert.ok(
      emptiedMessage.includes(field),
      `the emptied-field refusal must name ${field}; it produced ${JSON.stringify(emptiedMessage.slice(0, 300))}`,
    );
  }
  t.diagnostic(`field emptied: ${emptiedMessage.split('\n')[0].slice(0, 240)}`);
});

test('a story carrying a Storybook import, a chrome member, a page global or a stories key reddens naming the story file', (t) => {
  const texts = realTexts();
  const row = texts.rows[0];
  assert.ok(row !== undefined, 'a first row');
  const storyText = texts.stories.get(row.story) ?? '';
  /** @type {Array<[string, string]>} */
  const additions = [
    ['a Storybook package', `\nimport { Meta } from '@storybook/angular';\n`],
    ['a chrome member', `\nconst tab = chrome.tabs;\n`],
    ['a page global', `\nconst doc = document.title;\n`],
    ['a stories key', `\nexport const Extra = { args: {}, stories: [] };\n`],
    [
      'a play function',
      `\nexport const Played = { args: {}, play: () => undefined };\n`,
    ],
  ];
  for (const [what, addition] of additions) {
    const mutated = `${storyText}${addition}`;
    assert.notEqual(mutated, storyText, `${what} must move the story text`);
    const stories = new Map(texts.stories);
    stories.set(row.story, mutated);
    let message = '';
    try {
      verifyShowcase({ ...texts, stories });
    } catch (error) {
      message = /** @type {Error} */ (error).message;
    }
    assert.ok(
      message !== '',
      `${what} in ${row.story} must redden, and the showcase story passed`,
    );
    assert.ok(
      message.includes(row.story) && message.includes(row.surface),
      `the refusal must name the story file ${row.story} and the surface ${row.surface}; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    t.diagnostic(`${what}: ${message.split('\n')[0].slice(0, 240)}`);
  }
});

test('a story whose answer or recorded fact moved reddens naming the story file and the surface', (t) => {
  const texts = realTexts();
  const row = texts.rows[0];
  assert.ok(row !== undefined, 'a first row');
  const storyText = texts.stories.get(row.story) ?? '';
  const recorded = readRecordedFacts(texts.spec, texts.demo);
  const movedAnswer = storyText.replace(
    `'${recorded.answer}'`,
    `'${recorded.answer} '`,
  );
  assert.notEqual(
    movedAnswer,
    storyText,
    'moving the answer must move the story text',
  );
  const stories = new Map(texts.stories);
  stories.set(row.story, movedAnswer);
  let message = '';
  try {
    verifyShowcase({ ...texts, stories });
  } catch (error) {
    message = /** @type {Error} */ (error).message;
  }
  assert.ok(message !== '', 'a moved answer must redden, and the story passed');
  assert.ok(
    message.includes(row.story) && message.includes(row.surface),
    `the refusal must name ${row.story} and ${row.surface}; it produced ${JSON.stringify(message.slice(0, 300))}`,
  );
  t.diagnostic(`moved answer: ${message.split('\n')[0].slice(0, 240)}`);
});

test('an empty or comment-only search space is refused by name, by the readers this suite imports', (t) => {
  for (const [what, text] of [
    ['the empty text', ''],
    [
      'a comment-only text',
      '// nothing but a comment\n/* and a block comment */\n',
    ],
    ['a whitespace-only text', '   \n\t\n'],
  ]) {
    assert.throws(
      () => maskedOrRefuse(text, 'the showcase reader'),
      /empty or comment-only search space/,
      `${what} must be refused by name`,
    );
    assert.throws(
      () => readShowcaseInventory(text),
      /empty or comment-only search space/,
      `${what} must be refused by name by the declaration reader`,
    );
  }
  assert.throws(
    () => scanForSecondCopies([]),
    /search space under apps\/ and scripts\/ is empty/,
    'an empty second-copy search space must be refused by name',
  );
  assert.throws(
    () =>
      scanForSecondCopies([
        { path: 'scripts/comment-only.ts', text: '// only a comment\n' },
      ]),
    /comment-only/,
    'a comment-only second-copy search space must be refused by name',
  );
  const readers = readReal(READERS_REL);
  assert.ok(
    readers.includes('export function maskStringLiterals'),
    `${READERS_REL} must carry the pure maskStringLiterals reader this suite imports`,
  );
  t.diagnostic(
    'empty, comment-only and whitespace-only search spaces refused by name',
  );
});

test('every real file this suite read is byte-identical by sha256 at the end', (t) => {
  assert.ok(
    READ_HASHES.size > 0,
    'the suite read no real file, so the read-only pin would pass over nothing',
  );
  /** @type {string[]} */
  const moved = [];
  for (const [rel, before] of READ_HASHES) {
    const after = sha256(readFileSync(abs(rel)));
    if (after !== before) moved.push(`${rel}: ${before} -> ${after}`);
  }
  t.diagnostic(
    `${String(READ_HASHES.size)} real file(s) read, each byte-identical by sha256 at the end`,
  );
  assert.deepEqual(
    moved,
    [],
    `the suite wrote to the tree: ${moved.join('; ')}`,
  );
});
