// M080 T007 — the claims census: one claim per success criterion the intent declares, one claim per
// edge the intent's own five-column table binds, and every citation re-resolved on every run by
// opening the file it names and reading the line it states.
//
// The gate reads a claim list for every milestone (scripts/overlay-verdict-claims.test.mjs,
// scripts/guard-verdict-claims.test.mjs, scripts/navigation-blocking.test.mjs), and the census is per
// milestone. This suite is M080's census. Five rules, and none of them reads a fact the tree does not
// carry:
//
//   1. Each criterion, quoted. Every numbered criterion the milestone's own intent declares is ruled
//      exactly once, and its criterionText is the intent's own text, parsed with the routine
//      scripts/overlay-verdict-claims.test.mjs uses, so the quote is compared character for
//      character by the suites that read it as well as by this one. criterionCharacters states the
//      length quoted.
//   2. Each claim's edges, read from the intent. The five columns the owner's ruling makes
//      authoritative (Edge | Criterion | Category | Disposition | Detail) give each criterion the
//      edges it is held by, with the detail cell verbatim, the dismissed concurrency edge E14
//      included, its disposition cell as written.
//   3. Each claim's suite, read from the plan. This milestone's plan writes its ## Held-out checks as
//      a two-row table (E5 and E10) and eighteen bullets (E1-E4, E6-E9, E11-E20), naming the task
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
// milestone's task that changed a cited line re-captures research/raw/m080-verdict-claims.json from
// M080's own archived intent and plan, so M080_CAPTURE=1 on such a branch derives M080's documents
// and writes M080's record rather than reading the bound milestone's documents into it.
//
// The intent is asked of scripts/verdict-claims-intent.mjs, so the archive move is that resolver's
// decision and not a second one taken here.
//
// M080_CAPTURE=1 arms the one write. It re-derives, compares, and writes only when a value moved, so
// two armed runs leave the file byte-identical; a default run reads the file, asserts it is exactly
// what this head derives, and asserts its own bytes did not move:
//
//   M080_CAPTURE=1 node --test scripts/m080-verdict-claims.test.mjs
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
const SUITE_REL = 'scripts/m080-verdict-claims.test.mjs';
const RAW = 'research/raw';

/**
 * The first characters of a project-directory path, kept apart so this file names no such reference
 * and the archive-path census records none of its own here. It is used only to reach the state file.
 */
const DOTTED = '.' + 'project';

/** The milestone this census is the census of. A branch binding another milestone is refused. */
const OWN_MILESTONE = 'M080';

/**
 * The record this file writes, named as a literal as well as derived so the suites that subtract a
 * record its own census holds open find the exact spelling and the arm they read. The assertion in
 * derive keeps the two spellings one.
 */
const CLAIMS_REL = 'research/raw/m080-verdict-claims.json';
const CLAIMS_PATH = join(ROOT, ...CLAIMS_REL.split('/'));
const CLAIMS_NAMED = 'research/raw/m080-verdict-claims.json';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M080_CAPTURE';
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
 * The suites this milestone ships that a claim may cite: the showcase inventory suite T002 landed for
 * SC1, the showcase data suite T003 landed for SC2, the test-chain suite T004 landed for SC3, the
 * storybook suite T005 landed for SC4 and the panel-unchanged suite T006 landed for SC5. They are the
 * files this census may cite and the files the plan's held-out rows and bullets are held to, so a
 * claim cannot cite a suite this milestone did not land and a plan row cannot point outside them.
 */
const MILESTONE_SUITES = Object.freeze([
  'scripts/showcase-inventory.test.mjs',
  'scripts/showcase-data.test.mjs',
  'scripts/showcase-test-chain.test.mjs',
  'scripts/showcase-storybook.test.mjs',
  'scripts/showcase-panel-unchanged.test.mjs',
]);

/**
 * How many test declarations each cited suite carries at this head: sixteen for the showcase
 * inventory suite T002 landed, eleven for the showcase data suite T003 landed, fourteen for the
 * test-chain suite T004 landed, six for the storybook suite T005 landed and fourteen for the
 * panel-unchanged suite T006 landed. Pinned so a suite that is emptied or truncated reddens here
 * instead of passing vacuously.
 */
const SUITE_DECLARATIONS = Object.freeze({
  'scripts/showcase-inventory.test.mjs': 16,
  'scripts/showcase-data.test.mjs': 11,
  'scripts/showcase-test-chain.test.mjs': 14,
  'scripts/showcase-storybook.test.mjs': 6,
  'scripts/showcase-panel-unchanged.test.mjs': 14,
});

/**
 * What proves each criterion, in the order a reader should read it. Every entry is a test declaration:
 * the census suites hold a record to a title its suite declares, so the citation carries the title and
 * the line, and this suite refuses a line that is not the line declaring it. The first citation is the
 * one the row's suite and test fields name. Which suites a criterion *must* cite is not decided here:
 * derive reads the plan's held-out mapping and requires every suite an edge of the criterion resolves
 * to, so the plan is the statement and this table is the evidence beside it.
 */
const PROOFS = Object.freeze({
  SC1: Object.freeze([
    {
      suite: 'scripts/showcase-inventory.test.mjs',
      test: 'the one declaration carries exactly six rows: the six measured explainer surfaces, in their measured order, and no seventh',
      line: 908,
      lineText:
        "test('the one declaration carries exactly six rows: the six measured explainer surfaces, in their measured order, and no seventh', (t) => {",
      holds:
        'the one declaration carries exactly the six measured explainer surfaces in measured order and no seventh row',
    },
    {
      suite: 'scripts/showcase-inventory.test.mjs',
      test: 'each story exists, imports the shipped component from its row source path verbatim and names it as its default export component',
      line: 954,
      lineText:
        "test('each story exists, imports the shipped component from its row source path verbatim and names it as its default export component', (t) => {",
      holds:
        'each story exists, imports the shipped component from its row source path verbatim and names it as its default export component',
    },
    {
      suite: 'scripts/showcase-inventory.test.mjs',
      test: 'E3: an absent story file or a story naming no component reddens naming the surface and the file, never passing vacuously',
      line: 1119,
      lineText:
        "test('E3: an absent story file or a story naming no component reddens naming the surface and the file, never passing vacuously', (t) => {",
      holds:
        'an absent story file or a story naming no component reddens naming the surface and the file, never passing vacuously',
    },
    {
      suite: 'scripts/showcase-inventory.test.mjs',
      test: 'E4: surface names, component classes, selectors, source paths and story paths are compared as exact code points, and a trimmed, folded or normalised value reddens naming the field and both values',
      line: 1177,
      lineText:
        "test('E4: surface names, component classes, selectors, source paths and story paths are compared as exact code points, and a trimmed, folded or normalised value reddens naming the field and both values', (t) => {",
      holds:
        'surface names, component classes, selectors, source paths and story paths are compared as exact code points with no trimming, folding or normalisation',
    },
    {
      suite: 'scripts/showcase-inventory.test.mjs',
      test: 'E5 (held out): every row is answered from the declaration, a second copy of the row list reddens naming both files, and a declaration carrying zero rows reddens naming the emptiness',
      line: 1229,
      lineText:
        "test('E5 (held out): every row is answered from the declaration, a second copy of the row list reddens naming both files, and a declaration carrying zero rows reddens naming the emptiness', (t) => {",
      holds:
        'the held-out E5 proof: every row is answered from the declaration, a second copy of the row list reddens naming both files and zero rows reddens naming the emptiness',
    },
    {
      suite: 'scripts/showcase-inventory.test.mjs',
      test: 'a seventh row added (story-explain, a panel-demo surface or a material aria component) reddens naming the row added',
      line: 1304,
      lineText:
        "test('a seventh row added (story-explain, a panel-demo surface or a material aria component) reddens naming the row added', (t) => {",
      holds:
        'a seventh row added as story-explain, a panel-demo surface or a material aria component reddens naming the row added',
    },
  ]),
  SC2: Object.freeze([
    {
      suite: 'scripts/showcase-data.test.mjs',
      test: 'the surface suite records the named answer and per-surface facts each showcase story must carry',
      line: 1058,
      lineText:
        "test('the surface suite records the named answer and per-surface facts each showcase story must carry', (t) => {",
      holds:
        'the surface suite records the named answer and the per-surface facts each showcase story must carry',
    },
    {
      suite: 'scripts/showcase-data.test.mjs',
      test: 'each showcase story declares the recorded answer and its own surface recorded fact, value for value, in the suite own surface order',
      line: 1171,
      lineText:
        "test('each showcase story declares the recorded answer and its own surface recorded fact, value for value, in the suite own surface order', (t) => {",
      holds:
        'each showcase story declares the recorded answer and its own surface recorded fact, value for value, in the suite own surface order',
    },
    {
      suite: 'scripts/showcase-data.test.mjs',
      test: 'E6: a story that inlines different data reddens naming both the story and the recorded fact it changed',
      line: 1206,
      lineText:
        "test('E6: a story that inlines different data reddens naming both the story and the recorded fact it changed', (t) => {",
      holds:
        'a story that inlines different data reddens naming both the story and the recorded fact it changed',
    },
    {
      suite: 'scripts/showcase-data.test.mjs',
      test: 'E7: a fact borrowed from another surface, from FACTS or from a markups record reddens naming the story and the surface whose fact it borrowed',
      line: 1333,
      lineText:
        "test('E7: a fact borrowed from another surface, from FACTS or from a markups record reddens naming the story and the surface whose fact it borrowed', (t) => {",
      holds:
        'a fact borrowed from another surface, from FACTS or from a markups record reddens naming the story and the surface whose fact it borrowed',
    },
    {
      suite: 'scripts/showcase-data.test.mjs',
      test: 'E8: a story with no declared data, an empty data object or a missing fact reddens naming the story and the missing fact',
      line: 1450,
      lineText:
        "test('E8: a story with no declared data, an empty data object or a missing fact reddens naming the story and the missing fact', (t) => {",
      holds:
        'a story with no declared data, an empty data object or a missing fact reddens naming the story and the missing fact',
    },
    {
      suite: 'scripts/showcase-data.test.mjs',
      test: 'E9: a trimmed, folded, normalised, HTML-interpreted or coerced value reddens naming the field and both values',
      line: 1647,
      lineText:
        "test('E9: a trimmed, folded, normalised, HTML-interpreted or coerced value reddens naming the field and both values', (t) => {",
      holds:
        'a trimmed, folded, normalised, HTML-interpreted or coerced value reddens naming the field and both values',
    },
    {
      suite: 'scripts/showcase-data.test.mjs',
      test: 'E10 (held-out): two readings of the declaration, the six story texts and the suite text answer deep-equal rows and facts in the same order and write nothing into what they are handed',
      line: 1932,
      lineText:
        "test('E10 (held-out): two readings of the declaration, the six story texts and the suite text answer deep-equal rows and facts in the same order and write nothing into what they are handed', (t) => {",
      holds:
        'the held-out E10 proof: two readings answer deep-equal rows and facts in the same order and write nothing into the texts they are handed',
    },
  ]),
  SC3: Object.freeze([
    {
      suite: 'scripts/showcase-test-chain.test.mjs',
      test: 'the test chain enumerates its five stages and six globs, reads the panel test target include and exclude, and states the six showcase story files every glob was applied to',
      line: 1183,
      lineText:
        "test('the test chain enumerates its five stages and six globs, reads the panel test target include and exclude, and states the six showcase story files every glob was applied to', (t) => {",
      holds:
        'the test chain enumerates its five stages and six globs, reads the panel test target include and exclude, and states the six showcase story files every glob was applied to',
    },
    {
      suite: 'scripts/showcase-test-chain.test.mjs',
      test: 'no chain glob matches a showcase story: every glob applied to every story path yields zero matches and the .stories.ts suffix is matched by none of them (E12)',
      line: 1230,
      lineText:
        "test('no chain glob matches a showcase story: every glob applied to every story path yields zero matches and the .stories.ts suffix is matched by none of them (E12)', (t) => {",
      holds:
        'no chain glob matches a showcase story: every glob applied to every story path yields zero matches',
    },
    {
      suite: 'scripts/showcase-test-chain.test.mjs',
      test: 'no npm script or configuration names a Storybook runner or addon, and no test:stories script exists (E11, E13)',
      line: 1266,
      lineText:
        "test('no npm script or configuration names a Storybook runner or addon, and no test:stories script exists (E11, E13)', (t) => {",
      holds:
        'no npm script or configuration names a Storybook runner or addon, and no test:stories script exists',
    },
    {
      suite: 'scripts/showcase-test-chain.test.mjs',
      test: 'E12: a showcase story named *.spec.ts under the panel app and one under src each redden naming the file and the glob that matched it',
      line: 1437,
      lineText:
        "test('E12: a showcase story named *.spec.ts under the panel app and one under src each redden naming the file and the glob that matched it', (t) => {",
      holds:
        'a showcase story named *.spec.ts under the panel app and one under src each redden naming the file and the glob that matched it',
    },
    {
      suite: 'scripts/showcase-test-chain.test.mjs',
      test: 'E13: a chain whose stage list or glob list cannot be read, or that carries no readable test stage, is refused naming the missing text',
      line: 1478,
      lineText:
        "test('E13: a chain whose stage list or glob list cannot be read, or that carries no readable test stage, is refused naming the missing text', (t) => {",
      holds:
        'a chain whose stage list or glob list cannot be read, or that carries no readable test stage, is refused naming the missing text',
    },
    {
      suite: 'scripts/showcase-test-chain.test.mjs',
      test: 'E14: the configuration, manifests and stories are static committed text read synchronously with no addon-vitest stage, watcher or port, and no test title or assertion claims a live surface',
      line: 1671,
      lineText:
        "test('E14: the configuration, manifests and stories are static committed text read synchronously with no addon-vitest stage, watcher or port, and no test title or assertion claims a live surface', (t) => {",
      holds:
        'E14 is static committed text read synchronously with no addon-vitest stage, watcher or port, and no test title claims a live surface',
    },
  ]),
  SC4: Object.freeze([
    {
      suite: 'scripts/showcase-storybook.test.mjs',
      test: 'SC4: the one Storybook configuration hosts exactly eleven story files — the five DS_COMPONENTS stories and the six SHOWCASE_SURFACES stories — and nothing else (E13, E14, E15)',
      line: 656,
      lineText:
        "test('SC4: the one Storybook configuration hosts exactly eleven story files — the five DS_COMPONENTS stories and the six SHOWCASE_SURFACES stories — and nothing else (E13, E14, E15)', (t) => {",
      holds:
        'the one Storybook configuration hosts exactly eleven story files: the five DS_COMPONENTS stories and the six SHOWCASE_SURFACES stories and nothing else',
    },
    {
      suite: 'scripts/showcase-storybook.test.mjs',
      test: 'SC4 mutants: a second glob and a second .storybook directory each redden naming the glob, file or path (E15)',
      line: 709,
      lineText:
        "test('SC4 mutants: a second glob and a second .storybook directory each redden naming the glob, file or path (E15)', () => {",
      holds:
        'a second glob and a second .storybook directory each redden naming the glob, file or path',
    },
    {
      suite: 'scripts/showcase-storybook.test.mjs',
      test: 'SC4 mutants: a glob at a directory holding no stories, a match omitting a showcase or DS story and a match including a file outside the eleven each redden naming the glob and the file (E15)',
      line: 765,
      lineText:
        "test('SC4 mutants: a glob at a directory holding no stories, a match omitting a showcase or DS story and a match including a file outside the eleven each redden naming the glob and the file (E15)', () => {",
      holds:
        'a glob at a directory holding no stories, a match omitting a story and a match including a file outside the eleven each redden naming the glob and the file',
    },
    {
      suite: 'scripts/showcase-storybook.test.mjs',
      test: 'SC4 mutants: a framework or addon key, an unshipped stylesheet, a second stylesheet and one pin manifest edited without the other each redden naming what they changed (E14, E17)',
      line: 863,
      lineText:
        "test('SC4 mutants: a framework or addon key, an unshipped stylesheet, a second stylesheet and one pin manifest edited without the other each redden naming what they changed (E14, E17)', () => {",
      holds:
        'a framework or addon key, an unshipped stylesheet, a second stylesheet and one pin manifest edited without the other each redden naming what they changed',
    },
    {
      suite: 'scripts/showcase-storybook.test.mjs',
      test: 'SC4 mutants: a sixth DS row naming a showcase story, an installed Storybook package, an absent or empty configuration and every comment-only search space each redden naming the path, row or file (E15, E17)',
      line: 975,
      lineText:
        "test('SC4 mutants: a sixth DS row naming a showcase story, an installed Storybook package, an absent or empty configuration and every comment-only search space each redden naming the path, row or file (E15, E17)', () => {",
      holds:
        'a sixth DS row naming a showcase story, an installed Storybook package, an absent or empty configuration and every comment-only search space each redden naming the path, row or file',
    },
  ]),
  SC5: Object.freeze([
    {
      suite: 'scripts/showcase-panel-unchanged.test.mjs',
      test: 'SC5/E18: the panel counts — PANEL_SURFACES, written routes, LOADERS keys, ordered paths, digest rows and the copy record — are unchanged',
      line: 1945,
      lineText:
        "test('SC5/E18: the panel counts — PANEL_SURFACES, written routes, LOADERS keys, ordered paths, digest rows and the copy record — are unchanged', (t) => {",
      holds:
        'the panel counts — PANEL_SURFACES, written routes, LOADERS keys, ordered paths, digest rows and the copy record — are unchanged',
    },
    {
      suite: 'scripts/showcase-panel-unchanged.test.mjs',
      test: 'SC5/E19: every showcase story is a .stories.ts file outside the panel-*.ts glob and imported by no panel entry, and both tsconfig scopes type-check it',
      line: 1971,
      lineText:
        "test('SC5/E19: every showcase story is a .stories.ts file outside the panel-*.ts glob and imported by no panel entry, and both tsconfig scopes type-check it', (t) => {",
      holds:
        'every showcase story is a .stories.ts file outside the panel-*.ts glob and imported by no panel entry, and both tsconfig scopes type-check it',
    },
    {
      suite: 'scripts/showcase-panel-unchanged.test.mjs',
      test: 'SC5/E19: the budget constants stay 520kb/1mb, 535.44 kB and the declared M079 move at its ceiling, with the measured total inside it',
      line: 1997,
      lineText:
        "test('SC5/E19: the budget constants stay 520kb/1mb, 535.44 kB and the declared M079 move at its ceiling, with the measured total inside it', (t) => {",
      holds:
        'the budget constants stay 520kb/1mb, 535.44 kB and the declared M079 move at its ceiling, with the measured total inside it',
    },
    {
      suite: 'scripts/showcase-panel-unchanged.test.mjs',
      test: 'SC5/E20: the surface sources, the prompt-capability files, the extension reading and the fixture tree hash to the baseline, and the record discipline holds',
      line: 2021,
      lineText:
        "test('SC5/E20: the surface sources, the prompt-capability files, the extension reading and the fixture tree hash to the baseline, and the record discipline holds', (t) => {",
      holds:
        'the surface sources, the prompt-capability files, the extension reading and the fixture tree hash to the baseline, and the record discipline holds',
    },
    {
      suite: 'scripts/showcase-panel-unchanged.test.mjs',
      test: 'SC5/E20: the DevTools panel limit is read and no suite title claims a panel drive, a Storybook server start, a browser render or a capture',
      line: 2050,
      lineText:
        "test('SC5/E20: the DevTools panel limit is read and no suite title claims a panel drive, a Storybook server start, a browser render or a capture', (t) => {",
      holds:
        'the DevTools panel limit is read and no suite title claims a panel drive, a Storybook server start, a browser render or a capture',
    },
    {
      suite: 'scripts/showcase-panel-unchanged.test.mjs',
      test: 'SC5 determinism: two readings answer deep-equal and write nothing into the inputs they are handed',
      line: 2068,
      lineText:
        "test('SC5 determinism: two readings answer deep-equal and write nothing into the inputs they are handed', () => {",
      holds:
        'two readings answer deep-equal and write nothing into the inputs they are handed',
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
      'The six-surface inventory boundary is the six measured explainer surfaces — n1-update-cause, n2-signal-provenance, n3-di-doctor, error-explainer, interop and stale-view — and nothing else: the declaration carries exactly six rows in measured order and no seventh, and a seventh row added as story-explain or a panel-demo surface, or a row removed, reddens naming the row added, the surface and its selector.',
    test: 'the one declaration carries exactly six rows: the six measured explainer surfaces, in their measured order, and no seventh',
    citations: [
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 908,
        lineText:
          "test('the one declaration carries exactly six rows: the six measured explainer surfaces, in their measured order, and no seventh', (t) => {",
        holds:
          'the test holding SHOWCASE_SURFACES to exactly the six measured explainer surfaces in measured order and no seventh row',
      },
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 1304,
        lineText:
          "test('a seventh row added (story-explain, a panel-demo surface or a material aria component) reddens naming the row added', (t) => {",
        holds:
          'the named mutant adding a seventh row as story-explain, a panel-demo surface or a material aria component reddens naming the row added',
      },
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 1369,
        lineText:
          "test('a row removed or one of its fields emptied reddens naming the surface, its selector and the row it moved', (t) => {",
        holds:
          'the named mutant removing a row or emptying one of its fields reddens naming the surface, its selector and the row it moved',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 33,
        lineText:
          'export const SHOWCASE_SURFACES: readonly ShowcaseSurfaceRow[] = [',
        holds:
          'SHOWCASE_SURFACES is declared as the one row list the suites read',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 35,
        lineText: "    surface: 'n1-update-cause',",
        holds: 'the first row names the n1-update-cause surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 42,
        lineText: "    surface: 'n2-signal-provenance',",
        holds: 'the second row names the n2-signal-provenance surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 51,
        lineText: "    surface: 'n3-di-doctor',",
        holds: 'the third row names the n3-di-doctor surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 58,
        lineText: "    surface: 'error-explainer',",
        holds: 'the fourth row names the error-explainer surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 65,
        lineText: "    surface: 'interop',",
        holds: 'the fifth row names the interop surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 72,
        lineText: "    surface: 'stale-view',",
        holds: 'the sixth row names the stale-view surface',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-inventory.test.mjs',
    ],
  },
  E2: {
    claim:
      "A showcase story imports the shipped component from its row's own source path verbatim and names it as its default export component: a story pointed at a neighbouring component, a re-export or a copy, or declaring a component copy inside the story, reddens naming the story file, the path it imported and the path the row declares.",
    test: 'each story exists, imports the shipped component from its row source path verbatim and names it as its default export component',
    citations: [
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 954,
        lineText:
          "test('each story exists, imports the shipped component from its row source path verbatim and names it as its default export component', (t) => {",
        holds:
          'the test holding each story to the row source path import and the default export component',
      },
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 1021,
        lineText:
          "test('E1: a story pointed at a copy, a re-export or a neighbouring component reddens naming the story file, the path it imported and the path the row declares', (t) => {",
        holds:
          'the named mutant pointing a story at a copy, a re-export or a neighbouring component reddens naming the story and both paths',
      },
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 1086,
        lineText:
          "test('E2: a component copy declared inside a story reddens naming the surface, its selector and the file', (t) => {",
        holds:
          'the named mutant declaring a component copy inside a story reddens naming the surface, its selector and the file',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 38,
        lineText:
          "    source: 'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts',",
        holds: 'the n1 row names the shipped component source path',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 39,
        lineText:
          "    story: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',",
        holds: 'the n1 row names the showcase story file path',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
        line: 7,
        lineText:
          "import { N1UpdateCauseComponent } from '../app/n1-update-cause.component';",
        holds:
          'the n1 story imports the shipped component from the row source path',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n2-signal-provenance.stories.ts',
        line: 7,
        lineText:
          "import { N2SignalProvenanceComponent } from '../app/n2-signal-provenance.component';",
        holds:
          'the n2 story imports the shipped component from the row source path',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts',
        line: 7,
        lineText:
          "import { N3DiDoctorComponent } from '../app/n3-di-doctor.component';",
        holds:
          'the n3 story imports the shipped component from the row source path',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts',
        line: 7,
        lineText:
          "import { ErrorExplainerComponent } from '../app/error-explainer.component';",
        holds:
          'the error-explainer story imports the shipped component from the row source path',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/interop.stories.ts',
        line: 7,
        lineText:
          "import { InteropComponent } from '../app/interop.component';",
        holds:
          'the interop story imports the shipped component from the row source path',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/stale-view.stories.ts',
        line: 7,
        lineText:
          "import { StaleViewComponent } from '../app/stale-view.component';",
        holds:
          'the stale-view story imports the shipped component from the row source path',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-inventory.test.mjs',
    ],
  },
  E3: {
    claim:
      'An inventory row whose story file is absent, or a story file whose default export names no component, reddens naming the surface and the file rather than passing vacuously; an absent story is a failure and never a vacuous pass.',
    test: 'E3: an absent story file or a story naming no component reddens naming the surface and the file, never passing vacuously',
    citations: [
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 1119,
        lineText:
          "test('E3: an absent story file or a story naming no component reddens naming the surface and the file, never passing vacuously', (t) => {",
        holds:
          'the test holding an absent story file or a story naming no component to a redden naming the surface and the file',
      },
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 954,
        lineText:
          "test('each story exists, imports the shipped component from its row source path verbatim and names it as its default export component', (t) => {",
        holds:
          'the control test holding every present story to its shipped component and default export component',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 39,
        lineText:
          "    story: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',",
        holds:
          'the n1 row names the story path whose absence the suite refuses',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
        line: 9,
        lineText: 'export default {',
        holds: 'the n1 story declares its default export',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
        line: 11,
        lineText: '  component: N1UpdateCauseComponent,',
        holds: 'the n1 default export names its shipped component',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts',
        line: 9,
        lineText: 'export default {',
        holds: 'the error-explainer story declares its default export',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts',
        line: 11,
        lineText: '  component: ErrorExplainerComponent,',
        holds: 'the error-explainer default export names its shipped component',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-inventory.test.mjs',
    ],
  },
  E4: {
    claim:
      'Surface names, component class names, selectors, source paths and story paths are reported as the exact code points the declaration and the files carry — no trimming, case folding, Unicode normalisation, HTML interpretation or coercion — so a selector such as app-n1-update-cause and a path stay verbatim, and a trimmed, folded or normalised value reddens naming the field and both values.',
    test: 'E4: surface names, component classes, selectors, source paths and story paths are compared as exact code points, and a trimmed, folded or normalised value reddens naming the field and both values',
    citations: [
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 1177,
        lineText:
          "test('E4: surface names, component classes, selectors, source paths and story paths are compared as exact code points, and a trimmed, folded or normalised value reddens naming the field and both values', (t) => {",
        holds:
          'the test comparing surface names, component classes, selectors, source paths and story paths as exact code points and refusing trimmed, folded or normalised values',
      },
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 1498,
        lineText:
          "test('an empty or comment-only search space is refused by name, by the readers this suite imports', (t) => {",
        holds:
          'the test refusing an empty or comment-only search space by name through the pure readers',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 37,
        lineText: "    selector: 'app-n1-update-cause',",
        holds: 'the n1 row carries its selector app-n1-update-cause verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 44,
        lineText: "    selector: 'app-n2-signal-provenance',",
        holds:
          'the n2 row carries its selector app-n2-signal-provenance verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 53,
        lineText: "    selector: 'app-n3-di-doctor',",
        holds: 'the n3 row carries its selector app-n3-di-doctor verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 60,
        lineText: "    selector: 'app-error-explainer',",
        holds:
          'the error-explainer row carries its selector app-error-explainer verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 67,
        lineText: "    selector: 'app-interop',",
        holds: 'the interop row carries its selector app-interop verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 74,
        lineText: "    selector: 'app-stale-view',",
        holds:
          'the stale-view row carries its selector app-stale-view verbatim',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-inventory.test.mjs',
    ],
  },
  E5: {
    claim:
      'The six-row declaration is the one place the rows live: the suite answers every row from the declaration and spells none of them itself, so a second copy of the row list under apps or scripts reddens naming both files, and a declaration carrying zero rows reddens naming the emptiness instead of agreeing with it.',
    test: 'E5 (held out): every row is answered from the declaration, a second copy of the row list reddens naming both files, and a declaration carrying zero rows reddens naming the emptiness',
    citations: [
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 1229,
        lineText:
          "test('E5 (held out): every row is answered from the declaration, a second copy of the row list reddens naming both files, and a declaration carrying zero rows reddens naming the emptiness', (t) => {",
        holds:
          'the held-out E5 test proving every row is answered from the declaration, a second row list reddens naming both files and zero rows reddens naming the emptiness',
      },
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 908,
        lineText:
          "test('the one declaration carries exactly six rows: the six measured explainer surfaces, in their measured order, and no seventh', (t) => {",
        holds:
          'the test answering the six rows from the one declaration and spelling none of them itself',
      },
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 1498,
        lineText:
          "test('an empty or comment-only search space is refused by name, by the readers this suite imports', (t) => {",
        holds:
          'the test refusing an empty or comment-only search space by name rather than agreeing with it',
      },
      {
        file: 'scripts/showcase-inventory.test.mjs',
        line: 1541,
        lineText:
          "test('every real file this suite read is byte-identical by sha256 at the end', (t) => {",
        holds:
          'the test proving every real file the suite read byte-identical by sha256 at the end',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 33,
        lineText:
          'export const SHOWCASE_SURFACES: readonly ShowcaseSurfaceRow[] = [',
        holds:
          'SHOWCASE_SURFACES is the one declaration the rows are answered from',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-inventory.test.mjs',
    ],
  },
  E6: {
    claim:
      "Each showcase story's declared data equals the recorded fact its own surface's suite drives — the AppCounter cycle for n1-update-cause and n2-signal-provenance, the CartComponent DI path for n3-di-doctor, the captured NG0100 error for error-explainer, the node-1/toSignal.source graph for interop, the cart/total finding for stale-view and the answer 'The answer the record was taken with.' on every surface — and a story inlining different data reddens naming both the story and the recorded fact it changed.",
    test: 'each showcase story declares the recorded answer and its own surface recorded fact, value for value, in the suite own surface order',
    citations: [
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1171,
        lineText:
          "test('each showcase story declares the recorded answer and its own surface recorded fact, value for value, in the suite own surface order', (t) => {",
        holds:
          'the test holding each showcase story to the recorded answer and its own surface recorded fact value for value',
      },
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1058,
        lineText:
          "test('the surface suite records the named answer and per-surface facts each showcase story must carry', (t) => {",
        holds:
          'the test reading the recorded answer and the per-surface facts from the surface suite own text',
      },
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1206,
        lineText:
          "test('E6: a story that inlines different data reddens naming both the story and the recorded fact it changed', (t) => {",
        holds:
          'the named mutant inlining different data reddens naming both the story and the recorded fact it changed',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
        line: 166,
        lineText: "const ANSWER = 'The answer the record was taken with.';",
        holds:
          'the surface suite records the answer every surface is driven with',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
        line: 13,
        lineText: "    answer: 'The answer the record was taken with.',",
        holds: 'the n1 story declares the recorded answer',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
        line: 14,
        lineText: '    cycle: {',
        holds: 'the n1 story declares the recorded AppCounter cycle',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
        line: 20,
        lineText: "          componentName: 'AppCounter',",
        holds: 'the recorded cycle names the AppCounter component check',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
        line: 30,
        lineText: "          changedNodeIds: ['2'],",
        holds: 'the recorded cycle carries changedNodeIds [2]',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n2-signal-provenance.stories.ts',
        line: 13,
        lineText: "    answer: 'The answer the record was taken with.',",
        holds: 'the n2 story declares the recorded answer',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n2-signal-provenance.stories.ts',
        line: 14,
        lineText: '    cycle: {',
        holds: 'the n2 story declares the recorded AppCounter cycle',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts',
        line: 15,
        lineText: "      component: 'CartComponent',",
        holds: 'the n3 story declares the CartComponent DI path',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts',
        line: 21,
        lineText:
          "            { token: 'CartService', isViewProvider: false, provider: null },",
        holds: 'the recorded DI path names the CartService provider',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts',
        line: 30,
        lineText: '      available: true,',
        holds: 'the recorded DI path is available',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts',
        line: 15,
        lineText: "      code: 'NG0100',",
        holds: 'the error-explainer story declares the recorded NG0100 error',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts',
        line: 16,
        lineText: "      message: 'expression changed after it was checked',",
        holds: 'the recorded error carries its message',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/interop.stories.ts',
        line: 15,
        lineText: "      nodes: [{ id: 'node-1', label: 'toSignal.source' }],",
        holds:
          'the interop story declares the recorded node-1 toSignal.source graph',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/interop.stories.ts',
        line: 16,
        lineText: '      edges: [],',
        holds: 'the recorded graph carries no edge',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/stale-view.stories.ts',
        line: 15,
        lineText: "      nodeLabel: 'cart',",
        holds:
          'the stale-view story declares the recorded cart nodeLabel finding',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/stale-view.stories.ts',
        line: 16,
        lineText: "      field: 'total',",
        holds: 'the recorded finding names the total field',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/stale-view.stories.ts',
        line: 18,
        lineText: "      pattern: 'direct write in subscribe callback',",
        holds:
          'the recorded finding carries the direct write in subscribe callback pattern',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-data.test.mjs',
    ],
  },
  E7: {
    claim:
      "A story's data comes from its own surface's suite and not from a neighbour: a fact borrowed from another surface's suite, from panel-demo.ts FACTS (which carries no key for any of the six) or from a record holding markups reddens naming both the story and the surface whose fact it borrowed.",
    test: 'E7: a fact borrowed from another surface, from FACTS or from a markups record reddens naming the story and the surface whose fact it borrowed',
    citations: [
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1333,
        lineText:
          "test('E7: a fact borrowed from another surface, from FACTS or from a markups record reddens naming the story and the surface whose fact it borrowed', (t) => {",
        holds:
          'the named mutant borrowing a fact from another surface suite, from FACTS or from a markups record reddens naming the story and the surface whose fact it borrowed',
      },
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1058,
        lineText:
          "test('the surface suite records the named answer and per-surface facts each showcase story must carry', (t) => {",
        holds:
          'the test resolving each recorded fact from the surface suite that drives that surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.ts',
        line: 81,
        lineText: 'export const FACTS: Record<string, unknown> = {',
        holds:
          'panel-demo.ts exports FACTS as the map that carries no key for any of the six surfaces',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
        line: 185,
        lineText: 'const SURFACES: readonly SurfaceSpec[] = [',
        holds: 'the one six-surface suite declares its SURFACES table',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
        line: 187,
        lineText: "    surface: 'n1-update-cause',",
        holds: 'the SURFACES table names the n1-update-cause surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
        line: 193,
        lineText: "    surface: 'n2-signal-provenance',",
        holds: 'the SURFACES table names the n2-signal-provenance surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
        line: 199,
        lineText: "    surface: 'n3-di-doctor',",
        holds: 'the SURFACES table names the n3-di-doctor surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
        line: 205,
        lineText: "    surface: 'error-explainer',",
        holds: 'the SURFACES table names the error-explainer surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
        line: 211,
        lineText: "    surface: 'interop',",
        holds: 'the SURFACES table names the interop surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
        line: 217,
        lineText: "    surface: 'stale-view',",
        holds: 'the SURFACES table names the stale-view surface',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-data.test.mjs',
    ],
  },
  E8: {
    claim:
      'A story with no declared data, an empty data object or a fact no surface suite records reddens naming the story and the missing fact; a surface suite whose recorded fact cannot be found is refused by name rather than compared against an empty string.',
    test: 'E8: a story with no declared data, an empty data object or a missing fact reddens naming the story and the missing fact',
    citations: [
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1450,
        lineText:
          "test('E8: a story with no declared data, an empty data object or a missing fact reddens naming the story and the missing fact', (t) => {",
        holds:
          'the named mutant with no declared data, an empty data object or a missing fact reddens naming the story and the missing fact',
      },
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1557,
        lineText:
          "test('E8: a surface suite whose recorded fact cannot be found is refused by name rather than compared against an empty string', (t) => {",
        holds:
          'the test refusing a surface suite whose recorded fact cannot be found by name rather than comparing against an empty string',
      },
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 2075,
        lineText:
          "test('every empty or comment-only search space is refused by name, and the suite imports the pure readers', (t) => {",
        holds:
          'the test refusing every empty or comment-only search space by name through the pure readers',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
        line: 12,
        lineText: '  args: {',
        holds: 'the n1 story declares its args data object',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
        line: 13,
        lineText: "    answer: 'The answer the record was taken with.',",
        holds:
          'the n1 story declares the recorded answer so the data object is not empty',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
        line: 166,
        lineText: "const ANSWER = 'The answer the record was taken with.';",
        holds: 'the surface suite records the answer the stories must declare',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-data.test.mjs',
    ],
  },
  E9: {
    claim:
      "Story data and the recorded fact are compared as exact code points and reported verbatim — quotes, whitespace, markup, non-ASCII and punctuation stay as written — so NG0100, toSignal.source, AppCounter and 'The answer the record was taken with.' match only on exact equality and no trimming, case folding, normalisation or HTML interpretation is applied; a near-miss that only a loosened comparison would accept reddens naming the field and both values.",
    test: 'E9: a trimmed, folded, normalised, HTML-interpreted or coerced value reddens naming the field and both values',
    citations: [
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1647,
        lineText:
          "test('E9: a trimmed, folded, normalised, HTML-interpreted or coerced value reddens naming the field and both values', (t) => {",
        holds:
          'the named mutant trimming, folding, normalising, HTML-interpreting or coercing a value reddens naming the field and both values',
      },
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1831,
        lineText:
          "test('E9: the exact comparison is what refuses each near-miss: a comparison that trims, folds, normalises, interprets HTML or coerces accepts it', (t) => {",
        holds:
          'the test proving the exact comparison refuses each near-miss that a loosened comparator would accept',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
        line: 166,
        lineText: "const ANSWER = 'The answer the record was taken with.';",
        holds:
          'the recorded answer carries its exact code points including the trailing period',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
        line: 13,
        lineText: "    answer: 'The answer the record was taken with.',",
        holds: 'the n1 story declares the recorded answer verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts',
        line: 15,
        lineText: "      code: 'NG0100',",
        holds: 'the error-explainer story declares the NG0100 code verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/interop.stories.ts',
        line: 15,
        lineText: "      nodes: [{ id: 'node-1', label: 'toSignal.source' }],",
        holds: 'the interop story declares the toSignal.source label verbatim',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-data.test.mjs',
    ],
  },
  E10: {
    claim:
      'Reading the declaration, the six showcase story texts and the surface own suite text twice answers deep-equal rows and facts in the same order, and the reading writes nothing into the declaration, the story texts, the suite text or the row objects it is handed; a mutant reader that reorders its answer on the second reading or mutates its inputs reddens naming the field and the second reading.',
    test: 'E10 (held-out): two readings of the declaration, the six story texts and the suite text answer deep-equal rows and facts in the same order and write nothing into what they are handed',
    citations: [
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1932,
        lineText:
          "test('E10 (held-out): two readings of the declaration, the six story texts and the suite text answer deep-equal rows and facts in the same order and write nothing into what they are handed', (t) => {",
        holds:
          'the held-out E10 test proving two readings answer deep-equal rows and facts in the same order and write nothing into what they are handed',
      },
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 2143,
        lineText:
          "test('every real file this suite read is byte-identical by sha256 at the end', (t) => {",
        holds:
          'the test proving every real file the suite read byte-identical by sha256 at the end',
      },
      {
        file: 'scripts/showcase-data.test.mjs',
        line: 1058,
        lineText:
          "test('the surface suite records the named answer and per-surface facts each showcase story must carry', (t) => {",
        holds:
          'the test reading the surface suite recorded facts through the pure readers',
      },
      {
        file: 'scripts/showcase-stories-readers.mjs',
        line: 1,
        lineText:
          '// M080 T001 — the one pure text-reading module every later showcase-stories suite imports.',
        holds:
          'the pure readers module every showcase-stories suite reads is declared here',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 33,
        lineText:
          'export const SHOWCASE_SURFACES: readonly ShowcaseSurfaceRow[] = [',
        holds: 'the one showcase declaration the reading answers rows from',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-data.test.mjs',
    ],
  },
  E11: {
    claim:
      "The stage boundary is package.json's scripts.test and every stage it calls plus the panel test target's include and exclude: the chain enumerates its five stages and six globs and states the six showcase story files every glob was applied to, and a Storybook test runner, a test:stories script or a panel test option wiring a runner reddens naming the stage, script or target option it added.",
    test: 'the test chain enumerates its five stages and six globs, reads the panel test target include and exclude, and states the six showcase story files every glob was applied to',
    citations: [
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1183,
        lineText:
          "test('the test chain enumerates its five stages and six globs, reads the panel test target include and exclude, and states the six showcase story files every glob was applied to', (t) => {",
        holds:
          'the test enumerating the five stages, six globs, panel test target include and exclude, and the six story files every glob was applied to',
      },
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1266,
        lineText:
          "test('no npm script or configuration names a Storybook runner or addon, and no test:stories script exists (E11, E13)', (t) => {",
        holds:
          'the test holding that no npm script or configuration names a Storybook runner or addon and no test:stories script exists',
      },
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1306,
        lineText:
          "test('a Storybook test stage wired into scripts.test reddens naming the stage it added (E11, E13)', (t) => {",
        holds:
          'the named mutant wiring a Storybook test stage into scripts.test reddens naming the stage it added',
      },
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1355,
        lineText:
          "test('a test:stories script added to package.json reddens naming the script (E11, E13)', (t) => {",
        holds:
          'the named mutant adding a test:stories script reddens naming the script',
      },
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1385,
        lineText:
          "test('a runner wired into the panel test target reddens naming the target option, and a stories glob added to the panel include reddens naming the file and the glob (E11, E12)', (t) => {",
        holds:
          'the named mutant wiring a runner into the panel test target reddens naming the target option',
      },
      {
        file: 'package.json',
        line: 15,
        lineText:
          '    "test": "node --experimental-strip-types --test \\"scripts/**/*.test.mjs\\" \\"extension/**/*.test.mjs\\" \\"src/**/*.test.ts\\" \\"src/**/*.spec.ts\\" && node scripts/run-user-scope-tests.mjs && npm run test:skills && npm run test:app && npm run test:held-out",',
        holds:
          'package.json scripts.test declares the five-stage test chain the suite reads',
      },
      {
        file: 'apps/angular-ai-devtools/project.json',
        line: 128,
        lineText: '      "executor": "@angular/build:unit-test",',
        holds: 'the panel test target executor is @angular/build:unit-test',
      },
      {
        file: 'apps/angular-ai-devtools/project.json',
        line: 132,
        lineText: '        "include": [',
        holds: 'the panel test target include list is declared here',
      },
      {
        file: 'apps/angular-ai-devtools/project.json',
        line: 133,
        lineText: '          "**/*.spec.ts"',
        holds: 'the panel test target include is **/*.spec.ts',
      },
      {
        file: 'apps/angular-ai-devtools/project.json',
        line: 135,
        lineText: '        "exclude": [',
        holds: 'the panel test target exclude list is declared here',
      },
      {
        file: 'apps/angular-ai-devtools/project.json',
        line: 136,
        lineText: '          "**/*.node.test.ts"',
        holds: 'the panel test target exclude is **/*.node.test.ts',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-test-chain.test.mjs',
    ],
  },
  E12: {
    claim:
      'A showcase story is adjacent to the test chain and must not be matched by it: every chain glob applied to every story path yields zero matches and the .stories.ts suffix is matched by none of them, while a story named *.spec.ts under the panel app or under src reddens naming the file and the glob that matched it.',
    test: 'no chain glob matches a showcase story: every glob applied to every story path yields zero matches and the .stories.ts suffix is matched by none of them (E12)',
    citations: [
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1230,
        lineText:
          "test('no chain glob matches a showcase story: every glob applied to every story path yields zero matches and the .stories.ts suffix is matched by none of them (E12)', (t) => {",
        holds:
          'the test applying every chain glob to every showcase story path and proving zero matches and no match on the .stories.ts suffix',
      },
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1437,
        lineText:
          "test('E12: a showcase story named *.spec.ts under the panel app and one under src each redden naming the file and the glob that matched it', (t) => {",
        holds:
          'the named mutant naming a showcase story *.spec.ts under the panel app and under src reddens naming the file and the glob that matched it',
      },
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1385,
        lineText:
          "test('a runner wired into the panel test target reddens naming the target option, and a stories glob added to the panel include reddens naming the file and the glob (E11, E12)', (t) => {",
        holds:
          'the named mutant adding a stories glob to the panel include reddens naming the file and the glob',
      },
      {
        file: 'package.json',
        line: 15,
        lineText:
          '    "test": "node --experimental-strip-types --test \\"scripts/**/*.test.mjs\\" \\"extension/**/*.test.mjs\\" \\"src/**/*.test.ts\\" \\"src/**/*.spec.ts\\" && node scripts/run-user-scope-tests.mjs && npm run test:skills && npm run test:app && npm run test:held-out",',
        holds:
          'package.json scripts.test declares the globs that match no .stories.ts file',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 39,
        lineText:
          "    story: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',",
        holds: 'the n1 showcase story path is a .stories.ts file',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-test-chain.test.mjs',
    ],
  },
  E13: {
    claim:
      'A chain whose stage list or glob list cannot be read, or that carries no readable test stage, is refused naming the missing text rather than passing on nothing, and a test:stories script or a Storybook runner key added to package.json reddens naming the script it added.',
    test: 'E13: a chain whose stage list or glob list cannot be read, or that carries no readable test stage, is refused naming the missing text',
    citations: [
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1478,
        lineText:
          "test('E13: a chain whose stage list or glob list cannot be read, or that carries no readable test stage, is refused naming the missing text', (t) => {",
        holds:
          'the test refusing a chain whose stage list or glob list cannot be read or that carries no readable test stage, naming the missing text',
      },
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1725,
        lineText:
          "test('an empty or comment-only search space is refused by name, and every reader the suite imports refuses one too', (t) => {",
        holds:
          'the test refusing every empty or comment-only search space by name through the pure readers',
      },
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1266,
        lineText:
          "test('no npm script or configuration names a Storybook runner or addon, and no test:stories script exists (E11, E13)', (t) => {",
        holds:
          'the test holding that no npm script or configuration names a Storybook runner or addon',
      },
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1355,
        lineText:
          "test('a test:stories script added to package.json reddens naming the script (E11, E13)', (t) => {",
        holds:
          'the named mutant adding a test:stories script reddens naming the script',
      },
      {
        file: 'package.json',
        line: 15,
        lineText:
          '    "test": "node --experimental-strip-types --test \\"scripts/**/*.test.mjs\\" \\"extension/**/*.test.mjs\\" \\"src/**/*.test.ts\\" \\"src/**/*.spec.ts\\" && node scripts/run-user-scope-tests.mjs && npm run test:skills && npm run test:app && npm run test:held-out",',
        holds:
          'package.json scripts.test is the chain whose stages and globs are read',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-test-chain.test.mjs',
    ],
  },
  E14: {
    claim:
      'The showcase stories, the manifests and the configuration are static committed text read synchronously at suite time; no Storybook server, addon-vitest stage, watcher or port exists or is started by this milestone, so no interleaving, race or teardown order exists to guard, and no test title or assertion claims a live surface.',
    test: 'E14: the configuration, manifests and stories are static committed text read synchronously with no addon-vitest stage, watcher or port, and no test title or assertion claims a live surface',
    citations: [
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1671,
        lineText:
          "test('E14: the configuration, manifests and stories are static committed text read synchronously with no addon-vitest stage, watcher or port, and no test title or assertion claims a live surface', (t) => {",
        holds:
          'the E14 test holding the configuration, manifests and stories to static committed text read synchronously with no addon-vitest stage, watcher or port',
      },
      {
        file: 'scripts/showcase-test-chain.test.mjs',
        line: 1288,
        lineText:
          "test('the six showcase story files and the declaration carry no play function, interaction test or Storybook import (SC3; AC4)', (t) => {",
        holds:
          'the test holding the six showcase story files and declaration to no play function, interaction test or Storybook import',
      },
      {
        file: '.storybook/main.ts',
        line: 7,
        lineText:
          "  stories: ['../apps/angular-ai-devtools/src/**/*.stories.ts'],",
        holds:
          'the one Storybook configuration declares the one story glob list as static text',
      },
      {
        file: '.storybook/preview.ts',
        line: 3,
        lineText: "import '../apps/angular-ai-devtools/src/styles.css';",
        holds:
          'the preview configuration names only the design-system token stylesheet',
      },
      {
        file: 'package.json',
        line: 42,
        lineText: '    "@storybook/angular": "11.0.6",',
        holds:
          'the only Storybook package reference is the pinned @storybook/angular declaration',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-test-chain.test.mjs',
    ],
  },
  E15: {
    claim:
      'The one-glob boundary: .storybook/main.ts keeps one story glob list over one .storybook directory and the one glob resolves from .storybook to the five DS story files plus the six showcase story files, eleven files and no other file; a second glob, a second .storybook directory, a glob resolving to zero files, a glob whose matches omit a story or include a file outside those eleven reddens naming the glob and the file it missed or pulled in.',
    test: 'SC4: the one Storybook configuration hosts exactly eleven story files — the five DS_COMPONENTS stories and the six SHOWCASE_SURFACES stories — and nothing else (E13, E14, E15)',
    citations: [
      {
        file: 'scripts/showcase-storybook.test.mjs',
        line: 656,
        lineText:
          "test('SC4: the one Storybook configuration hosts exactly eleven story files — the five DS_COMPONENTS stories and the six SHOWCASE_SURFACES stories — and nothing else (E13, E14, E15)', (t) => {",
        holds:
          'the test holding the one Storybook configuration to exactly eleven story files — the five DS_COMPONENTS stories and the six SHOWCASE_SURFACES stories — and no other file',
      },
      {
        file: 'scripts/showcase-storybook.test.mjs',
        line: 709,
        lineText:
          "test('SC4 mutants: a second glob and a second .storybook directory each redden naming the glob, file or path (E15)', () => {",
        holds:
          'the named mutant adding a second glob or a second .storybook directory reddens naming the glob, file or path',
      },
      {
        file: 'scripts/showcase-storybook.test.mjs',
        line: 765,
        lineText:
          "test('SC4 mutants: a glob at a directory holding no stories, a match omitting a showcase or DS story and a match including a file outside the eleven each redden naming the glob and the file (E15)', () => {",
        holds:
          'the named mutant at a glob holding no stories, omitting a story or including a file outside the eleven reddens naming the glob and the file',
      },
      {
        file: '.storybook/main.ts',
        line: 7,
        lineText:
          "  stories: ['../apps/angular-ai-devtools/src/**/*.stories.ts'],",
        holds:
          "the one story glob list declares the single glob '../apps/angular-ai-devtools/src/**/*.stories.ts'",
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 39,
        lineText:
          "    story: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',",
        holds: 'one of the six showcase story files the one glob resolves to',
      },
      {
        file: 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts',
        line: 76,
        lineText:
          "    story: 'apps/angular-ai-devtools/src/showcase/stale-view.stories.ts',",
        holds: 'the sixth showcase story file the one glob resolves to',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-storybook.test.mjs',
    ],
  },
  E16: {
    claim:
      "The one configuration pair and the pin stay as they are: .storybook/preview.ts names only the token stylesheet, @storybook/angular stays 11.0.6 identically in package.json and package-lock.json with the locked entry at 11.0.6, both changed together or neither, and the M078 pins moved by the glob's new resolution are re-baselined while DS_COMPONENTS keeps five rows; a mutant editing one manifest without the other, naming an unshipped stylesheet or changing DS_COMPONENTS reddens naming what it changed.",
    test: 'SC4 mutants: a framework or addon key, an unshipped stylesheet, a second stylesheet and one pin manifest edited without the other each redden naming what they changed (E14, E17)',
    citations: [
      {
        file: 'scripts/showcase-storybook.test.mjs',
        line: 863,
        lineText:
          "test('SC4 mutants: a framework or addon key, an unshipped stylesheet, a second stylesheet and one pin manifest edited without the other each redden naming what they changed (E14, E17)', () => {",
        holds:
          'the named mutant on a framework or addon key, an unshipped stylesheet, a second stylesheet or one pin manifest edited without the other reddens naming what it changed',
      },
      {
        file: 'scripts/showcase-storybook.test.mjs',
        line: 656,
        lineText:
          "test('SC4: the one Storybook configuration hosts exactly eleven story files — the five DS_COMPONENTS stories and the six SHOWCASE_SURFACES stories — and nothing else (E13, E14, E15)', (t) => {",
        holds:
          'the test holding the one Storybook configuration pair and its eleven story files',
      },
      {
        file: '.storybook/preview.ts',
        line: 3,
        lineText: "import '../apps/angular-ai-devtools/src/styles.css';",
        holds:
          "the preview names only '../apps/angular-ai-devtools/src/styles.css'",
      },
      {
        file: 'package.json',
        line: 42,
        lineText: '    "@storybook/angular": "11.0.6",',
        holds: 'package.json pins @storybook/angular at 11.0.6',
      },
      {
        file: 'package-lock.json',
        line: 34,
        lineText: '        "@storybook/angular": "11.0.6",',
        holds:
          'package-lock.json pins @storybook/angular at 11.0.6 identically',
      },
      {
        file: 'package-lock.json',
        line: 8904,
        lineText: '    "node_modules/@storybook/angular": {',
        holds:
          'the locked node_modules/@storybook/angular entry is declared here',
      },
      {
        file: 'package-lock.json',
        line: 8905,
        lineText: '      "version": "11.0.6",',
        holds: 'the locked entry carries version 11.0.6',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-storybook.test.mjs',
    ],
  },
  E17: {
    claim:
      'A Storybook configuration with no story globs, an empty story list, a missing main.ts or preview.ts, or story files absent from the tree reddens naming the missing path or the empty configuration rather than passing on zero stories, and a sixth DS row naming a showcase story or an installed Storybook package reddens naming the path, row or file.',
    test: 'SC4 mutants: a sixth DS row naming a showcase story, an installed Storybook package, an absent or empty configuration and every comment-only search space each redden naming the path, row or file (E15, E17)',
    citations: [
      {
        file: 'scripts/showcase-storybook.test.mjs',
        line: 975,
        lineText:
          "test('SC4 mutants: a sixth DS row naming a showcase story, an installed Storybook package, an absent or empty configuration and every comment-only search space each redden naming the path, row or file (E15, E17)', () => {",
        holds:
          'the named mutant on a sixth DS row naming a showcase story, an installed Storybook package, an absent or empty configuration and every comment-only search space reddens naming the path, row or file',
      },
      {
        file: 'scripts/showcase-storybook.test.mjs',
        line: 1146,
        lineText:
          "test('every real file this suite read is byte-identical by sha256 at the end', (t) => {",
        holds:
          'the test proving every real file the suite read byte-identical by sha256 at the end',
      },
      {
        file: '.storybook/main.ts',
        line: 6,
        lineText: 'export default {',
        holds:
          'the Storybook application configuration declares its default export',
      },
      {
        file: '.storybook/main.ts',
        line: 7,
        lineText:
          "  stories: ['../apps/angular-ai-devtools/src/**/*.stories.ts'],",
        holds: 'the one story glob list is non-empty',
      },
      {
        file: '.storybook/preview.ts',
        line: 5,
        lineText: 'export default {};',
        holds:
          'the Storybook preview configuration exports its empty default object',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-storybook.test.mjs',
    ],
  },
  E18: {
    claim:
      'The panel-unchanged boundary is the counts that pin it: PANEL_SURFACES 40, LOADERS 40, written route literals 10, orderedPaths 50, digest rows 204, copy-record surfaces 31 and compared sentences 213; the suite reads each count from its own declaration and the baseline record, and a mutant adding a surface, a written route, a loader key or a digest row reddens naming the count it moved.',
    test: 'SC5/E18: the panel counts — PANEL_SURFACES, written routes, LOADERS keys, ordered paths, digest rows and the copy record — are unchanged',
    citations: [
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 1945,
        lineText:
          "test('SC5/E18: the panel counts — PANEL_SURFACES, written routes, LOADERS keys, ordered paths, digest rows and the copy record — are unchanged', (t) => {",
        holds:
          'the test holding the panel counts — PANEL_SURFACES, written routes, LOADERS keys, ordered paths, digest rows and the copy record — unchanged',
      },
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 2116,
        lineText:
          "test('SC5 mutants/E18: adding a surface, a written route literal, a loader key or a digest row each reddens naming the count it moved', () => {",
        holds:
          'the named mutant adding a surface, a written route literal, a loader key or a digest row reddens naming the count it moved',
      },
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 2068,
        lineText:
          "test('SC5 determinism: two readings answer deep-equal and write nothing into the inputs they are handed', () => {",
        holds:
          'the determinism test proving two readings answer deep-equal and write nothing into the inputs they are handed',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 18,
        lineText: 'const PANEL_SURFACES = [',
        holds: 'PANEL_SURFACES is declared in the route table the suite reads',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 114,
        lineText: "  { path: '', component: N1UpdateCauseComponent },",
        holds: 'the first written route literal is declared in appRoutes',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.ts',
        line: 35,
        lineText: 'const LOADERS: Record<',
        holds: 'LOADERS is declared as the loader map the suite counts',
      },
      {
        file: 'scripts/panel-copy.test.mjs',
        line: 987,
        lineText: "  const written = [...routes.matchAll(/path: '/g)].length;",
        holds:
          'the copy suite counts the written path: literals from the route table',
      },
      {
        file: 'scripts/panel-copy.test.mjs',
        line: 988,
        lineText:
          "  assert.equal(written, 10, 'the table writes out the ten non-surface routes');",
        holds: 'the copy suite asserts the written route count is 10',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-panel-unchanged.test.mjs',
    ],
  },
  E19: {
    claim:
      "Every showcase story is a .stories.ts file, never panel-*.ts, imported by no panel entry, importing only the shipped component and workspace modules and never @storybook/angular, so the initial bundle keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE {milestone: 'M079', costKb: 75.95} at the 611.39 kB ceiling, and both tsconfig scopes type-check every story; a mutant naming a story panel-*.ts, importing a story from main.ts or app.ts, adding a @storybook/angular import or growing the total past the ceiling reddens naming the file, import or byte.",
    test: 'SC5/E19: every showcase story is a .stories.ts file outside the panel-*.ts glob and imported by no panel entry, and both tsconfig scopes type-check it',
    citations: [
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 1971,
        lineText:
          "test('SC5/E19: every showcase story is a .stories.ts file outside the panel-*.ts glob and imported by no panel entry, and both tsconfig scopes type-check it', (t) => {",
        holds:
          'the test holding every showcase story to a .stories.ts file outside the panel-*.ts glob, imported by no panel entry and type-checked by both tsconfig scopes',
      },
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 1997,
        lineText:
          "test('SC5/E19: the budget constants stay 520kb/1mb, 535.44 kB and the declared M079 move at its ceiling, with the measured total inside it', (t) => {",
        holds:
          'the test holding the budget constants 520kb/1mb, 535.44 kB and the declared M079 move at its ceiling with the measured total inside it',
      },
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 2194,
        lineText:
          "test('SC5 mutants/E19: a panel-*.ts story name, a story imported by main.ts or app.ts, a Storybook import and a chrome member each redden naming the file, entry, import or token', () => {",
        holds:
          'the named mutant naming a story panel-*.ts, importing a story from main.ts or app.ts, a Storybook import and a chrome member each redden naming the file, entry, import or token',
      },
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 2283,
        lineText:
          "test('SC5 mutants/E19: widening the budget or growing the measured total one byte past the ceiling each reddens naming the byte, ceiling or budget it moved', () => {",
        holds:
          'the named mutant widening the budget or growing the measured total one byte past the ceiling reddens naming the byte, ceiling or budget it moved',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 81,
        lineText: 'export const EXPECTED_INITIAL_BUDGET = {',
        holds: 'EXPECTED_INITIAL_BUDGET is exported as the budget table',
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
        line: 110,
        lineText: 'export const MILESTONE_BUDGET_MOVE = {',
        holds: 'MILESTONE_BUDGET_MOVE is exported as the declared move',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 111,
        lineText: "  milestone: 'M079',",
        holds: 'the declared move names milestone M079 in its milestone field',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 112,
        lineText: '  costKb: 75.95,',
        holds: 'the declared move carries costKb 75.95 in its costKb field',
      },
      {
        file: 'apps/angular-ai-devtools/tsconfig.check.json',
        line: 40,
        lineText: '  "include": ["src/**/*.ts", "src/**/*.d.ts"],',
        holds:
          'tsconfig.check.json includes src/**/*.ts so every story under the panel app is type-checked',
      },
      {
        file: 'apps/angular-ai-devtools/tsconfig.check.json',
        line: 41,
        lineText:
          '  "exclude": ["src/**/*.node.test.ts", "src/**/*.node.spec.ts"]',
        holds:
          'tsconfig.check.json excludes only the node test and node spec files',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-panel-unchanged.test.mjs',
    ],
  },
  E20: {
    claim:
      'The story stays out of the extension and the fixtures: no chrome.* mock, page global, page read, content script, manifest entry or message type appears in any showcase story, the six surface sources, the M079 prompt-capability files and spikes/ng222-app stay untouched, every new suite carries its SUITE_DIFF_REASONS row, and every new or re-derived record is written by its own armed writer and declared in scripts/recordings.json; a mutant adding a chrome member, changing a surface source, modifying spikes/ng222-app, hand-editing a record or adding a suite without its SUITE_DIFF_REASONS row reddens naming the token, file or record.',
    test: 'SC5/E20: the surface sources, the prompt-capability files, the extension reading and the fixture tree hash to the baseline, and the record discipline holds',
    citations: [
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 2021,
        lineText:
          "test('SC5/E20: the surface sources, the prompt-capability files, the extension reading and the fixture tree hash to the baseline, and the record discipline holds', (t) => {",
        holds:
          'the test hashing the surface sources, the prompt-capability files, the extension reading and the fixture tree to the baseline and holding the record discipline',
      },
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 2050,
        lineText:
          "test('SC5/E20: the DevTools panel limit is read and no suite title claims a panel drive, a Storybook server start, a browser render or a capture', (t) => {",
        holds:
          'the test reading the DevTools panel limit and holding that no suite title claims a panel drive, Storybook server start, browser render or capture',
      },
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 2365,
        lineText:
          "test('SC5 mutants/E20: a manifest entry, a content script, a RELAYED_TYPE, a message type, a surface source, a prompt-capability file, an extension runtime file or a fixture file each reddens naming the token or file', () => {",
        holds:
          'the named mutant on a manifest entry, a content script, a RELAYED_TYPE, a message type, a surface source, a prompt-capability file, an extension runtime file or a fixture file reddens naming the token or file',
      },
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 2504,
        lineText:
          "test('SC5 mutants/E20: a suite without its SUITE_DIFF_REASONS row, a record with no manifest row and a hand-edited record each redden naming the suite or record', () => {",
        holds:
          'the named mutant on a suite without its SUITE_DIFF_REASONS row, a record with no manifest row and a hand-edited record reddens naming the suite or record',
      },
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 2565,
        lineText:
          "test('SC5 mutants/E20: a title claiming a panel drive or a capture reddens naming the title', () => {",
        holds:
          'the named mutant on a title claiming a panel drive or a capture reddens naming the title',
      },
      {
        file: 'scripts/showcase-panel-unchanged.test.mjs',
        line: 2691,
        lineText:
          "test('every real file this suite read is byte-identical by sha256 at the end', (t) => {",
        holds:
          'the test proving every real file the suite read byte-identical by sha256 at the end',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m080-verdict-claims.test.mjs',
      'node --test scripts/showcase-panel-unchanged.test.mjs',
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
 * archived intent and plan rather than the bound one, so M080's record is re-derived from the
 * documents that produced it. The unarmed run still stands down on a branch binding another
 * milestone, so this census never judges that milestone's record with M080's proof table.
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
      reason: `The charter's portal clause makes a verdict required where an insurance-portal route can produce a criterion's facts. ${criterion} is ${JSON.stringify(criterionText)} - a fact this milestone proves node-side over one committed showcase declaration, six committed story files, the one Storybook configuration pair and its one pin, and the panel's own counts, budget, type-check scope and extension reading read as text; no portal route produces these facts, because the gate's one driver returns an element's toolElements, drawnRect, descriptor and noDevContext readings, and none of the four can say which six surfaces the one declaration carries, what recorded fact each story declares, whether a chain glob matches a story, how many files the one Storybook glob resolves to, or what the panel's counts, budget and extension reading measure, so a portal-backed row would name a driver that cannot carry the answer. The clause is answered rather than dodged: the evidence is the edge row(s) ${named} the intent itself assigns the criterion, each held by ${JSON.stringify(rows.map((row) => row.suite))} as the plan's own held-out mapping states, and the ${String(proofs.length)} test declaration citation(s) below name the file and the line that carry each part of them.`,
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
      edges: `read from the intent's own five-column edge-coverage table (${EDGE_COLUMNS.join(' | ')}) for the edge-to-criterion rows, and the edge-to-suite mapping read through scripts/verdict-claims-intent.mjs planEdgeMapping from the plan's ## Held-out checks rows of both forms this plan writes (the two-row table of E5 and E10 and the eighteen bullets of E1-E4, E6-E9, E11-E20: ${String(heldOut.size)} row(s), ${String(heldOutRowsWritten(planSource))} written) rather than stated by this census: ${JSON.stringify(edges.map((edge) => `${edge.edge} -> ${edgeSuite(edge.edge)}`))}, so every criterion's claim cites every suite its own edges resolve to. The plan's ## Held-out checks and its ## Intent coverage table disagree at ${String(disagreements.length)} row(s) ${JSON.stringify(disagreements.map((one) => `${one.edge} is held by ${one.heldBy} and ${one.criterion} is assigned to ${one.assignedByCoverage.join('/') || 'no task'}`))}, recorded under evidence.plan.disagreements rather than refused, because the census scripts/navigation-blocking.test.mjs refuses to derive across the two tables and holds this record to the list`,
      citations: `every citation is a line this checkout carries at capture: ${String(claims.reduce((sum, claim) => sum + claim.citations.length, 0))} test-declaration citation(s) over ${JSON.stringify([...new Set(claims.flatMap((claim) => claim.citations.map((citation) => citation.suite)))])}, each opened at the line it states and each held to the test title that line declares, and ${String(edgeClaims.reduce((sum, claim) => sum + claim.citations.length, 0))} further line citation(s) over the ${String(edgeClaims.length)} edge claims, each opened and read back`,
    },
    ruling: {
      required: 0,
      notRequired: claims.length,
      why: [
        'No row is required, and the record therefore names no driver, no instance and no verdict path: scripts/overlay-verdict-claims.test.mjs refuses a list with no required row that names a driver, so naming one would be the opposite defect.',
        `The reason is not convenience. A required row must name the driver a control-ai-browsers run expression takes to the wave gate, and that driver must return the gate's four readings - toolElements, drawnRect, descriptor and noDevContext. Every fact the ${String(claims.length)} criteria this milestone declares is written about is a fact about the showcase stories: one committed showcase declaration, six committed story files, the one Storybook configuration pair and its one pin, and the panel's own counts, budget, type-check scope and extension reading read node-side as text; none of them is an element's rect or a dev context, so naming a driver would make the gate return a page reading for a claim about the showcase stories.`,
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
// another milestone registers none of them: this file's derivation is `M080`'s, and running it against
// another milestone's intent, plan and record would report that milestone's facts under M080's proof
// table. Standing down rather than throwing at import is what keeps `npm test`'s
// `scripts/**/*.test.mjs` glob whole.
//
// The armed capture resolves its own milestone's archived intent and plan even on a later branch, so
// it re-captures `research/raw/m080-verdict-claims.json` from M080's own documents rather than the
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
    for (const other of ['M069', 'M078', 'M079']) {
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
        'E19',
        'E20',
      ],
      `the edge rows are E1 to E20, and they are ${JSON.stringify(edges.map((edge) => edge.edge))}`,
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
      existsSync(absPath(`${RAW}/m080-showcase-stories-inputs.json`)),
      'the measurement record this milestone published is part of this tree',
    );
    console.log(
      `${MILESTONE}: held to ${shown(intentPath)} and ${shown(planPath)}; the measurement record ${RAW}/m080-showcase-stories-inputs.json is here`,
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
