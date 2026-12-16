// M077 T004 — the mutants that prove each criterion's check bites, and the purity scanner that holds
// the join, the view and the component to the surfaces they read.
//
// The intent names one mutant per criterion and the files the mutants act on are the pure join
// `extension/story-explain.js` T002 published — which reads only the two inputs it is handed, no
// DOM, no page global, no URL, no clock, no network and no third record (E17) — the pure view module
// `src/panel/story-explain-view.ts` and the lazy route's component
// `apps/angular-ai-devtools/src/app/story-explain.component.ts` T003 published, whose whole copy is
// a label table and which read no page, record or global. The recorded fixture facts the mutants
// are exercised over are the three entries and derived readings in
// `research/raw/m077-story-explain-inputs.json` T001 published. The shape is
// `scripts/story-gap-mutants.test.mjs`: the committed files are bootstrapped from their own text,
// every mutation is applied to an in-memory or throwaway copy, the untouched files pass first, and
// the last test proves every real file byte-identical by sha256 and every throwaway copy removed
// from the OS temp directory.
//
// What this suite pins, each with the defect it names:
//
//   SC1  the seven-key answer and the exact code points (E1, E2, E4, N1): a dropped seventh field
//        or an eighth key added; a dropped variant row or two duplicate rows merged; a trimmed,
//        case-folded, Unicode-normalised or HTML-interpreted id, title, component or variant name;
//        an invented value or a value read from the title each redden naming the field, row or
//        value it moved and the join file.
//   SC2  the named absence of declared args (E6, N2): an empty list, an empty object, a count 0 or
//        an invented arg in place of `no-declared-args` reddens naming the absence it replaced.
//   SC3  the variant count (E8, N3): the index total 3 hardcoded for every story and a hardcoded 2
//        redden naming the number reported against the index's own entries and the component.
//   SC4  the no-code-generation proof (E11, E12, E14, N4, N5): a `remedy`, `suggestedStory` or
//        `generatedFile` field added to an in-memory copy of the join's answer reddens naming the
//        key; a remedy, suggested story, scaffolded file, generated file, template, cause or command
//        added to a copy of the view or the component reddens naming the string and the file; a
//        sentence line added to the view output reddens naming the line and the view; every line
//        the view writes across every state is a label from its own table joined to a value the
//        answer carries; an absence replaced with an empty explanation, an empty variant list or a
//        count 0 reddens naming the absence it replaced.
//   SC5  the explicit request (E18, E19, E20, N7): a call made without an explicit
//        `data-testid="explain"` request, a fact list carrying a page, record or user value outside
//        the shaped fact list, and an answer rendered when no call was made each redden naming what
//        they moved and the component file; the component spec substitutes `ExtensionPromptService`
//        rather than reaching a real model.
//   E17  the purity scan strips comments from the join's, view's and component's committed text and
//        refuses the join any DOM access, page global, URL pattern, clock read, network call or
//        third record and the view and component any page read, record read or global read, naming
//        the file and the token; mutant copies adding a `document` read, a URL pattern, a `fetch(`
//        call, a global read and a record path each redden the scan naming what they found, and
//        empty or comment-only search spaces are refused by name.
//   AC1/AC7  the untouched join, view, component and landed join suite pass first; every real file
//        read is held byte-identical by sha256 and every throwaway copy removed; an empty or missing
//        search space is refused by name rather than passing over nothing; the suite's own
//        `SUITE_DIFF_REASONS` row in `scripts/gate-integrity.test.mjs` is present once and
//        well-formed, appended after the earlier rows so no cited line above moves.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

/** The files this suite reads and holds byte-identical at the end. */
const SELF_REL = 'scripts/story-explain-mutants.test.mjs';
const JOIN_REL = 'extension/story-explain.js';
const VIEW_REL = 'src/panel/story-explain-view.ts';
const COMPONENT_REL =
  'apps/angular-ai-devtools/src/app/story-explain.component.ts';
const RECORD_REL = 'research/raw/m077-story-explain-inputs.json';
const JOIN_SUITE_REL = 'scripts/story-explain.test.mjs';
const GATE_INTEGRITY_SUITE_REL = 'scripts/gate-integrity.test.mjs';
const SPEC_REL =
  'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts';
const REAL_FILES = [
  SELF_REL,
  JOIN_REL,
  VIEW_REL,
  COMPONENT_REL,
  RECORD_REL,
  JOIN_SUITE_REL,
  GATE_INTEGRITY_SUITE_REL,
  SPEC_REL,
];

/** The seven answer keys, the four states and the closed reason words, and no others. */
const JOIN_ANSWER_KEYS = [
  'argsAbsence',
  'observed',
  'reason',
  'state',
  'story',
  'variantCount',
  'variants',
];
const STORY_KEYS = ['component', 'id', 'title', 'variant'];
const VARIANT_ROW_KEYS = ['id', 'variant'];
const STATES = [
  'explained',
  'story-not-in-index',
  'storybook-absent',
  'index-unreadable',
];
const REASONS = [
  'no-storybook-preview-global',
  'story-index-unreadable',
  'reading-not-taken',
  'story-not-in-index',
];
const VIEW_STATES = [
  'explained',
  'story-not-in-index',
  'storybook-absent',
  'index-unreadable',
  'on-request',
  'no-language-model',
];
const VIEW_FIELDS = [
  'state',
  'story',
  'variants',
  'variantCount',
  'argsAbsence',
  'reason',
];
const NO_VARIANT_IN_ID = 'no-variant-in-id';
const NO_DECLARED_ARGS = 'no-declared-args';

/** The words a remedy, suggested story or generated file is written with, and an answer never is. */
const GENERATION_WORDS =
  /\b(remedy|remedies|fix|fixes|suggestion|suggestions|suggest|suggested|suggestedStory|scaffold|scaffolded|generate|generated|generatedFile|template|templates|cause|causes|command|commands|install|installs|addon|addons|upgrade|migrate|instead|should|must)\b/i;

/** The anchored join lines the mutants below act on, each stated once so no anchor drifts. */
const ANSWER_FIELDS_ANCHOR = `      reason: reason,
      observed: observed,
    };`;
const OBSERVED_FIELD_LINE = `      observed: observed,
`;
const REASON_FIELD_LINE = `      reason: reason,
`;
const EXPLAINED_ARGS_ANCHOR = `      NO_DECLARED_ARGS,
      null,
      observed,
    );`;
const VARIANT_ROWS_LOOP_LINE =
  '      if (derivedComponentName(rows[i].id) === component) {';
const EXPLAINED_COUNT_ANCHOR = `      variants.length,
      NO_DECLARED_ARGS,`;
const ABSENCE_NULLS_ANCHOR = `        null,
        null,
        null,
        null,
        index.reason,`;
const VIEW_LINES_ANCHOR =
  '  const lines: string[] = [line(LABELS.state, stateWord)];';
const VIEW_DECLARATION_ANCHOR = "export const EXPLAINED = 'explained';";
const COMPONENT_SAMPLE_ANCHOR =
  'export const SAMPLE_EXPLANATION: StoryExplainAnswer = {';
const COMPONENT_CLASS_ANCHOR = 'export class StoryExplainComponent {';
const COMPONENT_FACTS_ANCHOR = `  facts.push(\`variant count: \${String(answer.variantCount)}\`);
  facts.push(\`args absence: \${String(answer.argsAbsence)}\`);
  return facts;`;
const COMPONENT_UNAVAILABLE_ANCHOR =
  '      this.requestNotice.set(NO_LANGUAGE_MODEL);';

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {any} value @returns {string} */
function label(value) {
  const written = JSON.stringify(value);
  return written === undefined ? String(value) : written;
}

/** @param {string | Buffer} source @returns {string} */
function dataUrl(source) {
  return `data:text/javascript;base64,${Buffer.from(String(source), 'utf8').toString('base64')}`;
}

/**
 * The committed text of one repository path, refused by name when it is missing or empty: a
 * search space that lost a file is an error naming the file and never a pass over nothing.
 * @param {string} rel
 * @returns {string}
 */
function committedText(rel) {
  const full = join(ROOT, ...rel.split('/'));
  assert.ok(
    existsSync(full),
    `${rel} does not exist, so the search space cannot be read around it: a missing file is an error naming the file, never a pass (AC1, E17)`,
  );
  const text = readFileSync(full, 'utf8');
  assert.notEqual(
    text.trim(),
    '',
    `${rel} is empty, so the search space is empty at ${rel}: an empty search space is an error naming the file, never a pass (AC1, E17)`,
  );
  return text;
}

const SELF_SOURCE = committedText(SELF_REL);
const JOIN_SOURCE = committedText(JOIN_REL);
const VIEW_SOURCE = committedText(VIEW_REL);
const COMPONENT_SOURCE = committedText(COMPONENT_REL);
const RECORD_TEXT = committedText(RECORD_REL);
const JOIN_SUITE_SOURCE = committedText(JOIN_SUITE_REL);
const GATE_INTEGRITY_SOURCE = committedText(GATE_INTEGRITY_SUITE_REL);
const SPEC_SOURCE = committedText(SPEC_REL);
const RECORD = JSON.parse(RECORD_TEXT);

/** Every real file this suite reads, hashed at load so the last test can prove none of them moved. */
const SHA_AT_LOAD = new Map(
  REAL_FILES.map((rel) => [
    rel,
    sha256(readFileSync(join(ROOT, ...rel.split('/')))),
  ]),
);

/** Every throwaway copy this suite made, so the last test can prove each one is gone. */
const THROWAWAY_ROOTS = [];

/**
 * The module text with its comments removed, so a token scan reads code and not prose. Quoted
 * strings and template literals are kept, so a token inside a string is still found.
 * @param {string} source
 * @returns {string}
 */
function stripComments(source) {
  let kept = '';
  let index = 0;
  let quote = null;
  while (index < source.length) {
    const character = source[index];
    const following = source[index + 1];
    if (quote !== null) {
      kept += character;
      if (character === '\\') {
        kept += following === undefined ? '' : following;
        index += 2;
        continue;
      }
      if (character === quote) quote = null;
      index += 1;
      continue;
    }
    if (character === '/' && following === '*') {
      const end = source.indexOf('*/', index + 2);
      index = end === -1 ? source.length : end + 2;
      continue;
    }
    if (character === '/' && following === '/') {
      const end = source.indexOf('\n', index);
      index = end === -1 ? source.length : end;
      continue;
    }
    if (character === "'" || character === '"' || character === '`') {
      quote = character;
    }
    kept += character;
    index += 1;
  }
  return kept;
}

/**
 * Every string or template literal in code whose comments were already stripped.
 * @param {string} code
 * @returns {string[]}
 */
function stringLiteralsOf(code) {
  /** @type {string[]} */
  const literals = [];
  let index = 0;
  while (index < code.length) {
    const character = code[index];
    if (character !== "'" && character !== '"' && character !== '`') {
      index += 1;
      continue;
    }
    const quote = character;
    let value = '';
    index += 1;
    while (index < code.length) {
      const current = code[index];
      if (current === '\\') {
        value += code[index + 1] ?? '';
        index += 2;
        continue;
      }
      if (current === quote) {
        index += 1;
        break;
      }
      value += current;
      index += 1;
    }
    literals.push(value);
  }
  return literals;
}

/** A value from the vm context carries that context's own prototypes, so it is copied here. */
function plain(value) {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
}

/** A pin that must redden: returns the failure it raises, and reddens when it raises none. */
function reddens(pin, defect) {
  let failure = null;
  try {
    pin();
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure instanceof Error,
    `"${defect}" passed its pin, so the mutation is not caught and the pin proves nothing`,
  );
  return failure;
}

/**
 * A copy of `source` with one anchored substitution, refused unless the anchor appears exactly
 * once: a mutant whose anchor moved is restated rather than silently skipped.
 * @param {string} source
 * @param {string} what
 * @param {string} anchor
 * @param {string} replacement
 */
function mutateSource(source, what, anchor, replacement) {
  const occurrences = source.split(anchor).length - 1;
  assert.equal(
    occurrences,
    1,
    `the ${what} mutation anchor must appear once in the file it mutates; it appears ${String(occurrences)} time(s) — restate the mutant instead of deleting it`,
  );
  const mutated = source.replace(anchor, replacement);
  assert.notEqual(mutated, source, `the ${what} mutation must change the text`);
  return mutated;
}

/**
 * The record's entries, refused by name when the list is missing or empty: a missing recorded
 * story index is an error naming the record and never a pass over nothing.
 * @param {any} record
 * @param {string} rel
 * @returns {Array<any>}
 */
function entriesOf(record, rel) {
  const entries = record?.storyIndex?.entries;
  assert.ok(
    Array.isArray(entries) && entries.length > 0,
    `${rel} carries no storyIndex.entries list, so the recorded story index is missing or empty`,
  );
  return entries;
}

/** @param {any} record @param {string} rel @returns {Array<any>} */
function readingsOf(record, rel) {
  const rows = record?.derived?.stories;
  assert.ok(
    Array.isArray(rows) && rows.length > 0,
    `${rel} carries no derived.stories list, so the recorded derived readings are missing or empty`,
  );
  return rows;
}

/** The recorded fixture entries of the record, verbatim, in the record's own order. */
function recordEntries() {
  return entriesOf(RECORD, RECORD_REL);
}

/** The recorded derived readings, per story id. */
function recordReadings() {
  return readingsOf(RECORD, RECORD_REL);
}

/** A story index answer in M075's readable `index` state over these rows. */
function indexAnswerOf(stories) {
  return {
    state: 'index',
    source: 'window.__STORYBOOK_PREVIEW__',
    count: stories.length,
    stories: stories,
    reason: null,
    observed: null,
  };
}

/** The recorded fixture index as the M075 answer the join is handed. */
function fixtureIndexAnswer() {
  return indexAnswerOf(
    recordEntries().map((entry) => ({ id: entry.id, title: entry.title })),
  );
}

/** The minimal readable index answer the component's constant sample was taken over. */
function sampleStoryIndexAnswer() {
  return {
    state: 'index',
    stories: recordEntries().map((entry) => ({
      id: entry.id,
      title: entry.title,
    })),
  };
}

/** The observed quote the join answers: both inputs, copied, and nothing added. */
function observedOf(storyIndexAnswer, storyId) {
  return plain({ storyIndexAnswer, storyId });
}

/** The expected explanation fields a recorded reading carries. @param {any} reading */
function expectedOfReading(reading) {
  return {
    id: reading.story.id,
    title: reading.story.title,
    component: reading.story.component,
    variant: reading.story.variant,
    variants: reading.variants,
    variantCount: reading.variantCount,
    argsAbsence: reading.argsAbsence,
  };
}

/** The expected explanation fields an untouched explained answer carries. @param {any} answer */
function expectedOfAnswer(answer) {
  return {
    id: answer.story.id,
    title: answer.story.title,
    component: answer.story.component,
    variant: answer.story.variant,
    variants: answer.variants,
    variantCount: answer.variantCount,
    argsAbsence: answer.argsAbsence,
  };
}

/** The named absence cases the join is held to. */
function absenceCases() {
  const firstId = recordEntries()[0].id;
  return [
    {
      what: 'story-not-in-index',
      input: fixtureIndexAnswer(),
      storyId: 'no-such-story--default',
      state: 'story-not-in-index',
      reason: 'story-not-in-index',
    },
    {
      what: 'storybook-absent',
      input: {
        state: 'storybook-absent',
        reason: 'no-storybook-preview-global',
      },
      storyId: firstId,
      state: 'storybook-absent',
      reason: 'no-storybook-preview-global',
    },
    {
      what: 'index-unreadable (story-index-unreadable)',
      input: { state: 'index-unreadable', reason: 'story-index-unreadable' },
      storyId: firstId,
      state: 'index-unreadable',
      reason: 'story-index-unreadable',
    },
    {
      what: 'index-unreadable (reading-not-taken)',
      input: { state: 'index-unreadable', reason: 'reading-not-taken' },
      storyId: firstId,
      state: 'index-unreadable',
      reason: 'reading-not-taken',
    },
    {
      what: 'index-unreadable (shape outside the closed set)',
      input: { state: 'other' },
      storyId: firstId,
      state: 'index-unreadable',
      reason: 'reading-not-taken',
    },
  ];
}

// ------------------------------------------------------------------ the join pins ----

/**
 * Evaluates the committed join from its own text in a bare `node:vm` context.
 * @param {string} [source]
 */
function standaloneJoin(source = JOIN_SOURCE) {
  const context = createContext({});
  runInContext(source, context, { filename: JOIN_REL });
  const join = context.angularAiStoryExplain;
  assert.equal(
    typeof join,
    'function',
    `${JOIN_REL} publishes no function on globalThis.angularAiStoryExplain`,
  );
  assert.equal(
    context.storyExplain,
    join,
    `${JOIN_REL} publishes the same join on globalThis.storyExplain`,
  );
  return join;
}

/**
 * The join's answer policy: exactly the seven contract keys and no eighth, a closed state and
 * reason word, story fields only in the explained state, one `{ id, variant }` row per variant
 * with a count that is that list's length, an absence carrying null for story, variants,
 * variantCount and argsAbsence and never an empty list, an empty object or a count 0, and no
 * remedy, suggested story, scaffolded file, generated file, template, cause or command named.
 * @param {any} answer
 * @param {string} what
 */
function pinJoinAnswer(answer, what) {
  assert.ok(
    answer !== null && typeof answer === 'object' && !Array.isArray(answer),
    `${what}: ${JOIN_REL} answers ${label(answer)}, and an answer is one object (E11, E12, N4)`,
  );
  const keys = Object.keys(answer).sort();
  const extra = keys.filter((key) => !JOIN_ANSWER_KEYS.includes(key));
  const missing = JOIN_ANSWER_KEYS.filter((key) => !keys.includes(key));
  if (extra.length > 0) {
    assert.fail(
      `${what}: ${JOIN_REL} answers with the eighth key(s) ${label(extra)} the contract does not name — the answer carries exactly the seven ${label(JOIN_ANSWER_KEYS)} and not ${label(answer)}; no remedy, suggested story, scaffolded file, generated file, template, cause or command is a field (E11, E12, E14, N4, N5)`,
    );
  }
  assert.equal(
    missing.length,
    0,
    `${what}: ${JOIN_REL} answers missing the contract key(s) ${label(missing)} — the seven ${label(JOIN_ANSWER_KEYS)} are carried in every state`,
  );
  const found = GENERATION_WORDS.exec(JSON.stringify(answer));
  assert.equal(
    found,
    null,
    `${what}: ${JOIN_REL} names ${label(found === null ? '' : found[0])} in its answer — no remedy, suggested story, scaffolded file, generated file, template, cause or command is named (E11, E12, E14, N4, N5)`,
  );
  assert.ok(
    STATES.includes(answer.state),
    `${what}: ${JOIN_REL} answers state ${label(answer.state)}, not one of ${label(STATES)}`,
  );
  if (answer.state === 'explained') {
    assert.equal(
      answer.reason,
      null,
      `${what}: an explained answer names no reason, and ${JOIN_REL} names ${label(answer.reason)}`,
    );
    assert.ok(
      answer.story !== null &&
        typeof answer.story === 'object' &&
        !Array.isArray(answer.story),
      `${what}: ${JOIN_REL} answers story ${label(answer.story)} where an explained answer carries one object of four fields (E1, E2)`,
    );
    assert.deepEqual(
      Object.keys(answer.story).sort(),
      STORY_KEYS,
      `${what}: ${JOIN_REL} answers story with keys ${label(Object.keys(answer.story))} where story carries exactly ${label(STORY_KEYS)} (E1, E2)`,
    );
    for (const key of STORY_KEYS) {
      assert.equal(
        typeof answer.story[key],
        'string',
        `${what}: ${JOIN_REL} answers story.${key} ${label(answer.story[key])} where the index carries or its own id yields a string (E1, E2, N1)`,
      );
    }
    assert.equal(
      Array.isArray(answer.variants),
      true,
      `${what}: ${JOIN_REL} answers variants ${label(answer.variants)} where an explained answer carries a list of rows (E2)`,
    );
    for (const row of answer.variants) {
      assert.ok(
        row !== null && typeof row === 'object' && !Array.isArray(row),
        `${what}: a variant row is one object, and ${JOIN_REL} answered ${label(row)} (E2)`,
      );
      assert.deepEqual(
        Object.keys(row).sort(),
        VARIANT_ROW_KEYS,
        `${what}: ${JOIN_REL} answers a variant row with keys ${label(Object.keys(row))} where a row carries exactly ${label(VARIANT_ROW_KEYS)}`,
      );
      assert.equal(
        typeof row.id,
        'string',
        `${what}: ${JOIN_REL} answers a variant row id ${label(row.id)} where the entry's own string id belongs`,
      );
      assert.equal(
        typeof row.variant,
        'string',
        `${what}: ${JOIN_REL} answers a variant row variant ${label(row.variant)} where a derived name or ${NO_VARIANT_IN_ID} belongs`,
      );
    }
    assert.equal(
      typeof answer.variantCount,
      'number',
      `${what}: ${JOIN_REL} answers variantCount ${label(answer.variantCount)} where an explained answer carries a number (E8, N3)`,
    );
    assert.equal(
      answer.variantCount,
      answer.variants.length,
      `${what}: ${JOIN_REL} answers variantCount ${label(answer.variantCount)} where the index's own entries yield ${String(answer.variants.length)} row(s) for component ${label(answer.story.component)} (variant rows ${label(answer.variants)}) — the count is the variant row list's length and never typed, cached or taken from the index's own count field (E8, N3)`,
    );
    assert.equal(
      answer.argsAbsence,
      NO_DECLARED_ARGS,
      `${what}: ${JOIN_REL} answers argsAbsence ${label(answer.argsAbsence)} where the absence of declared args is named ${label(NO_DECLARED_ARGS)} — an empty list, an empty object, a count 0 or an invented arg never stands in place of the named absence (E6, N2)`,
    );
    assert.equal(
      Object.hasOwn(answer, 'args'),
      false,
      `${what}: ${JOIN_REL} carries an args row, where the index declares none (E6, N2)`,
    );
    assert.equal(
      Object.hasOwn(answer, 'argsCount'),
      false,
      `${what}: ${JOIN_REL} carries an args count, where the index declares none (E6, N2)`,
    );
  } else {
    assert.equal(
      answer.story,
      null,
      `${what}: ${JOIN_REL} answers story ${label(answer.story)} where an absence carries null and never an empty explanation (E11, E12, N4)`,
    );
    assert.equal(
      answer.variants,
      null,
      `${what}: ${JOIN_REL} answers variants ${label(answer.variants)} where an absence carries null and never an empty list (E11, E12, N4)`,
    );
    assert.equal(
      answer.variantCount,
      null,
      `${what}: ${JOIN_REL} answers variantCount ${label(answer.variantCount)} where an absence carries null and never a count 0 (E11, E12, N4)`,
    );
    assert.equal(
      answer.argsAbsence,
      null,
      `${what}: ${JOIN_REL} answers argsAbsence ${label(answer.argsAbsence)} where an absence carries null and never the named absence word nor an empty list (E6, N2, N4)`,
    );
    assert.ok(
      REASONS.includes(answer.reason),
      `${what}: ${JOIN_REL} answers reason ${label(answer.reason)} where the reason is one of the closed reason words ${label(REASONS)}`,
    );
    if (answer.state === 'story-not-in-index') {
      assert.equal(
        answer.reason,
        'story-not-in-index',
        `${what}: ${JOIN_REL} answers reason ${label(answer.reason)} where story-not-in-index answers reason story-not-in-index`,
      );
    }
    if (answer.state === 'storybook-absent') {
      assert.equal(
        answer.reason,
        'no-storybook-preview-global',
        `${what}: ${JOIN_REL} answers reason ${label(answer.reason)} where storybook-absent answers no-storybook-preview-global and never the other absence's word`,
      );
    }
    if (answer.state === 'index-unreadable') {
      assert.ok(
        ['story-index-unreadable', 'reading-not-taken'].includes(answer.reason),
        `${what}: ${JOIN_REL} answers reason ${label(answer.reason)} where index-unreadable answers story-index-unreadable or reading-not-taken and never the other absence's word`,
      );
    }
  }
  return answer;
}

/**
 * The explained pin: the exact explanation over the expected story fields, variant rows in the
 * index's own order, the count that is that list's length and the named args absence.
 * @param {any} answer
 * @param {{ id: string, title: string, component: string, variant: string, variants: Array<{ id: string, variant: string }>, variantCount: number, argsAbsence: string }} expected
 * @param {any} [observedExpected]
 * @param {string} [what]
 */
function pinExplained(answer, expected, observedExpected, what = 'the answer') {
  pinJoinAnswer(answer, what);
  assert.equal(
    answer.state,
    'explained',
    `${what}: ${JOIN_REL} answers state ${label(answer.state)} where the index carries an entry whose id is ${label(expected.id)} — an absence or an empty explanation never stands in place of an explanation the index supports`,
  );
  assert.equal(
    answer.reason,
    null,
    `${what}: ${JOIN_REL} answers reason ${label(answer.reason)} where an explained answer names no reason`,
  );
  assert.equal(
    answer.story.id,
    expected.id,
    `${what}: ${JOIN_REL} answers story.id ${label(answer.story.id)} where the index's own entry carries ${label(expected.id)} — no trim, case-fold, Unicode normalisation, HTML interpretation, invented value or value read from the title (E1, E2, E4, N1)`,
  );
  assert.equal(
    answer.story.title,
    expected.title,
    `${what}: ${JOIN_REL} answers story.title ${label(answer.story.title)} where the index's own entry carries ${label(expected.title)} — no trim, case-fold, Unicode normalisation, HTML interpretation or invented value (E1, E2, E4, N1)`,
  );
  assert.equal(
    answer.story.component,
    expected.component,
    `${what}: ${JOIN_REL} answers story.component ${label(answer.story.component)} where the index's own id derives ${label(expected.component)} — the title is never the key and no trim, case-fold, Unicode normalisation or HTML interpretation moves it (E1, E2, E4, N1)`,
  );
  assert.equal(
    answer.story.variant,
    expected.variant,
    `${what}: ${JOIN_REL} answers story.variant ${label(answer.story.variant)} where the index's own id derives ${label(expected.variant)} — no trim, case-fold, Unicode normalisation or HTML interpretation moves it (E1, E2, E4, N1)`,
  );
  assert.deepEqual(
    answer.variants,
    expected.variants,
    `${what}: ${JOIN_REL} answers variants ${label(answer.variants)} where the index's own entries whose derived component name equals ${label(expected.component)} yield ${label(expected.variants)} in the index's own order — one row per entry, duplicates kept separate and this story's own entry included (E1, E2, E4, N1)`,
  );
  assert.equal(
    answer.variantCount,
    expected.variantCount,
    `${what}: ${JOIN_REL} answers variantCount ${label(answer.variantCount)} where the index's own entries yield ${label(expected.variantCount)} row(s) for component ${label(expected.component)} (variant rows ${label(answer.variants)}) — the count is the variant row list's length and never a hardcoded number or the index's own total (E8, N3)`,
  );
  assert.equal(
    answer.argsAbsence,
    expected.argsAbsence,
    `${what}: ${JOIN_REL} answers argsAbsence ${label(answer.argsAbsence)} where the absence of declared args is named ${label(expected.argsAbsence)} — an empty list, an empty object, a count 0 or an invented arg never stands in place of the named absence ${label(expected.argsAbsence)} (E6, N2)`,
  );
  if (observedExpected !== undefined) {
    assert.deepEqual(
      answer.observed,
      observedExpected,
      `${what}: ${JOIN_REL} answers observed ${label(answer.observed)} where observed quotes the two inputs the join was handed (${label(observedExpected)}) and adds nothing`,
    );
  }
  return answer;
}

/**
 * The absence pin: the answer carries this one state and reason word, null for story, variants,
 * variantCount and argsAbsence, and never an empty explanation, an empty list or a count 0.
 * @param {any} answer
 * @param {string} expectedState
 * @param {string} reason
 * @param {string} what
 * @param {any} [observedExpected]
 */
function pinAbsent(answer, expectedState, reason, what, observedExpected) {
  assert.ok(
    answer !== null && typeof answer === 'object' && !Array.isArray(answer),
    `${what}: ${JOIN_REL} answers ${label(answer)}, and an absence is one answer object (E11, E12, E14, N4)`,
  );
  assert.equal(
    answer.state,
    expectedState,
    `${what}: ${JOIN_REL} answers state ${label(answer.state)} where the named absence ${label(reason)} belongs (state ${label(expectedState)})`,
  );
  assert.equal(
    answer.reason,
    reason,
    `${what}: ${JOIN_REL} answers reason ${label(answer.reason)} where the named absence ${label(reason)} belongs — an absence answer naming another absence's word is the wrong absence (E11, E12)`,
  );
  assert.equal(
    answer.story,
    null,
    `${what}: ${JOIN_REL} answers story ${label(answer.story)} where the named absence ${label(reason)} belongs — never an empty explanation (E11, E12, E14, N4)`,
  );
  assert.equal(
    answer.variants,
    null,
    `${what}: ${JOIN_REL} answers variants ${label(answer.variants)} where the named absence ${label(reason)} belongs — never an empty variant list (E11, E12, E14, N4)`,
  );
  assert.equal(
    answer.variantCount,
    null,
    `${what}: ${JOIN_REL} answers variantCount ${label(answer.variantCount)} where the named absence ${label(reason)} belongs — never a count 0 (E11, E12, E14, N4)`,
  );
  assert.equal(
    answer.argsAbsence,
    null,
    `${what}: ${JOIN_REL} answers argsAbsence ${label(answer.argsAbsence)} where the named absence ${label(reason)} belongs — never the named absence word nor an empty list (E6, N2, N4)`,
  );
  pinJoinAnswer(answer, what);
  if (observedExpected !== undefined) {
    assert.deepEqual(
      answer.observed,
      observedExpected,
      `${what}: ${JOIN_REL} answers observed ${label(answer.observed)} where observed quotes the two inputs the join was handed (${label(observedExpected)}) and adds nothing`,
    );
  }
  return answer;
}

// ------------------------------------------------------------------ the view pins ----

const CORE_STUB = `let injected = null;
export function __setInjected(value) {
  injected = value;
}
export function Component(options) {
  return (target) => target;
}
export function inject() {
  return injected;
}
export function computed(fn) {
  return () => fn();
}
export function signal(initial) {
  let value = initial;
  const read = () => value;
  read.set = (next) => {
    value = next;
  };
  return read;
}
export function input(initial) {
  let value = initial;
  const read = () => value;
  read.set = (next) => {
    value = next;
  };
  return read;
}
`;

const PROMPT_STUB = `export class ExtensionPromptService {}
`;

const GUIDANCE_STUB = `export class PromptCapabilityGuidanceComponent {}
`;

const CORE_STUB_URL = dataUrl(CORE_STUB);
const PROMPT_STUB_URL = dataUrl(PROMPT_STUB);
const GUIDANCE_STUB_URL = dataUrl(GUIDANCE_STUB);
const CORE = await import(CORE_STUB_URL);
const VIEW_STUB_URL = dataUrl(
  stripTypeScriptTypes(VIEW_SOURCE, { mode: 'strip' }),
);

/**
 * Evaluates the committed view module under Node's type stripping and imports it from its own
 * text. A mutant is loaded from its own data URL, so the committed file on disk is never written.
 * @param {string} [source]
 */
async function loadView(source = VIEW_SOURCE) {
  const stripped = stripTypeScriptTypes(source, { mode: 'strip' });
  const view = await import(dataUrl(stripped));
  assert.equal(
    typeof view.storyExplainPanel,
    'function',
    `${VIEW_REL} exports no storyExplainPanel under node's type stripping`,
  );
  assert.ok(
    view.LABELS !== null && typeof view.LABELS === 'object',
    `${VIEW_REL} exports no LABELS table under node's type stripping`,
  );
  return view;
}

/** One line's label and value, when the label is one the view enumerates. */
function splitLine(line, labels) {
  const separator = line.indexOf(': ');
  if (separator === -1) return null;
  const key = line.slice(0, separator);
  if (!labels.includes(key)) return null;
  return { label: key, value: line.slice(separator + 2) };
}

/** The values the answer carries under each label the view may print. @param {any} answer */
function allowedValuesByLabel(answer) {
  const story =
    answer?.story !== null &&
    typeof answer?.story === 'object' &&
    !Array.isArray(answer.story)
      ? answer.story
      : {};
  const rows = Array.isArray(answer?.variants) ? answer.variants : [];
  return {
    state: [answer?.state],
    id: [story.id, ...rows.map((row) => row?.id)].filter(
      (value) => typeof value === 'string',
    ),
    title: typeof story.title === 'string' ? [story.title] : [],
    component: typeof story.component === 'string' ? [story.component] : [],
    variant: [story.variant, ...rows.map((row) => row?.variant)].filter(
      (value) => typeof value === 'string',
    ),
    variantCount:
      typeof answer?.variantCount === 'number'
        ? [String(answer.variantCount)]
        : [],
    argsAbsence:
      typeof answer?.argsAbsence === 'string' ? [answer.argsAbsence] : [],
    reason: typeof answer?.reason === 'string' ? [answer.reason] : [],
  };
}

/** The exact lines the view writes for one answer, derived from what the answer carries. */
function expectedLinesOf(answer) {
  const lines = [`state: ${String(answer.state)}`];
  if (answer.state === 'explained') {
    const story = answer.story;
    if (story !== null && typeof story === 'object') {
      lines.push(`id: ${String(story.id)}`);
      lines.push(`title: ${String(story.title)}`);
      lines.push(`component: ${String(story.component)}`);
      lines.push(`variant: ${String(story.variant)}`);
    }
    if (Array.isArray(answer.variants)) {
      for (const row of answer.variants) {
        lines.push(`id: ${String(row.id)}`);
        lines.push(`variant: ${String(row.variant)}`);
      }
    }
    if (typeof answer.variantCount === 'number') {
      lines.push(`variantCount: ${String(answer.variantCount)}`);
    }
    if (typeof answer.argsAbsence === 'string') {
      lines.push(`argsAbsence: ${answer.argsAbsence}`);
    }
  }
  if (typeof answer.reason === 'string') {
    lines.push(`reason: ${answer.reason}`);
  }
  return lines;
}

/**
 * The view's rendering policy: every line is a label from its own table joined to a value the
 * answer carries, the state word is the answer's state, the exact lines the answer supports and
 * no others are written, and no remedy, suggested story, scaffolded file, generated file,
 * template, cause or command is named.
 * @param {any} surface
 * @param {any} answer
 * @param {string[]} labels
 * @param {string} what
 */
function pinSurface(surface, answer, labels, what) {
  assert.ok(
    surface !== null &&
      typeof surface === 'object' &&
      Array.isArray(surface.lines),
    `${what}: ${VIEW_REL} answers ${label(surface)} where a surface with lines belongs (E11, E12)`,
  );
  assert.equal(
    surface.text,
    surface.lines.join('\n'),
    `${what}: ${VIEW_REL} text is not its lines joined`,
  );
  assert.equal(
    surface.state,
    answer.state,
    `${what}: ${VIEW_REL} renders state ${label(surface.state)} where the answer carries ${label(answer.state)}`,
  );
  const allowed = allowedValuesByLabel(answer);
  for (const text of surface.lines) {
    const forbidden = GENERATION_WORDS.exec(text);
    if (forbidden !== null) {
      assert.fail(
        `${what}: ${VIEW_REL} names ${label(forbidden[0])} in line ${label(text)} — every line the view writes is a label from its own table and a value the answer carries; no remedy, suggested story, scaffolded file, generated file, template, cause or command is named (E11, E12, E14, N4, N5)`,
      );
    }
    const separator = text.indexOf(': ');
    if (separator === -1) {
      assert.fail(
        `${what}: ${VIEW_REL} writes line ${label(text)}, which is no label and value the answer carries (E11, E12, E14)`,
      );
    }
    const key = text.slice(0, separator);
    const value = text.slice(separator + 2);
    if (!labels.includes(key)) {
      assert.fail(
        `${what}: ${VIEW_REL} writes line ${label(text)} whose label ${label(key)} is not one of the view's own LABELS ${label(labels)} — every line the view writes is a label from its own table and a value the answer carries (E11, E12, E14, N4, N5)`,
      );
    }
    const values = allowed[key] ?? [];
    if (!values.includes(value)) {
      assert.fail(
        `${what}: ${VIEW_REL} writes line ${label(text)}, whose value ${label(value)} is not a value the answer carries under ${label(key)} (carried ${label(values)}) — every line the view writes is a label from its own table joined to a value the answer carries (E11, E12, E14, N4, N5)`,
      );
    }
  }
  assert.deepEqual(
    surface.lines,
    expectedLinesOf(answer),
    `${what}: ${VIEW_REL} writes lines ${label(surface.lines)} where the answer carries the lines ${label(expectedLinesOf(answer))} and nothing else — every line is a label from its own table joined to a value the answer carries, and an absence answer carries no empty explanation, no empty variant list and no count 0 (E11, E12, E14, N4, N5)`,
  );
  return surface;
}

/**
 * The generation-copy scan: after comments are stripped, no string or template literal the view or
 * component writes names a remedy, suggested story, scaffolded or generated file, template, cause
 * or command; an empty or comment-only search space is refused by name.
 * @param {string} source
 * @param {string} rel
 * @param {string} what
 */
function pinNoGenerationCopy(source, rel, what) {
  assert.ok(
    typeof source === 'string' && source.trim() !== '',
    `${what} (${rel}): the copy search space is empty, so the scan refuses by name rather than passing over nothing (AC1, E11)`,
  );
  const body = stripComments(source);
  if (body.trim() === '') {
    throw new Error(
      `${what} (${rel}): the copy search space is empty once comments are stripped, so the scan refuses by name (E11, E17)`,
    );
  }
  for (const literal of stringLiteralsOf(body)) {
    const found = GENERATION_WORDS.exec(literal);
    if (found !== null) {
      throw new Error(
        `${what}: ${rel} writes a sentence naming ${label(found[0])} in the literal ${label(literal)} — the view and the component write no remedy, suggested story, scaffolded file, generated file, template, cause or command (E11, E12, E14, N4, N5)`,
      );
    }
  }
}

/**
 * The shaped fact list, derived from the contract rather than from the component's own function,
 * so a component mutant that appends a value outside it reddens naming the value it added.
 * @param {any} answer
 * @returns {string[]}
 */
function shapedFactsOf(answer) {
  if (answer.state !== 'explained') return [];
  const story = answer.story;
  if (story === null) return [];
  const facts = [
    `story id: ${String(story.id)}`,
    `story title: ${String(story.title)}`,
    `component: ${String(story.component)}`,
    `variant: ${String(story.variant)}`,
  ];
  for (const row of answer.variants ?? []) {
    facts.push(`variant id: ${String(row.id)}`);
    facts.push(`variant name: ${String(row.variant)}`);
  }
  facts.push(`variant count: ${String(answer.variantCount)}`);
  facts.push(`args absence: ${String(answer.argsAbsence)}`);
  return facts;
}

/**
 * The fact-list pin: exactly the shaped fact list and nothing else — no page value, no record
 * value and no user value — naming what it added, what it dropped and the component file.
 * @param {any} facts
 * @param {any} answer
 * @param {string} what
 */
function pinFactList(facts, answer, what) {
  assert.equal(
    Array.isArray(facts),
    true,
    `${what}: ${COMPONENT_REL} sends the prompt fact list ${label(facts)} where a list of facts belongs`,
  );
  const expected = shapedFactsOf(answer);
  if (JSON.stringify([...facts]) !== JSON.stringify(expected)) {
    const extra = facts.filter((fact) => !expected.includes(fact));
    const missing = expected.filter((fact) => !facts.includes(fact));
    assert.fail(
      `${what}: ${COMPONENT_REL} sends a prompt fact list that is not the shaped fact list — extra ${label(extra)}, missing ${label(missing)}; the fact list carries only the story's id, title, component and variant name, each variant row's id and variant name, the variant count and the named absence no-declared-args, and no page, record or user value (E18, E19, E20, N7)`,
    );
  }
  const story = answer.story ?? {};
  const rows = Array.isArray(answer.variants) ? answer.variants : [];
  const allowedValues = new Set(
    [
      story.id,
      story.title,
      story.component,
      story.variant,
      ...rows.flatMap((row) => [row.id, row.variant]),
      String(answer.variantCount),
      answer.argsAbsence,
    ].filter((value) => typeof value === 'string'),
  );
  const allowedPrefix =
    /^(story id|story title|component|variant|variant id|variant name|variant count|args absence): ([\s\S]*)$/;
  for (const fact of facts) {
    const match = allowedPrefix.exec(fact);
    if (match === null) {
      assert.fail(
        `${what}: ${COMPONENT_REL} sends ${label(fact)}, a value outside the shaped fact list — a page, record or user value is never sent (E18, E19, E20, N7)`,
      );
    }
    const value = match[2] ?? '';
    if (!allowedValues.has(value)) {
      assert.fail(
        `${what}: ${COMPONENT_REL} sends ${label(value)}, a value outside the explained answer's own fields — a page, record or user value is never sent (E18, E19, E20, N7)`,
      );
    }
  }
}

/**
 * The explicit-request scan: the component calls `explainFacts` exactly once and `checkAvailability`
 * exactly once, offers one explicit `data-testid="explain"` request bound to its click handler and
 * calls nothing on load, render or route entry; an empty or comment-only search space is refused.
 * @param {string} source
 * @param {string} what
 */
function pinNoAutomaticPromptCall(source, what) {
  assert.ok(
    typeof source === 'string' && source.trim() !== '',
    `${what} (${COMPONENT_REL}): the call-site search space is empty, so the scan refuses by name (AC1, E18)`,
  );
  const code = stripComments(source);
  if (code.trim() === '') {
    throw new Error(
      `${what} (${COMPONENT_REL}): the call-site search space is empty once comments are stripped, so the scan refuses by name (E18, E20)`,
    );
  }
  const explainFactsCalls = [...code.matchAll(/\.explainFacts\s*\(/g)].length;
  if (explainFactsCalls !== 1) {
    throw new Error(
      `${what}: ${COMPONENT_REL} calls explainFacts(...) exactly once, only on the explicit data-testid="explain" request; it calls it ${String(explainFactsCalls)} time(s) (E18, E19, N7)`,
    );
  }
  const checkCalls = [...code.matchAll(/\.readCapability\s*\(/g)].length;
  if (checkCalls !== 1) {
    throw new Error(
      `${what}: ${COMPONENT_REL} reads the prompt capability only on the explicit request; it calls readCapability(...) ${String(checkCalls)} time(s) (E18, E19, N7)`,
    );
  }
  for (const pattern of [
    /\bngOnInit\b/,
    /\bngAfterViewInit\b/,
    /\bngOnChanges\b/,
    /\bconstructor\s*\(/,
    /\beffect\s*\(/,
  ]) {
    if (pattern.test(code)) {
      throw new Error(
        `${what}: ${COMPONENT_REL} calls nothing on load, render or route entry; its code carries ${String(pattern)} (E18, N7)`,
      );
    }
  }
  if (!code.includes('if (!this.canRequest()) return;')) {
    throw new Error(
      `${what}: ${COMPONENT_REL} guards the one explainFacts call behind canRequest(), so an absence answer makes no request (E18, E20)`,
    );
  }
  if ([...code.matchAll(/data-testid="explain"/g)].length !== 1) {
    throw new Error(
      `${what}: ${COMPONENT_REL} offers one explicit request affordance with data-testid="explain"; the marker appears ${String([...code.matchAll(/data-testid="explain"/g)].length)} time(s) (E18, N7)`,
    );
  }
  if (!code.includes('(click)="explain()"')) {
    throw new Error(
      `${what}: ${COMPONENT_REL} binds the one data-testid="explain" affordance to the explicit click handler (E18, N7)`,
    );
  }
}

/**
 * The invented-answer scan: the prompt answer is written in exactly one place, only from
 * `result.text`, and only inside the `result.ok` branch; an empty search space is refused by name.
 * @param {string} source
 * @param {string} what
 */
function pinNoInventedAnswer(source, what) {
  assert.ok(
    typeof source === 'string' && source.trim() !== '',
    `${what} (${COMPONENT_REL}): the answer search space is empty, so the scan refuses by name (AC1, E19)`,
  );
  const code = stripComments(source);
  if (code.trim() === '') {
    throw new Error(
      `${what} (${COMPONENT_REL}): the answer search space is empty once comments are stripped, so the scan refuses by name (E19, E20)`,
    );
  }
  const setters = [
    ...code.matchAll(/promptAnswerText\.set\s*\(\s*([\s\S]*?)\)/g),
  ]
    .map((match) => (match[1] ?? '').trim())
    .filter((value) => value !== 'null');
  if (setters.length !== 1) {
    throw new Error(
      `${what}: ${COMPONENT_REL} writes the prompt answer in exactly one place, only when a call was made; it writes it ${String(setters.length)} time(s): ${JSON.stringify(setters)} (E19, E20, N7)`,
    );
  }
  if (setters[0] !== 'result.text') {
    throw new Error(
      `${what}: ${COMPONENT_REL} renders no answer it invented; it sets ${JSON.stringify(setters[0])} where result.text belongs (E19, E20, N7)`,
    );
  }
  if (
    !/if\s*\(\s*result\.ok\s*\)\s*\{\s*this\.promptAnswerText\.set\(result\.text\);/.test(
      code,
    )
  ) {
    throw new Error(
      `${what}: ${COMPONENT_REL} renders a prompt answer only inside the result.ok branch (E19, E20, N7)`,
    );
  }
}

/**
 * Evaluates the committed component under Node's type stripping and imports it from its own text.
 * The presentation decorator is removed in the in-memory copy only because Node supports no
 * decorator syntax, and the three imports resolve to data-URL stubs (angular core, the panel prompt
 * service) and to the committed view itself; the committed file on disk is never written.
 * @param {string} [source]
 */
async function loadComponent(source = COMPONENT_SOURCE) {
  const stripped = stripTypeScriptTypes(source, { mode: 'strip' });
  const decoratorStart = stripped.indexOf('@Component(');
  assert.notEqual(
    decoratorStart,
    -1,
    `${COMPONENT_REL} carries no @Component decorator under node's type stripping`,
  );
  const decoratorEnd = stripped.indexOf(
    '})\nexport class StoryExplainComponent',
    decoratorStart,
  );
  assert.notEqual(
    decoratorEnd,
    -1,
    `${COMPONENT_REL} carries no closing decorator before export class StoryExplainComponent`,
  );
  let rewritten =
    stripped.slice(0, decoratorStart) + stripped.slice(decoratorEnd + 2);
  for (const [anchor, replacement] of [
    ["from '@angular/core'", `from '${CORE_STUB_URL}'`],
    ["from './extension-prompt.service'", `from '${PROMPT_STUB_URL}'`],
    [
      "from './prompt-capability-guidance.component'",
      `from '${GUIDANCE_STUB_URL}'`,
    ],
    [
      "from '../../../../src/panel/story-explain-view'",
      `from '${VIEW_STUB_URL}'`,
    ],
  ]) {
    assert.equal(
      rewritten.split(anchor).length - 1,
      1,
      `${COMPONENT_REL} must import ${anchor} exactly once so the in-memory copy loads`,
    );
    rewritten = rewritten.replace(anchor, replacement);
  }
  const component = await import(dataUrl(rewritten));
  assert.equal(
    typeof component.StoryExplainComponent,
    'function',
    `${COMPONENT_REL} exports no StoryExplainComponent under node's type stripping`,
  );
  assert.equal(
    typeof component.explainFactsOf,
    'function',
    `${COMPONENT_REL} exports no explainFactsOf under node's type stripping`,
  );
  assert.ok(
    component.SAMPLE_EXPLANATION !== null &&
      typeof component.SAMPLE_EXPLANATION === 'object',
    `${COMPONENT_REL} exports no SAMPLE_EXPLANATION under node's type stripping`,
  );
  return component;
}

/** A substituted panel prompt service, shaped as the panel's own ExtensionPromptService answers. */
function promptStub(options = {}) {
  const state = {
    ready: options.ready ?? true,
    available: options.available ?? true,
    capability:
      options.capability ??
      (options.available === false || options.ready === false
        ? 'no-prompt-api'
        : 'ready'),
    ok: options.ok ?? true,
    text: options.text ?? 'the prompt answer',
    calls: [],
  };
  return {
    state,
    ready: () => state.ready,
    capability: () => state.capability,
    readCapability: async () => {
      state.calls.push({ kind: 'readCapability' });
      if (!state.available) {
        state.ready = false;
        state.capability = 'no-prompt-api';
      } else {
        state.ready = true;
        state.capability = 'ready';
      }
      return state.capability;
    },
    checkAvailability: async () => {
      state.calls.push({ kind: 'checkAvailability' });
      if (!state.available) state.ready = false;
      return state.ready;
    },
    explainFacts: async (facts = []) => {
      state.calls.push({ kind: 'explainFacts', facts: [...facts] });
      if (!state.ok) return { ok: false, error: 'the prompt failed' };
      return { ok: true, text: state.text };
    },
  };
}

// ------------------------------------------------------------------ the purity scan ----

const URL_SIGNALS = ['iframe.html', 'index.json', 'stories.json', '/mcp'];

/** The tokens the pure join may never name: DOM access, page global, URL, network, host, clock, record. */
const JOIN_PURITY_RULES = [
  { kind: 'DOM access', pattern: /\bdocument\b/ },
  {
    kind: 'DOM access',
    pattern:
      /\b(querySelector|querySelectorAll|getElementById|createElement|getElementsBy[A-Za-z]+|textContent|innerText|innerHTML|nodeValue|dataset|addEventListener|dispatchEvent)\b/,
  },
  {
    kind: 'page global read',
    pattern:
      /\b(window|navigator|self|top|parent|frames|location|history|localStorage|sessionStorage|chrome)\b/,
  },
  { kind: 'page global read', pattern: /__STORYBOOK_[A-Z0-9_]+/ },
  {
    kind: 'URL pattern',
    pattern: /iframe\.html|index\.json|stories\.json|\/mcp|https?:\/\//,
  },
  {
    kind: 'network call',
    pattern: /\bfetch\s*\(|\bXMLHttpRequest\b|\bsendBeacon\b|\bWebSocket\b/,
  },
  {
    kind: 'host or module read',
    pattern: /\b(console|process|require|import|eval)\b|\bnew\s+Function\b/,
  },
  {
    kind: 'clock read',
    pattern: /\b(Date|performance|setTimeout|setInterval)\b/,
  },
  {
    kind: 'third record read',
    pattern: /research\/raw\/[A-Za-z0-9._/-]+|\breadFile(?:Sync)?\b/,
  },
  { kind: 'third record read', pattern: /\b[A-Za-z0-9-]+\.json\b/ },
];

/** The tokens the display module may never name: page read, record read or global read. */
const VIEW_PURITY_RULES = [
  {
    kind: 'page read',
    pattern:
      /\b(window|document|navigator|self|top|parent|frames|location|history|chrome)\b/,
  },
  { kind: 'page read', pattern: /__STORYBOOK_[A-Z0-9_]+/ },
  {
    kind: 'global read',
    pattern: /\b(globalThis|process|console|require|eval)\b/,
  },
  { kind: 'module read', pattern: /\bimport\b/ },
  {
    kind: 'record read',
    pattern: /\b(readFile|readFileSync|writeFileSync|XMLHttpRequest)\b/,
  },
  { kind: 'record read', pattern: /research\/raw\/[A-Za-z0-9._/-]+/ },
  { kind: 'record read', pattern: /\b[A-Za-z0-9-]+\.json\b/ },
  {
    kind: 'network call',
    pattern: /\bfetch\s*\(|\bsendBeacon\b|\bWebSocket\b/,
  },
  {
    kind: 'URL pattern',
    pattern: /iframe\.html|index\.json|stories\.json|\/mcp|https?:\/\//,
  },
  {
    kind: 'clock read',
    pattern: /\b(Date|performance|setTimeout|setInterval)\b/,
  },
];

/** The tokens the component may never name: page read, record read or global read. */
const COMPONENT_PURITY_RULES = [
  {
    kind: 'page read',
    pattern:
      /\b(window|document|navigator|self|top|parent|frames|location|history|chrome)\b/,
  },
  { kind: 'page read', pattern: /__STORYBOOK_[A-Z0-9_]+/ },
  {
    kind: 'global read',
    pattern: /\b(globalThis|process|console|require|eval)\b/,
  },
  {
    kind: 'record read',
    pattern: /\b(readFile|readFileSync|writeFileSync|XMLHttpRequest)\b/,
  },
  { kind: 'record read', pattern: /research\/raw\/[A-Za-z0-9._/-]+/ },
  { kind: 'record read', pattern: /\b[A-Za-z0-9-]+\.json\b/ },
  {
    kind: 'network call',
    pattern: /\bfetch\s*\(|\bsendBeacon\b|\bWebSocket\b/,
  },
  {
    kind: 'URL pattern',
    pattern: /iframe\.html|index\.json|stories\.json|\/mcp|https?:\/\//,
  },
  {
    kind: 'clock read',
    pattern: /\b(Date|performance|setTimeout|setInterval)\b/,
  },
];

/**
 * The purity scan: over the files it is handed and those files only, every finding names the file,
 * the kind of token and the token found. An empty or missing search space is an error naming the
 * file, never a pass over nothing.
 * @param {Array<{ path: string, source: unknown }>} entries
 * @param {Array<{ kind: string, pattern: RegExp }>} rules
 * @returns {{ examined: string[], findings: Array<{ path: string, kind: string, found: string }> }}
 */
function scanPurity(entries, rules) {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error(
      'the purity scan was handed no file to examine: an empty search space is an error naming the file, never a pass (AC1, E17)',
    );
  }
  /** @type {Array<{ path: string, kind: string, found: string }>} */
  const findings = [];
  const examined = [];
  const seen = new Set();
  for (const entry of entries) {
    const path = entry?.path;
    if (typeof path !== 'string' || path === '') {
      throw new Error(
        'the purity scan was handed an entry with no path: the search space cannot be named file by file, and an unnamed search space is an error naming the file, never a pass (AC1, E17)',
      );
    }
    examined.push(path);
    if (typeof entry.source !== 'string') {
      throw new Error(
        `${path} was not read: the search space is missing ${path}, and a missing file is an error naming the file, never a pass (AC1, E17)`,
      );
    }
    if (entry.source.trim() === '') {
      throw new Error(
        `${path} is empty: the search space is empty at ${path}, and an empty search space is an error naming the file, never a pass (AC1, E17)`,
      );
    }
    const body = stripComments(entry.source);
    if (body.trim() === '') {
      throw new Error(
        `${path} carries no code once its comments are stripped: the search space is empty at ${path}, and an empty search space is an error naming the file, never a pass (AC1, E17)`,
      );
    }
    for (const rule of rules) {
      const flags = rule.pattern.flags.includes('g')
        ? rule.pattern.flags
        : `${rule.pattern.flags}g`;
      const pattern = new RegExp(rule.pattern.source, flags);
      let match = pattern.exec(body);
      while (match !== null) {
        const key = `${path}|${rule.kind}|${match[0]}`;
        if (!seen.has(key)) {
          seen.add(key);
          findings.push({ path: path, kind: rule.kind, found: match[0] });
        }
        if (match[0] === '') pattern.lastIndex += 1;
        if (pattern.lastIndex > body.length) break;
        match = pattern.exec(body);
      }
    }
  }
  return { examined: examined, findings: findings };
}

/** One finding, written with what was found, the file it was found in and the scan's refusal. */
function purityFindingMessage(finding) {
  return (
    `${finding.path} names ${finding.kind} ${JSON.stringify(finding.found)} — ` +
    'the purity scan refuses the join any DOM access, page global, URL pattern, clock read, network call or third record and the view and component any page read, record read or global read (E17)'
  );
}

/**
 * The scan's pin: the search space is exactly the expected files and nothing was found. A finding
 * reddens naming the file it was found in and the token it found there.
 * @param {{ examined: string[], findings: Array<{ path: string, kind: string, found: string }> }} report
 * @param {string[]} expectedPaths
 * @param {string} what
 */
function pinPurityClean(report, expectedPaths, what) {
  assert.deepEqual(
    [...report.examined].sort(),
    [...expectedPaths].sort(),
    `${what}: the scan examined ${JSON.stringify(report.examined)} where the search space is the file(s) ${JSON.stringify(expectedPaths)}: an empty or short search space is an error naming the file, never a pass (AC1, E17)`,
  );
  if (report.findings.length > 0) {
    assert.fail(report.findings.map(purityFindingMessage).join('\n'));
  }
}

// ------------------------------------------------------------------ the landed suite ----

/**
 * Runs one landed suite in a throwaway copy of the files it reads, under the OS temp directory and
 * removed in `finally`. `mutation` replaces one file's text in the copy, so the mutant is a real
 * run of a real suite over a mutated source and the tree itself is never written.
 * @param {string} suite
 * @param {string[]} copies
 * @param {{ rel: string, apply: (text: string) => string } | null} mutation
 * @returns {{ status: number | null, output: string, flat: string, counts: { tests: number, pass: number, fail: number } }}
 */
function runSuiteInCopy(suite, copies, mutation) {
  const root = mkdtempSync(join(tmpdir(), 'm077-story-explain-mutants-'));
  THROWAWAY_ROOTS.push(root);
  try {
    for (const rel of copies) {
      const to = join(root, ...rel.split('/'));
      mkdirSync(dirname(to), { recursive: true });
      const text =
        mutation !== null && mutation.rel === rel
          ? mutation.apply(committedText(rel))
          : committedText(rel);
      writeFileSync(to, text, 'utf8');
    }
    const env = { ...process.env };
    for (const key of Object.keys(env)) {
      if (key.startsWith('NODE_TEST_') || key === 'NODE_TEST_CONTEXT') {
        delete env[key];
      }
    }
    const result = spawnSync(
      process.execPath,
      ['--test', '--test-reporter=spec', suite],
      { cwd: root, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );
    assert.ok(
      result.error === undefined,
      `node --test could not run ${suite} in the throwaway copy: ${String(result.error)}`,
    );
    const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
    const counts = { tests: 0, pass: 0, fail: 0 };
    for (const match of output.matchAll(/^\u2139 (tests|pass|fail) (\d+)$/gm)) {
      const key = match[1];
      if (key === 'tests' || key === 'pass' || key === 'fail') {
        counts[key] = Number(match[2]);
      }
    }
    return {
      status: result.status,
      output: output,
      flat: output.replace(/\s+/g, ' '),
      counts: counts,
    };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/** The three files the landed join suite reads. */
const JOIN_SUITE_COPIES = [JOIN_SUITE_REL, JOIN_REL, RECORD_REL];

/** The declared test count of the landed join suite, readable off its own source. */
const JOIN_SUITE_DECLARATIONS = (JOIN_SUITE_SOURCE.match(/^\s*it\(/gm) ?? [])
  .length;

/**
 * Proves the landed join suite reddens over a mutated join in a throwaway copy.
 * @param {string} what
 * @param {string} anchor
 * @param {string} replacement
 * @param {string | null} expectedWord
 */
function assertLandedJoinSuiteReddens(what, anchor, replacement, expectedWord) {
  const run = runSuiteInCopy(JOIN_SUITE_REL, JOIN_SUITE_COPIES, {
    rel: JOIN_REL,
    apply: (text) => mutateSource(text, what, anchor, replacement),
  });
  assert.notEqual(
    run.status,
    0,
    `the landed join suite passed over ${what}: ${run.flat.slice(-600)}`,
  );
  assert.ok(
    run.counts.tests > 0 && run.counts.fail > 0,
    `the landed join suite must run its tests and redden over ${what}; counts were ${label(run.counts)}: ${run.flat.slice(-600)}`,
  );
  if (expectedWord !== null) {
    assert.ok(
      run.output.includes(expectedWord),
      `the landed join suite must redden naming ${JSON.stringify(expectedWord)}; it produced ${label(run.flat.slice(-900))}`,
    );
  }
  return run;
}

// =------------------------------------------------------------------------ the tests ----

describe('the untouched files run first (AC1)', () => {
  it('AC1: the committed join answers every recorded reading and the committed view and component render them before any mutant runs', async (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    const counts = [];
    for (const reading of readings) {
      const answer = pinExplained(
        plain(join(indexAnswer, reading.id)),
        expectedOfReading(reading),
        observedOf(indexAnswer, reading.id),
        `the recorded fixture reading for ${reading.id}`,
      );
      counts.push(answer.variantCount);
      assert.equal(
        answer.story.id,
        reading.id,
        `the explained story's id is the id the fixture entry carries verbatim, and ${label(reading.id)} explained ${label(answer.story.id)}`,
      );
    }
    assert.deepEqual(
      readings.map((reading) => reading.story.id),
      recordEntries().map((entry) => entry.id),
      "the recorded readings are the recorded entries, in the index's own order",
    );
    const view = await loadView();
    const sampleAnswer = plain(join(sampleStoryIndexAnswer(), readings[0].id));
    const viewAnswers = [
      ...readings.map((reading) =>
        plain(join(fixtureIndexAnswer(), reading.id)),
      ),
      ...absenceCases().map((entry) => plain(join(entry.input, entry.storyId))),
      {
        state: 'on-request',
        story: null,
        variants: null,
        variantCount: null,
        argsAbsence: null,
        reason: null,
        observed: null,
      },
      {
        state: 'no-language-model',
        story: null,
        variants: null,
        variantCount: null,
        argsAbsence: null,
        reason: null,
        observed: null,
      },
    ];
    for (const answer of viewAnswers) {
      const surface = view.storyExplainPanel(answer);
      pinSurface(
        surface,
        answer,
        Object.values(view.LABELS),
        `the untouched view over ${label(answer.state)}`,
      );
    }
    const component = await loadComponent();
    assert.deepEqual(
      plain(component.SAMPLE_EXPLANATION),
      sampleAnswer,
      `${COMPONENT_REL} SAMPLE_EXPLANATION is not the shipped join's own answer over the recorded fixture index`,
    );
    assert.deepEqual(
      component.explainFactsOf(component.SAMPLE_EXPLANATION),
      shapedFactsOf(component.SAMPLE_EXPLANATION),
      `${COMPONENT_REL} explainFactsOf does not yield the shaped fact list over the sample explanation`,
    );
    pinNoGenerationCopy(VIEW_SOURCE, VIEW_REL, 'the untouched view');
    pinNoGenerationCopy(
      COMPONENT_SOURCE,
      COMPONENT_REL,
      'the untouched component',
    );
    t.diagnostic(
      `untouched join: ${JOIN_REL} sha256 ${sha256(JOIN_SOURCE).slice(0, 12)}; view: ${VIEW_REL} sha256 ${sha256(VIEW_SOURCE).slice(0, 12)}, ${String(Object.keys(view.LABELS).length)} labels; component: ${COMPONENT_REL} sha256 ${sha256(COMPONENT_SOURCE).slice(0, 12)}; variant counts ${label(counts)}`,
    );
  });

  it('AC1: the landed join suite passes its declared tests in a throwaway copy before any mutant is proved against it', (t) => {
    const clean = runSuiteInCopy(JOIN_SUITE_REL, JOIN_SUITE_COPIES, null);
    assert.equal(
      clean.status,
      0,
      `the landed join suite must pass before any mutant is proved against it: ${clean.flat.slice(-800)}`,
    );
    assert.equal(
      clean.counts.fail,
      0,
      `the landed join suite must report no failed test: ${label(clean.counts)}`,
    );
    assert.equal(
      clean.counts.tests,
      JOIN_SUITE_DECLARATIONS,
      `the landed join suite ran ${String(clean.counts.tests)} test(s) where its own source declares ${String(JOIN_SUITE_DECLARATIONS)} it() blocks`,
    );
    assert.ok(
      clean.counts.pass === clean.counts.tests,
      `the landed join suite passed ${String(clean.counts.pass)} of ${String(clean.counts.tests)} test(s)`,
    );
    assert.ok(
      clean.output.includes(
        'the recorded fixture s three stories are explained with their own fields, variant rows and counts 2, 2 and 1',
      ),
      `the untouched run reads the recorded fixture: ${label(clean.flat.slice(-400))}`,
    );
    t.diagnostic(
      `untouched landed join suite: ${String(clean.counts.tests)} tests, ${String(clean.counts.pass)} pass, ${String(clean.counts.fail)} fail in a throwaway copy`,
    );
  });
});

describe('SC1: the seven-key answer, the variant rows and the exact code points (E1, E2, E4, N1)', () => {
  it('SC1 mutant: a dropped seventh field reddens naming the field dropped and the join file', (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    const expected = expectedOfReading(readings[0]);
    pinExplained(
      plain(join(indexAnswer, readings[0].id)),
      expected,
      observedOf(indexAnswer, readings[0].id),
      'the untouched join',
    );
    for (const field of ['observed', 'reason']) {
      const anchor =
        field === 'observed' ? OBSERVED_FIELD_LINE : REASON_FIELD_LINE;
      const mutated = mutateSource(
        JOIN_SOURCE,
        `the dropped ${field} field`,
        anchor,
        '',
      );
      const answered = plain(
        standaloneJoin(mutated)(indexAnswer, readings[0].id),
      );
      assert.equal(
        Object.hasOwn(answered, field),
        false,
        `the mutant drops the ${field} field — the bite`,
      );
      const failure = reddens(
        () => pinJoinAnswer(answered, `the dropped-${field} mutant`),
        `a dropped seventh field ${field}`,
      );
      assert.ok(
        failure.message.includes(field),
        `the refusal must name the dropped field ${field}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(JOIN_REL),
        `the refusal must name the join file ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `SC1 dropped-${field} mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('SC1 mutant: an eighth key added reddens naming the key and the join file', (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    pinExplained(
      plain(join(indexAnswer, readings[0].id)),
      expectedOfReading(readings[0]),
      observedOf(indexAnswer, readings[0].id),
      'the untouched join',
    );
    const replacement = `      reason: reason,
      observed: observed,
      notes: null,
    };`;
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the eighth key',
      ANSWER_FIELDS_ANCHOR,
      replacement,
    );
    const answered = plain(
      standaloneJoin(mutated)(indexAnswer, readings[0].id),
    );
    assert.deepEqual(
      Object.keys(answered).sort(),
      [...JOIN_ANSWER_KEYS, 'notes'].sort(),
      'the mutant answers an eighth field the contract does not name — the bite',
    );
    const failure = reddens(
      () => pinJoinAnswer(answered, 'the eighth-key mutant'),
      'an eighth key returning from the answer',
    );
    assert.ok(
      failure.message.includes('notes'),
      `the refusal must name the eighth key notes; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /eighth key/,
      `the refusal must say an eighth key is what it found; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(JOIN_REL),
      `the refusal must name the join file ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `SC1 eighth-key mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('SC1 mutant: a dropped variant row reddens naming the row and the count it moved', (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    const droppedRow = readings[0].variants[1];
    const replacement = '      if (i === matched) {';
    pinExplained(
      plain(join(indexAnswer, readings[0].id)),
      expectedOfReading(readings[0]),
      observedOf(indexAnswer, readings[0].id),
      'the untouched join',
    );
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the dropped variant row',
      VARIANT_ROWS_LOOP_LINE,
      replacement,
    );
    const answered = plain(
      standaloneJoin(mutated)(indexAnswer, readings[0].id),
    );
    assert.equal(
      answered.variants.length,
      1,
      "the mutant keeps only the explained story's own row and drops the other variant row — the bite",
    );
    assert.equal(
      answered.variantCount,
      1,
      'the dropped row moves the count with it, because the count is the list length',
    );
    const failure = reddens(
      () =>
        pinExplained(
          answered,
          expectedOfReading(readings[0]),
          observedOf(indexAnswer, readings[0].id),
          'the dropped-row mutant',
        ),
      'a dropped variant row',
    );
    assert.ok(
      failure.message.includes(droppedRow.id),
      `the refusal must name the dropped row's id ${droppedRow.id}; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /variants|variantCount/,
      `the refusal must name the variant rows or their count; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(JOIN_REL),
      `the refusal must name the join file ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assertLandedJoinSuiteReddens(
      'the dropped variant row',
      VARIANT_ROWS_LOOP_LINE,
      replacement,
      droppedRow.id,
    );
    t.diagnostic(
      `SC1 dropped-variant-row mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('SC1 mutant: merging two variant rows sharing an id reddens naming the duplicate and the count', (t) => {
    const join = standaloneJoin();
    const stories = [
      { id: 'dupe--default', title: 'Dupe One' },
      { id: 'dupe--default', title: 'Dupe Two' },
      { id: 'dupe--other', title: 'Dupe One' },
    ];
    const indexAnswer = indexAnswerOf(stories);
    const expected = {
      id: 'dupe--default',
      title: 'Dupe One',
      component: 'dupe',
      variant: 'default',
      variants: [
        { id: 'dupe--default', variant: 'default' },
        { id: 'dupe--default', variant: 'default' },
        { id: 'dupe--other', variant: 'other' },
      ],
      variantCount: 3,
      argsAbsence: NO_DECLARED_ARGS,
    };
    pinExplained(
      plain(join(indexAnswer, 'dupe--default')),
      expected,
      observedOf(indexAnswer, 'dupe--default'),
      'the untouched join',
    );
    const replacement =
      '      if (derivedComponentName(rows[i].id) === component && variants.every((row) => row.id !== rows[i].id)) {';
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the merged duplicate',
      VARIANT_ROWS_LOOP_LINE,
      replacement,
    );
    const answered = plain(
      standaloneJoin(mutated)(indexAnswer, 'dupe--default'),
    );
    assert.equal(
      answered.variants.length,
      2,
      'the mutant merges the two rows sharing an id — the bite',
    );
    assert.equal(answered.variantCount, 2);
    const failure = reddens(
      () =>
        pinExplained(
          answered,
          expected,
          observedOf(indexAnswer, 'dupe--default'),
          'the merged-duplicate mutant',
        ),
      'two variant rows sharing an id merged into one',
    );
    assert.match(
      failure.message,
      /variants|variantCount/,
      `the refusal must name the variant rows or their count; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('dupe--default'),
      `the refusal must name the duplicate row dupe--default; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `SC1 merged-duplicate mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('SC1 mutant: a trimmed, case-folded, Unicode-normalised or HTML-interpreted id, title, component or variant name reddens naming the field and value it changed', (t) => {
    const join = standaloneJoin();
    const decomposed = `e${String.fromCodePoint(0x301)}`;
    const precomposed = String.fromCodePoint(0xe9);
    const stripMarkup = (value) => value.replace(/<[^>]*>/g, '');
    const idAnchor = '        id: entry.id,';
    const titleAnchor = '        title: entry.title,';
    const componentAnchor = '        component: component,';
    const variantAnchor = '        variant: derivedVariantName(entry.id),';
    const rowIdAnchor = '          id: rows[i].id,';
    const rowVariantAnchor =
      '          variant: derivedVariantName(rows[i].id),';
    const cases = [
      {
        what: 'a trimmed id',
        stories: [{ id: ' app--Default ', title: ' T ' }],
        storyId: ' app--Default ',
        anchor: idAnchor,
        replacement: '        id: entry.id.trim(),',
        field: 'story.id',
      },
      {
        what: 'a trimmed title',
        stories: [{ id: 'app--default', title: '  App Title  ' }],
        storyId: 'app--default',
        anchor: titleAnchor,
        replacement: '        title: entry.title.trim(),',
        field: 'story.title',
      },
      {
        what: 'a trimmed component',
        stories: [{ id: ' app--default', title: 'T' }],
        storyId: ' app--default',
        anchor: componentAnchor,
        replacement: '        component: component.trim(),',
        field: 'story.component',
      },
      {
        what: 'a trimmed variant',
        stories: [{ id: 'app--Default ', title: 'T' }],
        storyId: 'app--Default ',
        anchor: variantAnchor,
        replacement: '        variant: derivedVariantName(entry.id).trim(),',
        field: 'story.variant',
      },
      {
        what: 'a trimmed variant row id',
        stories: [
          { id: ' app--default', title: 'T' },
          { id: ' app--other', title: 'T' },
        ],
        storyId: ' app--default',
        anchor: rowIdAnchor,
        replacement: '          id: rows[i].id.trim(),',
        field: 'variants',
      },
      {
        what: 'a trimmed variant row variant',
        stories: [{ id: 'app-- Default ', title: 'T' }],
        storyId: 'app-- Default ',
        anchor: rowVariantAnchor,
        replacement:
          '          variant: derivedVariantName(rows[i].id).trim(),',
        field: 'variants',
      },
      {
        what: 'a case-folded id',
        stories: [{ id: 'App--Default', title: 'T' }],
        storyId: 'App--Default',
        anchor: idAnchor,
        replacement: '        id: entry.id.toLowerCase(),',
        field: 'story.id',
      },
      {
        what: 'a case-folded title',
        stories: [{ id: 'app--default', title: 'App Title' }],
        storyId: 'app--default',
        anchor: titleAnchor,
        replacement: '        title: entry.title.toLowerCase(),',
        field: 'story.title',
      },
      {
        what: 'a case-folded component',
        stories: [{ id: 'App--default', title: 'T' }],
        storyId: 'App--default',
        anchor: componentAnchor,
        replacement: '        component: component.toLowerCase(),',
        field: 'story.component',
      },
      {
        what: 'a case-folded variant',
        stories: [{ id: 'app--Default', title: 'T' }],
        storyId: 'app--Default',
        anchor: variantAnchor,
        replacement:
          '        variant: derivedVariantName(entry.id).toLowerCase(),',
        field: 'story.variant',
      },
      {
        what: 'a case-folded variant row id',
        stories: [{ id: 'App--default', title: 'T' }],
        storyId: 'App--default',
        anchor: rowIdAnchor,
        replacement: '          id: rows[i].id.toLowerCase(),',
        field: 'variants',
      },
      {
        what: 'a case-folded variant row variant',
        stories: [{ id: 'app--Default', title: 'T' }],
        storyId: 'app--Default',
        anchor: rowVariantAnchor,
        replacement:
          '          variant: derivedVariantName(rows[i].id).toLowerCase(),',
        field: 'variants',
      },
      {
        what: 'a Unicode-normalised id',
        stories: [{ id: `${decomposed}--default`, title: 'T' }],
        storyId: `${decomposed}--default`,
        anchor: idAnchor,
        replacement: "        id: entry.id.normalize('NFC'),",
        field: 'story.id',
        expectedValue: `${precomposed}--default`,
      },
      {
        what: 'a Unicode-normalised title',
        stories: [{ id: 'app--default', title: `Cafe${decomposed}` }],
        storyId: 'app--default',
        anchor: titleAnchor,
        replacement: "        title: entry.title.normalize('NFC'),",
        field: 'story.title',
        expectedValue: `Cafe${precomposed}`,
      },
      {
        what: 'a Unicode-normalised component',
        stories: [{ id: `${decomposed}--default`, title: 'T' }],
        storyId: `${decomposed}--default`,
        anchor: componentAnchor,
        replacement: "        component: component.normalize('NFC'),",
        field: 'story.component',
        expectedValue: precomposed,
      },
      {
        what: 'a Unicode-normalised variant',
        stories: [{ id: `app--${decomposed}`, title: 'T' }],
        storyId: `app--${decomposed}`,
        anchor: variantAnchor,
        replacement:
          "        variant: derivedVariantName(entry.id).normalize('NFC'),",
        field: 'story.variant',
        expectedValue: precomposed,
      },
      {
        what: 'a Unicode-normalised variant row id',
        stories: [{ id: `${decomposed}--default`, title: 'T' }],
        storyId: `${decomposed}--default`,
        anchor: rowIdAnchor,
        replacement: "          id: rows[i].id.normalize('NFC'),",
        field: 'variants',
        expectedValue: `${precomposed}--default`,
      },
      {
        what: 'a Unicode-normalised variant row variant',
        stories: [{ id: `app--${decomposed}`, title: 'T' }],
        storyId: `app--${decomposed}`,
        anchor: rowVariantAnchor,
        replacement:
          "          variant: derivedVariantName(rows[i].id).normalize('NFC'),",
        field: 'variants',
        expectedValue: precomposed,
      },
      {
        what: 'an HTML-interpreted id',
        stories: [{ id: 'app--<b>x</b>', title: 'T' }],
        storyId: 'app--<b>x</b>',
        anchor: idAnchor,
        replacement: `        id: stripMarkup(entry.id),`,
        field: 'story.id',
        expectedValue: 'app--x',
        helper: true,
      },
      {
        what: 'an HTML-interpreted title',
        stories: [{ id: 'app--default', title: 'Storybook <b>bold</b>' }],
        storyId: 'app--default',
        anchor: titleAnchor,
        replacement: `        title: stripMarkup(entry.title),`,
        field: 'story.title',
        expectedValue: 'Storybook bold',
        helper: true,
      },
      {
        what: 'an HTML-interpreted component',
        stories: [{ id: 'app<b>--default', title: 'T' }],
        storyId: 'app<b>--default',
        anchor: componentAnchor,
        replacement: `        component: stripMarkup(component),`,
        field: 'story.component',
        expectedValue: 'app',
        helper: true,
      },
      {
        what: 'an HTML-interpreted variant',
        stories: [{ id: 'app--<i>x</i>', title: 'T' }],
        storyId: 'app--<i>x</i>',
        anchor: variantAnchor,
        replacement: `        variant: stripMarkup(derivedVariantName(entry.id)),`,
        field: 'story.variant',
        expectedValue: 'x',
        helper: true,
      },
      {
        what: 'an HTML-interpreted variant row id',
        stories: [{ id: 'app--<b>x</b>', title: 'T' }],
        storyId: 'app--<b>x</b>',
        anchor: rowIdAnchor,
        replacement: `          id: stripMarkup(rows[i].id),`,
        field: 'variants',
        expectedValue: 'app--x',
        helper: true,
      },
      {
        what: 'an HTML-interpreted variant row variant',
        stories: [{ id: 'app--<i>x</i>', title: 'T' }],
        storyId: 'app--<i>x</i>',
        anchor: rowVariantAnchor,
        replacement: `          variant: stripMarkup(derivedVariantName(rows[i].id)),`,
        field: 'variants',
        expectedValue: 'x',
        helper: true,
      },
    ];
    assert.ok(cases.length > 0, 'the transformation search space is non-empty');
    for (const entry of cases) {
      const indexAnswer = indexAnswerOf(entry.stories);
      const untouched = plain(join(indexAnswer, entry.storyId));
      assert.equal(
        untouched.state,
        'explained',
        `the untouched join explains ${label(entry.storyId)} before the ${entry.what} mutant`,
      );
      const expected = expectedOfAnswer(untouched);
      pinExplained(
        untouched,
        expected,
        observedOf(indexAnswer, entry.storyId),
        'the untouched join',
      );
      const raw = JOIN_SOURCE;
      let mutated;
      if (entry.helper === true) {
        // The HTML-interpretation mutants call a helper declared in the mutant source only.
        const withHelper = mutateSource(
          raw,
          `${entry.what} helper`,
          "  const EXPLAINED = 'explained';",
          `  const EXPLAINED = 'explained';\n  const stripMarkup = (value) => value.replace(/<[^>]*>/g, '');`,
        );
        mutated = mutateSource(
          withHelper,
          entry.what,
          entry.anchor,
          entry.replacement,
        );
      } else {
        mutated = mutateSource(
          raw,
          entry.what,
          entry.anchor,
          entry.replacement,
        );
      }
      const mutatedJoin = standaloneJoin(mutated);
      const answered = plain(mutatedJoin(indexAnswer, entry.storyId));
      if (entry.field === 'variants') {
        assert.notDeepEqual(
          answered.variants,
          expected.variants,
          `the ${entry.what} mutant moves the variant rows — the bite`,
        );
      } else {
        const key = entry.field.split('.')[1];
        assert.notEqual(
          answered.story[key],
          expected[key],
          `the ${entry.what} mutant moves ${entry.field} — the bite`,
        );
      }
      const failure = reddens(
        () =>
          pinExplained(
            answered,
            expected,
            observedOf(indexAnswer, entry.storyId),
            `the ${entry.what} mutant`,
          ),
        entry.what,
      );
      assert.ok(
        failure.message.includes(entry.field),
        `the refusal for ${entry.what} must name the field ${entry.field}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(JOIN_REL),
        `the refusal for ${entry.what} must name the join file ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      if (entry.expectedValue !== undefined) {
        assert.ok(
          failure.message.includes(entry.expectedValue),
          `the refusal for ${entry.what} must name the value it changed (${label(entry.expectedValue)}); it produced ${label(failure.message.slice(0, 400))}`,
        );
      }
      t.diagnostic(
        `SC1 ${entry.what} mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('SC1 mutant: an invented value or a value read from the title reddens naming the field and value it changed', (t) => {
    const join = standaloneJoin();
    const entries = recordEntries();
    const readings = recordReadings();
    const indexAnswer = fixtureIndexAnswer();
    const expected = expectedOfReading(readings[0]);
    pinExplained(
      plain(join(indexAnswer, readings[0].id)),
      expected,
      observedOf(indexAnswer, readings[0].id),
      'the untouched join',
    );
    const invented = mutateSource(
      JOIN_SOURCE,
      'the invented title',
      '        title: entry.title,',
      "        title: 'invented title',",
    );
    const inventedAnswer = plain(
      standaloneJoin(invented)(indexAnswer, readings[0].id),
    );
    assert.equal(
      inventedAnswer.story.title,
      'invented title',
      'the invented-title mutant reports a value the index does not carry — the bite',
    );
    const inventedFailure = reddens(
      () =>
        pinExplained(
          inventedAnswer,
          expected,
          observedOf(indexAnswer, readings[0].id),
          'the invented-title mutant',
        ),
      'an invented title',
    );
    assert.ok(
      inventedFailure.message.includes('story.title'),
      `the refusal must name story.title; it produced ${label(inventedFailure.message.slice(0, 400))}`,
    );
    assert.ok(
      inventedFailure.message.includes('invented title'),
      `the refusal must name the invented value; it produced ${label(inventedFailure.message.slice(0, 400))}`,
    );
    assert.ok(
      inventedFailure.message.includes(JOIN_REL),
      `the refusal must name the join file ${JOIN_REL}; it produced ${label(inventedFailure.message.slice(0, 400))}`,
    );
    const titleDerived = mutateSource(
      JOIN_SOURCE,
      'the title-derived component',
      '        component: component,',
      '        component: entry.title,',
    );
    const titleAnswer = plain(
      standaloneJoin(titleDerived)(indexAnswer, readings[0].id),
    );
    assert.equal(
      titleAnswer.story.component,
      entries[0].title,
      'the title-derived-component mutant reads the component from the title — the bite',
    );
    const titleFailure = reddens(
      () =>
        pinExplained(
          titleAnswer,
          expected,
          observedOf(indexAnswer, readings[0].id),
          'the title-derived-component mutant',
        ),
      'a component value read from the title',
    );
    assert.ok(
      titleFailure.message.includes('story.component'),
      `the refusal must name story.component; it produced ${label(titleFailure.message.slice(0, 400))}`,
    );
    assert.ok(
      titleFailure.message.includes(entries[0].title),
      `the refusal must name the title value it read (${label(entries[0].title)}); it produced ${label(titleFailure.message.slice(0, 400))}`,
    );
    assert.ok(
      titleFailure.message.includes(JOIN_REL),
      `the refusal must name the join file ${JOIN_REL}; it produced ${label(titleFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `SC1 invented/title-derived mutants red: ${inventedFailure.message.split('\n')[0]} | ${titleFailure.message.split('\n')[0]}`,
    );
  });
});

describe('SC2: the named absence of declared args and the absences (E6, N2)', () => {
  it('SC2 mutant: an empty list, an empty object, a zero count or an invented arg in place of no-declared-args reddens naming the absence', (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    const expected = expectedOfReading(readings[0]);
    const replacements = [
      { what: 'an empty list', text: '[]', spelled: '[]' },
      { what: 'an empty object', text: '{}', spelled: '{}' },
      { what: 'a zero count', text: '0', spelled: '0' },
      { what: 'an invented arg', text: "'label'", spelled: '"label"' },
    ];
    for (const mutant of replacements) {
      pinExplained(
        plain(join(indexAnswer, readings[0].id)),
        expected,
        observedOf(indexAnswer, readings[0].id),
        'the untouched join',
      );
      const replacement = `      ${mutant.text},
      null,
      observed,
    );`;
      const mutated = mutateSource(
        JOIN_SOURCE,
        `the ${mutant.what} for no-declared-args`,
        EXPLAINED_ARGS_ANCHOR,
        replacement,
      );
      const answered = plain(
        standaloneJoin(mutated)(indexAnswer, readings[0].id),
      );
      assert.notEqual(
        answered.argsAbsence,
        NO_DECLARED_ARGS,
        `the ${mutant.what} mutant replaces the named absence with ${mutant.text} — the bite`,
      );
      const failure = reddens(
        () =>
          pinExplained(
            answered,
            expected,
            observedOf(indexAnswer, readings[0].id),
            `the ${mutant.what} args mutant`,
          ),
        `${mutant.what} standing where no-declared-args belongs`,
      );
      assert.ok(
        failure.message.includes('argsAbsence'),
        `the refusal must name argsAbsence; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(NO_DECLARED_ARGS),
        `the refusal must name the absence ${NO_DECLARED_ARGS} it replaced; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(mutant.spelled),
        `the refusal must name the replacement ${mutant.spelled}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(JOIN_REL),
        `the refusal must name the join file ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `SC2 ${mutant.what} args mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
    assertLandedJoinSuiteReddens(
      'the empty-list argsAbsence',
      EXPLAINED_ARGS_ANCHOR,
      `      [],
      null,
      observed,
    );`,
      NO_DECLARED_ARGS,
    );
  });

  it('SC2: every named absence carries null for story, variants, variantCount and argsAbsence, and the explained story names no args row', (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    for (const reading of readings) {
      const answer = pinExplained(
        plain(join(indexAnswer, reading.id)),
        expectedOfReading(reading),
        observedOf(indexAnswer, reading.id),
        `the explained reading ${reading.id}`,
      );
      assert.equal(answer.argsAbsence, NO_DECLARED_ARGS);
      assert.equal(Object.hasOwn(answer, 'args'), false);
      assert.equal(Object.hasOwn(answer, 'argsCount'), false);
    }
    for (const entry of absenceCases()) {
      pinAbsent(
        plain(join(entry.input, entry.storyId)),
        entry.state,
        entry.reason,
        `the untouched join over ${entry.what}`,
      );
    }
    t.diagnostic(
      `SC2 absences: ${String(absenceCases().length)} named absence cases carry four nulls and the closed absence word only in the explained state`,
    );
  });
});

describe('SC3: the variant count is the variant row list length and never a hardcoded number (E8, N3)', () => {
  it("SC3 mutant: the index total 3 hardcoded for every story reddens naming the number it reported against the index's own entries", (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    const replacement = `      3,
      NO_DECLARED_ARGS,`;
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the index total 3 for every story',
      EXPLAINED_COUNT_ANCHOR,
      replacement,
    );
    const mutantJoin = standaloneJoin(mutated);
    for (const reading of [readings[0], readings[readings.length - 1]]) {
      pinExplained(
        plain(join(indexAnswer, reading.id)),
        expectedOfReading(reading),
        observedOf(indexAnswer, reading.id),
        'the untouched join',
      );
      const answered = plain(mutantJoin(indexAnswer, reading.id));
      assert.equal(
        answered.variantCount,
        3,
        `the index-total mutant hardcodes 3 for ${reading.id} — the bite`,
      );
      const failure = reddens(
        () =>
          pinExplained(
            answered,
            expectedOfReading(reading),
            observedOf(indexAnswer, reading.id),
            'the index-total-count mutant',
          ),
        `the index total 3 reported for ${reading.id}`,
      );
      assert.ok(
        failure.message.includes('variantCount'),
        `the refusal must name variantCount; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes('3') &&
          failure.message.includes(String(reading.variantCount)),
        `the refusal must name 3 against the ${String(reading.variantCount)} the index's own entries yield; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(reading.story.component),
        `the refusal must name the component ${reading.story.component}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(JOIN_REL),
        `the refusal must name the join file ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `SC3 index-total mutant red for ${reading.id}: ${failure.message.split('\n')[0]}`,
      );
    }
    assertLandedJoinSuiteReddens(
      'the index total 3 for every story',
      EXPLAINED_COUNT_ANCHOR,
      replacement,
      'variantCount',
    );
  });

  it('SC3 mutant: a hardcoded count of 2 reddens on the story whose index entries yield 1, naming the number', (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    const reading = readings[readings.length - 1];
    const replacement = `      2,
      NO_DECLARED_ARGS,`;
    pinExplained(
      plain(join(indexAnswer, reading.id)),
      expectedOfReading(reading),
      observedOf(indexAnswer, reading.id),
      'the untouched join',
    );
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the hardcoded count 2',
      EXPLAINED_COUNT_ANCHOR,
      replacement,
    );
    const answered = plain(standaloneJoin(mutated)(indexAnswer, reading.id));
    assert.equal(
      answered.variantCount,
      2,
      `the hardcoded-2 mutant reports 2 for ${reading.id} where its entries yield 1 — the bite`,
    );
    const failure = reddens(
      () =>
        pinExplained(
          answered,
          expectedOfReading(reading),
          observedOf(indexAnswer, reading.id),
          'the hardcoded-2 mutant',
        ),
      'a hardcoded variant count of 2',
    );
    assert.ok(
      failure.message.includes('variantCount'),
      `the refusal must name variantCount; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('2') && failure.message.includes('1'),
      `the refusal must name 2 against 1; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(reading.story.component),
      `the refusal must name the component ${reading.story.component}; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(JOIN_REL),
      `the refusal must name the join file ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `SC3 hardcoded-2 mutant red: ${failure.message.split('\n')[0]}`,
    );
  });
});

describe('SC4: no remedy, suggested story, scaffolded or generated file, template, cause or command (E11, E12, E14, N4, N5)', () => {
  it('SC4: every line the view writes across every state is a label from its own table joined to a value the answer carries', async (t) => {
    const view = await loadView();
    assert.deepEqual(
      Object.values(view.LABELS),
      [
        'state',
        'id',
        'title',
        'component',
        'variant',
        'variantCount',
        'argsAbsence',
        'reason',
      ],
      `${VIEW_REL} LABELS is ${label(view.LABELS)} where the view's own eight rendered labels belong`,
    );
    assert.deepEqual(
      [...view.FIELDS],
      VIEW_FIELDS,
      `${VIEW_REL} FIELDS is ${label(view.FIELDS)} where the six rendered keys are ${label(VIEW_FIELDS)}`,
    );
    assert.deepEqual(
      [...view.STATES],
      VIEW_STATES,
      `${VIEW_REL} STATES is ${label(view.STATES)} where the six state words are ${label(VIEW_STATES)}`,
    );
    const labels = Object.values(view.LABELS);
    const join = standaloneJoin();
    const readings = recordReadings();
    const answers = [
      ...readings.map((reading) =>
        plain(join(fixtureIndexAnswer(), reading.id)),
      ),
      ...absenceCases().map((entry) => plain(join(entry.input, entry.storyId))),
      {
        state: 'on-request',
        story: null,
        variants: null,
        variantCount: null,
        argsAbsence: null,
        reason: null,
        observed: null,
      },
      {
        state: 'no-language-model',
        story: null,
        variants: null,
        variantCount: null,
        argsAbsence: null,
        reason: null,
        observed: null,
      },
    ];
    let rendered = 0;
    for (const answer of answers) {
      const surface = pinSurface(
        view.storyExplainPanel(answer),
        answer,
        labels,
        `the view over ${label(answer.state)}`,
      );
      rendered += surface.lines.length;
      assert.equal(
        surface.lines[0],
        `state: ${String(answer.state)}`,
        `${VIEW_REL} writes first line ${label(surface.lines[0])} where state ${label(answer.state)} belongs`,
      );
    }
    assert.ok(
      answers.length > 0 && rendered > 0,
      'the view state sweep rendered no state, so the line policy proves nothing',
    );
    t.diagnostic(
      `SC4 view labels ${label(labels)}; ${String(answers.length)} answers rendered across ${String(new Set(answers.map((answer) => answer.state)).size)} states in ${String(rendered)} lines, every line a label and a carried value`,
    );
  });

  it('SC4 mutant: a remedy, suggestedStory or generatedFile field added to the join answer reddens naming the key and the join file', (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const readings = recordReadings();
    const expected = expectedOfReading(readings[0]);
    const mutants = [
      { key: 'remedy', value: 'install the Storybook addon' },
      { key: 'suggestedStory', value: 'storybook-fixture--suggested' },
      { key: 'generatedFile', value: 'storybook-fixture.stories.ts' },
    ];
    for (const mutant of mutants) {
      pinExplained(
        plain(join(indexAnswer, readings[0].id)),
        expected,
        observedOf(indexAnswer, readings[0].id),
        'the untouched join',
      );
      const replacement = `      reason: reason,
      observed: observed,
      ${mutant.key}: ${JSON.stringify(mutant.value)},
    };`;
      const mutated = mutateSource(
        JOIN_SOURCE,
        `the ${mutant.key} field`,
        ANSWER_FIELDS_ANCHOR,
        replacement,
      );
      const answered = plain(
        standaloneJoin(mutated)(indexAnswer, readings[0].id),
      );
      assert.ok(
        Object.keys(answered).includes(mutant.key),
        `the mutant adds ${mutant.key} to the join answer — the bite`,
      );
      const failure = reddens(
        () => pinJoinAnswer(answered, `the ${mutant.key} field mutant`),
        `a ${mutant.key} field added to the join answer`,
      );
      assert.ok(
        failure.message.includes(mutant.key),
        `the refusal must name the key ${mutant.key} it added; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(mutant.value),
        `the refusal must name the value ${mutant.value} it added; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(JOIN_REL),
        `the refusal must name the join file ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `SC4 join ${mutant.key} field mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('SC4 mutant: a remedy, suggested story, scaffolded or generated file, template, cause or command added to a copy of the view or component reddens naming the string and the file', (t) => {
    pinNoGenerationCopy(VIEW_SOURCE, VIEW_REL, 'the untouched view');
    pinNoGenerationCopy(
      COMPONENT_SOURCE,
      COMPONENT_REL,
      'the untouched component',
    );
    const sentences = [
      'remedy: install the Storybook addon',
      'suggested story: storybook-fixture--suggested',
      'scaffold a stories file for this component',
      'generated file: storybook-fixture.stories.ts',
      'use the component template',
      'the cause is a missing args declaration',
      'run the storybook init command',
    ];
    for (const sentence of sentences) {
      const viewNote = `export const PANE_NOTE = ${JSON.stringify(sentence)};`;
      const viewMutant = mutateSource(
        VIEW_SOURCE,
        `the view copy ${sentence}`,
        VIEW_DECLARATION_ANCHOR,
        `${viewNote}\n${VIEW_DECLARATION_ANCHOR}`,
      );
      const viewFailure = reddens(
        () => pinNoGenerationCopy(viewMutant, VIEW_REL, 'the view copy mutant'),
        `a sentence naming ${sentence} added to the view`,
      );
      assert.ok(
        viewFailure.message.includes(sentence),
        `the view refusal must name the string ${JSON.stringify(sentence)} it added; it produced ${label(viewFailure.message.slice(0, 400))}`,
      );
      assert.ok(
        viewFailure.message.includes(VIEW_REL),
        `the view refusal must name ${VIEW_REL}; it produced ${label(viewFailure.message.slice(0, 400))}`,
      );
      const componentNote = `export const PANE_NOTE = ${JSON.stringify(sentence)};`;
      const componentMutant = mutateSource(
        COMPONENT_SOURCE,
        `the component copy ${sentence}`,
        COMPONENT_SAMPLE_ANCHOR,
        `${componentNote}\n${COMPONENT_SAMPLE_ANCHOR}`,
      );
      const componentFailure = reddens(
        () =>
          pinNoGenerationCopy(
            componentMutant,
            COMPONENT_REL,
            'the component copy mutant',
          ),
        `a sentence naming ${sentence} added to the component`,
      );
      assert.ok(
        componentFailure.message.includes(sentence),
        `the component refusal must name the string ${JSON.stringify(sentence)} it added; it produced ${label(componentFailure.message.slice(0, 400))}`,
      );
      assert.ok(
        componentFailure.message.includes(COMPONENT_REL),
        `the component refusal must name ${COMPONENT_REL}; it produced ${label(componentFailure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `SC4 copy mutant red: ${viewFailure.message.split('\n')[0]} | ${componentFailure.message.split('\n')[0]}`,
      );
    }
  });

  it('SC4 mutant: a sentence line added to the view output reddens naming the string, the line and the view file', async (t) => {
    const view = await loadView();
    const join = standaloneJoin();
    const readings = recordReadings();
    const answer = plain(join(fixtureIndexAnswer(), readings[0].id));
    pinSurface(
      view.storyExplainPanel(answer),
      answer,
      Object.values(view.LABELS),
      'the untouched view',
    );
    const added = 'remedy: install the Storybook addon';
    const replacement = `${VIEW_LINES_ANCHOR}\n  lines.push(${JSON.stringify(added)});`;
    const mutated = mutateSource(
      VIEW_SOURCE,
      'the remedy line',
      VIEW_LINES_ANCHOR,
      replacement,
    );
    const mutantView = await loadView(mutated);
    const surface = mutantView.storyExplainPanel(answer);
    assert.ok(
      surface.text.includes(added),
      `the mutant writes ${JSON.stringify(added)} to the view — the bite`,
    );
    const failure = reddens(
      () =>
        pinSurface(
          surface,
          answer,
          Object.values(mutantView.LABELS),
          'the remedy-line mutant',
        ),
      `${added} added to the view output`,
    );
    assert.ok(
      failure.message.includes(added),
      `the refusal must name the added line ${JSON.stringify(added)}; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('remedy'),
      `the refusal must name the word remedy it found; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(VIEW_REL),
      `the refusal must name the view file ${VIEW_REL}; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `SC4 view remedy-line mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('SC4 mutant: an absence answer replaced with an empty explanation, an empty variant list or a count 0 reddens naming the absence it replaced', (t) => {
    const join = standaloneJoin();
    const mutants = [
      {
        what: 'an empty explanation',
        field: 'story',
        nulls: `        {},
        null,
        null,
        null,`,
        value: {},
        phrase: 'never an empty explanation',
      },
      {
        what: 'an empty variant list',
        field: 'variants',
        nulls: `        null,
        [],
        null,
        null,`,
        value: [],
        phrase: 'never an empty variant list',
      },
      {
        what: 'a count 0',
        field: 'variantCount',
        nulls: `        null,
        null,
        0,
        null,`,
        value: 0,
        phrase: 'never a count 0',
      },
    ];
    for (const mutant of mutants) {
      for (const entry of absenceCases()) {
        pinAbsent(
          plain(join(entry.input, entry.storyId)),
          entry.state,
          entry.reason,
          `the untouched join over ${entry.what}`,
        );
        const tail =
          entry.state === 'story-not-in-index'
            ? 'STORY_NOT_IN_INDEX,'
            : 'index.reason,';
        const anchor = `        null,
        null,
        null,
        null,
        ${tail}`;
        const mutated = mutateSource(
          JOIN_SOURCE,
          `the absence ${mutant.what} for ${entry.reason}`,
          anchor,
          `${mutant.nulls}\n        ${tail}`,
        );
        const mutantJoin = standaloneJoin(mutated);
        const answered = plain(mutantJoin(entry.input, entry.storyId));
        assert.deepEqual(
          answered[mutant.field],
          mutant.value,
          `the ${mutant.what} mutant puts ${label(mutant.value)} in ${mutant.field} for ${entry.what} — the bite`,
        );
        const failure = reddens(
          () =>
            pinAbsent(
              answered,
              entry.state,
              entry.reason,
              `the ${mutant.what} absence mutant (${entry.what})`,
            ),
          `${mutant.what} standing where ${entry.reason} belongs`,
        );
        assert.ok(
          failure.message.includes(entry.reason),
          `the refusal must name the absence ${entry.reason} it replaced; it produced ${label(failure.message.slice(0, 400))}`,
        );
        assert.ok(
          failure.message.includes(mutant.field),
          `the refusal must name the field ${mutant.field} it replaced; it produced ${label(failure.message.slice(0, 400))}`,
        );
        assert.ok(
          failure.message.includes(mutant.phrase),
          `the refusal must say ${mutant.phrase}; it produced ${label(failure.message.slice(0, 400))}`,
        );
        assert.ok(
          failure.message.includes(JOIN_REL),
          `the refusal must name the join file ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
        );
        t.diagnostic(
          `SC4 ${entry.reason} ${mutant.what} mutant red: ${failure.message.split('\n')[0]}`,
        );
      }
    }
  });
});

describe('SC5: the explicit request, the shaped fact list and no invented answer (E18, E19, E20, N7)', () => {
  it('SC5: the untouched component calls the prompt only on an explicit request, sends exactly the shaped fact list and renders only what the prompt returns', async (t) => {
    const join = standaloneJoin();
    const readings = recordReadings();
    const sample = plain(join(sampleStoryIndexAnswer(), readings[0].id));
    const component = await loadComponent();
    assert.deepEqual(
      plain(component.SAMPLE_EXPLANATION),
      sample,
      `${COMPONENT_REL} SAMPLE_EXPLANATION is not the shipped join's own answer over the recorded fixture index`,
    );
    const facts = component.explainFactsOf(component.SAMPLE_EXPLANATION);
    pinFactList(facts, component.SAMPLE_EXPLANATION, 'the untouched component');
    assert.deepEqual(
      facts,
      shapedFactsOf(component.SAMPLE_EXPLANATION),
      `${COMPONENT_REL} explainFactsOf yields ${label(facts)} where the shaped fact list is ${label(shapedFactsOf(component.SAMPLE_EXPLANATION))}`,
    );
    pinNoAutomaticPromptCall(COMPONENT_SOURCE, 'the untouched component');
    pinNoInventedAnswer(COMPONENT_SOURCE, 'the untouched component');

    const prompt = promptStub();
    CORE.__setInjected(prompt);
    const instance = new component.StoryExplainComponent();
    const view = await loadView();
    assert.deepEqual(
      [...instance.surface().lines],
      view.storyExplainPanel(sample).lines,
      `${COMPONENT_REL} renders ${label([...instance.surface().lines])} where the view renders the sample explanation ${label(view.storyExplainPanel(sample).lines)}`,
    );
    assert.equal(
      prompt.state.calls.length,
      0,
      `${COMPONENT_REL} made a prompt call on construct or render before any explicit request`,
    );
    assert.equal(
      instance.canRequest(),
      true,
      `${COMPONENT_REL} offers the explicit request for an explained sample`,
    );
    await instance.explain();
    const explainCalls = prompt.state.calls.filter(
      (call) => call.kind === 'explainFacts',
    );
    assert.equal(
      explainCalls.length,
      1,
      `${COMPONENT_REL} must call explainFacts exactly once on the explicit request; it called it ${String(explainCalls.length)} time(s)`,
    );
    assert.deepEqual(
      explainCalls[0].facts,
      shapedFactsOf(sample),
      `${COMPONENT_REL} sent the prompt facts ${label(explainCalls[0].facts)} where the shaped fact list is ${label(shapedFactsOf(sample))}`,
    );
    pinFactList(
      explainCalls[0].facts,
      sample,
      'the explicit request over the sample',
    );
    assert.equal(
      instance.promptAnswerText(),
      'the prompt answer',
      `${COMPONENT_REL} rendered ${label(instance.promptAnswerText())} where the prompt returned "the prompt answer"`,
    );

    const unavailable = promptStub({ ready: false, available: false });
    CORE.__setInjected(unavailable);
    const absentInstance = new component.StoryExplainComponent();
    await absentInstance.explain();
    const checkCalls = unavailable.state.calls.filter(
      (call) => call.kind === 'readCapability',
    );
    const absentExplainCalls = unavailable.state.calls.filter(
      (call) => call.kind === 'explainFacts',
    );
    assert.equal(
      checkCalls.length,
      1,
      `${COMPONENT_REL} must read the prompt capability once on the explicit request when no model is ready`,
    );
    assert.equal(
      absentExplainCalls.length,
      0,
      `${COMPONENT_REL} called explainFacts with no model ready, where it must make no call and invent no answer`,
    );
    assert.equal(
      absentInstance.promptAnswerText(),
      null,
      `${COMPONENT_REL} rendered ${label(absentInstance.promptAnswerText())} with no model ready, where it renders no invented answer`,
    );
    assert.equal(
      absentInstance.requestNotice(),
      'no-language-model',
      `${COMPONENT_REL} stated ${label(absentInstance.requestNotice())} where the capability absence no-language-model belongs`,
    );

    const absenceAnswer = plain(
      join(
        { state: 'storybook-absent', reason: 'no-storybook-preview-global' },
        readings[0].id,
      ),
    );
    const absencePrompt = promptStub();
    CORE.__setInjected(absencePrompt);
    const absenceInstance = new component.StoryExplainComponent();
    absenceInstance.answer.set(absenceAnswer);
    assert.equal(
      absenceInstance.canRequest(),
      false,
      `${COMPONENT_REL} offered an explicit request for an absence-state answer`,
    );
    assert.deepEqual(
      component.explainFactsOf(absenceAnswer),
      [],
      `${COMPONENT_REL} shapes facts for an absence-state answer where a named absence yields no fact`,
    );
    await absenceInstance.explain();
    assert.equal(
      absencePrompt.state.calls.length,
      0,
      `${COMPONENT_REL} made a prompt call for an absence-state answer, where it makes none`,
    );
    t.diagnostic(
      `SC5 untouched component: ${String(shapedFactsOf(sample).length)} shaped facts, one explainFacts call on the explicit request, no call and no answer with no model ready or an absence-state answer`,
    );
  });

  it('SC5: the component spec substitutes ExtensionPromptService rather than reaching a real model', (t) => {
    assert.ok(
      SPEC_SOURCE.includes('provide: ExtensionPromptService'),
      `${SPEC_REL} does not provide ExtensionPromptService through TestBed, so a real prompt API could be reached`,
    );
    assert.ok(
      SPEC_SOURCE.includes('useValue: prompt'),
      `${SPEC_REL} does not substitute the prompt service with useValue, so a real model could be reached`,
    );
    assert.ok(
      SPEC_SOURCE.includes('class SubstitutedPrompt'),
      `${SPEC_REL} carries no substituted prompt service class`,
    );
    const specCode = stripComments(SPEC_SOURCE);
    for (const pattern of [
      /\bnew\s+LanguageModel\b/,
      /\bLanguageModel\s*\./,
      /\bwindow\s*\.\s*ai\b/,
      /\bglobalThis\s*\.\s*LanguageModel\b/,
      /\bchrome\s*\.\s*ai\b/,
      /@google\/genai|openai/,
    ]) {
      assert.equal(
        pattern.test(specCode),
        false,
        `${SPEC_REL} reaches a real model through ${String(pattern)}; the spec substitutes ExtensionPromptService and never a real model`,
      );
    }
    assert.ok(
      COMPONENT_SOURCE.includes('inject(ExtensionPromptService)'),
      `${COMPONENT_REL} does not inject the panel-local ExtensionPromptService`,
    );
    assert.equal(
      COMPONENT_SOURCE.includes('LanguageModel'),
      false,
      `${COMPONENT_REL} names LanguageModel, where the panel-local Prompt API is ExtensionPromptService`,
    );
    t.diagnostic(
      `SC5 spec substitution: ${SPEC_REL} provides ExtensionPromptService with useValue and names no real LanguageModel`,
    );
  });

  it('SC5 mutant: a call made without an explicit request reddens naming explainFacts and the component file', (t) => {
    pinNoAutomaticPromptCall(COMPONENT_SOURCE, 'the untouched component');
    const automaticCall = mutateSource(
      COMPONENT_SOURCE,
      'the automatic call',
      COMPONENT_CLASS_ANCHOR,
      `${COMPONENT_CLASS_ANCHOR}\n  private readonly leak = this.prompt.explainFacts([]);`,
    );
    const automaticFailure = reddens(
      () =>
        pinNoAutomaticPromptCall(automaticCall, 'the automatic-call mutant'),
      'a prompt call without an explicit request',
    );
    assert.ok(
      automaticFailure.message.includes('explainFacts'),
      `the refusal must name explainFacts; it produced ${label(automaticFailure.message.slice(0, 400))}`,
    );
    assert.ok(
      automaticFailure.message.includes('explicit'),
      `the refusal must say the call belongs only on the explicit request; it produced ${label(automaticFailure.message.slice(0, 400))}`,
    );
    assert.ok(
      automaticFailure.message.includes(COMPONENT_REL),
      `the refusal must name ${COMPONENT_REL}; it produced ${label(automaticFailure.message.slice(0, 400))}`,
    );
    const noAffordance = mutateSource(
      COMPONENT_SOURCE,
      'the missing explain affordance',
      'data-testid="explain">Explain</button>',
      'data-testid="go">Explain</button>',
    );
    const affordanceFailure = reddens(
      () =>
        pinNoAutomaticPromptCall(noAffordance, 'the missing-affordance mutant'),
      'a component with no explicit data-testid="explain" request',
    );
    assert.ok(
      affordanceFailure.message.includes('data-testid="explain"'),
      `the refusal must name data-testid="explain"; it produced ${label(affordanceFailure.message.slice(0, 400))}`,
    );
    assert.ok(
      affordanceFailure.message.includes(COMPONENT_REL),
      `the refusal must name ${COMPONENT_REL}; it produced ${label(affordanceFailure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `SC5 automatic-call mutant red: ${automaticFailure.message.split('\n')[0]}`,
    );
    t.diagnostic(
      `SC5 missing-affordance mutant red: ${affordanceFailure.message.split('\n')[0]}`,
    );
  });

  it('SC5 mutant: a fact list carrying a page value, a record value or a user value reddens naming the value and the component file', async (t) => {
    const clean = await loadComponent();
    pinFactList(
      clean.explainFactsOf(clean.SAMPLE_EXPLANATION),
      clean.SAMPLE_EXPLANATION,
      'the untouched component',
    );
    const mutants = [
      'page url: https://example.test/story-explain',
      'record: research/raw/m075-storybook-preview.json',
      'user: Ada Lovelace',
    ];
    for (const extraFact of mutants) {
      const mutated = mutateSource(
        COMPONENT_SOURCE,
        `the extra fact ${extraFact}`,
        COMPONENT_FACTS_ANCHOR,
        `  facts.push(${JSON.stringify(extraFact)});\n${COMPONENT_FACTS_ANCHOR}`,
      );
      const component = await loadComponent(mutated);
      const facts = component.explainFactsOf(component.SAMPLE_EXPLANATION);
      assert.ok(
        facts.includes(extraFact),
        `the mutant appends ${JSON.stringify(extraFact)} to the fact list — the bite`,
      );
      const failure = reddens(
        () =>
          pinFactList(
            facts,
            component.SAMPLE_EXPLANATION,
            `the extra-fact mutant (${extraFact})`,
          ),
        `a fact list carrying ${extraFact}`,
      );
      assert.ok(
        failure.message.includes(extraFact),
        `the refusal must name the value ${JSON.stringify(extraFact)} it added; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(COMPONENT_REL),
        `the refusal must name ${COMPONENT_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `SC5 extra-fact mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('SC5 mutant: an answer rendered when no call was made reddens naming the answer and the component file', (t) => {
    pinNoInventedAnswer(COMPONENT_SOURCE, 'the untouched component');
    const fabricated = mutateSource(
      COMPONENT_SOURCE,
      'the invented answer',
      COMPONENT_UNAVAILABLE_ANCHOR,
      `${COMPONENT_UNAVAILABLE_ANCHOR}\n      this.promptAnswerText.set('invented answer');`,
    );
    const failure = reddens(
      () => pinNoInventedAnswer(fabricated, 'the invented-answer mutant'),
      'an answer rendered when no call was made',
    );
    assert.ok(
      failure.message.includes('invented answer'),
      `the refusal must name the invented answer; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('exactly one place'),
      `the refusal must say the answer is written only where a call returned; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(COMPONENT_REL),
      `the refusal must name ${COMPONENT_REL}; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `SC5 invented-answer mutant red: ${failure.message.split('\n')[0]}`,
    );
  });
});

describe('the purity scan (E17)', () => {
  it('E17: the committed join, view and component pass the purity scan with comments stripped and no findings', (t) => {
    const joinReport = scanPurity(
      [{ path: JOIN_REL, source: JOIN_SOURCE }],
      JOIN_PURITY_RULES,
    );
    pinPurityClean(joinReport, [JOIN_REL], 'the committed join');
    assert.deepEqual(
      joinReport.findings,
      [],
      `${JOIN_REL} names a forbidden surface: ${joinReport.findings.map(purityFindingMessage).join('\n')}`,
    );
    const joinBody = stripComments(JOIN_SOURCE);
    assert.deepEqual(
      joinBody.match(/globalThis\.[A-Za-z_$][\w$]*/g),
      ['globalThis.angularAiStoryExplain', 'globalThis.storyExplain'],
      `${JOIN_REL} writes nothing into the page: its only global writes are its one publication to globalThis.angularAiStoryExplain and globalThis.storyExplain (E17)`,
    );
    const viewReport = scanPurity(
      [{ path: VIEW_REL, source: VIEW_SOURCE }],
      VIEW_PURITY_RULES,
    );
    pinPurityClean(viewReport, [VIEW_REL], 'the committed view');
    assert.deepEqual(
      viewReport.findings,
      [],
      `${VIEW_REL} names a forbidden read: ${viewReport.findings.map(purityFindingMessage).join('\n')}`,
    );
    const componentReport = scanPurity(
      [{ path: COMPONENT_REL, source: COMPONENT_SOURCE }],
      COMPONENT_PURITY_RULES,
    );
    pinPurityClean(componentReport, [COMPONENT_REL], 'the committed component');
    assert.deepEqual(
      componentReport.findings,
      [],
      `${COMPONENT_REL} names a forbidden read: ${componentReport.findings.map(purityFindingMessage).join('\n')}`,
    );
    for (const [rel, source] of [
      [JOIN_REL, JOIN_SOURCE],
      [VIEW_REL, VIEW_SOURCE],
      [COMPONENT_REL, COMPONENT_SOURCE],
    ]) {
      for (const signal of URL_SIGNALS) {
        assert.equal(
          stripComments(source).includes(signal),
          false,
          `${rel} names the URL-shaped signal ${signal}`,
        );
      }
    }
    t.diagnostic(
      `purity scan: ${JOIN_REL} ${String(stripComments(JOIN_SOURCE).length)} code characters, ${VIEW_REL} ${String(stripComments(VIEW_SOURCE).length)} code characters, ${COMPONENT_REL} ${String(stripComments(COMPONENT_SOURCE).length)} code characters, 0 findings; join global writes ${label(joinBody.match(/globalThis\.[A-Za-z_$][\w$]*/g))}`,
    );
  });

  it('E17: an empty or missing search space is refused by name, never passing over nothing', (t) => {
    const missing = reddens(
      () => committedText('extension/story-explain-missing.js'),
      'a missing committed file',
    );
    assert.ok(
      missing.message.includes('extension/story-explain-missing.js'),
      `the refusal must name the missing file; it produced ${label(missing.message.slice(0, 300))}`,
    );
    assert.match(
      missing.message,
      /missing file is an error naming the file, never a pass/,
      `the refusal must say a missing file is an error and not a pass (AC1); it produced ${label(missing.message.slice(0, 300))}`,
    );
    const emptyRecord = reddens(
      () => entriesOf({ storyIndex: { entries: [] } }, RECORD_REL),
      'a record with no story entries',
    );
    assert.ok(
      emptyRecord.message.includes(RECORD_REL),
      `the refusal must name the record ${RECORD_REL}; it produced ${label(emptyRecord.message.slice(0, 300))}`,
    );
    assert.match(
      emptyRecord.message,
      /missing or empty/,
      `the refusal must say the recorded index is missing or empty; it produced ${label(emptyRecord.message.slice(0, 300))}`,
    );
    const emptySpace = reddens(
      () => scanPurity([], JOIN_PURITY_RULES),
      'an empty search space',
    );
    assert.match(
      emptySpace.message,
      /empty search space is an error naming the file, never a pass/,
      `the refusal must say an empty search space is an error (AC1); it produced ${label(emptySpace.message.slice(0, 300))}`,
    );
    const noPath = reddens(
      () => scanPurity([{ source: 'var a = 1;' }], JOIN_PURITY_RULES),
      'a search space entry with no path',
    );
    assert.match(
      noPath.message,
      /no path/,
      `the refusal must say the entry has no path to name; it produced ${label(noPath.message.slice(0, 300))}`,
    );
    const unread = reddens(
      () =>
        scanPurity([{ path: JOIN_REL, source: undefined }], JOIN_PURITY_RULES),
      'a search space entry that was not read',
    );
    assert.ok(
      unread.message.includes(JOIN_REL),
      `the refusal must name the file it could not read; it produced ${label(unread.message.slice(0, 300))}`,
    );
    assert.match(
      unread.message,
      /was not read/,
      `the refusal must say the file was not read; it produced ${label(unread.message.slice(0, 300))}`,
    );
    const empty = reddens(
      () => scanPurity([{ path: VIEW_REL, source: '' }], VIEW_PURITY_RULES),
      'a search space entry whose file is empty',
    );
    assert.ok(
      empty.message.includes(VIEW_REL),
      `the refusal must name the empty file; it produced ${label(empty.message.slice(0, 300))}`,
    );
    assert.match(
      empty.message,
      /is empty/,
      `the refusal must say the file is empty; it produced ${label(empty.message.slice(0, 300))}`,
    );
    const proseOnly = reddens(
      () =>
        scanPurity(
          [{ path: JOIN_REL, source: '// only a comment\n' }],
          JOIN_PURITY_RULES,
        ),
      'a search space entry with no code',
    );
    assert.ok(
      proseOnly.message.includes(JOIN_REL),
      `the refusal must name the file whose code is empty; it produced ${label(proseOnly.message.slice(0, 300))}`,
    );
    assert.match(
      proseOnly.message,
      /carries no code/,
      `the refusal must say the file carries no code; it produced ${label(proseOnly.message.slice(0, 300))}`,
    );
    const emptyCopy = reddens(
      () => pinNoGenerationCopy('   ', VIEW_REL, 'an empty view copy'),
      'an empty copy search space',
    );
    assert.ok(
      emptyCopy.message.includes(VIEW_REL),
      `the copy scan refusal must name ${VIEW_REL}; it produced ${label(emptyCopy.message.slice(0, 300))}`,
    );
    assert.match(
      emptyCopy.message,
      /search space is empty/,
      `the copy scan refusal must say the search space is empty; it produced ${label(emptyCopy.message.slice(0, 300))}`,
    );
    const commentCopy = reddens(
      () =>
        pinNoGenerationCopy(
          '// only a comment\n',
          COMPONENT_REL,
          'a comment-only component copy',
        ),
      'a comment-only copy search space',
    );
    assert.ok(
      commentCopy.message.includes(COMPONENT_REL),
      `the copy scan refusal must name ${COMPONENT_REL}; it produced ${label(commentCopy.message.slice(0, 300))}`,
    );
    assert.match(
      commentCopy.message,
      /comments are stripped/,
      `the copy scan refusal must say the code is empty after comments are stripped; it produced ${label(commentCopy.message.slice(0, 300))}`,
    );
    t.diagnostic(
      `E17 empty search space red: ${emptySpace.message.split('\n')[0]}`,
    );
  });

  it('E17 mutant: a document read, a URL pattern, a fetch( call, a global read and a record path added to a mutant copy each redden the scan naming what they found', (t) => {
    pinPurityClean(
      scanPurity([{ path: JOIN_REL, source: JOIN_SOURCE }], JOIN_PURITY_RULES),
      [JOIN_REL],
      'the committed join',
    );
    pinPurityClean(
      scanPurity([{ path: VIEW_REL, source: VIEW_SOURCE }], VIEW_PURITY_RULES),
      [VIEW_REL],
      'the committed view',
    );
    pinPurityClean(
      scanPurity(
        [{ path: COMPONENT_REL, source: COMPONENT_SOURCE }],
        COMPONENT_PURITY_RULES,
      ),
      [COMPONENT_REL],
      'the committed component',
    );
    const joinMutants = [
      {
        what: 'a document read',
        probe: 'const m077DocumentProbe = document.title;',
        signal: 'document',
      },
      {
        what: 'an iframe.html URL pattern',
        probe: "const m077UrlProbe = 'iframe.html';",
        signal: 'iframe.html',
      },
      {
        what: 'a fetch( call',
        probe:
          "function m077FetchProbe() { return fetch('https://example.invalid'); }",
        signal: 'fetch(',
      },
      {
        what: 'a clock read',
        probe: 'const m077ClockProbe = Date.now();',
        signal: 'Date',
      },
      {
        what: 'a third record read',
        probe:
          "const m077RecordProbe = 'research/raw/m075-storybook-preview.json';",
        signal: 'research/raw/m075-storybook-preview.json',
      },
    ];
    for (const mutant of joinMutants) {
      const mutated = `${JOIN_SOURCE}\n${mutant.probe}\n`;
      const report = scanPurity(
        [{ path: JOIN_REL, source: mutated }],
        JOIN_PURITY_RULES,
      );
      const failure = reddens(
        () => pinPurityClean(report, [JOIN_REL], `the ${mutant.what} mutant`),
        `${mutant.what} added to the join`,
      );
      assert.ok(
        failure.message.includes(mutant.signal),
        `the refusal must name the token ${JSON.stringify(mutant.signal)} it found; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(JOIN_REL),
        `the refusal must name the join file ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `E17 join ${mutant.what} mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
    const viewMutants = [
      {
        what: 'a global read',
        probe: 'export const LEAK = globalThis.location;',
        signal: 'globalThis',
      },
      {
        what: 'a document read',
        probe: 'export const LEAK = document.title;',
        signal: 'document',
      },
    ];
    for (const mutant of viewMutants) {
      const mutated = mutateSource(
        VIEW_SOURCE,
        `the view ${mutant.what}`,
        VIEW_DECLARATION_ANCHOR,
        `${mutant.probe}\n${VIEW_DECLARATION_ANCHOR}`,
      );
      const report = scanPurity(
        [{ path: VIEW_REL, source: mutated }],
        VIEW_PURITY_RULES,
      );
      const failure = reddens(
        () => pinPurityClean(report, [VIEW_REL], `the ${mutant.what} mutant`),
        `${mutant.what} added to the view`,
      );
      assert.ok(
        failure.message.includes(mutant.signal),
        `the refusal must name the token ${JSON.stringify(mutant.signal)} it found; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(VIEW_REL),
        `the refusal must name the view file ${VIEW_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `E17 view ${mutant.what} mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
    const componentMutants = [
      {
        what: 'a record path read',
        probe:
          "export const LEAK = 'research/raw/m075-storybook-preview.json';",
        signal: 'research/raw/m075-storybook-preview.json',
      },
      {
        what: 'a page read',
        probe: 'export const LEAK = window.location.href;',
        signal: 'window',
      },
      {
        what: 'a global read',
        probe: 'export const LEAK = globalThis.location;',
        signal: 'globalThis',
      },
    ];
    for (const mutant of componentMutants) {
      const mutated = mutateSource(
        COMPONENT_SOURCE,
        `the component ${mutant.what}`,
        COMPONENT_SAMPLE_ANCHOR,
        `${mutant.probe}\n${COMPONENT_SAMPLE_ANCHOR}`,
      );
      const report = scanPurity(
        [{ path: COMPONENT_REL, source: mutated }],
        COMPONENT_PURITY_RULES,
      );
      const failure = reddens(
        () =>
          pinPurityClean(report, [COMPONENT_REL], `the ${mutant.what} mutant`),
        `${mutant.what} added to the component`,
      );
      assert.ok(
        failure.message.includes(mutant.signal),
        `the refusal must name the token ${JSON.stringify(mutant.signal)} it found; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(COMPONENT_REL),
        `the refusal must name the component file ${COMPONENT_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `E17 component ${mutant.what} mutant red: ${failure.message.split('\n')[0]}`,
      );
    }
  });
});

describe('the SUITE_DIFF_REASONS row and the committed bytes (AC7, AC1)', () => {
  it('AC7: holds the SUITE_DIFF_REASONS row for this suite present, once, well-formed and appended after the earlier rows, and a copy without it reddens naming the suite', (t) => {
    const rowPattern =
      /Object\.assign\(SUITE_DIFF_REASONS,\s*\{\s*'scripts\/story-explain-mutants\.test\.mjs':\s*\n\s*('[^']+'),?\s*\}\);/;
    const row = rowPattern.exec(GATE_INTEGRITY_SOURCE);
    assert.ok(
      row !== null,
      `${GATE_INTEGRITY_SUITE_REL} carries no SUITE_DIFF_REASONS row for this suite: a suite that differs from the measured head with no reason row reddens gate-integrity at every later landing (AC7)`,
    );
    const reason = row[1];
    assert.ok(
      reason.length > 200,
      `the SUITE_DIFF_REASONS row for this suite is a reading of the suite's own diff rather than a name admitted to the list, and it is ${String(reason.length)} characters long`,
    );
    for (const fragment of [
      'M077 T004',
      'story-explain',
      'story-explain-view.ts',
      'mutant',
      'E17',
      'E11',
      'E12',
      'E14',
      'N4',
      'N5',
      'N7',
      'SC1',
      'SC2',
      'SC3',
      'SC4',
      'SC5',
    ]) {
      assert.ok(
        reason.includes(fragment),
        `the SUITE_DIFF_REASONS row for this suite names ${label(fragment)}: it is a reading of what the suite is, what it reads and what it refuses`,
      );
    }
    const previousSpec = GATE_INTEGRITY_SOURCE.indexOf(
      "'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts':",
    );
    assert.ok(
      previousSpec >= 0,
      `${GATE_INTEGRITY_SUITE_REL} carries no earlier row for the story-explain component spec`,
    );
    assert.ok(
      row.index > previousSpec,
      'the row for this suite sits before the earlier story-explain spec row: it is appended after the earlier rows so no cited line above moves (AC7)',
    );
    assert.equal(
      GATE_INTEGRITY_SOURCE.split(row[0]).length - 1,
      1,
      `the row for this suite is not carried exactly once in ${GATE_INTEGRITY_SUITE_REL}: a reading that is absent or duplicated cannot be held (AC7)`,
    );
    const mutated = GATE_INTEGRITY_SOURCE.replace(row[0], '');
    assert.notEqual(mutated, GATE_INTEGRITY_SOURCE);
    const failure = reddens(() => {
      const found = rowPattern.exec(mutated);
      assert.ok(
        found !== null,
        `${GATE_INTEGRITY_SUITE_REL} carries no SUITE_DIFF_REASONS row for 'scripts/story-explain-mutants.test.mjs', so the suite reddens gate-integrity with no reason read for it (AC7)`,
      );
    }, 'the gate-integrity copy without this suite row');
    assert.ok(
      failure.message.includes('scripts/story-explain-mutants.test.mjs'),
      `the refusal must name the suite; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC7 missing-row mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('AC1: every real file is byte-identical after the run and no throwaway copy is left behind', (t) => {
    for (const rel of REAL_FILES) {
      const now = sha256(readFileSync(join(ROOT, ...rel.split('/'))));
      assert.equal(
        now,
        SHA_AT_LOAD.get(rel),
        `${rel} changed across this run (${String(SHA_AT_LOAD.get(rel))} became ${now}): every mutation is applied to an in-memory copy or to a throwaway copy under the OS temp directory, and the tree is never mutated`,
      );
    }
    assert.ok(
      THROWAWAY_ROOTS.length > 0,
      'this suite ran no mutant in a throwaway copy, so the temp-directory removal below proves nothing',
    );
    for (const root of THROWAWAY_ROOTS) {
      assert.equal(
        existsSync(root),
        false,
        `the throwaway copy ${root} is still on disk: every copy is removed in finally`,
      );
    }
    assert.equal(
      THROWAWAY_ROOTS.every((root) => root.startsWith(tmpdir())),
      true,
      `every throwaway copy lives under the OS temp directory ${tmpdir()}, and one did not: ${label(THROWAWAY_ROOTS)}`,
    );
    const declarations = (SELF_SOURCE.match(/^\s*it\(/gm) ?? []).length;
    assert.ok(
      declarations > 0,
      'this suite declares its tests at the head of a line inside its describe blocks, so the declaration count is readable off its own source',
    );
    const readings = REAL_FILES.map(
      (rel) => `${rel}:${String(SHA_AT_LOAD.get(rel))}`,
    ).join(' ');
    t.diagnostic(
      `story-explain mutants: ${String(REAL_FILES.length)} real files byte-identical (${readings}), ${String(THROWAWAY_ROOTS.length)} throwaway copies removed, declaration count ${String(declarations)}`,
    );
    console.log(
      `story-explain mutants: ${String(REAL_FILES.length)} real files byte-identical (${readings}), ${String(THROWAWAY_ROOTS.length)} throwaway copies removed, declaration count ${String(declarations)}`,
    );
  });
});
