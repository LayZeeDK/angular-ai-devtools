# Review — wave 5, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: a3ebc5f94420cefc4a904b185645a19e1d8ec262

## T005 — Add the mutants that prove each criterion's check bites: pass

- ✅ `node --test scripts/extension-playwright-assertions.test.mjs scripts/extension-playwright-limit.test.mjs scripts/extension-profile-guard.test.mjs && npm run check && npx prettier --check scripts/extension-playwright-assertions.test.mjs scripts/extension-playwright-limit.test.mjs scripts/extension-profile-guard.test.mjs` passed at 73ab638b (verify ledger, `.project/build/verify-ledger.jsonl:5`, result `pass`)
- ✅ T005/AC1 — the SC1 mutant bites by name: `scripts/extension-playwright-assertions.test.mjs` (18 → 19 tests) keeps T002's drop-each, failed, duplicated and empty-evidence mutants untouched and appends the one shape they did not carry — the complete eight-id report passes `assertAllAssertionsPresent` first, then each id has each of its named evidence fields blanked to `"   "` on a deep copy and each blanking reddens naming the id and the field (Log reading: `evidence-less assertion extension-load:service-worker: the field serviceWorkerUrl is "   ", and a passing assertion must carry the values it measured`); the baseline report passes again afterwards, so no mutant was planted on a pin, and dropping each of the eight ids in turn throws naming the id dropped
- ✅ T005/AC2 — the SC2 claim mutants redden naming the constant, the file and the 1-based line: `scripts/extension-playwright-limit.test.mjs` (16 → 18 tests) appends the two placements T003 did not plant — a `chrome.devtools.panels.create` call in a fixture file (`apps/angular-ai-devtools-extension-e2e/src/extension-fixture.ts:2`) and the same call inside an `evaluate` body, each refused `DEVTOOLS_PANEL_LIMIT: chrome.devtools occurs outside the constant at <file>:<line> — DEVTOOLS_PANEL_LIMIT is the only place this project may write chrome.devtools`; T003's landed mutants (a `devtools://` navigation, a spec `chrome.devtools.panels.create`, a panel-claiming test title, the constant move with a token before and after, empty and missing search space) stay untouched and are cited by name in the appended section's comment, so moving the constant opens no hole (E6)
- ✅ T005/AC3 — the empty search space is an error naming the directory, never agreement: T003's `an empty project directory is an error …` and `a missing project directory is an error …` tests remain in `scripts/extension-playwright-limit.test.mjs` (E7) and pass in the Verify row above
- ✅ T005/AC4 — the SC3 mutants refuse before the launch call: `scripts/extension-profile-guard.test.mjs` (19 → 20 tests) keeps T004's refusals — `.browsers/chrome-stable-nano` and the shared state directory (E8), an `account_info` entry, `sync.has_setup_completed: true`, an unreadable `Preferences`, a second run handed a profile left by an earlier run (E9), two concurrently created profiles differing and an explicit path in use refusing (E10) — each with the counting fake launch at 0 and nothing driven — and appends the one shape they did not carry, a profile handed through a junction into the shared instance root refused by its resolved target before launch (`test('SC3 mutant (E8): a profile handed through a junction into the shared instance root is refused by its resolved target before launch', …)`); each refusal names the path, the reason and the remedy
- ✅ T005/AC5 — every mutation is applied in memory, in an OS-temp directory, or in a scratch copy under the ignored `tmp/` root and removed in `finally`; `git status` at this head shows no tracked change outside this task's three `files:` paths, and the task's diff (`d7256842`) touches exactly those three suites plus the task file
- ✅ T005/AC6 — the Verify ran all three suites (row above), `npm run check`, and `npx prettier --check` on every touched file, and the task Log records each mutant's exact red message and that every earlier assertion still ran (each appended section cites the landed mutant tests it relies on by name)

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## Intent coverage

- none — T005's own `## Intent coverage` section is `None`; the mutants it appends serve SC1 (wave 4), SC2 (wave 2) and SC3 (wave 3), whose proofs live in those waves' reviews
