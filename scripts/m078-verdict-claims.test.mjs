// M078 T006 — the claims census: one claim per success criterion the intent declares, one claim per
// edge the intent's own five-column table binds, and every citation re-resolved on every run by
// opening the file it names and reading the line it states.
//
// The gate reads a claim list for every milestone (scripts/overlay-verdict-claims.test.mjs,
// scripts/guard-verdict-claims.test.mjs, scripts/navigation-blocking.test.mjs), and the census is per
// milestone. This suite is M078's census. Five rules, and none of them reads a fact the tree does not
// carry:
//
//   1. Each criterion, quoted. Every numbered criterion the milestone's own intent declares is ruled
//      exactly once, and its criterionText is the intent's own text, parsed with the routine
//      scripts/overlay-verdict-claims.test.mjs uses, so the quote is compared character for
//      character by the suites that read it as well as by this one. criterionCharacters states the
//      length quoted.
//   2. Each claim's edges, read from the intent. The five columns the owner's ruling makes
//      authoritative (Edge | Criterion | Category | Disposition | Detail) give each criterion the
//      edges it is held by, with the detail cell verbatim, the dismissed concurrency edge E16
//      included, its disposition cell as written.
//   3. Each claim's suite, read from the plan. This milestone's plan writes its ## Held-out checks as
//      a two-row table (E5 and E10) and sixteen bullets (E1-E4, E6-E9 and E11-E18), naming the task
//      that holds each edge and the suite that carries it, and scripts/verdict-claims-intent.mjs's
//      planEdgeMapping reads both forms here rather than this file stating the mapping: a row
//      deleted from the plan reddens naming the edge it lost, and a suite no row names cannot arrive
//      in a claim. Every criterion's claim must cite every suite its own edges resolve to. The plan's
//      ## Held-out checks and its ## Intent coverage table agree on every edge at this head, so
//      the record states evidence.plan.disagreements as the empty list the derivation measures and
//      scripts/navigation-blocking.test.mjs holds the record to it.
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
// import: npm test globs scripts/**/*.test.mjs, and a module that throws while importing takes the
// whole run down with it. Under a branch that binds another milestone it registers one skipped suite
// naming that branch, and no test of its own. The one exception is the armed capture: a later
// milestone's task that changed a cited line re-captures research/raw/m078-verdict-claims.json from
// M078's own archived intent and plan, so M078_CAPTURE=1 on such a branch derives M078's documents
// and writes M078's record rather than reading the bound milestone's documents into it.
//
// The intent is asked of scripts/verdict-claims-intent.mjs, so the archive move is that resolver's
// decision and not a second one taken here.
//
// M078_CAPTURE=1 arms the one write. It re-derives, compares, and writes only when a value moved, so
// two armed runs leave the file byte-identical; a default run reads the file, asserts it is exactly
// what this head derives, and asserts its own bytes did not move:
//
//   M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs
//
// capture.head is the commit the armed capture ran at, read from .git rather than typed, and
// capture.capturedAt is the instant the record was first written. A default run takes both from the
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
const SUITE_REL = 'scripts/m078-verdict-claims.test.mjs';
const RAW = 'research/raw';

/**
 * The first characters of a project-directory path, kept apart so this file names no such reference
 * and the archive-path census records none of its own here. It is used only to reach the state file.
 */
const DOTTED = '.' + 'project';

/** The milestone this census is the census of. A branch binding another milestone is refused. */
const OWN_MILESTONE = 'M078';

/**
 * The record this file writes, named as a literal as well as derived so the suites that subtract a
 * record its own census holds open find the exact spelling and the arm they read. The assertion in
 * derive keeps the two spellings one.
 */
const CLAIMS_REL = 'research/raw/m078-verdict-claims.json';
const CLAIMS_PATH = join(ROOT, ...CLAIMS_REL.split('/'));
const CLAIMS_NAMED = 'research/raw/m078-verdict-claims.json';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M078_CAPTURE';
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
 * The suites this milestone ships that a claim may cite: the design-system inventory and variants
 * suite T002 landed, the Storybook application suite T003 landed, the panel-unchanged suite T004
 * landed and the mutants suite T005 landed. They are the files this census may cite and the files
 * the plan's held-out rows and bullets are held to, so a claim cannot cite a suite this milestone
 * did not land and a plan row cannot point outside them.
 */
const MILESTONE_SUITES = Object.freeze([
  'scripts/ds-story-variants.test.mjs',
  'scripts/ds-storybook-app.test.mjs',
  'scripts/ds-panel-unchanged.test.mjs',
  'scripts/ds-story-mutants.test.mjs',
]);

/**
 * How many test declarations each cited suite carries at this head: fourteen for the variants suite
 * T002 landed, thirteen for the Storybook application suite T003 landed (twelve at M078 plus the
 * removed-or-added story match mutant M080 T005 re-cut), ten for the panel-unchanged suite T004
 * landed and twenty-two for the mutants suite T005 landed. Pinned so a suite that is emptied or
 * truncated reddens here instead of passing vacuously.
 */
const SUITE_DECLARATIONS = Object.freeze({
  'scripts/ds-story-variants.test.mjs': 14,
  'scripts/ds-storybook-app.test.mjs': 13,
  'scripts/ds-panel-unchanged.test.mjs': 10,
  'scripts/ds-story-mutants.test.mjs': 22,
});

/**
 * What proves each criterion, in the order a reader should read it. Every entry is a test declaration:
 * the census suites hold a record to a title its suite declares, so the citation carries the title and
 * the line, and this suite refuses a line that is not the line declaring it. The first citation is the
 * one the row's suite and test fields name. Which suites a criterion *must* cite is not decided
 * here: derive reads the plan's held-out mapping and requires every suite an edge of the criterion
 * resolves to, so the plan is the statement and this table is the evidence beside it.
 */
const PROOFS = Object.freeze({
  SC1: Object.freeze([
    {
      suite: 'scripts/ds-story-variants.test.mjs',
      test: 'SC1/SC2: the committed declaration, the five stories and their sources satisfy every rule',
      line: 689,
      lineText:
        "test('SC1/SC2: the committed declaration, the five stories and their sources satisfy every rule', (t) => {",
      holds:
        'the committed DS_COMPONENTS declaration, the five .stories.ts files and their shipped sources satisfy every SC1 and SC2 rule over the real texts (E1-E4, E6-E9)',
    },
    {
      suite: 'scripts/ds-story-variants.test.mjs',
      test: 'SC1: the suite spells none of the rows itself — every value comes from the declaration',
      line: 749,
      lineText:
        "test('SC1: the suite spells none of the rows itself — every value comes from the declaration', () => {",
      holds:
        'the suite spells none of the five inventory rows itself: every component, selector, source path and story path is read from ds-components.ts (E5)',
    },
    {
      suite: 'scripts/ds-story-variants.test.mjs',
      test: 'SC1 mutants: a removed story, an emptied, dropped or undefined args and a copy, neighbour or wrong import each redden naming the row',
      line: 965,
      lineText:
        "test('SC1 mutants: a removed story, an emptied, dropped or undefined args and a copy, neighbour or wrong import each redden naming the row', () => {",
      holds:
        'a removed story file, an emptied, dropped or undefined-only args object and a copy, neighbour or wrong-binding import each redden naming the component, its selector and the file (E2, E3)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC1: a removed row, an added sixth row and a zero-row declaration each redden naming the count or row moved',
      line: 1819,
      lineText:
        "  it('SC1: a removed row, an added sixth row and a zero-row declaration each redden naming the count or row moved', (t) => {",
      holds:
        'a removed row, an added sixth row and a zero-row declaration each redden naming the count or row it moved against the one five-row declaration (E1, E5)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC1: an absent story and an emptied, dropped or undefined-only args object each redden naming the row and file',
      line: 1877,
      lineText:
        "  it('SC1: an absent story and an emptied, dropped or undefined-only args object each redden naming the row and file', (t) => {",
      holds:
        'an absent story file and an emptied, dropped or undefined-only args object each redden naming the component, the selector and the file (E3)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC1: a neighbour import with a similar selector, a re-exported import and a component copy inside the story each redden naming the component, selector and file',
      line: 1966,
      lineText:
        "  it('SC1: a neighbour import with a similar selector, a re-exported import and a component copy inside the story each redden naming the component, selector and file', (t) => {",
      holds:
        'a neighbour import with a similar selector, a re-exported import and a component copy declared inside the story each redden naming the component, selector and file (E2)',
    },
  ]),
  SC2: Object.freeze([
    {
      suite: 'scripts/ds-story-variants.test.mjs',
      test: 'SC2: a one-variant story answers one row, a three-variant story answers three, and a default-export-only story is refused naming zero variants',
      line: 1390,
      lineText:
        "test('SC2: a one-variant story answers one row, a three-variant story answers three, and a default-export-only story is refused naming zero variants', () => {",
      holds:
        'a one-variant story answers one row, the committed three-variant story answers three and a default-export-only story is refused naming zero variants (E7)',
    },
    {
      suite: 'scripts/ds-story-variants.test.mjs',
      test: 'SC2: names, arg keys and arg values are reported as the file carries them — markup, reserved words, quoted and computed spellings, non-ASCII and no coercion',
      line: 1474,
      lineText:
        "test('SC2: names, arg keys and arg values are reported as the file carries them — markup, reserved words, quoted and computed spellings, non-ASCII and no coercion', () => {",
      holds:
        'variant names, arg keys and arg values carrying markup, reserved words, quoted and computed spellings and non-ASCII code points are reported as the file carries them with no coercion (E9)',
    },
    {
      suite: 'scripts/ds-story-variants.test.mjs',
      test: 'SC2 mutants: a dropped last variant, an invented variant and a hardcoded count (typed or corpus total) each redden naming the variant or number',
      line: 1178,
      lineText:
        "test('SC2 mutants: a dropped last variant, an invented variant and a hardcoded count (typed or corpus total) each redden naming the variant or number', () => {",
      holds:
        'a dropped last variant, an invented variant and a hardcoded count (typed or the corpus total) each redden naming the variant or number it moved (E6, E7, E8)',
    },
    {
      suite: 'scripts/ds-story-variants.test.mjs',
      test: 'E10: readDsInventory and readStory answer deep-equal values on a second call and write nothing into their inputs or answers',
      line: 1582,
      lineText:
        "test('E10: readDsInventory and readStory answer deep-equal values on a second call and write nothing into their inputs or answers', () => {",
      holds:
        'readDsInventory and readStory answer deep-equal values on a second call and write nothing into their inputs or answers (E10)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC2: a dropped last variant, a default-export-only story, an invented variant and two merged variants each redden naming the variant or file',
      line: 2095,
      lineText:
        "  it('SC2: a dropped last variant, a default-export-only story, an invented variant and two merged variants each redden naming the variant or file', (t) => {",
      holds:
        'a dropped last variant, a default-export-only story, an invented variant and two merged variants each redden naming the variant or file (E6, E7)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC2: a hardcoded count including the corpus total of eleven reddens naming the number and the list length',
      line: 2239,
      lineText:
        "  it('SC2: a hardcoded count including the corpus total of eleven reddens naming the number and the list length', (t) => {",
      holds:
        'a typed hardcoded count of 1 and the corpus total of five each redden naming the number and the list length they moved (E8)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC2: an override replacing the meta args and a reader returning only the override each redden naming the variant and arg',
      line: 2284,
      lineText:
        "  it('SC2: an override replacing the meta args and a reader returning only the override each redden naming the variant and arg', (t) => {",
      holds:
        'an override replacing the meta args and a reader returning only the override each redden naming the variant and the arg it dropped (E8)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC2: trimmed, case-folded, Unicode-normalised, HTML-interpreted and number-coerced names, keys or values each redden naming the value',
      line: 2378,
      lineText:
        "  it('SC2: trimmed, case-folded, Unicode-normalised, HTML-interpreted and number-coerced names, keys or values each redden naming the value', (t) => {",
      holds:
        'trimmed, case-folded, Unicode-normalised, HTML-interpreted and number-coerced names, keys or values each redden naming the value it moved (E9)',
    },
  ]),
  SC3: Object.freeze([
    {
      suite: 'scripts/ds-storybook-app.test.mjs',
      test: 'SC3: the npm test chain runs no Storybook test runner and no chain glob matches a story file',
      line: 972,
      lineText:
        "test('SC3: the npm test chain runs no Storybook test runner and no chain glob matches a story file', (t) => {",
      holds:
        'the npm test chain stages and globs run no Storybook test runner and no chain glob matches a .stories.* file (E11, E12)',
    },
    {
      suite: 'scripts/ds-storybook-app.test.mjs',
      test: 'SC3 mutants: a test-storybook stage, a storybook test stage and an @storybook/addon-vitest stage each redden naming the stage it added',
      line: 1019,
      lineText:
        "test('SC3 mutants: a test-storybook stage, a storybook test stage and an @storybook/addon-vitest stage each redden naming the stage it added', () => {",
      holds:
        'a test-storybook stage, a storybook test stage, an @storybook/addon-vitest stage and an @storybook/test-runner stage each redden naming the stage it added (E11)',
    },
    {
      suite: 'scripts/ds-storybook-app.test.mjs',
      test: 'SC3 mutants: a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file it matched',
      line: 1136,
      lineText:
        "test('SC3 mutants: a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file it matched', () => {",
      holds:
        'a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file it matched (E12)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC3: a test-storybook stage, a storybook test call, an @storybook/addon-vitest stage and an @storybook/test-runner stage each redden naming the stage',
      line: 2745,
      lineText:
        "  it('SC3: a test-storybook stage, a storybook test call, an @storybook/addon-vitest stage and an @storybook/test-runner stage each redden naming the stage', (t) => {",
      holds:
        'a test-storybook stage, a storybook test call, an @storybook/addon-vitest stage and an @storybook/test-runner stage each redden naming the stage (E11)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC3: a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file',
      line: 2806,
      lineText:
        "  it('SC3: a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file', (t) => {",
      holds:
        'a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file it matched (E12)',
    },
  ]),
  SC4: Object.freeze([
    {
      suite: 'scripts/ds-storybook-app.test.mjs',
      test: 'SC4: the one Storybook configuration names one story glob resolving to the eleven story files — five DS and six showcase — names the token stylesheet, pins @storybook/angular at 11.0.6 in both manifests, and sits outside build-extension and npm test',
      line: 1185,
      lineText:
        "test('SC4: the one Storybook configuration names one story glob resolving to the eleven story files — five DS and six showcase — names the token stylesheet, pins @storybook/angular at 11.0.6 in both manifests, and sits outside build-extension and npm test', (t) => {",
      holds:
        'the one Storybook configuration names one story glob resolving to the five DS story files, names the DS token stylesheet, pins @storybook/angular at 11.0.6 in both manifests and sits outside build-extension and npm test (E13, E14, E15)',
    },
    {
      suite: 'scripts/ds-storybook-app.test.mjs',
      test: 'SC4 mutants: an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path',
      line: 1224,
      lineText:
        "test('SC4 mutants: an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path', () => {",
      holds:
        'an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path (E15)',
    },
    {
      suite: 'scripts/ds-storybook-app.test.mjs',
      test: 'SC4 mutants: a second glob covering panel surface showcase stories reddens naming the extra glob and the file it pulled in',
      line: 1349,
      lineText:
        "test('SC4 mutants: a second glob covering panel surface showcase stories reddens naming the extra glob and the file it pulled in', () => {",
      holds:
        'a second glob covering panel surface showcase stories reddens naming the extra glob and the file it pulled in (E13)',
    },
    {
      suite: 'scripts/ds-storybook-app.test.mjs',
      test: 'SC4 mutants: a stylesheet the design system does not ship and a second stylesheet each redden naming the stylesheet',
      line: 1462,
      lineText:
        "test('SC4 mutants: a stylesheet the design system does not ship and a second stylesheet each redden naming the stylesheet', () => {",
      holds:
        'a stylesheet the design system does not ship and a second stylesheet each redden naming the stylesheet (E14)',
    },
    {
      suite: 'scripts/ds-storybook-app.test.mjs',
      test: 'SC4 mutants: one pin manifest edited without the other reddens naming the file pair and both values',
      line: 1516,
      lineText:
        "test('SC4 mutants: one pin manifest edited without the other reddens naming the file pair and both values', () => {",
      holds:
        'one pin manifest edited without the other reddens naming the file pair and both values (E14)',
    },
    {
      suite: 'scripts/ds-storybook-app.test.mjs',
      test: 'E16: dismissed as concurrency — configuration, manifests and stories are static committed text read synchronously, with no listener, port or watcher',
      line: 1736,
      lineText:
        "test('E16: dismissed as concurrency — configuration, manifests and stories are static committed text read synchronously, with no listener, port or watcher', () => {",
      holds:
        'the dismissed concurrency edge E16 is held by a source scan proving every committed text is read synchronously with no listener, port or watcher (E16)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC4: an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path',
      line: 2837,
      lineText:
        "  it('SC4: an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path', (t) => {",
      holds:
        'an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path (E15)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC4: a second glob covering panel surface showcase stories reddens naming the extra glob and the file it pulled in',
      line: 2977,
      lineText:
        "  it('SC4: a second glob covering panel surface showcase stories reddens naming the extra glob and the file it pulled in', (t) => {",
      holds:
        'a second glob covering panel surface showcase stories reddens naming the extra glob and the file it pulled in (E13)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC4: a stylesheet the design system does not ship reddens naming the stylesheet and the token stylesheet',
      line: 3004,
      lineText:
        "  it('SC4: a stylesheet the design system does not ship reddens naming the stylesheet and the token stylesheet', (t) => {",
      holds:
        'a stylesheet the design system does not ship reddens naming the stylesheet and the token stylesheet (E14)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC4: one pin manifest edited without the other reddens naming both files and both values',
      line: 3023,
      lineText:
        "  it('SC4: one pin manifest edited without the other reddens naming both files and both values', (t) => {",
      holds:
        'one pin manifest edited without the other reddens naming both files and both values (E14)',
    },
  ]),
  SC5: Object.freeze([
    {
      suite: 'scripts/ds-panel-unchanged.test.mjs',
      test: 'SC5/AC1: the route table reads 40 surfaces and 10 written routes, the budget moves nowhere and the entry boots the shell',
      line: 672,
      lineText:
        "  it('SC5/AC1: the route table reads 40 surfaces and 10 written routes, the budget moves nowhere and the entry boots the shell', (t) => {",
      holds:
        'the route table reads 40 PANEL_SURFACES names and 10 written path literals, the budget constants move nowhere and the panel entry boots the shell (E17, E18)',
    },
    {
      suite: 'scripts/ds-panel-unchanged.test.mjs',
      test: 'AC3/E18: the five declarations and eight pin suites hash to the thirteen sha256 values the baseline recorded',
      line: 700,
      lineText:
        "  it('AC3/E18: the five declarations and eight pin suites hash to the thirteen sha256 values the baseline recorded', (t) => {",
      holds:
        'the five design-system declarations and eight pin suites hash to the thirteen sha256 values the baseline record recorded (E18)',
    },
    {
      suite: 'scripts/ds-panel-unchanged.test.mjs',
      test: 'AC2/E17: a mutant adding one surface name to PANEL_SURFACES reddens naming the count it read against 40',
      line: 789,
      lineText:
        "  it('AC2/E17: a mutant adding one surface name to PANEL_SURFACES reddens naming the count it read against 40', (t) => {",
      holds:
        'a mutant adding one surface name to PANEL_SURFACES reddens naming the count it read against 40 (E17)',
    },
    {
      suite: 'scripts/ds-panel-unchanged.test.mjs',
      test: 'AC2/E17: a mutant adding one written path: literal reddens naming the count it read against 10',
      line: 829,
      lineText:
        "  it('AC2/E17: a mutant adding one written path: literal reddens naming the count it read against 10', (t) => {",
      holds:
        'a mutant adding one written path: literal reddens naming the count it read against 10 (E17)',
    },
    {
      suite: 'scripts/ds-panel-unchanged.test.mjs',
      test: 'AC2: a mutant moving costKb, moving the baseline or widening the budget reddens naming the byte, the ceiling or the budget it moved',
      line: 869,
      lineText:
        "  it('AC2: a mutant moving costKb, moving the baseline or widening the budget reddens naming the byte, the ceiling or the budget it moved', (t) => {",
      holds:
        'a mutant moving costKb, moving the baseline or widening the budget reddens naming the byte, the ceiling or the budget it moved (E17)',
    },
    {
      suite: 'scripts/ds-panel-unchanged.test.mjs',
      test: 'AC3/E18: a mutant changing a rendered value in one declaration and a mutant editing one assertion line of one pin suite each redden naming the file, its sha256 and the baseline',
      line: 940,
      lineText:
        "  it('AC3/E18: a mutant changing a rendered value in one declaration and a mutant editing one assertion line of one pin suite each redden naming the file, its sha256 and the baseline', (t) => {",
      holds:
        'a mutant changing a rendered value in one declaration and a mutant editing one assertion line of one pin suite each redden naming the file, its sha256 and the baseline (E18)',
    },
    {
      suite: 'scripts/ds-panel-unchanged.test.mjs',
      test: 'AC4: a mutant adding an import of a story file to the panel entry reddens naming the file and the import it added',
      line: 1020,
      lineText:
        "  it('AC4: a mutant adding an import of a story file to the panel entry reddens naming the file and the import it added', (t) => {",
      holds:
        'a mutant adding an import of a story file to the panel entry reddens naming the file and the import it added (E18)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC5: a surface added to PANEL_SURFACES and a written path literal added each redden naming the count against 40 or 10',
      line: 3079,
      lineText:
        "  it('SC5: a surface added to PANEL_SURFACES and a written path literal added each redden naming the count against 40 or 10', (t) => {",
      holds:
        'a surface added to PANEL_SURFACES and a written path: literal added each redden naming the count against 40 or 10 (E17)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC5: a rendered value changed in a declaration and an assertion line changed in a pin suite each redden naming the file, its sha256 and the baseline',
      line: 3127,
      lineText:
        "  it('SC5: a rendered value changed in a declaration and an assertion line changed in a pin suite each redden naming the file, its sha256 and the baseline', (t) => {",
      holds:
        'a rendered value changed in a declaration and an assertion line changed in a pin suite each redden naming the file, its sha256 and the baseline (E18)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC5: costKb grown past the declared move reddens naming the byte, value and ceiling it moved',
      line: 3173,
      lineText:
        "  it('SC5: costKb grown past the declared move reddens naming the byte, value and ceiling it moved', (t) => {",
      holds:
        'costKb grown past the declared move reddens naming the byte, value and ceiling it moved (E17)',
    },
    {
      suite: 'scripts/ds-story-mutants.test.mjs',
      test: 'SC5: a .stories import added to the panel entry reddens naming the file and the import it added',
      line: 3197,
      lineText:
        "  it('SC5: a .stories import added to the panel entry reddens naming the file and the import it added', (t) => {",
      holds:
        'a .stories import added to the panel entry reddens naming the file and the import it added (E18)',
    },
  ]),
});

/**
 * One claim per edge of the intent's own table, each naming a test title its plan-assigned suite
 * declares and citing the lines that carry it. The suite is not stated here: derive reads it from
 * the plan's held-out mapping, so a suite cannot arrive in an edge claim that no plan row assigns.
 */
const EDGE_CLAIMS = Object.freeze({
  E1: {
    claim:
      'The design-system inventory boundary is exactly the five shipped declarations C2 measured — PanelShellComponent (app-panel-shell), AnswerBlockComponent (app-answer), PanelToastOutletComponent (app-panel-toast), PanelConfirmDialogComponent (app-panel-confirm-dialog) and PanelTooltipDirective ([appPanelTooltip]) — carried as one DS_COMPONENTS declaration with four fields per row and no sixth row; the suite spells none of the rows itself, and a dropped row or an added sixth row reddens naming the count and the row it moved.',
    test: 'SC1/SC2: the committed declaration, the five stories and their sources satisfy every rule',
    citations: [
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 689,
        lineText:
          "test('SC1/SC2: the committed declaration, the five stories and their sources satisfy every rule', (t) => {",
        holds:
          'the test declaration that reads the five-row declaration and its stories on the real tree',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 255,
        lineText: '  if (rows.length !== EXPECTED_ROWS) {',
        holds:
          'the inventory check refuses a declaration whose row count is not the expected five rows',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 257,
        lineText:
          '      `DS_COMPONENTS must carry exactly ${String(EXPECTED_ROWS)} rows and carries ${String(rows.length)}: ${rows',
        holds:
          'the refusal names the count it read against the expected five rows',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 929,
        lineText: '      assert.match(message, /carries 4/);',
        holds: 'the dropped-row mutant reddens naming the count it moved to 4',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 957,
        lineText: '      assert.match(message, /SyntheticSixthComponent/);',
        holds:
          'the sixth-row mutant reddens naming the added SyntheticSixthComponent row',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 958,
        lineText: '      assert.match(message, /exactly 5 rows/);',
        holds: 'the sixth-row mutant reddens naming the expected five rows',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/ds-components.ts',
        line: 27,
        lineText: 'export const DS_COMPONENTS: readonly DsComponentRow[] = [',
        holds:
          'the one DS_COMPONENTS declaration holds the five rows in its own constant',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/ds-components.ts',
        line: 59,
        lineText: '] as const;',
        holds: 'the declaration closes after five object rows and no sixth row',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 1819,
        lineText:
          "  it('SC1: a removed row, an added sixth row and a zero-row declaration each redden naming the count or row moved', (t) => {",
        holds:
          'the mutants suite repeats a removed row, an added sixth row and a zero-row declaration each reddening',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 1831,
        lineText: "      ['carries 4', 'exactly 5 rows'],",
        holds:
          'the removed-row mutant asserts the count moved to 4 and the expected five rows',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 1857,
        lineText: "        'SyntheticSixthComponent',",
        holds:
          'the sixth-row mutant asserts the added SyntheticSixthComponent row and the count 6',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-story-variants.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E2: {
    claim:
      "Each inventory row's story file imports the row's own shipped component from the row's own source path through one relative import binding the exported class name: a story importing a neighbouring component, a component with a similar selector or a copy declared inside the story reddens naming the story file, the path it imported and the row's declared source.",
    test: 'SC1 mutants: a removed story, an emptied, dropped or undefined args and a copy, neighbour or wrong import each redden naming the row',
    citations: [
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 965,
        lineText:
          "test('SC1 mutants: a removed story, an emptied, dropped or undefined args and a copy, neighbour or wrong import each redden naming the row', () => {",
        holds:
          'the test declaration for the removed-story, args, copy, neighbour and wrong-import mutants',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 309,
        lineText:
          '    const resolved = resolveRelative(row.story, story.importSpecifier);',
        holds:
          'the one relative import specifier is resolved from the story directory',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 310,
        lineText: '    if (!resolved.includes(row.source)) {',
        holds: 'the resolved import must reach the row declared source path',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 312,
        lineText:
          "        `${where}: ${row.story} imports ${JSON.stringify(story.importSpecifier)}, which resolves to ${resolved[0]} and not to the row's declared source ${row.source}`,",
        holds:
          'a wrong import reddens naming the specifier, what it resolved to and the row declared source',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 315,
        lineText: '    if (story.importName !== row.component) {',
        holds: 'the import binding must be the row exported class name',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/ds-components.ts',
        line: 31,
        lineText:
          "    source: 'apps/angular-ai-devtools/src/app/panel-shell.component.ts',",
        holds: 'the shell row declares its own shipped source path',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/shell.stories.ts',
        line: 3,
        lineText:
          "import { PanelShellComponent } from '../app/panel-shell.component';",
        holds:
          "the shell story imports PanelShellComponent from the row's own source path",
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/answer-block.stories.ts',
        line: 3,
        lineText:
          "import { AnswerBlockComponent } from '../app/answer-block.component';",
        holds:
          "the answer-block story imports AnswerBlockComponent from the row's own source path",
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/tooltip.stories.ts',
        line: 3,
        lineText:
          "import { PanelTooltipDirective } from '../app/panel-tooltip';",
        holds:
          "the tooltip story imports PanelTooltipDirective from the row's own source path",
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1093,
        lineText:
          "        assert.match(message, /not to the row's declared source/);",
        holds:
          'the neighbour or copy import mutant reddens naming the declared source it missed',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1122,
        lineText: '        assert.match(message, /imports binding/);',
        holds:
          'the wrong-binding mutant reddens saying the import binding differs',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 1966,
        lineText:
          "  it('SC1: a neighbour import with a similar selector, a re-exported import and a component copy inside the story each redden naming the component, selector and file', (t) => {",
        holds:
          'the mutants suite repeats the neighbour, re-export and component-copy imports',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-story-variants.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E3: {
    claim:
      'A row whose story file is absent, whose default export declares no args key, whose args object is empty or whose declared arg value is undefined reddens naming the component, its selector and the file; an absent story, an empty args object and an args of only undefined values are each a failure and never a pass, and the floor is at least one declared name and value.',
    test: 'SC1 mutants: a removed story, an emptied, dropped or undefined args and a copy, neighbour or wrong import each redden naming the row',
    citations: [
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 965,
        lineText:
          "test('SC1 mutants: a removed story, an emptied, dropped or undefined args and a copy, neighbour or wrong import each redden naming the row', () => {",
        holds:
          'the test declaration for the removed story and emptied, dropped or undefined args mutants',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 298,
        lineText: '    if (storyText === undefined || storyText === null) {',
        holds: 'an absent story text is refused rather than read as a pass',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 300,
        lineText:
          '        `${where}: the row names story ${row.story}, which is missing (a removed story file is refused)`,',
        holds: 'the missing-story refusal names the story file that is missing',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 325,
        lineText: '    if (story.args === null || !isObject(story.args)) {',
        holds: 'a default export with no args object is refused',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 331,
        lineText: '    if (argKeys.length === 0) {',
        holds: 'an args object with zero declared names is refused',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/shell.stories.ts',
        line: 8,
        lineText: '  args: {',
        holds:
          'the shell meta declares an args object with two names and values',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts',
        line: 8,
        lineText: '  args: {',
        holds:
          'the confirm dialog meta declares an args object with four names and values',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1014,
        lineText: '        assert.match(message, /empty args object/);',
        holds: 'the emptied-args mutant reddens naming the empty args object',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1035,
        lineText: '        assert.match(message, /no args object/);',
        holds: 'the dropped-args mutant reddens naming the absent args object',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1059,
        lineText: '        assert.match(message, /undefined/);',
        holds:
          'the undefined-only args mutant reddens naming the undefined arg',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 1877,
        lineText:
          "  it('SC1: an absent story and an emptied, dropped or undefined-only args object each redden naming the row and file', (t) => {",
        holds:
          'the mutants suite repeats the absent story and emptied, dropped or undefined args mutants',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-story-variants.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E4: {
    claim:
      'Arg names, arg values, component class names, selectors and story file paths are reported as the exact code points the declaration and the story files carry — no trimming, case-folding, Unicode normalisation, HTML interpretation or numeric coercion — so an args value carrying markup, a combining code point or non-ASCII text stays verbatim in the answer.',
    test: 'SC2: names, arg keys and arg values are reported as the file carries them — markup, reserved words, quoted and computed spellings, non-ASCII and no coercion',
    citations: [
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1474,
        lineText:
          "test('SC2: names, arg keys and arg values are reported as the file carries them — markup, reserved words, quoted and computed spellings, non-ASCII and no coercion', () => {",
        holds:
          'the test declaration that reports markup, reserved words, non-ASCII and numeric-looking values verbatim',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1476,
        lineText: "  const decomposed = 're\\u0301sume\\u0301';",
        holds:
          'the decomposed non-ASCII spelling is exercised as distinct code points',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1511,
        lineText:
          "    'a markup-bearing arg value must be carried verbatim with no HTML interpretation',",
        holds:
          'a markup-bearing arg value must be carried verbatim with no HTML interpretation',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1516,
        lineText:
          "    'a non-ASCII arg value must be reported code point for code point with no Unicode normalisation',",
        holds:
          'a non-ASCII arg value must be reported code point for code point with no Unicode normalisation',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1526,
        lineText:
          "    'a numeric literal must be reported as its source text with no numeric coercion',",
        holds:
          'a numeric literal must be reported as its source text with no numeric coercion',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/answer-block.stories.ts',
        line: 9,
        lineText:
          "    value: 'The answer arrives as <b>text</b>, not markup — café',",
        holds:
          'the answer-block meta value carries markup and non-ASCII code points verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/tooltip.stories.ts',
        line: 16,
        lineText:
          "  args: { appPanelTooltip: 'Copiez le résumé — appuyez sur Entrée' },",
        holds:
          'the tooltip variant override carries non-ASCII code points verbatim',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1362,
        lineText: '        story.args[key] = value.toLowerCase();',
        holds: 'the case-folded mutant lower-cases an arg value and reddens',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 2378,
        lineText:
          "  it('SC2: trimmed, case-folded, Unicode-normalised, HTML-interpreted and number-coerced names, keys or values each redden naming the value', (t) => {",
        holds:
          'the mutants suite repeats trimmed, case-folded, normalised, HTML-interpreted and number-coerced values each reddening',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-story-variants.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E5: {
    claim:
      'The declaration is the one place the five rows live: the suite answers the five rows from DS_COMPONENTS and spells none of them itself, so a second copy of the row list under apps/ or scripts/ reddens naming both files, and a declaration carrying zero rows or an empty or comment-only search space is refused naming the emptiness rather than agreeing with it.',
    test: 'E5: a second copy of the row list under apps/ or scripts/ reddens naming both files, and the search space is refused when empty or comment-only',
    citations: [
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 772,
        lineText:
          "test('E5: a second copy of the row list under apps/ or scripts/ reddens naming both files, and the search space is refused when empty or comment-only', (t) => {",
        holds:
          'the test declaration that scans for a second copy of the row list and refuses an empty search space',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 628,
        lineText: '  if (offenders.length > 0) {',
        holds: 'a second copy found anywhere under apps/ or scripts/ reddens',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 630,
        lineText:
          "      `the DS_COMPONENTS row list lives in ${declarationPath} and the showcase SHOWCASE_SURFACES row list lives in ${SHOWCASE_DECL_REL}; a second copy sits in ${offenders.join('; ')} - a second copy of either row list would let a suite pass on an inventory this milestone does not ship`,",
        holds:
          'the second-copy refusal names the one declaration and the file that carries the copy',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 749,
        lineText:
          "test('SC1: the suite spells none of the rows itself — every value comes from the declaration', () => {",
        holds:
          'the test declaration that proves the suite spells none of the rows itself',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 764,
        lineText: '        self.includes(value),',
        holds: 'the suite holds its own source to spelling no row value itself',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 912,
        lineText:
          "test('E5: the real declaration carries the rows it names, and dropping or adding a row reddens naming the number and the row it moved', () => {",
        holds:
          'the test declaration that drops or adds a row and reddens naming the count and row moved',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 930,
        lineText: '      assert.match(message, /exactly 5 rows/);',
        holds: 'the dropped-row mutant reddens naming the expected five rows',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/ds-components.ts',
        line: 27,
        lineText: 'export const DS_COMPONENTS: readonly DsComponentRow[] = [',
        holds:
          'the one DS_COMPONENTS declaration is the place the five rows live',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 1819,
        lineText:
          "  it('SC1: a removed row, an added sixth row and a zero-row declaration each redden naming the count or row moved', (t) => {",
        holds:
          'the mutants suite repeats the removed-row, sixth-row and zero-row declaration mutants',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-story-variants.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E6: {
    claim:
      'Variant rows are the story file own named story exports in the file own declaration order: one row per named story export beside the default export, never sorted, reversed, merged or deduplicated, and two exports under different names stay two rows in their own positions; the variant count is that export list length.',
    test: 'SC1/SC2: the committed declaration, the five stories and their sources satisfy every rule',
    citations: [
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 689,
        lineText:
          "test('SC1/SC2: the committed declaration, the five stories and their sources satisfy every rule', (t) => {",
        holds:
          'the real-tree check that answers each story variants in its own declaration order',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 341,
        lineText: '    const exportedNames = namedExportsInStory(storyText);',
        holds:
          'an independent top-level export scan enumerates the named exports in file order',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 342,
        lineText:
          '    const variantNames = story.variants.map((variant) => variant.name);',
        holds:
          'the reader variant names are compared in order against the independent export scan',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 345,
        lineText:
          '      exportedNames.some((name, index) => name !== variantNames[index])',
        holds:
          'a reader that reorders, drops or invents a variant row reddens naming the difference',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/shell.stories.ts',
        line: 14,
        lineText: 'export const Default = { args: {} };',
        holds:
          'the shell story declares its first named export Default in file order',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/shell.stories.ts',
        line: 16,
        lineText: 'export const Confirming = {',
        holds:
          'the shell story declares its second named export Confirming in file order',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/shell.stories.ts',
        line: 20,
        lineText: 'export const ToastRaised = {',
        holds:
          'the shell story declares its third named export ToastRaised in file order',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1555,
        lineText: "    ['Café', 'Reserved'],",
        holds:
          'variant export names are reported verbatim in the file own order',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 2095,
        lineText:
          "  it('SC2: a dropped last variant, a default-export-only story, an invented variant and two merged variants each redden naming the variant or file', (t) => {",
        holds:
          'the mutants suite repeats the dropped-last-variant, invented-variant and merged-variants mutants',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-story-variants.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E7: {
    claim:
      'Every story file declares at least one variant beside its default export: a default-export-only file with zero named story exports is refused naming zero variants, a one-variant story answers one row and the committed three-variant story answers three, so the floor is one variant and the count is read from the file own export list.',
    test: 'SC2: a one-variant story answers one row, a three-variant story answers three, and a default-export-only story is refused naming zero variants',
    citations: [
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1390,
        lineText:
          "test('SC2: a one-variant story answers one row, a three-variant story answers three, and a default-export-only story is refused naming zero variants', () => {",
        holds:
          'the test declaration that proves the one-variant and three-variant cases and refuses a default-export-only story',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1398,
        lineText:
          '  const three = real.storyRows.find((entry) => entry.count === 3);',
        holds: 'the committed three-variant story is found in the real corpus',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1404,
        lineText: '    three.story.variants.length,',
        holds: 'the three-variant story carries three variant rows',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1425,
        lineText: '    one.variants.length,',
        holds: 'a synthetic one-variant story answers exactly one row',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1451,
        lineText: '      assert.match(message, /zero variants/);',
        holds: 'a default-export-only story is refused naming zero variants',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 363,
        lineText: '    if (story.variants.length === 0) {',
        holds: 'a story whose variant list is empty is refused at the check',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/shell.stories.ts',
        line: 14,
        lineText: 'export const Default = { args: {} };',
        holds: 'the shell story carries the first of its three named exports',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 2095,
        lineText:
          "  it('SC2: a dropped last variant, a default-export-only story, an invented variant and two merged variants each redden naming the variant or file', (t) => {",
        holds:
          'the mutants suite repeats the default-export-only and dropped-last-variant mutants',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-story-variants.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E8: {
    claim:
      'Each variant row carries its own export name, the meta args it inherits and any arg it declares itself, verbatim: a variant override is reported beside the meta args it overrides rather than replacing or dropping them, no arg is invented, defaulted or coerced, and the count is the file own export list length rather than a typed number, a story index count or the corpus total.',
    test: 'SC2 mutants: a dropped last variant, an invented variant and a hardcoded count (typed or corpus total) each redden naming the variant or number',
    citations: [
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1178,
        lineText:
          "test('SC2 mutants: a dropped last variant, an invented variant and a hardcoded count (typed or corpus total) each redden naming the variant or number', () => {",
        holds:
          'the test declaration for the dropped, invented and hardcoded-count mutants',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 357,
        lineText: '    const count = variantCount(story.variants);',
        holds:
          'the variant count is read from the story own variant list length',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 374,
        lineText:
          '      if (JSON.stringify(variant.args) !== JSON.stringify(story.args)) {',
        holds: 'each variant row carries the meta args verbatim',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1250,
        lineText:
          '        new RegExp(`${String(exported.length + 1)} variant row\\\\(s\\\\)`),',
        holds: 'an invented variant reddens naming the extra row count',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1272,
        lineText:
          '      assert.match(message, new RegExp(`variant count ${String(typedCount)}`));',
        holds:
          'a typed count hardcoded as 1 reddens naming the number it reported',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1294,
        lineText:
          '      assert.match(message, new RegExp(`variant count ${String(corpusTotal)}`));',
        holds:
          'the corpus total reported as one story count reddens naming the number and the list length',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/shell.stories.ts',
        line: 17,
        lineText: "  args: { confirmTitle: 'Delete the saved draft' },",
        holds:
          'the Confirming variant overrides one meta arg by name and value',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts',
        line: 19,
        lineText:
          "  args: { title: 'Delete the saved draft', acceptLabel: 'Delete' },",
        holds:
          'the Destructive variant overrides two meta args beside the inherited meta args',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 2239,
        lineText:
          "  it('SC2: a hardcoded count including the corpus total of eleven reddens naming the number and the list length', (t) => {",
        holds:
          'the mutants suite repeats the hardcoded count of 1 and the corpus total of five',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 2284,
        lineText:
          "  it('SC2: an override replacing the meta args and a reader returning only the override each redden naming the variant and arg', (t) => {",
        holds:
          'the mutants suite repeats the override-replaces-meta-args and override-only reader mutants',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-story-variants.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E9: {
    claim:
      'A variant export name or an arg key or value that is a reserved word, a quoted or computed property name, markup-bearing or non-ASCII is reported as the file carries it, and a variant whose declared args differ only in case or whitespace from another stays distinct; no trimming, case-folding, normalisation, HTML interpretation or numeric coercion rewrites any of them.',
    test: 'SC2: names, arg keys and arg values are reported as the file carries them — markup, reserved words, quoted and computed spellings, non-ASCII and no coercion',
    citations: [
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1474,
        lineText:
          "test('SC2: names, arg keys and arg values are reported as the file carries them — markup, reserved words, quoted and computed spellings, non-ASCII and no coercion', () => {",
        holds:
          'the test declaration that reports reserved words, quoted and computed keys, markup and non-ASCII verbatim',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1478,
        lineText:
          "  const synthetic = `import { SyntheticWidget } from '../app/synthetic.component';",
        holds:
          'the synthetic story declares quoted, computed, reserved and non-ASCII arg spellings',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1484,
        lineText: "    'data-testid': '${markup}',",
        holds:
          'a computed-style markup-bearing arg key and value is declared as the file carries it',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1486,
        lineText: "    ['data-x']: '${entities}',",
        holds:
          'a quoted entity-bearing arg key is declared as the file carries it',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1555,
        lineText: "    ['Café', 'Reserved'],",
        holds:
          'the non-ASCII variant name Café is reported verbatim beside Reserved',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1565,
        lineText: "    '<i>naïve</i>',",
        holds:
          'a variant override carrying markup and non-ASCII is reported verbatim',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1348,
        lineText: '      assert.match(message, /not carry verbatim/);',
        holds:
          'a title-derived arg value reddens saying the story text does not carry it verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/ds/tooltip.stories.ts',
        line: 16,
        lineText:
          "  args: { appPanelTooltip: 'Copiez le résumé — appuyez sur Entrée' },",
        holds:
          'the tooltip variant export carries a non-ASCII value with an accented letter and em dash',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 2378,
        lineText:
          "  it('SC2: trimmed, case-folded, Unicode-normalised, HTML-interpreted and number-coerced names, keys or values each redden naming the value', (t) => {",
        holds:
          'the mutants suite repeats the trimmed, case-folded, normalised, HTML-interpreted and number-coerced value mutants',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-story-variants.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E10: {
    claim:
      'Reading the same declaration text and the same story text twice answers deep-equal values with fresh objects — the same rows in the same order, the same args and overrides and the same variant rows in the same order — and the readers write nothing into the declaration text, the story text or their own answered values, so a second run over unchanged inputs is deep-equal to the first.',
    test: 'E10: readDsInventory and readStory answer deep-equal values on a second call and write nothing into their inputs or answers',
    citations: [
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1582,
        lineText:
          "test('E10: readDsInventory and readStory answer deep-equal values on a second call and write nothing into their inputs or answers', () => {",
        holds:
          'the test declaration for the E10 held-out idempotency property of readDsInventory and readStory',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1588,
        lineText:
          '  const firstInventory = readDsInventory(inputs.declarationText);',
        holds:
          'readDsInventory is called once on the committed declaration text',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1590,
        lineText:
          '  const secondInventory = readDsInventory(inputs.declarationText);',
        holds: 'readDsInventory is called a second time on the same text',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1596,
        lineText:
          "  assertSameReading(firstInventory, secondInventory, 'readDsInventory');",
        holds: 'the two inventory readings must be field-by-field equal',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1597,
        lineText:
          "  assertUnchanged(firstInventory, inventorySnapshot, 'readDsInventory');",
        holds:
          'the first inventory reading must be unchanged after the second call',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1615,
        lineText: "  assertSameReading(firstStory, secondStory, 'readStory');",
        holds: 'the two story readings must be field-by-field equal',
      },
      {
        file: 'scripts/ds-story-variants.test.mjs',
        line: 1616,
        lineText: "  assertUnchanged(firstStory, storySnapshot, 'readStory');",
        holds:
          'the first story reading must be unchanged after the second call',
      },
      {
        file: 'scripts/ds-story-readers.mjs',
        line: 442,
        lineText: 'export function readDsInventory(declarationText) {',
        holds: 'readDsInventory is the pure reader the idempotency pin calls',
      },
      {
        file: 'scripts/ds-story-readers.mjs',
        line: 753,
        lineText: 'export function readStory(storyText) {',
        holds: 'readStory is the pure reader the idempotency pin calls',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 1731,
        lineText:
          '  it("AC1/E10: the readers answer deep-equal on a second call and the suite\'s own mutants write nothing into the inputs they are handed", (t) => {',
        holds:
          'the mutants suite repeats the deep-equal second call and the unchanged inputs check',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-story-variants.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E11: {
    claim:
      'The stage enumeration boundary reads package.json scripts.test and every npm run stage it calls plus the panel app own test target options, so a Storybook test runner added as a new script, as a stage appended to test or as a panel-app test option is found; the absent result is reported with the stages and globs it examined rather than as a vacuous pass.',
    test: 'SC3: the npm test chain runs no Storybook test runner and no chain glob matches a story file',
    citations: [
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 972,
        lineText:
          "test('SC3: the npm test chain runs no Storybook test runner and no chain glob matches a story file', (t) => {",
        holds:
          'the SC3 test declaration that enumerates the npm test chain stages and globs',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 421,
        lineText:
          '  const chain = readTestChain(packageJsonText, projectText);',
        holds:
          'the chain reader reads package.json and the panel project test target text',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 422,
        lineText: '  if (chain.stages.length === 0) {',
        holds:
          'a chain with zero stages is refused rather than examined vacuously',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 427,
        lineText: '  if (chain.globs.length === 0) {',
        holds:
          'a chain with zero globs is refused rather than examined vacuously',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 449,
        lineText:
          "      `the npm test chain stage ${JSON.stringify(reportedHit.stage)} runs ${reportedHit.reasons.join(' / ')}, so Storybook is reachable from npm test (no test-storybook, storybook test, @storybook/addon-vitest or @storybook/test-runner stage is allowed)`,",
        holds:
          'a stage naming a Storybook test runner reddens naming the stage and the runner token',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1013,
        lineText:
          '    chain.stages.some((stage) => /\\bstorybook\\b/i.test(stage)),',
        holds: 'no npm test chain stage names Storybook on the committed tree',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1019,
        lineText:
          "test('SC3 mutants: a test-storybook stage, a storybook test stage and an @storybook/addon-vitest stage each redden naming the stage it added', () => {",
        holds:
          'the test declaration whose mutants append test-storybook, storybook test and @storybook/addon-vitest stages',
      },
      {
        file: 'scripts/ds-story-readers.mjs',
        line: 988,
        lineText:
          'export function readTestChain(packageJsonText, panelProjectText) {',
        holds:
          'readTestChain is the pure reader over package.json and the panel project test target',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 2745,
        lineText:
          "  it('SC3: a test-storybook stage, a storybook test call, an @storybook/addon-vitest stage and an @storybook/test-runner stage each redden naming the stage', (t) => {",
        holds:
          'the mutants suite repeats the four Storybook test-runner stage mutants',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-storybook-app.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E12: {
    claim:
      'A story file is adjacent to the test chain and must not be matched by it: a story named *.spec.ts under the panel app or under src reddens naming the file and the glob that matched it, while a .stories.ts file is matched by none of the chain globs and that match result is stated as a reading over the glob list and the shipped tree.',
    test: 'SC3 mutants: a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file it matched',
    citations: [
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1136,
        lineText:
          "test('SC3 mutants: a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file it matched', () => {",
        holds: 'the test declaration for the two *.spec.ts story-file mutants',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1148,
        lineText: "          message.includes('**/*.spec.ts'),",
        holds:
          'the panel-app story mutant refusal names the test:app glob **/*.spec.ts',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1152,
        lineText: '          message.includes(panelStorySpec),',
        holds:
          'the panel-app story mutant refusal names the story file the glob matched',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1169,
        lineText: "          message.includes('src/**/*.spec.ts'),",
        holds:
          'the src story mutant refusal names the chain glob src/**/*.spec.ts',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1173,
        lineText: '          message.includes(sourceStorySpec),',
        holds:
          'the src story mutant refusal names the story file the glob matched',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 496,
        lineText: '  const storyMatches = matched.filter((entry) =>',
        holds:
          'the story-file match filter tests every matched tree file against the .stories. suffix',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 503,
        lineText:
          "      `the test chain glob ${JSON.stringify(first?.glob)} (${String(first?.source)}) matches story file(s) ${files.map((file) => JSON.stringify(file)).join(', ')}; a chain glob must match no .stories.* file, so npm test runs no story file`,",
        holds:
          'a chain glob matching a story file reddens naming the glob, its source and the files matched',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1007,
        lineText: '  assert.deepEqual(',
        holds: 'the committed tree asserts no chain glob matches a story file',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 2806,
        lineText:
          "  it('SC3: a story file named *.spec.ts under the panel app and one under src each redden naming the glob and the file', (t) => {",
        holds: 'the mutants suite repeats the two *.spec.ts story-file mutants',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-storybook-app.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E13: {
    claim:
      'The story glob boundary reads the configuration story list from .storybook/main.ts and applies it to the shipped tree: the files it resolves to are exactly the five DS story files the one declaration names and no others, and a glob resolving to zero files or whose matches include a panel surface file reddens naming the glob and the file it failed to reach or pulled in.',
    test: 'SC4: the one Storybook configuration names one story glob resolving to the eleven story files — five DS and six showcase — names the token stylesheet, pins @storybook/angular at 11.0.6 in both manifests, and sits outside build-extension and npm test',
    citations: [
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1185,
        lineText:
          "test('SC4: the one Storybook configuration names one story glob resolving to the eleven story files — five DS and six showcase — names the token stylesheet, pins @storybook/angular at 11.0.6 in both manifests, and sits outside build-extension and npm test', (t) => {",
        holds:
          'the SC4 test declaration that resolves the one story glob against the shipped tree',
      },
      {
        file: '.storybook/main.ts',
        line: 7,
        lineText:
          "  stories: ['../apps/angular-ai-devtools/src/**/*.stories.ts'],",
        holds:
          'the one configuration declares the one story glob list over the DS story directory',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 579,
        lineText:
          '  const config = readStorybookConfig(mainText, previewText);',
        holds:
          'the configuration text is read through the pure storybook-config reader',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 582,
        lineText: '  if (stories.length === 0) {',
        holds: 'an empty story glob list is refused rather than accepted',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 591,
        lineText: '  if (stories.length > 1) {',
        holds: 'a second story glob is refused naming the extra glob',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 618,
        lineText: '  if (storyGlob !== EXPECTED_STORY_GLOB) {',
        holds: 'the story glob must be the one expected DS story glob',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 659,
        lineText:
          '  const extras = matches.filter((file) => !declaredStories.includes(file));',
        holds: 'files matched outside the five declared DS stories are extras',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 660,
        lineText:
          '  const missing = declaredStories.filter((file) => !matches.includes(file));',
        holds: 'declared DS story files not matched are missing',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1349,
        lineText:
          "test('SC4 mutants: a second glob covering panel surface showcase stories reddens naming the extra glob and the file it pulled in', () => {",
        holds:
          'the second-glob showcase mutant reddens naming the extra glob and the pulled-in file',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 2977,
        lineText:
          "  it('SC4: a second glob covering panel surface showcase stories reddens naming the extra glob and the file it pulled in', (t) => {",
        holds: 'the mutants suite repeats the second showcase glob mutant',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-storybook-app.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E14: {
    claim:
      'The dependency pin is one pair: @storybook/angular at 11.0.6 appears identically in package.json and package-lock.json (both or neither), in devDependencies with the locked node_modules entry at the same version and no fabricated resolved or integrity hash; and the configuration names the design system own token stylesheet apps/angular-ai-devtools/src/styles.css, never a second or unknown stylesheet.',
    test: 'SC4: the one Storybook configuration names one story glob resolving to the eleven story files — five DS and six showcase — names the token stylesheet, pins @storybook/angular at 11.0.6 in both manifests, and sits outside build-extension and npm test',
    citations: [
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1185,
        lineText:
          "test('SC4: the one Storybook configuration names one story glob resolving to the eleven story files — five DS and six showcase — names the token stylesheet, pins @storybook/angular at 11.0.6 in both manifests, and sits outside build-extension and npm test', (t) => {",
        holds:
          'the SC4 test declaration that reads the one pin pair and the one stylesheet',
      },
      {
        file: 'package.json',
        line: 42,
        lineText: '    "@storybook/angular": "11.0.6",',
        holds: 'package.json devDependencies pins @storybook/angular at 11.0.6',
      },
      {
        file: 'package-lock.json',
        line: 34,
        lineText: '        "@storybook/angular": "11.0.6",',
        holds:
          'package-lock.json root manifest pins @storybook/angular at 11.0.6 identically',
      },
      {
        file: 'package-lock.json',
        line: 8904,
        lineText: '    "node_modules/@storybook/angular": {',
        holds:
          'package-lock.json carries the locked node_modules/@storybook/angular entry',
      },
      {
        file: 'package-lock.json',
        line: 8905,
        lineText: '      "version": "11.0.6",',
        holds:
          'the locked entry carries version 11.0.6 and no resolved or integrity hash',
      },
      {
        file: '.storybook/preview.ts',
        line: 3,
        lineText: "import '../apps/angular-ai-devtools/src/styles.css';",
        holds:
          'the preview configuration imports the design-system token stylesheet',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 686,
        lineText: '  if (resolvedStylesheet !== TOKEN_STYLESHEET) {',
        holds:
          'a stylesheet resolving anywhere else than the token stylesheet reddens naming the stylesheet',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 704,
        lineText: '    pin.packageJsonRange !== STORYBOOK_VERSION ||',
        holds: 'the three pin readings must all equal the pinned version',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 809,
        lineText: "    Object.hasOwn(lockedEntry, 'resolved') ||",
        holds: 'a locked entry carrying resolved or integrity is refused',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1516,
        lineText:
          "test('SC4 mutants: one pin manifest edited without the other reddens naming the file pair and both values', () => {",
        holds:
          'the one-manifest-edited mutant reddens naming the file pair and both values',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1462,
        lineText:
          "test('SC4 mutants: a stylesheet the design system does not ship and a second stylesheet each redden naming the stylesheet', () => {",
        holds:
          'the stylesheet mutants redden naming an unshipped or a second stylesheet',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 3023,
        lineText:
          "  it('SC4: one pin manifest edited without the other reddens naming both files and both values', (t) => {",
        holds: 'the mutants suite repeats the one-manifest-edited mutant',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 3004,
        lineText:
          "  it('SC4: a stylesheet the design system does not ship reddens naming the stylesheet and the token stylesheet', (t) => {",
        holds: 'the mutants suite repeats the unshipped stylesheet mutant',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-storybook-app.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E15: {
    claim:
      'A Storybook configuration with no story globs, with an empty story list or whose globs point only at a directory the repository does not carry reddens as an empty configuration rather than passing on zero stories, and a configuration text the suite cannot find is refused naming the missing path rather than treated as a pass.',
    test: 'SC4 mutants: an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path',
    citations: [
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1224,
        lineText:
          "test('SC4 mutants: an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path', () => {",
        holds:
          'the test declaration for the empty story list, the zero-file glob and the missing configuration mutants',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 584,
        lineText:
          '      `the story glob list in ${MAIN_REL} is empty: 0 globs declared, where the one Storybook configuration carries one story glob list with one glob`,',
        holds: 'an empty story glob list is refused naming 0 globs',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 613,
        lineText: '  if (matches.length === 0) {',
        holds:
          'a story glob resolving to zero files is refused naming the glob',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 530,
        lineText: '  if (!treeFiles.includes(MAIN_REL)) {',
        holds:
          'a missing main configuration in the shipped tree is refused naming the missing path',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 540,
        lineText: '  assertOneStorybookDirectory(treeFiles);',
        holds:
          'the one .storybook directory rule is asserted over the tree file list',
      },
      {
        file: '.storybook/main.ts',
        line: 7,
        lineText:
          "  stories: ['../apps/angular-ai-devtools/src/**/*.stories.ts'],",
        holds: 'the committed main configuration declares one story glob list',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 2837,
        lineText:
          "  it('SC4: an empty story list, a glob at a directory holding no stories and a missing configuration each redden naming the glob or the missing path', (t) => {",
        holds:
          'the mutants suite repeats the empty story list, zero-file glob and missing configuration mutants',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-storybook-app.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E16: {
    claim:
      'The Storybook configuration, the manifests and the story files are static committed text read synchronously at suite time; this milestone starts no Storybook server, opens no port and runs no watcher, so no interleaving, race or teardown order exists to guard, and the static reading itself is pinned by E13 and E15.',
    test: 'E16: dismissed as concurrency — configuration, manifests and stories are static committed text read synchronously, with no listener, port or watcher',
    citations: [
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1736,
        lineText:
          "test('E16: dismissed as concurrency — configuration, manifests and stories are static committed text read synchronously, with no listener, port or watcher', () => {",
        holds:
          'the test declaration that proves E16 dismissed as concurrency by scanning the suite own source',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1740,
        lineText: "    code.includes('readFileSync('),",
        holds:
          'the suite reads its committed texts through readFileSync synchronously',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1744,
        lineText: '    /\\bawait\\b/.test(code),',
        holds:
          'the suite carries no await, so no asynchronous step can race another writer',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1749,
        lineText: '    /\\basync\\b/.test(code),',
        holds: 'the suite carries no async function over the committed text',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1764,
        lineText: '  for (const token of forbidden) {',
        holds:
          'the forbidden listener, timer, watcher, network and page tokens are scanned for',
      },
      {
        file: 'scripts/ds-storybook-app.test.mjs',
        line: 1775,
        lineText:
          "test('every real file this suite read is byte-identical by sha256 at the end', (t) => {",
        holds:
          'the last test proves every real file the suite read byte-identical by sha256',
      },
      {
        file: 'scripts/ds-story-readers.mjs',
        line: 880,
        lineText:
          'export function readStorybookConfig(mainText, previewText) {',
        holds:
          'readStorybookConfig is a pure synchronous reader over the configuration text',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-storybook-app.test.mjs',
    ],
  },
  E17: {
    claim:
      'The panel-unchanged boundary is the three counts that pin it: the route table declares 40 PANEL_SURFACES names and 10 written path literals, and the panel initial-bundle budget holds EXPECTED_INITIAL_BUDGET 520kb warning and 1mb error, PRE_MILESTONE_INITIAL_KB 535.44 kB and the declared M079 cumulative move of 75.95 kB to the 611.39 kB ceiling; a mutant adding a surface or a written route or growing the move reddens naming the count or the byte.',
    test: 'SC5/AC1: the route table reads 40 surfaces and 10 written routes, the budget moves nowhere and the entry boots the shell',
    citations: [
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 672,
        lineText:
          "  it('SC5/AC1: the route table reads 40 surfaces and 10 written routes, the budget moves nowhere and the entry boots the shell', (t) => {",
        holds:
          'the test declaration that reads 40 surfaces, 10 written routes and the budget pins on the untouched tree',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 300,
        lineText:
          '    `${source}: the route table declares ${String(surfaces.length)} PANEL_SURFACES name(s), where the panel surfaces number ${String(EXPECTED_PANEL_SURFACES)} — the count read against 40`,',
        holds:
          'a surface count other than 40 reddens naming the count it read against 40',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 316,
        lineText:
          "    `${source}: the route table writes ${String(routes.length)} path: ' literal(s), where the panel writes ${String(EXPECTED_WRITTEN_ROUTES)} routes — the count read against 10`,",
        holds:
          'a written route count other than 10 reddens naming the count it read against 10',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 334,
        lineText: '    EXPECTED_INITIAL_BUDGET.maximumWarning,',
        holds: 'EXPECTED_INITIAL_BUDGET maximumWarning must read 520kb',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 340,
        lineText:
          '    `${source}: EXPECTED_INITIAL_BUDGET maximumError budget reads ${JSON.stringify(budget.maximumError)} from ${BUDGET_REL}, where the panel budget is ${JSON.stringify(EXPECTED_INITIAL_BUDGET.maximumError)} — the budget error ceiling moved or was widened`,',
        holds: 'EXPECTED_INITIAL_BUDGET maximumError must read 1mb',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 348,
        lineText:
          '    `${source}: PRE_MILESTONE_INITIAL_KB reads ${String(baseline)} kB (${String(Math.round(Number(baseline) * 1000))} B) with ceiling ${String(ceilingKb)} kB, where the recorded baseline is ${String(EXPECTED_PRE_MILESTONE_INITIAL_KB)} kB (${String(Math.round(EXPECTED_PRE_MILESTONE_INITIAL_KB * 1000))} B) — the baseline byte moved`,',
        holds: 'PRE_MILESTONE_INITIAL_KB must read 535.44 kB',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 358,
        lineText:
          '    `${source}: MILESTONE_BUDGET_MOVE costKb reads ${String(costKb)} kB (${String(Math.round(Number(costKb) * 1000))} B) with ceiling ${String(ceilingKb)} kB, where the ${EXPECTED_BUDGET_MOVE_MILESTONE} declared move is ${String(EXPECTED_BUDGET_MOVE_COST_KB)} kB (${String(Math.round(EXPECTED_BUDGET_MOVE_COST_KB * 1000))} B) to the ${String(EXPECTED_BUDGET_CEILING_KB)} kB ceiling — the budget move byte changed`,',
        holds:
          'MILESTONE_BUDGET_MOVE costKb must read the declared 75.95 kB move',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 363,
        lineText:
          '    `${source}: the declared budget ceiling reads ${String(ceilingKb)} kB (${String(Math.round(Number(ceilingKb) * 1000))} B), where ${String(EXPECTED_PRE_MILESTONE_INITIAL_KB)} kB + ${String(EXPECTED_BUDGET_MOVE_COST_KB)} kB is ${String(EXPECTED_BUDGET_CEILING_KB)} kB (${String(Math.round(EXPECTED_BUDGET_CEILING_KB * 1000))} B) — the ceiling byte moved`,',
        holds: 'the budget ceiling must read 611.39 kB',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 18,
        lineText: 'const PANEL_SURFACES = [',
        holds: 'the route table declares PANEL_SURFACES',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 114,
        lineText: "  { path: '', component: N1UpdateCauseComponent },",
        holds: 'the route table writes its written path literals',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 81,
        lineText: 'export const EXPECTED_INITIAL_BUDGET = {',
        holds: 'the budget suite declares EXPECTED_INITIAL_BUDGET',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 82,
        lineText: "  maximumWarning: '520kb',",
        holds: 'the budget warning is pinned at 520kb',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 83,
        lineText: "  maximumError: '1mb',",
        holds: 'the budget error is pinned at 1mb',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 103,
        lineText: 'export const PRE_MILESTONE_INITIAL_KB = 535.44;',
        holds: 'PRE_MILESTONE_INITIAL_KB is pinned at 535.44',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 112,
        lineText: '  costKb: 75.95,',
        holds: 'MILESTONE_BUDGET_MOVE declares costKb 75.95',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 789,
        lineText:
          "  it('AC2/E17: a mutant adding one surface name to PANEL_SURFACES reddens naming the count it read against 40', (t) => {",
        holds:
          'the one-extra-surface mutant reddens naming the count it read against 40',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 829,
        lineText:
          "  it('AC2/E17: a mutant adding one written path: literal reddens naming the count it read against 10', (t) => {",
        holds:
          'the one-extra-route mutant reddens naming the count it read against 10',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 869,
        lineText:
          "  it('AC2: a mutant moving costKb, moving the baseline or widening the budget reddens naming the byte, the ceiling or the budget it moved', (t) => {",
        holds:
          'the budget mutants redden naming the byte, ceiling or budget they moved',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 3079,
        lineText:
          "  it('SC5: a surface added to PANEL_SURFACES and a written path literal added each redden naming the count against 40 or 10', (t) => {",
        holds:
          'the mutants suite repeats the one-extra-surface and one-extra-route mutants',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 3173,
        lineText:
          "  it('SC5: costKb grown past the declared move reddens naming the byte, value and ceiling it moved', (t) => {",
        holds: 'the mutants suite repeats the grown-costKb mutant',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-panel-unchanged.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
    ],
  },
  E18: {
    claim:
      'What the five declarations render is not retuned to make a story render: the five design-system declarations and the eight pin suites hash to the thirteen sha256 values the baseline record recorded, the panel entry mounts the shipped shell and imports no story file, and a mutant changing a rendered value, editing one assertion line of a pin suite or importing a story from the panel entry reddens naming the file, the value, its sha256 or the import.',
    test: 'AC3/E18: the five declarations and eight pin suites hash to the thirteen sha256 values the baseline recorded',
    citations: [
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 700,
        lineText:
          "  it('AC3/E18: the five declarations and eight pin suites hash to the thirteen sha256 values the baseline recorded', (t) => {",
        holds:
          'the test declaration that hashes the five declarations and eight pin suites against the baseline record',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 617,
        lineText: '    if (current !== entry.sha256) {',
        holds: 'a baseline hash that moved is collected for the failure',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 619,
        lineText:
          '        `${entry.rel} (${entry.kind}) now hashes to sha256 ${current}, and the baseline ${RECORD_REL} recorded ${entry.sha256} — the file no longer matches the baseline it was recorded at`,',
        holds:
          'the hash refusal names the file, its current sha256 and the recorded baseline',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 940,
        lineText:
          "  it('AC3/E18: a mutant changing a rendered value in one declaration and a mutant editing one assertion line of one pin suite each redden naming the file, its sha256 and the baseline', (t) => {",
        holds:
          'the rendered-value and assertion-line mutants each redden naming the file, its sha256 and the baseline',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 1020,
        lineText:
          "  it('AC4: a mutant adding an import of a story file to the panel entry reddens naming the file and the import it added', (t) => {",
        holds:
          'the story-import entry mutant reddens naming the file and the import it added',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 389,
        lineText: '    false,',
        holds: 'the panel entry must answer entryImportsStory false',
      },
      {
        file: 'scripts/ds-panel-unchanged.test.mjs',
        line: 401,
        lineText:
          '  const shellMounts = htmlCode.split(SHELL_MARKUP).length - 1;',
        holds: 'app.html must mount the shipped panel shell exactly once',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.html',
        line: 1,
        lineText: '<app-panel-shell></app-panel-shell>',
        holds: 'the panel template mounts the shipped panel shell',
      },
      {
        file: 'apps/angular-ai-devtools/src/main.ts',
        line: 5,
        lineText:
          'bootstrapApplication(App, appConfig).catch((err) => console.error(err));',
        holds: 'the panel entry boots App through bootstrapApplication',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.ts',
        line: 3,
        lineText:
          "import { PanelShellComponent } from './panel-shell.component';",
        holds: 'the panel app imports the shipped PanelShellComponent',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 3127,
        lineText:
          "  it('SC5: a rendered value changed in a declaration and an assertion line changed in a pin suite each redden naming the file, its sha256 and the baseline', (t) => {",
        holds:
          'the mutants suite repeats the rendered-value and assertion-line hash mutants',
      },
      {
        file: 'scripts/ds-story-mutants.test.mjs',
        line: 3197,
        lineText:
          "  it('SC5: a .stories import added to the panel entry reddens naming the file and the import it added', (t) => {",
        holds: 'the mutants suite repeats the story-import panel entry mutant',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m078-verdict-claims.test.mjs',
      'node --test scripts/ds-panel-unchanged.test.mjs',
      'node --test scripts/ds-story-mutants.test.mjs',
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
 * `refuseUnlessOwn` is the refusal a standalone probe of another milestone answers; this run compares
 * the bound milestone with the one this census owns and stands down when they differ.
 */
const BOUND_MILESTONE = boundMilestone();

/** Whether the bound branch carries the milestone this census is the census of. */
const OWNS_THE_BOUND_MILESTONE = BOUND_MILESTONE === OWN_MILESTONE;

/**
 * The milestone this run derives. On its own branch the bound milestone is this census's own; an
 * armed capture run from a later milestone's branch derives this census's own milestone from its
 * archived intent and plan rather than the bound one, so M078's record is re-derived from the
 * documents that produced it. The unarmed run still stands down on a branch binding another
 * milestone, so this census never judges that milestone's record with M078's proof table.
 */
const MILESTONE = ARMED ? OWN_MILESTONE : BOUND_MILESTONE;

/** Whether this run derives its own milestone: on its own branch, or as an armed re-capture. */
const CENSUS_RUNS = ARMED || OWNS_THE_BOUND_MILESTONE;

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
  const relativeAt = `${DOTTED}/archive/`;
  const at = resolved.startsWith(relativeAt) ? relativeAt : `/${relativeAt}`;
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
      reason: `The charter's portal clause makes a verdict required where an insurance-portal route can produce a criterion's facts. ${criterion} is ${JSON.stringify(criterionText)} - a fact about this repository's own design system and its Storybook application: the five shipped design-system declarations and their source text, the five hand-authored .stories.ts story files read as committed text, the one design-system inventory declaration apps/angular-ai-devtools/src/ds/ds-components.ts, the one Storybook configuration .storybook/main.ts and .storybook/preview.ts, the two package manifests package.json and package-lock.json, the panel route table apps/angular-ai-devtools/src/app/app.routes.ts and the budget constants of scripts/panel-bundle-budget.test.mjs, or the mutants that prove each criterion's check bites, which no route of any page produces: the gate's one driver returns an element's toolElements, drawnRect, descriptor and noDevContext, and none of the four can say whether a row's story imports the shipped component from its own source path, whether a story file declares its args and variants with their count, whether the Storybook configuration resolves exactly the five DS story files, which version the two manifests pin together, or what a mutant reddens, so a portal-backed row would name a driver that cannot carry the answer. The clause is answered rather than dodged: the evidence is the edge row(s) ${named} the intent itself assigns the criterion, each held by ${JSON.stringify(rows.map((row) => row.suite))} as the plan's own held-out mapping states, and the ${String(proofs.length)} test declaration citation(s) below name the file and the line that carry each part of them.`,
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
      edges: `read from the intent's own five-column edge-coverage table (${EDGE_COLUMNS.join(' | ')}) for the edge-to-criterion rows, and the edge-to-suite mapping read through scripts/verdict-claims-intent.mjs planEdgeMapping from the plan's ## Held-out checks rows of both forms this plan writes (the two-row table of E5 and E10 and the sixteen bullets of E1-E4, E6-E9 and E11-E18: ${String(heldOut.size)} row(s), ${String(heldOutRowsWritten(planSource))} written) rather than stated by this census: ${JSON.stringify(edges.map((edge) => `${edge.edge} -> ${edgeSuite(edge.edge)}`))}, so every criterion's claim cites every suite its own edges resolve to. The plan's ## Held-out checks and its ## Intent coverage table disagree at ${String(disagreements.length)} row(s) ${JSON.stringify(disagreements.map((one) => `${one.edge} is held by ${one.heldBy} and ${one.criterion} is assigned to ${one.assignedByCoverage.join('/') || 'no task'}`))}, recorded under evidence.plan.disagreements rather than refused, because the census scripts/navigation-blocking.test.mjs refuses to derive across the two tables and holds this record to the list`,
      citations: `every citation is a line this checkout carries at capture: ${String(claims.reduce((sum, claim) => sum + claim.citations.length, 0))} test-declaration citation(s) over ${JSON.stringify([...new Set(claims.flatMap((claim) => claim.citations.map((citation) => citation.suite)))])}, each opened at the line it states and each held to the test title that line declares, and ${String(edgeClaims.reduce((sum, claim) => sum + claim.citations.length, 0))} further line citation(s) over the ${String(edgeClaims.length)} edge claims, each opened and read back`,
    },
    ruling: {
      required: 0,
      notRequired: claims.length,
      why: [
        'No row is required, and the record therefore names no driver, no instance and no verdict path: scripts/overlay-verdict-claims.test.mjs refuses a list with no required row that names a driver, so naming one would be the opposite defect.',
        `The reason is not convenience. A required row must name the driver a control-ai-browsers run expression takes to the wave gate, and that driver must return the gate's four readings - toolElements, drawnRect, descriptor and noDevContext. Every fact the ${String(claims.length)} criteria this milestone declares is written about is a fact about the design system this milestone stories and the Storybook application that hosts them: the five shipped declarations and the five hand-authored .stories.ts files read as committed text through the pure readers scripts/ds-story-readers.mjs, the one Storybook configuration and the two package manifests read as text, the panel route table and budget constants, and the mutants that prove each criterion's check bites; none of them is an element's rect or a dev context, so naming a driver would make the gate return a page reading for a claim about the design-system stories.`,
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
// another milestone registers none of them: this file's derivation is `M078`'s, and running it against
// another milestone's intent, plan and record would report that milestone's facts under M078's proof
// table. Standing down rather than throwing at import is what keeps `npm test`'s
// `scripts/**/*.test.mjs` glob whole.
//
// The armed capture resolves its own milestone's archived intent and plan even on a later branch, so
// it re-captures `research/raw/m078-verdict-claims.json` from M078's own documents rather than the
// bound milestone's; it registers its suites on such a branch while the unarmed run stands down.

/**
 * Registers one suite of this census, and only on the branch this census is the census of. Called for
 * every `describe` in this file, so a stand-down registers nothing by construction rather than by a
 * guard repeated at each site.
 * @param {string} name @param {() => void} body @returns {void}
 */
function describeIfOwned(name, body) {
  if (!CENSUS_RUNS) return;
  describe(name, body);
}

/** The reason the stand-down names: the branch it read, and why this census cannot judge it. */
const STAND_DOWN_REASON = `${SUITE_REL} is ${OWN_MILESTONE}'s census and the bound branch names ${BOUND_MILESTONE}: this suite stands down rather than read ${BOUND_MILESTONE}'s record with ${OWN_MILESTONE}'s proof table, whose criteria, edges and citations are ${OWN_MILESTONE}'s own. Re-run it on the branch that binds ${OWN_MILESTONE}. An armed run of this suite on this branch re-captures ${OWN_MILESTONE}'s record from ${OWN_MILESTONE}'s own archived intent and plan.`;

if (!CENSUS_RUNS) {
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
      ['SC1', 'SC2', 'SC3', 'SC4', 'SC5'],
      'the intent declares five criteria, and every one of them is ruled',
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
      ],
      `the edge rows are E1 to E18, and they are ${JSON.stringify(edges.map((edge) => edge.edge))}`,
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
      "the plan's ## Held-out checks and its ## Intent coverage table agree on every edge at this head, so the record states evidence.plan.disagreements as the empty list this head derives",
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
      existsSync(absPath(`${RAW}/m078-ds-story-inputs.json`)),
      'the measurement record this milestone published is part of this tree',
    );
    console.log(
      `${MILESTONE}: held to ${shown(intentPath)} and ${shown(planPath)}; the measurement record ${RAW}/m078-ds-story-inputs.json is here`,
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
