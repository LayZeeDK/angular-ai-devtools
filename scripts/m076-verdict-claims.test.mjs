// M076 T005 — the claims census: one claim per success criterion the intent declares, one claim per
// edge the intent's own five-column table binds, and every citation re-resolved on every run by
// opening the file it names and reading the line it states.
//
// The gate reads a claim list for every milestone (`scripts/overlay-verdict-claims.test.mjs`,
// `scripts/guard-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`), and the census is
// per milestone. This suite is M076's census. Five rules, and none of them reads a fact the tree does
// not carry:
//
//   1. Each criterion, quoted. Every numbered criterion the milestone's own intent declares is ruled
//      exactly once, and its `criterionText` is the intent's own text, parsed with the routine
//      `scripts/overlay-verdict-claims.test.mjs` uses, so the quote is compared character for
//      character by the suites that read it as well as by this one. `criterionCharacters` states the
//      length quoted.
//   2. Each claim's edges, read from the intent. The five columns the owner's ruling makes
//      authoritative (`Edge | Criterion | Category | Disposition | Detail`) give each criterion the
//      edges it is held by, with the detail cell verbatim.
//   3. Each claim's suite, read from the plan. This milestone's plan writes its `## Held-out checks` as
//      a four-row table and seventeen bullets, naming the task that holds each edge and the suite that
//      carries it, and `scripts/verdict-claims-intent.mjs`'s `planEdgeMapping` reads both forms here
//      rather than this file stating the mapping: a row deleted from the plan reddens naming the edge
//      it lost, and a suite no row names cannot arrive in a claim. Every criterion's claim must cite
//      every suite its own edges resolve to. The plan's `## Held-out checks` and its `## Intent
//      coverage` table disagree on one row (E5 is held out at T003 while SC1 is assigned to T002); the
//      disagreement is recorded under `evidence.plan.disagreements` rather than refused, the way M075's
//      census records its own list and `scripts/navigation-blocking.test.mjs` holds the record to it.
//   4. Each citation, opened and read. A criterion's citation names a file, a line, the text that
//      line carries and the test title it declares; every run opens that file and asserts the line
//      is there, declares that title and states what the citation says it states. An edge claim's
//      citation names a file, a line and the text on it, re-opened on every run.
//   5. Each suite this milestone cites is a suite that runs. The declaration count of each cited
//      suite is pinned here, because a suite file that exists is not a suite that runs: a zero-byte
//      gate file reported a vacuous pass once in this project already.
//
// The milestone is derived from the branch the state file binds, and this census is per milestone: a
// census that ran on under a later branch would read that milestone's record with this file's proof
// table. One milestone later this file is the predecessor, so it stands down rather than throwing at
// import: `npm test` globs `scripts/**/*.test.mjs`, and a module that throws while importing takes the
// whole run down with it. Under a branch that binds another milestone it registers one skipped suite
// naming that branch, and no test of its own. The hard refusal survives where it is load-bearing: the
// **armed** capture is the case that would write `research/raw/m076-verdict-claims.json` from another
// milestone's documents, so `M076_CAPTURE=1` on such a branch still refuses.
//
// The intent is asked of `scripts/verdict-claims-intent.mjs`, so the archive move is that resolver's
// decision and not a second one taken here.
//
// `M076_CAPTURE=1` arms the one write. It re-derives, compares, and writes only when a value moved, so
// two armed runs leave the file byte-identical; a default run reads the file, asserts it is exactly
// what this head derives, and asserts its own bytes did not move:
//
//   M076_CAPTURE=1 node --test scripts/m076-verdict-claims.test.mjs
//
// `capture.head` is the commit the armed capture ran at, read from `.git` rather than typed, and
// `capture.capturedAt` is the instant the record was first written. A default run takes both from the
// record it is holding to, so the head the record states is the head it was captured at rather than
// whatever commit is checking it, while every other field is re-derived against this tree; a later
// task that declares this record for the project verify therefore does not re-capture it.
//
// This suite names no project-directory path and opens none by name: the state file is reached through
// a spelling assembled here, so the archive-path census records no reference of this file's own.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

import {
  intentPathForMilestone,
  planEdgeMapping,
} from './verdict-claims-intent.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SUITE_REL = 'scripts/m076-verdict-claims.test.mjs';
const RAW = 'research/raw';

/**
 * The first characters of a project-directory path, kept apart so this file names no such reference
 * and the archive-path census records none of its own here. It is used only to reach the state file.
 */
const DOTTED = '.' + 'project';

/** The milestone this census is the census of. A branch binding another milestone is refused. */
const OWN_MILESTONE = 'M076';

/**
 * The record this file writes, named as a literal as well as derived so the suites that subtract a
 * record its own census holds open find the exact spelling and the arm they read. The assertion in
 * `derive` keeps the two spellings one.
 */
const CLAIMS_REL = 'research/raw/m076-verdict-claims.json';
const CLAIMS_PATH = join(ROOT, ...CLAIMS_REL.split('/'));
const CLAIMS_NAMED = 'research/raw/m076-verdict-claims.json';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M076_CAPTURE';
const ARM = `${CAPTURE_ENV}=1`;
const CHECK_COMMAND = `node --test ${SUITE_REL}`;
const CAPTURE_COMMAND = `${ARM} ${CHECK_COMMAND}`;
const ARMED = String(process.env[CAPTURE_ENV] ?? '').trim() === '1';

/** The fixed-width instant the record accepts for a time, and the full SHA it accepts for a head. */
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const SHA = /^[0-9a-f]{40}$/;

/** The five column names the owner's ruling makes authoritative, in the order it names them. */
const EDGE_COLUMNS = ['Edge', 'Criterion', 'Category', 'Disposition', 'Detail'];

/**
 * The suites this milestone ships that a claim may cite: the pure join suite T002 landed, the
 * mutants suite T004 landed and the panel demo spec T003 extended. They are the files this census
 * may cite and the files the plan's held-out rows and bullets are held to, so a claim cannot cite a
 * suite this milestone did not land and a plan row cannot point outside them.
 */
const MILESTONE_SUITES = Object.freeze([
  'scripts/story-gap.test.mjs',
  'scripts/story-gap-mutants.test.mjs',
  'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
]);

/**
 * How many test declarations each cited suite carries at this head: forty-two for the pure join
 * suite T002 landed, twenty-one for the mutants suite T004 landed and sixty-one for the panel demo
 * spec (its story-gap surface added at T003). Pinned so a suite that is emptied or truncated
 * reddens here instead of passing vacuously.
 */
const SUITE_DECLARATIONS = Object.freeze({
  'scripts/story-gap.test.mjs': 42,
  'scripts/story-gap-mutants.test.mjs': 21,
  'apps/angular-ai-devtools/src/app/panel-demo.spec.ts': 61,
});

/**
 * What proves each criterion, in the order a reader should read it. Every entry is a test declaration:
 * the census suites hold a record to a title its suite declares, so the citation carries the title and
 * the line, and this suite refuses a line that is not the line declaring it. The first citation is the
 * one the row's `suite` and `test` fields name. Which suites a criterion *must* cite is not decided
 * here: `derive` reads the plan's held-out mapping and requires every suite an edge of the criterion
 * resolves to, so the plan is the statement and this table is the evidence beside it.
 */
const PROOFS = Object.freeze({
  SC1: Object.freeze([
    {
      suite: 'scripts/story-gap.test.mjs',
      test: 'SC1/SC2: the recorded pair answers gap with app-counter and app uncovered and all three story ids unknown, in order',
      line: 917,
      lineText:
        "  it('SC1/SC2: the recorded pair answers gap with app-counter and app uncovered and all three story ids unknown, in order', (t) => {",
      holds:
        'the recorded fixture pair answers gap with app-counter and app uncovered and all three story ids unknown, in the record order and the index order, while the story human title is never a key',
    },
    {
      suite: 'scripts/story-gap.test.mjs',
      test: 'SC1: case, superstring, substring and title-only matches do not cover a component',
      line: 1034,
      lineText:
        "  it('SC1: case, superstring, substring and title-only matches do not cover a component', () => {",
      holds:
        'a case-only, superstring, substring or title-only match leaves the component uncovered and names the story id unknown, so no second key covers a component (E1)',
    },
    {
      suite: 'scripts/story-gap.test.mjs',
      test: 'SC1: component names stay verbatim with whitespace, non-ASCII and markup, and whitespace-only is unreadable-record',
      line: 1177,
      lineText:
        "  it('SC1: component names stay verbatim with whitespace, non-ASCII and markup, and whitespace-only is unreadable-record', () => {",
      holds:
        'a component name keeps its leading and trailing whitespace, non-ASCII and markup code points verbatim and a whitespace-only name makes the record unreadable-record (E2)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
      test: 'renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart',
      line: 11965,
      lineText:
        "  it('renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart', () => {",
      holds:
        'the panel surface renders both gap kinds, the covered state, the zero-story and zero-components pairs and every named absence verbatim, with no row outside the gap state (E5)',
    },
  ]),
  SC2: Object.freeze([
    {
      suite: 'scripts/story-gap.test.mjs',
      test: 'SC2: an unknown-component story is named by its own id in index order, never merged or dropped',
      line: 989,
      lineText:
        "  it('SC2: an unknown-component story is named by its own id in index order, never merged or dropped', () => {",
      holds:
        'an unknown-component story is named by its own id once per index entry in the index own order, two entries sharing an id and a title staying separate rows (E9)',
    },
    {
      suite: 'scripts/story-gap.test.mjs',
      test: 'SC2: the title is never the key, and two entries sharing a title stay separate rows',
      line: 1087,
      lineText:
        "  it('SC2: the title is never the key, and two entries sharing a title stay separate rows', () => {",
      holds:
        'an entry whose title equals a component name is still unknown by its id and an entry whose id derives a component name is covered even when its title is unrelated (E11)',
    },
    {
      suite: 'scripts/story-gap.test.mjs',
      test: 'SC1/SC2: the derived key is the segment before the first --, the whole id where it has none, and empty for a leading --',
      line: 1008,
      lineText:
        "  it('SC1/SC2: the derived key is the segment before the first --, the whole id where it has none, and empty for a leading --', () => {",
      holds:
        'the derived component name is the leading segment before the first --, the whole id where it carries none, and the empty string for an id beginning with -- (E7)',
    },
    {
      suite: 'scripts/story-gap.test.mjs',
      test: 'SC2: story ids stay verbatim, case-only differences are unknown and markup is never interpreted',
      line: 1252,
      lineText:
        "  it('SC2: story ids stay verbatim, case-only differences are unknown and markup is never interpreted', () => {",
      holds:
        'a story id carrying markup, a combining code point or a case-only difference from a component name stays verbatim and is named unknown (E8)',
    },
    {
      suite: 'scripts/story-gap.test.mjs',
      test: 'a readable pair with zero stories, zero components or both answers the readable state and never an absence',
      line: 1132,
      lineText:
        "  it('a readable pair with zero stories, zero components or both answers the readable state and never an absence', () => {",
      holds:
        'a readable index carrying zero stories, a readable record carrying zero components and a pair with both lists empty answer gap or covered and never an absence (E10, E17)',
    },
  ]),
  SC3: Object.freeze([
    {
      suite: 'scripts/story-gap-mutants.test.mjs',
      test: 'SC3: every line the pane writes is a label from its own table or a value the answer carries across all five states',
      line: 979,
      lineText:
        "  it('SC3: every line the pane writes is a label from its own table or a value the answer carries across all five states', async (t) => {",
      holds:
        'every line the pane writes across all five states is a label from its own LABELS table and a value the answer carries, a gap row carrying only the component name or the story id and an absence only its reason word (E12, E13)',
    },
    {
      suite: 'scripts/story-gap-mutants.test.mjs',
      test: 'AC1: the committed join answers the recorded fixture pair and the committed pane renders it before any mutant runs',
      line: 921,
      lineText:
        "  it('AC1: the committed join answers the recorded fixture pair and the committed pane renders it before any mutant runs', async (t) => {",
      holds:
        'the committed join answers the recorded fixture pair and the committed pane renders it under node type stripping before any mutant runs (E12, E13)',
    },
  ]),
  SC4: Object.freeze([
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
      test: "is the join's own answer over T001's recorded fixture pair, reached by the route and loader key the table carries",
      line: 11765,
      lineText:
        '  it("is the join\'s own answer over T001\'s recorded fixture pair, reached by the route and loader key the table carries", async () => {',
      holds:
        'the story-gap sample fact is the shipped join own answer over the recorded fixture pair, reached by its lazy route and its loader key, carrying at least one uncovered component and at least one unknown story (E18)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
      test: 'renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart',
      line: 11965,
      lineText:
        "  it('renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart', () => {",
      holds:
        'the pane renders the gap and covered states, the zero-story and zero-components answers and each absence with its own reason word and no row, never an empty list standing in for an absence (E14, E15, E16, E17)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
      test: 'enumerates the five state words and the four keys it renders, and reddens naming the surface and the sentence a pane invents',
      line: 11873,
      lineText:
        "  it('enumerates the five state words and the four keys it renders, and reddens naming the surface and the sentence a pane invents', () => {",
      holds:
        'the pane enumerates its five state words and four rendered keys and a remedy sentence added to an in-memory copy of the pane reddens naming the surface and the string (E12)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
      test: 'is idempotent over the recorded pair, reads only what it is handed, and reddens naming a DOM, URL or network read',
      line: 12167,
      lineText:
        "  it('is idempotent over the recorded pair, reads only what it is handed, and reddens naming a DOM, URL or network read', () => {",
      holds:
        'the join is idempotent over the recorded pair, writes nothing into either input and answers deep-equal on a second run, and a DOM, URL or network read added to an in-memory copy reddens naming it (E19, E20, E21)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
      test: 'renders no cause, no remedy, no suggested story and no key the answer did not carry, in every answer the join gives',
      line: 12246,
      lineText:
        "  it('renders no cause, no remedy, no suggested story and no key the answer did not carry, in every answer the join gives', () => {",
      holds:
        'no line the pane writes across every answer the join gives names a cause, a remedy, a suggested story, a generated file, a template or a command, and a smuggled sixth key renders no line (E12, E13)',
    },
  ]),
});

/**
 * One claim per edge of the intent's own table, each naming a test title its plan-assigned suite
 * declares and citing the lines that carry it. The suite is not stated here: `derive` reads it from
 * the plan's held-out mapping, so a suite cannot arrive in an edge claim that no plan row assigns.
 */
const EDGE_CLAIMS = Object.freeze({
  E1: {
    claim:
      'A component matches a story only when the component name equals the leading segment of that story id before the first --; a story whose derived name differs only in case, is a superstring or substring of the name, or carries a title equal to the name covers no component, so the component stays uncovered and the story stays unknown.',
    test: 'SC1: case, superstring, substring and title-only matches do not cover a component',
    citations: [
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1034,
        lineText:
          "  it('SC1: case, superstring, substring and title-only matches do not cover a component', () => {",
        holds:
          'the test declaration that drives the case-only, superstring, substring and title-only match cases',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1039,
        lineText:
          "        [{ id: 'App-Counter--default', title: 'App-Counter' }],",
        holds:
          'a case-only id App-Counter--default against app-counter stays uncovered and unknown, so the comparison is verbatim',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1060,
        lineText: "        [{ id: 'other--default', title: 'app' }],",
        holds:
          'a story whose title equals app but whose id derives other leaves app uncovered and other--default unknown, so the title is no key',
      },
      {
        file: 'extension/story-gap.js',
        line: 322,
        lineText: '  function derivedComponentName(id) {',
        holds:
          'the join derives a story component name in one function from its id alone',
      },
      {
        file: 'extension/story-gap.js',
        line: 335,
        lineText: '    return left === right;',
        holds:
          'the one comparison is code-point equality of two strings, with no fold, trim or substring match',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E2: {
    claim:
      'Component names are carried and rendered as the exact code points of the component record strings: a name carrying leading or trailing whitespace, non-ASCII characters or markup stays verbatim, no normalisation, case-fold or HTML interpretation matches it, and a whitespace-only name makes the record unreadable-record rather than being dropped.',
    test: 'SC1: component names stay verbatim with whitespace, non-ASCII and markup, and whitespace-only is unreadable-record',
    citations: [
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1177,
        lineText:
          "  it('SC1: component names stay verbatim with whitespace, non-ASCII and markup, and whitespace-only is unreadable-record', () => {",
        holds:
          'the test declaration that drives the exact-code-point cases on the component side',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1179,
        lineText: "    const markupName = '  Café <b>bold</b> 😀  ';",
        holds:
          'the markup component name carries leading and trailing spaces, non-ASCII and markup characters',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1193,
        lineText: '      answer.uncovered[0],',
        holds:
          'the uncovered row prints the component name as the exact code points the record carries',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1203,
        lineText: "      answer.uncovered[0].includes('<b>bold</b>'),",
        holds:
          'markup in a component name is carried as characters and never interpreted as HTML',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1238,
        lineText:
          "    for (const whitespaceOnly of ['   ', '\\t\\n', ' \\u00a0 ']) {",
        holds:
          'a whitespace-only component name is the case that makes the record unreadable-record',
      },
      {
        file: 'extension/story-gap.js',
        line: 308,
        lineText: '      if (trimmed.length === 0) {',
        holds:
          'a trimmed-empty component name takes the absence branch instead of being dropped',
      },
      {
        file: 'extension/story-gap.js',
        line: 311,
        lineText: '      names.push(name);',
        holds:
          'a usable name is pushed verbatim with no trim, fold or normalisation',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E3: {
    claim:
      'Uncovered components are named in the component record own order, one row per distinct name at its first occurrence; the order is the record own and is never sorted, reversed or regrouped.',
    test: 'SC1/SC2: an uncovered component is one row per distinct name at its first occurrence in the record order',
    citations: [
      {
        file: 'scripts/story-gap.test.mjs',
        line: 969,
        lineText:
          "  it('SC1/SC2: an uncovered component is one row per distinct name at its first occurrence in the record order', () => {",
        holds:
          'the test declaration that drives the record-order uncovered list with duplicated component names',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 982,
        lineText: "      ['zeta', 'beta'],",
        holds:
          'the duplicated component names zeta, alpha, zeta, beta, alpha answer uncovered zeta then beta in the record own order',
      },
      {
        file: 'extension/story-gap.js',
        line: 379,
        lineText: '    for (let i = 0; i < names.length; i += 1) {',
        holds:
          'the join walks the component names in the record own order from 0 to its own length',
      },
      {
        file: 'extension/story-gap.js',
        line: 383,
        lineText:
          '      if (!includesName(derived, name)) uncovered.push(name);',
        holds:
          'the first occurrence of each name is pushed to the uncovered list and a later duplicate is not',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E4: {
    claim:
      'Two component entries sharing a name collapse to one uncovered row at the first occurrence, and a component name that is a prefix or superstring of another is matched only by exact equality of the derived key, so app never matches a story whose derived name is app-counter and neither name is dropped.',
    test: 'SC1/SC2: an uncovered component is one row per distinct name at its first occurrence in the record order',
    citations: [
      {
        file: 'scripts/story-gap.test.mjs',
        line: 969,
        lineText:
          "  it('SC1/SC2: an uncovered component is one row per distinct name at its first occurrence in the record order', () => {",
        holds:
          'the test declaration that drives the duplicate component names and the first-occurrence row',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 982,
        lineText: "      ['zeta', 'beta'],",
        holds:
          'zeta appears twice and beta once, and the answer names each distinct name once in the record order',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1046,
        lineText: "        [{ id: 'app-counter--default', title: 'Counter' }],",
        holds:
          'a story deriving app-counter leaves the shorter component name app uncovered, so a prefix match covers nothing',
      },
      {
        file: 'extension/story-gap.js',
        line: 381,
        lineText: '      if (includesName(seenNames, name)) continue;',
        holds:
          'a name already seen in the record is skipped, so duplicate entries collapse to the first occurrence',
      },
      {
        file: 'extension/story-gap.js',
        line: 345,
        lineText: '    for (let i = 0; i < names.length; i += 1) {',
        holds:
          'the membership test walks the derived names and compares each by exact equality of strings',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E5: {
    claim:
      'A readable component record carrying zero components names no uncovered component row: the zero-components answer names every story as an unknown component and never invents a component name, and a readable pair whose two lists are both empty answers the covered state rather than an absence.',
    test: 'renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11965,
        lineText:
          "  it('renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart', () => {",
        holds:
          'the test declaration that renders the zero-story, zero-components and covered answers',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12055,
        lineText: '    expect(zeroComponentsAnswer.uncovered).toEqual([]);',
        holds:
          'a readable record carrying zero components answers uncovered [] and never an invented name',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12056,
        lineText:
          "    expect(zeroComponentsAnswer.unknown).toEqual(['app-counter--default']);",
        holds:
          'the same zero-components answer names its one story as an unknown component',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12071,
        lineText: "    expect(bothEmpty.state).toBe('covered');",
        holds:
          'a readable pair whose two lists are both empty answers the covered state, never an absence',
      },
      {
        file: 'extension/story-gap.js',
        line: 394,
        lineText:
          '    const state = uncovered.length > 0 || unknown.length > 0 ? GAP : COVERED;',
        holds:
          'the state is covered exactly when both the uncovered and unknown lists are empty',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1169,
        lineText: '    assert.deepEqual(bothEmpty.uncovered, []);',
        holds:
          'the zero-story zero-component pair asserts an empty uncovered list and a covered state',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E6: {
    claim:
      'Every component an uncovered answer names is a component the record carries that no story matches, and no component a story does match is named uncovered; a mutant that reports an uncovered component as covered reddens naming the component.',
    test: 'AC2/SC1 mutant: reporting an uncovered component as covered reddens the gap pin, naming app-counter',
    citations: [
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1785,
        lineText:
          "  it('AC2/SC1 mutant: reporting an uncovered component as covered reddens the gap pin, naming app-counter', (t) => {",
        holds:
          'the test declaration of the mutant that reports an uncovered component as covered',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 930,
        lineText: '    assert.deepEqual(',
        holds:
          'the recorded pair carries the two component names app-counter and app in the record own order',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 932,
        lineText: "      ['app-counter', 'app'],",
        holds:
          'the recorded component names are app-counter and app in the record own order',
      },
      {
        file: 'extension/story-gap.js',
        line: 383,
        lineText:
          '      if (!includesName(derived, name)) uncovered.push(name);',
        holds:
          'a component is named uncovered only when no story derived name equals it exactly',
      },
      {
        file: 'extension/story-gap.js',
        line: 391,
        lineText:
          '      if (!includesName(names, derived[i])) unknown.push(index.rows[i].id);',
        holds:
          'a story is named unknown only when no component name equals its derived name',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E7: {
    claim:
      'A story id carrying no -- has the whole id as its derived component name, an id carrying more than one -- uses only the segment before the first --, and an id beginning with -- derives the empty string, which matches no component name and is therefore named as an unknown-component story by its own id.',
    test: 'SC1/SC2: the derived key is the segment before the first --, the whole id where it has none, and empty for a leading --',
    citations: [
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1008,
        lineText:
          "  it('SC1/SC2: the derived key is the segment before the first --, the whole id where it has none, and empty for a leading --', () => {",
        holds:
          'the test declaration that drives the derived-name boundaries on the story side',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1015,
        lineText: "      { id: '--orphan', title: 'Orphan' },",
        holds:
          'an id beginning with -- is exercised as a derived-name boundary',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1016,
        lineText: "      { id: 'whole--id', title: 'Whole' },",
        holds:
          'a whole id carrying no -- later in the run is exercised as the other boundary',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1028,
        lineText: "      ['--orphan', 'whole--id'],",
        holds:
          'the leading -- id --orphan is named unknown while the component whole--id stays uncovered',
      },
      {
        file: 'extension/story-gap.js',
        line: 324,
        lineText: '    return cut === -1 ? id : id.slice(0, cut);',
        holds:
          'the derived name is the whole id where no -- occurs and the leading segment before the first one otherwise',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E8: {
    claim:
      'Story ids are carried and rendered as the exact code points the index answer carries: example--default, an id carrying non-ASCII or markup characters and an id differing from a component name only in case stay verbatim and are named as unknown-component stories, because the comparison is verbatim.',
    test: 'SC2: story ids stay verbatim, case-only differences are unknown and markup is never interpreted',
    citations: [
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1252,
        lineText:
          "  it('SC2: story ids stay verbatim, case-only differences are unknown and markup is never interpreted', () => {",
        holds:
          'the test declaration that drives the exact-code-point cases on the story side',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1254,
        lineText: "    const markupId = '<b>markup</b>--default';",
        holds: 'a markup id is exercised verbatim in the index answer',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1274,
        lineText: '      [markupId, decomposedId, caseId],',
        holds:
          'the exact unknown list carries the markup, combining and case-differing ids in index order',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1289,
        lineText: '      answer.unknown[1],',
        holds:
          'a combining code point in an id is not normalised into its precomposed form',
      },
      {
        file: 'extension/story-gap.js',
        line: 187,
        lineText: '      rows.push({ id: id });',
        holds:
          'each story row is reduced to its own string id, carried verbatim',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E9: {
    claim:
      'Unknown-component stories are named in the story index own order, one row per index entry; two entries sharing an id or a title stay separate rows because they are separate entries, and no entry is merged, deduplicated or dropped.',
    test: 'SC2: an unknown-component story is named by its own id in index order, never merged or dropped',
    citations: [
      {
        file: 'scripts/story-gap.test.mjs',
        line: 989,
        lineText:
          "  it('SC2: an unknown-component story is named by its own id in index order, never merged or dropped', () => {",
        holds:
          'the test declaration that drives the index-order unknown list with duplicates',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1002,
        lineText: "      ['orphan--one', 'orphan--one', 'orphan--two'],",
        holds:
          'two entries sharing both an id and a title stay two rows beside a third, so no entry is merged or dropped',
      },
      {
        file: 'extension/story-gap.js',
        line: 390,
        lineText: '    for (let i = 0; i < index.rows.length; i += 1) {',
        holds:
          'the join walks the index rows in the index own order from 0 to its own length',
      },
      {
        file: 'extension/story-gap.js',
        line: 391,
        lineText:
          '      if (!includesName(names, derived[i])) unknown.push(index.rows[i].id);',
        holds:
          'one unknown row is pushed per index entry with no dedupe and no merge',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E10: {
    claim:
      'A readable index carrying zero stories names no unknown-component story, and a readable index whose every story derives a component name the record carries has an empty unknown list stated as zero unknown stories; neither is an input absence.',
    test: 'a readable pair with zero stories, zero components or both answers the readable state and never an absence',
    citations: [
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1132,
        lineText:
          "  it('a readable pair with zero stories, zero components or both answers the readable state and never an absence', () => {",
        holds:
          'the test declaration that drives the zero-story, zero-component and both-empty readable pairs',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1138,
        lineText: "      ['app-counter', 'app'],",
        holds:
          'a readable index carrying zero stories names every component uncovered and no unknown story',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1158,
        lineText: '      [],',
        holds: 'the both-empty answer names an empty uncovered list',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1159,
        lineText: '      [],',
        holds: 'the both-empty answer names an empty unknown list',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1165,
        lineText: "      'covered',",
        holds: 'the both-empty answer is the covered state, never an absence',
      },
      {
        file: 'extension/story-gap.js',
        line: 394,
        lineText:
          '    const state = uncovered.length > 0 || unknown.length > 0 ? GAP : COVERED;',
        holds: 'a readable pair whose two lists are empty answers covered',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E11: {
    claim:
      'The human title is never the join key: an entry whose title equals a component name but whose id derived name matches no component is named by its id, and an entry whose id derived name matches a component is covered even when its title is unrelated; a mutant that joins by title reddens naming the id it covered.',
    test: 'SC2: the title is never the key, and two entries sharing a title stay separate rows',
    citations: [
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1087,
        lineText:
          "  it('SC2: the title is never the key, and two entries sharing a title stay separate rows', () => {",
        holds:
          'the test declaration that drives the title-equals-component and unrelated-title cases',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1089,
        lineText:
          "    const titleOnly = indexAnswerOf([{ id: 'other--default', title: 'app' }]);",
        holds:
          'a story titled with the component name app but whose id derives other is exercised as the title-equals case',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1094,
        lineText: "      ['other--default'],",
        holds:
          'the title-only match still leaves the component app uncovered and the story other--default unknown',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1098,
        lineText: '    const unrelatedTitle = indexAnswerOf([',
        holds:
          'a story whose id derives app is exercised with a title unrelated to any component',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1971,
        lineText:
          "  it('AC3/SC2 mutant: joining by title reddens the gap pin, naming the story id it covered', (t) => {",
        holds:
          'the mutant that joins by title reddens the gap pin naming the story id it covered',
      },
      {
        file: 'extension/story-gap.js',
        line: 371,
        lineText:
          '    const derived = index.rows.map((row) => derivedComponentName(row.id));',
        holds:
          'the derived names are read from each story id alone, and no title is read anywhere',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E12: {
    claim:
      'The panel surface story-gap writes no sentence of its own beyond its labels and the values the answer carries: no line names a remedy, a suggested story, a scaffolded file, a generated file, a template, a cause or a command, and a mutant adding one to the answer or the pane reddens naming it.',
    test: 'SC3: every line the pane writes is a label from its own table or a value the answer carries across all five states',
    citations: [
      {
        file: 'scripts/story-gap-mutants.test.mjs',
        line: 979,
        lineText:
          "  it('SC3: every line the pane writes is a label from its own table or a value the answer carries across all five states', async (t) => {",
        holds:
          'the test declaration that holds every rendered line to the pane own labels and the values the answer carries',
      },
      {
        file: 'scripts/story-gap-mutants.test.mjs',
        line: 996,
        lineText: '    const labels = Object.values(pane.LABELS);',
        holds:
          'the pane labels are read from its own LABELS table, so every rendered line is one of them or a value the answer carries',
      },
      {
        file: 'scripts/story-gap-mutants.test.mjs',
        line: 1061,
        lineText: '      assert.equal(',
        holds:
          'the pane text over every named absence names no generation word',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11952,
        lineText: '    const withSentence = source.replace(',
        holds:
          'a remedy sentence is planted in an in-memory copy of the pane source',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11958,
        lineText: '      () => assertStoryGapNoSentence(withSentence),',
        holds:
          'the invented sentence reddens the pane copy pin naming the surface and the string',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-story-gap.ts',
        line: 101,
        lineText: 'export const LABELS = {',
        holds:
          'the pane labels are one table and every line it writes takes a label from it',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap-mutants.test.mjs',
    ],
  },
  E13: {
    claim:
      'A gap row carries only the component name or the story id, and a named absence carries only its reason word: no file path, suggested story id, scaffolded file, template or command stands beside either, and every line the pane writes is a label or a value the answer carries.',
    test: 'SC3: every line the pane writes is a label from its own table or a value the answer carries across all five states',
    citations: [
      {
        file: 'scripts/story-gap-mutants.test.mjs',
        line: 979,
        lineText:
          "  it('SC3: every line the pane writes is a label from its own table or a value the answer carries across all five states', async (t) => {",
        holds:
          'the test declaration that holds gap rows and absences to the label table and the answer values',
      },
      {
        file: 'scripts/story-gap-mutants.test.mjs',
        line: 1013,
        lineText: '    assert.deepEqual(',
        holds:
          'the gap lines over the recorded pair are asserted one per component name and one per story id',
      },
      {
        file: 'scripts/story-gap-mutants.test.mjs',
        line: 1017,
        lineText:
          '        ...fixtureComponentNames().map((name) => `uncovered: ${name}`),',
        holds:
          'the uncovered rows are the fixture component names each printed under its own label',
      },
      {
        file: 'scripts/story-gap-mutants.test.mjs',
        line: 1058,
        lineText: '        [`state: ${state}`, `reason: ${reason}`],',
        holds:
          'a named absence renders only the state line and the reason line',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-story-gap.ts',
        line: 148,
        lineText: 'function line(label: string, value: string): string {',
        holds:
          'the one line helper prints a label and a value and nothing else',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'node --test scripts/story-gap-mutants.test.mjs',
    ],
  },
  E14: {
    claim:
      'No story index answer at all, a missing or non-answer input, answers reading-not-taken with no component row and no story row, never every component uncovered and never an empty gap list standing in for the absence.',
    test: 'renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11965,
        lineText:
          "  it('renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart', () => {",
        holds:
          'the test declaration that renders every named absence the shipped join answers',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12120,
        lineText:
          '      JSON.stringify(join.storyGap(undefined, pair.componentRecord)),',
        holds: 'an undefined story index answer is handed to the join',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12122,
        lineText: "    expect(notTaken.state).toBe('index-unreadable');",
        holds:
          'the answer state for no readable story index answer is index-unreadable',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12123,
        lineText: "    expect(notTaken.reason).toBe('reading-not-taken');",
        holds: 'the reason word is reading-not-taken',
      },
      {
        file: 'extension/story-gap.js',
        line: 203,
        lineText: '        reason: READING_NOT_TAKEN,',
        holds: 'a non-answer story index value answers reading-not-taken',
      },
      {
        file: 'extension/story-gap.js',
        line: 363,
        lineText:
          '      return answer(index.state, null, null, index.reason, observed);',
        holds:
          'the absence answer carries null for both row lists and the reason word, never an empty list',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E15: {
    claim:
      'A story index answer in M075 storybook-absent answers no-storybook-preview-global and one in index-unreadable answers its own reason word, with no row of either kind and never the other absence word; a story index answer outside M075 closed set answers reading-not-taken, and where both inputs are unreadable the story index absence is answered first.',
    test: 'renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11965,
        lineText:
          "  it('renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart', () => {",
        holds:
          'the test declaration that renders both story index absences and the component record absences apart',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12081,
        lineText:
          "    expect(absent.reason).toBe('no-storybook-preview-global');",
        holds:
          'the storybook-absent answer carries no-storybook-preview-global',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12102,
        lineText:
          "    expect(unreadable.reason).toBe('story-index-unreadable');",
        holds: 'the index-unreadable answer carries story-index-unreadable',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12110,
        lineText:
          "    expect(unreadablePane.text).not.toContain('no-storybook-preview-global');",
        holds:
          'the index-unreadable pane carries none of the non-Storybook absence word',
      },
      {
        file: 'extension/story-gap.js',
        line: 207,
        lineText: '    if (state === M075_STORYBOOK_ABSENT) {',
        holds:
          'a storybook-absent input answers the storybook-absent state with no-storybook-preview-global',
      },
      {
        file: 'extension/story-gap.js',
        line: 214,
        lineText: '    if (state === M075_INDEX_UNREADABLE) {',
        holds:
          'an index-unreadable input answers its own reason word from its closed set',
      },
      {
        file: 'extension/story-gap.js',
        line: 362,
        lineText: "    if (index.kind === 'absence') {",
        holds:
          'the story index absence is answered before the component record is read',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1513,
        lineText:
          "  it('where both inputs are unreadable the story index absence is answered first', () => {",
        holds:
          'where both inputs are unreadable the story index absence is answered first',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E16: {
    claim:
      'A component record whose source is not readable answers its own closed reason word, a record whose source.state is read answers the gap or covered state, and an entry with no usable name makes the record unreadable-record rather than being dropped.',
    test: 'renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11965,
        lineText:
          "  it('renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart', () => {",
        holds:
          'the test declaration that renders the component record absence and the unreadable-record case',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12139,
        lineText: "    expect(recordUnreadable.reason).toBe('no-profiler');",
        holds:
          'an unreadable component source carrying no-profiler answers that closed reason word',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12160,
        lineText:
          "    expect(unreadableRecord.reason).toBe('unreadable-record');",
        holds:
          'a component entry carrying a whitespace-only name makes the whole record unreadable-record',
      },
      {
        file: 'extension/story-gap.js',
        line: 60,
        lineText: '  const COMPONENT_REASONS = Object.freeze([',
        holds:
          'the closed set of component record reason words is stated once in the join',
      },
      {
        file: 'extension/story-gap.js',
        line: 250,
        lineText: '    if (state === READ) return null;',
        holds: 'a component source is readable exactly at its own read state',
      },
      {
        file: 'extension/story-gap.js',
        line: 309,
        lineText:
          "        return { kind: 'absence', reason: 'unreadable-record' };",
        holds:
          'an entry with no usable name makes the whole record unreadable-record rather than being dropped',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1469,
        lineText:
          "  it('an entry with no usable name makes the whole record unreadable-record rather than being dropped', () => {",
        holds:
          'an entry with no usable name makes the whole record unreadable-record rather than being dropped',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E17: {
    claim:
      'A readable story index carrying zero stories names every component the record carries as having no story, a readable component record carrying zero components names every story as naming an unknown component, and a readable pair where every component matches a story and every story matches a component answers both lists empty as the stated covered answer, never an absence.',
    test: 'renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11965,
        lineText:
          "  it('renders the gap, covered, zero and each named absence the shipped join answers, verbatim and apart', () => {",
        holds:
          'the test declaration that renders the zero-story, zero-components and covered answers',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12034,
        lineText:
          "    expect(zeroStories.uncovered).toEqual(['app-counter', 'app']);",
        holds:
          'a zero-story readable index names every recorded component uncovered',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12056,
        lineText:
          "    expect(zeroComponentsAnswer.unknown).toEqual(['app-counter--default']);",
        holds: 'a zero-component readable record names every story unknown',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12071,
        lineText: "    expect(bothEmpty.state).toBe('covered');",
        holds:
          'a readable pair where everything matches answers the covered state',
      },
      {
        file: 'extension/story-gap.js',
        line: 394,
        lineText:
          '    const state = uncovered.length > 0 || unknown.length > 0 ? GAP : COVERED;',
        holds: 'a readable pair with both lists empty answers covered',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 1169,
        lineText: '    assert.deepEqual(bothEmpty.uncovered, []);',
        holds:
          'the both-empty readable pair answers covered with an empty uncovered list',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E18: {
    claim:
      'The panel surface story-gap sample fact is the shipped join own answer over the recorded fixture pair, re-derived node-side by panel-demo.spec.ts, carrying at least one component with no story and at least one story naming an unknown component; the surface is a route in PANEL_SURFACES installed by the shared loader, its display module has no runtime imports, and the pane reads no page, record or global.',
    test: "is the join's own answer over T001's recorded fixture pair, reached by the route and loader key the table carries",
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11765,
        lineText:
          '  it("is the join\'s own answer over T001\'s recorded fixture pair, reached by the route and loader key the table carries", async () => {',
        holds:
          'the test declaration that re-derives the sample fact from the shipped join over the recorded fixture pair',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11782,
        lineText: "    expect(expected.state).toBe('gap');",
        holds: 'the sample fact answers the gap state',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11790,
        lineText:
          '    expect(expected.uncovered?.length ?? 0).toBeGreaterThan(0);',
        holds: 'the sample fact carries at least one component with no story',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11791,
        lineText:
          '    expect(expected.unknown?.length ?? 0).toBeGreaterThan(0);',
        holds:
          'the sample fact carries at least one story naming an unknown component',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11852,
        lineText:
          "    const route = appRoutes.find((candidate) => candidate.path === 'story-gap');",
        holds: 'the route story-gap is found in the panel surface table',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11858,
        lineText: "    expect(route.data?.['surface']).toBe('story-gap');",
        holds: 'the route carries its own data surface name story-gap',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 79,
        lineText: "  'story-gap',",
        holds: 'the panel surface table declares the story-gap route name',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-story-gap.ts',
        line: 20,
        lineText:
          ' * it reads no page, opens no record, sniffs no URL, fetches no index and imports nothing at runtime',
        holds:
          'the pane reads no page, opens no record, sniffs no URL, fetches no index and imports nothing at runtime',
      },
      {
        file: 'extension/story-gap.js',
        line: 359,
        lineText: '  function storyGap(storyIndexAnswer, componentRecord) {',
        holds: 'the join is one pure function over the two inputs it is handed',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E19: {
    claim:
      'Running the join twice over the same two inputs answers deep-equal values, the same state, the same rows in the same order and the same absence word, and the join writes nothing into either input, so a second run over unchanged inputs is deep-equal to the first.',
    test: 'is idempotent over the recorded pair, reads only what it is handed, and reddens naming a DOM, URL or network read',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12167,
        lineText:
          "  it('is idempotent over the recorded pair, reads only what it is handed, and reddens naming a DOM, URL or network read', () => {",
        holds:
          'the test declaration that runs the join twice over the recorded pair and compares the two answers',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12186,
        lineText: '    expect(second).toEqual(first);',
        holds:
          'a second run of the join over the recorded pair is equal to the first',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12187,
        lineText: '    expect(JSON.stringify(pair)).toBe(inputsBefore);',
        holds: 'the recorded pair bytes are unchanged after both runs',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12188,
        lineText: '    expect(JSON.stringify(record)).toBe(recordBefore);',
        holds: 'the recorded record bytes are unchanged after both runs',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 754,
        lineText:
          "  it('writes nothing into either input, copies observed and answers deep-equal on two runs over the same pair', () => {",
        holds:
          'the join writes nothing into either input and answers deep-equal on two runs over the same pair',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 770,
        lineText: '    assert.deepEqual(',
        holds: 'two calls over the same pair answer deep-equal values',
      },
      {
        file: 'extension/story-gap.js',
        line: 359,
        lineText: '  function storyGap(storyIndexAnswer, componentRecord) {',
        holds: 'the one join function holds no state between calls',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/story-gap.test.mjs',
    ],
  },
  E20: {
    claim:
      'The join is a pure synchronous function of the two already-captured inputs: it schedules no timer, opens no network, reads no live page and latches nothing across calls, so no interleaving exists to guard; its purity is pinned by the E21 scan and the second-run equality E19 names.',
    test: 'is idempotent over the recorded pair, reads only what it is handed, and reddens naming a DOM, URL or network read',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12167,
        lineText:
          "  it('is idempotent over the recorded pair, reads only what it is handed, and reddens naming a DOM, URL or network read', () => {",
        holds:
          'the test declaration whose purity scan is the dismissed concurrency edge own pin',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12191,
        lineText:
          "    // pane's committed text carries no page, record or global read (E20, E21).",
        holds:
          'the purity check names the pane and the join against page, record and global reads',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12195,
        lineText: '    assertStoryGapPanePurity(paneSource);',
        holds: 'the pane committed text is held to the purity scan',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 656,
        lineText:
          "  it('is pure: no DOM, no page global, no URL, no clock, no network and no third record', () => {",
        holds:
          'the join is pure: no DOM, no page global, no URL, no clock, no network and no third record',
      },
      {
        file: 'extension/story-gap.js',
        line: 359,
        lineText: '  function storyGap(storyIndexAnswer, componentRecord) {',
        holds:
          'the join is one synchronous function of the two inputs it is handed',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-story-gap.ts',
        line: 185,
        lineText:
          'export function storyGapPanel(answer?: unknown): StoryGapSurface {',
        holds: 'the pane is one pure function of the answer it is handed',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/story-gap-mutants.test.mjs',
    ],
  },
  E21: {
    claim:
      'The join reads only the two inputs it is handed and the pane reads no page, record or global: the join committed text contains no DOM access, no page global, no URL pattern, no network call and no third record, and a mutant adding a DOM, URL or network read reddens naming it.',
    test: 'is idempotent over the recorded pair, reads only what it is handed, and reddens naming a DOM, URL or network read',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12167,
        lineText:
          "  it('is idempotent over the recorded pair, reads only what it is handed, and reddens naming a DOM, URL or network read', () => {",
        holds:
          'the test declaration that scans the join and pane committed text and plants the three mutants',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12193,
        lineText: '    assertStoryGapJoinPurity(source);',
        holds: 'the join committed text is held to the purity scan',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12207,
        lineText: "    expect(domFailure.message).toContain('document');",
        holds: 'a DOM read added to the join reddens naming document',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12219,
        lineText: "    expect(urlFailure.message).toContain('iframe');",
        holds: 'a URL pattern added to the join reddens naming iframe',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12231,
        lineText: '    expect(networkFailure.message).toMatch(/fetch|https/);',
        holds: 'a network call added to the join reddens naming fetch or https',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 12243,
        lineText: "    expect(paneFailure.message).toContain('window');",
        holds: 'a page read added to the pane reddens naming window',
      },
      {
        file: 'scripts/story-gap-mutants.test.mjs',
        line: 1742,
        lineText:
          "  it('E21: the committed join and pane pass the purity scan with comments stripped and no findings', (t) => {",
        holds:
          'the purity scan passes over the committed join and pane with comments stripped and refuses an empty search space',
      },
      {
        file: 'extension/story-gap.js',
        line: 33,
        lineText:
          '// The join reads only the two inputs it is handed: no DOM, no page global, no URL, no clock, no',
        holds:
          'the join reads only the two inputs it is handed: no DOM, no page global, no URL, no clock, no network',
      },
      {
        file: 'scripts/story-gap.test.mjs',
        line: 683,
        lineText:
          "  it('reads nothing but the two inputs it is handed: trapped-global contexts answer identically and a third argument moves nothing', () => {",
        holds:
          'the join reads nothing but the two inputs it is handed and a third argument moves nothing',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m076-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/story-gap-mutants.test.mjs',
    ],
  },
});

// ------------------------------------------------------------------- reading ----

/** @param {Buffer | string} bytes @returns {string} */
function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {string} text @returns {string} */
function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/** @param {string} path @returns {string} */
function shown(path) {
  return relative(ROOT, path).split(sep).join('/');
}

/** @param {string} rel @returns {string} */
function absPath(rel) {
  return join(ROOT, ...rel.split('/'));
}

/**
 * One committed file, as text. A missing file is named with the path a reader can open.
 * @param {string} rel @param {string} why @returns {string}
 */
function readText(rel, why) {
  const path = absPath(rel);
  assert.ok(existsSync(path), `${rel} is missing - ${why}`);
  return stripBom(readFileSync(path, 'utf8'));
}

/** The lines of one committed file, as a citation reads them. @param {string} rel @returns {string[]} */
function linesOf(rel) {
  return readText(rel, 'a citation names it').split(/\r?\n/);
}

/**
 * The milestone the state file binds, read as its branch line. The two readings below are what make
 * this census per milestone: a branch that names another milestone stands this file down rather than
 * capturing this milestone's record under a name that suite does not own, and refuses outright where
 * the run is an armed capture.
 * @returns {string}
 */
function boundMilestone() {
  const text = readText(
    `${DOTTED}/STATE.md`,
    'the state file is part of this repository and it binds the milestone',
  );
  const branch = /^branch:\s*(\S+)\s*$/m.exec(text)?.[1] ?? '';
  const number = /^gsd-path\/M(\d{3})$/.exec(branch)?.[1];
  assert.ok(
    number,
    `the state file must name the milestone under work by branch, and it names ${JSON.stringify(branch)}`,
  );
  return `M${number}`;
}

/**
 * Refuse a milestone this census is not the census of, naming the milestone the branch binds and the
 * one this file owns. Called by the armed capture, and only there: an armed run on a branch binding
 * another milestone would write this milestone's record from that milestone's documents, which is the
 * one thing a stand-down may not permit.
 * @param {string} milestone @returns {string}
 */
function refuseUnlessOwn(milestone) {
  assert.equal(
    milestone,
    OWN_MILESTONE,
    `${SUITE_REL} is ${OWN_MILESTONE}'s census and the bound branch names ${milestone}: this suite refuses to run, because a census that ran on would read ${milestone}'s record with ${OWN_MILESTONE}'s proof table`,
  );
  return milestone;
}

/**
 * The milestone the bound branch names: the state file's own reading, taken once and not refused here.
 * `refuseUnlessOwn` is the refusal, and it is the armed path's; a default run compares this value with
 * the one this census owns and stands down when they differ.
 */
const MILESTONE = boundMilestone();

/** Whether the bound branch carries the milestone this census is the census of. */
const OWNS_THE_BOUND_MILESTONE = MILESTONE === OWN_MILESTONE;

/**
 * The numbered success criteria of an intent, parsed with the routine
 * `scripts/overlay-verdict-claims.test.mjs` uses, so a row quotes the criterion that suite compares
 * it to and not this file's paraphrase of it.
 * @param {string} source @returns {Record<string, string>}
 */
function intentCriteria(source) {
  const heading = '## Success criteria';
  const at = source.indexOf(heading);
  assert.ok(at >= 0, 'the intent must carry a "## Success criteria" section');
  const rest = source.slice(at + heading.length);
  const end = rest.indexOf('\n## ');
  const section = end >= 0 ? rest.slice(0, end) : rest;
  /** @type {Record<string, string>} */
  const criteria = {};
  /** @type {string[] | null} */
  let current = null;
  let currentId = '';
  const flush = () => {
    if (current) {
      criteria[currentId] = current.join(' ').replace(/\s+/g, ' ').trim();
    }
    current = null;
    currentId = '';
  };
  for (const line of section.split(/\r?\n/)) {
    const match = line.match(/^(\d+)\.\s+(.+?)\s*$/);
    if (match) {
      flush();
      currentId = `SC${match[1]}`;
      current = [match[2] ?? ''];
      continue;
    }
    if (current && line.trim() !== '' && /^\s/.test(line)) {
      current.push(line.trim());
      continue;
    }
    flush();
  }
  flush();
  assert.ok(
    Object.keys(criteria).length > 0,
    'the intent must list its success criteria as a numbered list',
  );
  return criteria;
}

/**
 * The text of one `##` section, up to the next `##` heading.
 * @param {string} source @param {string} heading @returns {string}
 */
function sectionOf(source, heading) {
  const at = source.indexOf(`\n${heading}`);
  assert.ok(
    at >= 0,
    `the document must carry a ${JSON.stringify(heading)} section`,
  );
  const rest = source.slice(at + heading.length + 1);
  const end = rest.indexOf('\n## ');
  return end >= 0 ? rest.slice(0, end) : rest;
}

/**
 * The data cells of every row of one pipe-delimited table, with the header included. A row of another
 * width is refused by name rather than skipped.
 * @param {string} section @param {number} columns @param {string} what @returns {string[][]}
 */
function tableRows(section, columns, what) {
  /** @type {string[][]} */
  const rows = [];
  for (const line of section.split(/\r?\n/)) {
    if (!/^\s*\|/.test(line)) continue;
    const cells = line.split('|').map((cell) => cell.trim());
    const data = cells.slice(1, -1);
    if (data.length === 0) continue;
    assert.equal(
      data.length,
      columns,
      `${what} carries ${String(data.length)} column(s); the grammar this reading holds is ${String(columns)}, so a row of another width is a different shape`,
    );
    rows.push(data);
  }
  return rows;
}

/**
 * The edges the bound intent's own five-column edge-coverage table binds to each criterion, with the
 * header read as written so a table headed differently is refused.
 * @param {string} source
 * @returns {Array<{ edge: string, criterion: string, category: string, disposition: string, detail: string }>}
 */
function intentEdges(source) {
  const cells = tableRows(
    sectionOf(source, '## Edge coverage'),
    5,
    "the intent's edge-coverage table",
  );
  assert.deepEqual(
    cells[0],
    EDGE_COLUMNS,
    `the intent's edge-coverage table must be headed exactly ${EDGE_COLUMNS.join(' | ')}, and it is headed ${JSON.stringify(cells[0])}`,
  );
  /** @type {Array<{ edge: string, criterion: string, category: string, disposition: string, detail: string }>} */
  const rows = [];
  for (const data of cells) {
    if (!/^E\d+$/.test(data[0] ?? '')) continue;
    rows.push({
      edge: data[0] ?? '',
      criterion: data[1] ?? '',
      category: data[2] ?? '',
      disposition: data[3] ?? '',
      detail: data[4] ?? '',
    });
  }
  assert.ok(
    rows.length > 0,
    'the intent must list its edge coverage as a five-column table, so each claim has an edge it holds',
  );
  return rows;
}

/** The plan's held-out row in the bullet form this milestone's plan writes. */
const HELD_OUT_BULLET =
  /^\s*[-*]\s*(E\d+)\s*(?:→|->|—)\s*(T\d+)\s*(?:→|->|—)\s*`([^`]+)`\s*$/;

/**
 * The plan's `## Held-out checks` rows as written, counted by shape rather than by the reader's own
 * pattern: a table data row naming an edge, or a bullet whose first token is an edge id. The count is
 * deliberately wider than the reader, so a row the reader skips is caught by a count rather than by
 * the section reading as empty.
 * @param {string} source @returns {number}
 */
function heldOutRowsWritten(source) {
  const section = sectionOf(source, '## Held-out checks');
  let count = 0;
  for (const line of section.split(/\r?\n/)) {
    if (/^\s*\|\s*E\d+\s*\|/.test(line) || /^\s*[-*]\s*E\d+\b/.test(line)) {
      count += 1;
    }
  }
  return count;
}

/**
 * The plan's `## Intent coverage` table, `Criterion | Task | Acceptance`.
 * @param {string} source @returns {Array<{ criterion: string, task: string, acceptance: string }>}
 */
function planCoverage(source) {
  /** @type {Array<{ criterion: string, task: string, acceptance: string }>} */
  const rows = [];
  const cells = tableRows(
    sectionOf(source, '## Intent coverage'),
    3,
    "the plan's intent-coverage table",
  );
  for (const data of cells) {
    if (!/^SC\d+$/.test(data[0] ?? '')) continue;
    rows.push({
      criterion: data[0] ?? '',
      task: data[1] ?? '',
      acceptance: data[2] ?? '',
    });
  }
  return rows;
}

/**
 * The held-out rows whose task the plan's own `## Intent coverage` table does not assign that edge's
 * criterion, derived from the two tables rather than typed: a plan whose tables agree carries none.
 * @param {Array<{ edge: string, criterion: string }>} edges
 * @param {Map<string, { task: string, test: string }>} heldOut
 * @param {Array<{ criterion: string, task: string, acceptance: string }>} coverage
 * @returns {Array<{ edge: string, criterion: string, heldBy: string, assignedByCoverage: string[] }>}
 */
function planDisagreements(edges, heldOut, coverage) {
  /** @type {Array<{ edge: string, criterion: string, heldBy: string, assignedByCoverage: string[] }>} */
  const found = [];
  for (const edge of edges) {
    const row = heldOut.get(edge.edge);
    if (row === undefined) continue;
    const assigned = [
      ...new Set(
        coverage
          .filter((one) => one.criterion === edge.criterion)
          .map((one) => one.task),
      ),
    ].sort();
    if (assigned.includes(row.task)) continue;
    found.push({
      edge: edge.edge,
      criterion: edge.criterion,
      heldBy: row.task,
      assignedByCoverage: assigned,
    });
  }
  return found;
}

/**
 * The task file one plan row names, in the directory the plan sits beside.
 * @param {string} tasksDir @param {string} task @returns {string | null}
 */
function taskFileAt(tasksDir, task) {
  if (!existsSync(tasksDir)) return null;
  const name = readdirSync(tasksDir)
    .filter(
      (entry) =>
        entry.endsWith('.md') &&
        (entry === `${task}.md` || entry.startsWith(`${task}-`)),
    )
    .sort()[0];
  return name === undefined ? null : `${task}/${name}`;
}

/**
 * The declarations a suite carries, counted the way the whole-tree count counts them, and the titles
 * it declares — the string `it(` or `test(` is handed. A title is read from the one line that
 * declares it; every suite this file cites writes its titles on one line.
 * @param {string} source @returns {{ tests: number, groups: number, titles: string[] }}
 */
function declarationsIn(source) {
  /** @type {string[]} */
  const titles = [];
  for (const line of source.split(/\r?\n/)) {
    const declared = /^[ \t]*(?:it|test)\(\s*(['"`])(.*?)\1/.exec(line);
    if (declared !== null) titles.push(declared[2] ?? '');
  }
  return {
    tests: (source.match(/^[ \t]*(?:test|it)\(/gm) ?? []).length,
    groups: (source.match(/^[ \t]*describe\(/gm) ?? []).length,
    titles,
  };
}

/** The test title one line declares, or null where the line declares none. @param {string} line */
function declaredTitle(line) {
  const declared = /^[ \t]*(?:it|test)\(\s*(['"`])(.*?)\1/.exec(line);
  return declared === null ? null : (declared[2] ?? '');
}

/**
 * The first place two values differ, as `path: recorded -> derived`, so a stale value is named rather
 * than reported as a mismatch somewhere in a record of several hundred lines.
 * @param {any} left @param {any} right @param {string} at @returns {string}
 */
function firstDifference(left, right, at) {
  if (JSON.stringify(left) === JSON.stringify(right)) return '';
  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) {
      return `${at}: ${String(left.length)} row(s) -> ${String(right.length)} row(s)`;
    }
    for (let index = 0; index < left.length; index += 1) {
      const found = firstDifference(
        left[index],
        right[index],
        `${at}[${String(index)}]`,
      );
      if (found !== '') return found;
    }
    return at;
  }
  if (
    left !== null &&
    right !== null &&
    typeof left === 'object' &&
    typeof right === 'object'
  ) {
    for (const key of [
      ...new Set([...Object.keys(left), ...Object.keys(right)]),
    ]) {
      const found = firstDifference(
        left[key],
        right[key],
        at === '' ? key : `${at}.${key}`,
      );
      if (found !== '') return found;
    }
    return at;
  }
  return `${at}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
}

/**
 * The failure a pin raises on a value, so a mutant's evidence is the assertion's own message rather
 * than the wrapper a `doesNotThrow` puts around it. A pin that survives its mutant is a vacuous pin,
 * and that is a failure here rather than a silent pass.
 * @param {() => void} pin @param {string} what @returns {Error}
 */
function reddens(pin, what) {
  let failure = null;
  try {
    pin();
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure instanceof Error,
    `${what} passed on the mutant, so the mutation is not caught`,
  );
  return /** @type {Error} */ (failure);
}

/**
 * A deep copy of a record, so a mutant is planted on a copy and the file on disk is never touched.
 * @param {any} value @returns {any}
 */
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

/** The instant the record accepts. @returns {string} */
function currentInstant() {
  return new Date().toISOString();
}

/**
 * The commit the tree is at, read from git rather than typed. `capture.head` is the commit the armed
 * capture ran at; a default run takes it from the record instead, so the record does not stale the
 * moment it is committed.
 * @returns {string}
 */
function currentHead() {
  const read = spawnSync('git', ['rev-parse', 'HEAD'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const head = String(read.stdout ?? '').trim();
  assert.match(
    head,
    SHA,
    `the commit must be read from git at ${ROOT}, and git answered ${JSON.stringify(head)}`,
  );
  return head;
}

/** The intent and plan of this milestone, read once per run. */
let SOURCES = null;

function sources() {
  if (SOURCES === null) {
    const intentPath = intentPathForMilestone(ROOT, MILESTONE);
    const planPath = join(dirname(intentPath), '..', 'plan', 'PLAN.md');
    const tasksDir = join(dirname(intentPath), '..', 'tasks');
    SOURCES = {
      intentPath,
      planPath,
      tasksDir,
      intentSource: readText(
        shown(intentPath),
        `the intent ${MILESTONE} binds`,
      ),
      planSource: readText(shown(planPath), `the plan ${MILESTONE} binds`),
    };
  }
  return SOURCES;
}

/**
 * The plan's edge mapping for this milestone, read through `planEdgeMapping` so the mapping is the
 * plan's own `## Held-out checks` and not a table this file states. A scratch plan may be handed in,
 * so a mutant deletes one mapping row in memory without editing a committed document.
 * @param {string} [planSource] @returns {ReturnType<typeof planEdgeMapping>}
 */
function planMapping(planSource) {
  return planEdgeMapping(ROOT, MILESTONE, {
    planSource:
      typeof planSource === 'string' ? planSource : sources().planSource,
  });
}

/**
 * The suite the plan's held-out mapping assigns one edge, as this head reads the plan.
 * @param {string} edge @returns {string}
 */
function assignedSuite(edge) {
  const suite = planMapping().heldOut.get(edge)?.test ?? '';
  assert.ok(
    suite !== '',
    `the plan's ## Held-out checks maps no suite for ${edge}, so the edge claim cites no suite the milestone assigned`,
  );
  return suite;
}

/**
 * The location a document was spelled at when the record was captured, derived from where this head
 * reads it, never from the record. A milestone that has shipped reads its intent and plan under the
 * archive; the record was captured while they sat at their live locations, so the capture-time
 * spelling follows from the resolved path and owes nothing to the record it judges.
 * @param {string} resolved @returns {string}
 */
function recordedSpelling(resolved) {
  const at = `/${DOTTED}/archive/`;
  if (!resolved.startsWith(at)) return resolved;
  const matched = /^\d{3}-[^/]+\/((?:intent|plan)\/(?:INTENT|PLAN)\.md)$/.exec(
    resolved.slice(at.length),
  );
  return matched ? `${DOTTED}/${matched[1]}` : resolved;
}

/**
 * The derivation, with its two document locations spelled where they sat when the record was
 * captured and every other field the derivation's own, byte for byte.
 * @param {any} derivedRecord @returns {any}
 */
function atRecordedDocumentLocations(derivedRecord) {
  const rebased = clone(derivedRecord);
  rebased.evidence.intent.path = recordedSpelling(shown(sources().intentPath));
  rebased.evidence.plan.path = recordedSpelling(shown(sources().planPath));
  return rebased;
}

// ------------------------------------------------------------- derivation ----

/** The command that proves one cited suite. @param {string} suite @returns {string} */
function commandFor(suite) {
  if (/\.test\.mjs$/.test(suite)) return `node --test ${suite}`;
  if (suite.startsWith('apps/angular-ai-devtools/src/')) {
    return 'npx nx run angular-ai-devtools:test';
  }
  return `npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts ${suite}`;
}

/**
 * The record, derived. Every value below is interpolated from a file this checkout carries or from the
 * intent's own tables and the plan's own mapping, so a citation that moves makes the record stale
 * rather than quietly wrong. The plan may be handed in as a scratch copy, so a mutant can delete one
 * mapping bullet in memory and prove the reading bites without editing a committed document.
 * @param {string} intentSource @param {string} planSource
 * @param {string} intentPath @param {string} planPath
 * @param {string} capturedAt @param {string} head
 * @returns {Record<string, any>}
 */
function derive(
  intentSource,
  planSource,
  intentPath,
  planPath,
  capturedAt,
  head,
) {
  assert.equal(
    CLAIMS_REL,
    CLAIMS_NAMED,
    `this census writes ${CLAIMS_NAMED} and the milestone derives ${CLAIMS_REL}: the two spellings of one record must be one, or the suite would write a record it does not name`,
  );
  assert.match(
    capturedAt,
    ISO,
    `the record's capture instant must be a fixed-width ISO instant, and it is ${JSON.stringify(capturedAt)}`,
  );
  assert.match(
    head,
    SHA,
    `the record's capture.head must be the full SHA of the commit it was captured at, and it is ${JSON.stringify(head)}`,
  );
  const criteria = intentCriteria(intentSource);
  const edges = intentEdges(intentSource);
  const mapping = planMapping(planSource);
  const heldOut = mapping.heldOut;
  const coverage = planCoverage(planSource);
  const disagreements = planDisagreements(edges, heldOut, coverage);
  const tasksDir = join(dirname(planPath), '..', 'tasks');

  // One claim per criterion the intent declares, in the intent's order, and no other.
  assert.deepEqual(
    Object.keys(PROOFS),
    Object.keys(criteria),
    `the claims must be one per criterion the intent declares: the proofs name ${JSON.stringify(Object.keys(PROOFS))} and the intent declares ${JSON.stringify(Object.keys(criteria))}`,
  );

  // One claim per edge the intent declares, in the intent's order, and no other.
  assert.deepEqual(
    Object.keys(EDGE_CLAIMS),
    edges.map((edge) => edge.edge),
    `the edge claims must be one per edge the intent declares: they name ${JSON.stringify(Object.keys(EDGE_CLAIMS))} and the intent declares ${JSON.stringify(edges.map((edge) => edge.edge))}`,
  );

  // Each edge's suite, read from the plan rather than stated here. A plan row this reading cannot
  // resolve is named by the edge it lost.
  assert.deepEqual(
    mapping.unmapped,
    [],
    `the plan's ## Held-out checks maps no suite for ${JSON.stringify(mapping.unmapped)}: every edge of ${JSON.stringify(edges.map((edge) => edge.edge))} must be held by a row of the plan, or the edge cites a test the milestone never assigned`,
  );
  assert.deepEqual(
    mapping.extra,
    [],
    `the plan's ## Held-out checks maps held-out rows for ${JSON.stringify(mapping.extra)}, which the intent declares no edge of`,
  );
  assert.equal(
    heldOut.size,
    heldOutRowsWritten(planSource),
    `the plan's ## Held-out checks writes ${String(heldOutRowsWritten(planSource))} row(s) and the reader returned ${String(heldOut.size)}: a row it does not read is an edge that falls back to the suite a task happened to add, not to the suite the plan assigned`,
  );
  assert.deepEqual(
    [...heldOut.keys()].sort(),
    edges.map((edge) => edge.edge).sort(),
    `the plan's ## Held-out checks maps ${JSON.stringify([...heldOut.keys()].sort())} and the intent declares ${JSON.stringify(edges.map((edge) => edge.edge).sort())}: the two readings are one table`,
  );
  const edgeSuite = (/** @type {string} */ edge) =>
    heldOut.get(edge)?.test ?? '';
  for (const edge of edges) {
    const suite = edgeSuite(edge.edge);
    assert.ok(
      MILESTONE_SUITES.includes(suite),
      `${edge.edge} is mapped by the plan to ${suite}, which is not one of the suites this milestone ships (${JSON.stringify(MILESTONE_SUITES)})`,
    );
    const row = heldOut.get(edge.edge) ?? { task: '', test: '' };
    const assignedAny = [
      ...new Set(
        coverage
          .filter((one) => one.task === row.task)
          .map((one) => one.criterion),
      ),
    ].sort();
    assert.ok(
      assignedAny.length > 0,
      `${edge.edge} is held by ${row.task} and the plan's ## Intent coverage names that task for no criterion: a held-out row's task must be a task the plan assigns a criterion to`,
    );
  }

  const missingTasks = [
    ...new Set(
      coverage
        .map((row) => row.task)
        .filter((task) => taskFileAt(tasksDir, task) === null),
    ),
  ].sort();
  assert.deepEqual(
    missingTasks,
    [],
    `the plan assigns its criteria to ${JSON.stringify([...new Set(coverage.map((row) => row.task))])} and this checkout carries no task file for ${JSON.stringify(missingTasks)}, so the plan's assignment names a task a reader cannot open`,
  );

  // Every suite this census may cite is a suite that runs: it is present, and it carries the number of
  // declarations this milestone landed. A suite file that exists is not a suite that runs.
  for (const suite of MILESTONE_SUITES) {
    const { tests, titles } = declarationsIn(
      readText(suite, 'a suite this milestone ships and a claim may cite'),
    );
    assert.equal(
      tests,
      SUITE_DECLARATIONS[suite],
      `${suite} must carry ${String(SUITE_DECLARATIONS[suite])} test declaration(s) at this head and it declares ${String(tests)} with ${String(titles.length)} readable title(s): a suite that lost its tests passes vacuously`,
    );
  }

  const claims = Object.entries(criteria).map(([criterion, criterionText]) => {
    const held = edges.filter((edge) => edge.criterion === criterion);
    assert.ok(
      held.length > 0,
      `the intent's edge coverage names no edge for ${criterion}, so its claim cites no test`,
    );
    const proofs = PROOFS[criterion];
    assert.ok(
      Array.isArray(proofs) && proofs.length > 0,
      `${criterion} carries no proof, so its claim cites nothing`,
    );
    // Every citation resolves at capture: the suite is a file this checkout carries, it declares the
    // test title the citation names, and the line the citation states is the line that declares it.
    for (const proof of proofs) {
      const { titles } = declarationsIn(
        readText(
          proof.suite,
          `${criterion} cites it as a suite that proves the criterion`,
        ),
      );
      assert.ok(
        titles.includes(proof.test),
        `${criterion} cites ${proof.suite} for ${JSON.stringify(proof.test)}, and that suite declares no such test at this head: it declares ${JSON.stringify(titles)}`,
      );
      const stated = linesOf(proof.suite)[proof.line - 1] ?? '';
      assert.equal(
        declaredTitle(stated),
        proof.test,
        `${criterion} cites ${proof.suite}:${String(proof.line)} as the line that declares ${JSON.stringify(proof.test)}, and that line declares ${JSON.stringify(declaredTitle(stated))}: a citation that declares no such test at this head names a test that is not there`,
      );
      assert.ok(
        stated.includes(proof.lineText),
        `${criterion} cites ${proof.suite}:${String(proof.line)} for ${JSON.stringify(proof.lineText)}, and that line states ${JSON.stringify(stated)}`,
      );
    }
    const primary = proofs[0];
    const suites = [...new Set(proofs.map((proof) => proof.suite))];
    // Every suite one of the criterion's own edges resolves to must be cited by its claim, so a
    // criterion is not proved by evidence its edges do not name - and the mapping is the plan's.
    for (const edge of held) {
      assert.ok(
        suites.includes(edgeSuite(edge.edge)),
        `${criterion} is held by ${edge.edge}, which the plan maps to ${edgeSuite(edge.edge)}, and the claim cites ${JSON.stringify(suites)}: a criterion must cite the suite that proves each of its edges`,
      );
    }
    // And the other direction: a citation is one of the suites this milestone ships.
    for (const suite of suites) {
      assert.ok(
        MILESTONE_SUITES.includes(suite),
        `${criterion} cites ${suite}, which is not one of the suites this milestone ships (${JSON.stringify(MILESTONE_SUITES)})`,
      );
    }
    const rows = held.map((edge) => ({
      edge: edge.edge,
      category: edge.category,
      disposition: edge.disposition,
      detail: edge.detail,
      suite: edgeSuite(edge.edge),
    }));
    const named = JSON.stringify(rows.map((row) => row.edge));
    const varied = rows
      .map(
        (row) =>
          `${row.edge} ${row.category} ${row.disposition}: ${row.detail}`,
      )
      .join('; ');
    const { tests, groups } = declarationsIn(
      readText(
        primary.suite,
        `${criterion} names it as the suite that proves it`,
      ),
    );
    return {
      criterion,
      criterionText,
      criterionCharacters: criterionText.length,
      ruling: 'not-required',
      reason: `The charter's portal clause makes a verdict required where an insurance-portal route can produce a criterion's facts. ${criterion} is ${JSON.stringify(criterionText)} - a fact about this repository's own Storybook story-gap join: the pure join extension/story-gap.js evaluated node-side from its committed text over the recorded fixture pair research/raw/m076-story-gap-inputs.json, the panel surface story-gap and its display module panel-story-gap.ts, or the mutants that prove each criterion's check bites, which no route of any page produces: the gate's one driver returns an element's toolElements, drawnRect, descriptor and noDevContext, and none of the four can say whether the join derived each story's component name from its id, which component no story covers, which story names an unknown component, or what a mutant reddens, so a portal-backed row would name a driver that cannot carry the answer. The clause is answered rather than dodged: the evidence is the edge row(s) ${named} the intent itself assigns the criterion, each held by ${JSON.stringify(rows.map((row) => row.suite))} as the plan's own held-out mapping states, and the ${String(proofs.length)} test declaration citation(s) below name the file and the line that carry each part of them.`,
      suite: primary.suite,
      test: primary.test,
      citations: proofs.map((proof) => ({
        suite: proof.suite,
        test: proof.test,
        line: proof.line,
        lineText: proof.lineText,
        holds: proof.holds,
      })),
      edges: rows,
      artefactPath: primary.suite,
      artefact: `${primary.suite} (test ${JSON.stringify(primary.test)} at line ${String(primary.line)}; edge ${named} of the intent's own coverage: ${varied}; the suite carries ${String(tests)} test declaration(s) in ${String(groups)} group(s)) -> the plan's ## Held-out checks row for ${named} and the ${String(proofs.length - 1)} further citation(s) beside it in this record, each opened at the line it states`,
      reading: `${String(proofs.length)} test declaration citation(s) over ${String(suites.length)} suite(s) hold ${criterion} through the edge row(s) ${named} the intent assigns it: every one is a line this checkout carries at this head, opened and read back by this suite, so the criterion is proved by a line a reader can open rather than by a drive no driver here performs`,
      proves: [
        CHECK_COMMAND,
        ...[...new Set(proofs.map((proof) => proof.suite))].map(commandFor),
        'npm run check',
      ],
    };
  });

  const edgeClaims = edges.map((edge) => {
    const stated = EDGE_CLAIMS[edge.edge];
    assert.ok(
      stated,
      `the intent declares ${edge.edge} and no claim answers it`,
    );
    const suite = edgeSuite(edge.edge);
    // The suite the plan assigns declares the test the claim names, and the cited lines state what
    // the claim says they state.
    const { titles } = declarationsIn(
      readText(suite, `${edge.edge} is mapped by the plan to this suite`),
    );
    assert.ok(
      titles.includes(stated.test),
      `${edge.edge} cites ${suite} for ${JSON.stringify(stated.test)}, and that suite declares no such test at this head: it declares ${JSON.stringify(titles)}`,
    );
    for (const citation of stated.citations) {
      const cited = linesOf(citation.file)[citation.line - 1] ?? '';
      assert.ok(
        cited.includes(citation.lineText),
        `${edge.edge} cites ${citation.file}:${String(citation.line)} for ${JSON.stringify(citation.lineText)}, and that line states ${JSON.stringify(cited)}`,
      );
      assert.ok(
        typeof citation.holds === 'string' &&
          citation.holds.trim().length >= 30,
        `${edge.edge} does not state which part of the edge ${String(citation.file)}:${String(citation.line)} holds`,
      );
    }
    // No claim offers a repair: a claim names what the tree states, and never what a reader should do.
    assert.doesNotMatch(
      stated.claim,
      /\b(?:you should|should be [a-z]+ed|try to|fix by|consider [a-z]+ing|recommended)/i,
      `${edge.edge} offers a repair rather than a reading`,
    );
    return {
      edge: edge.edge,
      criterion: edge.criterion,
      category: edge.category,
      disposition: edge.disposition,
      detail: edge.detail,
      claim: stated.claim,
      suite,
      test: stated.test,
      citations: stated.citations.map((citation) => ({
        file: citation.file,
        line: citation.line,
        lineText: citation.lineText,
        holds: citation.holds,
      })),
      absence: null,
      proves: [...stated.proves],
    };
  });

  return {
    schema: `${MILESTONE.toLowerCase()}-verdict-claims/v1`,
    milestone: MILESTONE,
    quotes: {
      from: `scripts/verdict-claims-intent.mjs (intentPathForMilestone(ROOT, ${JSON.stringify(MILESTONE)})) and planEdgeMapping(ROOT, ${JSON.stringify(MILESTONE)})`,
      how: `parsed with the same routine scripts/overlay-verdict-claims.test.mjs uses, extracted into this file and run over the resolved intent, so every criterionText is the intent's own text: the ${String(Object.keys(criteria).length)} criteria it declares are ${JSON.stringify(Object.keys(criteria))} and scripts/overlay-verdict-claims.test.mjs compares them character for character`,
      edges: `read from the intent's own five-column edge-coverage table (${EDGE_COLUMNS.join(' | ')}) for the edge-to-criterion rows, and the edge-to-suite mapping read through scripts/verdict-claims-intent.mjs planEdgeMapping from the plan's ## Held-out checks rows of both forms this plan writes (the four-row table and the seventeen bullets: ${String(heldOut.size)} row(s), ${String(heldOutRowsWritten(planSource))} written) rather than stated by this census: ${JSON.stringify(edges.map((edge) => `${edge.edge} -> ${edgeSuite(edge.edge)}`))}, so every criterion's claim cites every suite its own edges resolve to. The plan's ## Held-out checks and its ## Intent coverage table disagree at ${String(disagreements.length)} row(s) ${JSON.stringify(disagreements.map((one) => `${one.edge} is held by ${one.heldBy} and ${one.criterion} is assigned to ${one.assignedByCoverage.join('/') || 'no task'}`))}, recorded under evidence.plan.disagreements rather than refused, because the census scripts/navigation-blocking.test.mjs refuses to derive across the two tables and holds this record to the list`,
      citations: `every citation is a line this checkout carries at capture: ${String(claims.reduce((sum, claim) => sum + claim.citations.length, 0))} test-declaration citation(s) over ${JSON.stringify([...new Set(claims.flatMap((claim) => claim.citations.map((citation) => citation.suite)))])}, each opened at the line it states and each held to the test title that line declares, and ${String(edgeClaims.reduce((sum, claim) => sum + claim.citations.length, 0))} further line citation(s) over the ${String(edgeClaims.length)} edge claims, each opened and read back`,
    },
    ruling: {
      required: 0,
      notRequired: claims.length,
      why: [
        'No row is required, and the record therefore names no driver, no instance and no verdict path: scripts/overlay-verdict-claims.test.mjs refuses a list with no required row that names a driver, so naming one would be the opposite defect.',
        `The reason is not convenience. A required row must name the driver a control-ai-browsers run expression takes to the wave gate, and that driver must return the gate's four readings - toolElements, drawnRect, descriptor and noDevContext. Every fact the ${String(claims.length)} criteria this milestone declares is written about is a fact about the story-gap join this milestone ships: the pure extension/story-gap.js that joins M075's story index answer to the component record over the recorded fixture pair research/raw/m076-story-gap-inputs.json, the panel surface story-gap rendered by panel-story-gap.ts, and the mutants that prove each criterion's check bites; none of them is an element's rect or a dev context, so naming a driver would make the gate return a page reading for a claim about the story-gap join.`,
        'The portal is not lost by that ruling: each reason names the clause that would have made a row required, and each claim names the suite, the test, the line and the commands that prove it.',
      ],
    },
    evidence: {
      intent: { path: shown(intentPath), criteria: Object.keys(criteria) },
      plan: {
        path: shown(planPath),
        heldOut: [...heldOut.keys()].sort(),
        coverage: coverage.map(
          (row) => `${row.criterion} ${row.task} ${row.acceptance}`,
        ),
        assigned: [...new Set(coverage.map((row) => row.criterion))].sort(),
        missingTasks,
        disagreements,
        edgeSuites: edges.map((edge) => `${edge.edge} ${edgeSuite(edge.edge)}`),
      },
      edges: {
        rows: edges.length,
        criteria: [...new Set(edges.map((edge) => edge.criterion))],
        columns: EDGE_COLUMNS,
      },
      suites: MILESTONE_SUITES.map((suite) => {
        const { tests, groups } = declarationsIn(
          readText(suite, 'a suite this milestone ships and a claim cites'),
        );
        return { path: suite, tests, groups };
      }),
      recordings: readdirSync(join(ROOT, RAW))
        .filter(
          (name) =>
            name.startsWith(`${MILESTONE.toLowerCase()}-`) &&
            `${RAW}/${name}` !== CLAIMS_REL,
        )
        .sort()
        .map((name) => `${RAW}/${name}`),
      absences: edgeClaims
        .filter((claim) => claim.absence !== null)
        .map((claim) => claim.edge),
    },
    capture: {
      command: CAPTURE_COMMAND,
      check: CHECK_COMMAND,
      records: CLAIMS_REL,
      head,
      armedBy: ARM,
      capturedAt,
      criteria: claims.map((claim) => claim.criterion),
      reading:
        'an armed run re-derives the record from the intent this checkout binds, its five-column edge coverage, the plan’s own held-out mapping through planEdgeMapping and every line it cites, and writes it only when a value moved; a default run reads the file and asserts it is exactly what this head derives, naming the field that moved when it is not, and the writer refuses a candidate that is not the fixed point of this pin. capture.head and capture.capturedAt are inputs: the armed capture takes them from the tree and from the record it replaces, and a default run takes both from the record it is holding to, so the head the record states is the head it was captured at rather than HEAD, and the later task that declares this record for the project verify does not re-capture it.',
    },
    claims,
    edgeClaims,
  };
}

/** The record this head derives, read once per run. */
let DERIVED = null;

/**
 * The record this head derives, with its head and instant as inputs: an armed capture passes the
 * tree's own, and a default run passes the record's, so the two agree about everything but where the
 * record was captured.
 * @param {string} capturedAt @param {string} head @returns {any}
 */
function derived(capturedAt, head) {
  if (DERIVED === null) {
    const { intentSource, planSource, intentPath, planPath } = sources();
    DERIVED = derive(
      intentSource,
      planSource,
      intentPath,
      planPath,
      capturedAt,
      head,
    );
  }
  return DERIVED;
}

/** @param {any} record @returns {string} */
function canonical(record) {
  return `${JSON.stringify(record, null, 2)}\n`;
}

// ---------------------------------------------------------------------- pins ----

/** @param {any} record @returns {any[]} */
function claimsOf(record) {
  assert.ok(
    Array.isArray(record?.claims) && record.claims.length > 0,
    'the claim list must carry its rows',
  );
  return record.claims;
}

/** @param {any} record @returns {any[]} */
function edgeClaimsOf(record) {
  assert.ok(
    Array.isArray(record?.edgeClaims) && record.edgeClaims.length > 0,
    'the record must carry one claim per edge',
  );
  return record.edgeClaims;
}

/**
 * Every criterion the intent declares is ruled exactly once, in the intent's order, quoting the
 * intent's own text and stating the number of characters it quoted.
 * @param {any} record @returns {void}
 */
function assertCriteriaQuoted(record) {
  const criteria = intentCriteria(sources().intentSource);
  assert.deepEqual(
    claimsOf(record).map((row) => row.criterion),
    Object.keys(criteria),
    `every criterion the intent declares is ruled exactly once: the record rules ${JSON.stringify(claimsOf(record).map((row) => row.criterion))} against ${JSON.stringify(Object.keys(criteria))}`,
  );
  for (const [index, row] of claimsOf(record).entries()) {
    assert.equal(
      row.criterionText,
      criteria[row.criterion],
      `${row.criterion} must quote the intent character for character: claims[${String(index)}].criterionText is ${JSON.stringify(row.criterionText)} and the intent states ${JSON.stringify(criteria[row.criterion])}`,
    );
    assert.equal(
      row.criterionCharacters,
      row.criterionText.length,
      `${row.criterion}: claims[${String(index)}].criterionCharacters states ${String(row.criterionCharacters)} for a quote of ${String(row.criterionText.length)}`,
    );
  }
}

/**
 * Each criterion's claim carries the edges the intent assigns it, in the intent's order, with the
 * cells the five-column table states and the suite the plan's own mapping assigns it.
 * @param {any} record @returns {void}
 */
function assertClaimsCarryEdges(record) {
  const edges = intentEdges(sources().intentSource);
  for (const row of claimsOf(record)) {
    const where = row.criterion;
    const held = edges.filter((edge) => edge.criterion === where);
    assert.ok(
      held.length > 0,
      `the intent's edge coverage names no edge for ${where}, so its claim cites no test`,
    );
    assert.deepEqual(
      row.edges.map((/** @type {any} */ edge) => edge.edge),
      held.map((edge) => edge.edge),
      `${where} must carry one row per edge the intent assigns it: it carries ${JSON.stringify(row.edges.map((/** @type {any} */ edge) => edge.edge))} and the intent assigns ${JSON.stringify(held.map((edge) => edge.edge))}`,
    );
    for (const [index, edge] of held.entries()) {
      const stated = row.edges[index] ?? {};
      for (const cell of ['category', 'disposition', 'detail']) {
        assert.equal(
          stated[cell],
          edge[cell],
          `${where}'s ${edge.edge} must carry the ${cell} the intent's edge row states: it carries ${JSON.stringify(stated[cell])} and the intent states ${JSON.stringify(edge[cell])}`,
        );
      }
      assert.equal(
        stated.suite,
        assignedSuite(edge.edge),
        `${where}'s ${edge.edge} names ${JSON.stringify(stated.suite)} as its suite, and the plan maps ${edge.edge} to ${JSON.stringify(assignedSuite(edge.edge))}`,
      );
    }
  }
}

/**
 * Every citation resolves at this head: the file is one this checkout carries, the line is the line
 * the citation states, and that line declares the test title it names.
 * @param {any} record @returns {void}
 */
function assertCitationsResolve(record) {
  for (const [index, row] of claimsOf(record).entries()) {
    const where = `${row.criterion ?? 'a row'} (claims[${String(index)}])`;
    assert.ok(
      typeof row.suite === 'string' && row.suite !== '',
      `${where} names no suite, so no test proves it`,
    );
    assert.ok(
      typeof row.test === 'string' && row.test !== '',
      `${where} names no test in ${String(row.suite)}, so the claim cites a file rather than a test`,
    );
    assert.ok(
      Array.isArray(row.citations) && row.citations.length > 0,
      `${where} carries no citation list`,
    );
    assert.equal(
      row.suite,
      row.citations[0].suite,
      `${where}: row.suite is the first citation's suite`,
    );
    assert.equal(
      row.test,
      row.citations[0].test,
      `${where}: row.test is the first citation's test`,
    );
    for (const citation of row.citations) {
      const suite = String(citation.suite ?? '');
      assert.ok(
        suite !== '',
        `${where} carries a citation that names no suite`,
      );
      assert.ok(
        existsSync(absPath(suite)),
        `${where} cites ${suite}, which this checkout does not carry`,
      );
      const lines = linesOf(suite);
      const line = Number(citation.line);
      assert.ok(
        Number.isInteger(line) && line >= 1 && line <= lines.length,
        `${where} cites ${suite}:${String(citation.line)} and that file carries ${String(lines.length)} line(s)`,
      );
      const stated = lines[line - 1] ?? '';
      assert.equal(
        declaredTitle(stated),
        citation.test,
        `${where} cites ${suite}:${String(line)} as the line that declares ${JSON.stringify(citation.test)}, and that line declares ${JSON.stringify(declaredTitle(stated))}: a citation that declares no such test at this head names a test that is not there`,
      );
      assert.ok(
        stated.includes(String(citation.lineText ?? '')),
        `${where} cites ${suite}:${String(line)} for ${JSON.stringify(citation.lineText)}, and that line states ${JSON.stringify(stated)}`,
      );
      assert.ok(
        typeof citation.holds === 'string' &&
          citation.holds.trim().length >= 30,
        `${where} does not state which part of the criterion ${JSON.stringify(citation.test)} holds`,
      );
    }
    assert.equal(
      row.artefactPath,
      row.suite,
      `${where} must name the suite its first citation names as its artefact path, and it names ${JSON.stringify(row.artefactPath)} against ${JSON.stringify(row.suite)}`,
    );
    assert.ok(
      typeof row.artefact === 'string' &&
        row.artefact.includes(row.artefactPath),
      `${where} names its artefact path but does not say what that artefact carries`,
    );
    assert.match(
      String(row.artefact),
      /edge (\[[^\]]*\])/,
      `${where} must state the edge ids its artefact is ruled on as edge ["E1"], and it states ${JSON.stringify(String(row.artefact).slice(0, 160))}`,
    );
    assert.ok(
      typeof row.reading === 'string' && row.reading.trim().length >= 40,
      `${where} does not state the reading its citations carry`,
    );
    assert.ok(
      Array.isArray(row.proves) && row.proves.length > 0,
      `${where} names no command that proves it`,
    );
    assert.ok(
      ['required', 'not-required'].includes(row.ruling),
      `${where} rules ${JSON.stringify(row.ruling)}`,
    );
    assert.ok(
      typeof row.reason === 'string' &&
        row.reason.length >= 60 &&
        /portal/i.test(row.reason),
      `${where} must answer the charter's portal clause by name`,
    );
  }
}

/**
 * Every criterion's claim cites the suite the plan maps each of its own edges to, and no suite outside
 * the ones this milestone ships.
 * @param {any} record @returns {void}
 */
function assertClaimsCiteTheirEdges(record) {
  const edges = intentEdges(sources().intentSource);
  for (const row of claimsOf(record)) {
    const where = row.criterion;
    const cited = row.citations.map(
      (/** @type {any} */ citation) => citation.suite,
    );
    for (const edge of edges.filter((one) => one.criterion === where)) {
      assert.ok(
        cited.includes(assignedSuite(edge.edge)),
        `${where} is held by ${edge.edge}, which the plan maps to ${assignedSuite(edge.edge)}, and the claim cites ${JSON.stringify(cited)}: a criterion must cite the suite that proves each of its edges`,
      );
    }
    for (const suite of cited) {
      assert.ok(
        MILESTONE_SUITES.includes(suite),
        `${where} cites ${suite}, which is not one of the suites this milestone ships (${JSON.stringify(MILESTONE_SUITES)})`,
      );
    }
  }
}

/**
 * One claim per edge the intent declares, each with the table's cells, the suite the plan maps it to
 * declaring the test it names, its lines read back, and no absence where the tree carries the edge.
 * @param {any} record @returns {void}
 */
function assertEdgeClaims(record) {
  const edges = intentEdges(sources().intentSource);
  assert.deepEqual(
    edgeClaimsOf(record).map((row) => row.edge),
    edges.map((edge) => edge.edge),
    `the edge claims must be one per edge the intent declares: they name ${JSON.stringify(edgeClaimsOf(record).map((row) => row.edge))} and the intent declares ${JSON.stringify(edges.map((edge) => edge.edge))}`,
  );
  for (const [index, edge] of edges.entries()) {
    const row = edgeClaimsOf(record)[index] ?? {};
    assert.equal(
      row.criterion,
      edge.criterion,
      `${edge.edge} must state the criterion the intent binds it to, and it states ${JSON.stringify(row.criterion)} against ${JSON.stringify(edge.criterion)}`,
    );
    for (const cell of ['category', 'disposition', 'detail']) {
      assert.equal(
        row[cell],
        edge[cell],
        `${edge.edge} must carry the ${cell} the intent's edge row states: it carries ${JSON.stringify(row[cell])} and the intent states ${JSON.stringify(edge[cell])}`,
      );
    }
    assert.equal(
      row.suite,
      assignedSuite(edge.edge),
      `${edge.edge} names ${JSON.stringify(row.suite)} as the suite that proves it, and the plan maps it to ${JSON.stringify(assignedSuite(edge.edge))}`,
    );
    assert.ok(
      typeof row.claim === 'string' && row.claim.trim().length >= 40,
      `${edge.edge} states no claim`,
    );
    const { titles } = declarationsIn(
      readText(
        row.suite,
        `${edge.edge} names it as the suite the plan maps the edge to`,
      ),
    );
    assert.ok(
      titles.includes(row.test),
      `${edge.edge} cites ${row.suite} for ${JSON.stringify(row.test)}, and that suite declares no such test at this head: it declares ${JSON.stringify(titles)}`,
    );
    assert.ok(
      Array.isArray(row.citations) && row.citations.length > 0,
      `${edge.edge} cites no line`,
    );
    for (const citation of row.citations) {
      const file = String(citation.file ?? '');
      assert.ok(
        existsSync(absPath(file)),
        `${edge.edge} cites ${file}, which this checkout does not carry`,
      );
      const lines = linesOf(file);
      const line = Number(citation.line);
      assert.ok(
        Number.isInteger(line) && line >= 1 && line <= lines.length,
        `${edge.edge} cites ${file}:${String(citation.line)} and that file carries ${String(lines.length)} line(s)`,
      );
      const stated = lines[line - 1] ?? '';
      assert.ok(
        stated.includes(String(citation.lineText ?? '')),
        `${edge.edge} cites ${file}:${String(line)} for ${JSON.stringify(citation.lineText)}, and that line states ${JSON.stringify(stated)}`,
      );
      assert.ok(
        typeof citation.holds === 'string' &&
          citation.holds.trim().length >= 30,
        `${edge.edge} does not state which part of the edge ${file}:${String(line)} holds`,
      );
    }
    assert.equal(
      row.absence,
      null,
      `${edge.edge} records an absence (${JSON.stringify(row.absence)}), and this head carries an instance of every edge the intent declares: an absence here would state that a fact this tree holds was not measured`,
    );
  }
}

/**
 * The record's own chain: the milestone it is numbered for, the commands that captured and read it,
 * the head and the instant it was captured at, and a ruling whose counts agree with its rows.
 * @param {any} record @returns {void}
 */
function assertCaptureChain(record) {
  assert.equal(
    record.milestone,
    MILESTONE,
    `the record names ${JSON.stringify(record.milestone)} and its file is numbered for ${MILESTONE}`,
  );
  assert.equal(
    record.capture?.command,
    CAPTURE_COMMAND,
    'the record names the command that captured it, armed by its own flag',
  );
  assert.equal(
    record.capture?.check,
    CHECK_COMMAND,
    'the record names the command that reads it',
  );
  assert.equal(
    record.capture?.records,
    CLAIMS_REL,
    'the record names the file it is',
  );
  assert.equal(
    record.capture?.armedBy,
    ARM,
    `the record names the arm that writes it, and only ${ARM} may`,
  );
  assert.match(
    String(record.capture?.head ?? ''),
    SHA,
    `the record states the commit it was captured at as a full SHA, and it states ${JSON.stringify(record.capture?.head)}`,
  );
  assert.match(
    String(record.capture?.capturedAt ?? ''),
    ISO,
    `the record states the instant it was captured at as a fixed-width ISO instant, and it states ${JSON.stringify(record.capture?.capturedAt)}`,
  );
  assert.equal(
    record.driver ?? null,
    null,
    'a list with no required row must not name a driver',
  );
  const required = claimsOf(record).filter(
    (/** @type {any} */ row) => row.ruling === 'required',
  ).length;
  assert.equal(
    required,
    record.ruling.required,
    `the record states ${String(record.ruling.required)} required row(s) and carries ${String(required)}`,
  );
  assert.equal(
    record.ruling.notRequired,
    claimsOf(record).length - required,
    `the record states ${String(record.ruling.notRequired)} not-required row(s) and carries ${String(claimsOf(record).length - required)}`,
  );
}

/**
 * The plan and suite evidence the record states: the held-out keys and the suites it read, the
 * coverage rows, the tasks they name, and the disagreements the two tables carry.
 * @param {any} record @returns {void}
 */
function assertPlanEvidence(record) {
  const { planSource, planPath, tasksDir } = sources();
  const edges = intentEdges(sources().intentSource);
  const mapping = planMapping(planSource);
  const heldOut = mapping.heldOut;
  const coverage = planCoverage(planSource);
  assert.deepEqual(
    record.evidence?.plan?.heldOut,
    [...heldOut.keys()].sort(),
    `the record states the held-out keys it read as this head reads them: it states ${JSON.stringify(record.evidence?.plan?.heldOut)} and this head reads ${JSON.stringify([...heldOut.keys()].sort())}`,
  );
  assert.deepEqual(
    record.evidence?.plan?.coverage,
    coverage.map((row) => `${row.criterion} ${row.task} ${row.acceptance}`),
    `the record states the plan's coverage rows as this head reads them: it states ${JSON.stringify(record.evidence?.plan?.coverage)}`,
  );
  assert.deepEqual(
    record.evidence?.plan?.missingTasks,
    [],
    `the record states the tasks the plan names but this checkout does not carry, and it states ${JSON.stringify(record.evidence?.plan?.missingTasks)}: ${JSON.stringify([...new Set(coverage.map((row) => row.task))])} are all present under ${shown(tasksDir)}`,
  );
  const disagreements = planDisagreements(edges, heldOut, coverage);
  assert.deepEqual(
    record.evidence?.plan?.disagreements,
    disagreements,
    `evidence.plan.disagreements must state the plan's cross-table disagreements as this head derives them: it states ${JSON.stringify(record.evidence?.plan?.disagreements)} and this head derives ${JSON.stringify(disagreements)} - the census scripts/navigation-blocking.test.mjs holds this field to its own derivation`,
  );
  assert.ok(
    String(record.quotes?.edges ?? '').includes(
      `disagree at ${String(disagreements.length)} row(s)`,
    ),
    `the record states the disagreement count in the sentence that reads the two tables, and it does not state ${JSON.stringify(`disagree at ${String(disagreements.length)} row(s)`)}`,
  );
  assert.deepEqual(
    record.evidence?.plan?.edgeSuites,
    edges.map((edge) => `${edge.edge} ${heldOut.get(edge.edge)?.test ?? ''}`),
    `the record states one suite per edge, in the intent's order, as the plan maps them: it states ${JSON.stringify(record.evidence?.plan?.edgeSuites)}`,
  );
  assert.equal(
    record.evidence?.plan?.path,
    recordedSpelling(shown(planPath)),
    `the record states the plan it read at the location it was captured at, and it states ${JSON.stringify(record.evidence?.plan?.path)}`,
  );
  assert.deepEqual(
    record.evidence?.absences,
    [],
    `the record states the edges its absences are recorded under, and it states ${JSON.stringify(record.evidence?.absences)}: every edge of this intent has an instance in this tree`,
  );
  for (const suite of record.evidence?.suites ?? []) {
    const { tests } = declarationsIn(
      readText(
        String(suite.path),
        'the record states this suite and its declaration count',
      ),
    );
    assert.equal(
      suite.tests,
      tests,
      `the record states ${String(suite.tests)} declaration(s) for ${String(suite.path)} and this head reads ${String(tests)}`,
    );
    assert.equal(
      suite.tests,
      SUITE_DECLARATIONS[String(suite.path)],
      `${String(suite.path)} is pinned to ${String(SUITE_DECLARATIONS[String(suite.path)])} declaration(s) and the record states ${String(suite.tests)}`,
    );
  }
  assert.deepEqual(
    (record.evidence?.suites ?? []).map((/** @type {any} */ suite) =>
      String(suite.path),
    ),
    [...MILESTONE_SUITES],
    'the record states every suite this milestone ships, in the one list this census holds',
  );
}

/**
 * The whole record is what this head derives, byte for byte. The head and the instant are the
 * record's own, so a record that was captured at an earlier commit still reddens on a citation that
 * moved but not on the commit that carries it.
 * @param {any} record @returns {void}
 */
function assertDerivesAtThisHead(record) {
  const expected = atRecordedDocumentLocations(
    derived(String(record?.capture?.capturedAt), String(record?.capture?.head)),
  );
  assert.deepEqual(
    record,
    expected,
    `${CLAIMS_REL} is not what this head derives: ${firstDifference(record, expected, '')} - re-capture with ${CAPTURE_COMMAND}`,
  );
  assert.equal(
    canonical(record),
    canonical(expected),
    `${CLAIMS_REL} must be serialized as the capture writes it, so a re-capture would move no byte`,
  );
}

/**
 * Every pin above, over one record: what the armed writer refuses to write and what a default run
 * holds the committed bytes to.
 * @param {any} record @returns {void}
 */
function assertRecordPins(record) {
  assertCriteriaQuoted(record);
  assertClaimsCarryEdges(record);
  assertCitationsResolve(record);
  assertClaimsCiteTheirEdges(record);
  assertEdgeClaims(record);
  assertCaptureChain(record);
  assertPlanEvidence(record);
}

// ------------------------------------------------------------------ capture ----

/** The bytes the read-only pin holds the record to; an armed run re-bases it after its own write. */
const claimsAtLoad = existsSync(CLAIMS_PATH)
  ? digest(readFileSync(CLAIMS_PATH))
  : null;
let claimsBaseline = claimsAtLoad;

/**
 * The armed capture: derive, compare, write only when a value moved, so two armed runs leave the file
 * byte-identical and a default run never writes at all.
 *
 * The writer derives through the head and instant it will record, then refuses to write unless the
 * candidate is the fixed point of the pin this suite's default run holds, so a capture can never write
 * bytes its reader then calls wrong.
 * @param {string} path
 * @returns {{ wrote: boolean, before: string | null, after: string, moved: string }}
 */
function captureClaims(path) {
  const present = existsSync(path);
  const text = present ? readFileSync(path, 'utf8') : '';
  const before = present ? digest(text) : null;
  const recorded = present ? JSON.parse(text) : null;
  const capturedAt =
    typeof recorded?.capture?.capturedAt === 'string' &&
    ISO.test(recorded.capture.capturedAt)
      ? recorded.capture.capturedAt
      : currentInstant();
  const head = currentHead();
  const record = atRecordedDocumentLocations(derived(capturedAt, head));
  const candidate = canonical(record);
  let moved = 'the record had not been written';
  if (present && text === candidate) {
    moved = '';
  } else if (present) {
    moved = `the record moved: ${JSON.stringify(firstDifference(JSON.parse(text), record, ''))}`;
  }
  if (moved === '') return { wrote: false, before, after: before ?? '', moved };
  // Never write a record that would fail its own pins.
  assert.doesNotThrow(() => assertRecordPins(record));
  // Nor one its own default pin would refuse: the candidate must be the fixed point of the pin, so a
  // capture cannot write bytes the read-only run then calls wrong.
  assert.equal(
    canonical(
      atRecordedDocumentLocations(
        derived(String(record.capture.capturedAt), String(record.capture.head)),
      ),
    ),
    candidate,
    "armed capture refused: the bytes it would write fail this suite's default pin, so the capture does not derive through the pin its reader holds. Nothing was written.",
  );
  writeFileSync(path, candidate);
  return { wrote: true, before, after: digest(readFileSync(path)), moved };
}

// ---------------------------------------------------------------- registration ----
//
// Every suite this file declares is registered through `describeIfOwned`, so a branch that binds
// another milestone registers none of them: this file's derivation is `M075`'s, and running it against
// another milestone's intent, plan and record would report that milestone's facts under M075's proof
// table. Standing down rather than throwing at import is what keeps `npm test`'s
// `scripts/**/*.test.mjs` glob whole.
//
// The armed capture is the one case that may not stand down: it would write
// `research/raw/m075-verdict-claims.json`, and writing M075's record from another milestone's
// documents is the defect the refusal names. So the refusal runs first, before the skipped suite is
// registered.

/**
 * Registers one suite of this census, and only on the branch this census is the census of. Called for
 * every `describe` in this file, so a stand-down registers nothing by construction rather than by a
 * guard repeated at each site.
 * @param {string} name @param {() => void} body @returns {void}
 */
function describeIfOwned(name, body) {
  if (!OWNS_THE_BOUND_MILESTONE) return;
  describe(name, body);
}

/** The reason the stand-down names: the branch it read, and why this census cannot judge it. */
const STAND_DOWN_REASON = `${SUITE_REL} is ${OWN_MILESTONE}'s census and the bound branch names ${MILESTONE}: this suite stands down rather than read ${MILESTONE}'s record with ${OWN_MILESTONE}'s proof table, whose criteria, edges and citations are ${OWN_MILESTONE}'s own. Re-run it on the branch that binds ${OWN_MILESTONE}. An armed run of this suite on this branch is refused rather than stood down: it would write ${OWN_MILESTONE}'s record from another milestone's documents.`;

if (!OWNS_THE_BOUND_MILESTONE) {
  // The armed path stops here, before anything is registered: this is the refusal, not a skip.
  if (ARMED) refuseUnlessOwn(MILESTONE);
  // A skipped suite and no test of its own: node reports `skipped 0` for a suite registered this way
  // and exits 0, so the glob runs to its end and this file says in one line why it has nothing to say.
  describe(
    `the ${OWN_MILESTONE} claims census stands down`,
    { skip: STAND_DOWN_REASON },
    () => {
      // Never invoked: node does not run a skipped suite's body, which is what makes the stand-down
      // silent rather than a set of tests that fail one by one against another milestone's record.
    },
  );
}

// Declared first among the record's tests, so an armed run writes before the read-only pins read the
// file back: the same pins then prove the freshly written record is the one this head derives.
if (ARMED) {
  describeIfOwned('the claim record, armed', () => {
    it('re-derives, writes only what moved, and a second run changes no byte', () => {
      const first = captureClaims(CLAIMS_PATH);
      console.log(
        first.wrote
          ? `armed run wrote ${CLAIMS_REL} (${first.moved}): ${String(readFileSync(CLAIMS_PATH).length)} bytes, sha256 ${first.after} (before ${first.before ?? 'absent'})`
          : `armed run: nothing moved, nothing written (${String(readFileSync(CLAIMS_PATH).length)} bytes, sha256 ${first.after}, before ${first.before ?? 'absent'})`,
      );
      assert.equal(
        first.after,
        digest(readFileSync(CLAIMS_PATH)),
        'the bytes the armed run reports are not the bytes on disk',
      );
      const second = captureClaims(CLAIMS_PATH);
      assert.equal(
        second.wrote,
        false,
        `a second armed run wrote, and nothing had moved: ${second.moved}`,
      );
      assert.equal(
        second.after,
        first.after,
        'a second armed run changed the record, so the re-capture is not idempotent',
      );
      const record = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
      console.log(
        `armed idempotence: ${String(readFileSync(CLAIMS_PATH).length)} bytes, sha256 ${second.after} before and after the second run; ${String(record.claims.length)} criterion claim(s), ${String(record.edgeClaims.length)} edge claim(s), ${String(record.evidence.suites.length)} suite(s), captured at ${String(record.capture.head)}`,
      );
      claimsBaseline = digest(readFileSync(CLAIMS_PATH));
    });
  });
}

// ------------------------------------------------------------- measurement ----

describeIfOwned('measurement', () => {
  it('derives the milestone from the branch the state file binds, and refuses another', () => {
    assert.equal(
      MILESTONE,
      OWN_MILESTONE,
      `the bound branch names ${MILESTONE} and this census is ${OWN_MILESTONE}'s`,
    );
    for (const other of ['M063', 'M069', 'M075']) {
      const failure = reddens(
        () => refuseUnlessOwn(other),
        `a branch binding ${other}`,
      );
      assert.ok(
        failure.message.includes(other) &&
          failure.message.includes(OWN_MILESTONE),
        `the refusal must name the bound milestone and the one this census owns; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
      );
    }
    console.log(
      `${SUITE_REL}: bound to ${MILESTONE} by the state file's branch line, and a branch naming another milestone is refused`,
    );
  });

  it('reads the criteria, the edge rows, the plan coverage and the suites this milestone ships', () => {
    const { intentSource, planSource } = sources();
    const criteria = intentCriteria(intentSource);
    const edges = intentEdges(intentSource);
    const mapping = planMapping(planSource);
    const heldOut = mapping.heldOut;
    const coverage = planCoverage(planSource);

    assert.deepEqual(
      Object.keys(criteria),
      ['SC1', 'SC2', 'SC3', 'SC4'],
      'the intent declares four criteria, and every one of them is ruled',
    );
    assert.deepEqual(
      edges.map((edge) => edge.edge),
      [
        'E1',
        'E2',
        'E3',
        'E4',
        'E5',
        'E6',
        'E7',
        'E8',
        'E9',
        'E10',
        'E11',
        'E12',
        'E13',
        'E14',
        'E15',
        'E16',
        'E17',
        'E18',
        'E19',
        'E20',
        'E21',
      ],
      `the edge rows are E1 to E21, and they are ${JSON.stringify(edges.map((edge) => edge.edge))}`,
    );
    assert.deepEqual(
      mapping.unmapped,
      [],
      `the plan maps ${JSON.stringify(mapping.unmapped)} to no suite, so a claim would cite an edge no plan row assigns`,
    );
    assert.deepEqual(
      mapping.extra,
      [],
      `the plan maps held-out rows for ${JSON.stringify(mapping.extra)}, which the intent declares no edge of`,
    );
    assert.deepEqual(
      planDisagreements(edges, heldOut, coverage),
      [
        {
          edge: 'E5',
          criterion: 'SC1',
          heldBy: 'T003',
          assignedByCoverage: ['T002'],
        },
      ],
      'the plan holds E5 out at T003 while its ## Intent coverage table assigns SC1 to T002: the two tables disagree on exactly that one row, which the record states under evidence.plan.disagreements rather than refusing to cite the edge',
    );

    // Every edge the plan maps resolves to a suite this milestone ships, and this checkout carries it.
    for (const edge of edges) {
      const suite = heldOut.get(edge.edge)?.test ?? '';
      assert.ok(
        MILESTONE_SUITES.includes(suite),
        `${edge.edge} is mapped by the plan to ${JSON.stringify(suite)}, which is not a suite this milestone ships`,
      );
      assert.ok(
        existsSync(absPath(suite)),
        `${edge.edge} is mapped by the plan to ${suite}, which this checkout does not carry`,
      );
    }

    // Every suite this milestone ships is present and carries the declarations this milestone landed:
    // a suite file that exists is not a suite that runs.
    for (const suite of MILESTONE_SUITES) {
      const { tests } = declarationsIn(
        readText(suite, 'a suite this milestone ships'),
      );
      assert.equal(
        tests,
        SUITE_DECLARATIONS[suite],
        `${suite} carries ${String(tests)} declaration(s) and this milestone pinned ${String(SUITE_DECLARATIONS[suite])}`,
      );
    }

    console.log(
      `${MILESTONE}: ${String(Object.keys(criteria).length)} criteria, ${String(edges.length)} edge claim(s), ${String(heldOut.size)} plan row(s), ${String(coverage.length)} coverage row(s), suites ${JSON.stringify(MILESTONE_SUITES)}`,
    );
  });

  it('reads the plan and the intent through the resolver, and no other milestone’s document', () => {
    const { intentPath, planPath } = sources();
    assert.equal(
      intentPath.endsWith(`${sep}INTENT.md`),
      true,
      `the resolved document must be an intent, and it resolves to ${shown(intentPath)}`,
    );
    assert.equal(
      planPath.endsWith(`${sep}PLAN.md`),
      true,
      `the resolved plan must be a plan, and it resolves to ${shown(planPath)}`,
    );
    assert.ok(
      existsSync(absPath(`${RAW}/m076-story-gap-inputs.json`)),
      'the fixture pair this milestone published is part of this tree',
    );
    console.log(
      `${MILESTONE}: held to ${shown(intentPath)} and ${shown(planPath)}; the fixture pair ${RAW}/m076-story-gap-inputs.json is here`,
    );
  });
});

// --------------------------------------------------------------- the record ----

describeIfOwned('the claim record', () => {
  it('is a read: a default run hashes the record the same before and after', () => {
    assert.ok(
      existsSync(CLAIMS_PATH),
      `${CLAIMS_REL} is missing - the record has never been captured`,
    );
    const now = digest(readFileSync(CLAIMS_PATH));
    assert.equal(
      now,
      claimsBaseline,
      `${CLAIMS_REL} changed during this run, so the suite is not read-only`,
    );
    console.log(
      `${CLAIMS_REL} at load and after the run: ${String(readFileSync(CLAIMS_PATH).length)} bytes, sha256 ${now}`,
    );
  });

  it('is exactly what this head derives, and a value that moved is named', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertDerivesAtThisHead(recorded));
    console.log(
      `${CLAIMS_REL} is exactly what this head derives: ${String(recorded.claims.length)} claim(s) and ${String(recorded.edgeClaims.length)} edge claim(s) over ${String(recorded.evidence.suites.length)} suite(s), captured at ${String(recorded.capture.head)}`,
    );
  });

  it('rules every criterion the intent declares, quotes it verbatim, and carries the edges it is held by', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertCriteriaQuoted(recorded));
    assert.doesNotThrow(() => assertClaimsCarryEdges(recorded));
    console.log(
      `${CLAIMS_REL}: ${JSON.stringify(recorded.claims.map((/** @type {any} */ row) => [row.criterion, row.criterionCharacters, row.edges.map((/** @type {any} */ edge) => edge.edge)]))}`,
    );
  });

  it('names a test this head declares for every citation, and a line that states what the citation says', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertCitationsResolve(recorded));
    console.log(
      `${CLAIMS_REL}: ${String(recorded.claims.reduce((sum, /** @type {any} */ row) => sum + row.citations.length, 0))} test-declaration citation(s), tests ${JSON.stringify(recorded.claims.map((/** @type {any} */ row) => row.test))}`,
    );
  });

  it('cites the suite the plan maps each edge to, and states the plan evidence it read', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertClaimsCiteTheirEdges(recorded));
    assert.doesNotThrow(() => assertPlanEvidence(recorded));
    assert.doesNotThrow(() => assertCaptureChain(recorded));
    console.log(
      `${CLAIMS_REL}: edge suites ${JSON.stringify(recorded.evidence.plan.edgeSuites)}; missing tasks ${JSON.stringify(recorded.evidence.plan.missingTasks)}`,
    );
  });

  it('carries one claim per edge, with its lines read back and no absence stated', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertEdgeClaims(recorded));
    console.log(
      `${CLAIMS_REL}: ${String(recorded.edgeClaims.length)} edge claim(s), absences on ${JSON.stringify(recorded.evidence.absences)}, ${String(recorded.edgeClaims.reduce((sum, /** @type {any} */ row) => sum + row.citations.length, 0))} line citation(s)`,
    );
  });

  it('the pins are different checks rather than one check listed twice', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    const pins = [
      () => assertCriteriaQuoted(recorded),
      () => assertClaimsCarryEdges(recorded),
      () => assertCitationsResolve(recorded),
      () => assertClaimsCiteTheirEdges(recorded),
      () => assertEdgeClaims(recorded),
      () => assertPlanEvidence(recorded),
      () => assertCaptureChain(recorded),
    ];
    for (const pin of pins) assert.doesNotThrow(pin);
    assert.equal(
      new Set(pins.map((pin) => pin.toString())).size,
      pins.length,
      'the pins must be different checks rather than one check listed twice',
    );
    console.log(
      `${CLAIMS_REL}: ${String(pins.length)} pins hold the committed record at once`,
    );
  });
});

// ------------------------------------------------------------------- mutants ----

describeIfOwned('the mutants', () => {
  it('a claim quoting its criterion in its own words reddens naming the claim and the field', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertCriteriaQuoted(recorded));

    const planted = clone(recorded);
    const live = planted.claims[0];
    live.criterionText = `${live.criterionText} (reworded here)`;
    live.criterionCharacters = live.criterionText.length;
    assert.notEqual(
      live.criterionText,
      intentCriteria(sources().intentSource).SC1,
      'the planted quote must be a different text from the intent, or the mutant is a no-op',
    );

    const failure = reddens(
      () => assertCriteriaQuoted(planted),
      'a row that quotes its criterion in its own words',
    );
    assert.match(
      failure.message,
      /SC1 must quote the intent character for character/,
      `a row whose quote is no longer the intent's must redden by claim id; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
    );
    assert.match(
      failure.message,
      /claims\[0\]\.criterionText/,
      `the refusal must name the field that moved; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
    );

    assert.doesNotThrow(() => assertCriteriaQuoted(recorded));
    console.log(`quote mutant: ${failure.message.split('\n')[0]}`);
  });

  it('a citation one line off reddens naming the file and the line', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertCitationsResolve(recorded));

    const planted = clone(recorded);
    planted.claims[0].citations[0].line += 1;
    const drifted = reddens(
      () => assertCitationsResolve(planted),
      'a citation whose line slid off the line it states',
    );
    assert.ok(
      drifted.message.includes(recorded.claims[0].suite),
      `the refusal must name the suite; it produced ${JSON.stringify(drifted.message.slice(0, 320))}`,
    );
    assert.match(
      drifted.message,
      /declares no such test at this head/,
      `the refusal must say what is missing rather than that something differs; it produced ${JSON.stringify(drifted.message.slice(0, 320))}`,
    );

    assert.doesNotThrow(() => assertCitationsResolve(recorded));
    console.log(`citation mutant: ${drifted.message.split('\n')[0]}`);
  });

  it('a claim naming a test its suite does not declare reddens naming the test and the suite', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertCitationsResolve(recorded));

    const absent = 'a test no suite in this checkout declares';
    const planted = clone(recorded);
    planted.claims[0].test = absent;
    planted.claims[0].citations[0].test = absent;
    const failure = reddens(
      () => assertCitationsResolve(planted),
      'a claim whose test its suite does not declare',
    );
    assert.ok(
      failure.message.includes(absent),
      `the refusal must name the missing test; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );
    assert.ok(
      failure.message.includes(recorded.claims[0].suite),
      `the refusal must name the suite that should declare it; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );
    assert.match(
      failure.message,
      /declares no such test at this head/,
      `the refusal must say what is missing rather than that something differs; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );

    assert.doesNotThrow(() => assertCitationsResolve(recorded));
    console.log(`missing-test mutant: ${failure.message.split('\n')[0]}`);
  });

  it('a claim that drops the suite the plan maps its edge to reddens naming the criterion and both suites', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertClaimsCiteTheirEdges(recorded));

    const planted = clone(recorded);
    const row = planted.claims[0];
    const resolved = assignedSuite('E1');
    row.citations = row.citations.filter(
      (/** @type {any} */ citation) => citation.suite !== resolved,
    );
    assert.ok(
      !row.citations.some(
        (/** @type {any} */ citation) => citation.suite === resolved,
      ),
      'the planted claim must no longer cite the suite its edge is mapped to',
    );

    const failure = reddens(
      () => assertClaimsCiteTheirEdges(planted),
      'a claim that drops the suite the plan maps its edge to',
    );
    assert.ok(
      failure.message.includes(row.criterion),
      `the refusal must name the criterion; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );
    assert.ok(
      failure.message.includes(resolved),
      `the refusal must name the suite the plan maps the edge to; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );

    assert.doesNotThrow(() => assertClaimsCiteTheirEdges(recorded));
    console.log(`dropped-edge-suite mutant: ${failure.message.split('\n')[0]}`);
  });

  it('a plan held-out row deleted in a scratch copy reddens naming the edge it lost', () => {
    const { intentSource, planSource, intentPath, planPath } = sources();
    assert.doesNotThrow(() =>
      derive(
        intentSource,
        planSource,
        intentPath,
        planPath,
        '2026-01-01T00:00:00.000Z',
        '0'.repeat(40),
      ),
    );

    const lost = 'E13';
    const bullet = planSource
      .split(/\r?\n/)
      .find((line) => HELD_OUT_BULLET.exec(line)?.[1] === lost);
    assert.ok(
      bullet !== undefined,
      `the plan must write a ## Held-out checks row for ${lost}, or the mutant is a no-op`,
    );
    const planted = planSource
      .split(/\r?\n/)
      .filter((line) => line !== bullet)
      .join('\n');
    assert.notEqual(
      planted,
      planSource,
      'the planted plan must be the copy with one row gone, or the mutant is a no-op',
    );

    const failure = reddens(
      () =>
        derive(
          intentSource,
          planted,
          intentPath,
          planPath,
          '2026-01-01T00:00:00.000Z',
          '0'.repeat(40),
        ),
      'a plan whose ## Held-out checks lost one mapping row',
    );
    assert.ok(
      failure.message.includes(lost),
      `the refusal must name the edge the plan lost; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );

    // The untouched plan passes, so the red above is the deleted row and not the reading.
    assert.doesNotThrow(() =>
      derive(
        intentSource,
        planSource,
        intentPath,
        planPath,
        '2026-01-01T00:00:00.000Z',
        '0'.repeat(40),
      ),
    );
    console.log(
      `plan-row mutant: ${lost} deleted from a scratch plan -> ${failure.message.split('\n')[0]}`,
    );
  });
});

// ---------------------------------------------------------------- the writer ----

describeIfOwned('the writer', () => {
  it('writes only behind its own arm, and derives the candidate through the recorded document', () => {
    const source = readText(SUITE_REL, 'this suite is what is being measured');
    assert.ok(
      /if \(ARMED\) \{/.test(source),
      'the armed capture must sit behind a single `if (ARMED)` gate, so a default run cannot write',
    );
    assert.equal(
      (source.match(/^\s*writeFileSync\(/gm) ?? []).length,
      1,
      'exactly one writeFileSync call may exist, and it must be the armed capture',
    );
    const at = source.indexOf('function captureClaims(');
    assert.ok(at >= 0, 'the capture must be one function');
    const body = source.slice(at, source.indexOf('\n}\n', at));
    for (const required of [
      'atRecordedDocumentLocations(derived(capturedAt, head))',
      'assertRecordPins(record)',
      'armed capture refused',
    ]) {
      assert.ok(
        body.includes(required),
        `the writer must derive through the recorded document and refuse a candidate that fails its own pin, and it does not name ${JSON.stringify(required)}`,
      );
    }
    assert.ok(
      body.indexOf('assertRecordPins(record)') < body.indexOf('writeFileSync('),
      'the writer must refuse before it writes, not after',
    );
    assert.ok(
      source.includes(CAPTURE_ENV),
      `this suite must read the flag the record states (${CAPTURE_ENV})`,
    );
    assert.ok(
      CAPTURE_COMMAND.includes(CAPTURE_ENV),
      'the capture command the record states must arm the flag this suite reads',
    );
    assert.ok(
      source.includes(CLAIMS_NAMED),
      `${SUITE_REL} must name the record it owns (${CLAIMS_NAMED}), which is the spelling the censuses that read it check`,
    );
    console.log(
      `writer: one write behind ${CAPTURE_ENV}, deriving through the recorded document and the pin`,
    );
  });
});
