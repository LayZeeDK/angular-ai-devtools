---
id: T006
title: Prove the extension reading in the loaded browser and re-derive the probe record
wave: 4
status: pending
deps: [T004, T005]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/panel/index.html
  - research/raw/m074-extension-probe.json
  - research/raw/m075-storybook-preview.json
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
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
---

# T006 — Prove the extension reading in the loaded browser and re-derive the probe record

## Context

T001 measured that no `angular-ai:storybook-index` message reaches an extension page at its head, and
published that absence with the fixture page's story index verbatim in
`research/raw/m075-storybook-preview.json`. T004 added the reading path: the MAIN-world content
script the reader lands in the extension reads the documented global, applies the join T002 publishes
and announces the answer as a window `CustomEvent`; `extension/relay.js` forwards the payload
verbatim and `extension/background.js` re-broadcasts it with the sender's tab id. This task proves
that path in a real loaded browser and re-derives the record at this head, so the record stops
describing an absence and starts describing the answer.

The proof is at the extension surface in an ordinary tab: `chrome.devtools` is undefined outside
DevTools and a `devtools://` target is not a page Playwright surfaces
(`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`), and the panel has no
page-request transport (`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`). No state and no
assertion here claims the DevTools panel was driven (N7). The spec already exists — T001 wrote it —
and it carries neither `chrome.devtools` nor `devtools://`; `scripts/extension-playwright-limit.test.mjs`
scans every file of that project for a second place that states the limit.

The fixture pages are the spec's own, served from a Node `http` server bound to `127.0.0.1:0`:
`spikes/ng222-app` is not touched. The extension id is read from the service worker's URL and never
written as a literal; the profile is the throwaway directory T001's guarded helper opens under the
ignored `tmp/` root.

## Approach

- Extend `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts` so the loaded run
  observes the answer the reading path announces, on top of whatever T001 already measures. From an
  extension page, register a `chrome.runtime.onMessage` listener before the fixture tab has had time
  to answer, wait on the observable under a deadline, and take the message that arrives with the
  fixture tab's own id.
- The states the run asserts, each its own assertion with its own evidence and each named in the
  record: the fixture page whose main frame carries `window.__STORYBOOK_PREVIEW__` answers the index
  with the stories the index carries in its own order, each row the story's own id and title, the
  named source `window.__STORYBOOK_PREVIEW__` and the count the index itself states (SC1); a second
  fixture page carrying no global answers one named reason word with no story row and no count, and
  never an empty story list (SC2); a page served at `/iframe.html?id=example--default` with no global
  answers that same named absence, so the boundary is the global and not the URL (SC2); a page whose
  global carries no readable index answers its own named reason word (SC2).
- Re-derive `research/raw/m075-storybook-preview.json` at this head with the same armed writer T001
  landed: `M075_CAPTURE=1 npx playwright test` on this spec writes the record only when a value moved,
  a second armed run moves no byte, and the unarmed run asserts the live normalized observations
  equal the record. The record keeps the fixture page's story index verbatim — the index T003's demo
  fact and T002's join suite read — so the index stored there is not rewritten in this task; what
  moves is the observation of the answer and the counted absence becoming a counted answer.
- Keep the record checkout-independent: the extension id, tab ids and the fixture port stay
  placeholders, `capture.head` is `git rev-parse HEAD` at the armed run and the `capture.reading`
  holds the reading to `capture.head` rather than HEAD.
- The build comes first: `npx nx run angular-ai-devtools:build-extension`, then the armed run, then
  `git checkout -- extension/panel/index.html` because the panel entry is tracked build output no task
  owns and the rebuild reproduces the committed bytes (this milestone's panel change is T003's and it
  lands before this task).
- No suite under `scripts/` changes here, no record other than the probe record is touched, and no
  product source changes.

- Every suite the pinned-file closure names on a file this task changes is declared here and
  re-run where its assertion moves, so a landing cannot red a suite it did not declare; no earlier
  assertion is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/storybook-index.js — the only reader of a page's Storybook story index
function storybookIndex(reading) {
  return { state, source, count, stories, reason, observed }
}
```

`state` is one of `index`, `storybook-absent` or `index-unreadable`; `source` is the one documented
global's own name in the `index` state and null otherwise; `count` is the number of entries the index
carries and null where no index was read; `stories` is the index's own rows in its own order, each
`{ id, title }` copied verbatim, and empty only in the `index` state with a zero-story index;
`reason` is null exactly in the `index` state and one of the closed reason words below otherwise;
`observed` quotes the reading the join was given and adds nothing.

Reason words, closed set: `no-storybook-preview-global` for a page whose main frame carries no
`window.__STORYBOOK_PREVIEW__`; `story-index-unreadable` for a page whose global carries no readable
story index; `reading-not-taken` for a reading the join was not given.

The MAIN-world script announces the answer on `window` as the CustomEvent `angular-ai:storybook-index`
carrying the answer as its `detail`, and the isolated relay forwards that payload verbatim to the
background as a runtime message of the same type.

## Intent coverage

- None

## Acceptance criteria

1. The loaded run observes the answer on the extension surface in an ordinary tab: an extension page
   receives the re-broadcast `angular-ai:storybook-index` message with the fixture tab's own id, the
   named source `window.__STORYBOOK_PREVIEW__` and the count the index itself states, for the fixture
   page whose main frame carries the global — with each state its own assertion and its own evidence,
   waited on under a deadline and never on a fixed sleep.
2. A fixture page carrying no global answers one named reason word with no story row and no count; a
   page served at an `iframe.html?id=` URL without the global answers that same named absence; and a
   page whose global carries no readable index answers its own named reason word — never an empty
   story list in any of the three.
3. `research/raw/m075-storybook-preview.json` is re-derived at this head by `M075_CAPTURE=1 npx playwright test`
   on that spec: a second armed run moves no byte, the unarmed run asserts the live normalized
   observations equal the record and writes nothing, and the record keeps the fixture page's story
   index verbatim while its observation block records the answer and the counted absence becoming a
   counted answer.
4. The spec launches only through `openExtensionContext`, reads the extension id from the service
   worker's URL and never as a literal, attaches `DEVTOOLS_PANEL_LIMIT` as its one annotation, and
   carries neither `chrome.devtools` nor `devtools://`; no test title, assertion or annotation claims
   the DevTools panel was driven (N7), and no file of `spikes/ng222-app` is touched.
5. The Verify rebuilds the panel, runs the armed capture, restores `extension/panel/index.html`,
   runs `npm run check` and runs `npx prettier --check` on every touched file; the Log records the
   record's before and after bytes, the recorded head, the normalized readings and the restore
   decision.

## Verify

```bash
node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && M075_CAPTURE=1 npx playwright test apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts && git checkout -- extension/panel/index.html && npm run check && npx prettier --check apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts research/raw/m075-storybook-preview.json
```

## Log

- pending — sliced by the planner at M075's plan gate. This Log records the probe record's bytes and sha256 before and after the armed run, the head it was captured at, the normalized readings for each state, and whether `extension/panel/index.html` was restored or committed and why.
- 2026-12-15: task reset to pending — T006 reads extension/panel/index.html; plan-files closure names extension-proof.spec.ts as a reader of it
- 2026-12-15: task reset to pending — T006 re-derives research/raw/m075-storybook-preview.json; plan-files closure names storybook-index.test.mjs as a reader of the record
- 2026-12-15: task reset to pending — T006 re-derives research/raw/m075-storybook-preview.json; plan-files closure names storybook-mutants.test.mjs as a reader of the record
- 2026-12-15: task reset to pending — T006 re-derives research/raw/m075-storybook-preview.json; plan-files closure names storybook-reader.test.mjs as a reader of the record
