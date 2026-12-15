---
id: T001
title: Measure what a page carrying the Storybook global and the loaded extension show at this head
wave: 1
status: done
deps: []
agent: build_T001
base: c0f01031203fa9fb943165ec886ed827fbf36540
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/panel/index.html
  - research/raw/m070-answer-blocks.json
  - research/raw/m074-extension-probe.json
  - research/raw/m075-storybook-preview.json
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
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
  - scripts/m074-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T001 — Measure what a page carrying the Storybook global and the loaded extension show at this head

## Context

No Storybook application, package or configuration exists in this repository (INTENT C1): nothing
reads `window.__STORYBOOK_PREVIEW__`, and the documented source is
`research/04-ecosystem.md:107-108` — the preview frame carries the global, and
`__STORYBOOK_STORY_STORE__` is a proxy over `__STORYBOOK_PREVIEW__.storyStore`. So the page every
later task reads is a fixture page this milestone serves itself, and this task measures what that
page and the loaded extension actually show before a line of the reading exists.

The global is a page MAIN-world property and the content scripts run in the top frame only
(INTENT C2). `extension/manifest.json:18-52` declares the ISOLATED `observer-filter.js` and
`relay.js`, the MAIN `outlet-state.js`, `agent-main.js` and `guard-phase.js`, and the ISOLATED
`observer-filter.js`, `overlay-geometry.js` and `overlay.js`; no declaration carries `all_frames`,
and `extension/manifest.test.mjs:204-218` pins it absent against AR-5.
`extension/agent-main.js:49-51` reads its page global through `globalThis` in the MAIN world, and
`extension/relay.js:35-40` latches a window `CustomEvent` payload and sends it by
`chrome.runtime.sendMessage`, so the bridge a read has to cross is a window event.

The loaded browser is already wired: `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts`
opens the guarded headed persistent context over bundled Chromium with the built extension loaded
and `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts` refuses a shared profile before
launch; `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts` is the shape a spec in that
project takes. The DevTools panel is not drivable and no state here claims it:
`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit once and
`scripts/extension-playwright-limit.test.mjs` scans every file of that project for a second place;
so the new spec carries neither `chrome.devtools` nor `devtools://` anywhere, comments included.

`extension/panel/index.html` is tracked build output that no task owns:
`npx nx run angular-ai-devtools:build-extension` rewrites it and it is restored with
`git checkout -- extension/panel/index.html` after the build reproduces the committed bytes, because
this milestone changes no panel source before T003.

## Approach

- Write `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts` as the measurement
  hinge. It launches nothing itself: it calls `openExtensionContext` from
  `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts`, takes the extension id from the
  service worker's URL and never writes it as a literal, attaches
  `DEVTOOLS_PANEL_LIMIT` from `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` as its
  one annotation, and contains no fixed sleep — every wait is on an observable under a deadline.
- Serve the fixture from a plain Node `http` server bound to `127.0.0.1:0` inside this spec, never by
  touching `spikes/ng222-app` (INTENT's constraints). Two paths: the Storybook fixture at
  `/iframe.html?id=storybook-fixture--default`, whose main frame assigns
  `window.__STORYBOOK_PREVIEW__` to an object whose `storyStore` carries the index the record stores
  verbatim, and a plain page at `/plain` that carries no global. The index carries three stories in
  one order, including two entries sharing a title under different ids and an entry whose title
  equals another entry's id, so a later read of the cached fixture can be held to the index's own
  rows.
- Measure the world split through `chrome.scripting.executeScript` from an extension page, with
  `world: 'MAIN'` and `world: 'ISOLATED'` on the same tab and the same expression: the MAIN read
  answers the global's own type while the ISOLATED read answers `undefined`. That is the premise
  C2 states, measured in the loaded browser rather than quoted from the manifest.
- Measure what the extension publishes at this head on the fixture tab: query `chrome.tabs.query`
  for the tab id, register a `chrome.runtime.onMessage` listener, send
  `{ type: 'angular-ai:state-request', tabId }` and record the background's answer and the
  re-emitted `angular-detected`, the way `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`
  does; then wait on the observable under a deadline for any `angular-ai:storybook-index` message and
  record its absence as a measured absence with the counted observation, never as a skipped wait.
- Normalize the record so it is checkout-independent: the extension id, tab ids and the fixture port
  become placeholders, the story index is carried verbatim, and the record names the manifest's three
  content-script declarations as measured (files, world, `all_frames` absent). It carries
  `capture.command` naming the armed spec command, `capture.check` as its unarmed form, `capture.head`
  from `git rev-parse HEAD`, and a `capture.reading` that holds the reading to `capture.head` rather
  than HEAD. The armed `M075_CAPTURE=1` run writes the record only when a value moved; a second armed
  run moves no byte; an unarmed run writes nothing and asserts the live normalized observations equal
  the record.
- Add the record's row to `scripts/recordings.json` (recording, suite = `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`,
  arm = `M075_CAPTURE=1`) and the spec's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs`
  in this same task.
- Build first: the run rebuilds the panel with `npx nx run angular-ai-devtools:build-extension`,
  re-derives the record armed, restores `extension/panel/index.html` with
  `git checkout -- extension/panel/index.html`, runs `npm run check`, and runs `npx prettier --check`
  on every touched file. Do not commit the restored panel entry unless the rebuild genuinely changed
  it, which this milestone does not expect.
- Touch nothing else: no product source under `apps/angular-ai-devtools/src` or `extension/`, no
  dependency, no Storybook package, no addon and no edit to the fixture application.

- Every suite the pinned-file closure names on a file this task changes is declared here and
  re-run where its assertion moves, so a landing cannot red a suite it did not declare; no earlier
  assertion is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts` launches through
   `openExtensionContext` from `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts`,
   reads the extension id from the service worker's URL and never as a literal, attaches
   `DEVTOOLS_PANEL_LIMIT` as its one annotation, waits on observables under deadlines and never on a
   fixed sleep, and carries neither `chrome.devtools` nor `devtools://` anywhere.
2. The spec serves its own fixture pages from a Node `http` server bound to `127.0.0.1:0`: the
   Storybook fixture at `/iframe.html?id=storybook-fixture--default` assigns
   `window.__STORYBOOK_PREVIEW__` in its main frame and the plain page carries no such global. No file
   of `spikes/ng222-app` and no page-side addon, decorator or export is written.
3. The record states the world split measured in the loaded browser: the same expression read through
   `chrome.scripting.executeScript` answers the global in the `MAIN` world and `undefined` in the
   `ISOLATED` world, both on one tab.
4. The record states what the extension publishes at this head on the fixture tab: the
   `angular-ai:state-request` answer and the re-emitted `angular-detected` for that tab's id, the
   manifest's three content-script declarations as measured with `all_frames` absent from every one of
   them, and the `angular-ai:storybook-index` message counted as an absence under a deadline rather
   than as a skipped wait.
5. `research/raw/m075-storybook-preview.json` is written only by the armed `M075_CAPTURE=1` run of
   that spec: a second armed run moves no byte, the default run reads it, asserts the live normalized
   observations equal it and writes nothing, and the record carries `capture.command`, `capture.check`,
   `capture.head` and `capture.reading`, with the fixture page's story index stored verbatim so later
   tasks read one recorded fixture instead of inventing one.
6. The record's row is in `scripts/recordings.json` naming that spec and `M075_CAPTURE=1`, and
   `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the new spec in this same
   task.
7. The Verify rebuilds the panel, runs the armed capture, restores `extension/panel/index.html`,
   runs `npm run check` and runs `npx prettier --check` on every touched file; the Log records the
   normalized readings, the exact command that wrote the record and the restore decision.

## Verify

```bash
node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && M075_CAPTURE=1 npx playwright test apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts && git checkout -- extension/panel/index.html && npm run check && npx prettier --check apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts research/raw/m075-storybook-preview.json scripts/recordings.json scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M075's plan gate. This Log is written before the armed capture and states the normalized readings, the exact command that wrote `research/raw/m075-storybook-preview.json`, and whether `extension/panel/index.html` was restored or committed and why.
- 2026-12-15 — T001 written, measured and verified at head 9c576150395a897b0c4095f93e8501a583b95ad0 (the base activate pinned). The exact command that wrote the record: `M075_CAPTURE=1 npx playwright test apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts` — it wrote `research/raw/m075-storybook-preview.json` at 5294 bytes, sha256 5c86bf08c445bb80a82a11435d9d60bca39016c214d826734ce04b9aaff529e9, with capture.head 9c576150395a897b0c4095f93e8501a583b95ad0 read from `git rev-parse HEAD` at the armed run. A second armed run moved no byte (5294 bytes, sha256 5c86bf08c445bb80a82a11435d9d60bca39016c214d826734ce04b9aaff529e9 before and after), and the unarmed run re-measured the same two fixture pages and the same loaded extension, asserted every normalized observation equals the record and wrote nothing (same sha256 before and after; 5 tests passed). A planted mutant in the spec (EXPECTED_NG_VERSION 20.0.0 -> 22.2.2) reddened the hinge with "published.angularDetected.version is \"20.0.0\" / '20.0.0' !== '22.2.2'", and the spec was restored byte-identical (sha256 bb01af0c4d422e84c7402cdeb6d21c31f23f586c874cde0330ed4c67edbcbc40 before and after).
- Normalized readings the record carries: fixture.global `window.__STORYBOOK_PREVIEW__`; fixture.pages.storybook — url http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--default, status 200; fixture.pages.plain — url http://127.0.0.1:<port>/plain, status 200; fixture.storyIndex — three stories in the recorded order: storybook-fixture--default with title "Storybook Fixture — café <b>bold</b>", storybook-fixture--labeled with the same title (two entries sharing a title under different ids) and example--default whose title is "storybook-fixture--labeled" (an entry whose title equals another entry's id); worldSplit.expression `typeof globalThis.__STORYBOOK_PREVIEW__` read through chrome.scripting.executeScript on one tab answers object in the MAIN world and undefined in the ISOLATED world for the fixture page (sameTab true), and undefined in both worlds for the plain page; manifest.url chrome-extension://<id>/manifest.json, status 200, version 0.3.0, contentScripts.count 3 with allFramesAbsent true and the three declarations [observer-filter.js, relay.js] world ISOLATED (no world declared) runAt document_idle, [outlet-state.js, agent-main.js, guard-phase.js] world MAIN (world declared) runAt document_idle, [observer-filter.js, overlay-geometry.js, overlay.js] world ISOLATED (no world declared) runAt document_start, all_frames absent from every one; published.tab tabId <tabId>; published.relayDetected angular-detected 20.0.0 for <tabId>; published.request angular-ai:state-request for <tabId>; published.reply { ok: true }; published.angularDetected angular-detected 20.0.0 for <tabId>; published.storybookIndex messageType angular-ai:storybook-index, observed false, count 0, messagesExamined 1, deadlineMs 8000 — a counted absence under the deadline, never a skipped wait.
- Restore decision: `npx nx run angular-ai-devtools:build-extension` rebuilt the panel and reproduced the committed bytes of `extension/panel/index.html` (git status named it clean after the rebuild), so the entry was restored with `git checkout -- extension/panel/index.html` and not committed, because this milestone changes no panel source before T003. `npx prettier --check` on `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `research/raw/m075-storybook-preview.json`, `scripts/recordings.json` and `scripts/gate-integrity.test.mjs` is clean.
- Blocker carried out of the Verify and not owned by T001: `npm run check` stops at gate:fix-record with two refusals on paths no commit carries — scripts/storybook-reader.test.mjs claimed at T004's planner-written ## Log line (T004:202) and scripts/storybook-mutants.test.mjs claimed at T005's planner-written ## Log line (T005:182). The same two refusals reproduce against the ten task files exactly as they stand at 9c576150 (extracted from git and handed to gate-integrity --check fix-record --tasks), so nothing inside T001's declared files clears them and neither task file is T001's to edit; `extension/panel/index.html` and `research/raw/m075-storybook-preview.json` are recorded as pins there, not findings.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/panel/index.html`, `research/raw/m070-answer-blocks.json`, `research/raw/m074-extension-probe.json`, `research/raw/m075-storybook-preview.json`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
- 2026-12-15: task reset to pending — re-base after the T004/T005 placeholder Log repair commit
