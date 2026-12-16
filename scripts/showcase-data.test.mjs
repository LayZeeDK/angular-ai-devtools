/**
 * The showcase stories' declared data is the recorded fact each surface's own suite uses — M080
 * T003 (INTENT.md SC2, C5; E6-E9, held-out E10).
 *
 * This suite reads committed text only, through the pure readers of
 * `scripts/showcase-stories-readers.mjs`: the one showcase declaration
 * `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts`, the six showcase story texts it
 * enumerates, the one six-surface answer suite
 * `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, the route table the surfaces
 * stand at, `apps/angular-ai-devtools/src/app/panel-demo.ts` and the markups record
 * `research/raw/m070-answer-blocks.json`. It writes no file, builds nothing and starts no browser.
 *
 * Each surface's recorded fact is derived from the surface suite's own committed text — the
 * `ANSWER` constant, the `cycle()` object, the `diPath()` object, the `capturedErrors` entry, the
 * `processGraph` argument and the `findings` entry — and each showcase story's declared data is
 * read from its own `args` declaration in the story file, reported value for value as exact code
 * points: no trimming, case folding, Unicode normalisation, HTML interpretation or coercion. The
 * recorded-fact boundary is per surface: the `AppCounter` cycle for `n1-update-cause` and
 * `n2-signal-provenance`, the `CartComponent` DI path for `n3-di-doctor`, the `NG0100` captured
 * error for `error-explainer`, the `node-1`/`toSignal.source` graph for `interop`, the
 * `cart`/`total` finding for `stale-view`, and the answer `'The answer the record was taken
 * with.'` on every surface. No fact from another surface, from `panel-demo.ts`'s `FACTS` (which
 * names none of the six) or from a record holding markups rather than facts is accepted.
 *
 * Every mutant is applied to an in-memory copy, so the tree is never written: a story inlining
 * different data, a fact borrowed from another surface's suite or from `FACTS` or from the markups
 * record, a story with no declared data, an empty data object, a missing fact and a near-miss
 * compared by a loosened rule each redden naming the story and the recorded fact it changed, the
 * borrowed surface, the missing fact or the field and both values. A surface suite whose recorded
 * fact cannot be found is refused by name rather than compared against an empty string.
 *
 * The held-out E10 test proves that two readings of the declaration, the six story texts and the
 * surface suite text answer deep-equal rows and facts in the same order and that the reading
 * writes nothing into the declaration, the story texts, the suite text or the row objects it is
 * handed; a mutant reader that mutates its input or answers in a different order reddens naming
 * the field and the second reading. The last test proves every real file this suite read
 * byte-identical by sha256.
 *
 *   node --test scripts/showcase-data.test.mjs
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  maskStringLiterals,
  readRecordedFacts,
  readStory,
  readSurfaceSpec,
} from './showcase-stories-readers.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

/** The texts this suite reads: the declaration, the six stories, the suite, routes, demo, markups. */
const DECL_REL = 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts';
const SPEC_REL =
  'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts';
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const DEMO_REL = 'apps/angular-ai-devtools/src/app/panel-demo.ts';
const MARKUPS_REL = 'research/raw/m070-answer-blocks.json';
const READERS_REL = 'scripts/showcase-stories-readers.mjs';

/** The constant the declaration's row list lives in, its five fields and the six-surface count. */
const DECLARATION_NAME = 'SHOWCASE_SURFACES';
const DECLARATION_FIELDS = [
  'surface',
  'component',
  'selector',
  'source',
  'story',
];
const EXPECTED_SURFACES = 6;

/** The answer arg every surface is driven with and the recorded facts the six surfaces map to. */
const ANSWER_KEY = 'answer';
const FACT_KINDS = ['cycle', 'diPath', 'error', 'graph', 'finding'];

/** The answer the recorded answer suite drives every surface with, and the named facts beneath. */
const RECORDED_ANSWER = 'The answer the record was taken with.';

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

// --------------------------------------------------------------- scanning ----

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
 * arrow type in a declaration is not mistaken for the assignment.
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
 * The top-level comma-separated spans between two offsets. Literal contents are blanked in `code`,
 * so a comma inside a string is not a separator.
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
 * One quoted string read out of the original text at the offset a masked scan named. The exact
 * code points between the quotes are the value; nothing is trimmed, folded or normalised.
 * @param {string} text
 * @param {number} offset
 * @param {string} name
 * @returns {string}
 */
function readQuotedAt(text, offset, name) {
  const start = skipSpace(text, offset);
  const quote = text[start];
  if (quote !== "'" && quote !== '"') {
    throw new Error(
      `${name}: expected a quoted string at offset ${String(start)}, found ${JSON.stringify(text.slice(start, start + 32))}`,
    );
  }
  let out = '';
  let i = start + 1;
  while (i < text.length) {
    const c = text[i];
    if (c === '\\') {
      const esc = text[i + 1];
      i += 2;
      if (esc === 'n') out += '\n';
      else if (esc === 't') out += '\t';
      else if (esc === 'r') out += '\r';
      else if (esc === 'b') out += '\b';
      else if (esc === 'f') out += '\f';
      else if (esc === 'v') out += '\v';
      else if (esc === '0') out += '\0';
      else if (esc === 'u') {
        const hex = text.slice(i, i + 4);
        if (/^[0-9a-fA-F]{4}$/.test(hex)) {
          out += String.fromCharCode(parseInt(hex, 16));
          i += 4;
        } else {
          out += 'u';
        }
      } else if (esc === 'x') {
        const hex = text.slice(i, i + 2);
        if (/^[0-9a-fA-F]{2}$/.test(hex)) {
          out += String.fromCharCode(parseInt(hex, 16));
          i += 2;
        } else {
          out += 'x';
        }
      } else if (esc === '\n') {
        // a line continuation carries nothing
      } else {
        out += esc ?? '';
      }
      continue;
    }
    if (c === quote) return out;
    if (c === '\n') {
      throw new Error(
        `${name}: unterminated string literal at offset ${String(start)}`,
      );
    }
    out += c;
    i += 1;
  }
  throw new Error(
    `${name}: unterminated string literal at offset ${String(start)}`,
  );
}

// --------------------------------------------------- the declaration reader ----

/**
 * `readShowcaseDeclaration(declarationText)` -> one row per `SHOWCASE_SURFACES` entry in the
 * declaration's own order, each the five string fields it carries verbatim. The declaration is
 * located in masked code, so a row quoted inside a comment or a string literal is a citation
 * rather than a declaration; a declaration carrying zero rows is refused naming the emptiness.
 *
 * @param {string} declarationText
 * @returns {Array<Record<string, string>>}
 */
function readShowcaseDeclaration(declarationText) {
  const name = 'readShowcaseDeclaration(declarationText)';
  if (typeof declarationText !== 'string') {
    throw new TypeError(
      `${name}: expected the text to read as a string, got ${typeof declarationText}`,
    );
  }
  const code = maskStringLiterals(declarationText);
  if (code.trim() === '') {
    throw new Error(
      `${name}: empty or comment-only search space - the reader refuses to pass over nothing`,
    );
  }
  const matches = [
    ...code.matchAll(new RegExp(`\\bconst\\s+${DECLARATION_NAME}\\b`, 'g')),
  ];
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
  /** @type {Array<Record<string, string>>} */
  const rows = [];
  for (const span of splitMembers(code, open + 1, close)) {
    if (code.slice(span.start, span.end).trim() === '') continue;
    const braceAt = code.indexOf('{', span.start);
    if (braceAt < 0 || braceAt >= span.end) {
      throw new Error(
        `${name}: ${DECLARATION_NAME} carries an entry at offset ${String(span.start)} that is not an object literal, so its row cannot be read`,
      );
    }
    const braceClose = matchingBracket(code, braceAt);
    /** @type {Record<string, string>} */
    const row = {};
    for (const part of splitMembers(code, braceAt + 1, braceClose)) {
      const start = skipSpace(code, part.start);
      if (start >= part.end) continue;
      const keyMatch = /^([A-Za-z_$][\w$]*)\s*:/.exec(
        code.slice(start, part.end),
      );
      if (keyMatch === null) {
        throw new Error(
          `${name}: ${DECLARATION_NAME} row ${String(rows.length + 1)} carries a member at offset ${String(start)} that names no field`,
        );
      }
      const key = keyMatch[1] ?? '';
      const colon = start + keyMatch[0].length - 1;
      row[key] = readQuotedAt(declarationText, colon + 1, name);
    }
    for (const field of DECLARATION_FIELDS) {
      if (typeof row[field] !== 'string' || row[field] === '') {
        throw new Error(
          `${name}: ${DECLARATION_NAME} row ${String(rows.length + 1)} carries no ${field} string (read ${JSON.stringify(row[field])})`,
        );
      }
    }
    rows.push(row);
  }
  if (rows.length === 0) {
    throw new Error(
      `${DECLARATION_NAME} declares zero rows: the declaration carries no row, and an empty inventory is refused rather than walked`,
    );
  }
  return rows;
}

// ---------------------------------------------------- the exact comparison ----

/**
 * The HTML an HTML-interpreting comparison would read out of a string: tags stripped and numeric
 * and named entities decoded. It exists only to prove that the exact comparison refuses a near-miss
 * such a lenient rule would have accepted.
 * @param {string} text
 * @returns {string}
 */
function interpretHtml(text) {
  return text
    .replace(/<[^>]*>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}

/**
 * The scalar rules each comparison applies: the exact code-point rule the suite ships, and the
 * five loosened rules a mutant comparison would use — each exists only so a near-miss passing the
 * loosened rule while the exact rule refuses it is a proved fact rather than a sentence.
 * @type {Record<string, (left: any, right: any) => boolean>}
 */
const COMPARATORS = {
  exact: (left, right) => typeof left === typeof right && left === right,
  trim: (left, right) =>
    typeof left === typeof right &&
    (typeof left === 'string' ? left.trim() === right.trim() : left === right),
  fold: (left, right) =>
    typeof left === typeof right &&
    (typeof left === 'string'
      ? left.toLowerCase() === right.toLowerCase()
      : left === right),
  normalise: (left, right) =>
    typeof left === typeof right &&
    (typeof left === 'string'
      ? left.normalize('NFKC') === right.normalize('NFKC')
      : left === right),
  html: (left, right) =>
    typeof left === typeof right &&
    (typeof left === 'string'
      ? interpretHtml(left) === interpretHtml(right)
      : left === right),
  coerce: (left, right) => String(left) === String(right),
};

/**
 * The first field of `left` and `right` that differs under one scalar rule, named by its trail
 * with both values, or the empty string when they carry the same value.
 * @param {(left: any, right: any) => boolean} same
 * @param {any} left
 * @param {any} right
 * @param {string} [trail]
 * @returns {string}
 */
function differenceWith(same, left, right, trail = '') {
  const bothObjects =
    left !== null &&
    right !== null &&
    typeof left === 'object' &&
    typeof right === 'object';
  if (!bothObjects || Array.isArray(left) !== Array.isArray(right)) {
    if (!same(left, right)) {
      return `${trail || 'value'}: recorded ${JSON.stringify(left)}, declared ${JSON.stringify(right)}`;
    }
    return '';
  }
  if (Array.isArray(left)) {
    const length = Math.max(left.length, right.length);
    for (let i = 0; i < length; i += 1) {
      const moved = differenceWith(
        same,
        left[i],
        right[i],
        `${trail}[${String(i)}]`,
      );
      if (moved !== '') return moved;
    }
    return '';
  }
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const key of keys) {
    const moved = differenceWith(
      same,
      left[key],
      right[key],
      trail === '' ? key : `${trail}.${key}`,
    );
    if (moved !== '') return moved;
  }
  return '';
}

/**
 * The first field the recorded value and the declared value differ in, compared as exact code
 * points: quotes, whitespace, markup, non-ASCII and punctuation stay as written.
 * @param {any} left
 * @param {any} right
 * @param {string} [trail]
 * @returns {string}
 */
function exactDifference(left, right, trail = '') {
  return differenceWith(COMPARATORS.exact, left, right, trail);
}

// ----------------------------------------------------- the data-boundary rules ----

/** @param {any} value @returns {boolean} */
function isEmptyFact(value) {
  if (value === undefined || value === null || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * Every markup string the markups record holds, so a declared value borrowed from a record holding
 * markups rather than facts is named as that record's and not mistaken for a recorded fact.
 * @param {string} markupsText
 * @returns {string[]}
 */
function markupValues(markupsText) {
  if (typeof markupsText !== 'string') {
    throw new TypeError(
      `markupValues(markupsText): expected the record text as a string, got ${typeof markupsText}`,
    );
  }
  if (markupsText.trim() === '') {
    throw new Error(
      `${MARKUPS_REL}: empty search space - the markups record carries no markup to read`,
    );
  }
  const parsed = JSON.parse(markupsText);
  /** @type {string[]} */
  const values = [];
  /** @param {any} node @returns {void} */
  const walk = (node) => {
    if (typeof node === 'string') {
      if (node.includes('<') && node.includes('>')) values.push(node);
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (node !== null && typeof node === 'object') {
      for (const value of Object.values(node)) walk(value);
    }
  };
  walk(parsed);
  if (values.length === 0) {
    throw new Error(
      `${MARKUPS_REL}: the markups record holds no markup string, so no markup-fact boundary can be read`,
    );
  }
  return values;
}

/**
 * The surfaces other than `surface` whose own recorded fact is the declared value verbatim: the
 * fact the story borrowed when it did not declare its own.
 * @param {any} value
 * @param {{ recorded: any, measured: Array<Record<string, any>>, surface: string }} context
 * @returns {Array<{ surface: string, fact: string }>}
 */
function borrowedSurfaceFacts(value, context) {
  /** @type {Array<{ surface: string, fact: string }>} */
  const found = [];
  for (const row of context.measured) {
    if (row.surface === context.surface) continue;
    if (!FACT_KINDS.includes(String(row.fact))) continue;
    const fact = context.recorded[row.fact];
    if (isEmptyFact(fact)) continue;
    if (exactDifference(fact, value, String(row.fact)) === '') {
      found.push({ surface: String(row.surface), fact: String(row.fact) });
    }
  }
  return found;
}

/**
 * The note naming where a mismatching declared value came from when it is another surface's
 * recorded fact or a markup from the markups record, or the empty string otherwise.
 * @param {any} value
 * @param {{ recorded: any, measured: Array<Record<string, any>>, surface: string, markupsList: string[] }} context
 * @returns {string}
 */
function carryNote(value, context) {
  const borrowed = borrowedSurfaceFacts(value, context);
  if (borrowed.length > 0) {
    const kinds = [...new Set(borrowed.map((entry) => entry.fact))].join(', ');
    const surfaces = borrowed.map((entry) => entry.surface).join(', ');
    return ` - the value carries the recorded ${kinds} fact of ${surfaces}, borrowed from another surface's suite`;
  }
  if (typeof value === 'string' && context.markupsList.includes(value)) {
    return ` - the value is a markup from ${MARKUPS_REL}, a record holding markups rather than facts`;
  }
  return '';
}

/**
 * The note naming what an arg that is neither the answer nor the surface's own recorded fact
 * carries, when it is a `FACTS` key, another surface's recorded fact or a markup from the markups
 * record.
 * @param {string} key
 * @param {any} value
 * @param {{ recorded: any, measured: Array<Record<string, any>>, surface: string, markupsList: string[], factsKeys: string[] }} context
 * @returns {string}
 */
function extraArgNote(key, value, context) {
  /** @type {string[]} */
  const notes = [];
  if (context.factsKeys.includes(key)) {
    notes.push(
      `the arg ${JSON.stringify(key)} is a panel-demo.ts FACTS key, and FACTS names none of the six surfaces, so no fact may come from it`,
    );
  }
  const borrowed = borrowedSurfaceFacts(value, context);
  if (borrowed.length > 0) {
    const kinds = [...new Set(borrowed.map((entry) => entry.fact))].join(', ');
    const surfaces = borrowed.map((entry) => entry.surface).join(', ');
    notes.push(
      `the arg ${JSON.stringify(key)} carries the recorded ${kinds} fact of ${surfaces} - a fact borrowed from another surface's suite`,
    );
  }
  if (typeof value === 'string' && context.markupsList.includes(value)) {
    notes.push(
      `the arg ${JSON.stringify(key)} carries a markup from ${MARKUPS_REL}, a record holding markups rather than facts`,
    );
  }
  return notes.join('; ');
}

// ------------------------------------------------------------- the verdict ----

/**
 * `verifyShowcaseData(inputs, options)` -> `{ rows, facts, answer }`: reads the recorded facts from
 * the surface suite's own text and each showcase story's declared data from its own `args`
 * declaration, and refuses anything but the surface's own recorded answer and fact. `options.compare`
 * is the field difference rule applied (`exactDifference` by default; a loosened rule exists only
 * to prove that the exact rule is what refuses a near-miss). Every row objects the caller hands in
 * through `declarationRows`, `measuredRows` and `recorded` is read and never written.
 *
 * @param {Record<string, any>} inputs
 * @param {{ compare?: (left: any, right: any, trail?: string) => string }} [options]
 * @returns {{ rows: Array<Record<string, any>>, facts: any, answer: string }}
 */
function verifyShowcaseData(inputs, options = {}) {
  const compare = options.compare ?? exactDifference;
  if (inputs === null || typeof inputs !== 'object' || Array.isArray(inputs)) {
    throw new TypeError(
      'verifyShowcaseData(inputs): expected an object carrying the texts to read',
    );
  }
  const declarationRows =
    inputs.declarationRows ?? readShowcaseDeclaration(inputs.declaration);
  const measured =
    inputs.measuredRows ?? readSurfaceSpec(inputs.spec, inputs.routes).rows;
  const recorded =
    inputs.recorded ?? readRecordedFacts(inputs.spec, inputs.demo);
  const stories = inputs.stories;
  if (
    stories === null ||
    typeof stories !== 'object' ||
    Array.isArray(stories)
  ) {
    throw new TypeError(
      `verifyShowcaseData(inputs): inputs.stories must map each story path to its text, got ${JSON.stringify(stories)}`,
    );
  }
  const markupsList = markupValues(inputs.markups);
  const factsBlock = recorded.facts;

  if (typeof recorded.answer !== 'string' || recorded.answer === '') {
    throw new Error(
      `the surface suite ${SPEC_REL} records no answer: the ANSWER constant read ${JSON.stringify(recorded.answer)}, and a surface suite whose recorded fact cannot be found is refused by name rather than compared against an empty string`,
    );
  }
  if (
    factsBlock === null ||
    typeof factsBlock !== 'object' ||
    factsBlock.count === 0
  ) {
    throw new Error(
      `panel-demo.ts FACTS carries no key: read ${JSON.stringify(factsBlock)}`,
    );
  }
  if (factsBlock.namedCount !== 0) {
    throw new Error(
      `panel-demo.ts FACTS names ${String(factsBlock.namedCount)} of the six surfaces (${factsBlock.namedSurfaces.join(', ')}), where it must name none, so no fact may come from it`,
    );
  }
  if (measured.length === 0) {
    throw new Error(
      `the surface suite ${SPEC_REL} declares zero surfaces, so no recorded fact can be compared`,
    );
  }

  /** @type {Array<Record<string, any>>} */
  const rows = [];
  for (const specRow of measured) {
    const where = `the showcase surface ${JSON.stringify(specRow.surface)}`;
    const declRow = declarationRows.find(
      (row) => row.surface === specRow.surface,
    );
    if (declRow === undefined) {
      throw new Error(
        `${where} has no row in ${DECL_REL}, so its story and declared data cannot be read`,
      );
    }
    const storyPath = String(declRow.story);
    const storyText = Object.prototype.hasOwnProperty.call(stories, storyPath)
      ? stories[storyPath]
      : undefined;
    const factKind = String(specRow.fact);
    if (!FACT_KINDS.includes(factKind)) {
      throw new Error(
        `${where}: the surface suite reaches the fact ${JSON.stringify(factKind)} for ${storyPath}, which is no recorded fact this suite knows`,
      );
    }
    const expected = recorded[factKind];
    if (isEmptyFact(expected)) {
      throw new Error(
        `the surface suite ${SPEC_REL} records no ${factKind} fact for ${String(specRow.surface)}: read ${JSON.stringify(expected)}, and a recorded fact that cannot be found is refused by name rather than compared against an empty string`,
      );
    }
    if (typeof storyText !== 'string' || storyText.trim() === '') {
      throw new Error(
        `the showcase story ${storyPath} (surface ${String(specRow.surface)}) is absent or empty in the tree, so its declared data is missing: the missing fact is the answer and the ${factKind} recorded fact`,
      );
    }
    const story = readStory(storyText);
    const args = story.args;
    if (args === null || typeof args !== 'object') {
      throw new Error(
        `the showcase story ${storyPath} (surface ${String(specRow.surface)}) declares no args object, so its declared data is absent: the missing fact is the answer and the ${factKind} recorded fact`,
      );
    }
    const argKeys = Object.keys(args);
    if (argKeys.length === 0) {
      throw new Error(
        `the showcase story ${storyPath} (surface ${String(specRow.surface)}) declares an empty args object, so its declared data is absent: the missing fact is the answer and the ${factKind} recorded fact`,
      );
    }
    const context = {
      recorded,
      measured,
      surface: String(specRow.surface),
      markupsList,
      factsKeys: factsBlock.keys,
    };
    const hasOwn = (key) =>
      Object.prototype.hasOwnProperty.call(/** @type {any} */ (args), key);
    const extraKeys = argKeys.filter(
      (key) => key !== ANSWER_KEY && key !== factKind,
    );

    if (
      !hasOwn(ANSWER_KEY) ||
      args[ANSWER_KEY] === undefined ||
      args[ANSWER_KEY] === null ||
      args[ANSWER_KEY] === ''
    ) {
      const notes = extraKeys
        .map((key) => extraArgNote(key, args[key], context))
        .filter((note) => note !== '');
      throw new Error(
        `the showcase story ${storyPath} (surface ${String(specRow.surface)}) declares no answer arg, so the recorded answer is missing: recorded ${JSON.stringify(recorded.answer)}${extraKeys.length > 0 ? `; it declares the arg(s) ${extraKeys.map((key) => JSON.stringify(key)).join(', ')} instead` : ''}${notes.length > 0 ? `: ${notes.join('; ')}` : ''}`,
      );
    }

    if (
      !hasOwn(factKind) ||
      args[factKind] === undefined ||
      args[factKind] === null
    ) {
      const notes = extraKeys
        .map((key) => extraArgNote(key, args[key], context))
        .filter((note) => note !== '');
      throw new Error(
        `the showcase story ${storyPath} (surface ${String(specRow.surface)}) declares no ${factKind} arg, so the recorded fact ${factKind} the surface's own suite drives it with is missing${extraKeys.length > 0 ? `; it declares the arg(s) ${extraKeys.map((key) => JSON.stringify(key)).join(', ')} instead${notes.length > 0 ? `: ${notes.join('; ')}` : ''}` : ''}`,
      );
    }
    if (args[factKind] === '') {
      throw new Error(
        `the showcase story ${storyPath} (surface ${String(specRow.surface)}) declares an empty ${factKind} arg, so the recorded fact ${factKind} the surface's own suite drives it with is missing: recorded ${JSON.stringify(expected)}`,
      );
    }
    if (extraKeys.length > 0) {
      const notes = extraKeys
        .map((key) => extraArgNote(key, args[key], context))
        .filter((note) => note !== '');
      throw new Error(
        `the showcase story ${storyPath} (surface ${String(specRow.surface)}) declares the arg(s) ${extraKeys.map((key) => JSON.stringify(key)).join(', ')} beside the answer and its own recorded fact ${factKind}, where only the answer and the surface's own recorded fact may be declared${notes.length > 0 ? `; ${notes.join('; ')}` : ''}`,
      );
    }

    const factMoved = compare(expected, args[factKind], factKind);
    if (factMoved !== '') {
      const note = carryNote(args[factKind], context);
      throw new Error(
        `the showcase story ${storyPath} (surface ${String(specRow.surface)}) declares the ${factKind} fact ${JSON.stringify(args[factKind])} where the recorded ${factKind} fact its own surface's suite drives it with is ${JSON.stringify(expected)}${note}: ${factMoved}`,
      );
    }
    const answerMoved = compare(recorded.answer, args[ANSWER_KEY], ANSWER_KEY);
    if (answerMoved !== '') {
      const note = carryNote(args[ANSWER_KEY], context);
      throw new Error(
        `the showcase story ${storyPath} (surface ${String(specRow.surface)}) declares the answer ${JSON.stringify(args[ANSWER_KEY])} where the recorded answer is ${JSON.stringify(recorded.answer)}${note}: ${answerMoved}`,
      );
    }

    for (const variant of story.variants) {
      if (variant.args === null || typeof variant.args !== 'object') continue;
      for (const [key, value] of Object.entries(variant.args)) {
        const inVariant = `the showcase story ${storyPath} (surface ${String(specRow.surface)}) variant ${JSON.stringify(variant.name)}`;
        if (key !== ANSWER_KEY && key !== factKind) {
          const extra = extraArgNote(key, value, context);
          throw new Error(
            `${inVariant} declares the arg ${JSON.stringify(key)} beside the answer and its own recorded fact ${factKind}, where only the answer and the surface's own recorded fact may be declared${extra !== '' ? `; ${extra}` : ''}`,
          );
        }
        const expectedValue = key === ANSWER_KEY ? recorded.answer : expected;
        const moved = compare(expectedValue, value, key);
        if (moved !== '') {
          const note = carryNote(value, context);
          throw new Error(
            `${inVariant} declares the ${key} ${JSON.stringify(value)} where the recorded ${key} is ${JSON.stringify(expectedValue)}${note}: ${moved}`,
          );
        }
      }
    }

    rows.push({
      surface: String(specRow.surface),
      selector: String(specRow.selector),
      component: String(specRow.component),
      source: String(specRow.file),
      story: storyPath,
      fact: factKind,
      answer: args[ANSWER_KEY],
      declaredFact: args[factKind],
      variants: story.variants.map((variant) => ({
        name: variant.name,
        args: variant.args,
      })),
    });
  }
  return { rows, facts: recorded, answer: recorded.answer };
}

// ----------------------------------------------------- the reading helpers ----

/**
 * The first field `left` and `right` differ in, naming each side by the label handed in — the
 * two-readings proof's own comparison, so a moved field is named with the reading it moved in.
 * @param {any} left
 * @param {any} right
 * @param {string} leftLabel
 * @param {string} rightLabel
 * @param {string} [trail]
 * @returns {string}
 */
function differenceLabelled(left, right, leftLabel, rightLabel, trail = '') {
  const bothObjects =
    left !== null &&
    right !== null &&
    typeof left === 'object' &&
    typeof right === 'object';
  if (!bothObjects || Array.isArray(left) !== Array.isArray(right)) {
    if (!COMPARATORS.exact(left, right)) {
      return `${trail || 'value'}: ${leftLabel} ${JSON.stringify(left)}, ${rightLabel} ${JSON.stringify(right)}`;
    }
    return '';
  }
  if (Array.isArray(left)) {
    const length = Math.max(left.length, right.length);
    for (let i = 0; i < length; i += 1) {
      const moved = differenceLabelled(
        left[i],
        right[i],
        leftLabel,
        rightLabel,
        `${trail}[${String(i)}]`,
      );
      if (moved !== '') return moved;
    }
    return '';
  }
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const key of keys) {
    const moved = differenceLabelled(
      left[key],
      right[key],
      leftLabel,
      rightLabel,
      trail === '' ? key : `${trail}.${key}`,
    );
    if (moved !== '') return moved;
  }
  return '';
}

/**
 * Two readings of the same texts must answer deep-equal rows and facts in the same order; a
 * reading that moves a field on the second call reddens naming the field and the second reading.
 * @template T
 * @param {() => T} read
 * @returns {T}
 */
function twoReadings(read) {
  const first = read();
  const second = read();
  const moved = differenceLabelled(
    first,
    second,
    'the first reading',
    'the second reading',
  );
  if (moved !== '') {
    throw new Error(
      `the second reading moved ${moved}: two readings of the same texts must answer deep-equal rows and facts in the same order`,
    );
  }
  return first;
}

/** @param {any} value @returns {any} */
function snapshotOf(value) {
  return JSON.parse(JSON.stringify(value));
}

/**
 * A reading writes nothing into the declaration, the story texts, the suite text or the row
 * objects it is handed; a reader that writes into its input reddens naming the field and the
 * second reading.
 * @template T
 * @param {any} handed
 * @param {() => T} read
 * @returns {T}
 */
function readingWritesNothing(handed, read) {
  const before = snapshotOf(handed);
  const first = twoReadings(read);
  const after = snapshotOf(handed);
  const moved = differenceLabelled(
    before,
    after,
    'the reading started with',
    'the second reading reads',
    'inputs',
  );
  if (moved !== '') {
    throw new Error(
      `the reading wrote into what it was handed: ${moved}; the second reading reads the moved input`,
    );
  }
  return first;
}

/** @param {any} value @returns {any} */
function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

// ------------------------------------------------------ mutant construction ----

/**
 * One synthetic story text built from an args object so a mutant is applied to an in-memory copy
 * of the story's declared data rather than to the tree.
 * @param {{ surface: string, component: string, args: Record<string, any> }} story
 * @returns {string}
 */
function storyFromArgs(story) {
  return [
    `// story: synthetic/${story.surface}.stories.ts`,
    `import { ${story.component} } from '../app/${story.surface}.component';`,
    `export default {`,
    `  title: 'Panel Showcase/${story.surface}',`,
    `  component: ${story.component},`,
    `  args: ${JSON.stringify(story.args, null, 2)},`,
    `};`,
    ``,
    `export const Default = { args: {} };`,
    ``,
  ].join('\n');
}

/**
 * One synthetic story text whose default export declares no `args` object at all.
 * @param {{ surface: string, component: string }} story
 * @returns {string}
 */
function storyWithoutArgs(story) {
  return [
    `// story: synthetic/${story.surface}.stories.ts`,
    `import { ${story.component} } from '../app/${story.surface}.component';`,
    `export default {`,
    `  title: 'Panel Showcase/${story.surface}',`,
    `  component: ${story.component},`,
    `};`,
    ``,
    `export const Default = { args: {} };`,
    ``,
  ].join('\n');
}

/**
 * The text of the story for `surface` with its parsed `args` mutated in memory: the real story's
 * declared data is cloned, handed to `mutate` and written into a synthetic story text, so the tree
 * is never written.
 * @param {any} texts
 * @param {string} surface
 * @param {(args: Record<string, any>) => void} mutate
 * @returns {{ storyPath: string, surface: string, text: string, args: Record<string, any> }}
 */
function mutatedStory(texts, surface, mutate) {
  const declRow = texts.declarationRows.find((row) => row.surface === surface);
  assert.ok(
    declRow !== undefined,
    `the declaration carries no row for the surface ${surface}`,
  );
  const storyPath = String(declRow.story);
  const real = readStory(texts.stories[storyPath]);
  assert.notEqual(
    real.args,
    null,
    `the real story ${storyPath} must declare args`,
  );
  const args = snapshotOf(real.args);
  mutate(args);
  return {
    storyPath,
    surface,
    text: storyFromArgs({
      surface: String(declRow.surface),
      component: String(declRow.component),
      args,
    }),
    args,
  };
}

/**
 * The message one verify call throws over the handed inputs, or the empty string when it passes.
 * @param {any} inputs
 * @param {{ compare?: (left: any, right: any, trail?: string) => string }} [options]
 * @returns {string}
 */
function refusalOf(inputs, options) {
  try {
    verifyShowcaseData(inputs, options);
    return '';
  } catch (error) {
    return /** @type {Error} */ (error).message;
  }
}

// ----------------------------------------------------------- the real readings ----

/** @type {ReturnType<typeof realTexts> | null} */
let REAL = null;

/**
 * The committed texts this suite reads, read once: the declaration, the surface suite, the route
 * table, the panel demo, the markups record and each declared story.
 */
function realTexts() {
  if (REAL !== null) return REAL;
  const declaration = readReal(DECL_REL);
  const spec = readReal(SPEC_REL);
  const routes = readReal(ROUTES_REL);
  const demo = readReal(DEMO_REL);
  const markups = readReal(MARKUPS_REL);
  const declarationRows = readShowcaseDeclaration(declaration);
  /** @type {Record<string, string>} */
  const stories = {};
  for (const row of declarationRows) {
    stories[String(row.story)] = readReal(String(row.story));
  }
  REAL = {
    declaration,
    spec,
    routes,
    demo,
    markups,
    declarationRows,
    stories,
    markupsList: markupValues(markups),
  };
  return REAL;
}

/**
 * The committed texts alone, without the derived rows: the reading derives every row from these
 * texts so a mutant of one text is read rather than shadowed by a row already read.
 * @param {any} texts
 * @returns {{ declaration: string, spec: string, routes: string, demo: string, markups: string, stories: Record<string, string> }}
 */
function textInputs(texts) {
  return {
    declaration: texts.declaration,
    spec: texts.spec,
    routes: texts.routes,
    demo: texts.demo,
    markups: texts.markups,
    stories: texts.stories,
  };
}

// ------------------------------------------------------------------- the suite ----

test('the surface suite records the named answer and per-surface facts each showcase story must carry', (t) => {
  const texts = realTexts();
  const measured = readSurfaceSpec(texts.spec, texts.routes).rows;
  const recorded = readRecordedFacts(texts.spec, texts.demo);

  assert.equal(
    measured.length,
    EXPECTED_SURFACES,
    `the surface suite must declare the six measured surfaces and carries ${String(measured.length)}`,
  );
  assert.deepEqual(
    measured.map((row) => [row.surface, row.fact]),
    [
      ['n1-update-cause', 'cycle'],
      ['n2-signal-provenance', 'cycle'],
      ['n3-di-doctor', 'diPath'],
      ['error-explainer', 'error'],
      ['interop', 'graph'],
      ['stale-view', 'finding'],
    ],
    'each surface must map to its own recorded fact: the AppCounter cycle for n1 and n2, the CartComponent DI path for n3, the NG0100 error for error-explainer, the node-1 graph for interop and the cart/total finding for stale-view',
  );

  assert.equal(
    recorded.answer,
    RECORDED_ANSWER,
    'the recorded answer every surface is driven with must be the answer the record was taken with',
  );
  assert.deepEqual(
    recorded.cycle,
    {
      cycleId: 1,
      startedAt: 0,
      trigger: { kind: 'output', listenerName: 'click' },
      checks: [
        {
          componentName: 'AppCounter',
          className: 'AppCounter',
          changeDetection: 0,
          graph: {
            nodes: [
              { id: 1, kind: 'template', label: 'AppCounter template' },
              { id: 2, kind: 'signal', label: 'count' },
            ],
            edges: [{ consumer: 1, producer: 2 }],
          },
          changedNodeIds: ['2'],
        },
      ],
    },
    'the recorded cycle must be the AppCounter change-detection cycle the n1 and n2 drives use',
  );
  assert.deepEqual(
    recorded.diPath,
    {
      component: 'CartComponent',
      path: [
        {
          id: 0,
          metadata: { source: 'ElementInjector', type: 'element' },
          providers: [
            { token: 'CartService', isViewProvider: false, provider: null },
          ],
        },
        {
          id: 1,
          metadata: { source: 'EnvironmentInjector', type: 'environment' },
          providers: [],
        },
      ],
      available: true,
    },
    'the recorded DI path must be the CartComponent path the n3 drive uses',
  );
  assert.deepEqual(
    recorded.error,
    {
      code: 'NG0100',
      message: 'expression changed after it was checked',
      component: 'CartComponent',
      timestamp: 1,
    },
    'the recorded error must be the captured NG0100 error the error-explainer drive uses',
  );
  assert.deepEqual(
    recorded.graph,
    { nodes: [{ id: 'node-1', label: 'toSignal.source' }], edges: [] },
    'the recorded graph must be the node-1/toSignal.source graph the interop drive uses',
  );
  assert.deepEqual(
    recorded.finding,
    {
      nodeLabel: 'cart',
      field: 'total',
      component: 'CartComponent',
      pattern: 'direct write in subscribe callback',
    },
    'the recorded finding must be the cart/total finding the stale-view drive uses',
  );
  assert.equal(
    recorded.facts.namedCount,
    0,
    `panel-demo.ts FACTS must name none of the six surfaces, and it names ${String(recorded.facts.namedCount)}`,
  );
  assert.ok(
    recorded.facts.count > 0,
    'panel-demo.ts FACTS must carry at least one key so the boundary is not read over nothing',
  );
  t.diagnostic(
    `answer ${JSON.stringify(recorded.answer)}; cycle AppCounter x2; diPath CartComponent; error NG0100; graph node-1/toSignal.source; finding cart/total; FACTS ${String(recorded.facts.count)} key(s) naming ${String(recorded.facts.namedCount)} of the six surfaces`,
  );
});

test('each showcase story declares the recorded answer and its own surface recorded fact, value for value, in the suite own surface order', (t) => {
  const texts = realTexts();
  const measured = readSurfaceSpec(texts.spec, texts.routes).rows;
  const { rows, facts, answer } = verifyShowcaseData(textInputs(texts));
  assert.equal(
    rows.length,
    EXPECTED_SURFACES,
    `the reading must answer the six surfaces and answered ${String(rows.length)}`,
  );
  assert.deepEqual(
    rows.map((row) => row.surface),
    measured.map((row) => row.surface),
    'the reading must answer the surfaces in the surface suite own order',
  );
  for (const row of rows) {
    const expected = facts[row.fact];
    assert.equal(
      row.answer,
      answer,
      `${row.story} (${row.surface}) must declare the recorded answer verbatim`,
    );
    assert.equal(
      exactDifference(expected, row.declaredFact, row.fact),
      '',
      `${row.story} (${row.surface}) must declare the recorded ${row.fact} fact verbatim`,
    );
    t.diagnostic(
      `${row.story}: ${row.surface} -> ${row.fact} ${JSON.stringify(row.declaredFact)} beside answer ${JSON.stringify(row.answer)}`,
    );
  }
  t.diagnostic(
    `recorded answer read from ${SPEC_REL}: ${JSON.stringify(answer)}`,
  );
});

test('E6: a story that inlines different data reddens naming both the story and the recorded fact it changed', (t) => {
  const texts = realTexts();
  const recorded = readRecordedFacts(texts.spec, texts.demo);

  /** @type {Array<{ surface: string, field: string, mutate: (args: Record<string, any>) => void }>} */
  const cases = [
    {
      surface: 'n1-update-cause',
      field: 'cycle.cycleId',
      mutate: (args) => {
        args.cycle.cycleId = 2;
      },
    },
    {
      surface: 'n2-signal-provenance',
      field: 'cycle.startedAt',
      mutate: (args) => {
        args.cycle.startedAt = 7;
      },
    },
    {
      surface: 'n3-di-doctor',
      field: 'diPath.available',
      mutate: (args) => {
        args.diPath.available = false;
      },
    },
    {
      surface: 'error-explainer',
      field: 'error.code',
      mutate: (args) => {
        args.error.code = 'NG0101';
      },
    },
    {
      surface: 'interop',
      field: 'graph.nodes[0].label',
      mutate: (args) => {
        args.graph.nodes[0].label = 'toSignal.sink';
      },
    },
    {
      surface: 'stale-view',
      field: 'finding.field',
      mutate: (args) => {
        args.finding.field = 'subtotal';
      },
    },
    {
      surface: 'n1-update-cause',
      field: 'answer',
      mutate: (args) => {
        args.answer = `${recorded.answer} `;
      },
    },
  ];

  for (const { surface, field, mutate } of cases) {
    const mutant = mutatedStory(texts, surface, mutate);
    const message = refusalOf({
      ...textInputs(texts),
      stories: { ...texts.stories, [mutant.storyPath]: mutant.text },
    });
    assert.notEqual(
      message,
      '',
      `a story inlining different data at ${field} for ${surface} must redden`,
    );
    assert.ok(
      message.includes(mutant.storyPath),
      `the refusal must name the story ${mutant.storyPath}; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    assert.ok(
      message.includes(surface),
      `the refusal must name the surface ${surface}; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    assert.ok(
      message.includes(field),
      `the refusal must name the recorded fact field ${field} it changed; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    const declared = field.split('.').reduce(
      (value, part) =>
        part.includes('[')
          ? part
              .replace(/\]$/, '')
              .split('[')
              .reduce((inner, step) => inner?.[step], value)
          : value?.[part],
      mutant.args,
    );
    assert.ok(
      message.includes(JSON.stringify(declared)),
      `the refusal must name the value the story declared; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    t.diagnostic(
      `${surface} ${field}: ${message.split('\n')[0].slice(0, 220)}`,
    );
  }

  // One mutant applied to the real committed story text, not a synthesized one: the n1 story's
  // cycle inlines a different cycleId in its own declaration.
  const n1Row = texts.declarationRows.find(
    (row) => row.surface === 'n1-update-cause',
  );
  assert.ok(n1Row !== undefined, 'the declaration carries the n1 row');
  const realText = texts.stories[String(n1Row.story)];
  const moved = realText.replace('cycleId: 1', 'cycleId: 3');
  assert.notEqual(
    moved,
    realText,
    'the in-place cycle mutant must move the story text',
  );
  const inPlaceMessage = refusalOf({
    ...textInputs(texts),
    stories: { ...texts.stories, [String(n1Row.story)]: moved },
  });
  assert.ok(
    inPlaceMessage.includes(String(n1Row.story)) &&
      inPlaceMessage.includes('cycle.cycleId') &&
      inPlaceMessage.includes('3'),
    `the in-place mutant must redden naming the story and cycle.cycleId; it produced ${JSON.stringify(inPlaceMessage.slice(0, 300))}`,
  );
  t.diagnostic(
    `in-place cycleId mutant: ${inPlaceMessage.split('\n')[0].slice(0, 220)}`,
  );
});

test('E7: a fact borrowed from another surface, from FACTS or from a markups record reddens naming the story and the surface whose fact it borrowed', (t) => {
  const texts = realTexts();
  const recorded = readRecordedFacts(texts.spec, texts.demo);

  // (a) n3 declares the recorded cycle (n1/n2's own fact) in place of its own diPath.
  const borrowCycle = mutatedStory(texts, 'n3-di-doctor', (args) => {
    delete args.diPath;
    args.cycle = snapshotOf(recorded.cycle);
  });
  const cycleMessage = refusalOf({
    ...textInputs(texts),
    stories: { ...texts.stories, [borrowCycle.storyPath]: borrowCycle.text },
  });
  assert.ok(
    cycleMessage.includes(borrowCycle.storyPath) &&
      cycleMessage.includes('n3-di-doctor') &&
      cycleMessage.includes('diPath') &&
      cycleMessage.includes('n1-update-cause') &&
      cycleMessage.includes('n2-signal-provenance'),
    `a borrowed cycle on n3 must redden naming the story, the missing diPath and the surfaces whose fact it borrowed; it produced ${JSON.stringify(cycleMessage.slice(0, 400))}`,
  );
  t.diagnostic(`borrowed cycle: ${cycleMessage.split('\n')[0].slice(0, 240)}`);

  // (b) n3 declares the borrowed cycle value under its own diPath key.
  const borrowValue = mutatedStory(texts, 'n3-di-doctor', (args) => {
    args.diPath = snapshotOf(recorded.cycle);
  });
  const valueMessage = refusalOf({
    ...textInputs(texts),
    stories: { ...texts.stories, [borrowValue.storyPath]: borrowValue.text },
  });
  assert.ok(
    valueMessage.includes(borrowValue.storyPath) &&
      valueMessage.includes('n3-di-doctor') &&
      valueMessage.includes('n1-update-cause') &&
      valueMessage.includes('borrowed from another surface'),
    `a borrowed fact value must redden naming the story and the surface whose fact it borrowed; it produced ${JSON.stringify(valueMessage.slice(0, 400))}`,
  );
  t.diagnostic(`borrowed value: ${valueMessage.split('\n')[0].slice(0, 240)}`);

  // (c) stale-view declares the recorded NG0100 error instead of its own finding.
  const borrowError = mutatedStory(texts, 'stale-view', (args) => {
    delete args.finding;
    args.error = snapshotOf(recorded.error);
  });
  const errorMessage = refusalOf({
    ...textInputs(texts),
    stories: { ...texts.stories, [borrowError.storyPath]: borrowError.text },
  });
  assert.ok(
    errorMessage.includes(borrowError.storyPath) &&
      errorMessage.includes('stale-view') &&
      errorMessage.includes('finding') &&
      errorMessage.includes('error-explainer'),
    `a borrowed error on stale-view must redden naming the story and the surface whose fact it borrowed; it produced ${JSON.stringify(errorMessage.slice(0, 400))}`,
  );
  t.diagnostic(`borrowed error: ${errorMessage.split('\n')[0].slice(0, 240)}`);

  // (d) an extra arg named by panel-demo.ts's FACTS, which carries no key for any of the six.
  const factsKey = String(recorded.facts.keys[0] ?? '');
  assert.notEqual(factsKey, '', 'panel-demo.ts FACTS must carry a key');
  const borrowFacts = mutatedStory(texts, 'n1-update-cause', (args) => {
    args[factsKey] = { borrowedFrom: 'panel-demo FACTS' };
  });
  const factsMessage = refusalOf({
    ...textInputs(texts),
    stories: {
      ...texts.stories,
      [borrowFacts.storyPath]: borrowFacts.text,
    },
  });
  assert.ok(
    factsMessage.includes(borrowFacts.storyPath) &&
      factsMessage.includes('n1-update-cause') &&
      factsMessage.includes(factsKey) &&
      factsMessage.includes('panel-demo.ts FACTS'),
    `a fact borrowed from panel-demo.ts FACTS must redden naming the story and the FACTS key; it produced ${JSON.stringify(factsMessage.slice(0, 400))}`,
  );
  t.diagnostic(`borrowed FACTS: ${factsMessage.split('\n')[0].slice(0, 240)}`);

  // (e) an answer borrowed from the markups record rather than a recorded fact.
  const markup = texts.markupsList[0];
  assert.ok(
    typeof markup === 'string' && markup.includes('<'),
    'the markups record must hold at least one markup string',
  );
  const borrowMarkup = mutatedStory(texts, 'error-explainer', (args) => {
    args.answer = markup;
  });
  const markupMessage = refusalOf({
    ...textInputs(texts),
    stories: {
      ...texts.stories,
      [borrowMarkup.storyPath]: borrowMarkup.text,
    },
  });
  assert.ok(
    markupMessage.includes(borrowMarkup.storyPath) &&
      markupMessage.includes('error-explainer') &&
      markupMessage.includes(MARKUPS_REL) &&
      markupMessage.includes('answer'),
    `a markup borrowed from ${MARKUPS_REL} must redden naming the story, the field and the markups record; it produced ${JSON.stringify(markupMessage.slice(0, 400))}`,
  );
  t.diagnostic(
    `borrowed markup: ${markupMessage.split('\n')[0].slice(0, 240)}`,
  );

  // No FACTS key names any of the six surfaces.
  const surfaceNames = texts.declarationRows.map((row) => String(row.surface));
  for (const surface of surfaceNames) {
    assert.ok(
      !recorded.facts.keys.includes(surface),
      `panel-demo.ts FACTS must carry no key naming the surface ${surface}`,
    );
  }
});

test('E8: a story with no declared data, an empty data object or a missing fact reddens naming the story and the missing fact', (t) => {
  const texts = realTexts();
  const n3Row = texts.declarationRows.find(
    (row) => row.surface === 'n3-di-doctor',
  );
  assert.ok(n3Row !== undefined, 'the declaration carries the n3 row');
  const n3StoryPath = String(n3Row.story);

  // (a) no args object at all.
  const noArgs = refusalOf({
    ...textInputs(texts),
    stories: {
      ...texts.stories,
      [n3StoryPath]: storyWithoutArgs({
        surface: String(n3Row.surface),
        component: String(n3Row.component),
      }),
    },
  });
  assert.ok(
    noArgs.includes(n3StoryPath) &&
      noArgs.includes('n3-di-doctor') &&
      noArgs.includes('no args object') &&
      noArgs.includes('diPath') &&
      noArgs.includes('missing'),
    `a story with no declared data must redden naming the story and the missing fact; it produced ${JSON.stringify(noArgs.slice(0, 400))}`,
  );
  t.diagnostic(`no args: ${noArgs.split('\n')[0].slice(0, 240)}`);

  // (b) an empty data object.
  const emptyArgs = mutatedStory(texts, 'n3-di-doctor', (args) => {
    for (const key of Object.keys(args)) delete args[key];
  });
  const emptyMessage = refusalOf({
    ...textInputs(texts),
    stories: { ...texts.stories, [n3StoryPath]: emptyArgs.text },
  });
  assert.ok(
    emptyMessage.includes(n3StoryPath) &&
      emptyMessage.includes('n3-di-doctor') &&
      emptyMessage.includes('empty args object') &&
      emptyMessage.includes('diPath') &&
      emptyMessage.includes('missing'),
    `an empty data object must redden naming the story and the missing fact; it produced ${JSON.stringify(emptyMessage.slice(0, 400))}`,
  );
  t.diagnostic(`empty args: ${emptyMessage.split('\n')[0].slice(0, 240)}`);

  // (c) the story declares the answer but not its own recorded fact.
  const missingFact = mutatedStory(texts, 'interop', (args) => {
    delete args.graph;
  });
  const missingMessage = refusalOf({
    ...textInputs(texts),
    stories: {
      ...texts.stories,
      [missingFact.storyPath]: missingFact.text,
    },
  });
  assert.ok(
    missingMessage.includes(missingFact.storyPath) &&
      missingMessage.includes('interop') &&
      missingMessage.includes('graph') &&
      missingMessage.includes('missing'),
    `a story missing its own recorded fact must redden naming the story and the missing fact; it produced ${JSON.stringify(missingMessage.slice(0, 400))}`,
  );
  t.diagnostic(`missing fact: ${missingMessage.split('\n')[0].slice(0, 240)}`);

  // (d) a fact no surface suite records: the story declares an unknown fact key.
  const unknownFact = mutatedStory(texts, 'n3-di-doctor', (args) => {
    args.unrecordedFact = args.diPath;
    delete args.diPath;
  });
  const unknownMessage = refusalOf({
    ...textInputs(texts),
    stories: {
      ...texts.stories,
      [unknownFact.storyPath]: unknownFact.text,
    },
  });
  assert.ok(
    unknownMessage.includes(unknownFact.storyPath) &&
      unknownMessage.includes('n3-di-doctor') &&
      unknownMessage.includes('diPath') &&
      unknownMessage.includes('unrecordedFact'),
    `a fact no surface suite records must redden naming the story and the missing fact; it produced ${JSON.stringify(unknownMessage.slice(0, 400))}`,
  );
  t.diagnostic(
    `unrecorded fact: ${unknownMessage.split('\n')[0].slice(0, 240)}`,
  );

  // (e) an absent story text is refused naming the story and the missing fact.
  const absentStories = { ...texts.stories };
  delete absentStories[n3StoryPath];
  const absentMessage = refusalOf({
    ...textInputs(texts),
    stories: absentStories,
  });
  assert.ok(
    absentMessage.includes(n3StoryPath) &&
      absentMessage.includes('n3-di-doctor') &&
      absentMessage.includes('diPath') &&
      absentMessage.includes('missing'),
    `an absent story must redden naming the story and the missing fact; it produced ${JSON.stringify(absentMessage.slice(0, 400))}`,
  );
  t.diagnostic(`absent story: ${absentMessage.split('\n')[0].slice(0, 240)}`);
});

test('E8: a surface suite whose recorded fact cannot be found is refused by name rather than compared against an empty string', (t) => {
  const texts = realTexts();

  // (a) the cycle() declaration pulled out of the suite's own code.
  const noCycle = texts.spec.replace(
    'function cycle(): RecordedCycle {',
    'function cycleRemoved(): RecordedCycle {',
  );
  assert.notEqual(
    noCycle,
    texts.spec,
    'the cycle removal must move the suite text',
  );
  const noCycleMessage = refusalOf({ ...textInputs(texts), spec: noCycle });
  assert.ok(
    noCycleMessage.includes('cycle') &&
      !noCycleMessage.includes('compared against ""'),
    `a suite with no cycle() fact must be refused by name; it produced ${JSON.stringify(noCycleMessage.slice(0, 400))}`,
  );
  t.diagnostic(`no cycle: ${noCycleMessage.split('\n')[0].slice(0, 240)}`);

  // (b) the diPath() declaration pulled out of the suite's own code.
  const noDiPath = texts.spec.replace(
    'function diPath(): {',
    'function diPathRemoved(): {',
  );
  assert.notEqual(
    noDiPath,
    texts.spec,
    'the diPath removal must move the suite text',
  );
  const noDiPathMessage = refusalOf({ ...textInputs(texts), spec: noDiPath });
  assert.ok(
    noDiPathMessage.includes('diPath'),
    `a suite with no diPath() fact must be refused by name; it produced ${JSON.stringify(noDiPathMessage.slice(0, 400))}`,
  );
  t.diagnostic(`no diPath: ${noDiPathMessage.split('\n')[0].slice(0, 240)}`);

  // (c) the recorded answer emptied: an empty string is refused, never compared as equal to an
  // empty declared answer.
  const emptyAnswer = texts.spec.replace(
    `const ANSWER = 'The answer the record was taken with.';`,
    "const ANSWER = '';",
  );
  assert.notEqual(
    emptyAnswer,
    texts.spec,
    'emptying the recorded answer must move the suite text',
  );
  const emptyAnswerMessage = refusalOf({
    ...textInputs(texts),
    spec: emptyAnswer,
  });
  assert.ok(
    emptyAnswerMessage.includes('records no answer') &&
      emptyAnswerMessage.includes('ANSWER'),
    `an empty recorded answer must be refused by name; it produced ${JSON.stringify(emptyAnswerMessage.slice(0, 400))}`,
  );
  t.diagnostic(
    `empty answer: ${emptyAnswerMessage.split('\n')[0].slice(0, 240)}`,
  );

  // (d) the recorded cycle object emptied to {}: refused naming the surface and the fact.
  const code = maskStringLiterals(texts.spec);
  const cycleAt = code.indexOf('function cycle');
  assert.ok(cycleAt >= 0, 'the suite text carries the cycle declaration');
  const returnAt = code.indexOf('return', cycleAt);
  const objectOpen = code.indexOf('{', returnAt);
  const objectClose = matchingBracket(code, objectOpen);
  const emptyCycleText = `${texts.spec.slice(0, objectOpen + 1)}${texts.spec.slice(objectClose)}`;
  assert.notEqual(
    emptyCycleText,
    texts.spec,
    'emptying the recorded cycle object must move the suite text',
  );
  const emptyCycleMessage = refusalOf({
    ...textInputs(texts),
    spec: emptyCycleText,
  });
  assert.ok(
    emptyCycleMessage.includes('cycle') &&
      emptyCycleMessage.includes('n1-update-cause') &&
      emptyCycleMessage.includes('empty'),
    `an empty recorded cycle must be refused by name; it produced ${JSON.stringify(emptyCycleMessage.slice(0, 400))}`,
  );
  t.diagnostic(
    `empty cycle: ${emptyCycleMessage.split('\n')[0].slice(0, 240)}`,
  );
});

test('E9: a trimmed, folded, normalised, HTML-interpreted or coerced value reddens naming the field and both values', (t) => {
  const texts = realTexts();
  const recorded = readRecordedFacts(texts.spec, texts.demo);

  /** @type {Array<{ what: string, surface: string, field: string, recordedValue: any, declaredValue: (args: Record<string, any>) => any, apply: (args: Record<string, any>) => void }>} */
  const cases = [
    {
      what: 'a trimmed answer (trailing space)',
      surface: 'n1-update-cause',
      field: 'answer',
      recordedValue: recorded.answer,
      declaredValue: () => `${recorded.answer} `,
      apply: (args) => {
        args.answer = `${recorded.answer} `;
      },
    },
    {
      what: 'a case-folded answer',
      surface: 'n2-signal-provenance',
      field: 'answer',
      recordedValue: recorded.answer,
      declaredValue: () => recorded.answer.toLowerCase(),
      apply: (args) => {
        args.answer = recorded.answer.toLowerCase();
      },
    },
    {
      what: 'an answer with changed punctuation',
      surface: 'stale-view',
      field: 'answer',
      recordedValue: recorded.answer,
      declaredValue: () => recorded.answer.replace(/\.$/, '!'),
      apply: (args) => {
        args.answer = recorded.answer.replace(/\.$/, '!');
      },
    },
    {
      what: 'a Unicode-normalised answer (fullwidth e)',
      surface: 'interop',
      field: 'answer',
      recordedValue: recorded.answer,
      declaredValue: () => recorded.answer.replace('e', '\uFF45'),
      apply: (args) => {
        args.answer = recorded.answer.replace('e', '\uFF45');
      },
    },
    {
      what: 'an HTML-entity answer',
      surface: 'n3-di-doctor',
      field: 'answer',
      recordedValue: recorded.answer,
      declaredValue: () => recorded.answer.replace('.', '&#46;'),
      apply: (args) => {
        args.answer = recorded.answer.replace('.', '&#46;');
      },
    },
    {
      what: 'a markup-wrapped answer',
      surface: 'error-explainer',
      field: 'answer',
      recordedValue: recorded.answer,
      declaredValue: () =>
        `<p data-testid="ai-answer" class="ai-answer">${recorded.answer}</p>`,
      apply: (args) => {
        args.answer = `<p data-testid="ai-answer" class="ai-answer">${recorded.answer}</p>`;
      },
    },
    {
      what: 'a trimmed NG0100 code',
      surface: 'error-explainer',
      field: 'error.code',
      recordedValue: recorded.error.code,
      declaredValue: () => `${recorded.error.code} `,
      apply: (args) => {
        args.error.code = `${recorded.error.code} `;
      },
    },
    {
      what: 'a case-folded NG0100 code',
      surface: 'error-explainer',
      field: 'error.code',
      recordedValue: recorded.error.code,
      declaredValue: () => recorded.error.code.toLowerCase(),
      apply: (args) => {
        args.error.code = recorded.error.code.toLowerCase();
      },
    },
    {
      what: 'a non-breaking-space-padded toSignal.source label',
      surface: 'interop',
      field: 'graph.nodes[0].label',
      recordedValue: recorded.graph.nodes[0].label,
      declaredValue: () => `${recorded.graph.nodes[0].label}\u00a0`,
      apply: (args) => {
        args.graph.nodes[0].label = `${recorded.graph.nodes[0].label}\u00a0`;
      },
    },
    {
      what: 'a case-folded toSignal.source label',
      surface: 'interop',
      field: 'graph.nodes[0].label',
      recordedValue: recorded.graph.nodes[0].label,
      declaredValue: () => recorded.graph.nodes[0].label.toUpperCase(),
      apply: (args) => {
        args.graph.nodes[0].label = recorded.graph.nodes[0].label.toUpperCase();
      },
    },
    {
      what: 'a trimmed AppCounter component name',
      surface: 'n1-update-cause',
      field: 'cycle.checks[0].componentName',
      recordedValue: recorded.cycle.checks[0].componentName,
      declaredValue: () => `${recorded.cycle.checks[0].componentName} `,
      apply: (args) => {
        args.cycle.checks[0].componentName = `${recorded.cycle.checks[0].componentName} `;
      },
    },
    {
      what: 'a case-folded AppCounter component name',
      surface: 'n2-signal-provenance',
      field: 'cycle.checks[0].componentName',
      recordedValue: recorded.cycle.checks[0].componentName,
      declaredValue: () => recorded.cycle.checks[0].componentName.toLowerCase(),
      apply: (args) => {
        args.cycle.checks[0].componentName =
          recorded.cycle.checks[0].componentName.toLowerCase();
      },
    },
    {
      what: 'a coerced error timestamp (string for number)',
      surface: 'error-explainer',
      field: 'error.timestamp',
      recordedValue: recorded.error.timestamp,
      declaredValue: () => String(recorded.error.timestamp),
      apply: (args) => {
        args.error.timestamp = String(recorded.error.timestamp);
      },
    },
    {
      what: 'a coerced cycleId (string for number)',
      surface: 'n1-update-cause',
      field: 'cycle.cycleId',
      recordedValue: recorded.cycle.cycleId,
      declaredValue: () => String(recorded.cycle.cycleId),
      apply: (args) => {
        args.cycle.cycleId = String(recorded.cycle.cycleId);
      },
    },
  ];

  for (const entry of cases) {
    const mutant = mutatedStory(texts, entry.surface, entry.apply);
    const message = refusalOf({
      ...textInputs(texts),
      stories: { ...texts.stories, [mutant.storyPath]: mutant.text },
    });
    const declared = entry.declaredValue(mutant.args);
    assert.notEqual(
      message,
      '',
      `${entry.what} on ${entry.surface} must redden under the exact comparison`,
    );
    assert.ok(
      message.includes(mutant.storyPath),
      `${entry.what}: the refusal must name the story; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    assert.ok(
      message.includes(entry.field),
      `${entry.what}: the refusal must name the field ${entry.field}; it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    assert.ok(
      message.includes(JSON.stringify(entry.recordedValue)) &&
        message.includes(JSON.stringify(declared)),
      `${entry.what}: the refusal must name both values (recorded ${JSON.stringify(entry.recordedValue)} and declared ${JSON.stringify(declared)}); it produced ${JSON.stringify(message.slice(0, 300))}`,
    );
    assert.notEqual(
      exactDifference(entry.recordedValue, declared, entry.field),
      '',
      `${entry.what} must differ from the recorded value under exact comparison`,
    );
    t.diagnostic(`${entry.what}: ${message.split('\n')[0].slice(0, 200)}`);
  }
});

test('E9: the exact comparison is what refuses each near-miss: a comparison that trims, folds, normalises, interprets HTML or coerces accepts it', (t) => {
  const recorded = readRecordedFacts(realTexts().spec, realTexts().demo);

  /** @type {Array<{ what: string, field: string, recordedValue: string, declaredValue: string, loosened: string }>} */
  const cases = [
    {
      what: 'trailing whitespace on the answer',
      field: 'answer',
      recordedValue: recorded.answer,
      declaredValue: `${recorded.answer} `,
      loosened: 'trim',
    },
    {
      what: 'a non-breaking space on toSignal.source',
      field: 'graph.nodes[0].label',
      recordedValue: recorded.graph.nodes[0].label,
      declaredValue: `${recorded.graph.nodes[0].label}\u00a0`,
      loosened: 'trim',
    },
    {
      what: 'lowercase NG0100',
      field: 'error.code',
      recordedValue: recorded.error.code,
      declaredValue: recorded.error.code.toLowerCase(),
      loosened: 'fold',
    },
    {
      what: 'uppercase toSignal.source',
      field: 'graph.nodes[0].label',
      recordedValue: recorded.graph.nodes[0].label,
      declaredValue: recorded.graph.nodes[0].label.toUpperCase(),
      loosened: 'fold',
    },
    {
      what: 'a fullwidth e in the answer',
      field: 'answer',
      recordedValue: recorded.answer,
      declaredValue: recorded.answer.replace('e', '\uFF45'),
      loosened: 'normalise',
    },
    {
      what: 'an HTML entity in the answer',
      field: 'answer',
      recordedValue: recorded.answer,
      declaredValue: recorded.answer.replace('.', '&#46;'),
      loosened: 'html',
    },
    {
      what: 'a tag-wrapped answer',
      field: 'answer',
      recordedValue: recorded.answer,
      declaredValue: `<p data-testid="ai-answer">${recorded.answer}</p>`,
      loosened: 'html',
    },
    {
      what: 'a string error timestamp',
      field: 'error.timestamp',
      recordedValue: recorded.error.timestamp,
      declaredValue: /** @type {any} */ (String(recorded.error.timestamp)),
      loosened: 'coerce',
    },
  ];

  for (const entry of cases) {
    const exact = differenceWith(
      COMPARATORS.exact,
      entry.recordedValue,
      entry.declaredValue,
      entry.field,
    );
    assert.notEqual(
      exact,
      '',
      `${entry.what} must be refused by the exact comparison`,
    );
    assert.ok(
      exact.includes(entry.field) &&
        exact.includes(JSON.stringify(entry.recordedValue)) &&
        exact.includes(JSON.stringify(entry.declaredValue)),
      `${entry.what}: the exact comparison must name the field and both values; it produced ${JSON.stringify(exact)}`,
    );
    const loosened = COMPARATORS[entry.loosened];
    assert.ok(
      typeof loosened === 'function',
      `the loosened comparator ${entry.loosened} must exist`,
    );
    const tolerated = differenceWith(
      loosened,
      entry.recordedValue,
      entry.declaredValue,
      entry.field,
    );
    assert.equal(
      tolerated,
      '',
      `${entry.what} must be accepted by the ${entry.loosened} comparison, proving that the exact comparison is what refuses it; it produced ${JSON.stringify(tolerated)}`,
    );
    t.diagnostic(`${entry.what}: exact refuses, ${entry.loosened} tolerates`);
  }
});

test('E10 (held-out): two readings of the declaration, the six story texts and the suite text answer deep-equal rows and facts in the same order and write nothing into what they are handed', (t) => {
  const texts = realTexts();
  const measured = readSurfaceSpec(texts.spec, texts.routes).rows;

  // Half one: two readings of the texts alone answer deep-equal rows and facts in the same order.
  const textFirst = twoReadings(() => verifyShowcaseData(textInputs(texts)));
  const textSecond = twoReadings(() => verifyShowcaseData(textInputs(texts)));
  assert.equal(
    differenceLabelled(
      textFirst,
      textSecond,
      'the first reading',
      'the second reading',
    ),
    '',
    'two readings of the declaration, the six story texts and the suite text must answer deep-equal rows and facts',
  );
  assert.equal(
    JSON.stringify(textFirst),
    JSON.stringify(textSecond),
    'two readings must answer in the same key and row order',
  );
  assert.deepEqual(
    textFirst.rows.map((row) => row.surface),
    measured.map((row) => row.surface),
    'two readings must answer the surfaces in the suite own order',
  );
  assert.deepEqual(
    Object.keys(textFirst.facts),
    Object.keys(textSecond.facts),
    'two readings must answer the recorded facts in the same key order',
  );
  t.diagnostic(
    `${String(textFirst.rows.length)} row(s) and ${String(Object.keys(textFirst.facts).length)} recorded fact root(s) answered deep-equal on a second reading`,
  );

  // Half two: the reading writes nothing into the declaration, the story texts, the suite text or
  // the row objects it is handed — the handed object and every row are frozen and snapshotted.
  const declarationRows = texts.declarationRows.map((row) => ({ ...row }));
  const measuredRows = readSurfaceSpec(texts.spec, texts.routes).rows.map(
    (row) => ({ ...row }),
  );
  const recorded = readRecordedFacts(texts.spec, texts.demo);
  const handed = deepFreeze({
    declaration: texts.declaration,
    spec: texts.spec,
    routes: texts.routes,
    demo: texts.demo,
    markups: texts.markups,
    stories: { ...texts.stories },
    declarationRows,
    measuredRows,
    recorded,
  });
  const handedBefore = snapshotOf(handed);
  const handedFirst = readingWritesNothing(handed, () =>
    verifyShowcaseData(handed),
  );
  assert.equal(
    differenceLabelled(
      textFirst,
      handedFirst,
      'the text reading',
      'the handed reading',
    ),
    '',
    'the reading handed row objects must answer what the text reading answers',
  );
  assert.equal(
    differenceLabelled(
      handedBefore,
      snapshotOf(handed),
      'the reading started with',
      'the second reading reads',
    ),
    '',
    'the reading must write nothing into the row objects it is handed',
  );
  t.diagnostic(
    `${String(measuredRows.length)} measured row(s) and ${String(declarationRows.length)} declaration row(s) handed frozen, unchanged across two readings`,
  );

  // Half three: a mutant reader that answers in a different order reddens naming the field and the
  // second reading.
  let reorderCalls = 0;
  const readReordered = () => {
    reorderCalls += 1;
    const result = verifyShowcaseData(textInputs(texts));
    if (reorderCalls === 2) {
      return { ...result, rows: [...result.rows].reverse() };
    }
    return result;
  };
  let reorderMessage = '';
  try {
    twoReadings(readReordered);
  } catch (error) {
    reorderMessage = /** @type {Error} */ (error).message;
  }
  assert.ok(
    reorderMessage.includes('rows[0].surface') &&
      reorderMessage.includes('second reading'),
    `a reader that reorders its answer on the second reading must redden naming the field and the second reading; it produced ${JSON.stringify(reorderMessage.slice(0, 400))}`,
  );
  t.diagnostic(`reordered reading: ${reorderMessage.slice(0, 240)}`);

  // Half four: a mutant reader that mutates the row objects it is handed reddens naming the field
  // and the second reading.
  const mutableHanded = {
    declaration: texts.declaration,
    spec: texts.spec,
    routes: texts.routes,
    demo: texts.demo,
    markups: texts.markups,
    stories: { ...texts.stories },
    declarationRows: texts.declarationRows.map((row) => ({ ...row })),
    measuredRows: readSurfaceSpec(texts.spec, texts.routes).rows.map((row) => ({
      ...row,
    })),
    recorded: readRecordedFacts(texts.spec, texts.demo),
  };
  let mutateCalls = 0;
  const readMutating = () => {
    mutateCalls += 1;
    if (mutateCalls === 1) {
      mutableHanded.measuredRows[0].selector = `${mutableHanded.measuredRows[0].selector}-moved`;
    }
    return verifyShowcaseData(mutableHanded);
  };
  let mutateMessage = '';
  try {
    readingWritesNothing(mutableHanded, readMutating);
  } catch (error) {
    mutateMessage = /** @type {Error} */ (error).message;
  }
  assert.ok(
    mutateMessage.includes('measuredRows[0].selector') &&
      mutateMessage.includes('second reading'),
    `a reader that mutates the row objects it is handed must redden naming the field and the second reading; it produced ${JSON.stringify(mutateMessage.slice(0, 400))}`,
  );
  t.diagnostic(`mutating reading: ${mutateMessage.slice(0, 240)}`);
});

test('every empty or comment-only search space is refused by name, and the suite imports the pure readers', (t) => {
  const texts = realTexts();
  const cases = [
    ['the empty text', ''],
    [
      'a comment-only text',
      '// nothing but a comment\n/* and a block comment */\n',
    ],
    ['a whitespace-only text', '   \n\t\n'],
  ];
  for (const [what, text] of cases) {
    assert.throws(
      () => readShowcaseDeclaration(text),
      /empty or comment-only search space/,
      `${what} must be refused by name by the declaration reader`,
    );
    assert.throws(
      () => readStory(text),
      /empty or comment-only search space/,
      `${what} must be refused by name by readStory`,
    );
    assert.throws(
      () => readRecordedFacts(text, texts.demo),
      /empty or comment-only search space/,
      `${what} must be refused by name by readRecordedFacts`,
    );
    assert.throws(
      () => readSurfaceSpec(text, texts.routes),
      /empty or comment-only search space/,
      `${what} must be refused by name by readSurfaceSpec`,
    );
    assert.throws(
      () =>
        verifyShowcaseData({
          ...textInputs(texts),
          declaration: text,
        }),
      /empty or comment-only search space/,
      `${what} must be refused by name by the showcase data check`,
    );
  }
  assert.throws(
    () => markupValues('   '),
    /empty search space/,
    'an empty markups record text must be refused by name',
  );
  assert.throws(
    () => verifyShowcaseData({ ...textInputs(texts), stories: null }),
    /inputs\.stories must map each story path to its text/,
    'a missing story map must be refused by name',
  );
  const readers = readReal(READERS_REL);
  for (const reader of [
    'maskStringLiterals',
    'readStory',
    'readRecordedFacts',
    'readSurfaceSpec',
  ]) {
    assert.ok(
      readers.includes(`export function ${reader}`),
      `${READERS_REL} must carry the pure ${reader} reader this suite imports`,
    );
  }
  t.diagnostic(
    'empty, comment-only and whitespace-only search spaces refused by name; the pure readers imported',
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
