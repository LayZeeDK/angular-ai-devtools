// M077 T005 — the claims census: one claim per success criterion the intent declares, one claim per
// edge the intent's own five-column table binds, and every citation re-resolved on every run by
// opening the file it names and reading the line it states.
//
// The gate reads a claim list for every milestone (`scripts/overlay-verdict-claims.test.mjs`,
// `scripts/guard-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`), and the census is
// per milestone. This suite is M077's census. Five rules, and none of them reads a fact the tree does
// not carry:
//
//   1. Each criterion, quoted. Every numbered criterion the milestone's own intent declares is ruled
//      exactly once, and its `criterionText` is the intent's own text, parsed with the routine
//      `scripts/overlay-verdict-claims.test.mjs` uses, so the quote is compared character for
//      character by the suites that read it as well as by this one. `criterionCharacters` states the
//      length quoted.
//   2. Each claim's edges, read from the intent. The five columns the owner's ruling makes
//      authoritative (`Edge | Criterion | Category | Disposition | Detail`) give each criterion the
//      edges it is held by, with the detail cell verbatim, the dismissed concurrency edge E16
//      included, its disposition cell as written.
//   3. Each claim's suite, read from the plan. This milestone's plan writes its `## Held-out checks` as
//      a three-row table (E2, E15 and E17) and seventeen bullets (E1, E3-E14, E16 and E18-E20), naming
//      the task that holds each edge and the suite that carries it, and `scripts/verdict-claims-intent.mjs`'s
//      `planEdgeMapping` reads both forms here rather than this file stating the mapping: a row
//      deleted from the plan reddens naming the edge it lost, and a suite no row names cannot arrive
//      in a claim. Every criterion's claim must cite every suite its own edges resolve to. The plan's
//      `## Held-out checks` and its `## Intent coverage` table agree on every edge at this head, so
//      the record states `evidence.plan.disagreements` as the empty list the derivation measures and
//      `scripts/navigation-blocking.test.mjs` holds the record to it.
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
// **armed** capture is the case that would write `research/raw/m077-verdict-claims.json` from another
// milestone's documents, so `M077_CAPTURE=1` on such a branch still refuses.
//
// The intent is asked of `scripts/verdict-claims-intent.mjs`, so the archive move is that resolver's
// decision and not a second one taken here.
//
// `M077_CAPTURE=1` arms the one write. It re-derives, compares, and writes only when a value moved, so
// two armed runs leave the file byte-identical; a default run reads the file, asserts it is exactly
// what this head derives, and asserts its own bytes did not move:
//
//   M077_CAPTURE=1 node --test scripts/m077-verdict-claims.test.mjs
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
const SUITE_REL = 'scripts/m077-verdict-claims.test.mjs';
const RAW = 'research/raw';

/**
 * The first characters of a project-directory path, kept apart so this file names no such reference
 * and the archive-path census records none of its own here. It is used only to reach the state file.
 */
const DOTTED = '.' + 'project';

/** The milestone this census is the census of. A branch binding another milestone is refused. */
const OWN_MILESTONE = 'M077';

/**
 * The record this file writes, named as a literal as well as derived so the suites that subtract a
 * record its own census holds open find the exact spelling and the arm they read. The assertion in
 * `derive` keeps the two spellings one.
 */
const CLAIMS_REL = 'research/raw/m077-verdict-claims.json';
const CLAIMS_PATH = join(ROOT, ...CLAIMS_REL.split('/'));
const CLAIMS_NAMED = 'research/raw/m077-verdict-claims.json';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M077_CAPTURE';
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
/**
 * The suites this milestone ships that a claim may cite: the pure join suite T002 landed, the
 * mutants suite T004 landed and the component spec T003 landed. They are the files this census may
 * cite and the files the plan's held-out rows and bullets are held to, so a claim cannot cite a
 * suite this milestone did not land and a plan row cannot point outside them.
 */
const MILESTONE_SUITES = Object.freeze([
  'scripts/story-explain.test.mjs',
  'scripts/story-explain-mutants.test.mjs',
  'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
]);

/**
 * How many test declarations each cited suite carries at this head: thirty-two for the pure join
 * suite T002 landed, twenty-seven for the mutants suite T004 landed and twelve for the component
 * spec T003 landed. Pinned so a suite that is emptied or truncated reddens here instead of passing
 * vacuously.
 */
const SUITE_DECLARATIONS = Object.freeze({
  'scripts/story-explain.test.mjs': 32,
  'scripts/story-explain-mutants.test.mjs': 27,
  'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts': 12,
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
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC1: the recorded fixture s three stories are explained with their own fields, variant rows and counts 2, 2 and 1',
      line: 971,
      lineText:
        "  it('SC1: the recorded fixture s three stories are explained with their own fields, variant rows and counts 2, 2 and 1', (t) => {",
      holds:
        'the recorded fixture index s three stories are explained with their own fields, variant rows and counts 2, 2 and 1, the join own answer over the recorded M075 fixture index (E3, E4)',
    },
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC1: the derived-name boundaries hold — no --, several --, a leading -- and a trailing --',
      line: 1131,
      lineText:
        "  it('SC1: the derived-name boundaries hold — no --, several --, a leading -- and a trailing --', () => {",
      holds:
        'the derived-name boundaries: an id carrying no -- has the whole id as its component and no-variant-in-id, more than one -- derives from the segment before the first, a leading -- derives the empty component (E1)',
    },
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC1: the title is never a key — the derived component match is exact equality, never prefix or substring',
      line: 1191,
      lineText:
        "  it('SC1: the title is never a key — the derived component match is exact equality, never prefix or substring', () => {",
      holds:
        'the title is never a key: the derived component match is exact equality of the derived name and never a prefix or substring, so another component entries never become variant rows (E5)',
    },
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'E2: every id, title, derived component name, derived variant name and variant row is the exact code points the index carries',
      line: 1289,
      lineText:
        "  it('E2: every id, title, derived component name, derived variant name and variant row is the exact code points the index carries', () => {",
      holds:
        'every id, title, derived component name, derived variant name and variant row is the exact code points the index carries, with non-ASCII, markup, combining code points and numeric-looking components verbatim (E2)',
    },
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC3: the variant rows are the index s own entries for the derived component in its own order and the count is that list s length',
      line: 1021,
      lineText:
        "  it('SC3: the variant rows are the index s own entries for the derived component in its own order and the count is that list s length', () => {",
      holds:
        'the variant rows are the index own entries for the derived component in the index own order including the story own entry, and the count is that list length (E3)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: 'SC1 mutant: a dropped variant row reddens naming the row and the count it moved',
      line: 1792,
      lineText:
        "  it('SC1 mutant: a dropped variant row reddens naming the row and the count it moved', (t) => {",
      holds:
        'the SC1 mutant that drops a variant row reddens naming the row and the count it moved, proving the check bites (E4)',
    },
  ]),
  SC2: Object.freeze([
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC2: every explained story names the absence of declared args and carries no args row or count',
      line: 1241,
      lineText:
        "  it('SC2: every explained story names the absence of declared args and carries no args row or count', () => {",
      holds:
        'every explained story names the closed absence no-declared-args and carries no args row and no args count, whatever else an entry carries (E6, E7)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: 'SC2: every named absence carries null for story, variants, variantCount and argsAbsence, and the explained story names no args row',
      line: 2411,
      lineText:
        "  it('SC2: every named absence carries null for story, variants, variantCount and argsAbsence, and the explained story names no args row', (t) => {",
      holds:
        'every named absence carries null for story, variants, variantCount and argsAbsence, and the explained story names no args row (E6)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: 'SC2 mutant: an empty list, an empty object, a zero count or an invented arg in place of no-declared-args reddens naming the absence',
      line: 2334,
      lineText:
        "  it('SC2 mutant: an empty list, an empty object, a zero count or an invented arg in place of no-declared-args reddens naming the absence', (t) => {",
      holds:
        'a mutant returning an empty list, an empty object, a zero count or an invented arg in place of no-declared-args reddens naming the absence it replaced (E6)',
    },
  ]),
  SC3: Object.freeze([
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC3: the variant rows are the index s own entries for the derived component in its own order and the count is that list s length',
      line: 1021,
      lineText:
        "  it('SC3: the variant rows are the index s own entries for the derived component in its own order and the count is that list s length', () => {",
      holds:
        'the variant rows are the index own entries for the derived component in the index own order and the count is that list length, 2, 2 and 1 on the fixture index where the index total is 3 (E8)',
    },
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC3: an index putting three stories under one derived component reports 3, and duplicates are separate rows',
      line: 1064,
      lineText:
        "  it('SC3: an index putting three stories under one derived component reports 3, and duplicates are separate rows', () => {",
      holds:
        'an index putting three stories under one derived component reports 3, and duplicate entries are separate variant rows counted and never deduplicated (E8, E10)',
    },
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC1/E9: a readable index with no entry whose id equals the requested id answers story-not-in-index',
      line: 1415,
      lineText:
        "  it('SC1/E9: a readable index with no entry whose id equals the requested id answers story-not-in-index', () => {",
      holds:
        'a readable index with no entry whose id equals the requested id, including a zero-story index and another component entries, answers story-not-in-index with no count and no variant row (E9)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: "SC3 mutant: the index total 3 hardcoded for every story reddens naming the number it reported against the index's own entries",
      line: 2441,
      lineText:
        '  it("SC3 mutant: the index total 3 hardcoded for every story reddens naming the number it reported against the index\'s own entries", (t) => {',
      holds:
        'the mutant hardcoding the index total 3 for every story reddens naming the number reported against the index own entries (E8)',
    },
  ]),
  SC4: Object.freeze([
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'E13: the sample explanation is the shipped join’s own answer over the recorded M075 fixture index',
      line: 765,
      lineText:
        "  it('E13: the sample explanation is the shipped join’s own answer over the recorded M075 fixture index', () => {",
      holds:
        'the sample explanation is the shipped join own answer over the recorded M075 fixture index, re-derived node-side field for field and key for key (E13)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'E11, E12: renders every absence verbatim with null fields and no story, variant row or count',
      line: 897,
      lineText:
        "  it('E11, E12: renders every absence verbatim with null fields and no story, variant row or count', () => {",
      holds:
        'every absence renders verbatim with null fields and no story field, variant row or count: story-not-in-index, storybook-absent with no-storybook-preview-global, index-unreadable with its own reason and reading-not-taken (E11, E12)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'E14: the view renders the explained answer as label/value lines, writes no sentence and ignores extra keys',
      line: 1029,
      lineText:
        "  it('E14: the view renders the explained answer as label/value lines, writes no sentence and ignores extra keys', () => {",
      holds:
        'the view renders the explained answer as label/value lines from its own LABELS table, writes no sentence of its own and ignores extra keys (E14)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'E15: running the join twice over the same inputs answers deep-equal values and moves no byte of either input',
      line: 1200,
      lineText:
        "  it('E15: running the join twice over the same inputs answers deep-equal values and moves no byte of either input', () => {",
      holds:
        'running the join twice over the same inputs answers deep-equal values with the same state, story, rows, count, args absence and reason and moves no byte of either input (E15)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'E16: the view renders the same answer twice to the same bytes, schedules no timer and latches nothing',
      line: 1232,
      lineText:
        "  it('E16: the view renders the same answer twice to the same bytes, schedules no timer and latches nothing', () => {",
      holds:
        'the view renders the same answer twice to the same bytes, schedules no timer and latches nothing, so no interleaving exists to guard (E16)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'E17: the join, the view and the component read no page, record or global, and redden naming every added token',
      line: 1259,
      lineText:
        "  it('E17: the join, the view and the component read no page, record or global, and redden naming every added token', () => {",
      holds:
        'the join, the view and the component read no page, record or global and redden naming every added token, the held-out boundary edge E17',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'SC4: the route is the tenth written lazy route, sits after image-budget and is no PANEL_SURFACES entry',
      line: 1433,
      lineText:
        "  it('SC4: the route is the tenth written lazy route, sits after image-budget and is no PANEL_SURFACES entry', async () => {",
      holds:
        'the story-explain route is the tenth written lazy route, sits after image-budget and is no PANEL_SURFACES entry, so the route table and its enumerations carry it (E13)',
    },
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC4: M075 storybook-absent answers storybook-absent with no-storybook-preview-global and null fields',
      line: 1456,
      lineText:
        "  it('SC4: M075 storybook-absent answers storybook-absent with no-storybook-preview-global and null fields', () => {",
      holds:
        'a M075 storybook-absent answer answers storybook-absent with no-storybook-preview-global and the four null fields, never an empty list or a count 0 (E11)',
    },
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC4: no readable M075 answer and a shape outside its closed set answer index-unreadable with reading-not-taken',
      line: 1514,
      lineText:
        "  it('SC4: no readable M075 answer and a shape outside its closed set answer index-unreadable with reading-not-taken', () => {",
      holds:
        'no readable M075 answer and a shape outside its closed set answer index-unreadable with reading-not-taken and never the other absence word (E11)',
    },
    {
      suite: 'scripts/story-explain.test.mjs',
      test: 'SC4: every absence carries the state word, its own reason and four nulls and never an empty list or a count 0',
      line: 1540,
      lineText:
        "  it('SC4: every absence carries the state word, its own reason and four nulls and never an empty list or a count 0', () => {",
      holds:
        'every absence carries the state word, its own reason and four nulls and never an empty list or a count 0 (E11)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: 'SC4: every line the view writes across every state is a label from its own table joined to a value the answer carries',
      line: 2564,
      lineText:
        "  it('SC4: every line the view writes across every state is a label from its own table joined to a value the answer carries', async (t) => {",
      holds:
        'every line the view writes across every state is a label from its own table joined to a value the answer carries (E14)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: 'SC4 mutant: a remedy, suggested story, scaffolded or generated file, template, cause or command added to a copy of the view or component reddens naming the string and the file',
      line: 2697,
      lineText:
        "  it('SC4 mutant: a remedy, suggested story, scaffolded or generated file, template, cause or command added to a copy of the view or component reddens naming the string and the file', (t) => {",
      holds:
        'a remedy, suggested story, scaffolded or generated file, template, cause or command added to a copy of the view or component reddens naming the string and the file (E14)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: 'SC4 mutant: an absence answer replaced with an empty explanation, an empty variant list or a count 0 reddens naming the absence it replaced',
      line: 2815,
      lineText:
        "  it('SC4 mutant: an absence answer replaced with an empty explanation, an empty variant list or a count 0 reddens naming the absence it replaced', (t) => {",
      holds:
        'an absence answer replaced with an empty explanation, an empty variant list or a count 0 reddens naming the absence it replaced (E11, E12)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: 'E17: the committed join, view and component pass the purity scan with comments stripped and no findings',
      line: 3213,
      lineText:
        "  it('E17: the committed join, view and component pass the purity scan with comments stripped and no findings', (t) => {",
      holds:
        'the committed join, view and component pass the purity scan with comments stripped and no findings (E17)',
    },
  ]),
  SC5: Object.freeze([
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'SC4/SC5: renders the sample, makes no call on render, calls explainFacts once on the explicit click and renders the answer',
      line: 1475,
      lineText:
        "  it('SC4/SC5: renders the sample, makes no call on render, calls explainFacts once on the explicit click and renders the answer', async () => {",
      holds:
        'renders the sample, makes no call on render, calls explainFacts once on the explicit click with exactly the shaped fact list and renders the answer (E18)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'SC5: on-request is the rendered request state while the prompt is pending, and the answer replaces it on arrival',
      line: 1575,
      lineText:
        "  it('SC5: on-request is the rendered request state while the prompt is pending, and the answer replaces it on arrival', async () => {",
      holds:
        'on-request is the rendered request state while the prompt is pending and the answer replaces it on arrival, one explicit request only (E18)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'E19: with no LanguageModel in the panel the surface makes no call, states no-language-model and invents no answer',
      line: 1603,
      lineText:
        "  it('E19: with no LanguageModel in the panel the surface makes no call, states no-language-model and invents no answer', async () => {",
      holds:
        'with no LanguageModel in the panel the surface makes no call, states no-language-model and invents no answer (E19)',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
      test: 'E20: an absence-state answer offers no request and makes no call, and a failed result renders no invented answer',
      line: 1643,
      lineText:
        "  it('E20: an absence-state answer offers no request and makes no call, and a failed result renders no invented answer', async () => {",
      holds:
        'an absence-state answer offers no request and makes no call, and a failed result renders no invented answer (E20)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: 'SC5: the untouched component calls the prompt only on an explicit request, sends exactly the shaped fact list and renders only what the prompt returns',
      line: 2914,
      lineText:
        "  it('SC5: the untouched component calls the prompt only on an explicit request, sends exactly the shaped fact list and renders only what the prompt returns', async (t) => {",
      holds:
        'the untouched component calls the prompt only on an explicit request, sends exactly the shaped fact list, makes no call and invents no answer with no model ready or an absence answer (E18, E19, E20)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: 'SC5 mutant: a call made without an explicit request reddens naming explainFacts and the component file',
      line: 3082,
      lineText:
        "  it('SC5 mutant: a call made without an explicit request reddens naming explainFacts and the component file', (t) => {",
      holds:
        'a call made without an explicit request reddens naming explainFacts and the component file (E18)',
    },
    {
      suite: 'scripts/story-explain-mutants.test.mjs',
      test: 'SC5 mutant: an answer rendered when no call was made reddens naming the answer and the component file',
      line: 3182,
      lineText:
        "  it('SC5 mutant: an answer rendered when no call was made reddens naming the answer and the component file', (t) => {",
      holds:
        'an answer rendered when no call was made reddens naming the answer and the component file (E19)',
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
      'The story-side derived-name boundaries hold from the id alone: an id carrying no -- has the whole id as its derived component name and derives the named variant absence no-variant-in-id; an id with more than one -- derives its component from the segment before the first -- and its variant from the remainder after that first --; an id beginning with -- derives the empty component name; and the human title is never read as a key.',
    test: 'SC1: the derived-name boundaries hold — no --, several --, a leading -- and a trailing --',
    citations: [
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1131,
        lineText:
          "  it('SC1: the derived-name boundaries hold — no --, several --, a leading -- and a trailing --', () => {",
        holds:
          'the test declaration that drives the derived-name boundaries on the story side',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1134,
        lineText: "      ['example', 'example', NO_VARIANT_IN_ID, 1],",
        holds:
          'an id carrying no -- has the whole id as its derived component name and no variant segment',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1135,
        lineText: "      ['a--b--c', 'a', 'b--c', 1],",
        holds:
          'an id with more than one -- derives its component before the first -- and its variant from the remainder',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1137,
        lineText: "      ['--default', '', 'default', 1],",
        holds: 'an id beginning with -- derives the empty component name',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1191,
        lineText:
          "  it('SC1: the title is never a key — the derived component match is exact equality, never prefix or substring', () => {",
        holds: 'the test that holds the title is never read as a key',
      },
      {
        file: 'extension/story-explain.js',
        line: 256,
        lineText: '  function derivedComponentName(id) {',
        holds: 'the join derives a story component name from its id alone',
      },
      {
        file: 'extension/story-explain.js',
        line: 258,
        lineText: '    return cut === -1 ? id : id.slice(0, cut);',
        holds:
          'the derived component is the segment before the first -- or the whole id where none occurs',
      },
      {
        file: 'extension/story-explain.js',
        line: 268,
        lineText: '  function derivedVariantName(id) {',
        holds: 'the join derives a story variant name from its id alone',
      },
      {
        file: 'extension/story-explain.js',
        line: 272,
        lineText: "    return remainder === '' ? NO_VARIANT_IN_ID : remainder;",
        holds:
          'an id with no -- or an empty remainder derives the named absence no-variant-in-id',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
    ],
  },
  E2: {
    claim:
      'Story ids, titles, derived component names, derived variant names and variant rows are carried and rendered as the exact code points the index carries: no trimming, case-folding, Unicode normalisation, HTML interpretation or numeric coercion changes them, and the fixture shared markup-bearing titles, the odd title equal to another entry id, non-ASCII characters and a combining code point stay verbatim.',
    test: 'E2: every id, title, derived component name, derived variant name and variant row is the exact code points the index carries',
    citations: [
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1289,
        lineText:
          "  it('E2: every id, title, derived component name, derived variant name and variant row is the exact code points the index carries', () => {",
        holds:
          'the test declaration that holds every value to the exact code points the index carries',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1306,
        lineText: "        Buffer.from(answer.story.title, 'utf8'),",
        holds:
          'the explained title is compared byte for byte with the title the index carries',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1319,
        lineText: "      first.story.title.includes('café') &&",
        holds:
          'the non-ASCII character in the shared fixture title stays verbatim',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1320,
        lineText: "        first.story.title.includes('<b>bold</b>'),",
        holds:
          'the markup in the shared fixture title stays characters and is never interpreted as HTML',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1334,
        lineText: "    const decomposed = 'e\\u0301';",
        holds:
          'a combining code point is exercised as a distinct component and variant spelling',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1341,
        lineText: "      { id: 'cafe\\u0301--default', title: 'CAFÉ' },",
        holds:
          'the combining form and the precomposed form are separate entries that never fold together',
      },
      {
        file: 'extension/story-explain.js',
        line: 193,
        lineText: "      const id = fieldOf(entry, 'id');",
        holds:
          'each story id is carried as the index states it with no trim or normalisation',
      },
      {
        file: 'extension/story-explain.js',
        line: 196,
        lineText: '      rows.push({ id: id, title: title });',
        holds:
          'the row is reduced to the exact id and title code points the entry carries',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
    ],
  },
  E3: {
    claim:
      'Variant rows are the index own entries in the index own order, one row per entry and the explained story own entry included; two entries sharing an id or a title stay separate rows in their index positions, and no entry is sorted, reversed, merged or dropped.',
    test: 'SC3: the variant rows are the index s own entries for the derived component in its own order and the count is that list s length',
    citations: [
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1021,
        lineText:
          "  it('SC3: the variant rows are the index s own entries for the derived component in its own order and the count is that list s length', () => {",
        holds:
          'the test declaration that holds the variant rows to the index own order',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1032,
        lineText: '    assert.deepEqual(',
        holds:
          'the first fixture story variants are compared as an ordered list',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1033,
        lineText: '      first.variants,',
        holds:
          'the answer variants are the entries of the derived component in the index order with its own entry included',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1113,
        lineText: "        { id: 'dupe--default', variant: 'default' },",
        holds: 'two entries sharing an id are kept as separate variant rows',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1115,
        lineText: "        { id: 'dupe--other', variant: 'other' },",
        holds:
          'the third entry of the same component stays in its index position',
      },
      {
        file: 'extension/story-explain.js',
        line: 330,
        lineText: '    const variants = [];',
        holds: 'the join builds the variant rows in index order',
      },
      {
        file: 'extension/story-explain.js',
        line: 331,
        lineText: '    for (let i = 0; i < rows.length; i += 1) {',
        holds:
          'the join walks the index rows from zero to the index length in its own order',
      },
      {
        file: 'extension/story-explain.js',
        line: 333,
        lineText: '        variants.push({',
        holds:
          'one variant row is pushed per matching entry with no sort and no merge',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
    ],
  },
  E4: {
    claim:
      'Every field the explanation names is one the index carries for the entry or one the join derives from the entry own id and the index own entries: id, title, component, variant or no-variant-in-id, the variant rows and the variant count; no field or row is invented, dropped or completed, and a mutant dropping any one reddens naming it.',
    test: 'SC1: the recorded fixture s three stories are explained with their own fields, variant rows and counts 2, 2 and 1',
    citations: [
      {
        file: 'scripts/story-explain.test.mjs',
        line: 971,
        lineText:
          "  it('SC1: the recorded fixture s three stories are explained with their own fields, variant rows and counts 2, 2 and 1', (t) => {",
        holds:
          'the test declaration that explains the recorded fixture entries with their own fields, variant rows and counts',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 977,
        lineText: '      const answer = pinExplained(',
        holds:
          'each fixture answer is pinned against the reading the index own entries yield',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 984,
        lineText: '          variants: reading.variants,',
        holds:
          'the variant rows are the reading derived from the index own entries',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1000,
        lineText: '      [2, 2, 1],',
        holds: 'the three fixture variant counts are 2, 2 and 1',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 1792,
        lineText:
          "  it('SC1 mutant: a dropped variant row reddens naming the row and the count it moved', (t) => {",
        holds:
          'the mutant dropping a variant row reddens naming the row and the count it moved',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 1696,
        lineText:
          "  it('SC1 mutant: a dropped seventh field reddens naming the field dropped and the join file', (t) => {",
        holds:
          'the mutant dropping a contract field reddens naming the field it dropped',
      },
      {
        file: 'extension/story-explain.js',
        line: 343,
        lineText: '        id: entry.id,',
        holds: 'the explained id is the matched entry own id copied verbatim',
      },
      {
        file: 'extension/story-explain.js',
        line: 344,
        lineText: '        title: entry.title,',
        holds:
          'the explained title is the matched entry own title copied verbatim',
      },
      {
        file: 'extension/story-explain.js',
        line: 345,
        lineText: '        component: component,',
        holds: 'the explained component is the derived component name',
      },
      {
        file: 'extension/story-explain.js',
        line: 346,
        lineText: '        variant: derivedVariantName(entry.id),',
        holds:
          'the explained variant is the derived variant name of the entry own id',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
      'node --test scripts/story-explain-mutants.test.mjs',
    ],
  },
  E5: {
    claim:
      'A component name is matched by exact equality of the derived name and never by prefix or substring: storybook-fixture and example are different components, two entries sharing a title but carrying different ids stay separate variant rows, and no other component entries become variants of the story.',
    test: 'SC1: the title is never a key — the derived component match is exact equality, never prefix or substring',
    citations: [
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1191,
        lineText:
          "  it('SC1: the title is never a key — the derived component match is exact equality, never prefix or substring', () => {",
        holds:
          'the test declaration that holds the derived component match to exact equality',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1194,
        lineText: "      { id: 'app--default', title: 'app' },",
        holds:
          'an entry whose id derives app is the subject of the exact-match case',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1195,
        lineText: "      { id: 'app-counter--default', title: 'app' },",
        holds:
          'an entry whose derived name merely starts with app is exercised as another component',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1220,
        lineText:
          "      'a component whose derived name merely starts with app is another component, never a variant row of app',",
        holds:
          'the refusal states that a prefix match never adds a variant row',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1042,
        lineText: '    assert.deepEqual(',
        holds:
          'the third fixture story variants are compared as a one-row list',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1044,
        lineText: "      [{ id: entries[2].id, variant: 'default' }],",
        holds:
          'example owns only its own entry and the other component entries never become its variants',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 2051,
        lineText:
          "  it('AC2/SC1 mutant: a component matched by prefix or a row matched by title reddens the explained or absence pin, naming what it moved', (t) => {",
        holds:
          'the mutant matching a component by prefix or a row by title reddens naming what it moved',
      },
      {
        file: 'extension/story-explain.js',
        line: 332,
        lineText: '      if (derivedComponentName(rows[i].id) === component) {',
        holds:
          'a row becomes a variant only when its derived component name equals this story derived component name exactly',
      },
      {
        file: 'extension/story-explain.js',
        line: 305,
        lineText: '        if (rows[i].id === storyId) {',
        holds:
          'the entry to explain is matched by exact equality of the story id alone',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
    ],
  },
  E6: {
    claim:
      'The absence of declared args is the named reason word no-declared-args in argsAbsence and never an empty list, an empty object, a count 0 or an invented arg; the explained answer carries no args row and no args count, and a mutant returning any of the three or an invented arg reddens naming the absence it replaced.',
    test: 'SC2: every explained story names the absence of declared args and carries no args row or count',
    citations: [
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1241,
        lineText:
          "  it('SC2: every explained story names the absence of declared args and carries no args row or count', () => {",
        holds:
          'the test declaration that holds every explained story to the closed args absence word',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1247,
        lineText: '        answer.argsAbsence,',
        holds:
          'the answer argsAbsence field is asserted against the closed absence word',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1248,
        lineText: '        NO_DECLARED_ARGS,',
        holds:
          'the absence word is no-declared-args and never an empty list, object or count',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1252,
        lineText: "        Object.hasOwn(answer, 'args'),",
        holds: 'the explained answer carries no args row',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1257,
        lineText: "        Object.hasOwn(answer, 'argsCount'),",
        holds: 'the explained answer carries no args count',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2334,
        lineText:
          "  it('SC2 mutant: an empty list, an empty object, a zero count or an invented arg in place of no-declared-args reddens naming the absence', (t) => {",
        holds:
          'the mutant returning an empty list, empty object, zero count or invented arg in place of no-declared-args reddens naming the absence',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2411,
        lineText:
          "  it('SC2: every named absence carries null for story, variants, variantCount and argsAbsence, and the explained story names no args row', (t) => {",
        holds:
          'the explained story names no args row and every named absence carries null story, variant and args fields',
      },
      {
        file: 'extension/story-explain.js',
        line: 61,
        lineText: "  const NO_DECLARED_ARGS = 'no-declared-args';",
        holds: 'the closed args absence word is stated once in the join',
      },
      {
        file: 'extension/story-explain.js',
        line: 350,
        lineText: '      NO_DECLARED_ARGS,',
        holds:
          'an explained answer always names the closed absence word in its argsAbsence field',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
      'node --test scripts/story-explain-mutants.test.mjs',
    ],
  },
  E7: {
    claim:
      'The answer and the surface state only that the story index carries no declared args for the story: no claim that the story has no args, no default, control, type, exercise or coverage statement, and no arg the index did not carry is rendered or carried, whatever extra fields an entry happens to hold.',
    test: 'SC2: every explained story names the absence of declared args and carries no args row or count',
    citations: [
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1241,
        lineText:
          "  it('SC2: every explained story names the absence of declared args and carries no args row or count', () => {",
        holds:
          'the test declaration that holds the explained answer to the named absence only',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1262,
        lineText: '        Object.keys(answer.story).sort(),',
        holds:
          'the story carries only the four fields the index and its own id yield',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1264,
        lineText:
          "        'the story carries the four fields the index and its own id yield and no arg, default, control or type',",
        holds:
          'no arg, default, control or type stands beside the story fields',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1283,
        lineText:
          "      JSON.stringify({ ...answer, observed: null }).includes('Label'),",
        holds:
          'an arg an entry happened to carry never reaches the answer outside the observed quote',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2411,
        lineText:
          "  it('SC2: every named absence carries null for story, variants, variantCount and argsAbsence, and the explained story names no args row', (t) => {",
        holds:
          'the named absence answer carries the four nulls and the explained story names no args row',
      },
      {
        file: 'extension/story-explain.js',
        line: 30,
        lineText:
          '// is carried: the index declares none, and the answer claims nothing beyond that absence.',
        holds: 'the join states no claim beyond the index own absence',
      },
      {
        file: 'extension/story-explain.js',
        line: 61,
        lineText: "  const NO_DECLARED_ARGS = 'no-declared-args';",
        holds:
          'the absence word is the whole of what the answer says about args',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
      'node --test scripts/story-explain-mutants.test.mjs',
    ],
  },
  E8: {
    claim:
      'The variant count boundary is the index own entry count for the story derived component: the fixture storybook-fixture--default and storybook-fixture--labeled report 2 and example--default reports 1 while the index total count is 3; an index with three entries under one derived component reports 3; and a mutant hardcoding a count or reporting the index total reddens naming the number it reported.',
    test: 'SC1: the recorded fixture s three stories are explained with their own fields, variant rows and counts 2, 2 and 1',
    citations: [
      {
        file: 'scripts/story-explain.test.mjs',
        line: 971,
        lineText:
          "  it('SC1: the recorded fixture s three stories are explained with their own fields, variant rows and counts 2, 2 and 1', (t) => {",
        holds:
          'the test declaration that holds the three fixture stories to their variant rows and counts 2, 2 and 1',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1000,
        lineText: '      [2, 2, 1],',
        holds: 'the fixture index three variant counts are 2, 2 and 1',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1047,
        lineText: '    assert.equal(first.variantCount, 2);',
        holds:
          'the first fixture story reports the count of its derived component entries',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1048,
        lineText: '    assert.equal(second.variantCount, 2);',
        holds:
          'the second fixture story reports 2 for the same derived component',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1049,
        lineText: '    assert.equal(third.variantCount, 1);',
        holds: 'the third fixture story reports 1 and never the index total 3',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1096,
        lineText: '      assert.equal(answer.variantCount, 3);',
        holds:
          'an index putting three stories under one derived component reports 3',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2441,
        lineText:
          '  it("SC3 mutant: the index total 3 hardcoded for every story reddens naming the number it reported against the index\'s own entries", (t) => {',
        holds:
          'the mutant hardcoding the index total 3 for every story reddens naming the number it reported',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2506,
        lineText:
          "  it('SC3 mutant: a hardcoded count of 2 reddens on the story whose index entries yield 1, naming the number', (t) => {",
        holds:
          'the mutant hardcoding 2 reddens on the story whose entries yield 1',
      },
      {
        file: 'extension/story-explain.js',
        line: 349,
        lineText: '      variants.length,',
        holds:
          'the explained variant count is the variant row list length read from the index own entries',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
      'node --test scripts/story-explain-mutants.test.mjs',
    ],
  },
  E9: {
    claim:
      'A readable story always has at least one variant row because its own entry shares its derived component name, so an explained answer never carries count 0 or an empty variant list; a readable index carrying zero stories or one whose entries belong only to other components answers story-not-in-index with no count and no variant row, never count 0.',
    test: 'SC1/E9: a readable index with no entry whose id equals the requested id answers story-not-in-index',
    citations: [
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1415,
        lineText:
          "  it('SC1/E9: a readable index with no entry whose id equals the requested id answers story-not-in-index', () => {",
        holds:
          'the test declaration that holds a missing requested id to story-not-in-index',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1436,
        lineText: '    const zero = indexAnswerOf([]);',
        holds: 'a readable index carrying zero stories is exercised',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1438,
        lineText: '      plain(join(zero, entries[0].id)),',
        holds: 'the zero-story index answers the story-not-in-index pin',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1445,
        lineText: "      { id: 'other--default', title: 'Other' },",
        holds:
          'an index whose entries belong only to another component is exercised',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 903,
        lineText:
          "      join({ state: 'index', stories: [] }, 'storybook-fixture--default'),",
        holds:
          'the surface spec exercises the zero-story index through the same join',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 915,
        lineText: '      expect(answer.variantCount).toBeNull();',
        holds:
          'an absence answer carries a null variant count and never a count 0',
      },
      {
        file: 'extension/story-explain.js',
        line: 313,
        lineText: '        STORY_NOT_IN_INDEX,',
        holds:
          'a readable index with no matching entry answers the story-not-in-index state',
      },
      {
        file: 'extension/story-explain.js',
        line: 318,
        lineText: '        STORY_NOT_IN_INDEX,',
        holds: 'the same absence carries story-not-in-index as its reason word',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
    ],
  },
  E10: {
    claim:
      'The variant rows are the index entries in the index own order and the count is that list length; duplicate entries are counted as separate rows and never deduplicated by id or title, and the list is never sorted or reversed.',
    test: 'SC3: an index putting three stories under one derived component reports 3, and duplicates are separate rows',
    citations: [
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1064,
        lineText:
          "  it('SC3: an index putting three stories under one derived component reports 3, and duplicates are separate rows', () => {",
        holds:
          'the test declaration that drives the three-entry component and the duplicate rows',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1096,
        lineText: '      assert.equal(answer.variantCount, 3);',
        holds:
          'each of the three stories under one component reports the count 3',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1113,
        lineText: "        { id: 'dupe--default', variant: 'default' },",
        holds:
          'the first of two entries sharing an id is a separate variant row',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1114,
        lineText: "        { id: 'dupe--default', variant: 'default' },",
        holds:
          'the duplicate entry stays a second row in its own index position',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1115,
        lineText: "        { id: 'dupe--other', variant: 'other' },",
        holds: 'the third entry of the same component stays a third row',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1122,
        lineText:
          "      'the variant count counts duplicate entries as separate rows and is never deduplicated',",
        holds:
          'the count counts duplicates as separate rows and is never deduplicated',
      },
      {
        file: 'extension/story-explain.js',
        line: 331,
        lineText: '    for (let i = 0; i < rows.length; i += 1) {',
        holds: 'the join walks the index rows in the index own order',
      },
      {
        file: 'extension/story-explain.js',
        line: 334,
        lineText: '          id: rows[i].id,',
        holds:
          'each variant row carries the entry own id verbatim with no dedupe',
      },
      {
        file: 'extension/story-explain.js',
        line: 335,
        lineText: '          variant: derivedVariantName(rows[i].id),',
        holds: 'each variant row carries its derived variant name',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
    ],
  },
  E11: {
    claim:
      'Each input absence keeps its own word and no other: a M075 storybook-absent answer answers no-storybook-preview-global, a M075 index-unreadable answer answers its own reason word and never the non-Storybook word, no readable M075 answer or a shape outside the closed set answers reading-not-taken, and every absence carries null story, variants, variantCount and argsAbsence rather than an empty list or count.',
    test: 'E11, E12: renders every absence verbatim with null fields and no story, variant row or count',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 897,
        lineText:
          "  it('E11, E12: renders every absence verbatim with null fields and no story, variant row or count', () => {",
        holds:
          'the test declaration that renders every absence verbatim with null fields',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 911,
        lineText: "      expect(answer.state).toBe('story-not-in-index');",
        holds:
          'a readable index with no matching id answers story-not-in-index',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 937,
        lineText: "    expect(storybookAbsent.state).toBe('storybook-absent');",
        holds: 'a M075 storybook-absent answer keeps its own state word',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 938,
        lineText:
          "    expect(storybookAbsent.reason).toBe('no-storybook-preview-global');",
        holds:
          'the storybook-absent answer answers no-storybook-preview-global',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 939,
        lineText: '    expect(storybookAbsent.story).toBeNull();',
        holds: 'every absence carries null story fields and no empty list',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 960,
        lineText:
          "    expect(indexUnreadableOwn.state).toBe('index-unreadable');",
        holds: 'a M075 index-unreadable answer keeps state index-unreadable',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 961,
        lineText:
          "    expect(indexUnreadableOwn.reason).toBe('story-index-unreadable');",
        holds: 'the index-unreadable answer answers its own reason word',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 988,
        lineText: "      expect(answer.state).toBe('index-unreadable');",
        holds: 'a shape outside the closed set answers index-unreadable',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 989,
        lineText: "      expect(answer.reason).toBe('reading-not-taken');",
        holds: 'the unreadable shape answers reading-not-taken',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1456,
        lineText:
          "  it('SC4: M075 storybook-absent answers storybook-absent with no-storybook-preview-global and null fields', () => {",
        holds:
          'the join suite holds the storybook-absent state to no-storybook-preview-global',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1514,
        lineText:
          "  it('SC4: no readable M075 answer and a shape outside its closed set answer index-unreadable with reading-not-taken', () => {",
        holds: 'the join suite holds no readable answer to reading-not-taken',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 1540,
        lineText:
          "  it('SC4: every absence carries the state word, its own reason and four nulls and never an empty list or a count 0', () => {",
        holds:
          'the join suite holds every absence to the state word, its own reason and four nulls',
      },
      {
        file: 'extension/story-explain.js',
        line: 207,
        lineText: '  function readStoryIndex(storyIndexAnswer) {',
        holds:
          'the join reads the story index side into its rows or a named absence',
      },
      {
        file: 'extension/story-explain.js',
        line: 216,
        lineText: '    if (state === M075_STORYBOOK_ABSENT) {',
        holds: 'a storybook-absent input answers its own state and reason',
      },
      {
        file: 'extension/story-explain.js',
        line: 223,
        lineText: '    if (state === M075_INDEX_UNREADABLE) {',
        holds: 'an index-unreadable input answers its own closed reason word',
      },
      {
        file: 'extension/story-explain.js',
        line: 287,
        lineText: '        index.state,',
        holds:
          'the absence answer carries the absence state word with null row fields and count',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E12: {
    claim:
      'A requested story id that is no string, is absent, or does not exactly equal an entry id — including an id equal only to a title, an id differing only in case, or any id against a readable index carrying zero stories — answers story-not-in-index with reason story-not-in-index and no story field, variant row or count; two entries sharing the requested id explain the first occurrence and list both among the variants.',
    test: 'E11, E12: renders every absence verbatim with null fields and no story, variant row or count',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 897,
        lineText:
          "  it('E11, E12: renders every absence verbatim with null fields and no story, variant row or count', () => {",
        holds:
          'the test declaration that exercises the not-in-index ids and the shared-id entries',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 902,
        lineText: '    const notInIndex: StoryExplainAnswer[] = [',
        holds: 'the not-in-index answers are gathered in one table',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 903,
        lineText:
          "      join({ state: 'index', stories: [] }, 'storybook-fixture--default'),",
        holds:
          'a readable index carrying zero stories answers story-not-in-index',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 904,
        lineText: '      join(sampleIndex, undefined),',
        holds: 'an absent story id answers story-not-in-index',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 905,
        lineText: '      join(sampleIndex, 42),',
        holds: 'a non-string story id answers story-not-in-index',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 906,
        lineText: '      join(sampleIndex, titleOnly),',
        holds: 'an id equal only to an entry title answers story-not-in-index',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 907,
        lineText: "      join(sampleIndex, 'STORYBOOK-FIXTURE--DEFAULT'),",
        holds: 'an id differing only in case answers story-not-in-index',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1016,
        lineText: "    expect(shared.state).toBe('explained');",
        holds:
          'two entries sharing the requested id answer the explained state',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1017,
        lineText: "    expect(shared.story?.title).toBe('First');",
        holds:
          'the first occurrence in the index own order is the explained entry',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1022,
        lineText: '    expect(shared.variantCount).toBe(2);',
        holds: 'both entries sharing the id are listed among the variants',
      },
      {
        file: 'extension/story-explain.js',
        line: 302,
        lineText: '    let matched = -1;',
        holds: 'the join starts with no matched entry and scans the index rows',
      },
      {
        file: 'extension/story-explain.js',
        line: 303,
        lineText: "    if (typeof storyId === 'string') {",
        holds: 'only a string story id can match an entry',
      },
      {
        file: 'extension/story-explain.js',
        line: 305,
        lineText: '        if (rows[i].id === storyId) {',
        holds: 'the match is exact equality of the entry own id string',
      },
      {
        file: 'extension/story-explain.js',
        line: 311,
        lineText: '    if (matched === -1) {',
        holds: 'with no match the join answers the story-not-in-index absence',
      },
      {
        file: 'extension/story-explain.js',
        line: 323,
        lineText: '    const entry = rows[matched];',
        holds: 'the first matching index entry is the one explained',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E13: {
    claim:
      'The panel surface story-explain is a lazy panel route with its own component and pure view module; its sample explanation is the shipped join own answer over the recorded M075 fixture index re-derived node-side by its own spec, its route is named in the route enumerations and the M061 ordered-path count is re-derived by its own writer, and no criterion, assertion or test title claims the DevTools panel was driven or that Playwright reached it.',
    test: 'SC4: the route is the tenth written lazy route, sits after image-budget and is no PANEL_SURFACES entry',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1433,
        lineText:
          "  it('SC4: the route is the tenth written lazy route, sits after image-budget and is no PANEL_SURFACES entry', async () => {",
        holds:
          'the test declaration that holds the story-explain route lazy and after image-budget',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 765,
        lineText:
          "  it('E13: the sample explanation is the shipped join’s own answer over the recorded M075 fixture index', () => {",
        holds:
          'the test declaration that holds the sample explanation to the shipped join own answer',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 773,
        lineText: '    expect(plain(SAMPLE_EXPLANATION)).toEqual(expected);',
        holds:
          'the component constant is the join own answer field for field and key for key',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 783,
        lineText: "    expect(SAMPLE_EXPLANATION.state).toBe('explained');",
        holds:
          'the sample explanation is the explained state of the recorded fixture story',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 790,
        lineText: '    expect(SAMPLE_EXPLANATION.variantCount).toBe(2);',
        holds: 'the sample explanation carries the fixture variant count 2',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 795,
        lineText:
          "    expect(SAMPLE_EXPLANATION.argsAbsence).toBe('no-declared-args');",
        holds: 'the sample explanation names the closed args absence word',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 804,
        lineText: '    expect(index.map((entry) => entry.id)).toEqual([',
        holds:
          'the sample is over the recorded fixture index entries and not a copy of them',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1442,
        lineText:
          '    expect(await route.loadComponent()).toBe(StoryExplainComponent);',
        holds: 'the story-explain route loads its own component lazily',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1452,
        lineText: '    expect(appRoutes).toHaveLength(50);',
        holds:
          'the ordered-path count is re-derived and the route is the tenth written lazy route',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1461,
        lineText: '    expect(written).toBe(10);',
        holds: 'the route table writes ten literal path routes at this head',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 140,
        lineText: "    path: 'story-explain',",
        holds: 'the route table declares the story-explain path',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 142,
        lineText:
          "      import('./story-explain.component').then((m) => m.StoryExplainComponent),",
        holds: 'the route loads the story-explain component lazily',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 40,
        lineText: 'export const SAMPLE_EXPLANATION: StoryExplainAnswer = {',
        holds:
          'the component publishes the sample explanation constant the spec re-derives',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E14: {
    claim:
      'The surface writes no sentence of its own beyond its labels and the values the answer carries: no line names a remedy, a suggested story, a scaffolded file, a generated file, a template, a cause or a command, and every line it writes is a label from its own table joined to a value the answer carries; a mutant adding one reddens naming the string it added, and the charter no-code-generation veto stands.',
    test: 'E14: the view renders the explained answer as label/value lines, writes no sentence and ignores extra keys',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1029,
        lineText:
          "  it('E14: the view renders the explained answer as label/value lines, writes no sentence and ignores extra keys', () => {",
        holds:
          'the test declaration that holds the view lines to its labels and the answer values',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1035,
        lineText:
          '    expect(Object.values(StoryExplainView.LABELS)).toEqual([',
        holds: 'the view labels are enumerated once in its own table',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1045,
        lineText: '    expect([...StoryExplainView.FIELDS]).toEqual([',
        holds:
          'the view renders only the six keys the answer carries and ignores extra keys',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2564,
        lineText:
          "  it('SC4: every line the view writes across every state is a label from its own table joined to a value the answer carries', async (t) => {",
        holds:
          'every line the view writes across every state is a label from its own table joined to a value the answer carries',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2641,
        lineText:
          "  it('SC4 mutant: a remedy, suggestedStory or generatedFile field added to the join answer reddens naming the key and the join file', (t) => {",
        holds:
          'a remedy, suggested story or generated file field added to the join answer reddens naming the key and the join file',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2697,
        lineText:
          "  it('SC4 mutant: a remedy, suggested story, scaffolded or generated file, template, cause or command added to a copy of the view or component reddens naming the string and the file', (t) => {",
        holds:
          'a remedy, suggested story, file, template, cause or command added to the view or component copy reddens naming the string and the file',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2763,
        lineText:
          "  it('SC4 mutant: a sentence line added to the view output reddens naming the string, the line and the view file', async (t) => {",
        holds:
          'a sentence line added to the view output reddens naming the string, the line and the view file',
      },
      {
        file: 'src/panel/story-explain-view.ts',
        line: 98,
        lineText: 'export const LABELS = {',
        holds:
          'the view labels live in one table every rendered line takes its label from',
      },
      {
        file: 'src/panel/story-explain-view.ts',
        line: 152,
        lineText: 'function line(label: string, value: string): string {',
        holds:
          'the one line helper prints a label and a value and nothing else',
      },
      {
        file: 'src/panel/story-explain-view.ts',
        line: 153,
        lineText: '  return `${label}: ${value}`;',
        holds:
          'each line is a label joined to a value the answer carries and no sentence of its own',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain-mutants.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E15: {
    claim:
      'Running the join twice over the same story index answer and story id answers deep-equal values — the same state, the same story fields, the same variant rows in the same order, the same variant count, the same args absence word and the same reason — and the join writes nothing into either input, so a second run over unchanged inputs is deep-equal to the first.',
    test: 'E15: running the join twice over the same inputs answers deep-equal values and moves no byte of either input',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1200,
        lineText:
          "  it('E15: running the join twice over the same inputs answers deep-equal values and moves no byte of either input', () => {",
        holds:
          'the test declaration that runs the join twice over the same inputs',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1207,
        lineText: '    expect(second).toEqual(first);',
        holds: 'a second run over the same inputs is deep-equal to the first',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1217,
        lineText: '    expect(first.story).toEqual(second.story);',
        holds: 'the story fields are the same across both runs',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1218,
        lineText: '    expect(first.variants).toEqual(second.variants);',
        holds:
          'the variant rows in the same order are the same across both runs',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1219,
        lineText: '    expect(first.variantCount).toBe(second.variantCount);',
        holds: 'the variant count is the same across both runs',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1220,
        lineText: '    expect(first.argsAbsence).toBe(second.argsAbsence);',
        holds: 'the args absence word is the same across both runs',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1221,
        lineText: '    expect(first.reason).toBe(second.reason);',
        holds: 'the reason is the same across both runs',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1222,
        lineText:
          '    expect(JSON.stringify(storyIndexAnswer)).toBe(inputsBefore);',
        holds:
          'the join writes nothing into the story index answer it is handed',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 821,
        lineText:
          "  it('writes nothing into either input, copies observed and answers deep-equal on two runs over the same pair', () => {",
        holds:
          'the join suite holds the no-write and deep-equal second run pin',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 839,
        lineText:
          "      'two calls over the same pair answer deep-equal values — the same state, story fields, variant rows in the same order, count, args absence word and reason — so the join holds no state',",
        holds:
          'two calls over the same pair answer deep-equal values and the join holds no state',
      },
      {
        file: 'extension/story-explain.js',
        line: 282,
        lineText: '  function storyExplain(storyIndexAnswer, storyId) {',
        holds: 'the one join function is pure and holds no state between calls',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E16: {
    claim:
      'The join is a pure synchronous function of two already-captured inputs — it schedules no timer, opens no network, reads no live page, latches nothing across calls and writes nothing — so no interleaving exists to guard; its purity is pinned by the held-out boundary edge E17.',
    test: 'E16: the view renders the same answer twice to the same bytes, schedules no timer and latches nothing',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1232,
        lineText:
          "  it('E16: the view renders the same answer twice to the same bytes, schedules no timer and latches nothing', () => {",
        holds:
          'the test declaration whose purity and repetition pin is the dismissed concurrency edge own pin',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1240,
        lineText: '    expect(second.text).toBe(first.text);',
        holds: 'the view renders the same answer twice to the same bytes',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1241,
        lineText: '    expect(second.lines).toEqual(first.lines);',
        holds: 'the second render answers the same lines and latches nothing',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1242,
        lineText: '    expect(JSON.stringify(answer)).toBe(before);',
        holds: 'the answer bytes are unchanged after both renders',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1247,
        lineText: '    for (const pattern of [',
        holds:
          'the view source is scanned for timers, microtasks and async constructs',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1255,
        lineText: '      expect(pattern.test(code)).toBe(false);',
        holds:
          'no timer, promise or async keyword occurs in the view committed text',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1259,
        lineText:
          "  it('E17: the join, the view and the component read no page, record or global, and redden naming every added token', () => {",
        holds:
          'the held-out boundary edge E17 pins the purity this dismissed edge relies on',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 721,
        lineText:
          "  it('is pure: no DOM, no page global, no URL, no clock, no network and no third record', () => {",
        holds: 'the join suite holds the join to the purity contract',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 753,
        lineText:
          "  it('reads nothing but the two inputs it is handed: trapped-global contexts answer identically and extra arguments move nothing', () => {",
        holds:
          'the join reads nothing but the two inputs it is handed and a third argument moves nothing',
      },
      {
        file: 'extension/story-explain.js',
        line: 282,
        lineText: '  function storyExplain(storyIndexAnswer, storyId) {',
        holds:
          'the join is one synchronous function of the two inputs it is handed',
      },
      {
        file: 'extension/story-explain.js',
        line: 40,
        lineText:
          '// The join reads only the two inputs it is handed: no DOM, no page global, no URL, no clock, no',
        holds:
          'the join reads only the two inputs it is handed: no DOM, page global, URL, clock, network or third record',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E17: {
    claim:
      'The join reads only the two inputs it is handed — no DOM access, no page global, no URL pattern, no clock, no network call and no third record — and the view module and surface read no page, record or global; a mutant adding a DOM, URL, network or global read in a throwaway copy reddens naming the token it added.',
    test: 'E17: the join, the view and the component read no page, record or global, and redden naming every added token',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1259,
        lineText:
          "  it('E17: the join, the view and the component read no page, record or global, and redden naming every added token', () => {",
        holds:
          'the test declaration that scans the join, view and component committed text and plants the mutants',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1264,
        lineText: '    assertNoReads(',
        holds:
          'the join, view and component committed text are each put through the purity scan',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1282,
        lineText: '    assertViewHasNoImportsOrCss(view);',
        holds: 'the view module has no runtime imports and no global CSS',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1301,
        lineText:
          '    const joinMutants: { line: string; token: RegExp; defect: string }[] = [',
        holds:
          'the join purity mutants are planted in an in-memory copy of the committed text',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1303,
        lineText:
          "        line: \"  'use strict';\\n  document.querySelectorAll('*');\",",
        holds: 'a DOM read added to the join reddens naming document',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1304,
        lineText: '        token: /document/,',
        holds: 'the DOM mutant token is asserted as the named finding',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1341,
        lineText: '      expect(failure.message).toMatch(mutant.token);',
        holds: 'each added token reddens the scan naming what it found',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 3213,
        lineText:
          "  it('E17: the committed join, view and component pass the purity scan with comments stripped and no findings', (t) => {",
        holds:
          'the committed join, view and component pass the purity scan with comments stripped and no findings',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 3393,
        lineText:
          "  it('E17 mutant: a document read, a URL pattern, a fetch( call, a global read and a record path added to a mutant copy each redden the scan naming what they found', (t) => {",
        holds:
          'a DOM, URL, network, global or record read added to a mutant copy reddens the scan naming what it found',
      },
      {
        file: 'scripts/story-explain.test.mjs',
        line: 753,
        lineText:
          "  it('reads nothing but the two inputs it is handed: trapped-global contexts answer identically and extra arguments move nothing', () => {",
        holds:
          'the join suite holds the join to reading only its two inputs under trapped globals',
      },
      {
        file: 'extension/story-explain.js',
        line: 40,
        lineText:
          '// The join reads only the two inputs it is handed: no DOM, no page global, no URL, no clock, no',
        holds:
          'the join reads only the two inputs it is handed: no DOM, page global, URL, clock, network or third record',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain-mutants.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E18: {
    claim:
      'The panel-local Prompt API is called only on an explicit user request on the surface and never on load, render, route entry or any automatic path, and the request sends exactly the short fact list shaped from the explain answer own fields — no page data, no record, no user data beyond it; a mutant calling without a request or sending a value outside the fact list reddens naming it.',
    test: 'SC4/SC5: renders the sample, makes no call on render, calls explainFacts once on the explicit click and renders the answer',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1475,
        lineText:
          "  it('SC4/SC5: renders the sample, makes no call on render, calls explainFacts once on the explicit click and renders the answer', async () => {",
        holds:
          'the test declaration that renders the sample, makes no call on render and clicks the explicit request',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1492,
        lineText: '    expect(prompt.calls).toEqual([]);',
        holds: 'no prompt call lands on render before any explicit request',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1498,
        lineText: '    button.click();',
        holds: 'the one explicit click triggers the request',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1503,
        lineText: '    expect(explainCalls).toHaveLength(1);',
        holds: 'exactly one explainFacts call is made on the explicit request',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1504,
        lineText:
          '    expect(explainCalls[0]?.facts).toEqual(explainFactsOf(SAMPLE_EXPLANATION));',
        holds:
          'the request carries exactly the shaped fact list of the answer own fields',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1516,
        lineText: "      'args absence: no-declared-args',",
        holds: 'the fact list names the args absence word the answer carries',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1523,
        lineText: "      'page url: https://example.test/story-explain',",
        holds:
          'a page value appended to the fact list is refused as outside the answer own fields',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1562,
        lineText: '    const automaticCall = source.replace(',
        holds:
          'a prompt call planted without an explicit request is the automatic-call mutant',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1571,
        lineText:
          "    expect(automaticFailure.message).toContain('explainFacts');",
        holds:
          'the automatic call reddens naming explainFacts and the explicit request rule',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2914,
        lineText:
          "  it('SC5: the untouched component calls the prompt only on an explicit request, sends exactly the shaped fact list and renders only what the prompt returns', async (t) => {",
        holds:
          'the untouched component calls the prompt only on an explicit request and sends exactly the shaped fact list',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 3082,
        lineText:
          "  it('SC5 mutant: a call made without an explicit request reddens naming explainFacts and the component file', (t) => {",
        holds:
          'a call made without an explicit request reddens naming explainFacts and the component file',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 3134,
        lineText:
          "  it('SC5 mutant: a fact list carrying a page value, a record value or a user value reddens naming the value and the component file', async (t) => {",
        holds:
          'a fact list carrying a page, record or user value reddens naming the value and the component file',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 83,
        lineText:
          'export function explainFactsOf(answer: StoryExplainAnswer): string[] {',
        holds:
          'the shaped fact list is one function over the answer own fields',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 167,
        lineText: '  protected async explain(): Promise<void> {',
        holds: 'the one request handler is the only call site',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 180,
        lineText: '    const result = await this.prompt.explainFacts(',
        holds:
          'the prompt is handed the shaped fact list through the panel own service',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain-mutants.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E19: {
    claim:
      'The call goes through the panel own ExtensionPromptService and globalThis.LanguageModel and never the page one, and with no LanguageModel in the panel no call is attempted and the surface renders the capability absence rather than an invented answer; a mutant rendering an answer when no call was made reddens naming it.',
    test: 'E19: with no LanguageModel in the panel the surface makes no call, states no-language-model and invents no answer',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1603,
        lineText:
          "  it('E19: with no LanguageModel in the panel the surface makes no call, states no-language-model and invents no answer', async () => {",
        holds:
          'the test declaration that drives the surface with a substituted service unavailable',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1616,
        lineText: '    ).toHaveLength(1);',
        holds:
          'the availability check runs once on the explicit request when no model is ready',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1619,
        lineText: '    ).toHaveLength(0);',
        holds:
          'no explainFacts call is made with no LanguageModel in the panel',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1620,
        lineText:
          "    expect(renderedLines(host, 'prompt-state-line')).toEqual([",
        holds: 'the capability absence is rendered as the request state line',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1621,
        lineText: "      'state: no-language-model',",
        holds:
          'the rendered capability absence state word is no-language-model',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1623,
        lineText: "    expect(renderedText(host, 'prompt-answer')).toBeNull();",
        holds: 'no answer is invented or rendered when no call was made',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1630,
        lineText: '    assertNoInventedAnswer(source);',
        holds:
          'the untouched component committed text carries no invented answer',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1631,
        lineText: '    const fabricated = source.replace(',
        holds:
          'a fabricated answer planted after the no-model branch is the mutant',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1640,
        lineText:
          "    expect(fabricatedFailure.message).toContain('invented answer');",
        holds:
          'the mutant rendering an answer when no call was made reddens naming the invented answer',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 3040,
        lineText:
          "  it('SC5: the component spec substitutes ExtensionPromptService rather than reaching a real model', (t) => {",
        holds:
          'the component spec substitutes ExtensionPromptService rather than reaching a real model',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 3182,
        lineText:
          "  it('SC5 mutant: an answer rendered when no call was made reddens naming the answer and the component file', (t) => {",
        holds:
          'an answer rendered when no call was made reddens naming the answer and the component file',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 140,
        lineText:
          '  protected readonly prompt = inject(ExtensionPromptService);',
        holds:
          'the component injects the panel own ExtensionPromptService and never the page LanguageModel',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 174,
        lineText:
          '    if (!this.prompt.ready()) await this.prompt.checkAvailability();',
        holds:
          'the component checks availability through the panel own service before any explain call',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 176,
        lineText: '      this.requestNotice.set(NO_LANGUAGE_MODEL);',
        holds:
          'with no prompt capability the component states no-language-model and returns',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 184,
        lineText: '      this.promptAnswerText.set(result.text);',
        holds: 'an answer is rendered only from a result the prompt returned',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain-mutants.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E20: {
    claim:
      'When the explain answer is in an absence state (no explained story) the surface offers no request and makes no call — there are no story fields to shape — and when a request answers no text or an error the surface renders no invented answer; a mutant calling the model over an absence answer or rendering a fabricated answer reddens naming it.',
    test: 'E20: an absence-state answer offers no request and makes no call, and a failed result renders no invented answer',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1643,
        lineText:
          "  it('E20: an absence-state answer offers no request and makes no call, and a failed result renders no invented answer', async () => {",
        holds:
          'the test declaration that drives every absence through the component and the failing prompt',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1646,
        lineText: "      join(sampleStoryIndexAnswer(), 'missing'),",
        holds:
          'a story-not-in-index answer is one of the absence-state answers exercised',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1652,
        lineText: "      join(undefined, 'storybook-fixture--default'),",
        holds:
          'an unreadable input absence is one of the absence-state answers exercised',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1657,
        lineText: '      expect(explainButton(host)).toBeNull();',
        holds: 'an absence-state answer offers no request affordance',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1658,
        lineText: '      expect(prompt.calls).toEqual([]);',
        holds: 'an absence-state answer makes no prompt call',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1659,
        lineText:
          "      expect(renderedText(host, 'prompt-answer')).toBeNull();",
        holds: 'an absence-state answer renders no invented answer',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1665,
        lineText: "    const failing = new SubstitutedPrompt('failing');",
        holds:
          'a request that answers an error is driven through a failing substituted service',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1675,
        lineText: "    expect(renderedText(host, 'prompt-answer')).toBeNull();",
        holds: 'a failed result renders no invented answer',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts',
        line: 1677,
        lineText:
          "    expect(host.textContent ?? '').not.toContain('the prompt answer');",
        holds: 'the surface text carries no answer when no answer arrived',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 2914,
        lineText:
          "  it('SC5: the untouched component calls the prompt only on an explicit request, sends exactly the shaped fact list and renders only what the prompt returns', async (t) => {",
        holds:
          'the untouched component offers no request and makes no call for an absence-state answer',
      },
      {
        file: 'scripts/story-explain-mutants.test.mjs',
        line: 3182,
        lineText:
          "  it('SC5 mutant: an answer rendered when no call was made reddens naming the answer and the component file', (t) => {",
        holds:
          'an answer rendered when no call was made reddens naming the answer and the component file',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 147,
        lineText:
          '    return answer.state === EXPLAINED && answer.story !== null;',
        holds:
          'a request is offered only for an explained story and never for an absence',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 168,
        lineText: '    if (!this.canRequest()) return;',
        holds:
          'the request handler returns without any call when no request is offered',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 183,
        lineText: '    if (result.ok) {',
        holds: 'only a successful prompt result is rendered as an answer',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 184,
        lineText: '      this.promptAnswerText.set(result.text);',
        holds:
          'the rendered answer is the text the prompt returned and nothing fabricated',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m077-verdict-claims.test.mjs',
      'node --test scripts/story-explain-mutants.test.mjs',
      'npx nx run angular-ai-devtools:test',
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
      reason: `The charter's portal clause makes a verdict required where an insurance-portal route can produce a criterion's facts. ${criterion} is ${JSON.stringify(criterionText)} - a fact about this repository's own story-explain join: the pure join extension/story-explain.js evaluated node-side from its committed text over the recorded fixture index research/raw/m075-storybook-preview.json (fixture.storyIndex) and the measurement record research/raw/m077-story-explain-inputs.json, the panel surface story-explain and its pure view module src/panel/story-explain-view.ts and component story-explain.component.ts, or the mutants that prove each criterion's check bites, which no route of any page produces: the gate's one driver returns an element's toolElements, drawnRect, descriptor and noDevContext, and none of the four can say whether the join derived a story's component name or variant name from its id, whether it listed the index's own entries as variants with their count, whether it named the absence of declared args no-declared-args, or what a mutant reddens, so a portal-backed row would name a driver that cannot carry the answer. The clause is answered rather than dodged: the evidence is the edge row(s) ${named} the intent itself assigns the criterion, each held by ${JSON.stringify(rows.map((row) => row.suite))} as the plan's own held-out mapping states, and the ${String(proofs.length)} test declaration citation(s) below name the file and the line that carry each part of them.`,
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
      edges: `read from the intent's own five-column edge-coverage table (${EDGE_COLUMNS.join(' | ')}) for the edge-to-criterion rows, and the edge-to-suite mapping read through scripts/verdict-claims-intent.mjs planEdgeMapping from the plan's ## Held-out checks rows of both forms this plan writes (the three-row table and the seventeen bullets: ${String(heldOut.size)} row(s), ${String(heldOutRowsWritten(planSource))} written) rather than stated by this census: ${JSON.stringify(edges.map((edge) => `${edge.edge} -> ${edgeSuite(edge.edge)}`))}, so every criterion's claim cites every suite its own edges resolve to. The plan's ## Held-out checks and its ## Intent coverage table disagree at ${String(disagreements.length)} row(s) ${JSON.stringify(disagreements.map((one) => `${one.edge} is held by ${one.heldBy} and ${one.criterion} is assigned to ${one.assignedByCoverage.join('/') || 'no task'}`))}, recorded under evidence.plan.disagreements rather than refused, because the census scripts/navigation-blocking.test.mjs refuses to derive across the two tables and holds this record to the list`,
      citations: `every citation is a line this checkout carries at capture: ${String(claims.reduce((sum, claim) => sum + claim.citations.length, 0))} test-declaration citation(s) over ${JSON.stringify([...new Set(claims.flatMap((claim) => claim.citations.map((citation) => citation.suite)))])}, each opened at the line it states and each held to the test title that line declares, and ${String(edgeClaims.reduce((sum, claim) => sum + claim.citations.length, 0))} further line citation(s) over the ${String(edgeClaims.length)} edge claims, each opened and read back`,
    },
    ruling: {
      required: 0,
      notRequired: claims.length,
      why: [
        'No row is required, and the record therefore names no driver, no instance and no verdict path: scripts/overlay-verdict-claims.test.mjs refuses a list with no required row that names a driver, so naming one would be the opposite defect.',
        `The reason is not convenience. A required row must name the driver a control-ai-browsers run expression takes to the wave gate, and that driver must return the gate's four readings - toolElements, drawnRect, descriptor and noDevContext. Every fact the ${String(claims.length)} criteria this milestone declares is written about is a fact about the story-explain join this milestone ships: the pure extension/story-explain.js that explains one story from M075's story index answer over the recorded fixture index research/raw/m075-storybook-preview.json (fixture.storyIndex), the panel surface story-explain rendered by src/panel/story-explain-view.ts and story-explain.component.ts, and the mutants that prove each criterion's check bites; none of them is an element's rect or a dev context, so naming a driver would make the gate return a page reading for a claim about the story-explain join.`,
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
// another milestone registers none of them: this file's derivation is `M077`'s, and running it against
// another milestone's intent, plan and record would report that milestone's facts under M077's proof
// table. Standing down rather than throwing at import is what keeps `npm test`'s
// `scripts/**/*.test.mjs` glob whole.
//
// The armed capture is the one case that may not stand down: it would write
// `research/raw/m077-verdict-claims.json`, and writing M077's record from another milestone's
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
      existsSync(absPath(`${RAW}/m077-story-explain-inputs.json`)),
      'the measurement record this milestone published is part of this tree',
    );
    assert.ok(
      existsSync(absPath(`${RAW}/m075-storybook-preview.json`)),
      'the recorded M075 story index this milestone explains is part of this tree',
    );
    console.log(
      `${MILESTONE}: held to ${shown(intentPath)} and ${shown(planPath)}; the measurement record ${RAW}/m077-story-explain-inputs.json and the recorded M075 story index ${RAW}/m075-storybook-preview.json are here`,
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
