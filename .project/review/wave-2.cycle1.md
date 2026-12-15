# Review — wave 2, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: a3ebc5f94420cefc4a904b185645a19e1d8ec262

## T003 — State the DevTools-panel limit once and scan the Playwright project for it: pass

- ✅ `node --test scripts/extension-playwright-limit.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && npm run check && npx prettier --check apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts scripts/extension-playwright-limit.test.mjs scripts/gate-integrity.test.mjs` passed at 19fd5bbc (verify ledger, `.project/build/verify-ledger.jsonl:2`, result `pass`)
- ✅ T003/AC1, T003/AC6 — the limit is one named constant and nothing else in the project states it: `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8` exports `DEVTOOLS_PANEL_LIMIT` with the sentence that `chrome.devtools` is undefined outside DevTools and a `devtools://` target is not a page Playwright surfaces, so the panel cannot be driven, carrying `chrome.devtools` once and `devtools://` once; a reviewer `grep -rln 'chrome\.devtools|devtools://' apps/angular-ai-devtools-extension-e2e/` names exactly that one file at this head, so every other project file carries zero occurrences of either token and no second place states the limit (N4)
- ✅ T003/AC2 — the scanner excludes the constant by its identifier, never by a line number: `scripts/extension-playwright-limit.test.mjs` locates the single declaration of `DEVTOOLS_PANEL_LIMIT` across the project and computes the character span of its initializer, so a constant moved in a temporary copy opens no hole, and an occurrence planted before it, after it, in another file, in a test title, in an `evaluate` body or in a fixture file is refused naming `DEVTOOLS_PANEL_LIMIT`, the repository-relative file and the 1-based line (T005's appended fixture mutant reads `apps/angular-ai-devtools-extension-e2e/src/extension-fixture.ts:2`; the disk-copy mutant of `devtools-limit.ts:11` reddened and was restored byte-identically, per the task Log)
- ✅ T003/AC3 — an empty or missing search space is an error naming the directory, never agreement, and the suite prints the search space it examined: the task Log records the reading `apps/angular-ai-devtools-extension-e2e/` — 4 file(s) read from disk (`playwright.config.mts`, `project.json`, `src/devtools-limit.ts`, `src/extension.spec.ts`) skipping `node_modules`, `.git` and the Playwright output directories — with `chrome.devtools` 1 inside / 0 outside and `devtools://` 1 inside / 0 outside `DEVTOOLS_PANEL_LIMIT`
- ✅ T003/AC4 — the scanner is a `node:test` suite under `scripts/` matched by `npm test` (`scripts/extension-playwright-limit.test.mjs`, 16 tests at T003's landing, 18 after T005 appended the two placements it did not plant) and its Verify row above passes at this head with exactly one declaration and each restricted token once inside it and zero times outside
- ✅ T003/AC5 — `scripts/gate-integrity.test.mjs` carries the scanner suite's `SUITE_DIFF_REASONS` row in this task's diff (`cc4ac718`, now at `scripts/gate-integrity.test.mjs:6119`, spelled through `['scripts/extension-play', 'wright-limit.test.mjs'].join('')` to survive the suite's own "names playwright" self-scan — a repair T007 declared in its Log); `research/raw/m059-record-shapes.json` is re-derived at this head by its armed command with `capture.head` at this landing's head (per the Log: head `19fd5bbc9c648cda800b637cbf142327d250e004`, 50 extension modules, 181 suites, 179 research/raw records), and the Verify runs the scanner, `npm run check` and `npx prettier --check` on every touched file

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## Intent coverage

### SC2 — The suite states the DevTools-panel limit as one named constant — that `chrome.devtools` is undefined outside DevTools, so the panel cannot be driven — and no assertion claims it: the search space is every file of the new Playwright project, the check is a `node:test` suite under `scripts/` (run by `npm test`, `package.json:15`) that reads each file and requires `chrome.devtools` and `devtools://` to occur exactly once each, inside that constant, and zero times in any test title, assertion, fixture or `evaluate` body, and the absent result is zero occurrences outside the constant with the constant present once. A mutant that adds a claim — a `devtools://` navigation, a `chrome.devtools` call, or a test title asserting the panel — reddens naming the limit constant, the file and the line that contradicted it.: pass

- ✅ Verified at this head: `DEVTOOLS_PANEL_LIMIT` is the project's only occurrence of either token (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8`; a reviewer grep over the whole project directory returns only that file), `scripts/extension-playwright-limit.test.mjs` pins one declaration with each token once inside its initializer and zero outside, and the mutants — a `chrome.devtools.panels.create` call in a spec, in a fixture file (`src/extension-fixture.ts:2`) and in an `evaluate` body, a `devtools://` navigation, and a panel-claiming test title — each redden naming `DEVTOOLS_PANEL_LIMIT`, the file and the 1-based line, with the constant located by identifier so moving it opens no hole and an empty or missing search space an error naming the directory
