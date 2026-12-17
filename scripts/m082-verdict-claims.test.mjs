// M082 T007 — the claims census: one claim per success criterion the intent declares, one claim per
// edge the intent's own five-column table binds, and every citation re-resolved on every run by
// opening the file it names and reading the line it states.
//
// The gate reads a claim list for every milestone (scripts/overlay-verdict-claims.test.mjs,
// scripts/guard-verdict-claims.test.mjs, scripts/navigation-blocking.test.mjs), and the census is per
// milestone. This suite is M082's census. Five rules, and none of them reads a fact the tree does not
// carry:
//
//   1. Each criterion, quoted. Every numbered criterion the milestone's own intent declares is ruled
//      exactly once, and its criterionText is the intent's own text, parsed with the routine
//      scripts/overlay-verdict-claims.test.mjs uses, so the quote is compared character for
//      character by the suites that read it as well as by this one. criterionCharacters states the
//      length quoted.
//   2. Each claim's edges, read from the intent. The five columns the owner's ruling makes
//      authoritative (Edge | Criterion | Category | Disposition | Detail) give each criterion the
//      edges it is held by, with the detail cell verbatim, the dismissed panel-drive edge E19
//      included, its disposition cell as written, beside the held-out edges E4 and E18.
//   3. Each claim's suite, read from the plan. This milestone's plan writes its ## Held-out checks as
//      a two-row table (E4 and E18) and eighteen bullets (E1-E3, E5-E17, E19, E20), naming the task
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
// milestone's task that changed a cited line re-captures research/raw/m082-verdict-claims.json from
// M082's own archived intent and plan, so M082_CAPTURE=1 on such a branch derives M082's documents
// and writes M082's record rather than reading the bound milestone's documents into it.
//
// The intent is asked of scripts/verdict-claims-intent.mjs, so the archive move is that resolver's
// decision and not a second one taken here.
//
// M082_CAPTURE=1 arms the one write. It re-derives, compares, and writes only when a value moved, so
// two armed runs leave the file byte-identical; a default run reads the file, asserts it is exactly
// what this head derives, and asserts its own bytes did not move:
//
//   M082_CAPTURE=1 node --test scripts/m082-verdict-claims.test.mjs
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
const SUITE_REL = 'scripts/m082-verdict-claims.test.mjs';
const RAW = 'research/raw';

/**
 * The first characters of a project-directory path, kept apart so this file names no such reference
 * and the archive-path census records none of its own here. It is used only to reach the state file.
 */
const DOTTED = '.' + 'project';

/** The milestone this census is the census of. A branch binding another milestone is refused. */
const OWN_MILESTONE = 'M082';

/**
 * The record this file writes, named as a literal as well as derived so the suites that subtract a
 * record its own census holds open find the exact spelling and the arm they read. The assertion in
 * derive keeps the two spellings one.
 */
const CLAIMS_REL = 'research/raw/m082-verdict-claims.json';
const CLAIMS_PATH = join(ROOT, ...CLAIMS_REL.split('/'));
const CLAIMS_NAMED = 'research/raw/m082-verdict-claims.json';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M082_CAPTURE';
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
 * The suites this milestone ships that a claim may cite: the trigger-payoff suite T002 landed for
 * SC1, the record-shape suite T003 landed for SC2, the cannot-tell suite T004 landed for SC3, the
 * pane suite T005 landed for SC4 and the unchanged suite T006 landed for SC5. They are the files
 * this census may cite and the files the plan's held-out rows and bullets are held to, so a claim
 * cannot cite a suite this milestone did not land and a plan row cannot point outside them.
 */
const MILESTONE_SUITES = Object.freeze([
  'scripts/trigger-payoff.test.mjs',
  'scripts/trigger-payoff-record-shape.test.mjs',
  'scripts/trigger-payoff-cannot-tell.test.mjs',
  'scripts/trigger-payoff-pane.test.mjs',
  'scripts/trigger-payoff-unchanged.test.mjs',
]);

/**
 * How many test declarations each cited suite carries at this head: twenty-nine for the
 * trigger-payoff suite T002 landed, thirteen for the record-shape suite T003 landed, sixteen for
 * the cannot-tell suite T004 landed, ten for the pane suite T005 landed and twenty for the
 * unchanged suite T006 landed. Pinned so a suite that is emptied or truncated reddens here instead
 * of passing vacuously.
 */
const SUITE_DECLARATIONS = Object.freeze({
  'scripts/trigger-payoff.test.mjs': 29,
  'scripts/trigger-payoff-record-shape.test.mjs': 13,
  'scripts/trigger-payoff-cannot-tell.test.mjs': 16,
  'scripts/trigger-payoff-pane.test.mjs': 10,
  'scripts/trigger-payoff-unchanged.test.mjs': 20,
});

/**
 * What proves each criterion, in the order a reader should read it. Every entry is a test declaration:
 * the census suites hold a record to a title its suite declares, so the citation carries the title and
 * the line, and this suite refuses a line that is not the line declaring it. The first citation is the
 * one the row's suite and test fields name. Which suites a criterion must cite is not decided here:
 * derive reads the plan's held-out mapping and requires every suite an edge of the criterion resolves
 * to, so the plan is the statement and this table is the evidence beside it.
 */
const PROOFS = Object.freeze({
  SC1: [
    {
      suite: 'scripts/trigger-payoff.test.mjs',
      test: 'E1 the block whose recorded before and after states differ answers one moved row naming the block, its configured trigger strings verbatim in record order and the before and after state and incrementalHydrationState, with the stated limit',
      line: 1332,
      lineText:
        "it('E1 the block whose recorded before and after states differ answers one moved row naming the block, its configured trigger strings verbatim in record order and the before and after state and incrementalHydrationState, with the stated limit', (t) => {",
      holds:
        'the test holding the moved block to one finding naming the block, its configured trigger strings verbatim and the before and after state words',
    },
    {
      suite: 'scripts/trigger-payoff.test.mjs',
      test: 'E1 E9 a block whose recorded before and after states are equal answers cannot-tell with no-observed-move and never a movement',
      line: 1399,
      lineText:
        "it('E1 E9 a block whose recorded before and after states are equal answers cannot-tell with no-observed-move and never a movement', (t) => {",
      holds:
        'the test holding an equal-state block to cannot-tell with no-observed-move and never a movement',
    },
    {
      suite: 'scripts/trigger-payoff.test.mjs',
      test: 'E2 the trigger strings are the after observation’s own triggers array alone: verbatim, in the record’s order, never borrowed, re-ordered or de-duplicated',
      line: 1522,
      lineText:
        "it('E2 the trigger strings are the after observation’s own triggers array alone: verbatim, in the record’s order, never borrowed, re-ordered or de-duplicated', (t) => {",
      holds:
        'the test holding the trigger strings to the after observation own triggers array verbatim in record order with no borrowing or re-ordering',
    },
    {
      suite: 'scripts/trigger-payoff.test.mjs',
      test: 'E3 the trigger strings and state words are exact code points: no trimming, case folding, Unicode normalisation or HTML escaping',
      line: 1571,
      lineText:
        "it('E3 the trigger strings and state words are exact code points: no trimming, case folding, Unicode normalisation or HTML escaping', (t) => {",
      holds:
        'the test holding the trigger strings and state words to exact code points with no trimming, case folding, normalisation or HTML escaping',
    },
    {
      suite: 'scripts/trigger-payoff.test.mjs',
      test: 'E20 N1 N7 the moved finding states the observation-window pairing limit, names no fired trigger and adds no cause, remedy, schematic or modern-Angular pattern',
      line: 1629,
      lineText:
        "it('E20 N1 N7 the moved finding states the observation-window pairing limit, names no fired trigger and adds no cause, remedy, schematic or modern-Angular pattern', (t) => {",
      holds:
        'the test holding the moved finding to the stated observation-window pairing limit, no fired trigger and no cause, remedy or schematic',
    },
  ],
  SC2: [
    {
      suite: 'scripts/trigger-payoff-record-shape.test.mjs',
      test: 'E5 the record observation rows, block rows and observation object carry exactly the join’s published DEFER_FIELDS and PAIRING_FIELDS in the committed order',
      line: 1188,
      lineText:
        "it('E5 the record observation rows, block rows and observation object carry exactly the join’s published DEFER_FIELDS and PAIRING_FIELDS in the committed order', (t) => {",
      holds:
        'the test holding the record rows and observation object to exactly the join published DEFER_FIELDS and PAIRING_FIELDS in committed order',
    },
    {
      suite: 'scripts/trigger-payoff-record-shape.test.mjs',
      test: 'E5 the join reads no top-level record field outside observation, observations and blocks, and a mutant reading one reddens naming the field and both lists',
      line: 1347,
      lineText:
        "it('E5 the join reads no top-level record field outside observation, observations and blocks, and a mutant reading one reddens naming the field and both lists', (t) => {",
      holds:
        'the test holding the join to no top-level record field outside observation, observations and blocks with a mutant reading one reddening',
    },
    {
      suite: 'scripts/trigger-payoff-record-shape.test.mjs',
      test: 'E6 the join’s committed text names no DOM, page global, chrome member, clock, URL, network, process, require, timer, dynamic import or second-record path',
      line: 1397,
      lineText:
        "it('E6 the join’s committed text names no DOM, page global, chrome member, clock, URL, network, process, require, timer, dynamic import or second-record path', (t) => {",
      holds:
        'the test scanning the join committed text for DOM, page globals, chrome members, clock, URL, network, process, require, timer, dynamic import and second-record paths',
    },
    {
      suite: 'scripts/trigger-payoff-record-shape.test.mjs',
      test: 'E7 the record writer and the record carry no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read, and the record is the armed writer’s own',
      line: 1509,
      lineText:
        "it('E7 the record writer and the record carry no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read, and the record is the armed writer’s own', (t) => {",
      holds:
        'the test holding the record writer and the record to no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read',
    },
    {
      suite: 'scripts/trigger-payoff-record-shape.test.mjs',
      test: 'E4 the join answers deep-equal twice over the same record in the same block order, writes nothing into the record and touches no forbidden host member',
      line: 1685,
      lineText:
        "it('E4 the join answers deep-equal twice over the same record in the same block order, writes nothing into the record and touches no forbidden host member', (t) => {",
      holds:
        'the held-out E4 test holding the join to deep-equal answers twice, no write into the record and no forbidden host member touched',
    },
    {
      suite: 'scripts/trigger-payoff-record-shape.test.mjs',
      test: 'E8 a record with zero blocks answers cannot-tell with blocks [], reason no-paired-observation and limit null, and zero observation rows answer cannot-tell with no-paired-observation for its block',
      line: 1817,
      lineText:
        "it('E8 a record with zero blocks answers cannot-tell with blocks [], reason no-paired-observation and limit null, and zero observation rows answer cannot-tell with no-paired-observation for its block', (t) => {",
      holds:
        'the test answering a record with zero blocks or zero observation rows as cannot-tell with no-paired-observation and no invented block',
    },
    {
      suite: 'scripts/trigger-payoff-record-shape.test.mjs',
      test: 'E8 a record missing observation, observations or blocks, or a row missing one of its declared fields, answers cannot-tell with blocks [] and reason record-unreadable, and a mutant fabricating a field reddens naming it',
      line: 1977,
      lineText:
        "it('E8 a record missing observation, observations or blocks, or a row missing one of its declared fields, answers cannot-tell with blocks [] and reason record-unreadable, and a mutant fabricating a field reddens naming it', (t) => {",
      holds:
        'the test answering a malformed record or row as cannot-tell with record-unreadable and refusing a fabricated field by name',
    },
  ],
  SC3: [
    {
      suite: 'scripts/trigger-payoff-cannot-tell.test.mjs',
      test: 'E9 a block whose before and after state and incrementalHydrationState are equal answers cannot-tell with no-observed-move and never a trigger string, a state value or a movement',
      line: 633,
      lineText:
        "it('E9 a block whose before and after state and incrementalHydrationState are equal answers cannot-tell with no-observed-move and never a trigger string, a state value or a movement', (t) => {",
      holds:
        'the test holding an equal-state block to cannot-tell with no-observed-move and no trigger string, state value or movement',
    },
    {
      suite: 'scripts/trigger-payoff-cannot-tell.test.mjs',
      test: 'E9 a mutant naming a trigger or a state movement for an equal-state block reddens naming the block and the reason',
      line: 751,
      lineText:
        "it('E9 a mutant naming a trigger or a state movement for an equal-state block reddens naming the block and the reason', (t) => {",
      holds:
        'the named mutant naming a trigger or state movement for an equal-state block reddening naming the block and the reason',
    },
    {
      suite: 'scripts/trigger-payoff-cannot-tell.test.mjs',
      test: 'E10 a block with no paired before or after observation, a block naming an observation the record does not carry and a record with zero observation rows each answer cannot-tell with no-paired-observation',
      line: 820,
      lineText:
        "it('E10 a block with no paired before or after observation, a block naming an observation the record does not carry and a record with zero observation rows each answer cannot-tell with no-paired-observation', (t) => {",
      holds:
        'the test holding a block with no paired observation and a record with zero observations to cannot-tell with no-paired-observation',
    },
    {
      suite: 'scripts/trigger-payoff-cannot-tell.test.mjs',
      test: 'E10 a block whose after observation carries zero configured trigger strings and a crafted observation carrying a triggers array with no string entry each answer cannot-tell with zero-configured-triggers and never invent or coerce a trigger',
      line: 899,
      lineText:
        "it('E10 a block whose after observation carries zero configured trigger strings and a crafted observation carrying a triggers array with no string entry each answer cannot-tell with zero-configured-triggers and never invent or coerce a trigger', (t) => {",
      holds:
        'the test holding zero configured trigger strings and a non-string trigger entry to zero-configured-triggers or record-unreadable with no invented trigger',
    },
    {
      suite: 'scripts/trigger-payoff-cannot-tell.test.mjs',
      test: 'E11 a block whose beforeId and afterId name the same observation, two blocks naming the same observations, an observation paired into the wrong side and an observation row that is no object each answer cannot-tell and never borrow a movement from a neighbour observation',
      line: 1081,
      lineText:
        "it('E11 a block whose beforeId and afterId name the same observation, two blocks naming the same observations, an observation paired into the wrong side and an observation row that is no object each answer cannot-tell and never borrow a movement from a neighbour observation', (t) => {",
      holds:
        'the test holding shared, duplicated, wrong-side and wrong-block observations to cannot-tell and refusing a borrowed movement',
    },
    {
      suite: 'scripts/trigger-payoff-cannot-tell.test.mjs',
      test: 'E11 an ordinary moved pair answers moved with the stated observation-window pairing limit, names no fired trigger, no chunk identity and no timestamp claim, and carries no cause or remedy',
      line: 1161,
      lineText:
        "it('E11 an ordinary moved pair answers moved with the stated observation-window pairing limit, names no fired trigger, no chunk identity and no timestamp claim, and carries no cause or remedy', (t) => {",
      holds:
        'the test holding an ordinary moved pair to the stated observation-window pairing limit with no fired trigger, chunk identity, timestamp claim, cause or remedy',
    },
    {
      suite: 'scripts/trigger-payoff-cannot-tell.test.mjs',
      test: 'E12 the join publishes exactly the five closed reason words, the two states, the two outcomes and the one limit word',
      line: 1323,
      lineText:
        "it('E12 the join publishes exactly the five closed reason words, the two states, the two outcomes and the one limit word', (t) => {",
      holds:
        'the test holding the join to exactly the five closed reason words, two states, two outcomes and one limit word',
    },
    {
      suite: 'scripts/trigger-payoff-cannot-tell.test.mjs',
      test: 'E12 every cannot-tell answer carries exactly one of the five reason words and writes no trigger string and no state value beside it',
      line: 1360,
      lineText:
        "it('E12 every cannot-tell answer carries exactly one of the five reason words and writes no trigger string and no state value beside it', (t) => {",
      holds:
        'the test holding every cannot-tell answer to one closed reason word with no trigger string or state value beside it',
    },
    {
      suite: 'scripts/trigger-payoff-cannot-tell.test.mjs',
      test: 'E12 every moved answer carries no cause, remedy, suggestion, schematic or modern-Angular token, the join committed code names none, and mutants redden naming the word or the block',
      line: 1429,
      lineText:
        "it('E12 every moved answer carries no cause, remedy, suggestion, schematic or modern-Angular token, the join committed code names none, and mutants redden naming the word or the block', (t) => {",
      holds:
        'the test holding every moved answer and the join committed code to no cause, remedy, suggestion, schematic or modern-Angular token',
    },
  ],
  SC4: [
    {
      suite: 'scripts/trigger-payoff-pane.test.mjs',
      test: 'E14 the pane enumerates the join’s two states, four rendered fields, nine labels and five closed reason words, and its state word is the join’s own',
      line: 1169,
      lineText:
        "it('E14 the pane enumerates the join’s two states, four rendered fields, nine labels and five closed reason words, and its state word is the join’s own', (t) => {",
      holds:
        'the test holding the pane to the join two states, four rendered fields, nine labels and five closed reason words with its state word the join own',
    },
    {
      suite: 'scripts/trigger-payoff-pane.test.mjs',
      test: 'E14 every line it writes is its own label joined to a value the answer carries, moved values render verbatim and a cannot-tell row prints its reason with no trigger string and no state movement',
      line: 1310,
      lineText:
        "it('E14 every line it writes is its own label joined to a value the answer carries, moved values render verbatim and a cannot-tell row prints its reason with no trigger string and no state movement', (t) => {",
      holds:
        'the test holding every pane line to its own label joined to a carried value, with moved values verbatim and cannot-tell reason-only',
    },
    {
      suite: 'scripts/trigger-payoff-pane.test.mjs',
      test: 'E14 a sentence, a cause, a remedy, a schematic or an unreturned line added to the pane reddens naming the pane and the line, and a trimmed, rounded or reshaped value reddens naming the pane and the call',
      line: 1534,
      lineText:
        "it('E14 a sentence, a cause, a remedy, a schematic or an unreturned line added to the pane reddens naming the pane and the line, and a trimmed, rounded or reshaped value reddens naming the pane and the call', (t) => {",
      holds:
        'the named pane mutants adding a sentence, cause, remedy, schematic, unreturned line or formatting reddening naming the pane and the line or call',
    },
    {
      suite: 'scripts/trigger-payoff-pane.test.mjs',
      test: 'E13 PANEL_SURFACES carries 42 names, LOADERS 42 keys, the route table 10 written path literals and 52 ordered paths, the digest 204 rows, the copy record 31 surfaces and 213 sentences, and M061 42/42/52 with 20 surface rows',
      line: 1709,
      lineText:
        "it('E13 PANEL_SURFACES carries 42 names, LOADERS 42 keys, the route table 10 written path literals and 52 ordered paths, the digest 204 rows, the copy record 31 surfaces and 213 sentences, and M061 42/42/52 with 20 surface rows', (t) => {",
      holds:
        'the test holding PANEL_SURFACES 42, LOADERS 42, ten written route literals, 52 ordered paths, digest 204, copy record 31 surfaces and 213 sentences and M061 42/42/52 with 20 surface rows',
    },
    {
      suite: 'scripts/trigger-payoff-pane.test.mjs',
      test: 'E13 the sample fact is the shipped join’s own answer over the recorded record, field for field, and a fact inlined from another answer reddens naming the record and the fact it changed',
      line: 1906,
      lineText:
        "it('E13 the sample fact is the shipped join’s own answer over the recorded record, field for field, and a fact inlined from another answer reddens naming the record and the fact it changed', (t) => {",
      holds:
        'the test holding the demo sample fact to the shipped join own answer over the recorded record field for field',
    },
    {
      suite: 'scripts/trigger-payoff-pane.test.mjs',
      test: 'E13 the budget keeps 520kb/1mb and 535.44 kB, declares the M082 75.99 kB move to the 611.43 kB ceiling and measured 611,424 B inside it',
      line: 1982,
      lineText:
        "it('E13 the budget keeps 520kb/1mb and 535.44 kB, declares the M082 75.99 kB move to the 611.43 kB ceiling and measured 611,424 B inside it', (t) => {",
      holds:
        'the test holding the budget to 520kb/1mb and 535.44 kB with the M082 75.99 kB move to the 611.43 kB ceiling and measured 611,424 B inside it',
    },
    {
      suite: 'scripts/trigger-payoff-pane.test.mjs',
      test: 'E19 the suite reads committed text synchronously and starts no browser, server, watcher, timer or port',
      line: 2068,
      lineText:
        "it('E19 the suite reads committed text synchronously and starts no browser, server, watcher, timer or port', (t) => {",
      holds:
        'the dismissed concurrency edge test holding the pane suite to synchronous committed text with no browser, server, watcher, timer or port started',
    },
    {
      suite: 'scripts/trigger-payoff-pane.test.mjs',
      test: 'E19 no test title, assertion or annotation of this suite claims a live surface or live capture, and every title the suite declares is scanned',
      line: 2162,
      lineText:
        "it('E19 no test title, assertion or annotation of this suite claims a live surface or live capture, and every title the suite declares is scanned', (t) => {",
      holds:
        'the test holding no pane test title, assertion or annotation to a live surface or live capture claim',
    },
  ],
  SC5: [
    {
      suite: 'scripts/trigger-payoff-unchanged.test.mjs',
      test: 'E15 the budget boundary keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M082 with its measured share, byte total and eager evidence at the derived ceiling',
      line: 2422,
      lineText:
        "test('E15 the budget boundary keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M082 with its measured share, byte total and eager evidence at the derived ceiling', (t) => {",
      holds:
        'the test holding EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M082 at its derived ceiling',
    },
    {
      suite: 'scripts/trigger-payoff-unchanged.test.mjs',
      test: 'E15 mutants: raising the ceiling, editing the baseline or omitting the measured share each reddens naming the byte or the value it moved',
      line: 2481,
      lineText:
        "test('E15 mutants: raising the ceiling, editing the baseline or omitting the measured share each reddens naming the byte or the value it moved', () => {",
      holds:
        'the named budget mutants raising the ceiling, editing the baseline or omitting the measured share reddening naming the byte or value moved',
    },
    {
      suite: 'scripts/trigger-payoff-unchanged.test.mjs',
      test: 'E16 the recordings manifest declares every record this milestone writes or re-derives with its own armed writer and no baseline row from capture.head is dropped or changed',
      line: 2564,
      lineText:
        "test('E16 the recordings manifest declares every record this milestone writes or re-derives with its own armed writer and no baseline row from capture.head is dropped or changed', (t) => {",
      holds:
        'the test holding the recordings manifest to an armed writer for every milestone record and no baseline row dropped or changed',
    },
    {
      suite: 'scripts/trigger-payoff-unchanged.test.mjs',
      test: 'E16 every suite this milestone adds carries its SUITE_DIFF_REASONS row appended after the last earlier block',
      line: 2663,
      lineText:
        "test('E16 every suite this milestone adds carries its SUITE_DIFF_REASONS row appended after the last earlier block', (t) => {",
      holds:
        'the test holding every suite this milestone adds to its SUITE_DIFF_REASONS row appended after the last earlier block',
    },
    {
      suite: 'scripts/trigger-payoff-unchanged.test.mjs',
      test: 'E17 the pinned explainer sources, the fixture trees, the extension manifest and runtime files and the dependency sets hash to the baseline and the pins keep reddening',
      line: 2699,
      lineText:
        "test('E17 the pinned explainer sources, the fixture trees, the extension manifest and runtime files and the dependency sets hash to the baseline and the pins keep reddening', (t) => {",
      holds:
        'the test holding the four pinned explainer sources, two fixture trees, extension runtime files and dependency sets to the baseline with the pins still reddening',
    },
    {
      suite: 'scripts/trigger-payoff-unchanged.test.mjs',
      test: 'E17 no chrome member, content script, code generator or Tier 2 opt-in token is added to the milestone source',
      line: 2988,
      lineText:
        "test('E17 no chrome member, content script, code generator or Tier 2 opt-in token is added to the milestone source', (t) => {",
      holds:
        'the test holding no chrome member, content script, code generator or Tier 2 opt-in token is added to the milestone source',
    },
    {
      suite: 'scripts/trigger-payoff-unchanged.test.mjs',
      test: 'E18 held-out: re-running each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and none on the default run',
      line: 3101,
      lineText:
        "test('E18 held-out: re-running each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and none on the default run', (t) => {",
      holds:
        'the held-out E18 test re-running each armed writer twice and unarmed leaving every record byte-identical with no write on the second or default run',
    },
    {
      suite: 'scripts/trigger-payoff-unchanged.test.mjs',
      test: 'E18 mutants: a writer that writes on the second armed run or on the default run reddens naming the record and the run',
      line: 3144,
      lineText:
        "test('E18 mutants: a writer that writes on the second armed run or on the default run reddens naming the record and the run', (t) => {",
      holds:
        'the named writer mutants writing on the second armed run or the default run reddening naming the record and the run',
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
    edge: 'E1',
    claim:
      'A defer block whose recorded before and after observations differ in state or incrementalHydrationState answers one moved finding naming the block, each configured trigger string verbatim in the record order and the before and after state and incrementalHydrationState words; a block whose before and after state words are equal answers cannot-tell with no-observed-move and never reports a movement the record does not carry.',
    test: 'E1 the block whose recorded before and after states differ answers one moved row naming the block, its configured trigger strings verbatim in record order and the before and after state and incrementalHydrationState, with the stated limit',
    citations: [
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 1332,
        lineText:
          "it('E1 the block whose recorded before and after states differ answers one moved row naming the block, its configured trigger strings verbatim in record order and the before and after state and incrementalHydrationState, with the stated limit', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 1399,
        lineText:
          "it('E1 E9 a block whose recorded before and after states are equal answers cannot-tell with no-observed-move and never a movement', (t) => {",
        holds:
          'the equal-state boundary test answering cannot-tell with no-observed-move and never a movement',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 444,
        lineText: 'if (beforeState === afterState && beforeIh === afterIh) {',
        holds:
          'the join compares the before and after state and incrementalHydrationState values before answering a moved row',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 445,
        lineText: 'return cannotRow(block, NO_OBSERVED_MOVE);',
        holds:
          'an equal before and after pair answers cannot-tell with the closed no-observed-move reason word',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 447,
        lineText: 'return movedRow(block, before, after);',
        holds:
          'a differing recorded pair answers the one moved row carrying the before and after observation values',
      },
      {
        file: 'research/raw/m082-trigger-payoff-record.json',
        line: 25,
        lineText: '"state": "initial",',
        holds:
          'the committed SSR-fixture before observation records state initial',
      },
      {
        file: 'research/raw/m082-trigger-payoff-record.json',
        line: 51,
        lineText: '"state": "complete",',
        holds:
          'the committed SSR-fixture after observation records state complete',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E2: {
    edge: 'E2',
    claim:
      'The trigger strings named in a moved finding are the after observation own triggers values alone, each verbatim and in the record own order, with no hardcoded trigger, no trigger from another block or the before field, no re-ordering and no de-duplicating; a mutant naming another trigger, re-ordering, de-duplicating or dropping a string reddens naming the block and the string it changed.',
    test: 'E2 the trigger strings are the after observation’s own triggers array alone: verbatim, in the record’s order, never borrowed, re-ordered or de-duplicated',
    citations: [
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 1522,
        lineText:
          "it('E2 the trigger strings are the after observation’s own triggers array alone: verbatim, in the record’s order, never borrowed, re-ordered or de-duplicated', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 1763,
        lineText:
          "it('a mutant re-ordering the trigger array reddens naming the block and the order it changed', (t) => {",
        holds:
          'the named mutant re-ordering the trigger array reddening naming the block and the order it changed',
      },
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 1786,
        lineText:
          "it('a mutant de-duplicating the trigger array reddens naming the block and the string it dropped', (t) => {",
        holds:
          'the named mutant de-duplicating the trigger array reddening naming the block and the string it dropped',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 383,
        lineText: "copy(fieldOf(after, 'triggers'), 0, new Set()),",
        holds:
          'the moved row copies the after observation triggers array verbatim in the record order',
      },
      {
        file: 'research/raw/m082-trigger-payoff-record.json',
        line: 38,
        lineText: '"hydrate on interaction",',
        holds:
          'the committed record carries the configured trigger string hydrate on interaction verbatim',
      },
      {
        file: 'research/raw/m082-trigger-payoff-record.json',
        line: 39,
        lineText: '"on idle"',
        holds:
          'the committed record carries the configured trigger string on idle verbatim',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E3: {
    edge: 'E3',
    claim:
      'Each rendered trigger string, state word and incrementalHydrationState word is the exact code points the record carries, with no trimming, case folding, Unicode normalisation, HTML escaping, locale grouping or other formatting; a mutant trimming, case-folding, normalising or escaping a trigger string or trimming the triggers array reddens naming the block and the value it changed.',
    test: 'E3 the trigger strings and state words are exact code points: no trimming, case folding, Unicode normalisation or HTML escaping',
    citations: [
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 1571,
        lineText:
          "it('E3 the trigger strings and state words are exact code points: no trimming, case folding, Unicode normalisation or HTML escaping', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 1987,
        lineText:
          "it('a mutant trimming or case-folding a trigger string reddens naming the block and the exact value it changed', (t) => {",
        holds:
          'the named mutant trimming or case-folding a trigger string reddening naming the block and the exact value it changed',
      },
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 2031,
        lineText:
          "it('a mutant trimming the trigger array reddens naming the block and the array it changed', (t) => {",
        holds:
          'the named mutant trimming the triggers array reddening naming the block and the array it changed',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 36,
        lineText:
          '// and no row, value or word is trimmed, normalised, rounded, re-ordered, de-duplicated or',
        holds:
          'the join contract states that no row, value or word is trimmed, normalised, rounded, re-ordered, de-duplicated or re-formatted',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 384,
        lineText: "fieldOf(before, 'state'),",
        holds:
          'the moved row carries the before observation state word verbatim',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 386,
        lineText: "fieldOf(after, 'state'),",
        holds:
          'the moved row carries the after observation state word verbatim',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E4: {
    edge: 'E4',
    claim:
      'Evaluating the pure join twice over the same record answers deep-equal results in the same block order, writes nothing into the record object it is handed and leaves no mutation after a call; its committed text carries no clock, page-global, DOM or network read, proved with a throw-on-touch host context, and a mutant reader that writes into its input, re-orders rows, drifts on a second call or touches a forbidden host member reddens naming the field, the second reading or the host member.',
    test: 'E4 the join answers deep-equal twice over the same record in the same block order, writes nothing into the record and touches no forbidden host member',
    citations: [
      {
        file: 'scripts/trigger-payoff-record-shape.test.mjs',
        line: 1685,
        lineText:
          "it('E4 the join answers deep-equal twice over the same record in the same block order, writes nothing into the record and touches no forbidden host member', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-record-shape.test.mjs',
        line: 1719,
        lineText:
          "it('E4 a mutant reader that writes into its input, re-orders rows, answers differently on a second call or touches a forbidden host member reddens naming the field, the second reading or the host member', (t) => {",
        holds:
          'the named E4 mutant writing into its input, re-ordering rows, drifting or touching a forbidden host member reddening naming the field, second reading or host member',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 456,
        lineText: 'function triggerPayoff(record) {',
        holds: 'the join is one pure function of the record it is handed',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 157,
        lineText: 'function copy(value, depth, ancestors) {',
        holds:
          'the join copies values out of the record so its answer shares nothing mutable with the input',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E5: {
    edge: 'E5',
    claim:
      'The join inputs are exactly the record fields this milestone writes - the nine defer block fields type, state, incrementalHydrationState, hasErrorBlock, loadingBlock, placeholderBlock, triggers, hostNode and rootNodes plus the record own before/after observation pairing fields - published as one field list on both the record and the join; a field outside that list, a row missing a declared field or a join reading a top-level field outside observation, observations and blocks reddens naming the field and both lists.',
    test: 'E5 the record observation rows, block rows and observation object carry exactly the join’s published DEFER_FIELDS and PAIRING_FIELDS in the committed order',
    citations: [
      {
        file: 'scripts/trigger-payoff-record-shape.test.mjs',
        line: 1188,
        lineText:
          "it('E5 the record observation rows, block rows and observation object carry exactly the join’s published DEFER_FIELDS and PAIRING_FIELDS in the committed order', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-record-shape.test.mjs',
        line: 1347,
        lineText:
          "it('E5 the join reads no top-level record field outside observation, observations and blocks, and a mutant reading one reddens naming the field and both lists', (t) => {",
        holds:
          'the test holding the join to no top-level record field outside observation, observations and blocks with a mutant reading one reddening naming the field',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 60,
        lineText: 'const DEFER_FIELDS = Object.freeze([',
        holds: 'DEFER_FIELDS publishes the nine defer block field names',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 71,
        lineText: 'const PAIRING_FIELDS = Object.freeze([',
        holds:
          'PAIRING_FIELDS publishes the observation-window pairing field names',
      },
      {
        file: 'research/raw/m082-trigger-payoff-record.json',
        line: 14,
        lineText: '"observation": {',
        holds: 'the committed record carries its observation object',
      },
      {
        file: 'research/raw/m082-trigger-payoff-record.json',
        line: 19,
        lineText: '"observations": [',
        holds: 'the committed record carries its observations list',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E6: {
    edge: 'E6',
    claim:
      'The join reads no DOM, no page global such as ng, performance, window or document, no chrome member, no clock, no URL, no network, no process or require and no second record; its committed text is scanned for those tokens after comments and string literals are masked, and a mutant adding any one read, timer, URL literal or second-record path reddens naming the token and the file.',
    test: 'E6 the join’s committed text names no DOM, page global, chrome member, clock, URL, network, process, require, timer, dynamic import or second-record path',
    citations: [
      {
        file: 'scripts/trigger-payoff-record-shape.test.mjs',
        line: 1397,
        lineText:
          "it('E6 the join’s committed text names no DOM, page global, chrome member, clock, URL, network, process, require, timer, dynamic import or second-record path', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-record-shape.test.mjs',
        line: 1419,
        lineText:
          "it('E6 a mutant adding any forbidden read, timer, URL literal or second-record path to the join reddens naming the token and the file', (t) => {",
        holds:
          'the named mutant adding a forbidden read, timer, URL literal or second-record path to the join reddening naming the token and the file',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 3,
        lineText:
          '// One pure synchronous function `triggerPayoff(record)` over exactly the record it is handed',
        holds:
          'the join is declared as one pure synchronous function over exactly the record it is handed',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 39,
        lineText:
          '// The join reads only the record it is handed: no DOM, no page global, no extension API, no clock,',
        holds:
          'the join contract states no DOM, page global, extension API, clock, URL, network or second record read',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E7: {
    edge: 'E7',
    claim:
      'No new instrumentation tap, monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read is added: the record writer reads only the existing ng.ɵgetControlFlowBlocks observations and Resource Timing, the record is the armed writer own and the only source the join reads; a mutant adding a tap, patch, injected script, DOM node, chrome mock, manifest entry, message type or network read reddens naming the token and the file.',
    test: 'E7 the record writer and the record carry no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read, and the record is the armed writer’s own',
    citations: [
      {
        file: 'scripts/trigger-payoff-record-shape.test.mjs',
        line: 1509,
        lineText:
          "it('E7 the record writer and the record carry no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read, and the record is the armed writer’s own', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-record-shape.test.mjs',
        line: 1566,
        lineText:
          "it('E7 a mutant adding a tap, patch, injected script, DOM node, chrome mock, manifest entry, message type or network read reddens naming the token and the file', (t) => {",
        holds:
          'the named mutant adding a tap, patch, injected script, DOM node, chrome mock, manifest entry, message type or network read reddening naming the token and the file',
      },
      {
        file: 'research/raw/m082-trigger-payoff-record.json',
        line: 7,
        lineText:
          '"command": "M082_CAPTURE=1 node --test scripts/trigger-payoff.test.mjs",',
        holds: 'the record capture command names its own armed writer suite',
      },
      {
        file: 'research/raw/m082-trigger-payoff-record.json',
        line: 11,
        lineText: '"armedBy": "M082_CAPTURE=1",',
        holds: 'the record names the arm that writes it',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 40,
        lineText:
          '// no URL, no network and no second record, and it writes nothing into the record. The pairing is',
        holds:
          'the join contract states no URL, no network and no second record read and no write into the record',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E8: {
    edge: 'E8',
    claim:
      'A record with zero blocks or zero observation rows is answered as the empty case with blocks [] and reason no-paired-observation without inventing a block, an observation or a trigger string; a record missing observation, observations or blocks or a row missing one of its declared fields answers cannot-tell with blocks [] and reason record-unreadable, and a mutant fabricating a block, a field or a trigger string reddens naming it.',
    test: 'E8 a record with zero blocks answers cannot-tell with blocks [], reason no-paired-observation and limit null, and zero observation rows answer cannot-tell with no-paired-observation for its block',
    citations: [
      {
        file: 'scripts/trigger-payoff-record-shape.test.mjs',
        line: 1817,
        lineText:
          "it('E8 a record with zero blocks answers cannot-tell with blocks [], reason no-paired-observation and limit null, and zero observation rows answer cannot-tell with no-paired-observation for its block', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-record-shape.test.mjs',
        line: 1977,
        lineText:
          "it('E8 a record missing observation, observations or blocks, or a row missing one of its declared fields, answers cannot-tell with blocks [] and reason record-unreadable, and a mutant fabricating a field reddens naming it', (t) => {",
        holds:
          'the test answering a record missing observation, observations or blocks or a row missing a declared field as record-unreadable with blocks []',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 458,
        lineText: 'if (!readableRecord(record)) {',
        holds:
          'the join refuses an unreadable record before it answers any block row',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 459,
        lineText:
          'return answer(CANNOT_TELL, [], null, RECORD_UNREADABLE, observed);',
        holds:
          'an unreadable record answers cannot-tell with blocks [], limit null and reason record-unreadable',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 266,
        lineText: 'function readableRecord(record) {',
        holds:
          'readableRecord reads the record observation object, observations and blocks without fabricating a field',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E9: {
    edge: 'E9',
    claim:
      'A block with no observed state move - identical before and after state and incrementalHydrationState - reports cannot-tell with the closed reason word no-observed-move and never names a trigger string, a state value or a movement; a mutant naming a trigger or a state movement for an equal-state block reddens naming the block and the reason.',
    test: 'E9 a block whose before and after state and incrementalHydrationState are equal answers cannot-tell with no-observed-move and never a trigger string, a state value or a movement',
    citations: [
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 633,
        lineText:
          "it('E9 a block whose before and after state and incrementalHydrationState are equal answers cannot-tell with no-observed-move and never a trigger string, a state value or a movement', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 751,
        lineText:
          "it('E9 a mutant naming a trigger or a state movement for an equal-state block reddens naming the block and the reason', (t) => {",
        holds:
          'the named mutant naming a trigger or a state movement for an equal-state block reddening naming the block and the reason',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 52,
        lineText: "const NO_OBSERVED_MOVE = 'no-observed-move';",
        holds:
          'NO_OBSERVED_MOVE is the closed reason word an unmoved block answers',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 444,
        lineText: 'if (beforeState === afterState && beforeIh === afterIh) {',
        holds:
          'the join detects identical before and after state and incrementalHydrationState values',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 445,
        lineText: 'return cannotRow(block, NO_OBSERVED_MOVE);',
        holds:
          'an unmoved block answers a cannot-tell row with no trigger string and no state value',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E10: {
    edge: 'E10',
    claim:
      'A block with no paired before or after observation, naming an observation the record does not carry, or a record with zero observation rows answers cannot-tell with no-paired-observation; a block whose after observation carries zero configured trigger strings answers zero-configured-triggers and a non-string trigger entry or missing declared key answers cannot-tell with record-unreadable, never inventing or coercing a trigger string, and a mutant inventing or coercing a trigger value reddens naming the block and the reason.',
    test: 'E10 a block with no paired before or after observation, a block naming an observation the record does not carry and a record with zero observation rows each answer cannot-tell with no-paired-observation',
    citations: [
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 820,
        lineText:
          "it('E10 a block with no paired before or after observation, a block naming an observation the record does not carry and a record with zero observation rows each answer cannot-tell with no-paired-observation', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 899,
        lineText:
          "it('E10 a block whose after observation carries zero configured trigger strings and a crafted observation carrying a triggers array with no string entry each answer cannot-tell with zero-configured-triggers and never invent or coerce a trigger', (t) => {",
        holds:
          'the test holding zero configured trigger strings to zero-configured-triggers and a non-string trigger entry to record-unreadable with no invented trigger',
      },
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 1030,
        lineText:
          "it('E10 a mutant inventing or coercing a trigger value reddens naming the block and the reason', (t) => {",
        holds:
          'the named mutant inventing or coercing a trigger value reddening naming the block and the reason',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 437,
        lineText: "if (listLength(fieldOf(after, 'triggers')) < 1) {",
        holds:
          'the join detects an after observation carrying zero trigger strings before answering a moved row',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 438,
        lineText: 'return cannotRow(block, ZERO_CONFIGURED_TRIGGERS);',
        holds:
          'zero configured trigger strings answers cannot-tell with the closed zero-configured-triggers word',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 54,
        lineText:
          "const ZERO_CONFIGURED_TRIGGERS = 'zero-configured-triggers';",
        holds:
          'ZERO_CONFIGURED_TRIGGERS is the closed reason word a zero-trigger block answers',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E11: {
    edge: 'E11',
    claim:
      'A block whose beforeId and afterId name the same observation, two blocks naming one observation, an observation paired into the wrong side or naming another block, or a duplicated observation row answers cannot-tell with shared-or-unreadable-observation and never borrows a movement from a neighbour observation; an ordinary moved pair states the observation-window pairing limit and a mutant borrowing an observation, picking one of two shared observations, dropping the limit word or claiming a recorded fired trigger reddens naming the block and the limit it changed.',
    test: 'E11 a block whose beforeId and afterId name the same observation, two blocks naming the same observations, an observation paired into the wrong side and an observation row that is no object each answer cannot-tell and never borrow a movement from a neighbour observation',
    citations: [
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 1081,
        lineText:
          "it('E11 a block whose beforeId and afterId name the same observation, two blocks naming the same observations, an observation paired into the wrong side and an observation row that is no object each answer cannot-tell and never borrow a movement from a neighbour observation', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 1161,
        lineText:
          "it('E11 an ordinary moved pair answers moved with the stated observation-window pairing limit, names no fired trigger, no chunk identity and no timestamp claim, and carries no cause or remedy', (t) => {",
        holds:
          'the test holding an ordinary moved pair to the stated observation-window pairing limit with no fired trigger, chunk identity, timestamp claim, cause or remedy',
      },
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 1194,
        lineText:
          "it('E11 a mutant borrowing an observation across blocks, picking one of two shared observations, dropping the limit word or claiming a recorded fired trigger reddens naming the block and the limit it changed', (t) => {",
        holds:
          'the named mutant borrowing an observation, picking one of two shared observations, dropping the limit word or claiming a recorded fired trigger reddening naming the block and the limit',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 414,
        lineText: 'if (beforeId === afterId) {',
        holds:
          'the join refuses a block whose beforeId and afterId name the same observation as shared-or-unreadable-observation',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 55,
        lineText:
          "const SHARED_OR_UNREADABLE_OBSERVATION = 'shared-or-unreadable-observation';",
        holds:
          'SHARED_OR_UNREADABLE_OBSERVATION is the closed reason word a shared or unreadable observation answers',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E12: {
    edge: 'E12',
    claim:
      'The join publishes exactly the five closed reason words no-observed-move, no-paired-observation, zero-configured-triggers, shared-or-unreadable-observation and record-unreadable, the two states answered and cannot-tell, the two outcomes moved and cannot-tell and the one limit word; every cannot-tell answer carries one closed reason word verbatim with no trigger string, state value, cause, remedy, suggestion, schematic or modern-Angular pattern beside it, and a mutant adding a cause, remedy or suggestion reddens naming the word or the block.',
    test: 'E12 the join publishes exactly the five closed reason words, the two states, the two outcomes and the one limit word',
    citations: [
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 1323,
        lineText:
          "it('E12 the join publishes exactly the five closed reason words, the two states, the two outcomes and the one limit word', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 1360,
        lineText:
          "it('E12 every cannot-tell answer carries exactly one of the five reason words and writes no trigger string and no state value beside it', (t) => {",
        holds:
          'the test holding every cannot-tell answer to exactly one closed reason word with no trigger string and no state value beside it',
      },
      {
        file: 'scripts/trigger-payoff-cannot-tell.test.mjs',
        line: 1429,
        lineText:
          "it('E12 every moved answer carries no cause, remedy, suggestion, schematic or modern-Angular token, the join committed code names none, and mutants redden naming the word or the block', (t) => {",
        holds:
          'the test holding every moved answer and the join committed code to no cause, remedy, suggestion, schematic or modern-Angular token',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 83,
        lineText: 'const REASONS = Object.freeze([',
        holds: 'REASONS publishes the five closed reason words',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 81,
        lineText: 'const STATES = Object.freeze([ANSWERED, CANNOT_TELL]);',
        holds: 'STATES publishes the two states answered and cannot-tell',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 56,
        lineText: "const RECORD_UNREADABLE = 'record-unreadable';",
        holds:
          'RECORD_UNREADABLE is the closed reason word an unreadable record answers',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E13: {
    edge: 'E13',
    claim:
      'One new surface trigger-payoff is landed with one PANEL_SURFACES entry, one LOADERS key, one FACTS entry and one pane panel-trigger-payoff.ts: PANEL_SURFACES moves 41 to 42, LOADERS 41 to 42, orderedPaths 51 to 52, the written route literals stay 10, digest rows stay 204, the copy record keeps 31 surfaces and 213 compared sentences and the M061 surface record is re-derived to 42/42/52 with its twentieth surfaces row; a mutant adding a second surface, route, digest row or moving a count reddens naming the count or row it moved.',
    test: 'E13 PANEL_SURFACES carries 42 names, LOADERS 42 keys, the route table 10 written path literals and 52 ordered paths, the digest 204 rows, the copy record 31 surfaces and 213 sentences, and M061 42/42/52 with 20 surface rows',
    citations: [
      {
        file: 'scripts/trigger-payoff-pane.test.mjs',
        line: 1709,
        lineText:
          "it('E13 PANEL_SURFACES carries 42 names, LOADERS 42 keys, the route table 10 written path literals and 52 ordered paths, the digest 204 rows, the copy record 31 surfaces and 213 sentences, and M061 42/42/52 with 20 surface rows', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-pane.test.mjs',
        line: 1906,
        lineText:
          "it('E13 the sample fact is the shipped join’s own answer over the recorded record, field for field, and a fact inlined from another answer reddens naming the record and the fact it changed', (t) => {",
        holds:
          'the test holding the demo sample fact to the shipped join own answer over the recorded record field for field',
      },
      {
        file: 'scripts/trigger-payoff-pane.test.mjs',
        line: 1982,
        lineText:
          "it('E13 the budget keeps 520kb/1mb and 535.44 kB, declares the M082 75.99 kB move to the 611.43 kB ceiling and measured 611,424 B inside it', (t) => {",
        holds:
          'the test holding the budget constants and the M082 declared move at the derived ceiling',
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
        lineText: "'trigger-payoff',",
        holds: 'the route table lists the trigger-payoff surface name',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.ts',
        line: 35,
        lineText: 'const LOADERS: Record<',
        holds: 'LOADERS is declared as the loader map the pane key belongs to',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.ts',
        line: 80,
        lineText:
          "'trigger-payoff': () => import('./panel-trigger-payoff') as never,",
        holds:
          'the LOADERS map carries the trigger-payoff key importing its pane module',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 19,
        lineText: '"panelSurfaces": 42,',
        holds: 'the M061 surface record states panelSurfaces 42',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 21,
        lineText: '"loaderKeys": 42,',
        holds: 'the M061 surface record states loaderKeys 42',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 23,
        lineText: '"orderedPaths": 52,',
        holds: 'the M061 surface record states orderedPaths 52',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 404,
        lineText: '"id": "trigger-payoff",',
        holds:
          'the M061 surface record carries one surfaces row for trigger-payoff',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E14: {
    edge: 'E14',
    claim:
      'The pane renders the join answer value for value: its state word, each block own id, each configured trigger string verbatim each on its own line and, only on a moved row, the before and after state and incrementalHydrationState words, the stated limit word where the answer carries one and the closed reason word on cannot-tell with no trigger string and no state movement beside it; every line is a label from its own table joined to a value the answer carries, and a mutant adding a sentence, cause, remedy, schematic or unreturned line or formatting a rendered value reddens naming the pane and the line, value or call it changed.',
    test: 'E14 the pane enumerates the join’s two states, four rendered fields, nine labels and five closed reason words, and its state word is the join’s own',
    citations: [
      {
        file: 'scripts/trigger-payoff-pane.test.mjs',
        line: 1169,
        lineText:
          "it('E14 the pane enumerates the join’s two states, four rendered fields, nine labels and five closed reason words, and its state word is the join’s own', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-pane.test.mjs',
        line: 1310,
        lineText:
          "it('E14 every line it writes is its own label joined to a value the answer carries, moved values render verbatim and a cannot-tell row prints its reason with no trigger string and no state movement', (t) => {",
        holds:
          'the test holding every pane line to one of its labels joined to a value the answer carries, with moved values verbatim and cannot-tell reason-only',
      },
      {
        file: 'scripts/trigger-payoff-pane.test.mjs',
        line: 1534,
        lineText:
          "it('E14 a sentence, a cause, a remedy, a schematic or an unreturned line added to the pane reddens naming the pane and the line, and a trimmed, rounded or reshaped value reddens naming the pane and the call', (t) => {",
        holds:
          'the named pane mutants adding a sentence, cause, remedy, schematic, unreturned line or formatting reddening naming the pane and the line or call',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts',
        line: 87,
        lineText:
          "export const FIELDS = ['state', 'blocks', 'limit', 'reason'] as const;",
        holds: 'FIELDS enumerates the four join keys the pane renders',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts',
        line: 96,
        lineText: 'export const LABELS = {',
        holds: 'LABELS enumerates the nine labels every pane line prints under',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts',
        line: 173,
        lineText:
          'function blockRowLines(row: Record<string, unknown>): readonly string[] {',
        holds:
          'blockRowLines writes the block id, each trigger string verbatim and the moved or cannot-tell fields only',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts',
        line: 113,
        lineText: 'export const REASONS = [',
        holds:
          'REASONS enumerates the five closed reason words the pane prints verbatim',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E15: {
    edge: 'E15',
    claim:
      'The budget is not widened: EXPECTED_INITIAL_BUDGET keeps 520kb maximumWarning and 1mb maximumError, PRE_MILESTONE_INITIAL_KB stays 535.44 kB and MILESTONE_BUDGET_MOVE declares M082 measured eager share of 0.02 kB and 611,424 B measured total at the derived 611.43 kB ceiling with one byte over the ceiling failing naming the byte and the ceiling; a mutant raising the ceiling, editing the baseline, omitting the measured share or widening the warning reddens naming the byte or value it moved.',
    test: 'E15 the budget boundary keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M082 with its measured share, byte total and eager evidence at the derived ceiling',
    citations: [
      {
        file: 'scripts/trigger-payoff-unchanged.test.mjs',
        line: 2422,
        lineText:
          "test('E15 the budget boundary keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M082 with its measured share, byte total and eager evidence at the derived ceiling', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-unchanged.test.mjs',
        line: 2481,
        lineText:
          "test('E15 mutants: raising the ceiling, editing the baseline or omitting the measured share each reddens naming the byte or the value it moved', () => {",
        holds:
          'the named budget mutants raising the ceiling, editing the baseline, omitting the measured share or widening the warning reddening naming the byte or value moved',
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
        lineText: "milestone: 'M082',",
        holds: 'the declared move names milestone M082',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 112,
        lineText: 'costKb: 75.99,',
        holds: 'the declared move carries costKb 75.99',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E16: {
    edge: 'E16',
    claim:
      'Every record added or staled is declared in scripts/recordings.json and written or re-derived by its own armed writer, unarmed read-only and second-armed byte-stable, and every added or changed suite carries its SUITE_DIFF_REASONS row appended after the last earlier block; a mutant hand-editing a record, dropping a manifest or gate row or changing an unarmed run reddens naming the record or row.',
    test: 'E16 the recordings manifest declares every record this milestone writes or re-derives with its own armed writer and no baseline row from capture.head is dropped or changed',
    citations: [
      {
        file: 'scripts/trigger-payoff-unchanged.test.mjs',
        line: 2564,
        lineText:
          "test('E16 the recordings manifest declares every record this milestone writes or re-derives with its own armed writer and no baseline row from capture.head is dropped or changed', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-unchanged.test.mjs',
        line: 2663,
        lineText:
          "test('E16 every suite this milestone adds carries its SUITE_DIFF_REASONS row appended after the last earlier block', (t) => {",
        holds:
          'the test holding every suite this milestone adds to its SUITE_DIFF_REASONS row appended after the last earlier block',
      },
      {
        file: 'scripts/trigger-payoff-unchanged.test.mjs',
        line: 2604,
        lineText:
          "test('E16 mutants: dropping a manifest row, changing a baseline row or hand-editing a record capture block each redden naming the record', () => {",
        holds:
          'the named mutants dropping a manifest row, changing a baseline row or hand-editing a record capture block reddening naming the record',
      },
      {
        file: 'scripts/gate-integrity.test.mjs',
        line: 3594,
        lineText: 'const SUITE_DIFF_REASONS = {',
        holds:
          'SUITE_DIFF_REASONS declares the reason each changed suite carries',
      },
      {
        file: 'scripts/recordings.json',
        line: 233,
        lineText:
          '"recording": "research/raw/m082-trigger-payoff-record.json",',
        holds:
          'the recordings manifest declares the trigger-payoff record row with its writer and arm',
      },
      {
        file: 'scripts/recordings.json',
        line: 230,
        lineText: '"arm": "M082_CAPTURE=1"',
        holds: 'the recordings manifest rows carry the M082 armed flag',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E17: {
    edge: 'E17',
    claim:
      'No dependency is installed, no chrome member is mocked, no fixture under spikes/ng222-ssr or spikes/ng222-app is modified, no manifest entry or message type is added, no pinned explainer source is edited and no app code is generated; a mutant changing a fixture, an explainer source, a dependency, an extension runtime file, a manifest entry, a message type, the DevTools limit or a generator or Tier 2 token reddens naming the file, token or dependency.',
    test: 'E17 the pinned explainer sources, the fixture trees, the extension manifest and runtime files and the dependency sets hash to the baseline and the pins keep reddening',
    citations: [
      {
        file: 'scripts/trigger-payoff-unchanged.test.mjs',
        line: 2699,
        lineText:
          "test('E17 the pinned explainer sources, the fixture trees, the extension manifest and runtime files and the dependency sets hash to the baseline and the pins keep reddening', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-unchanged.test.mjs',
        line: 2738,
        lineText:
          "test('E17 mutants: changing a fixture, an explainer source, a dependency, an extension runtime file, the page-read port or the DevTools limit each reddens naming the file, token or dependency', () => {",
        holds:
          'the named mutants changing a fixture, explainer source, dependency, extension runtime file, manifest entry, message type, DevTools limit or token reddening naming the file, token or dependency',
      },
      {
        file: 'scripts/trigger-payoff-unchanged.test.mjs',
        line: 2988,
        lineText:
          "test('E17 no chrome member, content script, code generator or Tier 2 opt-in token is added to the milestone source', (t) => {",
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
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E18: {
    edge: 'E18',
    claim:
      'Re-deriving the armed records twice changes no byte: re-running each armed writer the recordings manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and no write on the default run; a mutant writer that writes on the second armed run or on the default run reddens naming the record and the run.',
    test: 'E18 held-out: re-running each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and none on the default run',
    citations: [
      {
        file: 'scripts/trigger-payoff-unchanged.test.mjs',
        line: 3101,
        lineText:
          "test('E18 held-out: re-running each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and none on the default run', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-unchanged.test.mjs',
        line: 3144,
        lineText:
          "test('E18 mutants: a writer that writes on the second armed run or on the default run reddens naming the record and the run', (t) => {",
        holds:
          'the named writer mutants writing on the second armed run or the default run reddening naming the record and the run',
      },
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 506,
        lineText:
          "it('M082_CAPTURE=1 re-derives, writes only what moved, and a second armed run changes no byte', (t) => {",
        holds:
          'the trigger-payoff record armed writer test writes only what moved and its second run changes no byte',
      },
      {
        file: 'research/raw/m082-trigger-payoff-record.json',
        line: 11,
        lineText: '"armedBy": "M082_CAPTURE=1",',
        holds:
          'the trigger-payoff record capture block states the arm that writes it',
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
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E19: {
    edge: 'E19',
    claim:
      'No browser, DevTools panel drive or live capture is claimed by any criterion, assertion, test title or annotation: the new suites read committed text synchronously and start no browser, server, watcher, timer or port, DEVTOOLS_PANEL_LIMIT states the DevTools panel cannot be driven, and a static scan of the new suites titles, assertions and annotations reddens on a claim of a live capture or panel drive.',
    test: 'E19 the suite reads committed text synchronously and starts no browser, server, watcher, timer or port',
    citations: [
      {
        file: 'scripts/trigger-payoff-pane.test.mjs',
        line: 2068,
        lineText:
          "it('E19 the suite reads committed text synchronously and starts no browser, server, watcher, timer or port', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff-pane.test.mjs',
        line: 2162,
        lineText:
          "it('E19 no test title, assertion or annotation of this suite claims a live surface or live capture, and every title the suite declares is scanned', (t) => {",
        holds:
          'the test holding no pane test title, assertion or annotation to a live surface or live capture claim',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts',
        line: 8,
        lineText: 'export const DEVTOOLS_PANEL_LIMIT =',
        holds: 'DEVTOOLS_PANEL_LIMIT states the panel cannot be driven',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts',
        line: 244,
        lineText:
          'export function triggerPayoffPanel(answer?: unknown): TriggerPayoffSurface {',
        holds:
          'the pane is a pure synchronous function over committed text, not a live surface',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 3,
        lineText:
          '// One pure synchronous function `triggerPayoff(record)` over exactly the record it is handed',
        holds: 'the join is a pure synchronous function over committed text',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
    ],
  },
  E20: {
    edge: 'E20',
    claim:
      'No finding, pane line or test claims a cause, remedy, schematic or modern-Angular pattern the record does not carry, names a fired trigger the record does not carry or drops the stated observation-window pairing limit: the finding names the observed state words and configured trigger strings only and states the limit observation-window-pairing-no-recorded-fired-trigger, and a mutant adding a cause or remedy, claiming a fired trigger or dropping the limit word reddens naming the block, the limit and the line it changed.',
    test: 'E20 N1 N7 the moved finding states the observation-window pairing limit, names no fired trigger and adds no cause, remedy, schematic or modern-Angular pattern',
    citations: [
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 1629,
        lineText:
          "it('E20 N1 N7 the moved finding states the observation-window pairing limit, names no fired trigger and adds no cause, remedy, schematic or modern-Angular pattern', (t) => {",
        holds:
          'the test declaration the plan maps this edge to, opened at the line that declares the title the edge claim names',
      },
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 2062,
        lineText:
          "it('a mutant claiming the record named a fired trigger reddens naming the block and the line it changed', (t) => {",
        holds:
          'the named mutant claiming the record named a fired trigger reddening naming the block and the line it changed',
      },
      {
        file: 'scripts/trigger-payoff.test.mjs',
        line: 2085,
        lineText:
          "it('a mutant dropping the stated limit word or adding a cause reddens naming the line it changed', (t) => {",
        holds:
          'the named mutant dropping the stated limit word or adding a cause reddening naming the line it changed',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 58,
        lineText:
          "const LIMIT = 'observation-window-pairing-no-recorded-fired-trigger';",
        holds: 'LIMIT is the stated observation-window pairing limit word',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 474,
        lineText: 'const limit = answered ? LIMIT : null;',
        holds:
          'the answered state carries the stated limit and the cannot-tell state carries null',
      },
      {
        file: 'extension/trigger-payoff.js',
        line: 25,
        lineText:
          '// verbatim and no cause, remedy, schematic or fired trigger, and `reason: null`.',
        holds:
          'the moved row carries no cause, remedy, schematic or fired trigger and reason null',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m082-verdict-claims.test.mjs',
      'node --test scripts/m082-verdict-claims.test.mjs',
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
 * The milestone the state file binds, read as its branch line.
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
 * one this file owns. Called by the armed capture, and only there.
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

/** The milestone the bound branch names: the state file's own reading, taken once and not refused here. */
const BOUND_MILESTONE = boundMilestone();

/** Whether the bound branch carries the milestone this census is the census of. */
const OWNS_THE_BOUND_MILESTONE = BOUND_MILESTONE === OWN_MILESTONE;

/** The milestone this run derives: its own on its own branch, its own for an armed re-capture. */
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
 * pattern: a table data row naming an edge, or a bullet whose first token is an edge id.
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
 * it declares — the string `it(` or `test(` is handed. Every suite this file cites writes its titles
 * on one line.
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
 * than the wrapper a `doesNotThrow` puts around it.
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
 * The commit the tree is at, read from git rather than typed.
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
 * plan's own `## Held-out checks` and not a table this file states.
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
 * reads it, never from the record.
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
 * rather than quietly wrong.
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

  // Each edge's suite, read from the plan rather than stated here.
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
    // Every suite one of the criterion's own edges resolves to must be cited by its claim.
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
      reason: `The charter's portal clause makes a verdict required where an insurance-portal route can produce a criterion's facts. ${criterion} is ${JSON.stringify(criterionText)} - a fact this milestone proves node-side over one committed defer-block before-and-after observation record, the pure join extension/trigger-payoff.js, the one lazy panel surface panel-trigger-payoff.ts and the panel's own counts, budget and record manifest read as text; no portal route produces these facts, because the gate's one driver returns an element's toolElements, drawnRect, descriptor and noDevContext readings, and none of the four can say which defer block recorded a before and after state movement, which configured trigger strings the record carries verbatim, what the join answers as cannot-tell and with which closed reason word, what the one pane renders from the join's answer, or what the panel's counts, budget and record manifest measure, so a portal-backed row would name a driver that cannot carry the answer. The clause is answered rather than dodged: the evidence is the edge row(s) ${named} the intent itself assigns the criterion, each held by ${JSON.stringify(rows.map((row) => row.suite))} as the plan's own held-out mapping states, and the ${String(proofs.length)} test declaration citation(s) below name the file and the line that carry each part of them.`,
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
      from: `scripts/verdict-claims-intent.mjs (intentPathForMilestone(ROOT, ${JSON.stringify(MILESTONE)}) and planEdgeMapping(ROOT, ${JSON.stringify(MILESTONE)}))`,
      how: `parsed with the same routine scripts/overlay-verdict-claims.test.mjs uses, extracted into this file and run over the resolved intent, so every criterionText is the intent's own text: the ${String(Object.keys(criteria).length)} criteria it declares are ${JSON.stringify(Object.keys(criteria))} and scripts/overlay-verdict-claims.test.mjs compares them character for character`,
      edges: `read from the intent's own five-column edge-coverage table (${EDGE_COLUMNS.join(' | ')}) for the edge-to-criterion rows, and the edge-to-suite mapping read through scripts/verdict-claims-intent.mjs planEdgeMapping from the plan's ## Held-out checks rows of both forms this plan writes (the two-row table of E4 and E18 and the eighteen bullets of E1-E3, E5-E17, E19 and E20: ${String(heldOut.size)} row(s), ${String(heldOutRowsWritten(planSource))} written) rather than stated by this census: ${JSON.stringify(edges.map((edge) => `${edge.edge} -> ${edgeSuite(edge.edge)}`))}, so every criterion's claim cites every suite its own edges resolve to. The plan's ## Held-out checks and its ## Intent coverage table disagree at ${String(disagreements.length)} row(s) ${JSON.stringify(disagreements.map((one) => `${one.edge} is held by ${one.heldBy} and ${one.criterion} is assigned to ${one.assignedByCoverage.join('/') || 'no task'}`))}, recorded under evidence.plan.disagreements rather than refused, because the census scripts/navigation-blocking.test.mjs refuses to derive across the two tables and holds this record to the list`,
      citations: `every citation is a line this checkout carries at capture: ${String(claims.reduce((sum, claim) => sum + claim.citations.length, 0))} test-declaration citation(s) over ${JSON.stringify([...new Set(claims.flatMap((claim) => claim.citations.map((citation) => citation.suite)))])}, each opened at the line it states and each held to the test title that line declares, and ${String(edgeClaims.reduce((sum, claim) => sum + claim.citations.length, 0))} further line citation(s) over the ${String(edgeClaims.length)} edge claims, each opened and read back`,
    },
    ruling: {
      required: 0,
      notRequired: claims.length,
      why: [
        'No row is required, and the record therefore names no driver, no instance and no verdict path: scripts/overlay-verdict-claims.test.mjs refuses a list with no required row that names a driver, so naming one would be the opposite defect.',
        `The reason is not convenience. A required row must name the driver a control-ai-browsers run expression takes to the wave gate, and that driver must return the gate's four readings - toolElements, drawnRect, descriptor and noDevContext. Every fact the ${String(claims.length)} criteria this milestone declares is written about is a fact about the trigger-payoff join this milestone ships: the pure extension/trigger-payoff.js answered from the committed record research/raw/m082-trigger-payoff-record.json, the one lazy panel surface panel-trigger-payoff.ts rendering its answer, and the panel's own counts, budget and record manifest read node-side as text; none of them is an element's rect or a dev context, so naming a driver would make the gate return a page reading for a claim about the trigger-payoff join.`,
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
        'an armed run re-derives the record from the intent this checkout binds, its five-column edge coverage, the plan’s own held-out mapping through planEdgeMapping and every line it cites, and writes it only when a value moved; a default run reads the file and asserts it is exactly what this head derives, naming the field that moved when it is not, and the writer refuses a candidate that is not the fixed point of this pin. capture.head and capture.capturedAt are inputs: the armed capture takes them from the tree and from the record it replaces, and a default run takes both from the record it is holding to, so the head the record states is the head it was captured at rather than HEAD — the record holds its head to capture.head rather than HEAD — and the later task that declares this record for the project verify does not re-capture it.',
    },
    claims,
    edgeClaims,
  };
}

/** The record this head derives, read once per run. */
let DERIVED = null;

/**
 * The record this head derives, with its head and instant as inputs.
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
  assert.ok(
    String(record.capture?.reading ?? '').includes(
      'holds its head to capture.head rather than HEAD',
    ),
    'the record capture reading must hold its head to capture.head rather than HEAD',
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
  assert.deepEqual(
    record.evidence?.plan?.disagreements,
    [],
    `the plan's ## Held-out checks and its ## Intent coverage table agree on every edge at this head, so the record states evidence.plan.disagreements as the empty list this head derives, and it states ${JSON.stringify(record.evidence?.plan?.disagreements)}`,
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
 * The whole record is what this head derives, byte for byte.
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
  const head =
    typeof recorded?.capture?.head === 'string' &&
    SHA.test(recorded.capture.head)
      ? recorded.capture.head
      : currentHead();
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
  // Nor one its own default pin would refuse: the candidate must be the fixed point of the pin.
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

/**
 * Registers one suite of this census, and only on the branch this census is the census of.
 * @param {string} name @param {() => void} body @returns {void}
 */
function describeIfOwned(name, body) {
  if (!CENSUS_RUNS) return;
  describe(name, body);
}

/** The reason the stand-down names: the branch it read, and why this census cannot judge it. */
const STAND_DOWN_REASON = `${SUITE_REL} is ${OWN_MILESTONE}'s census and the bound branch names ${BOUND_MILESTONE}: this suite stands down rather than read ${BOUND_MILESTONE}'s record with ${OWN_MILESTONE}'s proof table, whose criteria, edges and citations are ${OWN_MILESTONE}'s own. Re-run it on the branch that binds ${OWN_MILESTONE}. An armed run of this suite on this branch re-captures ${OWN_MILESTONE}'s record from ${OWN_MILESTONE}'s own archived intent and plan.`;

if (!CENSUS_RUNS) {
  describe(
    `the ${OWN_MILESTONE} claims census stands down`,
    { skip: STAND_DOWN_REASON },
    () => {
      // Never invoked: node does not run a skipped suite's body.
    },
  );
}

// Declared first among the record's tests, so an armed run writes before the read-only pins read the
// file back.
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
    for (const other of ['M069', 'M080', 'M081']) {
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
      existsSync(absPath(`${RAW}/m082-trigger-payoff-record.json`)),
      'the measurement record this milestone published is part of this tree',
    );
    console.log(
      `${MILESTONE}: held to ${shown(intentPath)} and ${shown(planPath)}; the measurement record ${RAW}/m082-trigger-payoff-record.json is here`,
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

    const lost = 'E20';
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
