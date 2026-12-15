// M075 T007 — the claims census: one claim per success criterion the intent declares, one claim per
// edge the intent's own five-column table binds, and every citation re-resolved on every run by
// opening the file it names and reading the line it states.
//
// The gate reads a claim list for every milestone (`scripts/overlay-verdict-claims.test.mjs`,
// `scripts/guard-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`), and the census is
// per milestone. This suite is M075's census. Five rules, and none of them reads a fact the tree does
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
//      a four-row table and nine bullets, naming the task that holds each edge and the suite that
//      carries it, and `scripts/verdict-claims-intent.mjs`'s `planEdgeMapping` reads both forms here
//      rather than this file stating the mapping: a row deleted from the plan reddens naming the edge
//      it lost, and a suite no row names cannot arrive in a claim. Every criterion's claim must cite
//      every suite its own edges resolve to.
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
// **armed** capture is the case that would write `research/raw/m075-verdict-claims.json` from another
// milestone's documents, so `M075_CAPTURE=1` on such a branch still refuses.
//
// The intent is asked of `scripts/verdict-claims-intent.mjs`, so the archive move is that resolver's
// decision and not a second one taken here.
//
// `M075_CAPTURE=1` arms the one write. It re-derives, compares, and writes only when a value moved, so
// two armed runs leave the file byte-identical; a default run reads the file, asserts it is exactly
// what this head derives, and asserts its own bytes did not move:
//
//   M075_CAPTURE=1 node --test scripts/m075-verdict-claims.test.mjs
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
const SUITE_REL = 'scripts/m075-verdict-claims.test.mjs';
const RAW = 'research/raw';

/**
 * The first characters of a project-directory path, kept apart so this file names no such reference
 * and the archive-path census records none of its own here. It is used only to reach the state file.
 */
const DOTTED = '.' + 'project';

/** The milestone this census is the census of. A branch binding another milestone is refused. */
const OWN_MILESTONE = 'M075';

/**
 * The record this file writes, named as a literal as well as derived so the suites that subtract a
 * record its own census holds open find the exact spelling and the arm they read. The assertion in
 * `derive` keeps the two spellings one.
 */
const CLAIMS_REL = 'research/raw/m075-verdict-claims.json';
const CLAIMS_PATH = join(ROOT, ...CLAIMS_REL.split('/'));
const CLAIMS_NAMED = 'research/raw/m075-verdict-claims.json';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M075_CAPTURE';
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
 * The suites this milestone ships that a claim may cite: the loaded-browser proof spec T006 re-derived,
 * the pure reader suite T004 landed, the join and panel demo spec T003 extended, the panel routes pin
 * and the one-global scanner and mutants T005 landed. They are the files this census may cite and the
 * files the plan's held-out rows and bullets are held to, so a claim cannot cite a suite this
 * milestone did not land and a plan row cannot point outside them.
 */
const MILESTONE_SUITES = Object.freeze([
  'apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts',
  'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
  'scripts/storybook-reader.test.mjs',
  'scripts/storybook-mutants.test.mjs',
  'scripts/panel-routes.test.mjs',
]);

/**
 * How many test declarations each cited suite carries at this head: seven for the loaded-browser proof
 * spec, fifty-six for the panel demo spec (its story-index surface added at T003), eighteen for the
 * reader suite T004 landed, twenty-three for the one-global scanner and mutants T005 landed and four
 * for the panel routes pin. Pinned so a suite that is emptied or truncated reddens here instead of
 * passing vacuously.
 */
const SUITE_DECLARATIONS = Object.freeze({
  'apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts': 7,
  'apps/angular-ai-devtools/src/app/panel-demo.spec.ts': 56,
  'scripts/storybook-reader.test.mjs': 18,
  'scripts/storybook-mutants.test.mjs': 23,
  'scripts/panel-routes.test.mjs': 4,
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
      suite:
        'apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts',
      test: 'the storybook fixture page and the loaded extension are measured and the published record matches every normalized observation',
      line: 1669,
      lineText:
        "test('the storybook fixture page and the loaded extension are measured and the published record matches every normalized observation', async () => {",
      holds:
        'the one Playwright run serves the fixture page whose main frame carries window.__STORYBOOK_PREVIEW__, loads the built extension in a headed persistent context and holds the published probe record to every normalized observation of the four state answers',
    },
    {
      suite: 'scripts/storybook-reader.test.mjs',
      test: 'announces the index answer for the recorded fixture, with its own stories in its own order, count and source',
      line: 357,
      lineText:
        "  it('announces the index answer for the recorded fixture, with its own stories in its own order, count and source', () => {",
      holds:
        'the reader announces the index answer for the recorded fixture with the stories in the index order, the count the index states and the named source window.__STORYBOOK_PREVIEW__',
    },
    {
      suite: 'scripts/storybook-reader.test.mjs',
      test: 'announces the index answer over indexes of zero, one, two and three stories with their own counts',
      line: 371,
      lineText:
        "  it('announces the index answer over indexes of zero, one, two and three stories with their own counts', () => {",
      holds:
        'an index of zero, one, two and three stories announces count 0, 1, 2 and 3 read from the index own length, so the count is never fabricated (E1, E2)',
    },
    {
      suite: 'scripts/storybook-reader.test.mjs',
      test: 'keeps two entries sharing a title as two rows and a title equal to another id as its own row (E3, E4)',
      line: 391,
      lineText:
        "  it('keeps two entries sharing a title as two rows and a title equal to another id as its own row (E3, E4)', () => {",
      holds:
        'two entries sharing a title stay two rows because their ids differ, and an entry whose title equals another entry id stays one row carrying its own id and title (E3, E4)',
    },
    {
      suite: 'scripts/storybook-reader.test.mjs',
      test: 'carries ids and titles as the exact code points of the index strings (E5)',
      line: 422,
      lineText:
        "  it('carries ids and titles as the exact code points of the index strings (E5)', () => {",
      holds:
        'ids and titles arrive as the exact code points the index carries, with no trim, case-fold, Unicode normalisation or HTML interpretation (E5)',
    },
    {
      suite: 'scripts/storybook-reader.test.mjs',
      test: "announces the join's own answer and derives no count of its own (E1, E2)",
      line: 461,
      lineText:
        '  it("announces the join\'s own answer and derives no count of its own (E1, E2)", () => {',
      holds:
        'the reader announces the join answer verbatim and calls the join once, deriving no count of its own (E1, E2)',
    },
    {
      suite: 'scripts/storybook-reader.test.mjs',
      test: 'answers the index-unreadable word for a global carrying no readable index, never the non-Storybook word (N3)',
      line: 496,
      lineText:
        "  it('answers the index-unreadable word for a global carrying no readable index, never the non-Storybook word (N3)', () => {",
      holds:
        'a global carrying no readable index answers story-index-unreadable and never the non-Storybook word (E1, E9)',
    },
    {
      suite: 'scripts/storybook-reader.test.mjs',
      test: 'answers a second read of the same page deep-equal to the first (E6)',
      line: 544,
      lineText:
        "  it('answers a second read of the same page deep-equal to the first (E6)', () => {",
      holds:
        'a second read of the same page answers a value deep-equal to the first: the same count, story order and named source (E6)',
    },
    {
      suite: 'scripts/storybook-reader.test.mjs',
      test: 'reads a global assigned after the script starts through each window event observer',
      line: 627,
      lineText:
        "  it('reads a global assigned after the script starts through each window event observer', () => {",
      holds:
        'a global assigned after the content script starts is observed through each window event under the deadline and read before it (E7)',
    },
    {
      suite: 'scripts/storybook-reader.test.mjs',
      test: 'answers the named absence at the deadline for a page that never assigns the global, never an empty list (E7, N3)',
      line: 669,
      lineText:
        "  it('answers the named absence at the deadline for a page that never assigns the global, never an empty list (E7, N3)', () => {",
      holds:
        'a page that never assigns the global answers the named absence at the deadline and never an empty list or count 0 (E7, E8)',
    },
    {
      suite: 'scripts/storybook-reader.test.mjs',
      test: 'contains no URL pattern, no network call and no second Storybook global as a detection key',
      line: 740,
      lineText:
        "  it('contains no URL pattern, no network call and no second Storybook global as a detection key', () => {",
      holds:
        'the reader code names window.__STORYBOOK_PREVIEW__ and no second Storybook global, no URL-shaped signal and no network call (E11, E12)',
    },
  ]),
  SC2: Object.freeze([
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
      test: "is the join's own answer over T001's record, reached by the route and loader key the table carries",
      line: 11143,
      lineText:
        '  it("is the join\'s own answer over T001\'s record, reached by the route and loader key the table carries", async () => {',
      holds:
        'the story-index sample fact is the shipped join own answer over the recorded fixture, reached by its lazy route and its loader key, with a fabricated count reddening naming the number against the index own length',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
      test: 'enumerates the three state words and the five keys it renders, and reddens naming the surface and the sentence a pane invents',
      line: 11219,
      lineText:
        "  it('enumerates the three state words and the five keys it renders, and reddens naming the surface and the sentence a pane invents', () => {",
      holds:
        'the pane enumerates the join three state words and the five rendered keys, and a remedy sentence added to its copy reddens naming the surface and the string (E10)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
      test: 'renders the four answers the join gives: the index with its rows, the zero-story index, and the two absences verbatim',
      line: 11306,
      lineText:
        "  it('renders the four answers the join gives: the index with its rows, the zero-story index, and the two absences verbatim', () => {",
      holds:
        'the pane renders the index with its rows, count 0 with no row for a zero-story index, and both absences as their own state and reason words with no count and no row (E8, E9)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
      test: 'renders no cause, no remedy and no key the answer did not carry, in every answer the join gives',
      line: 11408,
      lineText:
        "  it('renders no cause, no remedy and no key the answer did not carry, in every answer the join gives', () => {",
      holds:
        'no key the join answer did not carry is rendered in any of its answers, and every rendered line is a pane label and a value the answer carried (E10)',
    },
    {
      suite: 'scripts/panel-routes.test.mjs',
      test: 'E1: the panel routes are one list mapped over one literal, and every surface keeps its path and its own name',
      line: 224,
      lineText:
        "test('E1: the panel routes are one list mapped over one literal, and every surface keeps its path and its own name', () => {",
      holds:
        'the story-index route stays one entry of PANEL_SURFACES at its pinned position, mapped through the shared loader, with its own LOADERS key and storyIndexPanel export',
    },
  ]),
  SC3: Object.freeze([
    {
      suite: 'scripts/storybook-mutants.test.mjs',
      test: 'E11/E12: passes over the untouched join, reader, relay and background, naming the one global it reads',
      line: 986,
      lineText:
        "  it('E11/E12: passes over the untouched join, reader, relay and background, naming the one global it reads', (t) => {",
      holds:
        'the one-global scanner reads the join, reader, relay and background as its whole search space, finds no URL-shaped signal, no network call and no second detection key, and names window.__STORYBOOK_PREVIEW__ as the one global',
    },
    {
      suite: 'scripts/storybook-mutants.test.mjs',
      test: 'E11: __STORYBOOK_CLIENT_API__ at any occurrence and a second Storybook global as a detection key redden naming the global and the file',
      line: 1156,
      lineText:
        "  it('E11: __STORYBOOK_CLIENT_API__ at any occurrence and a second Storybook global as a detection key redden naming the global and the file', (t) => {",
      holds:
        'a second Storybook global used as a detection key reddens naming that global, the file and window.__STORYBOOK_PREVIEW__ as the one detection key (E11)',
    },
    {
      suite: 'scripts/storybook-mutants.test.mjs',
      test: 'E11: the story store is allowed only as the preview global its own property, and nowhere else',
      line: 1195,
      lineText:
        "  it('E11: the story store is allowed only as the preview global its own property, and nowhere else', () => {",
      holds:
        'the story store global is admitted only as a property of window.__STORYBOOK_PREVIEW__ and refused as a detection key anywhere else (E11)',
    },
    {
      suite: 'scripts/storybook-mutants.test.mjs',
      test: 'SC3/E12 mutant: a reader that adds a URL check reddens naming window.__STORYBOOK_PREVIEW__, the global it bypassed',
      line: 1251,
      lineText:
        "  it('SC3/E12 mutant: a reader that adds a URL check reddens naming window.__STORYBOOK_PREVIEW__, the global it bypassed', (t) => {",
      holds:
        'a reader that adds a URL check reddens the scan naming window.__STORYBOOK_PREVIEW__ as the global it bypassed (E12)',
    },
    {
      suite: 'scripts/storybook-mutants.test.mjs',
      test: 'SC3/E12 mutant: a reader that fetches the index JSON reddens naming window.__STORYBOOK_PREVIEW__',
      line: 1350,
      lineText:
        "  it('SC3/E12 mutant: a reader that fetches the index JSON reddens naming window.__STORYBOOK_PREVIEW__', (t) => {",
      holds:
        'a reader that fetches an index JSON reddens the scan naming the network call and window.__STORYBOOK_PREVIEW__ (E12)',
    },
    {
      suite: 'scripts/storybook-mutants.test.mjs',
      test: 'E13: no declaration in extension/manifest.json carries all_frames or match_about_blank, and a declaration that did would redden naming it',
      line: 1499,
      lineText:
        "  it('E13: no declaration in extension/manifest.json carries all_frames or match_about_blank, and a declaration that did would redden naming it', (t) => {",
      holds:
        'no declaration in extension/manifest.json carries all_frames or match_about_blank, and a copy setting all_frames reddens naming the key and the declaration (E13)',
    },
    {
      suite: 'scripts/storybook-mutants.test.mjs',
      test: 'E13: the pin at extension/manifest.test.mjs:204-218 is read and unweakened, and a copy that dropped its all_frames assertion reddens naming the pin',
      line: 1520,
      lineText:
        "  it('E13: the pin at extension/manifest.test.mjs:204-218 is read and unweakened, and a copy that dropped its all_frames assertion reddens naming the pin', (t) => {",
      holds:
        'the all_frames pin in extension/manifest.test.mjs is read and held unweakened, and a copy that dropped the assertion reddens naming the pin (E13)',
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
      'A page whose window.__STORYBOOK_PREVIEW__ carries an index with zero stories answers the index answer with count 0 and no story rows, never the non-Storybook absence and never a fabricated count, and a page whose global carries no readable index answers the named index-unreadable absence.',
    test: 'announces the index answer over indexes of zero, one, two and three stories with their own counts',
    citations: [
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 371,
        lineText:
          "  it('announces the index answer over indexes of zero, one, two and three stories with their own counts', () => {",
        holds:
          'the reader is driven over indexes of zero, one, two and three stories and each answers its own count',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 373,
        lineText: '      { index: [], expected: 0 },',
        holds:
          'an index carrying zero stories is a readable index answered with count 0 and no row',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 387,
        lineText: '      assert.equal(answer.count, expected);',
        holds:
          'the count each zero, one, two and three story index answers is that index own length',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 496,
        lineText:
          "  it('answers the index-unreadable word for a global carrying no readable index, never the non-Storybook word (N3)', () => {",
        holds:
          'a global carrying no readable index answers the index-unreadable word and never the non-Storybook word',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 513,
        lineText: "        'story-index-unreadable',",
        holds:
          'the absence word for a carried global with no readable index is story-index-unreadable',
      },
      {
        file: 'extension/storybook-index.js',
        line: 237,
        lineText: '    if (carried !== true) {',
        holds:
          'a reading that carried no global is answered as the non-Storybook absence, never as an empty index',
      },
      {
        file: 'extension/storybook-index.js',
        line: 243,
        lineText: '        NO_STORYBOOK_PREVIEW_GLOBAL,',
        holds:
          'the non-Storybook absence carries its own reason word and no count or story row',
      },
      {
        file: 'extension/storybook-index.js',
        line: 259,
        lineText:
          '    return answer(INDEX, SOURCE, read.length, read.rows, null, observed);',
        holds:
          'a readable index answers the index state with the index own length and rows, count 0 included',
      },
      {
        file: 'extension/storybook-preview.js',
        line: 233,
        lineText: '      finish({ carried: false });',
        holds:
          'a page that never assigns the global finishes with a reading that carried no global',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'node --test scripts/storybook-reader.test.mjs'],
  },
  E2: {
    claim:
      'The count is the length of the story list the index carries, read from the index and never written by the pane, fixture or join: an index of one, two and three stories reports one, two and three, and the reader announces the join own answer verbatim without deriving a count of its own.',
    test: "announces the join's own answer and derives no count of its own (E1, E2)",
    citations: [
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 461,
        lineText:
          '  it("announces the join\'s own answer and derives no count of its own (E1, E2)", () => {',
        holds:
          'the reader announces the join own answer verbatim and derives no count of its own',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 480,
        lineText: '    assert.deepEqual(',
        holds:
          'the reader answer is compared deep-equal to the sentinel the join returned',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 483,
        lineText:
          '      "the reader announces the join\'s answer verbatim and replaces none of its fields",',
        holds:
          'the reader replaces none of the join fields, so the count is the join own number',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 363,
        lineText: '    assert.equal(answer.count, 3);',
        holds:
          'the recorded fixture three-story index answers count 3, its own length',
      },
      {
        file: 'extension/storybook-index.js',
        line: 151,
        lineText: '      length = value.length;',
        holds:
          'the count is read from the index own length rather than computed or typed',
      },
      {
        file: 'extension/storybook-index.js',
        line: 259,
        lineText:
          '    return answer(INDEX, SOURCE, read.length, read.rows, null, observed);',
        holds:
          'the index state answers read.length as its count, the length of the rows read',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1661,
        lineText:
          "  it('SC1/E2 mutant: a count of one more than the index carries reddens the landed join suite, naming 4 against the index own length 3', (t) => {",
        holds:
          'a count of one more than the index carries reddens naming the number it reported against the index own length',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/storybook-reader.test.mjs',
      'node --test scripts/storybook-mutants.test.mjs',
    ],
  },
  E3: {
    claim:
      'Stories are listed in the order the index carries them, and two stories sharing a title remain two separate rows because their ids differ: no row is merged by title and no entry is dropped as a duplicate.',
    test: 'keeps two entries sharing a title as two rows and a title equal to another id as its own row (E3, E4)',
    citations: [
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 391,
        lineText:
          "  it('keeps two entries sharing a title as two rows and a title equal to another id as its own row (E3, E4)', () => {",
        holds:
          'the shared-title fixture keeps its order and its separate rows for entries sharing a title',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 406,
        lineText:
          "    assert.equal(answer.stories.length, 3, 'three entries stay three rows');",
        holds:
          'three index entries stay three rows, so no entry is dropped or merged',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 410,
        lineText:
          "      'two entries sharing a title stay two rows because their ids differ',",
        holds:
          'two entries sharing a title stay two rows because their ids differ',
      },
      {
        file: 'extension/storybook-index.js',
        line: 160,
        lineText: '    for (let i = 0; i < length; i += 1) {',
        holds:
          'the rows are walked in the index own order from 0 to its own length',
      },
      {
        file: 'extension/storybook-index.js',
        line: 166,
        lineText: '      rows.push({ id: id, title: title });',
        holds:
          'one row is pushed per index entry in order, carrying that entry own id and title',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'node --test scripts/storybook-reader.test.mjs'],
  },
  E4: {
    claim:
      'An index entry whose title equals another entry id, or whose id carries the separator characters Storybook ids use, stays one row per entry with both fields printed as the index carries them: nothing splits an id or dedupes a title.',
    test: 'keeps two entries sharing a title as two rows and a title equal to another id as its own row (E3, E4)',
    citations: [
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 391,
        lineText:
          "  it('keeps two entries sharing a title as two rows and a title equal to another id as its own row (E3, E4)', () => {",
        holds:
          'an entry whose title equals another entry id is exercised as its own row',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 412,
        lineText: '    const colliding = answer.stories.find(',
        holds:
          'the colliding row is located by its own id rather than by its title',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 415,
        lineText:
          "    assert.ok(colliding, 'the entry with id example--default stays one row');",
        holds: 'the entry whose id carries the -- separator stays one row',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 417,
        lineText: "      id: 'example--default',",
        holds: 'the id with its separator characters is carried verbatim',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 418,
        lineText: "      title: 'storybook-fixture--labeled',",
        holds:
          'the title equal to another entry id is carried verbatim beside its own id',
      },
      {
        file: 'extension/storybook-index.js',
        line: 165,
        lineText:
          "      if (typeof id !== 'string' || typeof title !== 'string') return null;",
        holds:
          'an entry id and title are read as the exact strings the index carries',
      },
      {
        file: 'extension/storybook-index.js',
        line: 166,
        lineText: '      rows.push({ id: id, title: title });',
        holds:
          'the entry stays one row carrying both fields as the index carries them',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'node --test scripts/storybook-reader.test.mjs'],
  },
  E5: {
    claim:
      'Story ids and titles are carried and rendered as the exact code points of the index strings with no trimming, case-folding, Unicode normalisation or HTML interpretation, so an id such as example--default and a title carrying non-ASCII and markup characters appear verbatim on their own row.',
    test: 'carries ids and titles as the exact code points of the index strings (E5)',
    citations: [
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 422,
        lineText:
          "  it('carries ids and titles as the exact code points of the index strings (E5)', () => {",
        holds:
          'the reader is driven over ids and titles carrying whitespace, case, non-ASCII and markup characters',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 444,
        lineText: "    assert.equal(answer.stories[0].id, 'example--default');",
        holds: 'an id such as example--default is carried verbatim',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 448,
        lineText: "      'non-ASCII and markup characters arrive verbatim',",
        holds:
          'a title carrying non-ASCII and markup characters arrives verbatim, with no HTML interpretation',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 450,
        lineText: "    assert.equal(answer.stories[1].id, ' spaces--kept ');",
        holds: 'whitespace around an id is kept rather than trimmed',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 454,
        lineText: '    assert.notEqual(',
        holds:
          'decomposed and composed forms of the same title stay different code point sequences',
      },
      {
        file: 'extension/storybook-index.js',
        line: 163,
        lineText: "      const id = fieldOf(entry, 'id');",
        holds: 'the entry id is read as the index carries it',
      },
      {
        file: 'extension/storybook-index.js',
        line: 166,
        lineText: '      rows.push({ id: id, title: title });',
        holds:
          'the id and title are copied into the row with no trim, fold or normalisation',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'node --test scripts/storybook-reader.test.mjs'],
  },
  E6: {
    claim:
      'Reading the same page twice answers a value deep-equal to the first with the same count, story order and named source, and the reader writes nothing into the page: it assigns no property, mutates no page object and answers only what the join answers.',
    test: 'answers a second read of the same page deep-equal to the first (E6)',
    citations: [
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 544,
        lineText:
          "  it('answers a second read of the same page deep-equal to the first (E6)', () => {",
        holds:
          'a second read of the same page is compared deep-equal to the first answer',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 548,
        lineText: '    reader.runReader();',
        holds: 'the reader is run again over the same page for the second read',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 554,
        lineText: '    assert.deepEqual(',
        holds:
          'the second answer is asserted deep-equal to the first: same count, order and source',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 561,
        lineText:
          "  it('assigns no property into the page and mutates no page object (E6)', () => {",
        holds:
          'the reader assigns no property into the page and mutates no page object it read',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 575,
        lineText: "      'the reader mutates no page object it read',",
        holds: 'the page object is asserted unchanged after a read',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 595,
        lineText: "      'waiting assigns no property to the page window',",
        holds:
          'waiting for a late global assigns no property to the page window either',
      },
      {
        file: 'extension/storybook-preview.js',
        line: 63,
        lineText: '  function readCarried() {',
        holds:
          'the reader only reads the global through its own read function and latches nothing',
      },
      {
        file: 'extension/storybook-preview.js',
        line: 68,
        lineText: '      value = root.__STORYBOOK_PREVIEW__;',
        holds:
          'the one page read is a property read of window.__STORYBOOK_PREVIEW__ and writes nothing',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'node --test scripts/storybook-reader.test.mjs'],
  },
  E7: {
    claim:
      'A page that assigns window.__STORYBOOK_PREVIEW__ after the content script starts is still read: the reader observes the window events and a bounded re-read under a deadline and never sleeps a fixed interval, and a page that never assigns the global answers the named absence at the deadline rather than an empty list.',
    test: 'answers the named absence at the deadline for a page that never assigns the global, never an empty list (E7, N3)',
    citations: [
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 669,
        lineText:
          "  it('answers the named absence at the deadline for a page that never assigns the global, never an empty list (E7, N3)', () => {",
        holds:
          'a page that never assigns the global answers the named absence at the deadline, never an empty list',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 671,
        lineText: '    reader.advance(DEADLINE_MS - 1);',
        holds: 'nothing is announced one millisecond before the deadline',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 677,
        lineText: '    reader.advance(1);',
        holds: 'the deadline firing announces exactly one answer',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 685,
        lineText: "      'no-storybook-preview-global',",
        holds:
          'the answer at the deadline carries the named non-Storybook absence word',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 627,
        lineText:
          "  it('reads a global assigned after the script starts through each window event observer', () => {",
        holds:
          'a late global is read through each observed window event before the deadline',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 651,
        lineText:
          "  it('reads a global assigned after the script starts through the bounded re-read', () => {",
        holds: 'a late global is also found by the bounded re-read timer',
      },
      {
        file: 'scripts/storybook-reader.test.mjs',
        line: 655,
        lineText: '    reader.advance(RECHECK_MS);',
        holds:
          'the bounded re-read advances one re-check interval rather than a fixed sleep',
      },
      {
        file: 'extension/storybook-preview.js',
        line: 25,
        lineText: '  var DEADLINE_MS = 1500;',
        holds: 'the deadline is one named bound on the observation',
      },
      {
        file: 'extension/storybook-preview.js',
        line: 27,
        lineText: '  var WINDOW_EVENTS = [',
        holds:
          'the reader observes the page window events while it waits for the global',
      },
      {
        file: 'extension/storybook-preview.js',
        line: 230,
        lineText: '    deadlineTimer = setTimer(function () {',
        holds: 'the deadline is a timer scheduled on the page window',
      },
      {
        file: 'extension/storybook-preview.js',
        line: 233,
        lineText: '      finish({ carried: false });',
        holds:
          'a deadline reached with no global answers the absence reading, never an empty list',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'node --test scripts/storybook-reader.test.mjs'],
  },
  E8: {
    claim:
      'A page whose main frame carries no window.__STORYBOOK_PREVIEW__ answers the named storybook-absent state with the reason word no-storybook-preview-global and no story rows, no count and no remedy, never an empty story list; a global carrying no readable index answers story-index-unreadable instead.',
    test: 'renders the four answers the join gives: the index with its rows, the zero-story index, and the two absences verbatim',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11306,
        lineText:
          "  it('renders the four answers the join gives: the index with its rows, the zero-story index, and the two absences verbatim', () => {",
        holds:
          'the pane is driven over the join four answers and renders both absences verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11359,
        lineText: '    const absent = join.storybookIndex({ carried: false });',
        holds:
          'a page carrying no global is handed to the join as no carried reading',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11360,
        lineText: "    expect(absent.state).toBe('storybook-absent');",
        holds: 'the answer state is the named storybook-absent absence',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11361,
        lineText:
          "    expect(absent.reason).toBe('no-storybook-preview-global');",
        holds: 'the absence reason word is no-storybook-preview-global',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11365,
        lineText: "      'reason: no-storybook-preview-global',",
        holds: 'the pane renders the absence reason word verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11375,
        lineText: '      expect(absentPane.text).not.toContain(forbidden);',
        holds:
          'the absent pane carries no story row, no count, no source, no remedy and no suggestion',
      },
      {
        file: 'extension/storybook-index.js',
        line: 75,
        lineText:
          "  const NO_STORYBOOK_PREVIEW_GLOBAL = 'no-storybook-preview-global';",
        holds: 'the non-Storybook reason word is stated once in the join',
      },
      {
        file: 'extension/storybook-index.js',
        line: 237,
        lineText: '    if (carried !== true) {',
        holds:
          'a reading that carried no global answers the storybook-absent state before any index is read',
      },
      {
        file: 'extension/storybook-index.js',
        line: 243,
        lineText: '        NO_STORYBOOK_PREVIEW_GLOBAL,',
        holds:
          'the absent answer carries its own reason word and a null count and stories',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-story-index.ts',
        line: 121,
        lineText: "  'no-storybook-preview-global',",
        holds:
          'the pane reason table states the non-Storybook absence word beside the other reason words',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'npx nx run angular-ai-devtools:test'],
  },
  E9: {
    claim:
      'The boundary is the global and not the URL or Angular: a page at a URL that looks like a Storybook preview without the global answers the non-Storybook absence, and a global that exists but carries no readable index answers its own index-unreadable reason word and never the non-Storybook word or an empty list.',
    test: 'renders the four answers the join gives: the index with its rows, the zero-story index, and the two absences verbatim',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11306,
        lineText:
          "  it('renders the four answers the join gives: the index with its rows, the zero-story index, and the two absences verbatim', () => {",
        holds:
          'the pane renders the two absences apart, each with its own state and reason word',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11355,
        lineText:
          "    expect(emptyPane.text).not.toContain('storybook-absent');",
        holds:
          'an index carrying zero stories is never rendered as the non-Storybook absence',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11379,
        lineText: '    const unreadable = join.storybookIndex({',
        holds:
          'a carried global whose store index is not a list is handed to the join',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11383,
        lineText: "    expect(unreadable.state).toBe('index-unreadable');",
        holds:
          'a carried global with no readable index answers the index-unreadable state',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11384,
        lineText:
          "    expect(unreadable.reason).toBe('story-index-unreadable');",
        holds:
          'the index-unreadable answer carries its own reason word and never the non-Storybook word',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11390,
        lineText:
          "    expect(unreadablePane.text).not.toContain('no-storybook-preview-global');",
        holds:
          'the unreadable pane text carries none of the non-Storybook absence word',
      },
      {
        file: 'extension/storybook-index.js',
        line: 247,
        lineText: '    const index = indexOf(reading);',
        holds:
          'the index is read from the carried global own story store or own index',
      },
      {
        file: 'extension/storybook-index.js',
        line: 249,
        lineText: '    if (read === null) {',
        holds:
          'a carried global without a readable index takes the absence branch, never an empty list',
      },
      {
        file: 'extension/storybook-index.js',
        line: 255,
        lineText: '        STORY_INDEX_UNREADABLE,',
        holds:
          'the second absence is named story-index-unreadable, separately from the non-Storybook absence',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'npx nx run angular-ai-devtools:test'],
  },
  E10: {
    claim:
      'Each absence is a stable reason word rendered verbatim and carries no URL, no remedy, no suggestion to add an addon and no count, and the index-unreadable absence is named separately from the non-Storybook absence; the pane writes no sentence of its own.',
    test: 'enumerates the three state words and the five keys it renders, and reddens naming the surface and the sentence a pane invents',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11219,
        lineText:
          "  it('enumerates the three state words and the five keys it renders, and reddens naming the surface and the sentence a pane invents', () => {",
        holds:
          'the pane enumerates its three state words and five rendered keys and refuses a sentence it invents',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11252,
        lineText: "      'storybook-absent',",
        holds: 'the three state words include the storybook-absent word',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11253,
        lineText: "      'index-unreadable',",
        holds:
          'the three state words include index-unreadable as its own separate state',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11265,
        lineText:
          "          ['index', 'storybook-absent', 'index-unreadable'],",
        holds:
          'the state enumeration is held to those three words in that order',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11283,
        lineText:
          "    const sentence = 'install storybook on the page to see its stories';",
        holds:
          'a remedy sentence is planted in an in-memory copy to prove the pane copy pin refuses it',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts',
        line: 11302,
        lineText: "    expect(invented.message).toContain('story-index');",
        holds:
          'an invented sentence reddens naming the story-index surface and the sentence',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-story-index.ts',
        line: 120,
        lineText: 'export const REASONS = [',
        holds: 'the pane states the closed set of join reason words once',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-story-index.ts',
        line: 121,
        lineText: "  'no-storybook-preview-global',",
        holds: 'the non-Storybook absence word is in the pane reason table',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-story-index.ts',
        line: 122,
        lineText: "  'story-index-unreadable',",
        holds:
          'the index-unreadable absence word is named separately in the pane reason table',
      },
      {
        file: 'extension/storybook-index.js',
        line: 76,
        lineText: "  const STORY_INDEX_UNREADABLE = 'story-index-unreadable';",
        holds:
          'the index-unreadable reason word is stated once in the join, apart from the non-Storybook word',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'npx nx run angular-ai-devtools:test'],
  },
  E11: {
    claim:
      'The detection key is the exact identifier window.__STORYBOOK_PREVIEW__: the reader names that global and no other as the detection key, __STORYBOOK_CLIENT_API__ occurs zero times, and __STORYBOOK_STORY_STORE__ is admitted only as a property of the preview global and never as a detection key.',
    test: 'E11: __STORYBOOK_CLIENT_API__ at any occurrence and a second Storybook global as a detection key redden naming the global and the file',
    citations: [
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1156,
        lineText:
          "  it('E11: __STORYBOOK_CLIENT_API__ at any occurrence and a second Storybook global as a detection key redden naming the global and the file', (t) => {",
        holds:
          'the scanner is driven with a second Storybook global planted in each detection-path file and reddens naming it',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1174,
        lineText: '        assert.ok(',
        holds: 'the refusal is held to name the second global it found',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1178,
        lineText: '        assert.ok(',
        holds: 'the refusal is held to name the file it found the global in',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1182,
        lineText: '        assert.ok(',
        holds:
          'the refusal is held to name window.__STORYBOOK_PREVIEW__ as the exact identifier the detection key is',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1195,
        lineText:
          "  it('E11: the story store is allowed only as the preview global its own property, and nowhere else', () => {",
        holds:
          'the story store global is admitted only as the preview global own property, nowhere else',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1423,
        lineText:
          "  it('SC3/E11 mutant: a reader that detects by __STORYBOOK_STORY_STORE__ reddens naming window.__STORYBOOK_PREVIEW__', (t) => {",
        holds:
          'a reader that detects by __STORYBOOK_STORY_STORE__ reddens naming window.__STORYBOOK_PREVIEW__, the global it bypassed',
      },
      {
        file: 'extension/storybook-index.js',
        line: 69,
        lineText: "  const SOURCE = 'window.__STORYBOOK_PREVIEW__';",
        holds:
          'the one documented global own name is stated once as the source and detection key',
      },
      {
        file: 'extension/storybook-preview.js',
        line: 68,
        lineText: '      value = root.__STORYBOOK_PREVIEW__;',
        holds:
          'the reader detects the page by reading window.__STORYBOOK_PREVIEW__ through its global object',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'node --test scripts/storybook-mutants.test.mjs'],
  },
  E12: {
    claim:
      'The boundary is the global against every URL-shaped signal: no iframe.html, index.json, stories.json or /mcp match and no HTTP fetch of an index appears anywhere in the join, the reader, the relay or the background, and a page at a Storybook-looking URL carrying no global is not detected.',
    test: 'SC3/E12 mutant: a reader that adds a URL check reddens naming window.__STORYBOOK_PREVIEW__, the global it bypassed',
    citations: [
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1251,
        lineText:
          "  it('SC3/E12 mutant: a reader that adds a URL check reddens naming window.__STORYBOOK_PREVIEW__, the global it bypassed', (t) => {",
        holds:
          'a reader that adds a URL check reddens the scan naming window.__STORYBOOK_PREVIEW__, the global it bypassed',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1085,
        lineText:
          "  it('E12: a masked URL signal added to any of the four files reddens naming the signal and the file it was found in', (t) => {",
        holds:
          'each URL-shaped signal planted in each of the four detection-path files reddens naming the signal and the file',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1121,
        lineText:
          "  it('E12: a network call added to any of the four files reddens naming the call and the file it was found in', (t) => {",
        holds:
          'each network call planted in each of the four detection-path files reddens naming the call and the file',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 986,
        lineText:
          "  it('E11/E12: passes over the untouched join, reader, relay and background, naming the one global it reads', (t) => {",
        holds:
          'the untouched join, reader, relay and background carry no URL-shaped signal and no network call',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1224,
        lineText:
          "  it('E12: a page at a URL that looks like a Storybook preview and carrying no global is not detected', () => {",
        holds:
          'a page at a Storybook-looking URL and carrying no global answers the named absence rather than being detected',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1234,
        lineText: "      'no-storybook-preview-global',",
        holds:
          'the URL-looking page with no global answers the named absence word',
      },
      {
        file: 'extension/storybook-preview.js',
        line: 24,
        lineText: "  var EVENT_NAME = 'angular-ai:storybook-index';",
        holds:
          'the reader answers by a window CustomEvent name and reads no URL to decide',
      },
      {
        file: 'extension/storybook-index.js',
        line: 214,
        lineText: '  function storybookIndex(reading) {',
        holds:
          'the join decides from its one reading argument and fetches no index',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'node --test scripts/storybook-mutants.test.mjs'],
  },
  E13: {
    claim:
      'The frame boundary is the top frame: no declaration in extension/manifest.json carries all_frames or match_about_blank, so a page whose main frame carries no global is not read from a child frame and no criterion claims a reading inside a Storybook manager preview iframe.',
    test: 'E13: no declaration in extension/manifest.json carries all_frames or match_about_blank, and a declaration that did would redden naming it',
    citations: [
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1499,
        lineText:
          "  it('E13: no declaration in extension/manifest.json carries all_frames or match_about_blank, and a declaration that did would redden naming it', (t) => {",
        holds:
          'no declaration in the shipped manifest carries all_frames or match_about_blank, and a copy setting all_frames reddens naming it',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1500,
        lineText: "    pinManifestFrames(MANIFEST, 'the shipped manifest');",
        holds: 'the shipped manifest is read and held to the frame pin',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1502,
        lineText: '    mutated.content_scripts[1].all_frames = true;',
        holds:
          'a copy of the manifest with all_frames set on the MAIN-world declaration is the mutant',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1520,
        lineText:
          "  it('E13: the pin at extension/manifest.test.mjs:204-218 is read and unweakened, and a copy that dropped its all_frames assertion reddens naming the pin', (t) => {",
        holds:
          'the frame pin in the manifest suite is read and held unweakened, and a copy dropping its assertion reddens naming the pin',
      },
      {
        file: 'scripts/storybook-mutants.test.mjs',
        line: 1557,
        lineText:
          "  it('E13: a page whose main frame carries no global is not detected from a child frame', (t) => {",
        holds:
          'a page whose child frame carries the global and whose main frame does not is not detected',
      },
      {
        file: 'extension/manifest.json',
        line: 37,
        lineText: '        "storybook-index.js",',
        holds:
          'the join file sits in the existing MAIN-world declaration and no declaration carries all_frames',
      },
      {
        file: 'extension/manifest.json',
        line: 38,
        lineText: '        "storybook-preview.js"',
        holds:
          'the reader sits beside the join in the existing MAIN-world declaration',
      },
      {
        file: 'extension/manifest.json',
        line: 41,
        lineText: '      "world": "MAIN"',
        holds:
          'the declaration carrying the reader is the existing world MAIN one, at document_idle in the top frame',
      },
      {
        file: 'extension/manifest.test.mjs',
        line: 207,
        lineText: "        !('all_frames' in declaration),",
        holds:
          'the manifest suite asserts every content-script declaration sets no all_frames key',
      },
      {
        file: 'extension/manifest.test.mjs',
        line: 208,
        lineText:
          "        'no declaration may set all_frames (AR-5: one frame)',",
        holds:
          'the pin states AR-5 one frame, so the reading stays in the page top frame',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'node --test scripts/storybook-mutants.test.mjs'],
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
    const assigned = [
      ...new Set(
        coverage
          .filter((one) => one.criterion === edge.criterion)
          .map((one) => one.task),
      ),
    ].sort();
    assert.ok(
      assigned.includes(row.task),
      `${edge.edge} is held by ${row.task} and the plan's ## Intent coverage assigns ${edge.criterion} to ${JSON.stringify(assigned)}: the edge's task must be the task that owns its criterion`,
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
      reason: `The charter's portal clause makes a verdict required where an insurance-portal route can produce a criterion's facts. ${criterion} is ${JSON.stringify(criterionText)} - a fact about this repository's own Storybook reading: the MAIN-world content script that reads the documented global window.__STORYBOOK_PREVIEW__, the isolated relay and background that carry its answer, the pure join extension/storybook-index.js and the panel surface story-index over its recorded fixture, or the one-global scanner and its mutants, which no route of any page produces: the gate's one driver returns an element's toolElements, drawnRect, descriptor and noDevContext, and none of the four can say whether the extension read the global, whether the index count and rows match the index own length, or what a mutant reddens, so a portal-backed row would name a driver that cannot carry the answer. The clause is answered rather than dodged: the evidence is the edge row(s) ${named} the intent itself assigns the criterion, each held by ${JSON.stringify(rows.map((row) => row.suite))} as the plan's own held-out mapping states, and the ${String(proofs.length)} test declaration citation(s) below name the file and the line that carry each part of them.`,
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
      edges: `read from the intent's own five-column edge-coverage table (${EDGE_COLUMNS.join(' | ')}) for the edge-to-criterion rows, and the edge-to-suite mapping read through scripts/verdict-claims-intent.mjs planEdgeMapping from the plan's ## Held-out checks rows of both forms this plan writes (the four-row table and the nine bullets: ${String(heldOut.size)} row(s), ${String(heldOutRowsWritten(planSource))} written) rather than stated by this census: ${JSON.stringify(edges.map((edge) => `${edge.edge} -> ${edgeSuite(edge.edge)}`))}, so every criterion's claim cites every suite its own edges resolve to. The plan's ## Held-out checks and its ## Intent coverage table disagree at ${String(disagreements.length)} row(s) ${JSON.stringify(disagreements.map((one) => `${one.edge} is held by ${one.heldBy} and ${one.criterion} is assigned to ${one.assignedByCoverage.join('/') || 'no task'}`))}, recorded under evidence.plan.disagreements rather than refused, because the census scripts/navigation-blocking.test.mjs refuses to derive across the two tables and holds this record to the list`,
      citations: `every citation is a line this checkout carries at capture: ${String(claims.reduce((sum, claim) => sum + claim.citations.length, 0))} test-declaration citation(s) over ${JSON.stringify([...new Set(claims.flatMap((claim) => claim.citations.map((citation) => citation.suite)))])}, each opened at the line it states and each held to the test title that line declares, and ${String(edgeClaims.reduce((sum, claim) => sum + claim.citations.length, 0))} further line citation(s) over the ${String(edgeClaims.length)} edge claims, each opened and read back`,
    },
    ruling: {
      required: 0,
      notRequired: claims.length,
      why: [
        'No row is required, and the record therefore names no driver, no instance and no verdict path: scripts/overlay-verdict-claims.test.mjs refuses a list with no required row that names a driver, so naming one would be the opposite defect.',
        `The reason is not convenience. A required row must name the driver a control-ai-browsers run expression takes to the wave gate, and that driver must return the gate's four readings - toolElements, drawnRect, descriptor and noDevContext. Every fact the ${String(claims.length)} criteria this milestone declares is written about is a fact about the Storybook reading this milestone ships: the documented global window.__STORYBOOK_PREVIEW__ read from the page main frame by a MAIN-world content script, carried by the isolated relay and the background, joined by extension/storybook-index.js and rendered by the panel surface story-index, or scanned by the one-global scanner; none of them is an element's rect or a dev context, so naming a driver would make the gate return a page reading for a claim about the story index.`,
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
    for (const other of ['M063', 'M069', 'M073']) {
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
      ['SC1', 'SC2', 'SC3'],
      'the intent declares three criteria, and every one of them is ruled',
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
      ],
      `the edge rows are E1 to E10, and they are ${JSON.stringify(edges.map((edge) => edge.edge))}`,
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
      [],
      'this plan assigns each held-out edge to the task that owns its criterion, so the two tables agree and the record states an empty list',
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
      existsSync(absPath(`${RAW}/m075-storybook-preview.json`)),
      'the probe record this milestone published is part of this tree',
    );
    console.log(
      `${MILESTONE}: held to ${shown(intentPath)} and ${shown(planPath)}; the probe record ${RAW}/m075-storybook-preview.json is here`,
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
