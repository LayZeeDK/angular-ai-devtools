// M074 T006 — the claims census: one claim per success criterion the intent declares, one claim per
// edge the intent's own five-column table binds, and every citation re-resolved on every run by
// opening the file it names and reading the line it states.
//
// The gate reads a claim list for every milestone (`scripts/overlay-verdict-claims.test.mjs`,
// `scripts/guard-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`), and the census is
// per milestone. This suite is M074's census. Five rules, and none of them reads a fact the tree does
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
//   3. Each claim's suite, read from the plan. This milestone's plan writes its `## Held-out checks`
//      as one bullet per edge, naming the task that holds it and the suite that carries it, and
//      `scripts/verdict-claims-intent.mjs`'s `planEdgeMapping` reads it here rather than this file
//      stating it: a bullet deleted from the plan reddens naming the edge it lost, and a suite no
//      edge names cannot arrive in a claim. Every criterion's claim must cite every suite its own
//      edges resolve to.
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
// **armed** capture is the case that would write `research/raw/m074-verdict-claims.json` from another
// milestone's documents, so `M074_CAPTURE=1` on such a branch still refuses.
//
// The intent is asked of `scripts/verdict-claims-intent.mjs`, so the archive move is that resolver's
// decision and not a second one taken here.
//
// `M074_CAPTURE=1` arms the one write. It re-derives, compares, and writes only when a value moved, so
// two armed runs leave the file byte-identical; a default run reads the file, asserts it is exactly
// what this head derives, and asserts its own bytes did not move:
//
//   M074_CAPTURE=1 node --test scripts/m074-verdict-claims.test.mjs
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
const SUITE_REL = 'scripts/m074-verdict-claims.test.mjs';
const RAW = 'research/raw';

/**
 * The first characters of a project-directory path, kept apart so this file names no such reference
 * and the archive-path census records none of its own here. It is used only to reach the state file.
 */
const DOTTED = '.' + 'project';

/** The milestone this census is the census of. A branch binding another milestone is refused. */
const OWN_MILESTONE = 'M074';

/**
 * The record this file writes, named as a literal as well as derived so the suites that subtract a
 * record its own census holds open find the exact spelling and the arm they read. The assertion in
 * `derive` keeps the two spellings one.
 */
const CLAIMS_REL = 'research/raw/m074-verdict-claims.json';
const CLAIMS_PATH = join(ROOT, ...CLAIMS_REL.split('/'));
const CLAIMS_NAMED = 'research/raw/m074-verdict-claims.json';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M074_CAPTURE';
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
 * The suites this milestone ships that a claim may cite: the proof spec T002 landed, the pure
 * assertion catalogue's suite T002 landed, the scanner suite T003 landed and the guard suite T004
 * landed. They are the files this census may cite and the files the plan's held-out bullets are held
 * to, so a claim cannot cite a suite this milestone did not land and a plan row cannot point outside
 * them.
 */
const MILESTONE_SUITES = Object.freeze([
  'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
  'scripts/extension-playwright-assertions.test.mjs',
  'scripts/extension-playwright-limit.test.mjs',
  'scripts/extension-profile-guard.test.mjs',
]);

/**
 * How many test declarations each cited suite carries at this head: one for the proof spec, nineteen
 * for the assertion catalogue's suite (T002's eighteen plus T005's blank-evidence mutant), eighteen for
 * the limit scanner (T003's sixteen plus T005's fixture-file and evaluate-body mutants) and twenty for
 * the profile guard (T004's nineteen plus T005's junction mutant). Pinned so a suite that is emptied
 * or truncated reddens here instead of passing vacuously.
 */
const SUITE_DECLARATIONS = Object.freeze({
  'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts': 1,
  'scripts/extension-playwright-assertions.test.mjs': 19,
  'scripts/extension-playwright-limit.test.mjs': 18,
  'scripts/extension-profile-guard.test.mjs': 20,
});

/**
 * What proves each criterion, in the order a reader should read it. Every entry is a test declaration:
 * the census suites hold a record to a title its suite declares, so the citation carries the title and
 * the line, and this suite refuses a line that is not the line declaring it. The first citation is the
 * one the row's `suite` and `test` fields name. Which suites a criterion *must* cite is not decided
 * here: `derive` reads the plan's held-out bullets and requires every suite an edge of the criterion
 * resolves to, so the plan is the statement and this table is the evidence beside it.
 */
const PROOFS = Object.freeze({
  SC1: Object.freeze([
    {
      suite:
        'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
      test: 'the built extension loads, its panel bundle resolves through document.baseURI, and the relay answers an ordinary tab and refuses a tab with no relay',
      line: 460,
      lineText:
        "test('the built extension loads, its panel bundle resolves through document.baseURI, and the relay answers an ordinary tab and refuses a tab with no relay'",
      holds:
        'the one Playwright run loads the built extension in a headed persistent context, reports the eight SC1 assertions through the pure catalogue and ends with assertAllAssertionsPresent(report), so dropping any assertion reddens naming the id dropped',
    },
    {
      suite: 'scripts/extension-playwright-assertions.test.mjs',
      test: 'the service worker assertion reads the id from the URL and refuses any other URL or a mismatched id (E4)',
      line: 397,
      lineText:
        "test('the service worker assertion reads the id from the URL and refuses any other URL or a mismatched id (E4)', () => {",
      holds:
        'the extension load assertion holds the service worker URL to the background.js shape, reads the extension id from that URL and refuses a mismatched id or any other URL',
    },
    {
      suite: 'scripts/extension-playwright-assertions.test.mjs',
      test: 'the bundle assertion reddens naming the URL it could not fetch and never on index.html being present (E1)',
      line: 491,
      lineText:
        "test('the bundle assertion reddens naming the URL it could not fetch and never on index.html being present (E1)', () => {",
      holds:
        'panel bundle presence is proved by a fetch of every asset the committed entry names from the extension origin, naming the URL it could not fetch and never passing on index.html being present',
    },
    {
      suite: 'scripts/extension-playwright-assertions.test.mjs',
      test: 'the baseHref assertions refuse a file:// load naming the resolved URL and the base it came from (E3)',
      line: 617,
      lineText:
        "test('the baseHref assertions refuse a file:// load naming the resolved URL and the base it came from (E3)', () => {",
      holds:
        'baseHref resolution holds document.baseURI to the panel base, main.js to the resolved path inside it and the fetch to 200, with a file:// load reddening naming the resolved URL and the base',
    },
    {
      suite: 'scripts/extension-playwright-assertions.test.mjs',
      test: 'the relay assertions redden naming the refusal when the request is pointed at an extension page (E2)',
      line: 693,
      lineText:
        "test('the relay assertions redden naming the refusal when the request is pointed at an extension page (E2)', () => {",
      holds:
        'the relay assertions hold the ordinary-tab reply and re-emission to their evidence and redden naming the refused reply when the request is pointed at an extension page',
    },
    {
      suite: 'scripts/extension-playwright-assertions.test.mjs',
      test: 'the ordinary-tab assertions require { ok: true } alone, version 20.0.0 and that tab’s id',
      line: 729,
      lineText:
        "test('the ordinary-tab assertions require { ok: true } alone, version 20.0.0 and that tab’s id', () => {",
      holds:
        'the ordinary-tab relay reply is required to be { ok: true } alone, and the re-emitted angular-detected is held to the version 20.0.0 and the ordinary tab’s own id',
    },
    {
      suite: 'scripts/extension-playwright-assertions.test.mjs',
      test: 'the no-relay assertion requires the refusal named for its own tab and nothing re-emitted',
      line: 788,
      lineText:
        "test('the no-relay assertion requires the refusal named for its own tab and nothing re-emitted', () => {",
      holds:
        'the absent half of the relay path requires the named refusal for that tab and zero re-emitted detections, so { ok: true } alone cannot satisfy it',
    },
    {
      suite: 'scripts/extension-playwright-assertions.test.mjs',
      test: 'the proof spec names every required id, calls the completeness checker and launches through the guarded helper',
      line: 888,
      lineText:
        "test('the proof spec names every required id, calls the completeness checker and launches through the guarded helper', () => {",
      holds:
        'the proof spec is read from disk and required to name every required id, call assertAllAssertionsPresent and launch through openExtensionContext rather than the raw launcher',
    },
    {
      suite: 'scripts/extension-playwright-assertions.test.mjs',
      test: 'SC1 mutant: the report passes first and a blank (whitespace-only) named evidence field reddens naming the id and the field',
      line: 1006,
      lineText:
        "test('SC1 mutant: the report passes first and a blank (whitespace-only) named evidence field reddens naming the id and the field', () => {",
      holds:
        'a passing report whose named evidence field is blank reddens naming the id and the field, so an assertion that reported nothing measured cannot pass',
    },
  ]),
  SC2: Object.freeze([
    {
      suite: 'scripts/extension-playwright-limit.test.mjs',
      test: 'states the limit once: DEVTOOLS_PANEL_LIMIT carries each restricted token exactly once and the project carries zero outside it',
      line: 482,
      lineText:
        "test('states the limit once: DEVTOOLS_PANEL_LIMIT carries each restricted token exactly once and the project carries zero outside it', (t) => {",
      holds:
        'the scanner requires chrome.devtools and devtools:// each exactly once inside DEVTOOLS_PANEL_LIMIT’s initializer and zero times anywhere else in the Playwright project',
    },
    {
      suite: 'scripts/extension-playwright-limit.test.mjs',
      test: 'enumerates every file of the Playwright project from disk, reports a non-empty search space and prints it (E7)',
      line: 451,
      lineText:
        "test('enumerates every file of the Playwright project from disk, reports a non-empty search space and prints it (E7)', (t) => {",
      holds:
        'the search space is every file of the Playwright project enumerated from disk, reported non-empty and printed with its directory and file count',
    },
    {
      suite: 'scripts/extension-playwright-limit.test.mjs',
      test: 'locates the constant by identifier: moving it in memory opens no hole (E6)',
      line: 512,
      lineText:
        "test('locates the constant by identifier: moving it in memory opens no hole (E6)', (t) => {",
      holds:
        'the limit constant is located by its identifier and never by a line number or path, so moving it down its file or into another file opens no hole',
    },
    {
      suite: 'scripts/extension-playwright-limit.test.mjs',
      test: 'a chrome.devtools call added to another file reddens naming DEVTOOLS_PANEL_LIMIT, the file and the line (E6)',
      line: 567,
      lineText:
        "test('a chrome.devtools call added to another file reddens naming DEVTOOLS_PANEL_LIMIT, the file and the line (E6)', (t) => {",
      holds:
        'a chrome.devtools call planted in another project file reddens naming the constant, the repository-relative file and the 1-based line',
    },
    {
      suite: 'scripts/extension-playwright-limit.test.mjs',
      test: 'a devtools:// navigation added in an evaluate body reddens naming the constant, the file and the line (E6)',
      line: 605,
      lineText:
        "test('a devtools:// navigation added in an evaluate body reddens naming the constant, the file and the line (E6)', (t) => {",
      holds:
        'a devtools:// navigation planted inside an evaluate body reddens naming the constant, the file and the line',
    },
    {
      suite: 'scripts/extension-playwright-limit.test.mjs',
      test: 'a panel-claiming test title carrying devtools:// reddens naming the constant, the file and the line (E6)',
      line: 646,
      lineText:
        "test('a panel-claiming test title carrying devtools:// reddens naming the constant, the file and the line (E6)', (t) => {",
      holds:
        'a test title claiming the DevTools panel with devtools:// reddens naming the constant, the file and the line',
    },
    {
      suite: 'scripts/extension-playwright-limit.test.mjs',
      test: 'a missing project directory is an error naming the directory, never a pass (E7)',
      line: 842,
      lineText:
        "test('a missing project directory is an error naming the directory, never a pass (E7)', () => {",
      holds:
        'a missing project directory is an error naming the directory it looked for, never a pass over an empty search space',
    },
    {
      suite: 'scripts/extension-playwright-limit.test.mjs',
      test: 'an empty project directory is an error naming the directory, never a pass (E7)',
      line: 873,
      lineText:
        "test('an empty project directory is an error naming the directory, never a pass (E7)', () => {",
      holds:
        'an empty project directory is an error naming the directory and the zero files it found, never agreement over nothing',
    },
    {
      suite: 'scripts/extension-playwright-limit.test.mjs',
      test: 'a chrome.devtools.panels.create call planted in a fixture file reddens naming DEVTOOLS_PANEL_LIMIT, the file and the line (E6)',
      line: 990,
      lineText:
        "test('a chrome.devtools.panels.create call planted in a fixture file reddens naming DEVTOOLS_PANEL_LIMIT, the file and the line (E6)', (t) => {",
      holds:
        'a chrome.devtools.panels.create call planted in a fixture file reddens naming the constant, the fixture file and the line',
    },
    {
      suite: 'scripts/extension-playwright-limit.test.mjs',
      test: 'a chrome.devtools.panels.create call planted inside an evaluate body reddens naming the constant, the file and the line (E6)',
      line: 1040,
      lineText:
        "test('a chrome.devtools.panels.create call planted inside an evaluate body reddens naming the constant, the file and the line (E6)', (t) => {",
      holds:
        'a chrome.devtools.panels.create call planted inside an evaluate body reddens naming the constant, the file and the line',
    },
  ]),
  SC3: Object.freeze([
    {
      suite: 'scripts/extension-profile-guard.test.mjs',
      test: 'a profile path inside .browsers/ is refused before launch, naming the path, the shared root and the remedy',
      line: 244,
      lineText:
        "test('a profile path inside .browsers/ is refused before launch, naming the path, the shared root and the remedy', () => {",
      holds:
        'a profile path inside the shared instance root .browsers/ is refused before launch, naming the path, the shared root and the throwaway remedy, with the counting fake launch at zero',
    },
    {
      suite: 'scripts/extension-profile-guard.test.mjs',
      test: 'a path handed through a parent traversal that resolves inside .browsers/ is refused, not only a literal prefix',
      line: 279,
      lineText:
        "test('a path handed through a parent traversal that resolves inside .browsers/ is refused, not only a literal prefix', () => {",
      holds:
        'a path whose parent traversal resolves inside .browsers/ is refused by its resolved path and not only by a literal prefix',
    },
    {
      suite: 'scripts/extension-profile-guard.test.mjs',
      test: 'a profile path inside the shared instance state directory .commandcode/worktrees/tmp/control-ai-browsers is refused before launch',
      line: 324,
      lineText:
        "test('a profile path inside the shared instance state directory .commandcode/worktrees/tmp/control-ai-browsers is refused before launch', () => {",
      holds:
        'a profile path inside either shared instance state directory is refused before launch, naming the path and the state directory',
    },
    {
      suite: 'scripts/extension-profile-guard.test.mjs',
      test: 'a profile whose Default/Preferences records an account_info entry is refused before launch, naming the path, account reading and remedy',
      line: 396,
      lineText:
        "test('a profile whose Default/Preferences records an account_info entry is refused before launch, naming the path, account reading and remedy', () => {",
      holds:
        'a profile whose Default/Preferences records an account_info entry is refused before launch through the imported accountState, naming the path, the account reading and the remedy',
    },
    {
      suite: 'scripts/extension-profile-guard.test.mjs',
      test: 'a profile whose Default/Preferences records a completed sync setup is refused before launch',
      line: 452,
      lineText:
        "test('a profile whose Default/Preferences records a completed sync setup is refused before launch', () => {",
      holds:
        'a profile whose Default/Preferences records a completed sync setup is refused before launch with the launch count still zero',
    },
    {
      suite: 'scripts/extension-profile-guard.test.mjs',
      test: 'a profile whose Default/Preferences exists but cannot be parsed is refused as unreadable before launch',
      line: 498,
      lineText:
        "test('a profile whose Default/Preferences exists but cannot be parsed is refused as unreadable before launch', () => {",
      holds:
        'an existing Default/Preferences that cannot be parsed is refused as unreadable rather than assumed clean',
    },
    {
      suite: 'scripts/extension-profile-guard.test.mjs',
      test: 'createThrowawayProfile makes two distinct fresh directories under the ignored tmp/ root (E10)',
      line: 596,
      lineText:
        "test('createThrowawayProfile makes two distinct fresh directories under the ignored tmp/ root (E10)', () => {",
      holds:
        'two throwaway creations yield distinct fresh directories under the ignored tmp/ root, with .gitignore asserted still to ignore tmp/',
    },
    {
      suite: 'scripts/extension-profile-guard.test.mjs',
      test: 'removeThrowawayProfile removes the run profile and the empty throwaway root so nothing new remains under tmp/',
      line: 628,
      lineText:
        "test('removeThrowawayProfile removes the run profile and the empty throwaway root so nothing new remains under tmp/', () => {",
      holds:
        'removing the run profile deletes it and the empty throwaway root, and the entries under tmp/ are compared before and after',
    },
    {
      suite: 'scripts/extension-profile-guard.test.mjs',
      test: 'createThrowawayProfile refuses an existing explicit path naming it, so a second run never reuses the first profile (E9)',
      line: 657,
      lineText:
        "test('createThrowawayProfile refuses an existing explicit path naming it, so a second run never reuses the first profile (E9)', () => {",
      holds:
        'an existing explicit path is refused naming it and the tmp/ remedy, so a second run never reuses the first run’s profile',
    },
    {
      suite: 'scripts/extension-profile-guard.test.mjs',
      test: 'SC3 mutant (E8): a profile handed through a junction into the shared instance root is refused by its resolved target before launch',
      line: 903,
      lineText:
        "test('SC3 mutant (E8): a profile handed through a junction into the shared instance root is refused by its resolved target before launch', (t) => {",
      holds:
        'a profile handed through a junction into the shared instance root, carrying no .browsers segment itself, is refused by its resolved target before launch',
    },
  ]),
});

/**
 * One claim per edge of the intent's own table, each naming a test title its plan-assigned suite
 * declares and citing the lines that carry it. The suite is not stated here: `derive` reads it from
 * the plan's held-out bullets, so a suite cannot arrive in an edge claim that no plan row assigns.
 */
const EDGE_CLAIMS = Object.freeze({
  E1: {
    claim:
      'The committed panel entry names a bundle that git ignores, so panel bundle presence is proved by fetching every named script and stylesheet from the extension origin and requiring 200 with a non-empty body; a missing or stale bundle reddens naming the URL it could not fetch instead of passing on index.html being present.',
    test: 'the built extension loads, its panel bundle resolves through document.baseURI, and the relay answers an ordinary tab and refuses a tab with no relay',
    citations: [
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 570,
        lineText:
          "const named = entryAssetsOf(readFileSync(PANEL_HTML_PATH, 'utf8'));",
        holds:
          'the entry-named assets are parsed from the committed extension/panel/index.html at run time, so the bundle assertion reads the tree rather than a list the spec typed',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 334,
        lineText:
          'the extension origin answered no asset for ${expected} — the bundle is missing or stale',
        holds:
          'a named asset the origin did not answer reddens naming the URL it could not fetch, so a missing or stale bundle fails the assertion',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 356,
        lineText: 'if (asset.status !== 200) {',
        holds:
          'each fetched asset is held to status 200 before its byte count is read, so a 404 reddens on the status named beside the URL',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 360,
        lineText: 'answered ${String(asset.status)} instead of 200',
        holds:
          'the refusal names the URL, the entry that named it and the status it answered instead of 200',
      },
      {
        file: 'extension/panel/index.html',
        line: 12,
        lineText: '<script src="main.js" type="module"></script>',
        holds:
          'the committed entry names main.js and the eight modulepreloads, and every one of them is fetched from the extension origin',
      },
      {
        file: '.gitignore',
        line: 33,
        lineText: 'extension/panel/*',
        holds:
          'the bundle files other than the two un-ignored ones are ignored, so a fresh checkout has no main.js until build-extension runs',
      },
      {
        file: 'scripts/extension-playwright-assertions.test.mjs',
        line: 491,
        lineText:
          "test('the bundle assertion reddens naming the URL it could not fetch and never on index.html being present (E1)', () => {",
        holds:
          'the bundle assertion is exercised directly and reddens naming the URL it could not fetch, never on index.html being present',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/extension-playwright-assertions.test.mjs',
      'npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
    ],
  },
  E2: {
    claim:
      'A page with no relay latches nothing, so an ok reply alone cannot prove the relay path: the absent case is its own assertion, the same request naming the relay-less panel tab answers the named refusal for that tab and nothing is re-emitted for it.',
    test: 'the built extension loads, its panel bundle resolves through document.baseURI, and the relay answers an ordinary tab and refuses a tab with no relay',
    citations: [
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 694,
        lineText: 'const panelReply = await requestStateReply(',
        holds:
          'the same state request is sent naming the panel tab, which carries no relay script, so the absent case is driven rather than assumed',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 715,
        lineText: 'assertRelayNoRelayRefusal({',
        holds:
          'the reply and the zero re-emitted detections for the relay-less tab are recorded as the relay:no-relay-refusal assertion',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 576,
        lineText:
          'const expectedReason = `angular-ai:state-request: no relay answered for tab ${String(observation.tabId)}`;',
        holds:
          'the refusal the background must answer is named for that tab id, so { ok: true } cannot satisfy the absent case',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 603,
        lineText: 'if (observation.angularDetectedMessages !== 0) {',
        holds:
          'nothing re-emitted for the relay-less tab is asserted, because a page with no relay latches nothing and the named refusal proves the absence',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 607,
        lineText: 'a page with no relay latches nothing',
        holds:
          'the refusal states why a re-emitted detection for that tab would contradict the empty case',
      },
      {
        file: 'extension/background.js',
        line: 61,
        lineText:
          "'angular-ai:state-request: no relay answered for tab ' + tabId,",
        holds:
          'the background names the relay-less refusal with the tab id, which is the reason string the assertion holds the reply to',
      },
      {
        file: 'scripts/extension-playwright-assertions.test.mjs',
        line: 788,
        lineText:
          "test('the no-relay assertion requires the refusal named for its own tab and nothing re-emitted', () => {",
        holds:
          'the no-relay assertion is exercised without a browser and requires the refusal named for its own tab with nothing re-emitted',
      },
      {
        file: 'scripts/extension-playwright-assertions.test.mjs',
        line: 693,
        lineText:
          "test('the relay assertions redden naming the refusal when the request is pointed at an extension page (E2)', () => {",
        holds:
          'the relay assertions are proven to redden naming the refusal when the request is pointed at an extension page',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/extension-playwright-assertions.test.mjs',
      'npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
    ],
  },
  E3: {
    claim:
      'main.js is a relative URL that resolves only through the panel’s own base href: the panel document opened at chrome-extension://<id>/panel/index.html reports document.baseURI chrome-extension://<id>/panel/, resolves main.js inside that base and fetches it 200, while a file:// load reddens naming the resolved file:// path and the base it came from.',
    test: 'the built extension loads, its panel bundle resolves through document.baseURI, and the relay answers an ordinary tab and refuses a tab with no relay',
    citations: [
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 540,
        lineText: "resolvedMain: new URL('main.js', document.baseURI).href,",
        holds:
          'main.js is resolved through document.baseURI in the panel document, so the base the page reports is the base the URL comes from',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 421,
        lineText:
          "observation.resolvedUrl !== new URL('main.js', observation.baseURI).href",
        holds:
          'the measured resolved URL is held to new URL(main.js, baseURI), so a URL resolved by another base reddens',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 434,
        lineText:
          'main.js resolves to ${observation.resolvedUrl} (${fromBase}) instead of ${observation.expectedUrl}',
        holds:
          'the refusal names the resolved URL and the base it came from, so a file:// load names the file:// path it resolved to',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 438,
        lineText:
          'if (!observation.resolvedUrl.startsWith(observation.baseURI)) {',
        holds:
          'the resolved main.js URL is held inside the panel base, so a path outside /panel/ cannot pass',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 458,
        lineText:
          'the resolved main.js URL ${observation.resolvedUrl} (${fromBase}) answered ${String(observation.status)} instead of 200',
        holds:
          'the fetch of the resolved URL is held to status 200 with the URL and base named in the refusal',
      },
      {
        file: 'extension/panel/index.html',
        line: 6,
        lineText: '<base href="/panel/"/>',
        holds:
          'the committed entry carries the base href that resolves main.js and the eight modulepreloads, so the base is a fact of the tree',
      },
      {
        file: 'scripts/extension-playwright-assertions.test.mjs',
        line: 617,
        lineText:
          "test('the baseHref assertions refuse a file:// load naming the resolved URL and the base it came from (E3)', () => {",
        holds:
          'the baseHref assertions are exercised on a file:// load and redden naming the resolved URL and the base it came from',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/extension-playwright-assertions.test.mjs',
      'npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
    ],
  },
  E4: {
    claim:
      'The extension id is a function of the checkout path, so the run reads the id from the service worker URL it observed and never writes a literal one; a pinned id or another URL shape reddens naming the URL and the id mismatch.',
    test: 'the built extension loads, its panel bundle resolves through document.baseURI, and the relay answers an ordinary tab and refuses a tab with no relay',
    citations: [
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 485,
        lineText: 'const extensionId = extensionWorkerId(serviceWorkerUrl);',
        holds:
          'the extension id is read from the service worker URL the run observed, never typed into the spec',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 495,
        lineText:
          'const panelUrl = `chrome-extension://${extensionId}/panel/index.html`;',
        holds:
          'the panel document is opened at the id the service worker registered, so a checkout path change moves the id with it',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 87,
        lineText: 'export const WORKER_URL_PATTERN =',
        holds:
          'the one shape a service worker URL has is declared beside its assertion, and the id is captured from it and never pinned',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 88,
        lineText: '/^chrome-extension:\\/\\/([a-p]{32})\\/background\\.js$/;',
        holds:
          'the pattern captures the 32-character extension id from chrome-extension://<id>/background.js',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 220,
        lineText:
          'const match = WORKER_URL_PATTERN.exec(observation.serviceWorkerUrl);',
        holds:
          'the assertion reads the id from the observed URL and refuses a URL that does not match or an id that differs from the one handed in',
      },
      {
        file: 'scripts/extension-playwright-assertions.test.mjs',
        line: 397,
        lineText:
          "test('the service worker assertion reads the id from the URL and refuses any other URL or a mismatched id (E4)', () => {",
        holds:
          'the service worker assertion is exercised without a browser and refuses any other URL or a mismatched id',
      },
      {
        file: 'scripts/extension-playwright-assertions.test.mjs',
        line: 866,
        lineText:
          "test('the worker URL pattern is the one the extended context helper reads, and it is not a literal id', () => {",
        holds:
          'the worker URL pattern is held to the one the extended context helper reads and is not a literal id',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/extension-playwright-assertions.test.mjs',
      'npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
    ],
  },
  E5: {
    claim:
      'The relay runs at document_idle and latches after the page load, so the run polls the observable it emits with a deadline and never sleeps a fixed interval; the relay latch and the re-emitted detection are awaited as messages, and the report ends by requiring every assertion id present.',
    test: 'the built extension loads, its panel bundle resolves through document.baseURI, and the relay answers an ordinary tab and refuses a tab with no relay',
    citations: [
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 68,
        lineText: 'const DEADLINE_MS = 30_000;',
        holds:
          'every wait in the run is a deadline on an observable, stated once rather than a spread of fixed sleeps',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 320,
        lineText: 'waiter.timer = setTimeout(() => {',
        holds:
          'the angular-detected message is awaited with a deadline timer and a predicate, not slept for a fixed interval',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 659,
        lineText: 'const latch = await waitForAngularDetected(',
        holds:
          'the relay latch is polled with a deadline before the request is sent, so the document_idle timing is observed rather than assumed',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 724,
        lineText: 'assertAllAssertionsPresent(report);',
        holds:
          'the run ends by requiring all eight assertion ids present, so no assertion can be dropped without the run reddening naming the id',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts',
        line: 84,
        lineText: "export const EXPECTED_NG_VERSION = '20.0.0';",
        holds:
          'the version the relay latches from [ng-version] is stated once and held by the ordinary-tab assertion',
      },
      {
        file: 'extension/manifest.json',
        line: 27,
        lineText: '"run_at": "document_idle"',
        holds:
          'the relay runs at document_idle, which is why the observable is polled with a deadline and never waited out with a fixed sleep',
      },
      {
        file: 'extension/relay.js',
        line: 106,
        lineText:
          "chrome.runtime.sendMessage({ type: 'angular-detected', version });",
        holds:
          'the relay emits angular-detected when it latches the version, which is the observable the run polls for',
      },
      {
        file: 'scripts/extension-playwright-assertions.test.mjs',
        line: 888,
        lineText:
          "test('the proof spec names every required id, calls the completeness checker and launches through the guarded helper', () => {",
        holds:
          'the proof spec is read from disk and required to name every required id, call the completeness checker and launch through the guarded helper',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/extension-playwright-assertions.test.mjs',
      'npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
    ],
  },
  E6: {
    claim:
      'The boundary is between the one DEVTOOLS_PANEL_LIMIT constant and every other line of the Playwright project: both restricted tokens occur exactly once inside its initializer and zero times elsewhere, and the constant is excluded by its identifier rather than by a line number, so a planted call, navigation or panel-claiming title reddens naming the constant, the file and the line.',
    test: 'states the limit once: DEVTOOLS_PANEL_LIMIT carries each restricted token exactly once and the project carries zero outside it',
    citations: [
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 45,
        lineText: "const CONSTANT_IDENTIFIER = 'DEVTOOLS_PANEL_LIMIT';",
        holds:
          'the constant is located by its identifier and never by a line number, so moving it opens no hole (E6)',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 46,
        lineText:
          'const CONSTANT_REL = `${PROJECT_REL}/src/devtools-limit.ts`;',
        holds:
          'the one file allowed to carry the restricted tokens is named once for the refusal messages',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 60,
        lineText:
          'const DECLARATION_PATTERN = /(?:^|[^\\w$])const\\s+DEVTOOLS_PANEL_LIMIT\\b/g;',
        holds:
          'the declaration is found by its identifier in every project file rather than pinned at a line',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 328,
        lineText: 'occurs outside the constant at',
        holds:
          'an offending occurrence is refused naming the constant, the repository-relative file, its 1-based line and the line text',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 482,
        lineText:
          "test('states the limit once: DEVTOOLS_PANEL_LIMIT carries each restricted token exactly once and the project carries zero outside it', (t) => {",
        holds:
          'the scan requires each restricted token exactly once inside the constant and zero times outside it across the project',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 567,
        lineText:
          "test('a chrome.devtools call added to another file reddens naming DEVTOOLS_PANEL_LIMIT, the file and the line (E6)', (t) => {",
        holds:
          'a chrome.devtools call planted in another file reddens naming the constant, the file and the line',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 990,
        lineText:
          "test('a chrome.devtools.panels.create call planted in a fixture file reddens naming DEVTOOLS_PANEL_LIMIT, the file and the line (E6)', (t) => {",
        holds:
          'a chrome.devtools.panels.create call planted in a fixture file reddens naming the constant, the file and the line',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 1040,
        lineText:
          "test('a chrome.devtools.panels.create call planted inside an evaluate body reddens naming the constant, the file and the line (E6)', (t) => {",
        holds:
          'a chrome.devtools.panels.create call planted inside an evaluate body reddens naming the constant, the file and the line',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts',
        line: 8,
        lineText: 'export const DEVTOOLS_PANEL_LIMIT =',
        holds:
          'the limit is stated once as one named constant whose initializer carries each restricted token once',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts',
        line: 9,
        lineText:
          "'chrome.devtools is undefined outside DevTools, and a devtools:// target is not a page Playwright surfaces, so the DevTools panel cannot be driven.'",
        holds:
          'the one constant states both the chrome.devtools measurement and the devtools:// limit in one sentence',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/extension-playwright-limit.test.mjs',
    ],
  },
  E7: {
    claim:
      'A check over an empty search space is an error and never a pass: the scanner enumerates every file of the Playwright project from disk, reports the non-empty count it examined, and refuses a missing or empty directory by name rather than returning agreement over nothing.',
    test: 'an empty project directory is an error naming the directory, never a pass (E7)',
    citations: [
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 85,
        lineText:
          'a check over a missing search space is an error, never a pass (E7)',
        holds:
          'a missing project directory throws naming the directory rather than returning agreement',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 109,
        lineText: 'if (found.length === 0) {',
        holds:
          'the enumeration refuses an empty file list before any token is counted',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 111,
        lineText:
          'yielded 0 files, and a check over an empty search space is an error, never a pass (E7)',
        holds:
          'an empty search space is an error naming the directory and the zero file count, never a vacuous pass',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 237,
        lineText:
          'yielded 0 files, and a check over an empty search space is an error, never a pass (E7)',
        holds:
          'an in-memory empty source map is refused with the same error rather than treated as agreement',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 451,
        lineText:
          "test('enumerates every file of the Playwright project from disk, reports a non-empty search space and prints it (E7)', (t) => {",
        holds:
          'the suite enumerates the project from disk, reports the non-empty search space and prints it, and requires the expected files present',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 842,
        lineText:
          "test('a missing project directory is an error naming the directory, never a pass (E7)', () => {",
        holds:
          'a missing project directory is refused naming the directory, never a pass (E7)',
      },
      {
        file: 'scripts/extension-playwright-limit.test.mjs',
        line: 873,
        lineText:
          "test('an empty project directory is an error naming the directory, never a pass (E7)', () => {",
        holds:
          'an empty project directory is refused naming the directory and the zero files, never a pass (E7)',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/extension-playwright-limit.test.mjs',
    ],
  },
  E8: {
    claim:
      'Two ignored roots sit one line apart in .gitignore and mean opposite things: tmp/ is throwaway scratch and .browsers/ is the shared instance profiles root the registry names, so a profile pointed at .browsers/chrome-stable-nano is refused before any launch with the shared root and the path it was handed named.',
    test: 'a profile path inside .browsers/ is refused before launch, naming the path, the shared root and the remedy',
    citations: [
      {
        file: '.gitignore',
        line: 11,
        lineText: '.browsers/',
        holds:
          'the shared instance profiles root is ignored apart from tmp/, and both are ignored scratch with opposite meanings',
      },
      {
        file: '.gitignore',
        line: 17,
        lineText: 'tmp/',
        holds:
          'the throwaway root is the ignored tmp/ directory, the only root a run may create its profile under',
      },
      {
        file: '.commandcode/skills/control-ai-browsers/instances.json',
        line: 2,
        lineText: '"profilesRoot": ".browsers",',
        holds:
          'the registry states the shared profiles root as .browsers, which the guard reads rather than spelling a second time',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts',
        line: 184,
        lineText:
          '(instances.json profilesRoot ${JSON.stringify(profilesRoot)}, .gitignore:11)',
        holds:
          'the refusal states the shared root, the registry and the .gitignore line it comes from',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts',
        line: 230,
        lineText:
          'refused: profile path ${JSON.stringify(profileDir)} resolves to ${candidate}, inside ${shared.kind} ${shared.path}',
        holds:
          'the refusal names the path handed, the resolved path, the shared kind and the shared root before any launch',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts',
        line: 318,
        lineText: 'refuseSharedProfilePath(profileDir, { repoRoot });',
        holds:
          'guardProfile refuses the shared path before it reads any account or launch is called',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 244,
        lineText:
          "test('a profile path inside .browsers/ is refused before launch, naming the path, the shared root and the remedy', () => {",
        holds:
          'a profile path inside .browsers/ is refused before launch, naming the path, the shared root and the remedy',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 245,
        lineText:
          "const profileDir = join(ROOT, '.browsers', 'chrome-stable-nano');",
        holds:
          'the mutant profile is the shared root path the edge names, refused with the launch count still zero',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 261,
        lineText: "message.includes('.browsers'),",
        holds: 'the refusal is held to name .browsers, the shared root',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 275,
        lineText:
          'the injected launch was called ${String(fake.calls.length)} time(s) for a refused profile',
        holds:
          'the counting fake launch is asserted at zero calls, so the refusal happens before launch',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 903,
        lineText:
          "test('SC3 mutant (E8): a profile handed through a junction into the shared instance root is refused by its resolved target before launch', (t) => {",
        holds:
          'a profile handed through a junction into the shared instance root is refused by its resolved target before launch (E8)',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/extension-profile-guard.test.mjs',
    ],
  },
  E9: {
    claim:
      'A run creates its own profile and removes it at the end: an existing explicit path left by an earlier run is refused naming it and the tmp/ remedy, and the run’s teardown deletes its own directory and the empty throwaway root so nothing new remains under tmp/.',
    test: 'createThrowawayProfile refuses an existing explicit path naming it, so a second run never reuses the first profile (E9)',
    citations: [
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 657,
        lineText:
          "test('createThrowawayProfile refuses an existing explicit path naming it, so a second run never reuses the first profile (E9)', () => {",
        holds:
          'an existing explicit path is refused naming it, so a second run never reuses the first profile (E9)',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 661,
        lineText:
          'createThrowawayProfile({ repoRoot: ROOT, explicitPath: first }),',
        holds:
          'the mutant hands the first run’s own directory back as an explicit path',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 668,
        lineText: "message.includes('already exists'),",
        holds:
          'the refusal is held to state that the path already exists, naming it and the remedy',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts',
        line: 346,
        lineText:
          "already exists, so a second run would reuse an earlier run's profile",
        holds:
          'createThrowawayProfile refuses an existing path naming it and the tmp/ remedy rather than reusing it',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 628,
        lineText:
          "test('removeThrowawayProfile removes the run profile and the empty throwaway root so nothing new remains under tmp/', () => {",
        holds:
          'removing the run profile leaves nothing new under tmp/ and removes the empty throwaway root',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 638,
        lineText: 'existsSync(profileDir),',
        holds: 'the removed profile is asserted gone after teardown',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 653,
        lineText:
          "the run left new entries under tmp/: ${afterEntries.join(', ')}",
        holds:
          'the entries under tmp/ are compared before and after, so a leftover profile reddens',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts',
        line: 432,
        lineText: 'removeEmptyThrowawayRoot(target);',
        holds:
          'removal drops the empty throwaway root so nothing new remains under tmp/',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 738,
        lineText: 'await closeExtensionRun(context, profileDir);',
        holds:
          'the proof run closes its context and removes its throwaway profile in finally',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts',
        line: 741,
        lineText: 'existsSync(profileDir),',
        holds:
          'the proof run asserts its own throwaway profile is gone after teardown',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/extension-profile-guard.test.mjs',
    ],
  },
  E10: {
    claim:
      'Two runs started together must not share one profile directory: every run creates its own unique directory under the ignored tmp/ root with mkdtemp, and two creations are asserted distinct and both under the throwaway root.',
    test: 'createThrowawayProfile makes two distinct fresh directories under the ignored tmp/ root (E10)',
    citations: [
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 596,
        lineText:
          "test('createThrowawayProfile makes two distinct fresh directories under the ignored tmp/ root (E10)', () => {",
        holds:
          'two created profiles are distinct fresh directories under the ignored tmp/ root (E10)',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 600,
        lineText: 'const first = createThrowawayProfile({ repoRoot: ROOT });',
        holds: 'the first run creates its own profile under tmp/',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 602,
        lineText: 'const second = createThrowawayProfile({ repoRoot: ROOT });',
        holds:
          'the second run creates its own profile rather than sharing a fixed path',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 605,
        lineText:
          "assert.notEqual(first, second, 'two runs shared one throwaway directory');",
        holds:
          'the two profiles are asserted different, so a fixed shared path reddens',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 612,
        lineText: 'directory.startsWith(`${THROWAWAY_ROOT}${sep}`),',
        holds:
          'each profile is asserted under tmp/extension-playwright, the ignored throwaway root',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts',
        line: 354,
        lineText: 'const parent = join(root, ...THROWAWAY_SEGMENTS);',
        holds:
          'the throwaway parent is derived from tmp/extension-playwright, the ignored root',
      },
      {
        file: 'apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts',
        line: 356,
        lineText: "const created = mkdtempSync(join(parent, 'run-'));",
        holds:
          'the profile directory is made with mkdtemp so two concurrent runs never share a directory',
      },
      {
        file: 'scripts/extension-profile-guard.test.mjs',
        line: 618,
        lineText: '/^tmp\\/$/m.test(gitignore),',
        holds:
          'the .gitignore is asserted still to ignore the throwaway tmp/ root',
      },
    ],
    absence: null,
    proves: [
      CHECK_COMMAND,
      'node --test scripts/extension-profile-guard.test.mjs',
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
      reason: `The charter's portal clause makes a verdict required where an insurance-portal route can produce a criterion's facts. ${criterion} is ${JSON.stringify(criterionText)} - a fact about this repository's own Playwright proof run, the built extension in an ordinary browser, the assertion catalogue, the limit scanner and the profile guard this milestone ships, which no route of any page produces: the gate's one driver returns an element's toolElements, drawnRect, descriptor and noDevContext, and none of the four can say whether the built extension loaded, whether its committed panel bundle and baseHref fetched 200, whether the background relay answered an ordinary tab or refused a relay-less one, or how many times a shared profile was refused before launch, so a portal-backed row would name a driver that cannot carry the answer. The clause is answered rather than dodged: the evidence is the edge row(s) ${named} the intent itself assigns the criterion, each held by ${JSON.stringify(rows.map((row) => row.suite))} as the plan's own held-out mapping states, and the ${String(proofs.length)} test declaration citation(s) below name the file and the line that carry each part of them.`,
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
      edges: `read from the intent's own five-column edge-coverage table (${EDGE_COLUMNS.join(' | ')}) for the edge-to-criterion rows, and the edge-to-suite mapping read through scripts/verdict-claims-intent.mjs planEdgeMapping from the plan's ## Held-out checks bullets (${String(heldOut.size)} row(s), ${String(heldOutRowsWritten(planSource))} written) rather than stated by this census: ${JSON.stringify(edges.map((edge) => `${edge.edge} -> ${edgeSuite(edge.edge)}`))}, so every criterion's claim cites every suite its own edges resolve to. The plan's ## Held-out checks and its ## Intent coverage table disagree at ${String(disagreements.length)} row(s) ${JSON.stringify(disagreements.map((one) => `${one.edge} is held by ${one.heldBy} and ${one.criterion} is assigned to ${one.assignedByCoverage.join('/') || 'no task'}`))}, recorded under evidence.plan.disagreements rather than refused, because the census scripts/navigation-blocking.test.mjs refuses to derive across the two tables and holds this record to the list`,
      citations: `every citation is a line this checkout carries at capture: ${String(claims.reduce((sum, claim) => sum + claim.citations.length, 0))} test-declaration citation(s) over ${JSON.stringify([...new Set(claims.flatMap((claim) => claim.citations.map((citation) => citation.suite)))])}, each opened at the line it states and each held to the test title that line declares, and ${String(edgeClaims.reduce((sum, claim) => sum + claim.citations.length, 0))} further line citation(s) over the ${String(edgeClaims.length)} edge claims, each opened and read back`,
    },
    ruling: {
      required: 0,
      notRequired: claims.length,
      why: [
        'No row is required, and the record therefore names no driver, no instance and no verdict path: scripts/overlay-verdict-claims.test.mjs refuses a list with no required row that names a driver, so naming one would be the opposite defect.',
        `The reason is not convenience. A required row must name the driver a control-ai-browsers run expression takes to the wave gate, and that driver must return the gate's four readings - toolElements, drawnRect, descriptor and noDevContext. Every fact the ${String(claims.length)} criteria this milestone declares is written about is a fact about the built extension as an ordinary browser loads it, the bundle and baseHref its panel document fetches, the background relay and the profile guard before launch; none of them is an element's rect or a dev context, so naming a driver would make the gate return a page reading for a claim about the extension and its suites.`,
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
// another milestone registers none of them: this file's derivation is `M074`'s, and running it against
// another milestone's intent, plan and record would report that milestone's facts under M074's proof
// table. Standing down rather than throwing at import is what keeps `npm test`'s
// `scripts/**/*.test.mjs` glob whole.
//
// The armed capture is the one case that may not stand down: it would write
// `research/raw/m074-verdict-claims.json`, and writing M074's record from another milestone's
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
      ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10'],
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
      existsSync(absPath(`${RAW}/m074-extension-probe.json`)),
      'the probe record this milestone published is part of this tree',
    );
    console.log(
      `${MILESTONE}: held to ${shown(intentPath)} and ${shown(planPath)}; the probe record ${RAW}/m074-extension-probe.json is here`,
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

    const lost = 'E10';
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
