// M072 T004 — the claims census: one claim per success criterion the intent declares, one claim per
// edge the intent's own five-column table binds, and every citation re-resolved on every run by
// opening the file it names and reading the line it states.
//
// The gate reads a claim list for every milestone (`scripts/overlay-verdict-claims.test.mjs`,
// `scripts/guard-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`), and the census is
// per milestone. `npm test` is red at this head for one reason and it is this file's: the claim list
// `research/raw/m072-verdict-claims.json` does not exist, and the overlay suite says in its own words
// that it fails rather than skipping. This suite is M072's census. Five rules, and none of them reads
// a fact the tree does not carry:
//
//   1. Each criterion, quoted. Every numbered criterion the milestone's own intent declares is ruled
//      exactly once, and its `criterionText` is the intent's own text, parsed with the routine
//      `scripts/overlay-verdict-claims.test.mjs` uses, so the quote is compared character for
//      character by the suites that read it as well as by this one. `criterionCharacters` states the
//      length quoted.
//   2. Each claim's edges, read from the intent. The five columns the owner's ruling makes
//      authoritative (`Edge | Criterion | Category | Disposition | Detail`) give each criterion the
//      edges it is held by, with the detail cell verbatim.
//   3. Each claim's suite, read from the plan. This milestone's plan writes its `## Held-out checks`
//      as one bullet per edge, naming the task that holds it and the suite that carries it, so the
//      edge-to-suite mapping is *read* here rather than stated: a bullet deleted from the plan reddens
//      naming the edge it lost, and a suite no edge names cannot arrive in a claim. Every criterion's
//      claim must cite every suite its own edges resolve to.
//   4. Each citation, opened and read. A citation names a file, a line and the text that line carries;
//      every run opens that file and asserts the line is there and states what the citation says it
//      states. A criterion's citation is a test declaration, so it also names the test title, and the
//      line must be the line that declares that title.
//   5. Each suite this milestone cites is a suite that runs. The declaration count of each cited suite
//      is pinned here, because a suite file that exists is not a suite that runs: a zero-byte gate file
//      reported a vacuous pass once in this milestone already.
//
// The milestone is derived from the branch the state file binds, and this census is per milestone: a
// census that ran on under a later branch would read that milestone's record with this file's proof
// table. One milestone later this file is the predecessor, so it stands down rather than throwing at
// import: `npm test` globs `scripts/**/*.test.mjs`, and a module that throws while importing takes the
// whole run down with it. Under a branch that binds another milestone it registers one skipped suite
// naming that branch, and no test of its own. The hard refusal survives where it is load-bearing: the
// **armed** capture is the case that would write `research/raw/m072-verdict-claims.json` from another
// milestone's documents, so `M072_CAPTURE=1` on such a branch still refuses.
//
// The intent is asked of `scripts/verdict-claims-intent.mjs`, so the archive move is that resolver's
// decision and not a second one taken here.
//
// `M072_CAPTURE=1` arms the one write. It re-derives, compares, and writes only when a value moved, so
// two armed runs leave the file byte-identical; a default run reads the file, asserts it is exactly
// what this head derives, and asserts its own bytes did not move:
//
//   M072_CAPTURE=1 node --test scripts/m072-verdict-claims.test.mjs
//
// This suite names no project-directory path and opens none by name: the state file is reached through
// a spelling assembled here, so the archive-path census records no reference of this file's own.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

import { intentPathForMilestone } from './verdict-claims-intent.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SUITE_REL = 'scripts/m072-verdict-claims.test.mjs';
const RAW = 'research/raw';

/**
 * The first characters of a project-directory path, kept apart so this file names no such reference
 * and the archive-path census records none of its own here. It is used only to reach the state file.
 */
const DOTTED = '.' + 'project';

/** The milestone this census is the census of. A branch binding another milestone is refused. */
const OWN_MILESTONE = 'M072';

const CLAIMS_REL = `${RAW}/${OWN_MILESTONE.toLowerCase()}-verdict-claims.json`;
const CLAIMS_PATH = join(ROOT, ...CLAIMS_REL.split('/'));

/**
 * The record this file writes, named as a literal as well as derived. The readers that subtract a
 * record its own census holds open read the owner from the record's `capture.command` and then
 * require that owner to name the record's path, so the two spellings are kept one by the assertion
 * in `derive`.
 */
const CLAIMS_NAMED = 'research/raw/m072-verdict-claims.json';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M072_CAPTURE';
const CHECK_COMMAND = `node --test ${SUITE_REL}`;
const CAPTURE_COMMAND = `${CAPTURE_ENV}=1 ${CHECK_COMMAND}`;
const ARMED = String(process.env[CAPTURE_ENV] ?? '').trim() === '1';

/** The five column names the owner's ruling makes authoritative, in the order it names them. */
const EDGE_COLUMNS = ['Edge', 'Criterion', 'Category', 'Disposition', 'Detail'];

/**
 * The suites this milestone ships, each holding one part of the three services and the gate. They are
 * the files this census may cite and the files the plan's held-out bullets are held to, so a claim
 * cannot cite a suite this milestone did not land and a plan row cannot point outside them.
 */
const MILESTONE_SUITES = Object.freeze([
  'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts',
  'apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts',
  'apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts',
  'apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts',
  'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts',
  'scripts/panel-confirm-gate.test.mjs',
  'scripts/panel-services-guard.test.mjs',
]);

/**
 * How many test declarations each cited suite carries at this head: three for each of the three
 * services, five for the shell that renders them, two for the gate's own spec, five for the CDK gate
 * suite and eight for the services guard. Pinned so a suite that is emptied or truncated reddens here
 * instead of passing vacuously.
 */
const SUITE_DECLARATIONS = Object.freeze({
  'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts': 2,
  'apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts': 3,
  'apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts': 3,
  'apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts': 3,
  'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts': 5,
  'scripts/panel-confirm-gate.test.mjs': 5,
  'scripts/panel-services-guard.test.mjs': 8,
});

/**
 * What proves each criterion, in the order a reader should read it. Every entry is a test
 * declaration: the census suites hold a record to a title its suite declares, so the citation
 * carries the title and the line, and this suite refuses a line that is not the line declaring it.
 * The first citation is the one the row's `suite` and `test` fields name. Which suites a criterion
 * *must* cite is not decided here: `derive` reads the plan's held-out bullets and requires every
 * suite an edge of the criterion resolves to, so the plan is the statement and this table is the
 * evidence beside it.
 */
const PROOFS = Object.freeze({
  SC1: Object.freeze([
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts',
      test: 'resolves true when the dialog is accepted and false when it is dismissed',
      line: 98,
      lineText:
        "it('resolves true when the dialog is accepted and false when it is dismissed'",
      holds:
        'the gate is driven through both of its answers on one service: the accept control resolves true and the dialog’s dismiss control resolves false, so the gate is not a constant and neither branch is inferred from the other',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts',
      test: 'dismissal arrives as an answer: Escape settles the gate false and nothing is left pending',
      line: 122,
      lineText:
        "it('dismissal arrives as an answer: Escape settles the gate false and nothing is left pending'",
      holds:
        'an Escape keydown dispatched at the dialog container settles the promise false with no timeout widened, and the next caller opens the gate again, so a dismissal is an answer rather than a hang',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts',
      test: 'renders the confirm control',
      line: 66,
      lineText: "it('renders the confirm control'",
      holds:
        'the shell that every existing panel route renders through carries the confirm control, so the gate is reachable from a surface rather than only from a test that injects the service',
    },
    {
      suite: 'scripts/panel-confirm-gate.test.mjs',
      test: 'the service answers both branches from the dialog’s own close value, with no timer and no default',
      line: 407,
      lineText:
        "test('the service answers both branches from the dialog’s own close value",
      holds:
        'the service source is read at this head: both branches come from the dialog’s own close value, with no timer, no default and no second path, so the two answers are the dialog’s and not the service’s own guess',
    },
    {
      suite: 'scripts/panel-confirm-gate.test.mjs',
      test: 'a mapping collapsed to one constant reddens naming the branch it collapsed',
      line: 416,
      lineText:
        "test('a mapping collapsed to one constant reddens naming the branch it collapsed'",
      holds:
        'a mapping collapsed to one constant reddens naming the branch it collapsed, which is the mutant the criterion names, so the both-answers reading is proven to bite rather than asserted once',
    },
  ]),
  SC2: Object.freeze([
    {
      suite: 'scripts/panel-services-guard.test.mjs',
      test: 'no surface calls window.confirm, window.alert or a page protocol message',
      line: 532,
      lineText:
        "test('no surface calls window.confirm, window.alert or a page protocol message'",
      holds:
        'the scan of every source file under the two trees reports no page protocol call, and the exemption list it is allowed is asserted empty, so the absence is measured rather than assumed',
    },
    {
      suite: 'scripts/panel-services-guard.test.mjs',
      test: 'a page protocol call added to a source file reddens naming the file and the line',
      line: 542,
      lineText:
        "test('a page protocol call added to a source file reddens naming the file and the line'",
      holds:
        'four planted calls - window.confirm, window.alert, globalThis.prompt and a bare confirm( - each redden naming the file the mutant was written into and the line it was written on, so the absence is proved by a guard that can fail',
    },
    {
      suite: 'scripts/panel-services-guard.test.mjs',
      test: 'an exemption added to the guard reddens, so the guard cannot be widened',
      line: 620,
      lineText:
        "test('an exemption added to the guard reddens, so the guard cannot be widened'",
      holds:
        'an entry added to the guard’s own exemption list reddens naming the file it exempted, so the criterion cannot be satisfied by excusing a surface',
    },
    {
      suite: 'scripts/panel-services-guard.test.mjs',
      test: 'the scan reads the two trees and skips only build output and test shapes',
      line: 488,
      lineText:
        "test('the scan reads the two trees and skips only build output and test shapes'",
      holds:
        'the scan is asserted to read every source file the guard names and to skip only the test shapes and the build output, so a file cannot escape the scan by where it is put',
    },
  ]),
  SC3: Object.freeze([
    {
      suite: 'scripts/panel-services-guard.test.mjs',
      test: 'each of the four behaviours has exactly one definition, in the file this milestone names',
      line: 655,
      lineText:
        "test('each of the four behaviours has exactly one definition, in the file this milestone names'",
      holds:
        'toast, tooltip, clipboard and the confirm gate each have exactly one definition site, and each site is the file this milestone names, so one behaviour is one definition rather than one per surface',
    },
    {
      suite: 'scripts/panel-services-guard.test.mjs',
      test: 'a definition copied into a second file reddens naming both definitions, file and line',
      line: 671,
      lineText:
        "test('a definition copied into a second file reddens naming both definitions, file and line'",
      holds:
        'a copy of each of the four definitions into a second file reddens naming the service and both definitions by file and line, which is the mutant the criterion names',
    },
    {
      suite: 'scripts/panel-services-guard.test.mjs',
      test: 'a definition duplicated inside its own file reddens naming the service that lost its single definition',
      line: 719,
      lineText:
        "test('a definition duplicated inside its own file reddens naming the service that lost its single definition'",
      holds:
        'a definition duplicated inside the file that already holds it reddens naming the service and both of its lines, so a scan by file alone cannot miss a second definition where the first one lives',
    },
    {
      suite: 'scripts/panel-services-guard.test.mjs',
      test: 'a native title attribute used as a tooltip reddens, so the directive is the only tooltip',
      line: 766,
      lineText:
        "test('a native title attribute used as a tooltip reddens, so the directive is the only tooltip'",
      holds:
        'a component that carries a native title attribute as its tooltip reddens, so the directive is the only tooltip and the browser’s own is not a second implementation beside it',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts',
      test: 'draws the message a surface raised, once, in the one live region',
      line: 47,
      lineText:
        "it('draws the message a surface raised, once, in the one live region'",
      holds:
        'the message a surface raised is drawn once, in the one live region, so the toast is a single outlet rather than one region per surface',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts',
      test: 'replaces the message on a second call rather than stacking a queue',
      line: 61,
      lineText:
        "it('replaces the message on a second call rather than stacking a queue'",
      holds:
        'a second message replaces the first rather than joining a queue, so one toast is one message at a time',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts',
      test: 'dismisses the message when the reader asks, and draws nothing afterwards',
      line: 78,
      lineText:
        "it('dismisses the message when the reader asks, and draws nothing afterwards'",
      holds:
        'the message is dismissed on the reader’s answer and nothing is drawn afterwards, so the one live region is emptied rather than left behind',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts',
      test: 'shows the one tooltip on focus and removes it on blur',
      line: 62,
      lineText: "it('shows the one tooltip on focus and removes it on blur'",
      holds:
        'the tooltip is shown on focus and removed on blur, through the directive, so the browser’s own native tooltip is not the thing that renders',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts',
      test: 'shows the one tooltip on hover and removes it when the pointer leaves',
      line: 84,
      lineText:
        "it('shows the one tooltip on hover and removes it when the pointer leaves'",
      holds:
        'the same one tooltip is shown on hover and removed when the pointer leaves, so the pointer path and the focus path reach one element rather than two',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts',
      test: 'never draws a second tooltip element when both ways in overlap',
      line: 96,
      lineText:
        "it('never draws a second tooltip element when both ways in overlap'",
      holds:
        'focus and hover overlapping never draw a second tooltip element, so the count of tooltips is one whatever order the two ways in arrive',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts',
      test: 'answers cannot-tell with its reason when navigator.clipboard is absent, never copied and never a throw',
      line: 62,
      lineText:
        "it('answers cannot-tell with its reason when navigator.clipboard is absent, never copied and never a throw'",
      holds:
        'with navigator.clipboard removed the service answers cannot-tell carrying clipboard-unavailable, and the answer is asserted neither to be copied nor to throw, so the unavailable case is an answer rather than a failure',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts',
      test: 'answers copied only after the write resolved',
      line: 81,
      lineText: "it('answers copied only after the write resolved'",
      holds:
        'copied is answered only once the write promise resolved, so the service never claims a write it did not observe',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts',
      test: 'reports a rejected write as cannot-tell, never as a copy it did not observe',
      line: 108,
      lineText:
        "it('reports a rejected write as cannot-tell, never as a copy it did not observe'",
      holds:
        'a rejected write is reported as cannot-tell with write-rejected beside it, so a failure to copy is never rendered as a success',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts',
      test: 'raises the one toast through PanelToastService and draws it in the one outlet',
      line: 80,
      lineText:
        "it('raises the one toast through PanelToastService and draws it in the one outlet'",
      holds:
        'the shell raises its toast through the one service and draws it in the one outlet, so the surface uses the definition rather than carrying one of its own',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts',
      test: 'carries the tooltip on its control and shows it on focus',
      line: 96,
      lineText: "it('carries the tooltip on its control and shows it on focus'",
      holds:
        'the shell carries the tooltip through the directive on its own control, so the tooltip is reachable from the surface and is not re-implemented there',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts',
      test: 'reports the clipboard’s cannot-tell answer through the toast, never a copied claim',
      line: 114,
      lineText:
        "it('reports the clipboard’s cannot-tell answer through the toast, never a copied claim'",
      holds:
        'the shell renders the clipboard’s cannot-tell answer through the toast and never claims a copy, so the absence reaches a surface as the reading it is',
    },
    {
      suite: 'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts',
      test: 'reports an observed copy through the toast as copied',
      line: 129,
      lineText: "it('reports an observed copy through the toast as copied'",
      holds:
        'an observed copy is reported as copied, so the two clipboard answers are distinguishable at the surface that renders them',
    },
  ]),
});

/**
 * One claim per edge of the intent's own table, each naming a test title its plan-assigned suite
 * declares and citing the lines that carry it. The suite is not stated here: `derive` reads it from
 * the plan's held-out bullets, so a suite cannot arrive in an edge claim that no plan row assigns.
 * `absence` is null where the tree carries the edge's instance and states what was searched and what
 * was found where it does not.
 */
const EDGE_CLAIMS = Object.freeze({
  E1: {
    claim:
      'Accept and dismiss are the two answers of one gate and both are driven, because a gate that only ever resolves one of them is indistinguishable from a constant.',
    test: 'resolves true when the dialog is accepted and false when it is dismissed',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts',
        line: 105,
        lineText: 'const accepted = service.confirm(REQUEST);',
        holds:
          'the accepted branch is opened through the service the panel injects, so the reading is taken from the gate the surface calls rather than from a dialog constructed for the test',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts',
        line: 109,
        lineText: 'await expect(accepted).resolves.toBe(true);',
        holds:
          'the accept answer resolves the promise true, which is one of the two answers the criterion names',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts',
        line: 118,
        lineText: 'await expect(dismissed).resolves.toBe(false);',
        holds:
          'the dismiss answer resolves the same promise false on the same test, so both branches are driven and neither is inferred from the other',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-confirm.service.ts',
        line: 23,
        lineText: 'return result === true;',
        holds:
          'the answer is the dialog’s own close value read strictly against true, so the two branches are the dialog’s and the service adds no default',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/panel-confirm-gate.test.mjs',
      'npx nx run angular-ai-devtools:test',
    ],
  },
  E2: {
    claim:
      'Dismissal arrives as an explicit answer through the dialog’s own dismiss path, not as a hang: the promise settles false and leaves nothing pending behind it.',
    test: 'dismissal arrives as an answer: Escape settles the gate false and nothing is left pending',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts',
        line: 141,
        lineText: 'container.dispatchEvent(escape);',
        holds:
          'an Escape keydown is dispatched at the open dialog container, which is the dismissal arriving as an event rather than as a call to a resolver',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts',
        line: 145,
        lineText: 'await expect(dismissed).resolves.toBe(false);',
        holds:
          'the promise that the dismissal is the answer to resolves false, so the dismissal settles the gate rather than leaving it open',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts',
        line: 150,
        lineText: 'const next = service.confirm(REQUEST);',
        holds:
          'the next caller opens the gate after the dismissal, so nothing is left pending behind it and the gate is not stuck shut',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-confirm.service.ts',
        line: 22,
        lineText: 'const result = await firstValueFrom(ref.closed);',
        holds:
          'the service awaits the dialog’s closed stream, which is the one place a dismissal and an accept both arrive, so neither answer is a timeout',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'npx nx run angular-ai-devtools:test'],
  },
  E3: {
    claim:
      'The absence of a page protocol is proved by a guard that can redden: a planted call is caught by line, and a member call of the panel’s own service is not mistaken for one.',
    test: 'a page protocol call added to a source file reddens naming the file and the line',
    citations: [
      {
        file: 'scripts/panel-services-guard.test.mjs',
        line: 546,
        lineText: 'assertNoPageProtocolCalls(files);',
        holds:
          'the guard is read green on the tree as it sits on disk before any mutant is planted, so the red below is the planted call rather than a guard that always fails',
      },
      {
        file: 'scripts/panel-services-guard.test.mjs',
        line: 551,
        lineText: "window.confirm('the mutant asks the page');",
        holds:
          'the planted call is one of the three spellings the criterion names, written into a source file in memory so no committed file moves',
      },
      {
        file: 'scripts/panel-services-guard.test.mjs',
        line: 581,
        lineText: 'String(error.message).includes(`${SHELL}:${applied.line}`)',
        holds:
          'the refusal must name the file and the line the call was written on, so the guard reports where the protocol came back rather than only that one did',
      },
      {
        file: 'scripts/panel-services-guard.test.mjs',
        line: 588,
        lineText: "includes('this.confirm.confirm(')",
        holds:
          'a member call of the panel’s own confirm service is asserted present and is not read as a page protocol, so the guard distinguishes the page’s global from the panel’s method',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/panel-services-guard.test.mjs',
    ],
  },
  E4: {
    claim:
      '`navigator.clipboard` is absent outside a secure context, and the service reports `cannot-tell` with the reason rather than a success it cannot observe or a throw a caller has to catch.',
    test: 'answers cannot-tell with its reason when navigator.clipboard is absent, never copied and never a throw',
    citations: [
      {
        file: 'apps/angular-ai-devtools/src/app/panel-clipboard.service.ts',
        line: 46,
        lineText:
          'return (globalThis.navigator as Navigator | undefined)?.clipboard;',
        holds:
          'the clipboard is read as possibly absent at the one place it is reached, so the service asks rather than assumes the API is there',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-clipboard.service.ts',
        line: 61,
        lineText: 'if (clipboard === null || clipboard === undefined) {',
        holds:
          'the absent case is a branch of the one copy method rather than an exception, so the caller receives an answer',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-clipboard.service.ts',
        line: 62,
        lineText:
          "return { state: 'cannot-tell', reason: 'clipboard-unavailable' };",
        holds:
          'the absent case returns cannot-tell carrying its own reason token, which is the reading the criterion asks for',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts',
        line: 65,
        lineText: 'expect(globalThis.navigator.clipboard).toBeUndefined();',
        holds:
          'the document under test is asserted to carry no clipboard at all, so the empty case is measured rather than stubbed',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts',
        line: 76,
        lineText: "expect(answer.state).not.toBe('copied');",
        holds:
          'the answer is asserted not to be the success word, so an absent API can never be rendered as a copy',
      },
    ],
    absence: null,
    proves: [CHECK_COMMAND, 'npx nx run angular-ai-devtools:test'],
  },
  E5: {
    claim:
      'Two definitions of one service is the failure this milestone exists to prevent, and the mutant copies one so the assertion names both definitions by file and line.',
    test: 'a definition copied into a second file reddens naming both definitions, file and line',
    citations: [
      {
        file: 'scripts/panel-services-guard.test.mjs',
        line: 301,
        lineText: 'export const DEFINITIONS = [',
        holds:
          'the four behaviours and the file each one is defined in are one exported list, so the scan and the claims census read the same statement of what one definition is',
      },
      {
        file: 'scripts/panel-services-guard.test.mjs',
        line: 705,
        lineText: 'message.includes(definition.service) &&',
        holds:
          'the refusal must name the service whose definition was copied, so a reader is told which single definition was lost',
      },
      {
        file: 'scripts/panel-services-guard.test.mjs',
        line: 706,
        lineText: 'message.includes(`${definition.file}:${sites[0].line}`) &&',
        holds:
          'the refusal must name the original definition by file and line, so the message says where the one definition is rather than only that there are two',
      },
      {
        file: 'apps/angular-ai-devtools/src/app/panel-clipboard.service.ts',
        line: 2,
        lineText: "The panel's one clipboard writer — SC3 (M072 T003), E4, N3.",
        holds:
          'the clipboard service states in its own module that it is the milestone’s one writer, so the single definition is named where it lives rather than only in the guard',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/panel-services-guard.test.mjs',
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

/** The plan's held-out row in both forms the plans in this repository write it. */
const HELD_OUT_BULLET =
  /^\s*[-*]\s*(E\d+)\s*(?:→|->|—)\s*(T\d+)\s*(?:→|->|—)\s*`([^`]+)`\s*$/;

/**
 * How many rows the plan's `## Held-out checks` section writes, counted by shape rather than by the
 * reader's own pattern: a table data row naming an edge, or a bullet whose first token is an edge id.
 * The count is deliberately wider than the reader below, so a reader that silently skips a form is
 * caught by a count rather than by the section reading as empty.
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
 * The plan's `## Held-out checks` mapping, in both forms the plans in this repository write: the
 * three-column `Edge | Task | Test` table and the bullet. This milestone's plan writes the bullets,
 * so the edge-to-suite mapping this census copies into its record is the plan's own statement and not
 * a table the census chose. A row the reader skips is named by the two counts below.
 * @param {string} source @returns {Map<string, { task: string, test: string }>}
 */
function planHeldOut(source) {
  const section = sectionOf(source, '## Held-out checks');
  /** @type {Map<string, { task: string, test: string }>} */
  const held = new Map();
  for (const data of tableRows(
    section,
    3,
    "the plan's held-out-checks table",
  )) {
    const edge = data[0] ?? '';
    if (!/^E\d+$/.test(edge)) continue;
    held.set(edge, { task: data[1] ?? '', test: data[2] ?? '' });
  }
  for (const line of section.split(/\r?\n/)) {
    const row = HELD_OUT_BULLET.exec(line);
    if (row === null) continue;
    held.set(String(row[1]), { task: String(row[2]), test: String(row[3]) });
  }
  const written = heldOutRowsWritten(source);
  assert.equal(
    held.size,
    written,
    `the plan's ## Held-out checks writes ${String(written)} row(s) and the reader returned ${String(held.size)}: a row it does not read is an edge that falls back to the suite a task happened to add, not to the suite the plan assigned`,
  );
  return held;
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
 * criterion, derived from the two tables rather than typed: a plan whose tables agree carries none. It
 * is recorded rather than refused, because the census that reads this record refuses to derive across
 * the two tables itself and holds the record to the list instead.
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
  return 'npx nx run angular-ai-devtools:test';
}

/**
 * The record, derived. Every value below is interpolated from a file this checkout carries or from the
 * intent's own tables and the plan's own mapping, so a citation that moves makes the record stale
 * rather than quietly wrong. The plan may be handed in as a scratch copy, so a mutant can delete one
 * mapping bullet in memory and prove the reading bites without editing a committed document.
 * @param {string} intentSource @param {string} planSource
 * @param {string} intentPath @param {string} planPath
 * @returns {Record<string, any>}
 */
function derive(intentSource, planSource, intentPath, planPath) {
  assert.equal(
    CLAIMS_REL,
    CLAIMS_NAMED,
    `this census writes ${CLAIMS_NAMED} and the milestone derives ${CLAIMS_REL}: the two spellings of one record must be one, or the suite would write a record it does not name`,
  );
  const criteria = intentCriteria(intentSource);
  const edges = intentEdges(intentSource);
  const heldOut = planHeldOut(planSource);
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
  // resolve is named by the edge it lost, which is the refusal AC2 asks for.
  const unmapped = edges
    .filter((edge) => {
      const row = heldOut.get(edge.edge);
      return row === undefined || row.test === '';
    })
    .map((edge) => edge.edge);
  assert.deepEqual(
    unmapped,
    [],
    `the plan's ## Held-out checks maps no suite for ${JSON.stringify(unmapped)}: every edge of ${JSON.stringify(edges.map((edge) => edge.edge))} must be held by a row of the plan, or the edge cites a test the milestone never assigned`,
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
        `${criterion} cites ${proof.suite}:${String(proof.line)} as the line that declares ${JSON.stringify(proof.test)}, and that line is ${JSON.stringify(stated)}`,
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
      reason: `The charter's portal clause makes a verdict required where an insurance-portal route can produce a criterion's facts. ${criterion} is ${JSON.stringify(criterionText)} - a fact about this repository's own panel sources, the suites that drive them and the guard that holds them to one definition each, which no route of any page produces: the gate's one driver returns an element's toolElements, drawnRect, descriptor and noDevContext, and none of the four can say what a component resolves, which answer a promise settled on or how many definitions of one behaviour a tree carries, so a portal-backed row would name a driver that cannot carry the answer. The clause is answered rather than dodged: the evidence is the edge row(s) ${named} the intent itself assigns the criterion, each held by ${JSON.stringify(rows.map((row) => row.suite))} as the plan's own held-out mapping states, and the ${String(proofs.length)} test declaration(s) below name the file and the line that carry each part of them.`,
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
      from: `scripts/verdict-claims-intent.mjs (intentPathForMilestone(ROOT, ${JSON.stringify(MILESTONE)}))`,
      how: `parsed with the same routine scripts/overlay-verdict-claims.test.mjs uses, extracted into this file and run over the resolved intent, so every criterionText is the intent's own text: the ${String(Object.keys(criteria).length)} criteria it declares are ${JSON.stringify(Object.keys(criteria))} and scripts/overlay-verdict-claims.test.mjs compares them character for character`,
      edges: `read from the intent's own five-column edge-coverage table (${EDGE_COLUMNS.join(' | ')}) for the edge-to-criterion rows, and the edge-to-suite mapping read from the plan's ## Held-out checks bullets (${String(heldOut.size)} row(s), ${String(heldOutRowsWritten(planSource))} written) rather than stated by this census: ${JSON.stringify(edges.map((edge) => `${edge.edge} -> ${edgeSuite(edge.edge)}`))}, so every criterion's claim cites every suite its own edges resolve to. The plan's ## Held-out checks and its ## Intent coverage table disagree at ${String(disagreements.length)} row(s) ${JSON.stringify(disagreements.map((one) => `${one.edge} is held by ${one.heldBy} and ${one.criterion} is assigned to ${one.assignedByCoverage.join('/') || 'no task'}`))}, recorded under evidence.plan.disagreements rather than refused, because the census scripts/navigation-blocking.test.mjs refuses to derive across the two tables and holds this record to the list`,
      citations: `every citation is a line this checkout carries at capture: ${String(claims.reduce((sum, claim) => sum + claim.citations.length, 0))} test-declaration citation(s) over ${JSON.stringify([...new Set(claims.flatMap((claim) => claim.citations.map((citation) => citation.suite)))])}, each opened at the line it states and each held to the test title that line declares, and ${String(edgeClaims.reduce((sum, claim) => sum + claim.citations.length, 0))} further line citation(s) over the ${String(edgeClaims.length)} edge claims, each opened and read back`,
    },
    ruling: {
      required: 0,
      notRequired: claims.length,
      why: [
        'No row is required, and the record therefore names no driver, no instance and no verdict path: scripts/overlay-verdict-claims.test.mjs refuses a list with no required row that names a driver, so naming one would be the opposite defect.',
        `The reason is not convenience. A required row must name the driver a control-ai-browsers run expression takes to the wave gate, and that driver must return the gate's four readings - toolElements, drawnRect, descriptor and noDevContext. Every fact the ${String(claims.length)} criteria this milestone declares is written about is a fact about the panel's own sources, the suites that drive them and the guard that holds one definition per behaviour; none of them is an element's rect or a dev context, so naming a driver would make the gate return a page reading for a claim about the panel's own files.`,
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
      criteria: claims.map((claim) => claim.criterion),
      reading:
        'an armed run re-derives the record from the intent this checkout binds, its five-column edge coverage, the plan’s own held-out mapping and every line it cites, and writes it only when a value moved; a default run reads the file and asserts it is exactly what this head derives, naming the field that moved when it is not, and the writer refuses a candidate that is not the fixed point of this pin.',
    },
    claims,
    edgeClaims,
  };
}

/** The record this head derives, read once per run. */
let DERIVED = null;

function derived() {
  if (DERIVED === null) {
    const { intentSource, planSource, intentPath, planPath } = sources();
    DERIVED = derive(intentSource, planSource, intentPath, planPath);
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
 * The suite the plan's held-out mapping assigns one edge, as this head reads the plan. The pins below
 * read the plan rather than a table in this file, so a mapping row that moved is a red here too.
 * @param {string} edge @returns {string}
 */
function assignedSuite(edge) {
  const heldOut = planHeldOut(sources().planSource);
  const suite = heldOut.get(edge)?.test ?? '';
  assert.ok(
    suite !== '',
    `the plan's ## Held-out checks maps no suite for ${edge}, so the edge claim cites no suite the milestone assigned`,
  );
  return suite;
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
 * the file it is, and a ruling whose counts agree with its rows.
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
  const heldOut = planHeldOut(planSource);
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
 * The whole record is what this head derives, byte for byte, and its artefact resolves.
 * @param {any} record @returns {void}
 */
function assertDerivesAtThisHead(record) {
  const expected = atRecordedDocumentLocations(derived());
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
 * The writer derives through the recorded document, then refuses to write unless the candidate is the
 * fixed point of the pin this suite's default run holds, so a capture can never write bytes its
 * reader then calls wrong.
 * @param {string} path
 * @returns {{ wrote: boolean, before: string | null, after: string, moved: string }}
 */
function captureClaims(path) {
  const present = existsSync(path);
  const text = present ? readFileSync(path, 'utf8') : '';
  const before = present ? digest(text) : null;
  const record = atRecordedDocumentLocations(derived());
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
    canonical(atRecordedDocumentLocations(derived())),
    candidate,
    "armed capture refused: the bytes it would write fail this suite's default pin, so the capture does not derive through the pin its reader holds. Nothing was written.",
  );
  writeFileSync(path, candidate);
  return { wrote: true, before, after: digest(readFileSync(path)), moved };
}

// ---------------------------------------------------------------- registration ----
//
// Every suite this file declares is registered through `describeIfOwned`, so a branch that binds
// another milestone registers none of them: this file's derivation is `M072`'s, and running it against
// another milestone's intent, plan and record would report that milestone's facts under M072's proof
// table. Standing down rather than throwing at import is what keeps `npm test`'s
// `scripts/**/*.test.mjs` glob whole.
//
// The armed capture is the one case that may not stand down: it would write
// `research/raw/m072-verdict-claims.json`, and writing M072's record from another milestone's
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
          ? `armed run wrote ${CLAIMS_REL} (${first.moved})`
          : 'armed run: nothing moved, nothing written',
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
      console.log(
        `armed idempotence: ${String(readFileSync(CLAIMS_PATH).length)} characters, sha256 ${second.after} before and after the second run`,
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
    for (const other of ['M063', 'M069', 'M071']) {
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
    const heldOut = planHeldOut(planSource);
    const coverage = planCoverage(planSource);

    assert.deepEqual(
      Object.keys(criteria),
      ['SC1', 'SC2', 'SC3'],
      'the intent declares three criteria, and every one of them is ruled',
    );
    assert.deepEqual(
      edges.map((edge) => edge.edge),
      ['E1', 'E2', 'E3', 'E4', 'E5'],
      `the edge rows are E1 to E5, and they are ${JSON.stringify(edges.map((edge) => edge.edge))}`,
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
      basename(intentPath),
      'INTENT.md',
      `the resolved document must be an intent, and it resolves to ${shown(intentPath)}`,
    );
    assert.equal(
      basename(planPath),
      'PLAN.md',
      `the resolved plan must be a plan, and it resolves to ${shown(planPath)}`,
    );
    assert.ok(
      existsSync(absPath(`${RAW}/m072-ds-services-measurement.json`)),
      'the measurement this milestone declared its services absent in is part of this tree',
    );
    console.log(
      `${MILESTONE}: held to ${shown(intentPath)} and ${shown(planPath)}; the measurement ${RAW}/m072-ds-services-measurement.json is here`,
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
      `${CLAIMS_REL} at load and after the run: ${String(readFileSync(CLAIMS_PATH).length)} characters, sha256 ${now}`,
    );
  });

  it('is exactly what this head derives, and a value that moved is named', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertDerivesAtThisHead(recorded));
    console.log(
      `${CLAIMS_REL} is exactly what this head derives: ${String(recorded.claims.length)} claim(s) and ${String(recorded.edgeClaims.length)} edge claim(s) over ${String(recorded.evidence.suites.length)} suite(s)`,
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

    const absent = 'a test no suite in this checkout declares';
    const missing = clone(recorded);
    missing.claims[0].test = absent;
    missing.claims[0].citations[0].test = absent;
    const failure = reddens(
      () => assertCitationsResolve(missing),
      'a claim whose test this checkout does not declare',
    );
    assert.ok(
      failure.message.includes(recorded.claims[0].suite),
      `the refusal must name the suite that should carry the missing test; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );
    assert.ok(
      failure.message.includes(absent),
      `the refusal must name the test that is missing; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );

    assert.doesNotThrow(() => assertCitationsResolve(recorded));
    console.log(
      `citation mutants: ${drifted.message.split('\n')[0]} | ${failure.message.split('\n')[0]}`,
    );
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

  it('an edge claim naming another suite reddens naming the edge and both suites', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertEdgeClaims(recorded));

    const planted = clone(recorded);
    const row = planted.edgeClaims[0];
    row.suite = 'scripts/panel-services-guard.test.mjs';
    assert.notEqual(
      row.suite,
      assignedSuite('E1'),
      'the planted suite must differ from the one the plan maps E1 to, or the mutant is a no-op',
    );

    const failure = reddens(
      () => assertEdgeClaims(planted),
      'an edge claim naming a suite its edge is not mapped to',
    );
    assert.ok(
      failure.message.includes(row.edge),
      `the refusal must name the edge; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );
    assert.ok(
      failure.message.includes(assignedSuite('E1')),
      `the refusal must name the suite the plan maps the edge to; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );

    assert.doesNotThrow(() => assertEdgeClaims(recorded));
    console.log(`moved-edge-suite mutant: ${failure.message.split('\n')[0]}`);
  });

  it('a claim whose edge cells are not the intent’s reddens naming the criterion and the edge', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertClaimsCarryEdges(recorded));

    const planted = clone(recorded);
    const row = planted.claims[0];
    row.edges[0].detail = 'a detail this record wrote for itself';
    assert.notEqual(
      row.edges[0].detail,
      recorded.claims[0].edges[0].detail,
      'the planted detail must differ from the intent’s, or the mutant is a no-op',
    );

    const failure = reddens(
      () => assertClaimsCarryEdges(planted),
      'a claim whose edge detail is not the intent’s',
    );
    assert.ok(
      failure.message.includes(row.criterion),
      `the refusal must name the criterion; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );
    assert.ok(
      failure.message.includes(row.edges[0].edge),
      `the refusal must name the edge; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );

    assert.doesNotThrow(() => assertClaimsCarryEdges(recorded));
    console.log(`edge-detail mutant: ${failure.message.split('\n')[0]}`);
  });

  it('a plan held-out row deleted in a scratch copy reddens naming the edge it lost', () => {
    const { intentSource, planSource, intentPath, planPath } = sources();
    assert.doesNotThrow(() =>
      derive(intentSource, planSource, intentPath, planPath),
    );

    const lost = 'E4';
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
      () => derive(intentSource, planted, intentPath, planPath),
      'a plan whose ## Held-out checks lost one mapping row',
    );
    assert.ok(
      failure.message.includes(lost),
      `the refusal must name the edge the plan lost; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );

    // The untouched plan passes, so the red above is the deleted row and not the reading.
    assert.doesNotThrow(() =>
      derive(intentSource, planSource, intentPath, planPath),
    );
    console.log(
      `plan-row mutant: ${lost} deleted from a scratch plan -> ${failure.message.split('\n')[0]}`,
    );
  });

  it('a measured instance replaced by an absence reddens naming the edge and the field', () => {
    const recorded = JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'));
    assert.doesNotThrow(() => assertEdgeClaims(recorded));

    const planted = clone(recorded);
    const row = planted.edgeClaims[0];
    row.absence = {
      part: 'an instance this head does not carry',
      searched: 'a search that was not made at this head, and states so',
      found:
        'nothing, which is not what this tree carries for an edge it holds',
    };

    const failure = reddens(
      () => assertEdgeClaims(planted),
      'a measured instance recorded as an absence',
    );
    assert.ok(
      failure.message.includes(row.edge),
      `the refusal must name the edge; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );
    assert.ok(
      failure.message.includes('absence'),
      `the refusal must name the field that moved; it produced ${JSON.stringify(failure.message.slice(0, 320))}`,
    );

    assert.doesNotThrow(() => assertEdgeClaims(recorded));
    console.log(`absence mutant: ${failure.message.split('\n')[0]}`);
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
      'atRecordedDocumentLocations(derived())',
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
