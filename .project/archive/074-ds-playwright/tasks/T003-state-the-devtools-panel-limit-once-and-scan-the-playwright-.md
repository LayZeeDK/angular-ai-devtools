---
id: T003
title: State the DevTools-panel limit once and scan the Playwright project for it
wave: 2
status: done
deps: [T001]
agent: build_T003
base: 0addc6c23e97f851cc4043e923369c660c01ca5b
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m059-record-shapes.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/extension-playwright-limit.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T003 — State the DevTools-panel limit once and scan the Playwright project for it

## Context

SC2 makes the DevTools-panel limit one named constant and turns the absent result into a check that
can fail. `chrome.devtools` measured `undefined` in the panel document opened as an ordinary tab
while `chrome.runtime` read `object` (INTENT, Verification target), so Playwright cannot drive the
panel: `extension/devtools.js:2` is the only panel entry, and a `devtools://` target is not a page
Playwright surfaces. The project must state that limit once as a named constant and must not claim
the panel anywhere else. `scripts/verdict-claims-intent.mjs:24-26` states the rule for one
declaration: "There is one place to read and one place to fix." N4 forbids writing either token
anywhere else in the project or stating the limit in a second place.

The search space is every file of the new Playwright project T001 created under
`apps/angular-ai-devtools-extension-e2e/` — config, metadata and every source file, comments
included. The check is a `node:test` suite under `scripts/` (run by `npm test`, `package.json:15`)
that reads each file and requires `chrome.devtools` and `devtools://` to occur exactly once each,
inside that constant, and zero times in any test title, assertion, fixture or `evaluate` body. The
absent result is zero occurrences outside the constant with the constant present once. E6 is the
boundary: the check excludes the constant by its identifier (`DEVTOOLS_PANEL_LIMIT`) and never by a
line number, so moving the constant opens no hole and a token added before or after it is refused
naming the constant, the file and the line. E7 is the empty case: a check over an empty or missing
search space must be an error naming the directory, never a pass — the rule
`scripts/held-out-corpus.mjs:15-17` states ("An empty corpus is an error, never a pass").

## Approach

- Add `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` exporting one constant,
  `DEVTOOLS_PANEL_LIMIT`, whose sentence states that `chrome.devtools` is undefined outside DevTools
  and therefore the DevTools panel cannot be driven, and which contains each of `chrome.devtools`
  and `devtools://` exactly once. It is the only place either token is written in the project:
  comments, titles, assertions, fixture HTML and `evaluate` bodies in every other project file must
  contain zero of both (N4). Do not restate the limit in a second sentence or file.
- Write `scripts/extension-playwright-limit.test.mjs` as a `node:test` suite with a pure scanner
  function that takes the project directory (or an in-memory map of relative path to source for
  mutant tests) and:
  - enumerates every file under the new project directory recursively, skipping `node_modules`,
    `.git` and the Playwright output directory; when the directory is missing or yields zero files,
    throws an error naming the directory (E7), never returning agreement;
  - counts occurrences of `chrome.devtools` and `devtools://` in each file's whole text, comments
    included;
  - locates the one declaration of the identifier `DEVTOOLS_PANEL_LIMIT` across the project
    (identifier-based, never line-based, E6), requires exactly one declaration, and computes the
    character span of its initializer so occurrences inside that span can be subtracted;
  - requires each token to occur exactly once inside that span and zero times outside it across all
    files; every offending occurrence is reported with the constant identifier, the file's
    repository-relative path and the 1-based line of the occurrence (with the line text), so a
    token added as a `devtools://` navigation, a `chrome.devtools` call or a panel-claiming test
    title names where it contradicted the constant;
  - prints the search space it examined (project directory and file count) as a reading, and asserts
    it is non-empty.
- The suite calls the scanner on the real project at head (passing: one declaration, one of each
  token inside it, zero outside) and on temporary copies for the refusal directions: a token placed
  in another file or in a test title, a token before and after the constant, and an empty directory
  (E6, E7). Every temporary copy lives under the OS temp directory and is removed in `finally`; the
  tree is never mutated. T005 appends the full mutant set to this suite.
- Add the scanner suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task (N7). This task adds no assertion claiming the panel; it defines the one constant and the
  check that bounds it.
- The pinned-file closure brings `scripts/teardown-leak-shapes.test.mjs` into this task's files, so
  plan-files requires its record, `research/raw/m059-record-shapes.json`. That record is tracked-head,
  so it is re-derived at this head by its own armed command
  (`M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`);
  its suite counts include the scanner suite this task adds. Never hand-edit it (N3).

## Interface contract

- `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` exports `DEVTOOLS_PANEL_LIMIT`, a string constant whose sentence states that `chrome.devtools` is undefined outside DevTools so the panel cannot be driven, carrying each of `chrome.devtools` and `devtools://` exactly once; it is the project's only occurrence of either token. T003 defines it, T002 imports it for the proof run's annotation and no assertion claims the panel.

## Intent coverage

- SC2

## Acceptance criteria

1. SC2: `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` exports exactly one named
   constant, `DEVTOOLS_PANEL_LIMIT`, whose sentence states that `chrome.devtools` is undefined
   outside DevTools so the panel cannot be driven, and which carries each of `chrome.devtools` and
   `devtools://` exactly once; every other file of the new Playwright project carries zero occurrences
   of either token, and no second place states the limit (N4).
2. SC2, E6: the scanner excludes the constant by its identifier and not by a line number: moving the
   constant in a temporary copy opens no hole, and an occurrence placed before or after it is refused
   with the constant identifier, the file and the 1-based line; a `devtools://` navigation, a
   `chrome.devtools` call in a spec, fixture or `evaluate` body, and a test title carrying a claim
   each redden naming the constant, the file and the line.
3. SC2, E7: an empty or missing search space is an error naming the project directory it found
   nothing in, never agreement; the suite prints the search space (directory and file count) it
   examined and asserts its count is non-zero.
4. The scanner is a `node:test` suite under `scripts/` (`scripts/extension-playwright-limit.test.mjs`)
   matched by `npm test` (`package.json:15`) and passes at this head with exactly one declaration of
   the constant, each restricted token counted once inside it and zero times outside it.
5. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the scanner suite in this
   task (N7); the pinned closure's `research/raw/m059-record-shapes.json` is re-derived at this head by
   its armed command and its `capture.head` is this landing's head; the Verify runs the scanner,
   `npm run check` and `npx prettier --check` on every touched file, and fails if this task is skipped
   because the constant and the scanner suite are absent.
6. No file of the new project other than `devtools-limit.ts` contains `chrome.devtools` or
   `devtools://`; no assertion or test title claims the DevTools panel is driven.

## Verify

```bash
node --test scripts/extension-playwright-limit.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && npm run check && npx prettier --check apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts scripts/extension-playwright-limit.test.mjs scripts/gate-integrity.test.mjs
```

Heavy: yes

## Log

- pending — sliced by the planner at M074's plan gate. This Log states the search space the scanner examined (project directory and file count), the counts of both restricted tokens inside and outside `DEVTOOLS_PANEL_LIMIT`, and that no file of the new project was written outside the declared paths.
- 2026-12-15 — build — T003 states the DevTools-panel limit once in `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8` (`DEVTOOLS_PANEL_LIMIT`) and bounds it with `scripts/extension-playwright-limit.test.mjs` (16 tests, all passing). The scanner enumerated the search space `apps/angular-ai-devtools-extension-e2e/` — 4 file(s) read from disk (`playwright.config.mts`, `project.json`, `src/devtools-limit.ts`, `src/extension.spec.ts`), skipping `node_modules`, `.git` and the Playwright output directories — and reads `chrome.devtools` 1 inside / 0 outside and `devtools://` 1 inside / 0 outside `DEVTOOLS_PANEL_LIMIT`; the suite prints that reading. The constant is located by identifier, never by line number: moving it in memory opens no hole, a missing or empty search space is an error naming the directory (E7), and in-memory and OS-temp mutants adding a token in another file, an `evaluate` body or a test title, before or after the constant, or a second token inside it each redden naming `DEVTOOLS_PANEL_LIMIT`, the file and the line, while a clause carrying no restricted token added inside the constant is permitted; an on-disk mutant of the constant file reddened naming `DEVTOOLS_PANEL_LIMIT` and `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:11` and the file was restored byte-identically (sha256 653b006a08f970323de874ee9e1e6a7bc3a27282d7e3105654c9550c55aa2f3f). `scripts/gate-integrity.test.mjs` gains this suite's `SUITE_DIFF_REASONS` row, and `research/raw/m059-record-shapes.json` was re-derived at this head by `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` (head 19fd5bbc9c648cda800b637cbf142327d250e004, 50 extension modules, 181 suites, 179 research/raw records). No file of the new project was written outside the declared paths: the only project file this task adds is `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts`, and `apps/angular-ai-devtools-extension-e2e/playwright.config.mts`, `apps/angular-ai-devtools-extension-e2e/project.json` and `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts` are untouched.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m059-record-shapes.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-limit.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
