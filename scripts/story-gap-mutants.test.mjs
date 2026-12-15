// M076 T004 — the mutants that prove each criterion's check bites, and the purity scanner that holds
// the join and the pane to the surfaces they read.
//
// The intent names one mutant per criterion and the two files the mutants act on are the pure join
// `extension/story-gap.js` T002 published — which reads only the two inputs it is handed, no DOM,
// no page global, no URL, no network and no third record (E21) — and the display module
// `apps/angular-ai-devtools/src/app/panel-story-gap.ts` T003 published, whose whole copy is a label
// table and which reads no page, record or global (E20). The recorded fixture pair
// `research/raw/m076-story-gap-inputs.json` T001 published supplies the inputs the mutants are
// exercised over. The shape is `scripts/storybook-mutants.test.mjs`: the committed files are
// bootstrapped from their own text, every mutation is applied to an in-memory or throwaway copy,
// the untouched files pass first, and the last test proves every real file byte-identical by sha256
// and every throwaway copy removed from the OS temp directory.
//
// What this suite pins, each with the defect it names:
//
//   SC3  the no-code-generation proof (E12, E13, N3, N7): a mutant adding a `remedy`,
//        `suggestedStory` or `generatedFile` field to an in-memory copy of the join's answer
//        reddens naming the key it added and the join surface, and a mutant adding a remedy
//        sentence, a suggested story or a file to generate to an in-memory copy of the pane reddens
//        naming the string and the pane surface; every line the pane writes is a label from its own
//        table or a value the answer carries, a gap row carries only a component `name` or a story
//        `id` and a named absence carries only its reason word.
//   SC1  an uncovered component dropped from the uncovered list, matched by a story's `title`, by a
//        substring or by a case-fold each reddens the untouched join's pin naming the component
//        (E1, E4, E6, N1, N5).
//   SC2  an unknown-component story dropped from the unknown list, matched by its `title` or
//        covered by a title-as-key join each reddens naming its id (E7, E9, E11, N2).
//   N4   an empty gap list, a count of 0 or every component named uncovered standing in place of
//        `no-storybook-preview-global`, `story-index-unreadable`, `reading-not-taken` or a
//        component record's closed reason word reddens naming the absence word it replaced (E14,
//        E15, E16, E17, N4).
//   E20/E21  the purity scan strips comments from the join's committed text and the pane's
//        committed text and refuses the join any DOM access, page global, URL pattern or network
//        call and the pane any page, record or global read, naming the file and the token; mutant
//        copies adding a `document` read, a URL pattern and a `fetch(` call to the join and a
//        global read and a record path to the pane each redden the scan naming what it found.
//   AC1  the untouched join, pane and landed join suite pass first; every real file read is held
//        byte-identical by sha256 and every throwaway copy removed; an empty or missing search space
//        is refused by name rather than passing over nothing.
//   AC6  the suite's own SUITE_DIFF_REASONS row in `scripts/gate-integrity.test.mjs`, appended
//        after the last block so no cited line above moves.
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
const SELF_REL = 'scripts/story-gap-mutants.test.mjs';
const JOIN_REL = 'extension/story-gap.js';
const PANE_REL = 'apps/angular-ai-devtools/src/app/panel-story-gap.ts';
const RECORD_REL = 'research/raw/m076-story-gap-inputs.json';
const JOIN_SUITE_REL = 'scripts/story-gap.test.mjs';
const GATE_INTEGRITY_SUITE_REL = 'scripts/gate-integrity.test.mjs';
const REAL_FILES = [
  SELF_REL,
  JOIN_REL,
  PANE_REL,
  RECORD_REL,
  JOIN_SUITE_REL,
  GATE_INTEGRITY_SUITE_REL,
];

/** The five answer keys, the five states and the closed reason words, and no others. */
const JOIN_ANSWER_KEYS = [
  'observed',
  'reason',
  'state',
  'uncovered',
  'unknown',
];
const STATES = [
  'gap',
  'covered',
  'storybook-absent',
  'index-unreadable',
  'record-unreadable',
];
const REASONS = [
  'no-storybook-preview-global',
  'story-index-unreadable',
  'reading-not-taken',
  'agent-not-installed',
  'no-profiler',
  'enumerate-without-getter',
  'unreadable-source',
  'unreadable-record',
];
const COMPONENT_REASONS = [
  'agent-not-installed',
  'no-profiler',
  'enumerate-without-getter',
  'unreadable-source',
  'unreadable-record',
];

/** The words a remedy, a suggested story or a generated file is written with, and no answer is. */
const GENERATION_WORDS =
  /\b(remedy|remedies|fix|fixes|suggestion|suggestions|suggest|suggested|suggestedStory|scaffold|scaffolded|generate|generated|generatedFile|template|templates|cause|causes|command|commands|install|installs|addon|addons|upgrade|migrate|instead|should|must)\b/i;

/** The anchored join lines the mutants below act on, each stated once so no anchor drifts. */
const UNCOVERED_LINE =
  '      if (!includesName(derived, name)) uncovered.push(name);';
const UNKNOWN_LINE =
  '      if (!includesName(names, derived[i])) unknown.push(index.rows[i].id);';
const COMPARISON_LINE = '    return left === right;';
const DERIVED_LINE =
  '    const derived = index.rows.map((row) => derivedComponentName(row.id));';
const INDEX_ABSENCE_LINE =
  '      return answer(index.state, null, null, index.reason, observed);';
const RECORD_ABSENCE_LINE =
  '      return answer(RECORD_UNREADABLE, null, null, record.reason, observed);';
const ANSWER_FIELDS_ANCHOR =
  '      reason: reason,\n      observed: observed,\n    };';
const PANE_LINES_ANCHOR =
  '  const lines: string[] = [line(LABELS.state, stateWord)];';

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {any} value @returns {string} */
function label(value) {
  const written = JSON.stringify(value);
  return written === undefined ? String(value) : written;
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
    `${rel} does not exist, so the search space cannot be read around it: a missing file is an error naming the file, never a pass (AC1, E21)`,
  );
  const text = readFileSync(full, 'utf8');
  assert.notEqual(
    text.trim(),
    '',
    `${rel} is empty, so the search space is empty at ${rel}: an empty search space is an error naming the file, never a pass (AC1, E21)`,
  );
  return text;
}

const SELF_SOURCE = committedText(SELF_REL);
const JOIN_SOURCE = committedText(JOIN_REL);
const PANE_SOURCE = committedText(PANE_REL);
const RECORD_TEXT = committedText(RECORD_REL);
const JOIN_SUITE_SOURCE = committedText(JOIN_SUITE_REL);
const GATE_INTEGRITY_SOURCE = committedText(GATE_INTEGRITY_SUITE_REL);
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
 * The module text with its comments removed, so a token scan reads code and not prose.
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

// ------------------------------------------------------------------ the two inputs ----

/** The recorded fixture pair's story ids, in the record's own order. */
function fixtureStoryIds() {
  const entries = RECORD?.storyIndex?.entries;
  assert.ok(
    Array.isArray(entries) && entries.length > 0,
    `${RECORD_REL} carries no storyIndex.entries list, so the recorded story index is missing or empty`,
  );
  return entries.map((/** @type {any} */ entry) => entry.id);
}

/** The recorded component names, in the record's own order. */
function fixtureComponentNames() {
  const record = RECORD?.componentRecord;
  assert.ok(
    Array.isArray(record?.components) && record.components.length > 0,
    `${RECORD_REL} carries no componentRecord.components list, so the recorded component record is missing or empty`,
  );
  return record.components.map((/** @type {any} */ entry) => entry.name);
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

/** M075's readable index answer over the recorded story entries. */
function fixtureIndexAnswer() {
  const entries = RECORD?.storyIndex?.entries;
  assert.ok(
    Array.isArray(entries) && entries.length > 0,
    `${RECORD_REL} carries no storyIndex.entries list, so the recorded story index is missing or empty`,
  );
  return indexAnswerOf(
    entries.map((/** @type {any} */ entry) => ({
      id: entry.id,
      title: entry.title,
    })),
  );
}

/** A component record in the shape `extension/component-search.js` reads. */
function componentRecordOf(names, source = { state: 'read' }) {
  return {
    components: names.map((name) => ({ name: name, instanceCount: null })),
    source: source,
  };
}

/** The recorded component record, cloned so no mutant writes into the loaded record. */
function fixtureComponentRecord() {
  const record = RECORD?.componentRecord;
  assert.ok(
    record !== null && typeof record === 'object' && !Array.isArray(record),
    `${RECORD_REL} carries no componentRecord object, so the recorded component record is missing`,
  );
  return JSON.parse(JSON.stringify(record));
}

// ------------------------------------------------------------------ the join pins ----

/**
 * Evaluates the committed join from its own text in a bare `node:vm` context.
 * @param {string} [source]
 */
function standaloneJoin(source = JOIN_SOURCE) {
  const context = createContext({});
  runInContext(source, context, { filename: JOIN_REL });
  const join = context.angularAiStoryGap;
  assert.equal(
    typeof join,
    'function',
    `${JOIN_REL} publishes no function on globalThis.angularAiStoryGap`,
  );
  assert.equal(
    context.storyGap,
    join,
    `${JOIN_REL} publishes the same join on globalThis.storyGap`,
  );
  return join;
}

/**
 * The join's answer policy: exactly the five contract keys and no sixth, a closed state and reason
 * word, gap rows only component names or story ids, absence answers null for both row lists, and
 * no remedy, suggested story, scaffolded file, generated file, template, cause or command named.
 * @param {any} answer
 * @param {string} what
 */
function pinJoinAnswer(answer, what) {
  assert.ok(
    answer !== null && typeof answer === 'object' && !Array.isArray(answer),
    `${what}: ${JOIN_REL} answers ${label(answer)}, and an answer is one object (E12, N3)`,
  );
  const keys = Object.keys(answer).sort();
  const extra = keys.filter((key) => !JOIN_ANSWER_KEYS.includes(key));
  const missing = JOIN_ANSWER_KEYS.filter((key) => !keys.includes(key));
  if (extra.length > 0) {
    assert.fail(
      `${what}: ${JOIN_REL} answers with the sixth key(s) ${label(extra)} the contract does not name — the answer carries exactly the five ${label(JOIN_ANSWER_KEYS)}; no remedy, suggested story, scaffolded file, generated file, template, cause or command is a field (E12, E13, N3, N7)`,
    );
  }
  assert.equal(
    missing.length,
    0,
    `${what}: ${JOIN_REL} answers missing the contract key(s) ${label(missing)}`,
  );
  const found = GENERATION_WORDS.exec(JSON.stringify(answer));
  assert.equal(
    found,
    null,
    `${what}: ${JOIN_REL} names ${label(found === null ? '' : found[0])} in its answer — no remedy, suggested story, scaffolded file, generated file, template, cause or command is named (E12, E13, N3, N7)`,
  );
  assert.ok(
    STATES.includes(answer.state),
    `${what}: ${JOIN_REL} answers state ${label(answer.state)}, not one of ${label(STATES)}`,
  );
  if (answer.state === 'gap' || answer.state === 'covered') {
    assert.equal(
      answer.reason,
      null,
      `${what}: a ${answer.state} answer names no reason, and ${JOIN_REL} names ${label(answer.reason)}`,
    );
    assert.equal(
      Array.isArray(answer.uncovered),
      true,
      `${what}: ${JOIN_REL} answers uncovered ${label(answer.uncovered)} where a list of component names belongs`,
    );
    assert.equal(
      Array.isArray(answer.unknown),
      true,
      `${what}: ${JOIN_REL} answers unknown ${label(answer.unknown)} where a list of story ids belongs`,
    );
    for (const name of answer.uncovered) {
      assert.equal(
        typeof name,
        'string',
        `${what}: a gap row carries only a component name string, and this row is ${label(name)} (N3, N7)`,
      );
    }
    for (const id of answer.unknown) {
      assert.equal(
        typeof id,
        'string',
        `${what}: a gap row carries only a story id string, and this row is ${label(id)} (N3, N7)`,
      );
    }
    if (answer.state === 'gap') {
      assert.ok(
        answer.uncovered.length + answer.unknown.length > 0,
        `${what}: the gap state carries at least one row in uncovered or unknown`,
      );
    }
    if (answer.state === 'covered') {
      assert.equal(
        answer.uncovered.length + answer.unknown.length,
        0,
        `${what}: the covered state carries two empty lists, and ${JOIN_REL} answers ${label(answer.uncovered)} and ${label(answer.unknown)}`,
      );
    }
  } else {
    assert.equal(
      answer.uncovered,
      null,
      `${what}: ${JOIN_REL} answers uncovered ${label(answer.uncovered)} where an absence carries null and never an empty list`,
    );
    assert.equal(
      answer.unknown,
      null,
      `${what}: ${JOIN_REL} answers unknown ${label(answer.unknown)} where an absence carries null and never an empty list`,
    );
    assert.ok(
      REASONS.includes(answer.reason),
      `${what}: the reason ${label(answer.reason)} is not one of the closed reason words ${label(REASONS)}`,
    );
  }
  return answer;
}

/**
 * The readable pin: the exact gap or covered answer over the expected lists, in order.
 * @param {any} answer
 * @param {string[]} expectedUncovered
 * @param {string[]} expectedUnknown
 * @param {string} what
 */
function pinReadable(answer, expectedUncovered, expectedUnknown, what) {
  pinJoinAnswer(answer, what);
  const expectedState =
    expectedUncovered.length > 0 || expectedUnknown.length > 0
      ? 'gap'
      : 'covered';
  assert.equal(
    answer.state,
    expectedState,
    `${what}: ${JOIN_REL} answers state ${label(answer.state)} where ${label(expectedState)} follows from uncovered ${label(expectedUncovered)} and unknown ${label(expectedUnknown)} — answered with ${label(answer.uncovered)} and ${label(answer.unknown)}`,
  );
  assert.equal(
    answer.reason,
    null,
    `${what}: a readable answer names no reason, and ${JOIN_REL} names ${label(answer.reason)}`,
  );
  assert.deepEqual(
    answer.uncovered,
    expectedUncovered,
    `${what}: ${JOIN_REL} answers uncovered ${label(answer.uncovered)} where the uncovered component names are ${label(expectedUncovered)} (actual unknown ${label(answer.unknown)}) — one row per distinct component name at its first occurrence in the record's own order (E1, E4, E6, N1, N5)`,
  );
  assert.deepEqual(
    answer.unknown,
    expectedUnknown,
    `${what}: ${JOIN_REL} answers unknown ${label(answer.unknown)} where the unknown-component story ids are ${label(expectedUnknown)} (actual uncovered ${label(answer.uncovered)}) — one row per index entry in the index's own order, named by its own id verbatim (E7, E9, E11, N2)`,
  );
  return answer;
}

/**
 * The absence pin: the answer carries this one state and reason word, null for both row lists, and
 * never an empty gap list, a count of 0 or every component named uncovered in place of it.
 * @param {any} answer
 * @param {string} expectedState
 * @param {string} reason
 * @param {string} what
 */
function pinAbsent(answer, expectedState, reason, what) {
  assert.ok(
    answer !== null && typeof answer === 'object' && !Array.isArray(answer),
    `${what}: ${JOIN_REL} answers ${label(answer)}, and an absence is one answer object (E14, E15, E16, E17, N4)`,
  );
  assert.equal(
    answer.state,
    expectedState,
    `${what}: ${JOIN_REL} answers state ${label(answer.state)} (uncovered ${label(answer.uncovered)}, unknown ${label(answer.unknown)}, reason ${label(answer.reason)}) where the named absence ${label(reason)} belongs (state ${label(expectedState)}) — an empty gap list, a count of 0, or every component named uncovered never stands in place of the named absence ${label(reason)} (E14, E15, E16, E17, N4)`,
  );
  assert.equal(
    answer.reason,
    reason,
    `${what}: ${JOIN_REL} answers reason ${label(answer.reason)} where the named absence ${label(reason)} belongs — an empty gap list, a count of 0, or every component named uncovered never stands in place of the named absence ${label(reason)} (E14, E15, E16, E17, N4)`,
  );
  assert.equal(
    answer.uncovered,
    null,
    `${what}: ${JOIN_REL} answers uncovered ${label(answer.uncovered)} where the named absence ${label(reason)} belongs — never an empty list, a count of 0 or every component named uncovered (E14, E15, E16, E17, N4)`,
  );
  assert.equal(
    answer.unknown,
    null,
    `${what}: ${JOIN_REL} answers unknown ${label(answer.unknown)} where the named absence ${label(reason)} belongs — never an empty list or a count of 0 (E14, E15, E16, E17, N4)`,
  );
  pinJoinAnswer(answer, what);
  return answer;
}

// ------------------------------------------------------------------ the pane pins ----

/**
 * Evaluates the committed pane under Node's type stripping and imports it from its own text. A
 * mutant is loaded from its own data URL, so the committed file on disk is never written.
 * @param {string} [source]
 */
async function loadPane(source = PANE_SOURCE) {
  const stripped = stripTypeScriptTypes(source, { mode: 'strip' });
  const url = `data:text/javascript;base64,${Buffer.from(stripped, 'utf8').toString('base64')}`;
  const pane = await import(url);
  assert.equal(
    typeof pane.storyGapPanel,
    'function',
    `${PANE_REL} exports no storyGapPanel under node's type stripping`,
  );
  return pane;
}

/**
 * The pane's rendering policy: every line is a label from its own table and a value the answer
 * carries, a gap row carries only the component `name` or the story `id`, a named absence carries
 * only its reason word, and no remedy, suggested story, scaffolded file, generated file, template,
 * cause or command is named.
 * @param {any} surface
 * @param {any} answer
 * @param {string[]} labels
 * @param {string} what
 */
function pinPanePolicy(surface, answer, labels, what) {
  assert.ok(
    surface !== null &&
      typeof surface === 'object' &&
      Array.isArray(surface.lines),
    `${what}: ${PANE_REL} answers ${label(surface)} where a surface with lines belongs (E12, E13, N3)`,
  );
  assert.equal(
    surface.text,
    surface.lines.join('\n'),
    `${what}: ${PANE_REL} text is not its lines joined`,
  );
  assert.equal(
    surface.state,
    answer.state,
    `${what}: ${PANE_REL} renders state ${label(surface.state)} where the answer carries ${label(answer.state)}`,
  );
  for (const text of surface.lines) {
    const forbidden = GENERATION_WORDS.exec(text);
    if (forbidden !== null) {
      assert.fail(
        `${what}: ${PANE_REL} names ${label(forbidden[0])} in line ${label(text)} — every line the pane writes is a label from its own table and a value the answer carries; no remedy, suggested story, scaffolded file, generated file, template, cause or command is named (E12, E13, N3, N7)`,
      );
    }
    const separator = text.indexOf(': ');
    if (separator === -1) {
      assert.fail(
        `${what}: ${PANE_REL} writes line ${label(text)}, which is no label and value the answer carries (E12, E13, N3)`,
      );
    }
    const key = text.slice(0, separator);
    const value = text.slice(separator + 2);
    if (!labels.includes(key)) {
      assert.fail(
        `${what}: ${PANE_REL} writes line ${label(text)} whose label ${label(key)} is not one of the pane's own LABELS ${label(labels)} — every line the pane writes is a label from its own table and a value the answer carries (E12, E13, N3)`,
      );
    }
    if (key === 'state') {
      assert.equal(
        value,
        answer.state,
        `${what}: ${PANE_REL} writes line ${label(text)} where the answer's state is ${label(answer.state)} (E12, E13)`,
      );
    } else if (key === 'uncovered' || key === 'unknown') {
      const rows = answer[key];
      assert.ok(
        Array.isArray(rows) && rows.includes(value),
        `${what}: ${PANE_REL} writes gap row ${label(text)} where the answer carries ${label(rows)} under ${key} — a gap row carries only a component name or a story id (N3, N7)`,
      );
    } else {
      assert.equal(
        value,
        answer.reason,
        `${what}: ${PANE_REL} writes line ${label(text)} where the answer's reason is ${label(answer.reason)} — a named absence carries only its reason word (N3, N4)`,
      );
    }
  }
  return surface;
}

// ------------------------------------------------------------------ the purity scan ----

const URL_SIGNALS = ['iframe.html', 'index.json', 'stories.json', '/mcp'];

/** The tokens the pure join may never name: DOM access, page global, URL, network, host or clock. */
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
];

/** The tokens the display module may never name: page read, record read or global read. */
const PANE_PURITY_RULES = [
  {
    kind: 'page read',
    pattern:
      /\b(window|document|navigator|self|top|parent|frames|location|chrome)\b/,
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
      'the purity scan was handed no file to examine: an empty search space is an error naming the file, never a pass (AC1, E21)',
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
        'the purity scan was handed an entry with no path: the search space cannot be named file by file, and an unnamed search space is an error naming the file, never a pass (AC1, E21)',
      );
    }
    examined.push(path);
    if (typeof entry.source !== 'string') {
      throw new Error(
        `${path} was not read: the search space is missing ${path}, and a missing file is an error naming the file, never a pass (AC1, E21)`,
      );
    }
    if (entry.source.trim() === '') {
      throw new Error(
        `${path} is empty: the search space is empty at ${path}, and an empty search space is an error naming the file, never a pass (AC1, E21)`,
      );
    }
    const body = stripComments(entry.source);
    if (body.trim() === '') {
      throw new Error(
        `${path} carries no code once its comments are stripped: the search space is empty at ${path}, and an empty search space is an error naming the file, never a pass (AC1, E21)`,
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
    'the purity scan refuses the join any DOM access, page global, URL pattern or network call ' +
    'and the pane any page read, record read or global read (E20, E21)'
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
    `${what}: the scan examined ${JSON.stringify(report.examined)} where the search space is the file(s) ${JSON.stringify(expectedPaths)}: an empty or short search space is an error naming the file, never a pass (AC1, E21)`,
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
  const root = mkdtempSync(join(tmpdir(), 'm076-story-gap-mutants-'));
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

/** The named absences the join answers over the recorded fixture pair and each component reason. */
function absenceAnswers(join) {
  const fixtureRecord = fixtureComponentRecord();
  const fixtureIndex = fixtureIndexAnswer();
  const cases = [
    {
      what: 'the storybook-absent answer',
      input: {
        state: 'storybook-absent',
        reason: 'no-storybook-preview-global',
      },
      record: fixtureRecord,
      state: 'storybook-absent',
      reason: 'no-storybook-preview-global',
    },
    {
      what: 'the index-unreadable answer (story-index-unreadable)',
      input: {
        state: 'index-unreadable',
        reason: 'story-index-unreadable',
      },
      record: fixtureRecord,
      state: 'index-unreadable',
      reason: 'story-index-unreadable',
    },
    {
      what: 'the index-unreadable answer (reading-not-taken)',
      input: {
        state: 'index-unreadable',
        reason: 'reading-not-taken',
      },
      record: fixtureRecord,
      state: 'index-unreadable',
      reason: 'reading-not-taken',
    },
    ...COMPONENT_REASONS.map((reason) => ({
      what: `the unreadable component record (${reason})`,
      input: fixtureIndex,
      record: componentRecordOf(fixtureComponentNames(), {
        state: 'unreadable',
        reason: reason,
      }),
      state: 'record-unreadable',
      reason: reason,
    })),
  ];
  return cases.map((entry) => ({
    ...entry,
    answer: plain(join(entry.input, entry.record)),
  }));
}

// =------------------------------------------------------------------------ the tests ----

describe('the untouched files run first (AC1)', () => {
  it('AC1: the committed join answers the recorded fixture pair and the committed pane renders it before any mutant runs', async (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const record = fixtureComponentRecord();
    const answer = plain(join(indexAnswer, record));
    pinReadable(
      answer,
      fixtureComponentNames(),
      fixtureStoryIds(),
      'the untouched join',
    );
    const pane = await loadPane();
    const surface = pane.storyGapPanel(answer);
    pinPanePolicy(
      surface,
      answer,
      Object.values(pane.LABELS),
      'the untouched pane',
    );
    t.diagnostic(
      `untouched join: ${JOIN_REL} sha256 ${sha256(JOIN_SOURCE).slice(0, 12)}; untouched pane: ${PANE_REL} sha256 ${sha256(PANE_SOURCE).slice(0, 12)}; gap rows ${String(surface.lines.length)}`,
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
        'the recorded pair answers gap with app-counter and app uncovered',
      ),
      `the untouched run reads the recorded pair: ${label(clean.flat.slice(-400))}`,
    );
    t.diagnostic(
      `untouched landed join suite: ${String(clean.counts.tests)} tests, ${String(clean.counts.pass)} pass, ${String(clean.counts.fail)} fail in a throwaway copy`,
    );
  });
});

describe('SC3: no remedy, suggested story, scaffolded file, generated file, template, cause or command (E12, E13, N3, N7)', () => {
  it('SC3: every line the pane writes is a label from its own table or a value the answer carries across all five states', async (t) => {
    const pane = await loadPane();
    assert.deepEqual(
      [...pane.STATES],
      STATES,
      `${PANE_REL} STATES is ${label(pane.STATES)} where the closed five are ${label(STATES)}`,
    );
    assert.deepEqual(
      [...pane.FIELDS],
      ['state', 'uncovered', 'unknown', 'reason'],
      `${PANE_REL} FIELDS is ${label(pane.FIELDS)} where the four rendered keys are state, uncovered, unknown and reason`,
    );
    assert.deepEqual(
      Object.values(pane.LABELS),
      [...pane.FIELDS],
      `${PANE_REL} LABELS ${label(pane.LABELS)} is not its own four rendered keys`,
    );
    const labels = Object.values(pane.LABELS);
    const join = standaloneJoin();
    const gapAnswer = plain(
      join(fixtureIndexAnswer(), fixtureComponentRecord()),
    );
    pinReadable(
      gapAnswer,
      fixtureComponentNames(),
      fixtureStoryIds(),
      'the untouched join over the recorded pair',
    );
    const gapSurface = pinPanePolicy(
      pane.storyGapPanel(gapAnswer),
      gapAnswer,
      labels,
      'the pane over the recorded pair',
    );
    assert.deepEqual(
      gapSurface.lines,
      [
        'state: gap',
        ...fixtureComponentNames().map((name) => `uncovered: ${name}`),
        ...fixtureStoryIds().map((id) => `unknown: ${id}`),
      ],
      `${PANE_REL} lines over the recorded pair are ${label(gapSurface.lines)}: a gap row carries only the component name or the story id in the answer's own order`,
    );
    const coveredAnswer = plain(
      join(
        indexAnswerOf([
          { id: 'app-counter--default', title: 'Counter' },
          { id: 'app--default', title: 'App' },
        ]),
        componentRecordOf(fixtureComponentNames()),
      ),
    );
    pinReadable(
      coveredAnswer,
      [],
      [],
      'the untouched join over the covered pair',
    );
    const coveredSurface = pinPanePolicy(
      pane.storyGapPanel(coveredAnswer),
      coveredAnswer,
      labels,
      'the pane over a covered pair',
    );
    assert.deepEqual(
      coveredSurface.lines,
      ['state: covered'],
      `${PANE_REL} lines over a covered pair are ${label(coveredSurface.lines)} where the state word alone belongs`,
    );
    for (const { what, answer, state, reason } of absenceAnswers(join)) {
      pinAbsent(answer, state, reason, what);
      const surface = pinPanePolicy(
        pane.storyGapPanel(answer),
        answer,
        labels,
        `the pane over ${what}`,
      );
      assert.deepEqual(
        surface.lines,
        [`state: ${state}`, `reason: ${reason}`],
        `${PANE_REL} lines over ${what} are ${label(surface.lines)}: a named absence carries only its reason word ${label(reason)}`,
      );
      assert.equal(
        GENERATION_WORDS.exec(surface.text),
        null,
        `${PANE_REL} names a remedy, suggested story, scaffolded file, generated file, template, cause or command over ${what}: ${label(surface.text)}`,
      );
    }
    t.diagnostic(
      `SC3 pane labels ${label(labels)}; gap lines ${String(gapSurface.lines.length)}; all five states name no remedy, suggested story, scaffolded file, generated file, template, cause or command (E12, E13, N3, N7)`,
    );
  });

  const JOIN_FIELD_MUTANTS = [
    {
      key: 'remedy',
      value: 'install the Storybook addon',
      what: 'a remedy field',
    },
    {
      key: 'suggestedStory',
      value: 'app-counter--default',
      what: 'a suggestedStory field',
    },
    {
      key: 'generatedFile',
      value: 'app-counter.stories.ts',
      what: 'a generatedFile field',
    },
  ];
  for (const mutant of JOIN_FIELD_MUTANTS) {
    it(`SC3 mutant: ${mutant.what} added to the join answer reddens naming the key and the join surface`, (t) => {
      const join = standaloneJoin();
      const indexAnswer = fixtureIndexAnswer();
      const record = fixtureComponentRecord();
      pinReadable(
        plain(join(indexAnswer, record)),
        fixtureComponentNames(),
        fixtureStoryIds(),
        'the untouched join',
      );
      const replacement = `      reason: reason,\n      observed: observed,\n      ${mutant.key}: ${JSON.stringify(mutant.value)},\n    };`;
      const mutated = mutateSource(
        JOIN_SOURCE,
        mutant.what,
        ANSWER_FIELDS_ANCHOR,
        replacement,
      );
      const answered = plain(standaloneJoin(mutated)(indexAnswer, record));
      assert.ok(
        Object.keys(answered).includes(mutant.key),
        `the mutant adds ${mutant.key} to the join answer — the bite`,
      );
      const failure = reddens(
        () => pinJoinAnswer(answered, `the ${mutant.what} mutant`),
        `${mutant.what} added to the join answer`,
      );
      assert.ok(
        failure.message.includes(mutant.key),
        `the refusal must name the key ${mutant.key} it added; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(JOIN_REL),
        `the refusal must name the join surface ${JOIN_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assertLandedJoinSuiteReddens(
        mutant.what,
        ANSWER_FIELDS_ANCHOR,
        replacement,
        mutant.key,
      );
      t.diagnostic(
        `SC3 join ${mutant.key} mutant red: ${failure.message.split('\n')[0]}`,
      );
    });
  }

  const PANE_MUTANTS = [
    {
      what: 'a remedy sentence',
      line: 'remedy: install the Storybook addon',
      anchor: 'remedy',
    },
    {
      what: 'a suggested story',
      line: 'suggested story: app-counter--default',
      anchor: 'suggested story',
    },
    {
      what: 'a file to generate',
      line: 'generated file: app.stories.ts',
      anchor: 'generated file',
    },
  ];
  for (const mutant of PANE_MUTANTS) {
    it(`SC3 mutant: ${mutant.what} added to the pane reddens naming the string and the pane surface`, async (t) => {
      const pane = await loadPane();
      const join = standaloneJoin();
      const answer = plain(
        join(fixtureIndexAnswer(), fixtureComponentRecord()),
      );
      pinPanePolicy(
        pane.storyGapPanel(answer),
        answer,
        Object.values(pane.LABELS),
        'the untouched pane',
      );
      const replacement = `${PANE_LINES_ANCHOR}\n  lines.push(${JSON.stringify(mutant.line)});`;
      const mutated = mutateSource(
        PANE_SOURCE,
        mutant.what,
        PANE_LINES_ANCHOR,
        replacement,
      );
      const mutantPane = await loadPane(mutated);
      const surface = mutantPane.storyGapPanel(answer);
      assert.ok(
        surface.text.includes(mutant.line),
        `the mutant writes ${JSON.stringify(mutant.line)} to the pane — the bite`,
      );
      const failure = reddens(
        () =>
          pinPanePolicy(
            surface,
            answer,
            Object.values(mutantPane.LABELS),
            `the ${mutant.what} mutant`,
          ),
        `${mutant.what} added to the pane`,
      );
      assert.ok(
        failure.message.includes(mutant.anchor),
        `the refusal must name the string ${JSON.stringify(mutant.anchor)} it added; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(mutant.line),
        `the refusal must name the added line ${JSON.stringify(mutant.line)}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(PANE_REL),
        `the refusal must name the pane surface ${PANE_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `SC3 pane ${mutant.what} mutant red: ${failure.message.split('\n')[0]}`,
      );
    });
  }
});

describe('SC1: an uncovered component reported covered, matched by title, substring or case-fold (E1, E4, E6, N1, N5)', () => {
  it('SC1 mutant: an uncovered component dropped from the uncovered list reddens naming app-counter and app', (t) => {
    const join = standaloneJoin();
    const indexAnswer = fixtureIndexAnswer();
    const record = fixtureComponentRecord();
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app-counter', 'app'],
      fixtureStoryIds(),
      'the untouched join',
    );
    const replacement =
      '      if (false && !includesName(derived, name)) uncovered.push(name);';
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the dropped uncovered component',
      UNCOVERED_LINE,
      replacement,
    );
    const answered = plain(standaloneJoin(mutated)(indexAnswer, record));
    assert.deepEqual(
      answered.uncovered,
      [],
      'the mutant reports every component covered — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app-counter', 'app'],
          fixtureStoryIds(),
          'the dropped-uncovered mutant',
        ),
      'an uncovered component dropped from the uncovered list',
    );
    assert.ok(
      failure.message.includes('app-counter'),
      `the refusal must name the uncovered component app-counter; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('app'),
      `the refusal must name the uncovered component app; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assertLandedJoinSuiteReddens(
      'the dropped uncovered component',
      UNCOVERED_LINE,
      replacement,
      'app-counter',
    );
    t.diagnostic(
      `SC1 dropped-uncovered mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('SC1 mutant: matching a component by a story title reddens naming the component app', (t) => {
    const join = standaloneJoin();
    const indexAnswer = indexAnswerOf([{ id: 'other--default', title: 'app' }]);
    const record = componentRecordOf(['app']);
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app'],
      ['other--default'],
      'the untouched join',
    );
    const replacement = `      const titles = fieldOf(storyIndexAnswer, 'stories').map(\n        (entry) => fieldOf(entry, 'title'),\n      );\n      if (!includesName(derived, name) && !includesName(titles, name)) {\n        uncovered.push(name);\n      }`;
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the title match over the component',
      UNCOVERED_LINE,
      replacement,
    );
    const answered = plain(standaloneJoin(mutated)(indexAnswer, record));
    assert.deepEqual(
      answered.uncovered,
      [],
      'the mutant matches a component by a story title — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app'],
          ['other--default'],
          'the title-match mutant',
        ),
      'a component matched by a story title',
    );
    assert.ok(
      failure.message.includes('app'),
      `the refusal must name the component app; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assertLandedJoinSuiteReddens(
      'the title match over the component',
      UNCOVERED_LINE,
      replacement,
      null,
    );
    t.diagnostic(
      `SC1 title-match mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('SC1 mutant: matching a component by substring reddens naming the component app', (t) => {
    const join = standaloneJoin();
    const indexAnswer = indexAnswerOf([
      { id: 'app-counter--default', title: 'Counter' },
    ]);
    const record = componentRecordOf(['app']);
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app'],
      ['app-counter--default'],
      'the untouched join',
    );
    const replacement =
      '    return left.indexOf(right) !== -1 || right.indexOf(left) !== -1;';
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the substring match',
      COMPARISON_LINE,
      replacement,
    );
    const answered = plain(standaloneJoin(mutated)(indexAnswer, record));
    assert.equal(
      answered.state,
      'covered',
      'the mutant matches app inside app-counter by substring — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app'],
          ['app-counter--default'],
          'the substring-match mutant',
        ),
      'a component matched by substring',
    );
    assert.ok(
      failure.message.includes('app'),
      `the refusal must name the component app; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assertLandedJoinSuiteReddens(
      'the substring match',
      COMPARISON_LINE,
      replacement,
      null,
    );
    t.diagnostic(
      `SC1 substring-match mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('SC1 mutant: case-folding a component name reddens naming app-counter and App-Counter--default', (t) => {
    const join = standaloneJoin();
    const indexAnswer = indexAnswerOf([
      { id: 'App-Counter--default', title: 'X' },
    ]);
    const record = componentRecordOf(['app-counter']);
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app-counter'],
      ['App-Counter--default'],
      'the untouched join',
    );
    const replacement =
      '    return left.toLowerCase() === right.toLowerCase();';
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the case fold',
      COMPARISON_LINE,
      replacement,
    );
    const answered = plain(standaloneJoin(mutated)(indexAnswer, record));
    assert.equal(
      answered.state,
      'covered',
      'the mutant case-folds the comparison — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app-counter'],
          ['App-Counter--default'],
          'the case-fold mutant',
        ),
      'a component matched by case-folding',
    );
    assert.ok(
      failure.message.includes('app-counter'),
      `the refusal must name the component app-counter; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('App-Counter--default'),
      `the refusal must name the story id App-Counter--default; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assertLandedJoinSuiteReddens(
      'the case fold',
      COMPARISON_LINE,
      replacement,
      'app-counter',
    );
    t.diagnostic(`SC1 case-fold mutant red: ${failure.message.split('\n')[0]}`);
  });
});

describe('SC2: an unknown-component story dropped, matched by title or covered by a title-as-key join (E7, E9, E11, N2)', () => {
  it('SC2 mutant: dropping an unknown-component story reddens naming its id orphan--default', (t) => {
    const join = standaloneJoin();
    const indexAnswer = indexAnswerOf([
      { id: 'app--one', title: 'A' },
      { id: 'orphan--default', title: 'O' },
    ]);
    const record = componentRecordOf(['app']);
    pinReadable(
      plain(join(indexAnswer, record)),
      [],
      ['orphan--default'],
      'the untouched join',
    );
    const replacement =
      '      if (false && !includesName(names, derived[i])) unknown.push(index.rows[i].id);';
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the dropped unknown story',
      UNKNOWN_LINE,
      replacement,
    );
    const answered = plain(standaloneJoin(mutated)(indexAnswer, record));
    assert.deepEqual(
      answered.unknown,
      [],
      'the mutant drops the unknown-component story — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          [],
          ['orphan--default'],
          'the dropped-unknown mutant',
        ),
      'an unknown-component story dropped from the answer',
    );
    assert.ok(
      failure.message.includes('orphan--default'),
      `the refusal must name the dropped story id orphan--default; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assertLandedJoinSuiteReddens(
      'the dropped unknown story',
      UNKNOWN_LINE,
      replacement,
      'orphan--default',
    );
    t.diagnostic(
      `SC2 dropped-unknown mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('SC2 mutant: matching an unknown-component story by its title reddens naming its id other--default', (t) => {
    const join = standaloneJoin();
    const indexAnswer = indexAnswerOf([{ id: 'other--default', title: 'app' }]);
    const record = componentRecordOf(['app']);
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app'],
      ['other--default'],
      'the untouched join',
    );
    const replacement = `      const story = fieldOf(fieldOf(storyIndexAnswer, 'stories'), i);\n      const title = fieldOf(story, 'title');\n      if (!includesName(names, derived[i]) && !includesName(names, title)) {\n        unknown.push(index.rows[i].id);\n      }`;
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the unknown story matched by title',
      UNKNOWN_LINE,
      replacement,
    );
    const answered = plain(standaloneJoin(mutated)(indexAnswer, record));
    assert.deepEqual(
      answered.unknown,
      [],
      'the mutant matches the unknown story by its title — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app'],
          ['other--default'],
          'the unknown-title-match mutant',
        ),
      'an unknown-component story matched by its title',
    );
    assert.ok(
      failure.message.includes('other--default'),
      `the refusal must name the story id other--default; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assertLandedJoinSuiteReddens(
      'the unknown story matched by title',
      UNKNOWN_LINE,
      replacement,
      null,
    );
    t.diagnostic(
      `SC2 unknown-title-match mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('SC2 mutant: a title-as-key join covering an unknown story reddens naming its id other--default', (t) => {
    const join = standaloneJoin();
    const indexAnswer = indexAnswerOf([{ id: 'other--default', title: 'app' }]);
    const record = componentRecordOf(['app']);
    pinReadable(
      plain(join(indexAnswer, record)),
      ['app'],
      ['other--default'],
      'the untouched join',
    );
    const replacement = `    const derived = fieldOf(storyIndexAnswer, 'stories').map((row) => fieldOf(row, 'title'));`;
    const mutated = mutateSource(
      JOIN_SOURCE,
      'the title-as-key join',
      DERIVED_LINE,
      replacement,
    );
    const answered = plain(standaloneJoin(mutated)(indexAnswer, record));
    assert.equal(
      answered.state,
      'covered',
      'the mutant joins by title — the bite',
    );
    const failure = reddens(
      () =>
        pinReadable(
          answered,
          ['app'],
          ['other--default'],
          'the title-as-key mutant',
        ),
      'a join by title covering an unknown story',
    );
    assert.ok(
      failure.message.includes('other--default'),
      `the refusal must name the story id other--default; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assertLandedJoinSuiteReddens(
      'the title-as-key join',
      DERIVED_LINE,
      replacement,
      null,
    );
    t.diagnostic(
      `SC2 title-as-key mutant red: ${failure.message.split('\n')[0]}`,
    );
  });
});

describe('the absence mutants (E14, E15, E16, E17, N4)', () => {
  const EMPTY_GAP = '      return answer(GAP, [], [], null, observed);';
  const COUNT_ZERO =
    '      return Object.assign(answer(COVERED, [], [], null, observed), { count: 0 });';
  const EVERY_UNCOVERED =
    "      return answer(GAP, ['app-counter', 'app'], [], null, observed);";

  const INDEX_ABSENCES = [
    {
      what: 'the storybook-absent answer',
      input: {
        state: 'storybook-absent',
        reason: 'no-storybook-preview-global',
      },
      state: 'storybook-absent',
      reason: 'no-storybook-preview-global',
    },
    {
      what: 'the index-unreadable answer (story-index-unreadable)',
      input: {
        state: 'index-unreadable',
        reason: 'story-index-unreadable',
      },
      state: 'index-unreadable',
      reason: 'story-index-unreadable',
    },
    {
      what: 'the reading-not-taken answer',
      input: {
        state: 'index-unreadable',
        reason: 'reading-not-taken',
      },
      state: 'index-unreadable',
      reason: 'reading-not-taken',
    },
  ];

  it('N4: the untouched join answers every named absence with null for both row lists before any absence mutant runs', (t) => {
    const join = standaloneJoin();
    for (const { what, answer, state, reason } of absenceAnswers(join)) {
      pinAbsent(answer, state, reason, `the untouched join (${what})`);
    }
    t.diagnostic(
      `N4 untouched absences: storybook-absent, story-index-unreadable, reading-not-taken and all ${String(COMPONENT_REASONS.length)} component reason words carry null for both row lists`,
    );
  });

  const INDEX_MUTANTS = [
    {
      what: 'an empty gap list',
      replacement: EMPTY_GAP,
      landedWord: 'no-storybook-preview-global',
    },
    {
      what: 'a count of 0',
      replacement: COUNT_ZERO,
      landedWord: 'no-storybook-preview-global',
    },
    {
      what: 'every component named uncovered',
      replacement: EVERY_UNCOVERED,
      landedWord: 'no-storybook-preview-global',
    },
  ];
  for (const mutant of INDEX_MUTANTS) {
    it(`N4 mutant: ${mutant.what} in place of each index absence reddens naming the absence word it replaced`, (t) => {
      const join = standaloneJoin();
      for (const { what, input, state, reason } of INDEX_ABSENCES) {
        const record = fixtureComponentRecord();
        pinAbsent(
          plain(join(input, record)),
          state,
          reason,
          `the untouched join (${what})`,
        );
        const mutated = mutateSource(
          JOIN_SOURCE,
          `the ${mutant.what} for ${reason}`,
          INDEX_ABSENCE_LINE,
          mutant.replacement,
        );
        const answered = plain(standaloneJoin(mutated)(input, record));
        const failure = reddens(
          () =>
            pinAbsent(
              answered,
              state,
              reason,
              `the ${mutant.what} mutant (${what})`,
            ),
          `${mutant.what} standing where ${reason} belongs`,
        );
        assert.ok(
          failure.message.includes(reason),
          `the refusal must name the absence ${reason} it replaced; it produced ${label(failure.message.slice(0, 400))}`,
        );
        t.diagnostic(
          `N4 ${reason} ${mutant.what} mutant red: ${failure.message.split('\n')[0]}`,
        );
      }
      assertLandedJoinSuiteReddens(
        `the ${mutant.what} for the index absences`,
        INDEX_ABSENCE_LINE,
        mutant.replacement,
        mutant.landedWord,
      );
    });
  }

  const RECORD_MUTANTS = [
    {
      what: 'an empty gap list',
      replacement: EMPTY_GAP,
      landedWord: 'agent-not-installed',
    },
    {
      what: 'a count of 0',
      replacement: COUNT_ZERO,
      landedWord: 'agent-not-installed',
    },
    {
      what: 'every component named uncovered',
      replacement: EVERY_UNCOVERED,
      landedWord: 'agent-not-installed',
    },
  ];
  for (const mutant of RECORD_MUTANTS) {
    it(`N4 mutant: ${mutant.what} in place of a component record absence reddens naming each closed reason word it replaced`, (t) => {
      const join = standaloneJoin();
      const indexAnswer = fixtureIndexAnswer();
      for (const reason of COMPONENT_REASONS) {
        const record = componentRecordOf(fixtureComponentNames(), {
          state: 'unreadable',
          reason: reason,
        });
        pinAbsent(
          plain(join(indexAnswer, record)),
          'record-unreadable',
          reason,
          `the untouched join (${reason})`,
        );
        const mutated = mutateSource(
          JOIN_SOURCE,
          `the ${mutant.what} for ${reason}`,
          RECORD_ABSENCE_LINE,
          mutant.replacement,
        );
        const answered = plain(standaloneJoin(mutated)(indexAnswer, record));
        const failure = reddens(
          () =>
            pinAbsent(
              answered,
              'record-unreadable',
              reason,
              `the ${mutant.what} mutant (${reason})`,
            ),
          `${mutant.what} standing where ${reason} belongs`,
        );
        assert.ok(
          failure.message.includes(reason),
          `the refusal must name the absence ${reason} it replaced; it produced ${label(failure.message.slice(0, 400))}`,
        );
        t.diagnostic(
          `N4 ${reason} ${mutant.what} mutant red: ${failure.message.split('\n')[0]}`,
        );
      }
      assertLandedJoinSuiteReddens(
        `the ${mutant.what} for the component record absences`,
        RECORD_ABSENCE_LINE,
        mutant.replacement,
        mutant.landedWord,
      );
    });
  }
});

describe('the purity scan (E20, E21)', () => {
  it('E21: the committed join and pane pass the purity scan with comments stripped and no findings', (t) => {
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
      ['globalThis.angularAiStoryGap', 'globalThis.storyGap'],
      `${JOIN_REL} writes nothing into the page: its only global writes are its one publication to globalThis.angularAiStoryGap and globalThis.storyGap (E21)`,
    );
    const paneReport = scanPurity(
      [{ path: PANE_REL, source: PANE_SOURCE }],
      PANE_PURITY_RULES,
    );
    pinPurityClean(paneReport, [PANE_REL], 'the committed pane');
    assert.deepEqual(
      paneReport.findings,
      [],
      `${PANE_REL} names a forbidden read: ${paneReport.findings.map(purityFindingMessage).join('\n')}`,
    );
    for (const signal of URL_SIGNALS) {
      assert.equal(
        stripComments(JOIN_SOURCE).includes(signal),
        false,
        `${JOIN_REL} names the URL-shaped signal ${signal}`,
      );
    }
    t.diagnostic(
      `purity scan: ${JOIN_REL} ${String(stripComments(JOIN_SOURCE).length)} code characters, ${PANE_REL} ${String(stripComments(PANE_SOURCE).length)} code characters, 0 findings; join global writes ${label(joinBody.match(/globalThis\.[A-Za-z_$][\w$]*/g))}`,
    );
  });

  it('E21: an empty or missing search space is refused by name, never passing over nothing', (t) => {
    const missing = reddens(
      () => committedText('extension/story-gap-missing.js'),
      'a missing committed file',
    );
    assert.ok(
      missing.message.includes('extension/story-gap-missing.js'),
      `the refusal must name the missing file; it produced ${label(missing.message.slice(0, 300))}`,
    );
    assert.match(
      missing.message,
      /missing file is an error naming the file, never a pass/,
      `the refusal must say a missing file is an error and not a pass (AC1); it produced ${label(missing.message.slice(0, 300))}`,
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
      () => scanPurity([{ path: PANE_REL, source: '' }], PANE_PURITY_RULES),
      'a search space entry whose file is empty',
    );
    assert.ok(
      empty.message.includes(PANE_REL),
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
    t.diagnostic(
      `E21 empty search space red: ${emptySpace.message.split('\n')[0]}`,
    );
  });

  const JOIN_TOKEN_MUTANTS = [
    {
      what: 'a document read',
      probe: 'const m076DocumentProbe = document.title;',
      signal: 'document',
      need: 0,
    },
    {
      what: 'an iframe.html URL pattern',
      probe: "const m076UrlProbe = 'iframe.html';",
      signal: 'iframe.html',
      need: 0,
    },
    {
      what: 'a fetch( call',
      probe:
        "function m076FetchProbe() { return fetch('https://example.invalid'); }",
      signal: 'fetch(',
      need: 0,
    },
  ];
  for (const mutant of JOIN_TOKEN_MUTANTS) {
    it(`E21 mutant: ${mutant.what} added to the join reddens naming the token and the join file`, (t) => {
      pinPurityClean(
        scanPurity(
          [{ path: JOIN_REL, source: JOIN_SOURCE }],
          JOIN_PURITY_RULES,
        ),
        [JOIN_REL],
        'the committed join',
      );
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
        `E21 join ${mutant.what} mutant red: ${failure.message.split('\n')[0]}`,
      );
    });
  }

  const PANE_TOKEN_MUTANTS = [
    {
      what: 'a page global read',
      probe: 'const m076GlobalProbe = globalThis.__STORYBOOK_PREVIEW__;',
      signal: '__STORYBOOK_PREVIEW__',
    },
    {
      what: 'a record path read',
      probe:
        "const m076RecordProbe = 'research/raw/m076-story-gap-inputs.json';",
      signal: 'research/raw/m076-story-gap-inputs.json',
    },
  ];
  for (const mutant of PANE_TOKEN_MUTANTS) {
    it(`E20 mutant: ${mutant.what} added to the pane reddens naming the token and the pane file`, (t) => {
      pinPurityClean(
        scanPurity(
          [{ path: PANE_REL, source: PANE_SOURCE }],
          PANE_PURITY_RULES,
        ),
        [PANE_REL],
        'the committed pane',
      );
      const mutated = `${PANE_SOURCE}\n${mutant.probe}\n`;
      const report = scanPurity(
        [{ path: PANE_REL, source: mutated }],
        PANE_PURITY_RULES,
      );
      const failure = reddens(
        () => pinPurityClean(report, [PANE_REL], `the ${mutant.what} mutant`),
        `${mutant.what} added to the pane`,
      );
      assert.ok(
        failure.message.includes(mutant.signal),
        `the refusal must name the token ${JSON.stringify(mutant.signal)} it found; it produced ${label(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(PANE_REL),
        `the refusal must name the pane file ${PANE_REL}; it produced ${label(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(
        `E20 pane ${mutant.what} mutant red: ${failure.message.split('\n')[0]}`,
      );
    });
  }
});

describe('the SUITE_DIFF_REASONS row and the committed bytes (AC6, AC1)', () => {
  it('AC6: holds the SUITE_DIFF_REASONS row for this suite appended after the last block, and a copy without it reddens naming the suite', (t) => {
    const rowPattern =
      /Object\.assign\(SUITE_DIFF_REASONS,\s*\{\s*'scripts\/story-gap-mutants\.test\.mjs':\s*\n\s*('[^']+'),?\s*\}\);/;
    const row = rowPattern.exec(GATE_INTEGRITY_SOURCE);
    assert.ok(
      row !== null,
      `${GATE_INTEGRITY_SUITE_REL} carries no SUITE_DIFF_REASONS row for this suite: a suite that differs from the measured head with no reason row reddens gate-integrity at every later landing (AC6)`,
    );
    const reason = row[1];
    assert.ok(
      reason.length > 200,
      `the SUITE_DIFF_REASONS row for this suite is a reading of the suite's own diff rather than a name admitted to the list, and it is ${String(reason.length)} characters long`,
    );
    for (const fragment of [
      'M076 T004',
      'story-gap',
      'panel-story-gap.ts',
      'mutant',
      'E21',
      'E12',
      'E13',
      'N3',
    ]) {
      assert.ok(
        reason.includes(fragment),
        `the SUITE_DIFF_REASONS row for this suite names ${label(fragment)}: it is a reading of what the suite is, what it reads and what it refuses`,
      );
    }
    const previous = GATE_INTEGRITY_SOURCE.indexOf(
      "'scripts/story-gap.test.mjs':",
    );
    assert.ok(
      previous >= 0,
      `${GATE_INTEGRITY_SUITE_REL} carries no earlier row for scripts/story-gap.test.mjs`,
    );
    assert.ok(
      row.index > previous,
      `the row for this suite sits before the earlier scripts/story-gap.test.mjs row: it is appended after the last block so no cited line above moves (AC6)`,
    );
    assert.equal(
      GATE_INTEGRITY_SOURCE.lastIndexOf('Object.assign(SUITE_DIFF_REASONS,'),
      row.index,
      `the row for this suite is not the last SUITE_DIFF_REASONS block in ${GATE_INTEGRITY_SUITE_REL}: it is appended after the last block so no cited line above moves (AC6)`,
    );
    const mutated = GATE_INTEGRITY_SOURCE.replace(row[0], '');
    assert.notEqual(mutated, GATE_INTEGRITY_SOURCE);
    const failure = reddens(() => {
      const found = rowPattern.exec(mutated);
      assert.ok(
        found !== null,
        `${GATE_INTEGRITY_SUITE_REL} carries no SUITE_DIFF_REASONS row for 'scripts/story-gap-mutants.test.mjs', so the suite reddens gate-integrity with no reason read for it (AC6)`,
      );
    }, 'the gate-integrity copy without this suite row');
    assert.ok(
      failure.message.includes('scripts/story-gap-mutants.test.mjs'),
      `the refusal must name the suite; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `AC6 missing-row mutant red: ${failure.message.split('\n')[0]}`,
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
      `story-gap mutants: ${String(REAL_FILES.length)} real files byte-identical (${readings}), ${String(THROWAWAY_ROOTS.length)} throwaway copies removed, declaration count ${String(declarations)}`,
    );
    console.log(
      `story-gap mutants: ${String(REAL_FILES.length)} real files byte-identical (${readings}), ${String(THROWAWAY_ROOTS.length)} throwaway copies removed, declaration count ${String(declarations)}`,
    );
  });
});
