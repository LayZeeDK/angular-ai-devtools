// M079 T007 — the claims census: one claim per success criterion the intent declares, one claim per
// edge the intent's own five-column table binds, and every citation re-resolved on every run by
// opening the file it names and reading the line it states.
//
// The gate reads a claim list for every milestone (scripts/overlay-verdict-claims.test.mjs,
// scripts/guard-verdict-claims.test.mjs, scripts/navigation-blocking.test.mjs), and the census is per
// milestone. This suite is M079's census. Five rules, and none of them reads a fact the tree does not
// carry:
//
//   1. Each criterion, quoted. Every numbered criterion the milestone's own intent declares is ruled
//      exactly once, and its criterionText is the intent's own text, parsed with the routine
//      scripts/overlay-verdict-claims.test.mjs uses, so the quote is compared character for
//      character by the suites that read it as well as by this one. criterionCharacters states the
//      length quoted.
//   2. Each claim's edges, read from the intent. The five columns the owner's ruling makes
//      authoritative (Edge | Criterion | Category | Disposition | Detail) give each criterion the
//      edges it is held by, with the detail cell verbatim, the dismissed concurrency edge E15
//      included, its disposition cell as written.
//   3. Each claim's suite, read from the plan. This milestone's plan writes its ## Held-out checks as
//      a two-row table (E5 and E17) and nineteen bullets (E1-E4, E6-E16, E18-E21), naming the task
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
// milestone's task that changed a cited line re-captures research/raw/m079-verdict-claims.json from
// M079's own archived intent and plan, so M079_CAPTURE=1 on such a branch derives M079's documents
// and writes M079's record rather than reading the bound milestone's documents into it.
//
// The intent is asked of scripts/verdict-claims-intent.mjs, so the archive move is that resolver's
// decision and not a second one taken here.
//
// M079_CAPTURE=1 arms the one write. It re-derives, compares, and writes only when a value moved, so
// two armed runs leave the file byte-identical; a default run reads the file, asserts it is exactly
// what this head derives, and asserts its own bytes did not move:
//
//   M079_CAPTURE=1 node --test scripts/m079-verdict-claims.test.mjs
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
const SUITE_REL = 'scripts/m079-verdict-claims.test.mjs';
const RAW = 'research/raw';

/**
 * The first characters of a project-directory path, kept apart so this file names no such reference
 * and the archive-path census records none of its own here. It is used only to reach the state file.
 */
const DOTTED = '.' + 'project';

/** The milestone this census is the census of. A branch binding another milestone is refused. */
const OWN_MILESTONE = 'M079';

/**
 * The record this file writes, named as a literal as well as derived so the suites that subtract a
 * record its own census holds open find the exact spelling and the arm they read. The assertion in
 * derive keeps the two spellings one.
 */
const CLAIMS_REL = 'research/raw/m079-verdict-claims.json';
const CLAIMS_PATH = join(ROOT, ...CLAIMS_REL.split('/'));
const CLAIMS_NAMED = 'research/raw/m079-verdict-claims.json';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M079_CAPTURE';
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
 * The suites this milestone ships that a claim may cite: the pure capability suite T002 landed, the
 * guide suite T003 landed, the absent-behaviour suite and its component spec T004 landed, the ready
 * and mid-session suite and its component spec T005 landed and the unchanged-panel suite T006
 * landed. They are the files this census may cite and the files the plan's held-out rows and
 * bullets are held to, so a claim cannot cite a suite this milestone did not land and a plan row
 * cannot point outside them.
 */
const MILESTONE_SUITES = Object.freeze([
  'scripts/prompt-capability.test.mjs',
  'scripts/prompt-capability-guide.test.mjs',
  'scripts/prompt-capability-absent.test.mjs',
  'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
  'scripts/prompt-capability-ready.test.mjs',
  'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
  'scripts/prompt-capability-unchanged.test.mjs',
]);

/**
 * How many test declarations each cited suite carries at this head: twenty-seven for the capability
 * suite T002 landed, eighteen for the guide suite T003 landed, thirteen for the absent-behaviour
 * script suite and fourteen for its component spec T004 landed, thirteen for the ready script suite
 * and eight for its component spec T005 landed, and fifteen for the unchanged-panel suite T006
 * landed. Pinned so a suite that is emptied or truncated reddens here instead of passing vacuously.
 */
const SUITE_DECLARATIONS = Object.freeze({
  'scripts/prompt-capability.test.mjs': 27,
  'scripts/prompt-capability-guide.test.mjs': 18,
  'scripts/prompt-capability-absent.test.mjs': 13,
  'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts': 14,
  'scripts/prompt-capability-ready.test.mjs': 13,
  'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts': 8,
  'scripts/prompt-capability-unchanged.test.mjs': 15,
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
      suite: 'scripts/prompt-capability.test.mjs',
      test: 'exports PROMPT_CAPABILITY_STATES as the closed seven in the order C3 lists them and one readPromptCapability(observation)',
      line: 616,
      lineText:
        "  it('exports PROMPT_CAPABILITY_STATES as the closed seven in the order C3 lists them and one readPromptCapability(observation)', () => {",
      holds:
        'the module exports the closed seven states in C3 order and one readPromptCapability entry point, proved at this head',
    },
    {
      suite: 'scripts/prompt-capability.test.mjs',
      test: 'E4: every observation answers one word of the closed seven and no eighth, and ready is earned by exactly the one available-without-failure observation',
      line: 713,
      lineText:
        "  it('E4: every observation answers one word of the closed seven and no eighth, and ready is earned by exactly the one available-without-failure observation', () => {",
      holds:
        'one word of the closed seven and no eighth is answered over an exhaustive observation grid, with ready earned by the one available-without-failure observation',
    },
    {
      suite: 'scripts/prompt-capability.test.mjs',
      test: 'E1: no-prompt-api — the panel-local Prompt API is absent or carries no callable availability and create',
      line: 777,
      lineText:
        "  it('E1: no-prompt-api — the panel-local Prompt API is absent or carries no callable availability and create', () => {",
      holds:
        'the no-prompt-api boundary is proved for an absent global or one without callable availability and create',
    },
    {
      suite: 'scripts/prompt-capability.test.mjs',
      test: 'E2: an empty string, unknown and any other text answer capability-unreported and never ready',
      line: 914,
      lineText:
        "  it('E2: an empty string, unknown and any other text answer capability-unreported and never ready', () => {",
      holds:
        'an empty, unknown or other text availability answer is capability-unreported and never ready',
    },
    {
      suite: 'scripts/prompt-capability.test.mjs',
      test: 'E3: Available, " available", "available " and AVAILABLE are capability-unreported, not available',
      line: 1016,
      lineText:
        '  it(\'E3: Available, " available", "available " and AVAILABLE are capability-unreported, not available\', () => {',
      holds:
        'Available, " available", "available " and AVAILABLE are compared as exact code points and answer capability-unreported',
    },
    {
      suite: 'scripts/prompt-capability.test.mjs',
      test: 'E5: readPromptCapability called twice over the same observation answers deep-equal state words, the observation object is untouched (a frozen object is accepted), and its committed text scanned for DOM, page-global, navigator, URL, clock, network and second-record reads is clean with a throw-on-touch host context proving none of those reads is made',
      line: 1210,
      lineText:
        "  it('E5: readPromptCapability called twice over the same observation answers deep-equal state words, the observation object is untouched (a frozen object is accepted), and its committed text scanned for DOM, page-global, navigator, URL, clock, network and second-record reads is clean with a throw-on-touch host context proving none of those reads is made', () => {",
      holds:
        'the held-out E5 idempotency and purity proof: two calls over one observation answer deep-equal state words and touch no read',
    },
  ]),
  SC2: Object.freeze([
    {
      suite: 'scripts/prompt-capability-guide.test.mjs',
      test: 'exports GUIDE_STATES, PROMPT_CAPABILITY_GUIDE and GUIDE_SOURCES, executes under node type stripping and matches the parsed committed text',
      line: 906,
      lineText:
        "  it('exports GUIDE_STATES, PROMPT_CAPABILITY_GUIDE and GUIDE_SOURCES, executes under node type stripping and matches the parsed committed text', async () => {",
      holds:
        'the guide data exports GUIDE_STATES, PROMPT_CAPABILITY_GUIDE and GUIDE_SOURCES and matches its parsed committed text',
    },
    {
      suite: 'scripts/prompt-capability-guide.test.mjs',
      test: 'E6: every row carries label, step, source and capture date, and each resolves to a captured source whose statements state the printed internal page, flag name and download step',
      line: 967,
      lineText:
        "  it('E6: every row carries label, step, source and capture date, and each resolves to a captured source whose statements state the printed internal page, flag name and download step', () => {",
      holds:
        'every guide row carries its browser label, step, source URL and capture date and resolves to a captured source statement',
    },
    {
      suite: 'scripts/prompt-capability-guide.test.mjs',
      test: 'E7: no row or missing line names a page edit, an application-code change, a package install, a schematic or a file to create, and every row names the Prompt API or the on-device model and a browser-local step',
      line: 1005,
      lineText:
        "  it('E7: no row or missing line names a page edit, an application-code change, a package install, a schematic or a file to create, and every row names the Prompt API or the on-device model and a browser-local step', () => {",
      holds:
        'no row or missing line names a page edit, application-code change, package install, schematic or file to create',
    },
    {
      suite: 'scripts/prompt-capability-guide.test.mjs',
      test: 'E8: ready is the one zero-row state and a state with zero rows, a missing state key or a zero-row guide reddens naming the state and the emptiness',
      line: 1032,
      lineText:
        "  it('E8: ready is the one zero-row state and a state with zero rows, a missing state key or a zero-row guide reddens naming the state and the emptiness', () => {",
      holds:
        'ready is the one zero-row state and a zero-row state, missing key or zero-row guide reddens naming the emptiness',
    },
    {
      suite: 'scripts/prompt-capability-guide.test.mjs',
      test: 'E9: the guide rows stay in the guide own order each under their label, and no browser detection exists in the guide or the component',
      line: 1105,
      lineText:
        "  it('E9: the guide rows stay in the guide own order each under their label, and no browser detection exists in the guide or the component', () => {",
      holds:
        'a state rows render in guide order under their own labels with no browser detection anywhere in guide or component',
    },
    {
      suite: 'scripts/prompt-capability-guide.test.mjs',
      test: 'E10: internal pages, flag names and step text are exact code points with no HTML escaping, trimming, case folding or link rewriting',
      line: 1130,
      lineText:
        "  it('E10: internal pages, flag names and step text are exact code points with no HTML escaping, trimming, case folding or link rewriting', () => {",
      holds:
        'internal pages, flag names and step text are rendered as exact code points with no escaping, trimming or folding',
    },
  ]),
  SC3: Object.freeze([
    {
      suite:
        'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
      test: 'E11: with any state but ready each of the seven surfaces renders the guidance state in place of the call and makes no model call',
      line: 523,
      lineText:
        "  it('E11: with any state but ready each of the seven surfaces renders the guidance state in place of the call and makes no model call', async () => {",
      holds:
        'E11: with any non-ready capability each of the seven surfaces renders the guidance in place of the call and makes no model call',
    },
    {
      suite:
        'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
      test: 'E12: no surface renders a bare availability word, availability-reason, unavailable or signal graph destroyed with the capability absent',
      line: 556,
      lineText:
        "  it('E12: no surface renders a bare availability word, availability-reason, unavailable or signal graph destroyed with the capability absent', () => {",
      holds:
        'E12: no surface renders a bare availability word, availability-reason, unavailable or signal graph destroyed for a prompt absence',
    },
    {
      suite:
        'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
      test: 'E13: no surface, service or the prompt service reads a page global, navigator.userAgent, CDK platform or record to decide the capability',
      line: 636,
      lineText:
        "  it('E13: no surface, service or the prompt service reads a page global, navigator.userAgent, CDK platform or record to decide the capability', () => {",
      holds:
        'E13: no surface, service or prompt service reads a page global, navigator.userAgent, CDK platform or record to decide capability',
    },
    {
      suite:
        'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
      test: 'E14: no captured error, no selected component, no selected path, no slice, no finding and no explained story render no request, no guidance and no answer',
      line: 742,
      lineText:
        "  it('E14: no captured error, no selected component, no selected path, no slice, no finding and no explained story render no request, no guidance and no answer', () => {",
      holds:
        'E14: each surface in its own absence state offers no request, renders no guidance and invents no answer',
    },
    {
      suite:
        'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
      test: 'E15: a state change moves every surface between guidance and its affordance synchronously, with no timer, queue or prompt call',
      line: 794,
      lineText:
        "  it('E15: a state change moves every surface between guidance and its affordance synchronously, with no timer, queue or prompt call', () => {",
      holds:
        'E15 dismissed concurrency: a capability state change moves every surface between guidance and affordance synchronously with no timer or queue',
    },
    {
      suite: 'scripts/prompt-capability-absent.test.mjs',
      test: 'each of the seven surfaces mounts the guidance in place of its affordance, reads the capability at every request and calls the model only when ready',
      line: 410,
      lineText:
        "  it('each of the seven surfaces mounts the guidance in place of its affordance, reads the capability at every request and calls the model only when ready', (t) => {",
      holds:
        'the committed-text proof that each of the seven surfaces mounts the guidance, reads the capability at every request and calls only when ready',
    },
    {
      suite: 'scripts/prompt-capability-absent.test.mjs',
      test: 'no surface prints a bare availability word, returns silently or renders signal graph destroyed for a prompt absence',
      line: 429,
      lineText:
        "  it('no surface prints a bare availability word, returns silently or renders signal graph destroyed for a prompt absence', (t) => {",
      holds:
        'the committed-text proof that no surface prints a bare availability word, returns silently or renders signal graph destroyed',
    },
    {
      suite: 'scripts/prompt-capability-absent.test.mjs',
      test: 'no surface or service reads a page global, navigator.userAgent, CDK platform, record or URL to decide the capability',
      line: 468,
      lineText:
        "  it('no surface or service reads a page global, navigator.userAgent, CDK platform, record or URL to decide the capability', (t) => {",
      holds:
        'the committed-text proof that no surface, service or guidance component reads a page global, navigator, CDK platform, record or URL',
    },
    {
      suite: 'scripts/prompt-capability-absent.test.mjs',
      test: 'each of the seven surfaces keeps its own absence state',
      line: 497,
      lineText:
        "  it('each of the seven surfaces keeps its own absence state', (t) => {",
      holds:
        'the committed-text proof that each of the seven surfaces keeps its own absence state',
    },
    {
      suite: 'scripts/prompt-capability-absent.test.mjs',
      test: 'the guidance render and the seven surfaces carry no timer, queue, promise or new asynchronous path',
      line: 506,
      lineText:
        "  it('the guidance render and the seven surfaces carry no timer, queue, promise or new asynchronous path', (t) => {",
      holds:
        'the committed-text proof that the guidance render and seven surfaces carry no timer, queue, promise or new asynchronous path',
    },
  ]),
  SC4: Object.freeze([
    {
      suite: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
      test: 'E16: with ready none of the seven surfaces renders a guidance test id, word, label, row or URL and each renders its existing data-testid="explain" affordance',
      line: 1005,
      lineText:
        '  it(\'E16: with ready none of the seven surfaces renders a guidance test id, word, label, row or URL and each renders its existing data-testid="explain" affordance\', () => {',
      holds:
        'E16: with ready none of the seven surfaces renders a guidance test id, word, label, row or URL and each keeps its data-testid explain affordance',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
      test: 'E17 (boundary, the read is taken at the moment of the call and never latched): with a substituted capability observation answering model-downloadable and then ready a surface moves from the rendered guidance to its data-testid="explain" affordance on the next read, and ready then prompt-api-unavailable moves it back, with no reload and no restart',
      line: 1126,
      lineText:
        '  it(\'E17 (boundary, the read is taken at the moment of the call and never latched): with a substituted capability observation answering model-downloadable and then ready a surface moves from the rendered guidance to its data-testid="explain" affordance on the next read, and ready then prompt-api-unavailable moves it back, with no reload and no restart\', async () => {',
      holds:
        'E17 held-out: a substituted observation answering model-downloadable then ready moves a surface to its affordance and ready then prompt-api-unavailable moves it back',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
      test: 'E18: no model call lands on mount or render, the explicit data-testid="explain" click is the one call site, each surface sends the same fact list and question it sends today, and with ready and no answer yet neither guidance nor invented text renders',
      line: 1039,
      lineText:
        '  it(\'E18: no model call lands on mount or render, the explicit data-testid="explain" click is the one call site, each surface sends the same fact list and question it sends today, and with ready and no answer yet neither guidance nor invented text renders\', async () => {',
      holds:
        'E18: no model call lands on mount or render, the explicit data-testid explain click is the one call site and each surface sends today question',
    },
    {
      suite: 'scripts/prompt-capability-ready.test.mjs',
      test: 'each of the seven surfaces mounts the guidance only when the state is not ready and renders its data-testid="explain" affordance when ready',
      line: 750,
      lineText:
        '  it(\'each of the seven surfaces mounts the guidance only when the state is not ready and renders its data-testid="explain" affordance when ready\', (t) => {',
      holds:
        'the committed-text proof that each surface mounts the guidance only while non-ready and renders its data-testid explain affordance when ready',
    },
    {
      suite: 'scripts/prompt-capability-ready.test.mjs',
      test: 'the panel service reads the panel-local globalThis.LanguageModel afresh on every readCapability() through readPromptCapability and never latches it',
      line: 788,
      lineText:
        "  it('the panel service reads the panel-local globalThis.LanguageModel afresh on every readCapability() through readPromptCapability and never latches it', (t) => {",
      holds:
        'the committed-text proof that the panel service reads the panel-local globalThis.LanguageModel afresh through readPromptCapability and never latches it',
    },
    {
      suite: 'scripts/prompt-capability-ready.test.mjs',
      test: 'no surface calls a model on load, render or route entry: every call stands in a method bound to an explicit (click) handler',
      line: 768,
      lineText:
        "  it('no surface calls a model on load, render or route entry: every call stands in a method bound to an explicit (click) handler', (t) => {",
      holds:
        'the committed-text proof that no surface calls a model on load, render or route entry and every call stands in a click-bound method',
    },
  ]),
  SC5: Object.freeze([
    {
      suite: 'scripts/prompt-capability-unchanged.test.mjs',
      test: 'SC5/E19: the panel counts are 40 PANEL_SURFACES, 40 LOADERS keys, 10 written routes, 50 ordered paths, 204 digest rows and the copy record 31 surfaces / 213 sentences',
      line: 1117,
      lineText:
        "  it('SC5/E19: the panel counts are 40 PANEL_SURFACES, 40 LOADERS keys, 10 written routes, 50 ordered paths, 204 digest rows and the copy record 31 surfaces / 213 sentences', (t) => {",
      holds:
        'E19: the panel counts are 40 PANEL_SURFACES, 40 LOADERS keys, 10 written routes, 50 ordered paths, 204 digest rows and copy record 31 surfaces / 213 sentences',
    },
    {
      suite: 'scripts/prompt-capability-unchanged.test.mjs',
      test: 'SC5/E19: the guidance pure module, guide data and rendering component sit outside the panel-*.ts copy-surface glob and no copy record or digest carries a row for them',
      line: 1126,
      lineText:
        "  it('SC5/E19: the guidance pure module, guide data and rendering component sit outside the panel-*.ts copy-surface glob and no copy record or digest carries a row for them', (t) => {",
      holds:
        'E19: the guidance pure module, guide data and rendering component sit outside the panel-*.ts copy-surface glob with no copy record or digest row',
    },
    {
      suite: 'scripts/prompt-capability-unchanged.test.mjs',
      test: 'SC5/E21: the budget keeps 520kb/1mb and 535.44 kB, declares the M079 75.95 kB move to the 611.39 kB ceiling and measures 611,386 B inside it',
      line: 1144,
      lineText:
        "  it('SC5/E21: the budget keeps 520kb/1mb and 535.44 kB, declares the M079 75.95 kB move to the 611.39 kB ceiling and measures 611,386 B inside it', (t) => {",
      holds:
        'E21: the budget keeps 520kb/1mb and 535.44 kB, declares the M079 75.95 kB move to the 611.39 kB ceiling and measures 611,386 B inside it',
    },
    {
      suite: 'scripts/prompt-capability-unchanged.test.mjs',
      test: 'SC5/E20: the four held-out pins still hash the four explainer sources and the four pinned questions are unchanged',
      line: 1156,
      lineText:
        "  it('SC5/E20: the four held-out pins still hash the four explainer sources and the four pinned questions are unchanged', (t) => {",
      holds:
        'E20: the four held-out pins still hash the four explainer sources and the four pinned questions are unchanged',
    },
    {
      suite: 'scripts/prompt-capability-unchanged.test.mjs',
      test: 'SC5/E20: M075-M078 extension reading is untouched — manifest entries, content scripts, message types and runtime files carry no added page read or guidance step',
      line: 1164,
      lineText:
        "  it('SC5/E20: M075-M078 extension reading is untouched — manifest entries, content scripts, message types and runtime files carry no added page read or guidance step', (t) => {",
      holds:
        'E20: M075-M078 extension reading is untouched across manifest entries, content scripts, message types and runtime files',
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
      'The state boundaries are the seven observations and no others: an absent global and a global without callable availability and create both answer no-prompt-api, unavailable answers prompt-api-unavailable, downloadable answers model-downloadable, downloading answers model-downloading, available with a rejected create() answers advertised-but-failing and available alone answers ready; a mutant moving any observation to another state reddens naming the observation and both state words.',
    test: 'E1: no-prompt-api — the panel-local Prompt API is absent or carries no callable availability and create',
    citations: [
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 777,
        lineText:
          "  it('E1: no-prompt-api — the panel-local Prompt API is absent or carries no callable availability and create', () => {",
        holds:
          'the E1 test declaring the no-prompt-api boundary on the panel-local Prompt API object',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 796,
        lineText:
          "  it('E1: prompt-api-unavailable — availability() answered unavailable', () => {",
        holds:
          'the E1 test declaring prompt-api-unavailable for an unavailable availability answer',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 819,
        lineText:
          "  it('E1: model-downloadable — availability() answered downloadable', () => {",
        holds:
          'the E1 test declaring model-downloadable for a downloadable availability answer',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 837,
        lineText:
          "  it('E1: model-downloading — availability() answered downloading', () => {",
        holds:
          'the E1 test declaring model-downloading for a downloading availability answer',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 855,
        lineText:
          "  it('E1: advertised-but-failing — availability() answered available and create() rejected', () => {",
        holds:
          'the E1 test declaring advertised-but-failing for available with a rejected create()',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 878,
        lineText:
          "  it('E1: ready — availability() answered available and no failure was observed', () => {",
        holds:
          'the E1 test declaring ready for available with no observed failure',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 1372,
        lineText:
          "  it('a state mapped to another reddens naming the observation and both state words', async () => {",
        holds:
          'the named mutant moving one state to another reddens naming the observation and both state words',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 74,
        lineText: '  if (handed.globalPresent === false) {',
        holds: 'the module maps globalPresent false to no-prompt-api',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 81,
        lineText: "  if (answer === 'unavailable') {",
        holds: 'the module maps unavailable to prompt-api-unavailable',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 84,
        lineText: "  if (answer === 'downloadable') {",
        holds: 'the module maps downloadable to model-downloadable',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 87,
        lineText: "  if (answer === 'downloading') {",
        holds: 'the module maps downloading to model-downloading',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 90,
        lineText: "  if (answer === 'available') {",
        holds:
          'the module maps an available answer into the rejected-or-ready branch',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 95,
        lineText: "    return rejected ? 'advertised-but-failing' : 'ready';",
        holds:
          'the module answers advertised-but-failing when create rejected and ready otherwise',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability.test.mjs',
    ],
  },
  E2: {
    claim:
      'The empty and failing observations are named states and never ready: an empty string, unknown or any other word outside the closed four, a thrown availability answer and a rejecting create() with an Error or with a string answer capability-unreported or advertised-but-failing, and a missing, null or non-object observation answers capability-unreported with no state word invented.',
    test: 'E2: an empty string, unknown and any other text answer capability-unreported and never ready',
    citations: [
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 914,
        lineText:
          "  it('E2: an empty string, unknown and any other text answer capability-unreported and never ready', () => {",
        holds:
          'the E2 test for an empty string, unknown or other text answering capability-unreported',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 942,
        lineText:
          "  it('E2: a thrown availability answer, a rejecting create() with an Error and with a string, and a missing or null observation are named states and never ready', () => {",
        holds:
          'the E2 test for a thrown availability answer, rejecting create() and missing or null observation',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 1425,
        lineText:
          "  it('an unreported or empty answer treated as ready reddens naming the observation and the ready word', async () => {",
        holds:
          'the named mutant treating an unreported or empty answer as ready reddens naming the ready word',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 67,
        lineText: "    typeof observation !== 'object' ||",
        holds:
          'a non-object or null observation is caught at the first type guard',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 71,
        lineText: "    return 'capability-unreported';",
        holds: 'a non-object observation answers capability-unreported',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 77,
        lineText: '  if (handed.globalPresent !== true) {',
        holds: 'a globalPresent that is not true answers capability-unreported',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 97,
        lineText: "  return 'capability-unreported';",
        holds:
          'every answer outside the four words and the available branch ends capability-unreported',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability.test.mjs',
    ],
  },
  E3: {
    claim:
      'The availability answer is compared as the exact code points the browser answered with no trimming, case folding, Unicode normalisation or coercion: Available, " available", "available " and AVAILABLE are unreported answers and not available, and only the four exact lower-case words map to a state; a mutant that trims or folds the word reddens naming the answer it accepted.',
    test: 'E3: Available, " available", "available " and AVAILABLE are capability-unreported, not available',
    citations: [
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 1016,
        lineText:
          '  it(\'E3: Available, " available", "available " and AVAILABLE are capability-unreported, not available\', () => {',
        holds:
          'the E3 test declaring the four near-miss spellings capability-unreported and not available',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 1049,
        lineText:
          "  it('E3: the four exact lower-case words are the only availability answers that map to a state', () => {",
        holds:
          'the E3 test declaring the four exact lower-case words the only availability answers that map to a state',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 1474,
        lineText:
          "  it('a trimmed or case-folded availability word reddens naming the answer it accepted', async () => {",
        holds:
          'the named mutant trimming or case-folding the availability word reddens naming the answer it accepted',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 81,
        lineText: "  if (answer === 'unavailable') {",
        holds:
          'the module compares the answer with strict equality against unavailable',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 90,
        lineText: "  if (answer === 'available') {",
        holds:
          'the module compares the answer with strict equality against available',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability.test.mjs',
    ],
  },
  E4: {
    claim:
      'The answer carries one state word from the closed seven and no eighth: ready is answered for exactly the one available-without-failure observation, the module answers only the state it observed and never a guessed cause, a model generation the API does not report or a remedy word.',
    test: 'E4: every observation answers one word of the closed seven and no eighth, and ready is earned by exactly the one available-without-failure observation',
    citations: [
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 667,
        lineText:
          "  it('E4: the module can answer only the closed seven words, reads only the four availability words, and names no generation, cause or remedy', () => {",
        holds:
          'the E4 test holding the module to the closed seven words, the four availability words and no generation, cause or remedy',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 713,
        lineText:
          "  it('E4: every observation answers one word of the closed seven and no eighth, and ready is earned by exactly the one available-without-failure observation', () => {",
        holds:
          'the E4 test over an exhaustive grid proving ready is earned by exactly one observation',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 32,
        lineText: 'export const PROMPT_CAPABILITY_STATES = [',
        holds: 'the closed seven state table is declared in C3 order',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 40,
        lineText: '] as const;',
        holds: 'the state table closes after exactly seven words',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 95,
        lineText: "    return rejected ? 'advertised-but-failing' : 'ready';",
        holds:
          'ready is returned only in the available branch when create did not reject',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 97,
        lineText: "  return 'capability-unreported';",
        holds: 'the fallback answer is capability-unreported and never ready',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability.test.mjs',
    ],
  },
  E5: {
    claim:
      'Evaluating the pure module twice over the same observation answers deep-equal state words, the module writes nothing into the observation object it is handed, and its committed text is scanned for DOM, page-global, navigator, URL, clock, network and second-record reads with a throw-on-touch host context proving none is made.',
    test: 'E5: readPromptCapability called twice over the same observation answers deep-equal state words, the observation object is untouched (a frozen object is accepted), and its committed text scanned for DOM, page-global, navigator, URL, clock, network and second-record reads is clean with a throw-on-touch host context proving none of those reads is made',
    citations: [
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 1210,
        lineText:
          "  it('E5: readPromptCapability called twice over the same observation answers deep-equal state words, the observation object is untouched (a frozen object is accepted), and its committed text scanned for DOM, page-global, navigator, URL, clock, network and second-record reads is clean with a throw-on-touch host context proving none of those reads is made', () => {",
        holds:
          'the held-out E5 test declaring the two-call deep-equal and purity proof',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 1322,
        lineText:
          "  it('E5: the throw-on-touch host context refuses every host token and answers identically to the bare realm', () => {",
        holds:
          'the E5 test running the module in a throw-on-touch host context against the bare realm',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 1070,
        lineText:
          "  it('AC3: the committed module text passes the purity scan with comments and string literals handled so a quotation is not a read', () => {",
        holds:
          'the purity scan over the committed module text with comments and literals handled',
      },
      {
        file: 'scripts/prompt-capability.test.mjs',
        line: 1663,
        lineText:
          "  it('every real file this suite read is byte-identical by sha256 at the end of the run', () => {",
        holds: 'the final read-only pin hashing every real file the suite read',
      },
      {
        file: 'src/panel/prompt-capability.ts',
        line: 63,
        lineText: 'export function readPromptCapability(',
        holds:
          'readPromptCapability is the one pure entry point the idempotency proof calls',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability.test.mjs',
    ],
  },
  E6: {
    claim:
      'Every guidance row carries its browser label, its step text, the source URL that states the step and the capture date of that URL; a row missing its URL or date, a URL with no capture or a step no cited source states reddens naming the row and the field it lacks.',
    test: 'E6: every row carries label, step, source and capture date, and each resolves to a captured source whose statements state the printed internal page, flag name and download step',
    citations: [
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 967,
        lineText:
          "  it('E6: every row carries label, step, source and capture date, and each resolves to a captured source whose statements state the printed internal page, flag name and download step', () => {",
        holds:
          'the E6 test declaring every row carries label, step, source and capture date and resolves a captured source statement',
      },
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 1410,
        lineText:
          "  it('an invented internal page or flag name the capture does not state reddens naming the token and row', () => {",
        holds:
          'the named mutant inventing an internal page or flag name reddens naming the token and row',
      },
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 1503,
        lineText:
          "  it('a dropped label, source URL or capture date reddens naming the row and the field it lacks', () => {",
        holds:
          'the named mutant dropping a label, source URL or capture date reddens naming the row and field',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 23,
        lineText: 'export type PromptCapabilityGuideRow = {',
        holds:
          'PromptCapabilityGuideRow is declared with label, step, source and captured fields',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 26,
        lineText: '  readonly source: string;',
        holds: 'each guide row declares its cited source URL field',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 27,
        lineText: '  readonly captured: string;',
        holds: 'each guide row declares its capture date field',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 193,
        lineText: 'export const GUIDE_SOURCES = [',
        holds:
          'GUIDE_SOURCES records the captured sources with url, status, captured and statements',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 204,
        lineText:
          "    url: 'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',",
        holds:
          'the Edge source URL is the captured Microsoft Learn prompt-api page',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 209,
        lineText:
          "      'the enable steps (`edge://flags`, search `Prompt API`, select `Enabled`, restart Edge)',",
        holds:
          'the captured Edge statements state the enable steps the rows print',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability-guide.test.mjs',
    ],
  },
  E7: {
    claim:
      "The remedy stays inside the capability: every row names the Prompt API or the on-device model and a browser-local step such as a flag, internal page, download or restart, and a row naming a page edit, an edit to the inspected application's code, a dependency or package to install, a schematic or a file to create reddens naming the string it added.",
    test: 'E7: no row or missing line names a page edit, an application-code change, a package install, a schematic or a file to create, and every row names the Prompt API or the on-device model and a browser-local step',
    citations: [
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 1005,
        lineText:
          "  it('E7: no row or missing line names a page edit, an application-code change, a package install, a schematic or a file to create, and every row names the Prompt API or the on-device model and a browser-local step', () => {",
        holds:
          'the E7 test refusing a page edit, application-code change, package install, schematic or file to create',
      },
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 1335,
        lineText:
          "  it('a row naming a page edit, an application-code change, a package install, a schematic or a file to create reddens naming the string and row it added', () => {",
        holds:
          'the named page-edit mutant reddens naming the string and row it added',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 55,
        lineText: 'export const PROMPT_CAPABILITY_GUIDE = {',
        holds:
          'PROMPT_CAPABILITY_GUIDE carries the cited missing line and rows per guidance state',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 114,
        lineText:
          "        step: 'The Prompt API model downloads on the first call.',",
        holds:
          'the downloadable row states the model downloads on the first call and names the Prompt API',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 62,
        lineText:
          "        step: 'Open edge://flags, search Prompt API, select Enabled, then restart Edge.',",
        holds:
          'the no-prompt-api row states a browser-local edge://flags enable step naming the Prompt API',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability-guide.test.mjs',
    ],
  },
  E8: {
    claim:
      'A guidance state with zero rows, a guide file carrying zero rows or a state key with no entry reddens naming the state and the emptiness instead of passing on nothing; ready is the one state with zero rows and is kept out of GUIDE_STATES rather than counted as a guidance state.',
    test: 'E8: ready is the one zero-row state and a state with zero rows, a missing state key or a zero-row guide reddens naming the state and the emptiness',
    citations: [
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 1032,
        lineText:
          "  it('E8: ready is the one zero-row state and a state with zero rows, a missing state key or a zero-row guide reddens naming the state and the emptiness', () => {",
        holds:
          'the E8 test proving ready is the one zero-row state and emptiness reddens naming the state',
      },
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 906,
        lineText:
          "  it('exports GUIDE_STATES, PROMPT_CAPABILITY_GUIDE and GUIDE_SOURCES, executes under node type stripping and matches the parsed committed text', async () => {",
        holds:
          'the guide test checking GUIDE_STATES, PROMPT_CAPABILITY_GUIDE and GUIDE_SOURCES against parsed text',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 45,
        lineText: 'export const GUIDE_STATES = [',
        holds:
          'GUIDE_STATES enumerates the six guidance states and omits ready',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 52,
        lineText: '] as const;',
        holds:
          'GUIDE_STATES closes after the guidance states with ready excluded',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 55,
        lineText: 'export const PROMPT_CAPABILITY_GUIDE = {',
        holds:
          'PROMPT_CAPABILITY_GUIDE carries an entry for each guidance state and none for ready',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 52,
        lineText: "      if (state === 'ready') {",
        holds:
          'the component returns before looking up a guide entry when the state is ready',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 55,
        lineText: '      return PROMPT_CAPABILITY_GUIDE[state] ?? null;',
        holds: 'the component looks up the guide entry for a non-ready state',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability-guide.test.mjs',
    ],
  },
  E9: {
    claim:
      "A state's rows render in the guide's own order each under its own browser label: a state carrying both Chrome and Edge rows renders both in the guide's order with neither sorted, merged, deduplicated nor chosen by a browser test.",
    test: 'E9: the guide rows stay in the guide own order each under their label, and no browser detection exists in the guide or the component',
    citations: [
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 1105,
        lineText:
          "  it('E9: the guide rows stay in the guide own order each under their label, and no browser detection exists in the guide or the component', () => {",
        holds:
          'the E9 test holding rows to the guide own order and labels with no browser detection',
      },
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 1454,
        lineText:
          "  it('rows reordered, merged or deduplicated redden naming the state and the row it moved', () => {",
        holds:
          'the named mutant reordering, merging or deduplicating rows reddens naming the state and row moved',
      },
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 1638,
        lineText:
          "  it('a browser detection token added to the guide or the component reddens naming the file and the token, while a quotation in a comment or literal stays a citation', () => {",
        holds:
          'the browser-detection mutant reddens naming the file and token added',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 45,
        lineText: 'export const GUIDE_STATES = [',
        holds: 'GUIDE_STATES preserves the capability module order',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 114,
        lineText:
          "        step: 'The Prompt API model downloads on the first call.',",
        holds:
          'the downloadable state lists its Edge download row first in guide order',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 121,
        lineText:
          "        step: 'The Prompt API model is downloaded separately the first time an origin uses the API.',",
        holds:
          'the downloadable state lists its Chrome download row after the Edge row',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 132,
        lineText:
          "        step: 'The Prompt API model is downloaded separately the first time an origin uses the API; keep the origin open until that first download finishes.',",
        holds:
          'the downloading state lists its Chrome row first in guide order',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 138,
        lineText:
          "        step: 'The Prompt API model downloads on the first call; wait for that first download to finish.',",
        holds: 'the downloading state lists its Edge row after the Chrome row',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 30,
        lineText:
          '            <span data-testid="capability-guidance-label">{{ row.label }}</span>',
        holds: 'the component renders each row browser label verbatim',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 31,
        lineText:
          '            <span data-testid="capability-guidance-step">{{ row.step }}</span>',
        holds:
          'the component renders each row step verbatim in the guide order',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability-guide.test.mjs',
    ],
  },
  E10: {
    claim:
      'Internal pages, flag names and step text are rendered as the guide carries them — edge://flags, edge://on-device-internals and the flag name Prompt API stay verbatim as code points with no HTML escaping, trimming, case folding or link rewriting, so a scheme an HTML renderer would mangle stays the text the guide carries.',
    test: 'E10: internal pages, flag names and step text are exact code points with no HTML escaping, trimming, case folding or link rewriting',
    citations: [
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 1130,
        lineText:
          "  it('E10: internal pages, flag names and step text are exact code points with no HTML escaping, trimming, case folding or link rewriting', () => {",
        holds:
          'the E10 test holding internal pages, flag names and step text to exact code points',
      },
      {
        file: 'scripts/prompt-capability-guide.test.mjs',
        line: 1580,
        lineText:
          "  it('a trimmed, case-folded or HTML-interpreted word reddens naming the row and the string it moved', () => {",
        holds:
          'the named mutant trimming, case-folding or HTML-interpreting a word reddens naming the string it moved',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 62,
        lineText:
          "        step: 'Open edge://flags, search Prompt API, select Enabled, then restart Edge.',",
        holds: 'the edge://flags step is carried as a verbatim string',
      },
      {
        file: 'src/panel/prompt-capability-guide.ts',
        line: 69,
        lineText:
          "        step: 'Open edge://on-device-internals to check the device performance class for the Prompt API.',",
        holds:
          'the edge://on-device-internals step is carried as a verbatim string',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 27,
        lineText:
          '        <p data-testid="capability-guidance-missing">{{ entry.missing }}</p>',
        holds: 'the component interpolates the missing line as text',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 31,
        lineText:
          '            <span data-testid="capability-guidance-step">{{ row.step }}</span>',
        holds:
          'the component interpolates the row step as text with no HTML interpretation',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 32,
        lineText:
          '            <span data-testid="capability-guidance-source">{{',
        holds: 'the component interpolates the source URL as text',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability-guide.test.mjs',
    ],
  },
  E11: {
    claim:
      'The absent boundary holds on all seven surfaces: with any non-ready observation the guidance renders in place of the call, the request affordance is not offered as usable, and no explainFacts, explainVersion, explain, create or session call is made; a mutant calling the model anyway reddens naming the call it made.',
    test: 'E11: with any state but ready each of the seven surfaces renders the guidance state in place of the call and makes no model call',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 523,
        lineText:
          "  it('E11: with any state but ready each of the seven surfaces renders the guidance state in place of the call and makes no model call', async () => {",
        holds:
          'the E11 spec test proving each of the seven surfaces renders guidance in place of the call and makes no model call',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 901,
        lineText:
          "  it('a mutant that calls the model before the capability guard reddens naming the call and the surface', () => {",
        holds:
          'the named mutant calling the model before the capability guard reddens naming the call and surface',
      },
      {
        file: 'scripts/prompt-capability-absent.test.mjs',
        line: 410,
        lineText:
          "  it('each of the seven surfaces mounts the guidance in place of its affordance, reads the capability at every request and calls the model only when ready', (t) => {",
        holds:
          'the committed-text proof that each surface mounts the guidance, reads the capability at every request and calls only when ready',
      },
      {
        file: 'scripts/prompt-capability-absent.test.mjs',
        line: 526,
        lineText:
          "  it('a model call before the capability guard reddens naming the call and the surface', (t) => {",
        holds:
          'the committed-text mutant calling the model before the capability guard reddens naming the call and surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
        line: 35,
        lineText: "          @if (prompt.capability() === 'ready') {",
        holds:
          'error-explainer guards its explain affordance behind prompt.capability() === ready',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
        line: 38,
        lineText:
          '            <app-prompt-capability-guidance [state]="prompt.capability()" />',
        holds:
          'error-explainer mounts the guidance component in the @else branch',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
        line: 72,
        lineText: "    if (capability !== 'ready') return;",
        holds:
          'error-explainer returns unless the capability read answers ready before any model call',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
        line: 62,
        lineText: "      @if (prompt.capability() === 'ready') {",
        holds:
          'n3-di-doctor guards its explain affordance behind prompt.capability() === ready',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
        line: 65,
        lineText:
          '        <app-prompt-capability-guidance [state]="prompt.capability()" />',
        holds: 'n3-di-doctor mounts the guidance component in the @else branch',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
        line: 110,
        lineText: '    const capability = await this.prompt.readCapability();',
        holds: 'n3-di-doctor reads the capability at its request path',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 118,
        lineText: "        @if (prompt.capability() === 'ready') {",
        holds:
          'story-explain guards its explain affordance behind prompt.capability() === ready',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 121,
        lineText:
          '          <app-prompt-capability-guidance [state]="prompt.capability()" />',
        holds:
          'story-explain mounts the guidance component in the @else branch',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 183,
        lineText: '    const capability = await this.prompt.readCapability();',
        holds: 'story-explain reads the capability at its request path',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/interop.service.ts',
        line: 367,
        lineText: '    const capability = await this.prompt.readCapability();',
        holds: 'the interop service reads the capability at its request path',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/interop.service.ts',
        line: 368,
        lineText: "    if (capability !== 'ready') {",
        holds:
          'the interop service returns before any explainFacts call when the capability is not ready',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/stale-view.service.ts',
        line: 86,
        lineText: '    const capability = await this.prompt.readCapability();',
        holds:
          'the stale-view service reads the capability at its request path',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/stale-view.service.ts',
        line: 87,
        lineText: "    if (capability !== 'ready') {",
        holds:
          'the stale-view service returns before any explainFacts call when the capability is not ready',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/prompt-capability-absent.test.mjs',
    ],
  },
  E12: {
    claim:
      'The three wrong answers are gone and the kept word stays: no surface renders signal graph destroyed for a prompt absence, no surface returns silently without guidance, no surface prints a bare Prompt API: word without guidance, and story-explain keeps its no-language-model state word verbatim beside the guidance.',
    test: 'E12: no surface renders a bare availability word, availability-reason, unavailable or signal graph destroyed with the capability absent',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 556,
        lineText:
          "  it('E12: no surface renders a bare availability word, availability-reason, unavailable or signal graph destroyed with the capability absent', () => {",
        holds:
          'the E12 spec test refusing a bare availability word, availability-reason, unavailable or signal graph destroyed',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 576,
        lineText:
          "  it('E12: the committed surfaces carry no silent return, no bare availability line and no signal graph destroyed cause', () => {",
        holds:
          'the E12 spec test holding the committed surfaces to no silent return, bare availability line or signal graph destroyed cause',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 608,
        lineText:
          "  it('E12: story-explain keeps no-language-model verbatim beside the guidance and invents no answer', () => {",
        holds:
          'the E12 spec test proving story-explain keeps no-language-model verbatim beside the guidance',
      },
      {
        file: 'scripts/prompt-capability-absent.test.mjs',
        line: 429,
        lineText:
          "  it('no surface prints a bare availability word, returns silently or renders signal graph destroyed for a prompt absence', (t) => {",
        holds:
          'the committed-text proof that no surface prints a bare availability word, returns silently or renders signal graph destroyed',
      },
      {
        file: 'scripts/prompt-capability-absent.test.mjs',
        line: 438,
        lineText:
          "  it('story-explain keeps its no-language-model state word verbatim with the guidance beside it', (t) => {",
        holds:
          'the committed-text proof that story-explain keeps no-language-model verbatim with the guidance beside it',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 161,
        lineText: '          ? NO_LANGUAGE_MODEL',
        holds:
          'story-explain answers the no-language-model state word when the capability is not ready',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 185,
        lineText: '      this.requestNotice.set(NO_LANGUAGE_MODEL);',
        holds:
          'story-explain sets NO_LANGUAGE_MODEL on a non-ready capability read',
      },
      {
        file: 'src/panel/story-explain-view.ts',
        line: 65,
        lineText: "export const NO_LANGUAGE_MODEL = 'no-language-model';",
        holds:
          'the pure view enumerates no-language-model as the kept state word',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/prompt-capability-absent.test.mjs',
    ],
  },
  E13: {
    claim:
      "The observation is the panel's own LanguageModel and nothing adjacent: no inspected-page LanguageModel, page global, URL, record or navigator read decides the capability, and a page that lacks the API while the panel has it renders no guidance.",
    test: 'E13: no surface, service or the prompt service reads a page global, navigator.userAgent, CDK platform or record to decide the capability',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 636,
        lineText:
          "  it('E13: no surface, service or the prompt service reads a page global, navigator.userAgent, CDK platform or record to decide the capability', () => {",
        holds:
          'the E13 spec test refusing a page global, navigator.userAgent, CDK platform or record read',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 672,
        lineText:
          "  it('E13: the panel service observes only globalThis.LanguageModel afresh on each read, never a page value or a user agent', async () => {",
        holds:
          'the E13 spec test proving the panel service observes only globalThis.LanguageModel afresh on each read',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 721,
        lineText:
          "  it('E13: a surface renders the substituted capability state and ignores a panel global that answers otherwise', () => {",
        holds:
          'the E13 spec test proving a surface renders the substituted state and ignores a panel global answering otherwise',
      },
      {
        file: 'scripts/prompt-capability-absent.test.mjs',
        line: 468,
        lineText:
          "  it('no surface or service reads a page global, navigator.userAgent, CDK platform, record or URL to decide the capability', (t) => {",
        holds:
          'the committed-text proof that no surface or service reads a page global, navigator.userAgent, CDK platform, record or URL',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 42,
        lineText: 'function languageModel(): LanguageModelApi | undefined {',
        holds: 'languageModel is the one panel-local reader function',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 43,
        lineText:
          '  return (globalThis as { LanguageModel?: LanguageModelApi }).LanguageModel;',
        holds: 'the panel reads globalThis.LanguageModel and no page global',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 72,
        lineText: '    const lm = languageModel();',
        holds:
          'readCapability reads the panel-local languageModel on every call',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 82,
        lineText: '        availability = await lm.availability();',
        holds:
          'readCapability awaits availability from that panel-local object',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/prompt-capability-absent.test.mjs',
    ],
  },
  E14: {
    claim:
      'A surface with nothing to explain — no selected path, no slice, no finding, no explained story — offers no request, makes no call and renders no invented answer; the guidance is not rendered as a substitute for a missing finding, and a prompt-absent surface with no finding names its own absence.',
    test: 'E14: no captured error, no selected component, no selected path, no slice, no finding and no explained story render no request, no guidance and no answer',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 742,
        lineText:
          "  it('E14: no captured error, no selected component, no selected path, no slice, no finding and no explained story render no request, no guidance and no answer', () => {",
        holds:
          'the E14 spec test proving each surface absence state renders no request, no guidance and no answer',
      },
      {
        file: 'scripts/prompt-capability-absent.test.mjs',
        line: 497,
        lineText:
          "  it('each of the seven surfaces keeps its own absence state', (t) => {",
        holds:
          'the committed-text proof that each of the seven surfaces keeps its own absence state',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 177,
        lineText: '    if (!this.canRequest()) return;',
        holds: 'story-explain returns before any call when it cannot request',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 163,
        lineText: '      if (state === null) return null;',
        holds:
          'story-explain renders nothing for a state with no surface answer',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/prompt-capability-absent.test.mjs',
    ],
  },
  E15: {
    claim:
      'The guidance is a synchronous function of the capability signal and the request path already refuses a second session while a check or a request is running; this milestone adds no timer, no queue and no new asynchronous path, so there is no interleaving for a new guard to close.',
    test: 'E15: a state change moves every surface between guidance and its affordance synchronously, with no timer, queue or prompt call',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 794,
        lineText:
          "  it('E15: a state change moves every surface between guidance and its affordance synchronously, with no timer, queue or prompt call', () => {",
        holds:
          'the E15 spec test proving a state change moves every surface synchronously with no timer, queue or prompt call',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts',
        line: 814,
        lineText:
          "  it('E15: the guidance component and the seven surfaces carry no timer, queue, promise or automatic path; working() still refuses a second session', () => {",
        holds:
          'the E15 spec test proving the guidance component and surfaces carry no timer, queue, promise or automatic path',
      },
      {
        file: 'scripts/prompt-capability-absent.test.mjs',
        line: 506,
        lineText:
          "  it('the guidance render and the seven surfaces carry no timer, queue, promise or new asynchronous path', (t) => {",
        holds:
          'the committed-text proof that the guidance render and surfaces carry no timer, queue, promise or new asynchronous path',
      },
      {
        file: 'scripts/prompt-capability-absent.test.mjs',
        line: 661,
        lineText:
          "  it('a timer added to the guidance render reddens naming the timer and the file', (t) => {",
        holds: 'the named timer mutant reddens naming the timer and the file',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 49,
        lineText:
          '  protected readonly guidance = computed<PromptCapabilityGuideEntry | null>(',
        holds:
          'the guidance render is one synchronous computed over the state input',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 52,
        lineText: "      if (state === 'ready') {",
        holds: 'the computed answers null for ready synchronously',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 58,
        lineText: '  readonly working = computed(',
        holds:
          'working is the computed guard that refuses a second session while a check or request runs',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 59,
        lineText:
          "    () => this.status() === 'working' || this.status() === 'checking',",
        holds: 'working covers working and checking statuses',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/prompt-capability-absent.test.mjs',
    ],
  },
  E16: {
    claim:
      'With a ready observation none of the seven surfaces renders a guidance word, label, row or URL and each renders its existing data-testid explain affordance; the guidance component renders nothing for ready, and a mutant rendering the guidance beside the affordance reddens naming what it rendered.',
    test: 'E16: with ready none of the seven surfaces renders a guidance test id, word, label, row or URL and each renders its existing data-testid="explain" affordance',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
        line: 1005,
        lineText:
          '  it(\'E16: with ready none of the seven surfaces renders a guidance test id, word, label, row or URL and each renders its existing data-testid="explain" affordance\', () => {',
        holds:
          'the E16 spec test proving no guidance renders with ready and each surface renders its data-testid explain affordance',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
        line: 1023,
        lineText:
          "  it('E16: the guidance component renders nothing at all for ready', () => {",
        holds:
          'the E16 spec test proving the guidance component renders nothing at all for ready',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
        line: 1178,
        lineText:
          "  it('each surface mounts the one guidance component in the @else of its ready guard, never beside its affordance', () => {",
        holds:
          'the spec test proving each surface mounts the one guidance component only in the @else of its ready guard',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
        line: 1191,
        lineText:
          "  it('a mutant rendering the guidance beside the affordance reddens naming both on every surface', () => {",
        holds:
          'the named mutant rendering the guidance beside the affordance reddens naming both on every surface',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 750,
        lineText:
          '  it(\'each of the seven surfaces mounts the guidance only when the state is not ready and renders its data-testid="explain" affordance when ready\', (t) => {',
        holds:
          'the committed-text proof that each surface mounts the guidance only when non-ready and renders its affordance when ready',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 759,
        lineText:
          "  it('the guidance component renders nothing at all for ready: no guide entry, no guidance state and a null computed', (t) => {",
        holds:
          'the committed-text proof that the guidance component renders nothing at all for ready',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 52,
        lineText: "      if (state === 'ready') {",
        holds: 'the component checks for ready before any guide lookup',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
        line: 53,
        lineText: '        return null;',
        holds: 'the component returns null for ready so nothing renders',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
        line: 35,
        lineText: "          @if (prompt.capability() === 'ready') {",
        holds:
          'error-explainer renders its affordance only under the ready guard',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
        line: 36,
        lineText:
          '            <button (click)="explain(e)" data-testid="explain">Explain</button>',
        holds:
          'error-explainer renders the data-testid explain button inside the ready branch',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
        line: 62,
        lineText: "      @if (prompt.capability() === 'ready') {",
        holds: 'n3-di-doctor renders its affordance only under the ready guard',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
        line: 63,
        lineText:
          '        <button (click)="explain()" data-testid="explain">Explain</button>',
        holds:
          'n3-di-doctor renders data-testid explain inside the ready branch',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 118,
        lineText: "        @if (prompt.capability() === 'ready') {",
        holds:
          'story-explain renders its affordance only under the ready guard',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        line: 119,
        lineText:
          '          <button (click)="explain()" data-testid="explain">Explain</button>',
        holds:
          'story-explain renders data-testid explain inside the ready branch',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/prompt-capability-ready.test.mjs',
    ],
  },
  E17: {
    claim:
      'The read happens at the moment of the call and is never latched: an observation sequence model-downloadable then ready moves a surface from the guidance to its affordance on the next read and ready then prompt-api-unavailable moves it back, with no reload and no restart; a mutant reading once at startup, construction or module load reddens naming the latched word it kept.',
    test: 'E17 (boundary, the read is taken at the moment of the call and never latched): with a substituted capability observation answering model-downloadable and then ready a surface moves from the rendered guidance to its data-testid="explain" affordance on the next read, and ready then prompt-api-unavailable moves it back, with no reload and no restart',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
        line: 1126,
        lineText:
          '  it(\'E17 (boundary, the read is taken at the moment of the call and never latched): with a substituted capability observation answering model-downloadable and then ready a surface moves from the rendered guidance to its data-testid="explain" affordance on the next read, and ready then prompt-api-unavailable moves it back, with no reload and no restart\', async () => {',
        holds:
          'the held-out E17 spec test proving a surface moves from guidance to affordance and back on the next read',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
        line: 1216,
        lineText:
          "  it('a mutant stand-in latching the first capability answer reddens naming the latched word it kept and the state it answered', async () => {",
        holds:
          'the named mutant stand-in latching the first capability answer reddens naming the latched word and state',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
        line: 941,
        lineText: '  const answered = await prompt.readCapability();',
        holds:
          'the E17 live read helper calls readCapability at the moment of the next read',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 788,
        lineText:
          "  it('the panel service reads the panel-local globalThis.LanguageModel afresh on every readCapability() through readPromptCapability and never latches it', (t) => {",
        holds:
          'the committed-text proof that the panel service reads the capability afresh on every readCapability through readPromptCapability and never latches it',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 795,
        lineText:
          "  it('each surface reads readCapability() at the moment of its request, inside a click-reached method, and never stores a first answer', (t) => {",
        holds:
          'the committed-text proof that each surface reads readCapability at its request and never stores a first answer',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 953,
        lineText:
          "  it('a mutant service reading the capability once and keeping that answer reddens naming the latch and the latched word', (t) => {",
        holds:
          'the named mutant service latching one answer reddens naming the latch and the latched word',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 988,
        lineText:
          "  it('a mutant service reading the capability at module load reddens naming the module load read', (t) => {",
        holds:
          'the named mutant service reading at module load reddens naming the module load read',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 1011,
        lineText:
          "  it('a mutant surface reading the capability once at class construction reddens naming the latch and the surface on every surface', (t) => {",
        holds:
          'the named mutant surface reading at class construction reddens naming the latch and surface',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 53,
        lineText:
          "  readonly capability = signal<PromptCapabilityState>('capability-unreported');",
        holds:
          'the capability signal is initialised to capability-unreported and is not latched',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 71,
        lineText: '  async readCapability(): Promise<PromptCapabilityState> {',
        holds:
          'readCapability is the method that observes the panel-local capability afresh',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 88,
        lineText: '    const capability = readPromptCapability({',
        holds:
          'readCapability hands the fresh observation to readPromptCapability',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 93,
        lineText: '    this.capability.set(capability);',
        holds: 'readCapability sets the capability signal on every read',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/prompt-capability-ready.test.mjs',
    ],
  },
  E18: {
    claim:
      "The request path is exactly today's: the explicit data-testid explain click is the only call site on each of the seven surfaces, the question each surface sends is unchanged including the four held-out pinned questions, no call lands on load, render or route entry, and with ready and no answer yet no text is invented; a mutant calling without the click or changing a question reddens naming it.",
    test: 'E18: no model call lands on mount or render, the explicit data-testid="explain" click is the one call site, each surface sends the same fact list and question it sends today, and with ready and no answer yet neither guidance nor invented text renders',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
        line: 1039,
        lineText:
          '  it(\'E18: no model call lands on mount or render, the explicit data-testid="explain" click is the one call site, each surface sends the same fact list and question it sends today, and with ready and no answer yet neither guidance nor invented text renders\', async () => {',
        holds:
          'the E18 spec test proving no model call lands on mount or render and the explicit click is the one call site',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts',
        line: 1105,
        lineText:
          "  it('E18: the question each surface sends is the one it ships today, including the four held-out pinned questions whole', () => {",
        holds:
          'the E18 spec test proving each surface sends the question it ships today including the four held-out pinned questions',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 768,
        lineText:
          "  it('no surface calls a model on load, render or route entry: every call stands in a method bound to an explicit (click) handler', (t) => {",
        holds:
          'the committed-text proof that no surface calls a model on load, render or route entry and every call stands in a click-bound method',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 777,
        lineText:
          "  it('each surface keeps the question-building source it sends today', (t) => {",
        holds:
          'the committed-text proof that each surface keeps the question-building source it sends today',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 806,
        lineText:
          "  it('a mutant rendering the guidance beside the affordance reddens naming both the guidance and the affordance on every surface', (t) => {",
        holds:
          'the named mutant rendering the guidance beside the affordance reddens naming both on every surface',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 842,
        lineText:
          "  it('a mutant calling the model without the explicit click reddens naming the call and the surface on every surface', (t) => {",
        holds:
          'the named mutant calling the model without the explicit click reddens naming the call and surface',
      },
      {
        file: 'scripts/prompt-capability-ready.test.mjs',
        line: 873,
        lineText:
          "  it('a mutant changing a surface question reddens naming the surface and the changed question token on every surface', (t) => {",
        holds:
          'the named mutant changing a surface question reddens naming the surface and changed token',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 79,
        lineText: 'const PINS = {',
        holds: 'PINS is the held-out table hashing the four explainer sources',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 593,
        lineText: 'const N1_QUESTION = [',
        holds:
          'N1_QUESTION pins the question the n1-update-cause surface sends',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 602,
        lineText: 'const N2_QUESTION = [',
        holds:
          'N2_QUESTION pins the question the n2-signal-provenance surface sends',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 613,
        lineText: 'const N3_QUESTION = [',
        holds: 'N3_QUESTION pins the question the n3-di-doctor surface sends',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 722,
        lineText: '  const ERROR_QUESTION = [',
        holds:
          'ERROR_QUESTION pins the question the error-explainer surface sends',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
        line: 71,
        lineText: '  async readCapability(): Promise<PromptCapabilityState> {',
        holds:
          'readCapability is the only capability read and the call still goes through runPrompt',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'npx nx run angular-ai-devtools:test',
      'node --test scripts/prompt-capability-ready.test.mjs',
      'node --test tests/held-out/fixture-explainers-unchanged.test.mjs',
    ],
  },
  E19: {
    claim:
      "The panel's counts stay exactly where they are: PANEL_SURFACES 40, LOADERS 40, written routes 10, orderedPaths 50, digest rows 204 and the copy record 31 surfaces and 213 sentences, because the guidance sits outside the panel-*.ts glob and adds no route, surface, loader key or digest row; a mutant adding any one reddens naming the count it moved.",
    test: 'SC5/E19: the panel counts are 40 PANEL_SURFACES, 40 LOADERS keys, 10 written routes, 50 ordered paths, 204 digest rows and the copy record 31 surfaces / 213 sentences',
    citations: [
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1117,
        lineText:
          "  it('SC5/E19: the panel counts are 40 PANEL_SURFACES, 40 LOADERS keys, 10 written routes, 50 ordered paths, 204 digest rows and the copy record 31 surfaces / 213 sentences', (t) => {",
        holds:
          'the E19 test reading the panel counts 40, 40, 10, 50, 204 and the copy record 31 surfaces / 213 sentences',
      },
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1126,
        lineText:
          "  it('SC5/E19: the guidance pure module, guide data and rendering component sit outside the panel-*.ts copy-surface glob and no copy record or digest carries a row for them', (t) => {",
        holds:
          'the E19 test proving the guidance files sit outside the panel-*.ts copy-surface glob',
      },
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1208,
        lineText:
          "  it('E19: a mutant adding one surface name, one written route, one loader key or one digest row reddens naming the count it moved', (t) => {",
        holds:
          'the named mutant adding a surface, route, loader key or digest row reddens naming the count it moved',
      },
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1277,
        lineText:
          "  it('E19: a guidance file renamed into the panel-*.ts glob or named as a copy surface reddens naming the file and the copy-record count it would move', (t) => {",
        holds:
          'the named mutant renaming a guidance file into the glob reddens naming the file and count it would move',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 18,
        lineText: 'const PANEL_SURFACES = [',
        holds: 'PANEL_SURFACES is declared in the route table',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/app.routes.ts',
        line: 114,
        lineText: "  { path: '', component: N1UpdateCauseComponent },",
        holds:
          'the first written path literal in appRoutes is one of the ten routes',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-demo.ts',
        line: 35,
        lineText: 'const LOADERS: Record<',
        holds: 'LOADERS is declared as the loader map',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 19,
        lineText: '    "panelSurfaces": 40,',
        holds: 'the M061 counts block records panelSurfaces 40',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 21,
        lineText: '    "loaderKeys": 40,',
        holds: 'the M061 counts block records loaderKeys 40',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 23,
        lineText: '    "orderedPaths": 50,',
        holds: 'the M061 counts block records orderedPaths 50',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 25,
        lineText: '    "digestRows": 204,',
        holds: 'the M061 counts block records digestRows 204',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 30,
        lineText: '    "copyRecordSurfaces": 31,',
        holds: 'the M061 counts block records copyRecordSurfaces 31',
      },
      {
        file: 'research/raw/m061-surface.json',
        line: 32,
        lineText: '    "copyRecordSentencesCompared": 213,',
        holds: 'the M061 counts block records copyRecordSentencesCompared 213',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability-unchanged.test.mjs',
    ],
  },
  E20: {
    claim:
      "The four held-out pins that hash the explainer sources are re-baselined in the same landing that changes those four sources, the four pinned questions stay whole and the pin's own mutants still redden; M075-M078's extension reading is untouched — no page read, page global, content script, manifest entry or message type is added — and a mutant changing a pinned question or editing an extension file reddens naming it.",
    test: 'SC5/E20: the four held-out pins still hash the four explainer sources and the four pinned questions are unchanged',
    citations: [
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1156,
        lineText:
          "  it('SC5/E20: the four held-out pins still hash the four explainer sources and the four pinned questions are unchanged', (t) => {",
        holds:
          'the E20 test proving the four held-out pins still hash the four sources and the four questions are unchanged',
      },
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1164,
        lineText:
          "  it('SC5/E20: M075-M078 extension reading is untouched — manifest entries, content scripts, message types and runtime files carry no added page read or guidance step', (t) => {",
        holds:
          'the E20 test proving the M075-M078 extension reading is untouched across manifest, message types and runtime files',
      },
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1172,
        lineText:
          "  it('SC5/E20: no M079 suite test title or assertion claims a DevTools-panel drive or a real model answer', (t) => {",
        holds:
          'the E20 test proving no M079 suite title or assertion claims a DevTools-panel drive or a real model answer',
      },
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1404,
        lineText:
          "  it('E20: a mutant changing any one of the four pinned questions reddens naming the question and the entry it changed', (t) => {",
        holds:
          'the named mutant changing any one of the four pinned questions reddens naming the question and entry',
      },
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1448,
        lineText:
          "  it('E20: a mutant editing an extension file to carry a step, adding a content script, a manifest entry or a message type reddens naming the file and the token it added', (t) => {",
        holds:
          'the named mutant editing an extension file, adding a content script, manifest entry or message type reddens naming the file and token',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 79,
        lineText: 'const PINS = {',
        holds: 'PINS is the held-out source hash table',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 80,
        lineText:
          "  'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts':",
        holds: 'the n1-update-cause source is pinned by sha256',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 82,
        lineText:
          "  'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts':",
        holds: 'the n2-signal-provenance source is pinned by sha256',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 84,
        lineText:
          "  'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts':",
        holds: 'the n3-di-doctor source is pinned by sha256',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 86,
        lineText:
          "  'apps/angular-ai-devtools/src/app/error-explainer.component.ts':",
        holds: 'the error-explainer source is pinned by sha256',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 589,
        lineText:
          ' * The question each explainer sent, pinned whole. These are literals, not a recomputation of the',
        holds:
          'the pinned question block states each explainer question is pinned whole',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 593,
        lineText: 'const N1_QUESTION = [',
        holds: 'N1_QUESTION pins the n1-update-cause question',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 602,
        lineText: 'const N2_QUESTION = [',
        holds: 'N2_QUESTION pins the n2-signal-provenance question',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 613,
        lineText: 'const N3_QUESTION = [',
        holds: 'N3_QUESTION pins the n3-di-doctor question',
      },
      {
        file: 'tests/held-out/fixture-explainers-unchanged.test.mjs',
        line: 722,
        lineText: '  const ERROR_QUESTION = [',
        holds: 'ERROR_QUESTION pins the error-explainer question',
      },
      {
        file: 'extension/manifest.json',
        line: 18,
        lineText: '  "content_scripts": [',
        holds: 'the manifest content_scripts declarations begin here',
      },
      {
        file: 'extension/manifest.json',
        line: 24,
        lineText: '        "observer-filter.js",',
        holds:
          'the shipped content scripts begin with observer-filter.js and relay.js',
      },
      {
        file: 'extension/manifest.json',
        line: 36,
        lineText: '        "guard-phase.js",',
        holds: 'guard-phase.js is one shipped content script declaration',
      },
      {
        file: 'extension/manifest.json',
        line: 37,
        lineText: '        "storybook-index.js",',
        holds: 'storybook-index.js is one shipped content script declaration',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability-unchanged.test.mjs',
      'node --test tests/held-out/fixture-explainers-unchanged.test.mjs',
    ],
  },
  E21: {
    claim:
      "The budget boundary holds: EXPECTED_INITIAL_BUDGET stays 520kb and 1mb, PRE_MILESTONE_INITIAL_KB stays 535.44 kB, and M079's measured share is declared in MILESTONE_BUDGET_MOVE as a 75.95 kB cumulative move to the 611.39 kB ceiling that holds the measured 611,386 B with 4 B of slack; a total one byte over the declared ceiling or a widened budget reddens naming the byte, ceiling or budget it moved.",
    test: 'SC5/E21: the budget keeps 520kb/1mb and 535.44 kB, declares the M079 75.95 kB move to the 611.39 kB ceiling and measures 611,386 B inside it',
    citations: [
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1144,
        lineText:
          "  it('SC5/E21: the budget keeps 520kb/1mb and 535.44 kB, declares the M079 75.95 kB move to the 611.39 kB ceiling and measures 611,386 B inside it', (t) => {",
        holds:
          'the E21 test pinning the budget constants, the M079 declared move, the 611.39 kB ceiling and the measured 611,386 B',
      },
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1345,
        lineText:
          "  it('E21: a mutant growing the measured total one byte past the declared ceiling or widening the budget reddens naming the byte or the budget it moved', (t) => {",
        holds:
          'the named mutant growing the total one byte past the ceiling or widening the budget reddens naming the byte or budget',
      },
      {
        file: 'scripts/prompt-capability-unchanged.test.mjs',
        line: 1567,
        lineText:
          "  it('E19/E21: readPanelCounts and readBudgetPins answer deep-equal on a second call and move no input', (t) => {",
        holds:
          'the E19/E21 test proving readPanelCounts and readBudgetPins answer deep-equal on a second call',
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
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 133,
        lineText: '611,386 B (611.39 kB)',
        holds:
          'the declared reason states the measured 611,386 B inside the 611.39 kB ceiling with 4 B of slack',
      },
      {
        file: 'scripts/panel-bundle-budget.test.mjs',
        line: 138,
        lineText: 'export const MILESTONE_INITIAL_KB =',
        holds:
          'MILESTONE_INITIAL_KB derives the ceiling from the baseline plus the declared costKb',
      },
    ],
    absence: null,
    proves: [
      'node --test scripts/m079-verdict-claims.test.mjs',
      'node --test scripts/prompt-capability-unchanged.test.mjs',
      'node --test scripts/panel-bundle-budget.test.mjs',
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
 * archived intent and plan rather than the bound one, so M079's record is re-derived from the
 * documents that produced it. The unarmed run still stands down on a branch binding another
 * milestone, so this census never judges that milestone's record with M079's proof table.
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
      reason: `The charter's portal clause makes a verdict required where an insurance-portal route can produce a criterion's facts. ${criterion} is ${JSON.stringify(criterionText)} - a fact this milestone proves node-side and component-side over two committed pure panel modules, one cited guide data file, one panel component, seven shipped surface components, the service and one panel budget read as text and driven through component specs with substituted capability observations; no portal route produces these facts, because the gate's one driver returns an element's toolElements, drawnRect, descriptor and noDevContext readings, and none of the four can say which closed state word an observation earns, whether every guide row carries its label, step, source URL and capture date, whether a non-ready surface mounts the guidance and makes no model call, whether the capability is read afresh rather than latched, or what a mutant reddens, so a portal-backed row would name a driver that cannot carry the answer. The clause is answered rather than dodged: the evidence is the edge row(s) ${named} the intent itself assigns the criterion, each held by ${JSON.stringify(rows.map((row) => row.suite))} as the plan's own held-out mapping states, and the ${String(proofs.length)} test declaration citation(s) below name the file and the line that carry each part of them.`,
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
      edges: `read from the intent's own five-column edge-coverage table (${EDGE_COLUMNS.join(' | ')}) for the edge-to-criterion rows, and the edge-to-suite mapping read through scripts/verdict-claims-intent.mjs planEdgeMapping from the plan's ## Held-out checks rows of both forms this plan writes (the two-row table of E5 and E17 and the nineteen bullets of E1-E4, E6-E16, E18-E21: ${String(heldOut.size)} row(s), ${String(heldOutRowsWritten(planSource))} written) rather than stated by this census: ${JSON.stringify(edges.map((edge) => `${edge.edge} -> ${edgeSuite(edge.edge)}`))}, so every criterion's claim cites every suite its own edges resolve to. The plan's ## Held-out checks and its ## Intent coverage table disagree at ${String(disagreements.length)} row(s) ${JSON.stringify(disagreements.map((one) => `${one.edge} is held by ${one.heldBy} and ${one.criterion} is assigned to ${one.assignedByCoverage.join('/') || 'no task'}`))}, recorded under evidence.plan.disagreements rather than refused, because the census scripts/navigation-blocking.test.mjs refuses to derive across the two tables and holds this record to the list`,
      citations: `every citation is a line this checkout carries at capture: ${String(claims.reduce((sum, claim) => sum + claim.citations.length, 0))} test-declaration citation(s) over ${JSON.stringify([...new Set(claims.flatMap((claim) => claim.citations.map((citation) => citation.suite)))])}, each opened at the line it states and each held to the test title that line declares, and ${String(edgeClaims.reduce((sum, claim) => sum + claim.citations.length, 0))} further line citation(s) over the ${String(edgeClaims.length)} edge claims, each opened and read back`,
    },
    ruling: {
      required: 0,
      notRequired: claims.length,
      why: [
        'No row is required, and the record therefore names no driver, no instance and no verdict path: scripts/overlay-verdict-claims.test.mjs refuses a list with no required row that names a driver, so naming one would be the opposite defect.',
        `The reason is not convenience. A required row must name the driver a control-ai-browsers run expression takes to the wave gate, and that driver must return the gate's four readings - toolElements, drawnRect, descriptor and noDevContext. Every fact the ${String(claims.length)} criteria this milestone declares is written about is a fact about the panel-local Prompt API capability guidance: the two committed pure panel modules src/panel/prompt-capability.ts and src/panel/prompt-capability-guide.ts, one cited guide data file, one panel component, the seven shipped surface components, the panel service and one panel budget read node-side as text and driven through component specs with substituted capability observations; none of them is an element's rect or a dev context, so naming a driver would make the gate return a page reading for a claim about the capability guidance.`,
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
// another milestone registers none of them: this file's derivation is `M079`'s, and running it against
// another milestone's intent, plan and record would report that milestone's facts under M079's proof
// table. Standing down rather than throwing at import is what keeps `npm test`'s
// `scripts/**/*.test.mjs` glob whole.
//
// The armed capture resolves its own milestone's archived intent and plan even on a later branch, so
// it re-captures `research/raw/m079-verdict-claims.json` from M079's own documents rather than the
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
    for (const other of ['M063', 'M069', 'M078']) {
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
      existsSync(absPath(`${RAW}/m079-capability-guidance-inputs.json`)),
      'the measurement record this milestone published is part of this tree',
    );
    console.log(
      `${MILESTONE}: held to ${shown(intentPath)} and ${shown(planPath)}; the measurement record ${RAW}/m079-capability-guidance-inputs.json is here`,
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
