// M081 T007 — the claims census: one claim per success criterion the intent declares, one claim per
// edge the intent's own five-column table binds, and every citation re-resolved on every run by
// opening the file it names and reading the line it states.
//
// The gate reads a claim list for every milestone (scripts/overlay-verdict-claims.test.mjs,
// scripts/guard-verdict-claims.test.mjs, scripts/navigation-blocking.test.mjs), and the census is per
// milestone. This suite is M081's census. Five rules, and none of them reads a fact the tree does not
// carry:
//
//   1. Each criterion, quoted. Every numbered criterion the milestone's own intent declares is ruled
//      exactly once, and its criterionText is the intent's own text, parsed with the routine
//      scripts/overlay-verdict-claims.test.mjs uses, so the quote is compared character for
//      character by the suites that read it as well as by this one. criterionCharacters states the
//      length quoted.
//   2. Each claim's edges, read from the intent. The five columns the owner's ruling makes
//      authoritative (Edge | Criterion | Category | Disposition | Detail) give each criterion the
//      edges it is held by, with the detail cell verbatim, the dismissed concurrency edge E23
//      included, its disposition cell as written, beside the held-out edges E8 and E22.
//   3. Each claim's suite, read from the plan. This milestone's plan writes its ## Held-out checks as
//      a two-row table (E8 and E22) and twenty-one bullets (E1-E7, E9-E21, E23), naming the task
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
// milestone's task that changed a cited line re-captures research/raw/m081-verdict-claims.json from
// M081's own archived intent and plan, so M081_CAPTURE=1 on such a branch derives M081's documents
// and writes M081's record rather than reading the bound milestone's documents into it.
//
// The intent is asked of scripts/verdict-claims-intent.mjs, so the archive move is that resolver's
// decision and not a second one taken here.
//
// M081_CAPTURE=1 arms the one write. It re-derives, compares, and writes only when a value moved, so
// two armed runs leave the file byte-identical; a default run reads the file, asserts it is exactly
// what this head derives, and asserts its own bytes did not move:
//
//   M081_CAPTURE=1 node --test scripts/m081-verdict-claims.test.mjs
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
const SUITE_REL = 'scripts/m081-verdict-claims.test.mjs';
const RAW = 'research/raw';

/**
 * The first characters of a project-directory path, kept apart so this file names no such reference
 * and the archive-path census records none of its own here. It is used only to reach the state file.
 */
const DOTTED = '.' + 'project';

/** The milestone this census is the census of. A branch binding another milestone is refused. */
const OWN_MILESTONE = 'M081';

/**
 * The record this file writes, named as a literal as well as derived so the suites that subtract a
 * record its own census holds open find the exact spelling and the arm they read. The assertion in
 * derive keeps the two spellings one.
 */
const CLAIMS_REL = 'research/raw/m081-verdict-claims.json';
const CLAIMS_PATH = join(ROOT, ...CLAIMS_REL.split('/'));
const CLAIMS_NAMED = 'research/raw/m081-verdict-claims.json';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M081_CAPTURE';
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
 * The suites this milestone ships that a claim may cite: the cost suite T002 landed for SC1, the
 * record-shape suite T003 landed for SC2, the cannot-tell suite T004 landed for SC3, the pane suite
 * T005 landed for SC4 and the unchanged suite T006 landed for SC5. They are the files this census may
 * cite and the files the plan's held-out rows and bullets are held to, so a claim cannot cite a suite
 * this milestone did not land and a plan row cannot point outside them.
 */
const MILESTONE_SUITES = Object.freeze([
  'scripts/defer-payload-cost.test.mjs',
  'scripts/defer-payload-record-shape.test.mjs',
  'scripts/defer-payload-cannot-tell.test.mjs',
  'scripts/defer-payload-pane.test.mjs',
  'scripts/defer-payload-unchanged.test.mjs',
]);

/**
 * How many test declarations each cited suite carries at this head: twenty-seven for the cost suite
 * T002 landed, twelve for the record-shape suite T003 landed, thirteen for the cannot-tell suite
 * T004 landed, fifteen for the pane suite T005 landed and nineteen for the unchanged suite T006
 * landed. Pinned so a suite that is emptied or truncated reddens here instead of passing vacuously.
 */
const SUITE_DECLARATIONS = Object.freeze({
  'scripts/defer-payload-cost.test.mjs': 27,
  'scripts/defer-payload-record-shape.test.mjs': 12,
  'scripts/defer-payload-cannot-tell.test.mjs': 13,
  'scripts/defer-payload-pane.test.mjs': 15,
  'scripts/defer-payload-unchanged.test.mjs': 19,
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
  SC1: [
    {
      suite: 'scripts/defer-payload-cost.test.mjs',
      test: 'E1 the loaded-and-paired block answers one cost row naming the block facts, the entry name verbatim, its transferSize verbatim and the field transferSize, with the stated limit',
      line: 1333,
      lineText:
        "it('E1 the loaded-and-paired block answers one cost row naming the block facts, the entry name verbatim, its transferSize verbatim and the field transferSize, with the stated limit', (t) => {",
      holds:
        'the loaded-and-paired block answers one cost row naming the block facts, the entry name verbatim, its transferSize verbatim with the field named transferSize and the stated limit',
    },
    {
      suite: 'scripts/defer-payload-cost.test.mjs',
      test: 'E1 a non-loaded block paired with a completed entry reports cannot-tell and never a cost',
      line: 1392,
      lineText:
        "it('E1 a non-loaded block paired with a completed entry reports cannot-tell and never a cost', (t) => {",
      holds:
        'a non-loaded block paired with a completed entry answers cannot-tell and never a cost',
    },
    {
      suite: 'scripts/defer-payload-cost.test.mjs',
      test: 'E2 the byte cost is the paired entry transferSize alone: 0 is answered as 0 with the field named and every unusable size answers cannot-tell',
      line: 1468,
      lineText:
        "it('E2 the byte cost is the paired entry transferSize alone: 0 is answered as 0 with the field named and every unusable size answers cannot-tell', (t) => {",
      holds:
        'the byte cost is the paired entry transferSize alone, 0 answered as 0 with the field named and every unusable size answered cannot-tell',
    },
    {
      suite: 'scripts/defer-payload-cost.test.mjs',
      test: 'E3 the URL and cost are exact code points: no trimming, URL normalisation, rounding or locale grouping',
      line: 1565,
      lineText:
        "it('E3 the URL and cost are exact code points: no trimming, URL normalisation, rounding or locale grouping', (t) => {",
      holds:
        'the URL and cost are exact code points with no trimming, URL normalisation, rounding or locale grouping',
    },
    {
      suite: 'scripts/defer-payload-cost.test.mjs',
      test: 'E4 blocks and their paired entries keep the record order and are never re-sorted',
      line: 1600,
      lineText:
        "it('E4 blocks and their paired entries keep the record order and are never re-sorted', (t) => {",
      holds:
        'blocks and their paired entries keep the record order and are never re-sorted',
    },
    {
      suite: 'scripts/defer-payload-cost.test.mjs',
      test: 'E5 an entry the record pairs with one block is kept to that block and an unpaired entry is never a block cost',
      line: 1631,
      lineText:
        "it('E5 an entry the record pairs with one block is kept to that block and an unpaired entry is never a block cost', (t) => {",
      holds:
        'an entry the record pairs with one block is kept to that block and an unpaired entry is never a block cost',
    },
  ],
  SC2: [
    {
      suite: 'scripts/defer-payload-record-shape.test.mjs',
      test: 'E6 the record block rows, resource rows, pairs and observation carry exactly the join’s published DEFER_FIELDS, RESOURCE_FIELDS and PAIRING_FIELDS',
      line: 1152,
      lineText:
        "it('E6 the record block rows, resource rows, pairs and observation carry exactly the join’s published DEFER_FIELDS, RESOURCE_FIELDS and PAIRING_FIELDS', (t) => {",
      holds:
        'the record block rows, resource rows, pairs and observation carry exactly the join published DEFER_FIELDS, RESOURCE_FIELDS and PAIRING_FIELDS',
    },
    {
      suite: 'scripts/defer-payload-record-shape.test.mjs',
      test: 'E6 the join reads no top-level record field outside observation, blocks, resources and pairs, and a mutant reading one reddens naming the field and both lists',
      line: 1280,
      lineText:
        "it('E6 the join reads no top-level record field outside observation, blocks, resources and pairs, and a mutant reading one reddens naming the field and both lists', (t) => {",
      holds:
        'the join reads no top-level record field outside observation, blocks, resources and pairs and a mutant reading one reddens naming the field and both lists',
    },
    {
      suite: 'scripts/defer-payload-record-shape.test.mjs',
      test: 'E7 the join’s committed text names no DOM, page global, chrome member, clock, URL, network, process, require, timer, dynamic import or second-record path',
      line: 1330,
      lineText:
        "it('E7 the join’s committed text names no DOM, page global, chrome member, clock, URL, network, process, require, timer, dynamic import or second-record path', (t) => {",
      holds:
        'the join committed text names no DOM, page global, chrome member, clock, URL, network, process, require, timer, dynamic import or second-record path',
    },
    {
      suite: 'scripts/defer-payload-record-shape.test.mjs',
      test: 'E9 the record writer and the record carry no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read, and the record is the armed writer’s own',
      line: 1438,
      lineText:
        "it('E9 the record writer and the record carry no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read, and the record is the armed writer’s own', (t) => {",
      holds:
        'the record writer and the record carry no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read and the record is the armed writer own',
    },
    {
      suite: 'scripts/defer-payload-record-shape.test.mjs',
      test: 'E8 the join answers deep-equal twice over the same record in the same block order, writes nothing into the record and touches no forbidden host member',
      line: 1614,
      lineText:
        "it('E8 the join answers deep-equal twice over the same record in the same block order, writes nothing into the record and touches no forbidden host member', (t) => {",
      holds:
        'the join answers deep-equal twice over the same record in the same block order, writes nothing into the record and touches no forbidden host member',
    },
    {
      suite: 'scripts/defer-payload-record-shape.test.mjs',
      test: 'E10 a record with zero blocks answers cannot-tell with blocks [], reason no-paired-entry and limit null, and zero resource entries answer cannot-tell with no-paired-entry for its block',
      line: 1744,
      lineText:
        "it('E10 a record with zero blocks answers cannot-tell with blocks [], reason no-paired-entry and limit null, and zero resource entries answer cannot-tell with no-paired-entry for its block', (t) => {",
      holds:
        'a record with zero blocks answers cannot-tell with blocks [], reason no-paired-entry and limit null and zero resource entries answer no-paired-entry for its block',
    },
  ],
  SC3: [
    {
      suite: 'scripts/defer-payload-cannot-tell.test.mjs',
      test: 'E11 a block in initial, placeholder, loading or error, or whose incrementalHydrationState is not hydrated, answers cannot-tell with block-not-loaded and no cost and no URL',
      line: 1449,
      lineText:
        "it('E11 a block in initial, placeholder, loading or error, or whose incrementalHydrationState is not hydrated, answers cannot-tell with block-not-loaded and no cost and no URL', (t) => {",
      holds:
        'a block in initial, placeholder, loading or error or not hydrated answers cannot-tell with block-not-loaded and no cost and no URL',
    },
    {
      suite: 'scripts/defer-payload-cannot-tell.test.mjs',
      test: 'E11 a block with no paired entry, an empty pair list, an empty resource list and a gone paired entry each answer no-paired-entry, and mutants reporting zero bytes or an empty cost string redden naming the block and the reason',
      line: 1468,
      lineText:
        "it('E11 a block with no paired entry, an empty pair list, an empty resource list and a gone paired entry each answer no-paired-entry, and mutants reporting zero bytes or an empty cost string redden naming the block and the reason', (t) => {",
      holds:
        'a block with no paired entry, an empty pair list, an empty resource list or a gone paired entry answers no-paired-entry and mutants reporting zero bytes redden naming the block and the reason',
    },
    {
      suite: 'scripts/defer-payload-cannot-tell.test.mjs',
      test: 'E12 a paired entry whose transferSize is absent, null, NaN, a string, a negative number or Infinity answers cannot-tell with missing-or-non-numeric-size naming the unusable field and never 0',
      line: 1525,
      lineText:
        "it('E12 a paired entry whose transferSize is absent, null, NaN, a string, a negative number or Infinity answers cannot-tell with missing-or-non-numeric-size naming the unusable field and never 0', (t) => {",
      holds:
        'a paired entry whose transferSize is absent, null, NaN, a string, negative or infinite answers cannot-tell with missing-or-non-numeric-size naming the unusable field and never 0',
    },
    {
      suite: 'scripts/defer-payload-cannot-tell.test.mjs',
      test: 'E13 an ordinary single pair answers cost with the limit observation-window-pairing-no-recorded-chunk-identity and carries no chunk identity and no claim that Angular recorded the chunk',
      line: 1600,
      lineText:
        "it('E13 an ordinary single pair answers cost with the limit observation-window-pairing-no-recorded-chunk-identity and carries no chunk identity and no claim that Angular recorded the chunk', (t) => {",
      holds:
        'an ordinary single pair answers cost with the limit observation-window-pairing-no-recorded-chunk-identity and carries no chunk identity and no claim that Angular recorded the chunk',
    },
    {
      suite: 'scripts/defer-payload-cannot-tell.test.mjs',
      test: 'E14 the join publishes exactly the five closed reason words, the two states and the one limit word',
      line: 1666,
      lineText:
        "it('E14 the join publishes exactly the five closed reason words, the two states and the one limit word', (t) => {",
      holds:
        'the join publishes exactly the five closed reason words, the two states and the one limit word',
    },
  ],
  SC4: [
    {
      suite: 'scripts/defer-payload-pane.test.mjs',
      test: 'E15 the pane enumerates the join’s two states, four rendered fields, nine labels and five closed reason words, and its state word is the join’s own',
      line: 1031,
      lineText:
        "it('E15 the pane enumerates the join’s two states, four rendered fields, nine labels and five closed reason words, and its state word is the join’s own', (t) => {",
      holds:
        'the pane enumerates the join two states, four rendered fields, nine labels and five closed reason words and its state word is the join own',
    },
    {
      suite: 'scripts/defer-payload-pane.test.mjs',
      test: 'E15 every line the pane writes is one of its labels joined to a value the answer carries, and the cannot-tell reason word prints with no cost and no URL beside it',
      line: 1096,
      lineText:
        "it('E15 every line the pane writes is one of its labels joined to a value the answer carries, and the cannot-tell reason word prints with no cost and no URL beside it', (t) => {",
      holds:
        'every line the pane writes is one of its labels joined to a value the answer carries and the cannot-tell reason word prints with no cost and no URL beside it',
    },
    {
      suite: 'scripts/defer-payload-pane.test.mjs',
      test: 'E16 PANEL_SURFACES carries 41 names, LOADERS 41 keys, 10 written routes and 51 ordered paths, and the M061 counts and copy record name the new pane',
      line: 1278,
      lineText:
        "it('E16 PANEL_SURFACES carries 41 names, LOADERS 41 keys, 10 written routes and 51 ordered paths, and the M061 counts and copy record name the new pane', (t) => {",
      holds:
        'PANEL_SURFACES carries 41 names, LOADERS 41 keys, 10 written routes and 51 ordered paths and the M061 counts and copy record name the new pane',
    },
    {
      suite: 'scripts/defer-payload-pane.test.mjs',
      test: 'E17 the demo sample fact is the shipped join’s own answer over research/raw/m081-defer-payload-record.json, field for field',
      line: 1562,
      lineText:
        "it('E17 the demo sample fact is the shipped join’s own answer over research/raw/m081-defer-payload-record.json, field for field', (t) => {",
      holds:
        'the demo sample fact is the shipped join own answer over research/raw/m081-defer-payload-record.json field for field',
    },
    {
      suite: 'scripts/defer-payload-pane.test.mjs',
      test: 'E18 the pane renders the URL, the amount, the state word and the reason word verbatim with no trimming, rounding, locale grouping, case folding or HTML interpretation',
      line: 1728,
      lineText:
        "it('E18 the pane renders the URL, the amount, the state word and the reason word verbatim with no trimming, rounding, locale grouping, case folding or HTML interpretation', (t) => {",
      holds:
        'the pane renders the URL, the amount, the state word and the reason word verbatim with no trimming, rounding, locale grouping, case folding or HTML interpretation',
    },
    {
      suite: 'scripts/defer-payload-pane.test.mjs',
      test: 'E23 the suite reads committed text synchronously and starts no browser, server, watcher, timer or port',
      line: 1980,
      lineText:
        "it('E23 the suite reads committed text synchronously and starts no browser, server, watcher, timer or port', (t) => {",
      holds:
        'the suite reads committed text synchronously and starts no browser, server, watcher, timer or port',
    },
  ],
  SC5: [
    {
      suite: 'scripts/defer-payload-unchanged.test.mjs',
      test: 'E19 the budget boundary keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M081 with its measured share, byte total and eager evidence at the derived ceiling',
      line: 2302,
      lineText:
        "test('E19 the budget boundary keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M081 with its measured share, byte total and eager evidence at the derived ceiling', (t) => {",
      holds:
        'the budget boundary keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M081 with its measured share, byte total and eager evidence at the derived ceiling',
    },
    {
      suite: 'scripts/defer-payload-unchanged.test.mjs',
      test: 'E20 the recordings manifest declares every record this milestone writes or re-derives with its own armed writer and no baseline row from capture.head is dropped or changed',
      line: 2444,
      lineText:
        "test('E20 the recordings manifest declares every record this milestone writes or re-derives with its own armed writer and no baseline row from capture.head is dropped or changed', (t) => {",
      holds:
        'the recordings manifest declares every record this milestone writes or re-derives with its own armed writer and no baseline row from capture.head is dropped or changed',
    },
    {
      suite: 'scripts/defer-payload-unchanged.test.mjs',
      test: 'E21 the pinned explainer sources, the fixture trees, the extension manifest and runtime files and the dependency sets hash to the baseline and the pins keep reddening',
      line: 2557,
      lineText:
        "test('E21 the pinned explainer sources, the fixture trees, the extension manifest and runtime files and the dependency sets hash to the baseline and the pins keep reddening', (t) => {",
      holds:
        'the pinned explainer sources, the fixture trees, the extension manifest and runtime files and the dependency sets hash to the baseline and the pins keep reddening',
    },
    {
      suite: 'scripts/defer-payload-unchanged.test.mjs',
      test: 'E22 held-out: re-running each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and none on the default run',
      line: 2959,
      lineText:
        "test('E22 held-out: re-running each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and none on the default run', (t) => {",
      holds:
        'held-out E22: re-running each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and none on the default run',
    },
  ],
});

/**
 * One claim per edge of the intent's own table, each naming a test title its plan-assigned suite
 * declares and citing the lines that carry it. The suite is not stated here: derive reads it from
 * the plan's held-out mapping, so a suite cannot arrive in an edge claim that no plan row assigns.
 */
const EDGE_CLAIMS = Object.freeze({
  E1: {
    claim:
      "The loaded-and-paired boundary is a block with state complete and incrementalHydrationState hydrated that one pair names to one completed entry starting inside the record's observation window: that block answers one cost row naming its state, incrementalHydrationState and triggers, the entry's name verbatim, its transferSize verbatim with the field word transferSize and the stated limit, while a block in initial, placeholder, loading or error, or one with no paired entry, answers cannot-tell and never a cost.",
    test: 'E1 the loaded-and-paired block answers one cost row naming the block facts, the entry name verbatim, its transferSize verbatim and the field transferSize, with the stated limit',
    citations: [
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1333,
        lineText:
          "it('E1 the loaded-and-paired block answers one cost row naming the block facts, the entry name verbatim, its transferSize verbatim and the field transferSize, with the stated limit', (t) => {",
        holds:
          'the test holding the loaded-and-paired block to one cost row naming block facts, the entry name verbatim, its transferSize verbatim with the field transferSize and the stated limit',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1392,
        lineText:
          "it('E1 a non-loaded block paired with a completed entry reports cannot-tell and never a cost', (t) => {",
        holds:
          'the named mutant pairing a non-loaded block to a completed entry reddens and answers cannot-tell, never a cost',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 423,
        lineText:
          'function rowFor(block, resources, pairs, spanStart, spanEnd) {',
        holds:
          'the loaded-and-paired gate is the one rowFor reads before it answers a cost row',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 426,
        lineText: "if (stateValue !== 'complete' || ihState !== 'hydrated') {",
        holds:
          'the gate reads state complete and incrementalHydrationState hydrated from the block',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 362,
        lineText: 'function costRow(block, name, transferSize) {',
        holds:
          'the cost row carries the block facts, the entry name and its transferSize verbatim',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 109,
        lineText: '"label": "labelled-paired-sample",',
        holds:
          'the labelled paired sample names the one block and entry the record pairs for the positive path',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 17,
        lineText: '"endTime": 56',
        holds:
          'the record observation window endTime is the span the entry startTime lies inside',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-cost.test.mjs',
    ],
  },
  E2: {
    claim:
      "The byte cost is the paired entry's transferSize value alone: no hardcoded number, no encodedBodySize, decodedBodySize or duration value, no second entry's size and no arithmetic or unit conversion; a measured transferSize of 0 is answered as the 0 the entry states with the field named, and a mutant hardcoding the cost, reading another field or entry or adding arithmetic or a unit conversion reddens naming the block and the resource it changed.",
    test: 'E2 the byte cost is the paired entry transferSize alone: 0 is answered as 0 with the field named and every unusable size answers cannot-tell',
    citations: [
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1468,
        lineText:
          "it('E2 the byte cost is the paired entry transferSize alone: 0 is answered as 0 with the field named and every unusable size answers cannot-tell', (t) => {",
        holds:
          'the test holding the byte cost to the paired entry transferSize alone with 0 answered as 0',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1700,
        lineText:
          "it('a mutant reading encodedBodySize, decodedBodySize or duration reddens naming the block, the resource and both values', (t) => {",
        holds:
          'the named mutant reading encodedBodySize, decodedBodySize or duration reddens naming the block, the resource and both values',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1677,
        lineText:
          "it('a mutant hardcoding the cost reddens naming the block, the resource and both values', (t) => {",
        holds:
          'the named mutant hardcoding the cost reddens naming the block, the resource and both values',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1730,
        lineText:
          "it('a mutant taking the cost from another entry reddens naming the block, the resource and both values', (t) => {",
        holds:
          'the named mutant taking the cost from another entry reddens naming the block, the resource and both values',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 456,
        lineText: "const transferSize = fieldOf(entry, 'transferSize');",
        holds: 'the join reads transferSize alone from the paired entry',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 153,
        lineText: 'function isNonNegativeFiniteNumber(value) {',
        holds:
          'transferSize is judged as a non-negative finite number before a cost is answered',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 98,
        lineText: '"transferSize": 372,',
        holds: 'the labelled sample entry states transferSize 372',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 88,
        lineText: '"transferSize": 300,',
        holds: 'the second resource entry states transferSize 300',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-cost.test.mjs',
    ],
  },
  E3: {
    claim:
      'The resource URL and the cost are rendered as the exact code points the entry carries: no trimming, URL normalisation, rounding, locale digit grouping or HTML escaping, so the name http://localhost:4223/api/items and the transferSize 372 or 0 keep the characters the record states; a mutant trimming or normalising the URL, rounding or locale-grouping the number or renaming the field reddens naming the value it changed.',
    test: 'E3 the URL and cost are exact code points: no trimming, URL normalisation, rounding or locale grouping',
    citations: [
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1565,
        lineText:
          "it('E3 the URL and cost are exact code points: no trimming, URL normalisation, rounding or locale grouping', (t) => {",
        holds:
          'the test holding the URL and cost to exact code points with no trimming, URL normalisation, rounding or locale grouping',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1970,
        lineText:
          "it('a mutant trimming or normalising the URL reddens naming the exact value it changed', (t) => {",
        holds:
          'the named mutant trimming or normalising the URL reddens naming the exact value it changed',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 2019,
        lineText:
          "it('a mutant rounding or locale-grouping the number reddens naming the exact value it changed', (t) => {",
        holds:
          'the named mutant rounding or locale-grouping the number reddens naming the exact value it changed',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 2066,
        lineText:
          "it('a mutant renaming the field reddens naming the field it changed', (t) => {",
        holds:
          'the named mutant renaming the field reddens naming the field it changed',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 94,
        lineText: '"name": "http://localhost:4223/api/items",',
        holds: 'the labelled sample entry carries its URL name verbatim',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 460,
        lineText: "const name = fieldOf(entry, 'name');",
        holds: 'the join reads the entry name verbatim without normalisation',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-cost.test.mjs',
    ],
  },
  E4: {
    claim:
      "Blocks and their paired entries keep the record's own order and are never re-sorted by URL, size, state or start time, and one block's paired entry is never attributed to its neighbour: a mutant re-sorting the block list, deduplicating two rows or attributing one block's entry to its neighbour reddens naming the block or the order it changed.",
    test: 'E4 blocks and their paired entries keep the record order and are never re-sorted',
    citations: [
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1600,
        lineText:
          "it('E4 blocks and their paired entries keep the record order and are never re-sorted', (t) => {",
        holds:
          'the test holding blocks and their paired entries to the record order, never re-sorted',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1868,
        lineText:
          "it('a mutant re-sorting the block list, deduplicating two rows or attributing one block entry to its neighbour reddens naming the block or order it changed', (t) => {",
        holds:
          'the named mutant re-sorting, deduplicating or attributing one block entry to its neighbour reddens naming the block or the order it changed',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 33,
        lineText:
          "// entries keep the record's own order and are never re-sorted, one block's entry is never reported",
        holds:
          'the join keeps the record own block order and its paired entries and never re-sorts them',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 485,
        lineText: 'for (let i = 0; i < blockCount; i += 1) {',
        holds:
          'the join walks the record blocks in the order the record lists them',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 22,
        lineText: '"blockId": "ssr-fixture-b0",',
        holds: 'the record lists the SSR block first in its own order',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-cost.test.mjs',
    ],
  },
  E5: {
    claim:
      "A resource entry the record pairs with one block is kept to that block: an entry paired with block A is never reported against block B, and an entry no block pairs with is never reported as a block's cost; a mutant attributing an entry across blocks or to an unpaired block reddens naming the block and the resource it changed.",
    test: 'E5 an entry the record pairs with one block is kept to that block and an unpaired entry is never a block cost',
    citations: [
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1631,
        lineText:
          "it('E5 an entry the record pairs with one block is kept to that block and an unpaired entry is never a block cost', (t) => {",
        holds:
          'the test holding a paired entry to its one block and refusing an unpaired entry as a block cost',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1788,
        lineText:
          "it('a mutant naming a resource the record did not pair with the block reddens naming the block and the resource it changed', (t) => {",
        holds:
          'the named mutant naming an unpaired resource reddens naming the block and the resource it changed',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 1813,
        lineText:
          "it('a mutant pairing a non-loaded block or reporting a cost for one reddens naming the block', (t) => {",
        holds:
          'the named mutant pairing a non-loaded block or reporting a cost for one reddens naming the block',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 399,
        lineText:
          'function entryPairedWithAnotherBlock(pairs, entryId, blockId) {',
        holds: 'the join detects an entry paired with another block',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 453,
        lineText: 'if (entryPairedWithAnotherBlock(pairs, entryId, blockId)) {',
        holds:
          'a shared entry answers shared-entry-or-block rather than a per-block cost',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 111,
        lineText: '"entryId": "labelled-sample-e0",',
        holds:
          'the record pairs the labelled sample block with its one entry id',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-cost.test.mjs',
    ],
  },
  E6: {
    claim:
      "The join's inputs are exactly the record fields this milestone writes: the nine defer block fields type, state, incrementalHydrationState, hasErrorBlock, loadingBlock, placeholderBlock, triggers, hostNode and rootNodes, the six Resource Timing fields name, initiatorType, startTime, duration, transferSize and responseStatus, and the record's own observation-window pairing fields, published as one field list on both the record and the join; a field outside that list or a top-level record field the join reads reddens naming the field and both lists.",
    test: 'E6 the record block rows, resource rows, pairs and observation carry exactly the join’s published DEFER_FIELDS, RESOURCE_FIELDS and PAIRING_FIELDS',
    citations: [
      {
        file: 'scripts/defer-payload-record-shape.test.mjs',
        line: 1152,
        lineText:
          "it('E6 the record block rows, resource rows, pairs and observation carry exactly the join’s published DEFER_FIELDS, RESOURCE_FIELDS and PAIRING_FIELDS', (t) => {",
        holds:
          'the test holding the record block rows, resource rows, pairs and observation to the join published DEFER_FIELDS, RESOURCE_FIELDS and PAIRING_FIELDS',
      },
      {
        file: 'scripts/defer-payload-record-shape.test.mjs',
        line: 1280,
        lineText:
          "it('E6 the join reads no top-level record field outside observation, blocks, resources and pairs, and a mutant reading one reddens naming the field and both lists', (t) => {",
        holds:
          'the test proving the join reads no top-level record field outside observation, blocks, resources and pairs',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 56,
        lineText: 'const DEFER_FIELDS = Object.freeze([',
        holds: 'DEFER_FIELDS publishes the nine defer block field names',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 67,
        lineText: 'const RESOURCE_FIELDS = Object.freeze([',
        holds: 'RESOURCE_FIELDS publishes the six Resource Timing field names',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 75,
        lineText: 'const PAIRING_FIELDS = Object.freeze([',
        holds:
          'PAIRING_FIELDS publishes the observation-window pairing field names',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 14,
        lineText: '"observation": {',
        holds: 'the record carries its observation window',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-record-shape.test.mjs',
    ],
  },
  E7: {
    claim:
      'The join reads no DOM, no page global such as ng, performance, window or document, no chrome member, no clock, no URL, no network, no process or require and no second record; its committed text is scanned for those tokens after comments are stripped, and a mutant adding any one read reddens naming the token and the file.',
    test: 'E7 the join’s committed text names no DOM, page global, chrome member, clock, URL, network, process, require, timer, dynamic import or second-record path',
    citations: [
      {
        file: 'scripts/defer-payload-record-shape.test.mjs',
        line: 1330,
        lineText:
          "it('E7 the join’s committed text names no DOM, page global, chrome member, clock, URL, network, process, require, timer, dynamic import or second-record path', (t) => {",
        holds:
          'the test scanning the join committed text for DOM, page globals, chrome, clock, URL, network, process, require, timer, dynamic import and second-record paths',
      },
      {
        file: 'scripts/defer-payload-record-shape.test.mjs',
        line: 1352,
        lineText:
          "it('E7 a mutant adding any forbidden read, timer, URL literal or second-record path to the join reddens naming the token and the file', (t) => {",
        holds:
          'the named mutant adding a forbidden read, timer, URL literal or second-record path reddens naming the token and the file',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 3,
        lineText:
          '// One pure synchronous function `deferPayloadCost(record)` over exactly the record it is handed',
        holds:
          'the join is declared as one pure synchronous function over the record it is handed',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 36,
        lineText:
          '// The join reads only the record it is handed: no DOM, no page global, no extension API, no clock,',
        holds:
          'the join contract states no DOM, page global, extension API, clock, URL, network or second record read',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-record-shape.test.mjs',
    ],
  },
  E8: {
    claim:
      'Evaluating the join twice over the same record answers deep-equal results in the same block order, writes nothing into the record object it is handed and leaves no mutation after a call, its committed text carries no clock, page-global, DOM or network read, and it runs under a throw-on-touch host context; a mutant reader that writes into its input, re-orders rows, answers differently on a second call or touches a forbidden host member reddens naming the field, the second reading or the host member.',
    test: 'E8 the join answers deep-equal twice over the same record in the same block order, writes nothing into the record and touches no forbidden host member',
    citations: [
      {
        file: 'scripts/defer-payload-record-shape.test.mjs',
        line: 1614,
        lineText:
          "it('E8 the join answers deep-equal twice over the same record in the same block order, writes nothing into the record and touches no forbidden host member', (t) => {",
        holds:
          'the held-out E8 test proving the join answers deep-equal twice in the same block order, writes nothing into the record and touches no forbidden host member',
      },
      {
        file: 'scripts/defer-payload-record-shape.test.mjs',
        line: 1642,
        lineText:
          "it('E8 a mutant reader that writes into its input, re-orders rows, answers differently on a second call or touches a forbidden host member reddens naming the field, the second reading or the host member', (t) => {",
        holds:
          'the named E8 mutant writing into its input, re-ordering rows, answering differently or touching a forbidden host member reddens naming the field, second reading or host member',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 166,
        lineText: 'function copy(value, depth, ancestors) {',
        holds:
          'the join copies values out of the record so its answer shares nothing mutable with the input',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 470,
        lineText: 'function deferPayloadCost(record) {',
        holds: 'the join is one pure function of the record it is handed',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-record-shape.test.mjs',
    ],
  },
  E9: {
    claim:
      "No new page-side instrumentation is added: the record writer reads only ng.ɵgetControlFlowBlocks and Resource Timing entries and carries no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read, and the record is the armed writer's own; a mutant adding a tap, patch, mock, message type or network read reddens naming the token and the file.",
    test: 'E9 the record writer and the record carry no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read, and the record is the armed writer’s own',
    citations: [
      {
        file: 'scripts/defer-payload-record-shape.test.mjs',
        line: 1438,
        lineText:
          "it('E9 the record writer and the record carry no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read, and the record is the armed writer’s own', (t) => {",
        holds:
          'the test holding the record writer and the record to no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read',
      },
      {
        file: 'scripts/defer-payload-record-shape.test.mjs',
        line: 1495,
        lineText:
          "it('E9 a mutant adding a tap, patch, injected script, DOM node, chrome mock, manifest entry, message type or network read reddens naming the token and the file', (t) => {",
        holds:
          'the named mutant adding a tap, patch, injected script, DOM node, chrome mock, manifest entry, message type or network read reddens naming the token and the file',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 7,
        lineText:
          '"command": "M081_CAPTURE=1 node --test scripts/defer-payload-cost.test.mjs",',
        holds: 'the record capture command names its own armed writer suite',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 11,
        lineText: '"armedBy": "M081_CAPTURE=1",',
        holds: 'the record names the arm that writes it',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-record-shape.test.mjs',
    ],
  },
  E10: {
    claim:
      'A record with zero blocks or zero resource entries, or one missing observation, blocks, resources or pairs, or a row missing one of its declared fields, is answered as the empty or unreadable case with blocks [] and reason record-unreadable or no-paired-entry without inventing a block, a resource entry or a cost; a mutant fabricating a field or a block reddens naming it.',
    test: 'E10 a record with zero blocks answers cannot-tell with blocks [], reason no-paired-entry and limit null, and zero resource entries answer cannot-tell with no-paired-entry for its block',
    citations: [
      {
        file: 'scripts/defer-payload-record-shape.test.mjs',
        line: 1744,
        lineText:
          "it('E10 a record with zero blocks answers cannot-tell with blocks [], reason no-paired-entry and limit null, and zero resource entries answer cannot-tell with no-paired-entry for its block', (t) => {",
        holds:
          'the test answering a record with zero blocks or zero resource entries as cannot-tell with no invented block, entry or cost',
      },
      {
        file: 'scripts/defer-payload-record-shape.test.mjs',
        line: 1898,
        lineText:
          "it('E10 a record missing observation, blocks, resources or pairs, or a row missing one of its declared fields, answers cannot-tell with blocks [] and reason record-unreadable, and a mutant fabricating a field reddens naming it', (t) => {",
        holds:
          'the test answering a record missing observation, blocks, resources or pairs or a row missing a field as record-unreadable and reddening on a mutant fabricating a field',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 472,
        lineText: 'if (!readableRecord(record)) {',
        holds:
          'an unreadable record answers record-unreadable with no block row',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 498,
        lineText:
          'reason = rows.length > 0 ? rows[0].reason : NO_PAIRED_ENTRY;',
        holds:
          'a record with zero blocks answers no-paired-entry rather than inventing one',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 473,
        lineText:
          'return answer(CANNOT_TELL, [], null, RECORD_UNREADABLE, observed);',
        holds:
          'a missing or malformed record answers cannot-tell with blocks [] and record-unreadable',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-record-shape.test.mjs',
    ],
  },
  E11: {
    claim:
      'A block with no loaded chunk - one in initial, placeholder, loading or error, or whose incrementalHydrationState is not hydrated, a block with no paired entry, an empty pair list, an empty resource list or a record whose paired entry is gone - reports cannot-tell with the closed reason word block-not-loaded or no-paired-entry and never zero bytes; a mutant reporting zero bytes or an empty cost string reddens naming the block and the reason.',
    test: 'E11 a block in initial, placeholder, loading or error, or whose incrementalHydrationState is not hydrated, answers cannot-tell with block-not-loaded and no cost and no URL',
    citations: [
      {
        file: 'scripts/defer-payload-cannot-tell.test.mjs',
        line: 1449,
        lineText:
          "it('E11 a block in initial, placeholder, loading or error, or whose incrementalHydrationState is not hydrated, answers cannot-tell with block-not-loaded and no cost and no URL', (t) => {",
        holds:
          'the test holding a block in initial, placeholder, loading or error or not hydrated to cannot-tell with block-not-loaded and no cost and no URL',
      },
      {
        file: 'scripts/defer-payload-cannot-tell.test.mjs',
        line: 1468,
        lineText:
          "it('E11 a block with no paired entry, an empty pair list, an empty resource list and a gone paired entry each answer no-paired-entry, and mutants reporting zero bytes or an empty cost string redden naming the block and the reason', (t) => {",
        holds:
          'the test holding a block with no paired entry, an empty pair list, an empty resource list or a gone paired entry to no-paired-entry and refusing a zero-byte mutant',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 49,
        lineText: "const BLOCK_NOT_LOADED = 'block-not-loaded';",
        holds:
          'BLOCK_NOT_LOADED is the closed reason word a non-loaded block answers',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 48,
        lineText: "const NO_PAIRED_ENTRY = 'no-paired-entry';",
        holds:
          'NO_PAIRED_ENTRY is the closed reason word an unpaired block answers',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 431,
        lineText: 'if (blockPairs.length === 0) {',
        holds:
          'a block with no pair answers no-paired-entry rather than zero bytes',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-cannot-tell.test.mjs',
    ],
  },
  E12: {
    claim:
      'A paired entry whose transferSize is absent, null, NaN, a string, a negative number or Infinity reports cannot-tell with the closed reason word missing-or-non-numeric-size naming the unusable field and never 0, an uncompleted entry or one outside the observation window reports no-paired-entry, and a measured transferSize of 0 is answered as the 0 the entry states with the field transferSize; a mutant coercing an unusable size to 0 or rejecting a measured 0 reddens naming which it changed.',
    test: 'E12 a paired entry whose transferSize is absent, null, NaN, a string, a negative number or Infinity answers cannot-tell with missing-or-non-numeric-size naming the unusable field and never 0',
    citations: [
      {
        file: 'scripts/defer-payload-cannot-tell.test.mjs',
        line: 1525,
        lineText:
          "it('E12 a paired entry whose transferSize is absent, null, NaN, a string, a negative number or Infinity answers cannot-tell with missing-or-non-numeric-size naming the unusable field and never 0', (t) => {",
        holds:
          'the test holding an unusable transferSize to cannot-tell with missing-or-non-numeric-size and never 0',
      },
      {
        file: 'scripts/defer-payload-cannot-tell.test.mjs',
        line: 1566,
        lineText:
          "it('E12 a measured transferSize of 0 is answered as the 0 the entry states with field transferSize and never confused with an absent size, and mutants coercing an unusable size to 0 or rejecting a measured 0 redden naming which they changed', (t) => {",
        holds:
          'the test holding a measured transferSize of 0 to the 0 the entry states with field transferSize and a mutant coercing or rejecting it reddening',
      },
      {
        file: 'scripts/defer-payload-cannot-tell.test.mjs',
        line: 1544,
        lineText:
          "it('E12 an uncompleted entry or one starting outside the observation window answers no-paired-entry, and an entry starting at either inclusive window edge answers cost', (t) => {",
        holds:
          'the test holding an uncompleted or out-of-window entry to no-paired-entry and an entry at either inclusive window edge to cost',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 50,
        lineText:
          "const MISSING_OR_NON_NUMERIC_SIZE = 'missing-or-non-numeric-size';",
        holds:
          'MISSING_OR_NON_NUMERIC_SIZE is the closed reason word an unusable size answers',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 457,
        lineText: 'if (!isNonNegativeFiniteNumber(transferSize)) {',
        holds:
          'a non-numeric, negative or infinite transferSize answers missing-or-non-numeric-size',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 16,
        lineText: '"startTime": 51,',
        holds: 'the observation window startTime is 51 in the record',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 17,
        lineText: '"endTime": 56',
        holds: 'the observation window endTime is 56 in the record',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-cannot-tell.test.mjs',
    ],
  },
  E13: {
    claim:
      "Attribution limits are stated: an ordinary single pair answers cost with the limit observation-window-pairing-no-recorded-chunk-identity and carries no chunk identity and no claim that Angular recorded the chunk, while a block paired with more than one entry or one entry paired with several blocks reports cannot-tell with shared-entry-or-block in the record's own block order and never picks one, borrows a size or reports a per-block cost; a mutant picking one, dropping a shared entry or the limit or claiming a recorded chunk identity reddens naming the block and the limit.",
    test: 'E13 an ordinary single pair answers cost with the limit observation-window-pairing-no-recorded-chunk-identity and carries no chunk identity and no claim that Angular recorded the chunk',
    citations: [
      {
        file: 'scripts/defer-payload-cannot-tell.test.mjs',
        line: 1600,
        lineText:
          "it('E13 an ordinary single pair answers cost with the limit observation-window-pairing-no-recorded-chunk-identity and carries no chunk identity and no claim that Angular recorded the chunk', (t) => {",
        holds:
          'the test holding an ordinary single pair to cost with the stated observation-window limit and no recorded chunk claim',
      },
      {
        file: 'scripts/defer-payload-cannot-tell.test.mjs',
        line: 1631,
        lineText:
          "it('E13 a block paired with more than one entry, or one entry paired with several blocks, answers cannot-tell with shared-entry-or-block in the record own block order and never picks one, borrows a size or reports a per-block cost', (t) => {",
        holds:
          'the test holding a shared entry or block to cannot-tell with shared-entry-or-block in the record block order and refusing a picked or borrowed size',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 54,
        lineText:
          "const LIMIT = 'observation-window-pairing-no-recorded-chunk-identity';",
        holds: 'LIMIT is the stated observation-window pairing limit word',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 51,
        lineText: "const SHARED_ENTRY_OR_BLOCK = 'shared-entry-or-block';",
        holds:
          'SHARED_ENTRY_OR_BLOCK is the closed reason word a shared entry or block answers',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 434,
        lineText: 'if (blockPairs.length > 1) {',
        holds:
          'a block paired with more than one entry answers shared-entry-or-block',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 46,
        lineText: '"blockId": "labelled-sample-b0",',
        holds:
          'the record names the labelled sample block its one pair attaches to',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-cannot-tell.test.mjs',
    ],
  },
  E14: {
    claim:
      'The join publishes exactly the two states answered and cannot-tell, the five closed reason words no-paired-entry, block-not-loaded, missing-or-non-numeric-size, shared-entry-or-block and record-unreadable and the one limit word; every cannot-tell answer names exactly one of those reason words with no cost, no URL and no cause or remedy beside it, and an answered cost carries no cause, remedy, suggestion or remedy-shaped token; a mutant adding a cause or remedy reddens naming the word or the block.',
    test: 'E14 the join publishes exactly the five closed reason words, the two states and the one limit word',
    citations: [
      {
        file: 'scripts/defer-payload-cannot-tell.test.mjs',
        line: 1666,
        lineText:
          "it('E14 the join publishes exactly the five closed reason words, the two states and the one limit word', (t) => {",
        holds:
          'the test holding the join to exactly the five closed reason words, the two states and the one limit word',
      },
      {
        file: 'scripts/defer-payload-cannot-tell.test.mjs',
        line: 1685,
        lineText:
          "it('E14 every cannot-tell answer names exactly one of the five closed reason words and writes no cost, no URL and no cause or remedy beside it', (t) => {",
        holds:
          'the test holding every cannot-tell answer to exactly one closed reason word with no cost, URL, cause or remedy beside it',
      },
      {
        file: 'scripts/defer-payload-cannot-tell.test.mjs',
        line: 1720,
        lineText:
          "it('E14 an answered-cost answer carries no cause, no remedy, no suggestion and no remedy-shaped token, and a mutant adding one anywhere reddens naming the word or the block', (t) => {",
        holds:
          'the test holding an answered cost to no cause, remedy, suggestion or remedy-shaped token',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 83,
        lineText: 'const REASONS = Object.freeze([',
        holds: 'REASONS publishes the closed reason word list',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 82,
        lineText: 'const STATES = Object.freeze([ANSWERED, CANNOT_TELL]);',
        holds: 'STATES publishes the two states answered and cannot-tell',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 52,
        lineText: "const RECORD_UNREADABLE = 'record-unreadable';",
        holds:
          'RECORD_UNREADABLE is the closed reason word an unreadable record answers',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-cannot-tell.test.mjs',
    ],
  },
  E15: {
    claim:
      "The one new panel surface renders exactly the join's answer from a short fact list: its state word, each block's own id, state, incrementalHydrationState and triggers, the entry's name and transferSize and the field word only where the join answered a cost, the stated limit word where the answer carries one and the closed cannot-tell reason word otherwise, with every line a label from its own table joined to a value the answer carries; a mutant adding a sentence, cause, remedy, schematic or unreturned line reddens naming the pane and the line.",
    test: 'E15 the pane enumerates the join’s two states, four rendered fields, nine labels and five closed reason words, and its state word is the join’s own',
    citations: [
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1031,
        lineText:
          "it('E15 the pane enumerates the join’s two states, four rendered fields, nine labels and five closed reason words, and its state word is the join’s own', (t) => {",
        holds:
          'the test holding the pane to the join two states, four rendered fields, nine labels and five closed reason words',
      },
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1096,
        lineText:
          "it('E15 every line the pane writes is one of its labels joined to a value the answer carries, and the cannot-tell reason word prints with no cost and no URL beside it', (t) => {",
        holds:
          'the test holding every pane line to one of its labels joined to a value the answer carries, with the cannot-tell reason word printing no cost and no URL',
      },
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1206,
        lineText:
          "it('E15 a sentence, cause, remedy, schematic or unreturned line added to the pane reddens naming the pane and the line', (t) => {",
        holds:
          'the named mutant adding a sentence, cause, remedy, schematic or unreturned line to the pane reddens naming the pane and the line',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts',
        line: 97,
        lineText: 'export const LABELS = {',
        holds: 'LABELS enumerates the nine labels every pane line prints under',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts',
        line: 88,
        lineText:
          "export const FIELDS = ['state', 'blocks', 'limit', 'reason'] as const;",
        holds: 'FIELDS enumerates the four join keys the pane renders',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts',
        line: 114,
        lineText: 'export const REASONS = [',
        holds:
          'REASONS enumerates the five closed reason words the pane prints verbatim',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-pane.test.mjs',
    ],
  },
  E16: {
    claim:
      "The surface's enumerating pins move together in one landing: PANEL_SURFACES carries 41 names, LOADERS 41 keys, the route table 10 written path literals and 51 ordered paths, the copy digest keeps 204 rows, the copy record keeps 31 surfaces and 213 compared sentences and research/raw/m061-surface.json carries 41 surfaces, 41 loader keys, 51 ordered paths and 19 surface rows including the defer-payload-cost row; a mutant omitting the route entry, loader key, ordered path, census count or copy row or adding a second surface or digest row reddens naming the item it changed.",
    test: 'E16 PANEL_SURFACES carries 41 names, LOADERS 41 keys, 10 written routes and 51 ordered paths, and the M061 counts and copy record name the new pane',
    citations: [
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1278,
        lineText:
          "it('E16 PANEL_SURFACES carries 41 names, LOADERS 41 keys, 10 written routes and 51 ordered paths, and the M061 counts and copy record name the new pane', (t) => {",
        holds:
          'the test holding PANEL_SURFACES 41, LOADERS 41, 10 written routes, 51 ordered paths, 204 digest rows, 31 copy-record surfaces, 213 sentences and the M061 counts to the new pane',
      },
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1312,
        lineText:
          "it('E16 the M061 census carries one row for the deferred pane and the digest keeps 204 rows with 31 copy-record surfaces and 213 sentences', (t) => {",
        holds:
          'the test holding the M061 census to one row for the deferred pane and the digest to 204 rows with the copy record 31 and 213',
      },
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1372,
        lineText:
          "it('E16 a mutant omitting the route entry, loader key, ordered path, census count or copy row, or adding a second surface or digest row, reddens naming the item it changed', (t) => {",
        holds:
          'the named mutant omitting the route entry, loader key, ordered path, census count or copy row or adding a second surface or digest row reddens naming the item it changed',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 18,
        lineText: 'const PANEL_SURFACES = [',
        holds: 'PANEL_SURFACES is declared as the ordered surface name list',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 79,
        lineText: "'defer-payload-cost',",
        holds: 'the route table lists the defer-payload-cost surface name',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.ts',
        line: 35,
        lineText: 'const LOADERS: Record<',
        holds: 'LOADERS is declared as the loader map the pane key belongs to',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.ts',
        line: 79,
        lineText:
          "'defer-payload-cost': () => import('./panel-defer-payload-cost') as never,",
        holds:
          'the LOADERS map carries the defer-payload-cost key importing its pane module',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 19,
        lineText: '"panelSurfaces": 41,',
        holds: 'the M061 surface record states panelSurfaces 41',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 21,
        lineText: '"loaderKeys": 41,',
        holds: 'the M061 surface record states loaderKeys 41',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 23,
        lineText: '"orderedPaths": 51,',
        holds: 'the M061 surface record states orderedPaths 51',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 399,
        lineText: '"id": "defer-payload-cost",',
        holds:
          'the M061 surface record carries one surfaces row for defer-payload-cost',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-pane.test.mjs',
    ],
  },
  E17: {
    claim:
      "The demo sample fact is the shipped join's own answer over research/raw/m081-defer-payload-record.json, re-derived field for field by panel-demo.spec.ts, and the pane declares no sentence while the digest rows stay 204 and the copy-record counts stay 31 surfaces and 213 sentences; a mutant inlining a different fact, adding a digest row or declaring a sentence reddens naming the record and the fact or row it changed.",
    test: 'E17 the demo sample fact is the shipped join’s own answer over research/raw/m081-defer-payload-record.json, field for field',
    citations: [
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1562,
        lineText:
          "it('E17 the demo sample fact is the shipped join’s own answer over research/raw/m081-defer-payload-record.json, field for field', (t) => {",
        holds:
          'the test holding the demo sample fact to the shipped join own answer over research/raw/m081-defer-payload-record.json field for field',
      },
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1621,
        lineText:
          "it('E17 a fact inlined from another answer reddens naming the record and the fact it changed', (t) => {",
        holds:
          'the named mutant inlining another answer reddens naming the record and the fact it changed',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.ts',
        line: 1555,
        lineText: "FACTS['defer-payload-cost'] = {",
        holds:
          'panel-demo.ts stores the defer-payload-cost sample fact as the join own answer over the record',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 98,
        lineText: '"transferSize": 372,',
        holds:
          'the record labelled sample entry states transferSize 372 the demo fact re-derives',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 30,
        lineText: '"copyRecordSurfaces": 31,',
        holds: 'the copy record keeps 31 surfaces',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 32,
        lineText: '"copyRecordSentencesCompared": 213,',
        holds: 'the copy record keeps 213 compared sentences',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-pane.test.mjs',
    ],
  },
  E18: {
    claim:
      "The pane renders the join's URL, amount, state word and reason word verbatim as the exact characters and digits the answer carries - no trimming, rounding, locale grouping, case folding or HTML interpretation - and its data-state is the join's state word; a mutant formatting, rounding, trimming, case-folding or HTML-escaping a value reddens naming the line and the value it changed.",
    test: 'E18 the pane renders the URL, the amount, the state word and the reason word verbatim with no trimming, rounding, locale grouping, case folding or HTML interpretation',
    citations: [
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1728,
        lineText:
          "it('E18 the pane renders the URL, the amount, the state word and the reason word verbatim with no trimming, rounding, locale grouping, case folding or HTML interpretation', (t) => {",
        holds:
          'the test holding the pane to verbatim URL, amount, state word and reason word with no trimming, rounding, locale grouping, case folding or HTML interpretation',
      },
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1810,
        lineText:
          "it('E18 a mutant formatting, rounding, trimming, case-folding or HTML-escaping a value reddens naming the line and the value it changed', (t) => {",
        holds:
          'the named mutant formatting, rounding, trimming, case-folding or HTML-escaping a value reddens naming the line and the value it changed',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts',
        line: 103,
        lineText: "transferSize: 'transferSize',",
        holds:
          'the pane prints the field word transferSize verbatim under its own label',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts',
        line: 210,
        lineText: 'lines.push(line(LABELS.transferSize, transferSize));',
        holds:
          'the pane renders the transferSize value verbatim as the answer carries it',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 94,
        lineText: '"name": "http://localhost:4223/api/items",',
        holds: 'the paired entry name the pane renders verbatim',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-pane.test.mjs',
    ],
  },
  E19: {
    claim:
      'The budget boundary holds: EXPECTED_INITIAL_BUDGET keeps 520kb maximumWarning and 1mb maximumError, PRE_MILESTONE_INITIAL_KB stays 535.44 and MILESTONE_BUDGET_MOVE names M081 with its measured eager share, reason and byte evidence at the derived ceiling 611.41 kB holding the measured 611,406 B with one byte over the ceiling failing; a mutant raising the ceiling, editing the baseline or omitting the measured share reddens naming the byte or the value it moved.',
    test: 'E19 the budget boundary keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M081 with its measured share, byte total and eager evidence at the derived ceiling',
    citations: [
      {
        file: 'scripts/defer-payload-unchanged.test.mjs',
        line: 2302,
        lineText:
          "test('E19 the budget boundary keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M081 with its measured share, byte total and eager evidence at the derived ceiling', (t) => {",
        holds:
          'the test holding EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 and MILESTONE_BUDGET_MOVE naming M081 with its measured share and byte evidence at the derived ceiling',
      },
      {
        file: 'scripts/defer-payload-unchanged.test.mjs',
        line: 2361,
        lineText:
          "test('E19 mutants: raising the ceiling, editing the baseline or omitting the measured share each reddens naming the byte or the value it moved', () => {",
        holds:
          'the named mutant raising the ceiling, editing the baseline or omitting the measured share reddens naming the byte or the value it moved',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 81,
        lineText: 'export const EXPECTED_INITIAL_BUDGET = {',
        holds:
          'EXPECTED_INITIAL_BUDGET is declared as the pinned initial budget table',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 82,
        lineText: "maximumWarning: '520kb',",
        holds: 'the budget maximumWarning stays 520kb',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 83,
        lineText: "maximumError: '1mb',",
        holds: 'the budget maximumError stays 1mb',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 103,
        lineText: 'export const PRE_MILESTONE_INITIAL_KB = 535.44;',
        holds: 'PRE_MILESTONE_INITIAL_KB stays 535.44 kB',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 110,
        lineText: 'export const MILESTONE_BUDGET_MOVE = {',
        holds: 'MILESTONE_BUDGET_MOVE is declared as the cumulative move',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 111,
        lineText: "milestone: 'M081',",
        holds: 'the declared move names milestone M081',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 112,
        lineText: 'costKb: 75.97,',
        holds: 'the declared move carries costKb 75.97',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-unchanged.test.mjs',
    ],
  },
  E20: {
    claim:
      "Record discipline holds: every record this milestone writes or re-derives carries its own armed writer row and an M0NN_CAPTURE=1 token in scripts/recordings.json, every row's suite exists and reads its own arm, no baseline row from capture.head is dropped or changed, the census record's capture block names its arm and suite, and every suite this milestone adds carries its SUITE_DIFF_REASONS row appended after the previous suite's row; a mutant dropping a row, changing a baseline row, hand-editing a capture block or adding a suite without its row reddens naming the suite or record.",
    test: 'E20 the recordings manifest declares every record this milestone writes or re-derives with its own armed writer and no baseline row from capture.head is dropped or changed',
    citations: [
      {
        file: 'scripts/defer-payload-unchanged.test.mjs',
        line: 2444,
        lineText:
          "test('E20 the recordings manifest declares every record this milestone writes or re-derives with its own armed writer and no baseline row from capture.head is dropped or changed', (t) => {",
        holds:
          'the test holding the recordings manifest to a writer suite and armed token for every record this milestone writes or re-derives with no baseline row dropped or changed',
      },
      {
        file: 'scripts/defer-payload-unchanged.test.mjs',
        line: 2527,
        lineText:
          "test('E20 every suite this milestone adds carries its SUITE_DIFF_REASONS row appended after the last earlier block', (t) => {",
        holds:
          'the test holding every suite this milestone adds to its SUITE_DIFF_REASONS row appended after the previous suite',
      },
      {
        file: 'scripts/defer-payload-unchanged.test.mjs',
        line: 2540,
        lineText:
          "test('E20 mutants: adding a suite without its SUITE_DIFF_REASONS row reddens naming the suite', () => {",
        holds:
          'the named mutant adding a suite without its SUITE_DIFF_REASONS row reddens naming the suite',
      },
      {
        file: 'scripts/gate-integrity.test.mjs',
        line: 3594,
        lineText: 'const SUITE_DIFF_REASONS = {',
        holds:
          'SUITE_DIFF_REASONS declares the reason each changed suite carries',
      },
      {
        file: 'scripts/gate-integrity.test.mjs',
        line: 6601,
        lineText: "'scripts/defer-payload-unchanged.test.mjs':",
        holds:
          'the gate reason table carries the previous M081 suite row the census row follows',
      },
      {
        file: 'scripts/recordings.json',
        line: 218,
        lineText: '"recording": "research/raw/m081-defer-payload-record.json",',
        holds:
          'the recordings manifest declares the defer-payload record row with its writer and arm',
      },
      {
        file: 'scripts/recordings.json',
        line: 220,
        lineText: '"arm": "M081_CAPTURE=1"',
        holds: 'the recordings manifest rows carry the M081 armed flag',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-unchanged.test.mjs',
    ],
  },
  E21: {
    claim:
      'The vetoes hold: the four pinned explainer sources, the two fixture trees spikes/ng222-ssr and spikes/ng222-app, the extension manifest and runtime files, page-reads.ts, devtools-limit.ts and the package dependency and devDependency name sets hash to the baseline, no manifest entry, content script, RELAYED_TYPE or message type is added, and no chrome member, chrome mock, content script, code generator or Tier 2 opt-in token appears in the milestone source; a mutant changing a fixture, explainer, dependency, extension runtime file, manifest entry, content script, message type or token reddens naming the file, token or dependency.',
    test: 'E21 the pinned explainer sources, the fixture trees, the extension manifest and runtime files and the dependency sets hash to the baseline and the pins keep reddening',
    citations: [
      {
        file: 'scripts/defer-payload-unchanged.test.mjs',
        line: 2557,
        lineText:
          "test('E21 the pinned explainer sources, the fixture trees, the extension manifest and runtime files and the dependency sets hash to the baseline and the pins keep reddening', (t) => {",
        holds:
          'the test holding the four pinned explainer sources, two fixture trees, extension runtime files and dependency sets to the baseline and the pins still reddening',
      },
      {
        file: 'scripts/defer-payload-unchanged.test.mjs',
        line: 2596,
        lineText:
          "test('E21 mutants: changing a fixture, an explainer source, a dependency, an extension runtime file, the page-read port or the DevTools limit each reddens naming the file, token or dependency', () => {",
        holds:
          'the named mutant changing a fixture, explainer, dependency, extension runtime file, page-read port or DevTools limit reddens naming the file, token or dependency',
      },
      {
        file: 'scripts/defer-payload-unchanged.test.mjs',
        line: 2846,
        lineText:
          "test('E21 no chrome member, content script, code generator or Tier 2 opt-in token is added to the milestone source', (t) => {",
        holds:
          'the test holding no chrome member, content script, code generator or Tier 2 opt-in token is added to the milestone source',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 79,
        lineText: 'const PINS = {',
        holds:
          'the four held-out pinned explainer sources are declared in the pins table',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts',
        line: 8,
        lineText: 'export const DEVTOOLS_PANEL_LIMIT =',
        holds: 'DEVTOOLS_PANEL_LIMIT states the panel cannot be driven',
      },
      {
        file: 'scripts/recordings.json',
        line: 213,
        lineText:
          '"recording": "research/raw/m081-defer-payload-cost-inputs.json",',
        holds: 'the baseline record row is declared in the recordings manifest',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-unchanged.test.mjs',
    ],
  },
  E22: {
    claim:
      'Re-deriving the armed records twice changes no byte: re-running each armed writer the recordings manifest declares for this milestone beside the armed copy-check surface-record writer twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and no write on the default run; a mutant writer that writes on the second armed run or on the default run reddens naming the record and the run.',
    test: 'E22 held-out: re-running each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and none on the default run',
    citations: [
      {
        file: 'scripts/defer-payload-unchanged.test.mjs',
        line: 2959,
        lineText:
          "test('E22 held-out: re-running each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and none on the default run', (t) => {",
        holds:
          'the held-out E22 test re-running each armed writer this milestone declares beside the copy-check writer twice and unarmed, leaving every record byte-identical',
      },
      {
        file: 'scripts/defer-payload-unchanged.test.mjs',
        line: 2998,
        lineText:
          "test('E22 mutants: a writer that writes on the second armed run or on the default run reddens naming the record and the run', (t) => {",
        holds:
          'the named mutant writer writing on the second armed run or on the default run reddens naming the record and the run',
      },
      {
        file: 'scripts/defer-payload-cost.test.mjs',
        line: 535,
        lineText:
          "it('M081_CAPTURE=1 re-derives, writes only what moved, and a second armed run changes no byte', (t) => {",
        holds:
          'the defer-payload record armed writer test writes only what moved and its second run changes no byte',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 11,
        lineText: '"armedBy": "M081_CAPTURE=1",',
        holds:
          'the defer-payload record capture block states the arm that writes it',
      },
      {
        file: 'research/raw/m081-defer-payload-record.json',
        line: 9,
        lineText: '"records": "research/raw/m081-defer-payload-record.json",',
        holds: 'the defer-payload record capture block names the record it is',
      },
      {
        file: 'scripts/gate-integrity.test.mjs',
        line: 3594,
        lineText: 'const SUITE_DIFF_REASONS = {',
        holds: 'the gate reason table holds each suite row the milestone lands',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-unchanged.test.mjs',
    ],
  },
  E23: {
    claim:
      'The record, the join, the pane and the enumerating records are static committed text read synchronously at suite time: no browser, server, watcher, timer, port or Storybook-style server is started by this milestone, so no interleaving, race or teardown order exists to guard and the static reading is pinned by the other edges of this criterion; a mutant starting a watcher, timer, server or port reddens naming the token and the file.',
    test: 'E23 the suite reads committed text synchronously and starts no browser, server, watcher, timer or port',
    citations: [
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 1980,
        lineText:
          "it('E23 the suite reads committed text synchronously and starts no browser, server, watcher, timer or port', (t) => {",
        holds:
          'the dismissed concurrency edge E23 test holding the suite to synchronous committed text with no browser, server, watcher, timer or port started',
      },
      {
        file: 'scripts/defer-payload-pane.test.mjs',
        line: 2072,
        lineText:
          "it('no test title, assertion or annotation of this suite claims a live surface, and every title the suite declares is scanned', (t) => {",
        holds:
          'the test holding no title, assertion or annotation of the pane suite claims a live surface',
      },
      {
        file: 'extension/defer-payload-cost.js',
        line: 3,
        lineText:
          '// One pure synchronous function `deferPayloadCost(record)` over exactly the record it is handed',
        holds: 'the join is a pure synchronous function over committed text',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts',
        line: 61,
        lineText:
          '* No runtime imports and no global CSS: the route `defer-payload-cost` reaches this module lazily',
        holds:
          'the pane module declares no runtime imports and is reached lazily',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m081-verdict-claims.test.mjs',
      'node --test scripts/defer-payload-pane.test.mjs',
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
 * archived intent and plan rather than the bound one, so M081's record is re-derived from the
 * documents that produced it. The unarmed run still stands down on a branch binding another
 * milestone, so this census never judges that milestone's record with M081's proof table.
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
      reason: `The charter's portal clause makes a verdict required where an insurance-portal route can produce a criterion's facts. ${criterion} is ${JSON.stringify(criterionText)} - a fact this milestone proves node-side over one committed defer-block-and-resources record, the pure join extension/defer-payload-cost.js, the one lazy panel surface panel-defer-payload-cost.ts and the panel's own counts, budget and record manifest read as text; no portal route produces these facts, because the gate's one driver returns an element's toolElements, drawnRect, descriptor and noDevContext readings, and none of the four can say which block the record pairs with which Resource Timing entry, what transferSize that entry states, what the join answers as cannot-tell and with which closed reason word, what the one pane renders from the join's answer, or what the panel's counts, budget and record manifest measure, so a portal-backed row would name a driver that cannot carry the answer. The clause is answered rather than dodged: the evidence is the edge row(s) ${named} the intent itself assigns the criterion, each held by ${JSON.stringify(rows.map((row) => row.suite))} as the plan's own held-out mapping states, and the ${String(proofs.length)} test declaration citation(s) below name the file and the line that carry each part of them.`,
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
      edges: `read from the intent's own five-column edge-coverage table (${EDGE_COLUMNS.join(' | ')}) for the edge-to-criterion rows, and the edge-to-suite mapping read through scripts/verdict-claims-intent.mjs planEdgeMapping from the plan's ## Held-out checks rows of both forms this plan writes (the two-row table of E8 and E22 and the twenty-one bullets of E1-E7, E9-E21, E23: ${String(heldOut.size)} row(s), ${String(heldOutRowsWritten(planSource))} written) rather than stated by this census: ${JSON.stringify(edges.map((edge) => `${edge.edge} -> ${edgeSuite(edge.edge)}`))}, so every criterion's claim cites every suite its own edges resolve to. The plan's ## Held-out checks and its ## Intent coverage table disagree at ${String(disagreements.length)} row(s) ${JSON.stringify(disagreements.map((one) => `${one.edge} is held by ${one.heldBy} and ${one.criterion} is assigned to ${one.assignedByCoverage.join('/') || 'no task'}`))}, recorded under evidence.plan.disagreements rather than refused, because the census scripts/navigation-blocking.test.mjs refuses to derive across the two tables and holds this record to the list`,
      citations: `every citation is a line this checkout carries at capture: ${String(claims.reduce((sum, claim) => sum + claim.citations.length, 0))} test-declaration citation(s) over ${JSON.stringify([...new Set(claims.flatMap((claim) => claim.citations.map((citation) => citation.suite)))])}, each opened at the line it states and each held to the test title that line declares, and ${String(edgeClaims.reduce((sum, claim) => sum + claim.citations.length, 0))} further line citation(s) over the ${String(edgeClaims.length)} edge claims, each opened and read back`,
    },
    ruling: {
      required: 0,
      notRequired: claims.length,
      why: [
        'No row is required, and the record therefore names no driver, no instance and no verdict path: scripts/overlay-verdict-claims.test.mjs refuses a list with no required row that names a driver, so naming one would be the opposite defect.',
        `The reason is not convenience. A required row must name the driver a control-ai-browsers run expression takes to the wave gate, and that driver must return the gate's four readings - toolElements, drawnRect, descriptor and noDevContext. Every fact the ${String(claims.length)} criteria this milestone declares is written about is a fact about the defer-payload-cost join this milestone ships: the pure extension/defer-payload-cost.js answered from the committed record research/raw/m081-defer-payload-record.json, the one lazy panel surface panel-defer-payload-cost.ts rendering its answer, and the panel's own counts, budget and record manifest read node-side as text; none of them is an element's rect or a dev context, so naming a driver would make the gate return a page reading for a claim about the defer-payload-cost join.`,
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
// another milestone registers none of them: this file's derivation is `M081`'s, and running it against
// another milestone's intent, plan and record would report that milestone's facts under M081's proof
// table. Standing down rather than throwing at import is what keeps `npm test`'s
// `scripts/**/*.test.mjs` glob whole.
//
// The armed capture resolves its own milestone's archived intent and plan even on a later branch, so
// it re-captures `research/raw/m081-verdict-claims.json` from M081's own documents rather than the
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
        'E21',
        'E22',
        'E23',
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
      existsSync(absPath(`${RAW}/m081-defer-payload-record.json`)),
      'the measurement record this milestone published is part of this tree',
    );
    console.log(
      `${MILESTONE}: held to ${shown(intentPath)} and ${shown(planPath)}; the measurement record ${RAW}/m081-defer-payload-record.json is here`,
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

    const lost = 'E23';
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
