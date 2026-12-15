---
id: T005
title: Add the mutants that prove each criterion's check bites
wave: 5
status: done
deps: [T002, T003, T004]
agent: build_T005
base: 54326c046a280f6dc6aca960edb7c3f6e28395b8
worktree: null
task_branch: null
files:
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/extension-playwright-limit.test.mjs
  - scripts/extension-profile-guard.test.mjs
---

# T005 — Add the mutants that prove each criterion's check bites

## Context

Each criterion names a mutant that must redden by name, and a check that cannot fail is worse than
a missing check. SC1 says a mutant that drops any one assertion reddens naming the assertion it
dropped. SC2 says a mutant that adds a claim — a `devtools://` navigation, a `chrome.devtools` call,
or a test title asserting the panel — reddens naming the limit constant, the file and the line that
contradicted it; E6 additionally requires the check to exclude the constant by its identifier rather
than by a line number so moving the constant opens no hole, and E7 requires an empty search space to
be an error naming the directory (`scripts/held-out-corpus.mjs:15-17`). SC3 says a mutant that points
the run at a `.browsers/` profile, or at a profile whose `Preferences` names an account or does not
parse, reddens before the persistent context is launched, with no assertion driven (N5); E8 names the
shared root and the path handed, E9 the second-run reuse, and E10 the shared directory between two
concurrent runs.

The three suites this task extends were landed by T002, T003 and T004 and already carry their
baseline pins; this task appends the mutant cases to those same suites so no new suite, record or
`SUITE_DIFF_REASONS` row is owed (N7: every suite changed was declared when it was added, and the
existing rows stay). Every mutation is applied to an in-memory string, a temporary directory under
the OS temp directory or a scratch copy under the ignored `tmp/` root and removed in `finally`; the
tree is never mutated and no tracked file is written. A mutant that survives its pin, or reddens with
a message that does not name the thing the criterion asks it to name, fails the suite.

## Approach

- SC1 mutants in `scripts/extension-playwright-assertions.test.mjs`: build one complete report
  carrying all eight required ids with their named evidence and assert
  `assertAllAssertionsPresent(report)` passes first (so a surviving mutant cannot be credited to a
  broken checker). Then, for each required id in turn, drop that id's result from a copy of the
  report and assert the checker throws with a message naming the dropped id; add the evidence-less
  (empty/blank evidence fields), failed (`ok: false`) and duplicated id cases and assert each
  reddens naming the id. This is the SC1 mutant: dropping any one assertion reddens naming the
  assertion it dropped.
- SC2 mutants in `scripts/extension-playwright-limit.test.mjs`: keep the real project scanner's
  baseline pin first (one declaration, each token once inside the constant, zero outside). Then,
  over temporary copies / an in-memory file map:
  - add a `devtools://` navigation (for example `page.goto('devtools://devtools/bundled/devtools_app.html')`)
    inside a spec body or an `evaluate` body and assert the refusal names `DEVTOOLS_PANEL_LIMIT`, the
    file path and the 1-based line of the added token (E6);
  - add a `chrome.devtools.panels.create(...)` call inside a spec, a fixture or an `evaluate` body
    and assert the same three names;
  - add a test title that carries the restricted token as a panel claim and assert the refusal
    names the constant, the file and the line;
  - move the constant (prepend lines or move its declaration) in a copy and assert the check is
    still green and excludes it by identifier, then add a token before and after it and assert the
    refusal names the line (E6: moving the constant opens no hole);
  - point the scanner at an empty temporary directory and at a missing directory and assert each
    throws naming the directory it found nothing in, never agreement (E7).
- SC3 mutants in `scripts/extension-profile-guard.test.mjs`: with the counting fake launch already
  in the suite, assert each mutant's refusal leaves the launch call count at 0 (no assertion driven)
  and names what the criterion asks:
  - point the profile at `.browsers/chrome-stable-nano` (and at the shared artifact root's
    control-ai-browsers state directory) and assert the refusal names the shared root and the path
    handed (E8);
  - a profile whose `Default/Preferences` records an `account_info` entry and one whose
    `sync.has_setup_completed` is true, each refused naming the path, the account/sync reading and
    the remedy;
  - a `Default/Preferences` that exists but is not valid JSON, refused as unreadable naming the path,
    reason and remedy (never read as "no account");
  - a second run handed a profile directory left by an earlier run refuses naming that directory,
    while a fresh run creates its own new directory and removes it on teardown so nothing remains
    under `tmp/` (E9);
  - two created profile directories differ and an explicit path already in use refuses rather than
    launching a second context (E10).
- Do not weaken, skip or shorten an existing assertion; append the mutants and keep every earlier
  pin unchanged. No new suite is added, so no `SUITE_DIFF_REASONS` row is added here; no record is
  written; no restricted token is added to the Playwright project.

## Interface contract

- `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts` exports `createThrowawayProfile({ repoRoot, explicitPath? })` returning an absolute profile directory under `tmp/`, `guardProfile(profileDir, { repoRoot })` throwing a refusal naming path, reason and remedy when the path is inside `.browsers/`/the shared instance root or an instance state directory, or its `Default/Preferences` records an account or completed sync or is unreadable (judged by `accountState` imported from `.commandcode/skills/control-ai-browsers/scripts/control.mjs`), and `removeThrowawayProfile(profileDir)` removing only a directory the run created. T004 defines them, T002 consumes the profile lifecycle through `extension-context.ts`.
- `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts` exports `openExtensionContext({ profileDir, extensionDir, repoRoot, launch })` which calls `guardProfile` before invoking `launch(profileDir, { headless: false, args: ['--disable-extensions-except=' + extensionDir, '--load-extension=' + extensionDir] })`, `waitForServiceWorker(context, timeoutMs)`, and `extensionWorkerId(workerUrl)` returning the id read from `chrome-extension://<id>/background.js`. T004 defines them, T002 calls them.
- `apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts` exports `REQUIRED_ASSERTION_IDS`, an ordered frozen list of eight assertion ids (`extension-load:service-worker`, `extension-load:manifest`, `panel-bundle:entry-named-assets`, `baseHref:document-base`, `baseHref:resolved-main`, `relay:state-request-ok`, `relay:angular-detected-reemitted`, `relay:no-relay-refusal`), and `assertAllAssertionsPresent(results)` requiring every id exactly once with `ok === true` and its named evidence fields present, throwing a message naming the missing/failed id otherwise. T002 defines them, T005 consumes them in its mutants.

## Intent coverage

- None

## Acceptance criteria

1. SC1 mutant: with a complete report passing first, dropping each of the eight required assertion ids
   in turn makes `assertAllAssertionsPresent` throw naming the assertion id dropped; an evidence-less,
   failed or duplicated id is refused naming the id; the suite passes with every earlier pin intact.
2. SC2, E6: a `devtools://` navigation added in a spec or `evaluate` body, a `chrome.devtools` call
   added in a spec, fixture or `evaluate` body, and a test title carrying the token as a panel claim
   each redden naming the limit constant `DEVTOOLS_PANEL_LIMIT`, the offending file and the 1-based
   line; moving the constant in a copy stays green and a token before or after it reddens naming the
   line.
3. SC2, E7: an empty temporary directory and a missing project directory each make the scanner throw
   naming the directory it found nothing in rather than reporting agreement.
4. SC3, E8/E9/E10: a run pointed at `.browsers/chrome-stable-nano` or the shared state directory, at
   a profile whose `Default/Preferences` carries an account or a completed sync, at an unreadable
   `Preferences`, or at a profile left by an earlier run each reddens before the launch call —
   counting fake launch calls stay 0 and no assertion is driven — naming the path, the reason and
   the remedy; two concurrently created profiles differ, a fresh profile is created and removed on
   teardown so nothing remains under `tmp/`, and an explicit path in use refuses.
5. Every mutation is applied in memory, in a temporary directory under the OS temp directory, or in a
   scratch copy under the ignored `tmp/` root and removed in `finally`; `git status` shows no change
   to tracked files outside this task's `files:` list.
6. The Verify runs all three suites, `npm run check`, and `npx prettier --check` on every touched
   file; the Log records each mutant's exact red message and the fact that every earlier assertion
   still ran.

## Verify

```bash
node --test scripts/extension-playwright-assertions.test.mjs scripts/extension-playwright-limit.test.mjs scripts/extension-profile-guard.test.mjs && npm run check && npx prettier --check scripts/extension-playwright-assertions.test.mjs scripts/extension-playwright-limit.test.mjs scripts/extension-profile-guard.test.mjs
```

Heavy: yes

## Log

- pending — sliced by the planner at M074's plan gate. This Log records each mutant case, the exact refusal message it produced naming the dropped assertion / limit constant, file and line / refused profile path and reason, and that every earlier assertion in the three suites still ran.
- 2026-12-15 — build — T005 appends one mutant per criterion to the three suites T002, T003 and T004 landed, and points at the mutants those tasks already prove instead of writing them a second time; each suite's appended section cites the landed mutant tests it relies on by name. SC1, `scripts/extension-playwright-assertions.test.mjs` (18 → 19 tests): T002's drop-each, failed, duplicated and empty-evidence mutants stay untouched, and the one shape they do not carry is appended — `SC1 mutant: the report passes first and a blank (whitespace-only) named evidence field reddens naming the id and the field`: the complete eight-id report passes `assertAllAssertionsPresent` first, each of the eight ids has each of its named evidence fields blanked to `"   "` on a deep copy, and each blanking reddens naming the id and the field, the reading being `blank-evidence refusal: 1 problem(s) in the proof run's assertion report of 8 result(s): evidence-less assertion extension-load:service-worker: the field serviceWorkerUrl is "   ", and a passing assertion must carry the values it measured`; the baseline report passes again afterwards, so no mutant was planted on it. SC2, `scripts/extension-playwright-limit.test.mjs` (16 → 18 tests): T003's spec `chrome.devtools.panels.create` mutant (in-memory and disk copy), its `devtools://` navigation, its panel-claiming title, its constant-move and before/after-token mutants and its empty and missing search space E7 tests stay untouched, and the two placements T003 did not plant are appended: a `chrome.devtools.panels.create` call in a fixture file, refused `DEVTOOLS_PANEL_LIMIT: chrome.devtools occurs outside the constant at apps/angular-ai-devtools-extension-e2e/src/extension-fixture.ts:2: "export const panel = chrome.devtools.panels.create('Angular AI', '', 'panel/index.html');" — DEVTOOLS_PANEL_LIMIT is the only place this project may write chrome.devtools`, and the same call planted inside an `evaluate` body, refused `DEVTOOLS_PANEL_LIMIT: chrome.devtools occurs outside the constant at apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts:174: "chrome.devtools.panels.create('Angular AI', '', 'panel/index.html');" — DEVTOOLS_PANEL_LIMIT is the only place this project may write chrome.devtools`, each refusal naming the constant `DEVTOOLS_PANEL_LIMIT`, the repository-relative file and the 1-based line, with `chrome.devtools` counted 1 outside the constant. SC3, `scripts/extension-profile-guard.test.mjs` (19 → 20 tests): T004's counting-fake-launch refusals for `.browsers/chrome-stable-nano`, for a parent traversal resolving into it, for the shared state directory `.commandcode/worktrees/tmp/control-ai-browsers` and for a `.browsers/` path outside this checkout (E8), its account, completed-sync and unreadable `Default/Preferences` refusals, its E9 reuse refusal and fresh create-and-remove pin and its E10 two-distinct-directories pin stay untouched, and the one shape none of them reaches is appended: a profile handed through a junction under the OS temp directory into the shared instance root `D:\projects\sandbox\angular-ai-devtools\.commandcode\worktrees\.browsers`, a handed path that carries no `.browsers` segment itself, refused before launch with `refused: profile path "C:\\Users\\LARSGY~1\\AppData\\Local\\Temp\\m074-profile-junction-WQdKPi\\shared-profile-link\\chrome-stable-nano" resolves to D:\projects\sandbox\angular-ai-devtools\.commandcode\worktrees\.browsers\chrome-stable-nano, inside shared instance root D:\projects\sandbox\angular-ai-devtools\.commandcode\worktrees\.browsers — the shared instance root under D:\projects\sandbox\angular-ai-devtools\.commandcode\worktrees holds the shared browser profiles (instances.json profilesRoot ".browsers"). An instance profile must never be shared with a Playwright run; create a fresh throwaway profile under D:\projects\sandbox\angular-ai-devtools\tmp instead`, the counting fake launch left at 0 calls; the junction is unlinked (never its target) in `finally`, the emptied holder removed, and the shared root asserted still present afterwards. Every mutation is in-memory or under the OS temp directory and no tracked file was mutated, so the tree needed no restore: after the work the three suites hash `c227de0b11b1a95ab2ba952dd9403b0e4a6d5a6bca30776abfcb28b436bbae66` (assertions), `bcc154d010205b35977e98561b0b3ecd38f647e3bd9fef62bd8c96747265af30` (limit) and `adcb64dfffd3e85064d5b76d3c9afef44a056e2a1316297af7987c5ba501f192` (profile guard), `git status` shows only the three suites and this task file modified, and the limit suite's read-only pin reports `apps/angular-ai-devtools-extension-e2e: 8 file(s) hashed before and after the run, unchanged`. Every earlier assertion in all three suites still ran: `node --test` on the three suites reported 57 tests, 57 pass, 0 fail (19 + 18 + 20), including T002's drop-each mutant reading `drop-each mutant: 8 reports, each naming the id it dropped`. The literal Verify passed: `node --test scripts/extension-playwright-assertions.test.mjs scripts/extension-playwright-limit.test.mjs scripts/extension-profile-guard.test.mjs` (57 tests, 0 failed), `npm run check`, and `npx prettier --check` on all three touched files. No suite was added, no `SUITE_DIFF_REASONS` row was owed, no record was written, and no restricted token was added to the Playwright project.
- Landed paths: `scripts/extension-playwright-assertions.test.mjs`, `scripts/extension-playwright-limit.test.mjs`, `scripts/extension-profile-guard.test.mjs` — each is read from this tree, ready.
