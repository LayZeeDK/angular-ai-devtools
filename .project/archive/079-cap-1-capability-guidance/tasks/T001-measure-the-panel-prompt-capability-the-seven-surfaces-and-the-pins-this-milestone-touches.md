---
id: T001
title: Measure the panel prompt capability, the seven surfaces and the pins this milestone touches
wave: 1
status: done
deps: []
agent: build_T001
base: 7c64a7a46dd4224052ede4311c88fdb5dd7839ce
worktree: null
task_branch: null
files:
  - scripts/capability-guidance-readers.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - research/raw/m079-capability-guidance-inputs.json
  - scripts/recordings.json
  - scripts/gate-integrity.test.mjs
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - scripts/answer-record-shape.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/answer-block.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - scripts/extension-playwright-assertions.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/tutor-answer.test.mjs
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
---

# T001 — Measure the panel prompt capability, the seven surfaces and the pins this milestone touches

## Context

The panel-local Prompt API's capability is read today by one service and nowhere else (INTENT C1):
`apps/angular-ai-devtools/src/app/extension-prompt.service.ts:38-40` reads `globalThis.LanguageModel`,
`:44-45` declares the `status` and `availability` signals (`checkAvailability()` at `:54-77` sets
`availability` to `no LanguageModel` at `:59` when the global is absent and to the browser's own
answer verbatim at `:64-65`, `'unknown'` when empty), and `:89-120` runs the session. The seven
surfaces that can call it and what each does when it cannot are the four behaviours C2 measured:
`apps/angular-ai-devtools/src/app/error-explainer.component.ts:67-68` and
`n3-di-doctor.component.ts:104-105` return silently; `n1-update-cause.component.ts:55-58` and
`n2-signal-provenance.component.ts:90-93` print `Prompt API: {{ prompt.availability() }}`;
`interop.component.ts:21-24` and `stale-view.component.ts:18-21` render
`unavailable: signal graph destroyed`; and `story-explain.component.ts:174-178` states
`no-language-model` with no remedy.

The panel pins this milestone touches (INTENT C6, SC5):
`apps/angular-ai-devtools/src/app/app.routes.ts:18` declares `PANEL_SURFACES` with 40 names and the
same file writes 10 `path: '` literals; `panel-demo.ts` carries 40 `LOADERS` keys;
`research/raw/m061-surface.json` `counts` reads `panelSurfaces: 40`, `loaderKeys: 40`,
`orderedPaths: 50`, `digestRows: 204`, `copyRecordSurfaces: 31` and
`copyRecordSentencesCompared: 213`; `scripts/panel-bundle-budget.test.mjs:81-83`, `:103` and
`:110-134` hold `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb`, `PRE_MILESTONE_INITIAL_KB` 535.44 and
`MILESTONE_BUDGET_MOVE` naming M077 with a cumulative 68.41 kB move to a 603.85 kB ceiling;
`scripts/recordings.json` carries 38 rows; `scripts/gate-integrity.test.mjs` holds
`SUITE_DIFF_REASONS`; and the four held-out source pins are
`tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` with the questions pinned at `:589`.

The cited sources the guide may carry were read at this boundary (INTENT C7):
`https://developer.chrome.com/docs/ai/prompt-api` and
`https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api` (status 200, last
updated 2026-11-23) state the four availability answers and the enable steps. This milestone writes
the guide from a capture recorded in the guide data file and nothing from memory. The DevTools panel
is not driven and nothing here claims it:
`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit.

## Approach

- Write `scripts/capability-guidance-inputs.test.mjs` as a `node:test` suite with one armed capture
  behind `M079_CAPTURE=1`, in the shape `scripts/ds-story-inputs.test.mjs` uses: the unarmed run
  re-derives every invariant value from the tree and asserts the committed record is exactly that
  derivation and that its own bytes did not move; the armed run re-derives, writes the record only
  when a value moved, refuses a candidate that is not the fixed point of its own default derivation,
  and a second armed run moves no byte.
- Land `scripts/capability-guidance-readers.mjs` as the one pure text-reading module every later
  suite imports: synchronous readers over the texts they are handed — `readCapabilityService`,
  `readSurfaceWiring`, `readGuide`, `readGuidanceRender`, `readPanelCounts` and `readBudgetPins` —
  that read no file of their own, write nothing into their inputs, answer deep-equal on a second
  call, and mask string and template literal contents and comments when scanning for declarations so
  a later suite's quotation of a declaration is a citation rather than a second copy.
- Measure and record the capability service's observable behaviour from its committed text: the
  `globalThis.LanguageModel` read at `extension-prompt.service.ts:38-40`, the `status` and
  `availability` signals, the `no LanguageModel` answer, the four browser availability words, the
  `'unknown'` empty answer and the session path; record each of the seven surfaces' call site and
  absent-capability behaviour with the file and line that carries it, and record the sha256 of the
  four held-out pinned sources and of `tests/held-out/fixture-explainers-unchanged.test.mjs`.
- Measure and record the panel pins from the tree: 40 `PANEL_SURFACES` names, 40 `LOADERS` keys, 10
  written route literals, `orderedPaths` 50, 204 digest rows from `extension/copy-digest.json`, the
  copy record's 31 surfaces and 213 sentences from `research/raw/m048-surface-copy.json`, and the
  `counts` block of `research/raw/m061-surface.json`; parse the four budget constants from
  `scripts/panel-bundle-budget.test.mjs`; count the rows of `scripts/recordings.json` beside this
  record's own row; and record the test-chain stages and globs parsed from `package.json` and the
  panel test target.
- Record the cited sources as frozen provenance at `capture.head`: each source URL, the status and
  capture date the task observed when it read the page, and the statements the guide may rest on,
  with the statements re-read from the tree at capture.head and never re-derived from a later tree;
  a source the task could not capture is recorded as absent and leaves its rows unwritten rather
  than guessed.
- Publish `research/raw/m079-capability-guidance-inputs.json` with `schema`, `milestone: 'M079'`,
  `task: 'T001'`, `question`, `capture` (`command`, `check`, `records`, `head` from
  `git rev-parse HEAD`, `armedBy: 'M079_CAPTURE=1'`, `reading` holding its head to `capture.head`
  rather than HEAD), `service`, `surfaces`, `heldOutPins`, `measured`, `sources` and `recordings`.
  Every numeric byte total it states carries its own prose sentence stating that total, so
  `scripts/recording-consistency.test.mjs` reads the prose against the same record; no byte count is
  stated without the word bytes.
- Land this record's own row in `scripts/recordings.json` in this same task, naming
  `scripts/capability-guidance-inputs.test.mjs` and `M079_CAPTURE=1`, beside the existing rows and
  dropping none; append this suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs`
  after its last block so no cited line above moves.
- Touch no product source under the panel app or the extension, install nothing, start no browser,
  Storybook server or DevTools-panel drive and write no other record. Every path, selector, hash and
  count is carried as the exact code points the tree holds.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/capability-guidance-inputs.test.mjs` runs unarmed over the committed tree, derives every
   invariant field of `research/raw/m079-capability-guidance-inputs.json` from the tree and asserts
   the record is exactly that derivation and that its own bytes did not move; `M079_CAPTURE=1`
   re-derives and writes only on a moved value, a second armed run moves no byte, and mutants — a
   changed selector, count, constant, sha256 or recording row — redden naming the field and both
   values.
2. The record carries the capability service's readings — the `globalThis.LanguageModel` read, the
   `status` and `availability` signals, the `no LanguageModel` answer, the four availability words
   and the `'unknown'` empty answer — and each of the seven surfaces' call site and absent behaviour
   with file and line, plus the sha256 of the four held-out pinned sources and the pin suite; a
   mutant changing one reading reddens naming the surface and the line it moved.
3. The record carries the panel counts 40/40/10/50/204/31/213, the four budget constants, the
   recordings row count beside its own row and the test-chain stages and globs, all re-read from the
   tree on every run; a mutant moving any count, constant or glob reddens naming it against the
   tree's own reading.
4. The record carries the cited sources as frozen provenance at `capture.head` — each source URL,
   its status, its capture date and the statements the guide may rest on — and a mutant changing an
   absence or a statement reddens naming the source; every numeric byte total the record states is
   stated in prose in the same record and `scripts/recording-consistency.test.mjs` is green.
5. `scripts/capability-guidance-readers.mjs` exports the pure readers of the Approach, reads no file
   of its own, answers deep-equal on a second call without moving its inputs, refuses an empty or
   comment-only search space by name, and distinguishes a quotation inside a string literal or a
   comment from a declaration in code; the suite proves every real file it read byte-identical by
   sha256 at the end.
6. `scripts/recordings.json` carries one added row for
   `research/raw/m079-capability-guidance-inputs.json` naming
   `scripts/capability-guidance-inputs.test.mjs` and `M079_CAPTURE=1`, no earlier row is dropped and
   `node --test scripts/recordings-manifest.test.mjs` is green; `scripts/gate-integrity.test.mjs`
   carries a `SUITE_DIFF_REASONS` row for the new suite appended after its last block, moving no
   cited line above it.
7. The Verify runs the armed capture and the unarmed suite and manifest suite, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the before and after bytes and
   sha256 of the record, the head captured, the service and surface readings, the held-out pin
   hashes, the measured counts and constants, the row landed, and that the placeholder Log names no
   path.

## Verify

```bash
M079_CAPTURE=1 node --test scripts/capability-guidance-inputs.test.mjs && node --test scripts/capability-guidance-inputs.test.mjs scripts/recordings-manifest.test.mjs scripts/recording-consistency.test.mjs && npm run check && npx prettier --check scripts/capability-guidance-readers.mjs scripts/capability-guidance-inputs.test.mjs research/raw/m079-capability-guidance-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records the before and after bytes and sha256 of the measurement record, the head it was captured at, the service and seven-surface readings, the held-out pin hashes, the measured counts and constants, the sources captured and the manifest row landed.
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/answer-record-shape.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-inputs.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/head-record.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/m068-verdict-claims.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/story-explain-inputs.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/story-gap-inputs.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/token-baseline.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires research/raw/m074-extension-probe.json declared: apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts writes it with M074_CAPTURE=1, and scripts/extension-playwright-assertions.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m075-storybook-preview.json declared: apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts writes it with M075_CAPTURE=1, and apps/angular-ai-devtools/src/app/panel-demo.spec.ts reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m070-answer-blocks.json declared: apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts writes it with M070_CAPTURE=1, and scripts/answer-block.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m078-ds-story-inputs.json declared: scripts/ds-story-inputs.test.mjs writes it with M078_CAPTURE=1, and scripts/ds-panel-unchanged.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m077-story-explain-inputs.json declared: scripts/story-explain-inputs.test.mjs writes it with M077_CAPTURE=1, and apps/angular-ai-devtools/src/app/story-explain.component.spec.ts reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m076-story-gap-inputs.json declared: scripts/story-gap-inputs.test.mjs writes it with M076_CAPTURE=1, and apps/angular-ai-devtools/src/app/panel-demo.spec.ts reads it
- 2026-12-16: task reset to pending — plan-files requires scripts/answer-block.test.mjs declared: it reads research/raw/m070-answer-blocks.json
- 2026-12-16: task reset to pending — plan-files requires scripts/storybook-index.test.mjs declared: it reads research/raw/m075-storybook-preview.json
- 2026-12-16: task reset to pending — plan-files requires scripts/storybook-mutants.test.mjs declared: it reads research/raw/m075-storybook-preview.json
- 2026-12-16: task reset to pending — plan-files requires scripts/storybook-reader.test.mjs declared: it reads research/raw/m075-storybook-preview.json
- 2026-12-16: task reset to pending — plan-files requires research/raw/m076-verdict-claims.json declared: scripts/m076-verdict-claims.test.mjs writes it with M076_CAPTURE=1, and scripts/recordings-manifest.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m077-verdict-claims.json declared: scripts/m077-verdict-claims.test.mjs writes it with M077_CAPTURE=1, and scripts/recordings-manifest.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m074-extension-probe.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/extension-playwright-assertions.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m075-storybook-preview.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare apps/angular-ai-devtools/src/app/panel-demo.spec.ts instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare apps/angular-ai-devtools/src/app/story-explain.component.spec.ts instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/m077-verdict-claims.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-explain-mutants.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-explain.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m070-answer-blocks.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m078-ds-story-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/ds-panel-unchanged.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/ds-story-mutants.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-story-explain-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-story-gap-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/m076-verdict-claims.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-gap-mutants.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-gap.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/recordings-manifest.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/tutor-answer.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m063-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m074-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-signals-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m059-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m063-record-shapes.json and declare its readers
- 2026-12-16: T001 measured and landed the baseline; the planner placeholder line above names no path (it speaks of the measurement record and spells no file path), and this entry appends after it. Record `research/raw/m079-capability-guidance-inputs.json` is published by its armed writer M079_CAPTURE=1 node --test `scripts/capability-guidance-inputs.test.mjs`: before its first write the record was absent (0 bytes); after the armed write it is 22059 bytes, sha256 21279efec2aedf159dbb95868cedc3afa6f7a4a16252a43bd762f1d547a86815; a second armed run moved no byte (22059 bytes, same sha256), the unarmed run wrote nothing (with the record moved aside it failed naming the record missing and created no file), and a record mutant changing the panel-surface count reddened naming measured.panelSurfaces: recorded 41, derived 40, after which the bytes were restored byte-identical to the sha256 above. capture.head is dcc75beac67d927bdc94efb5ee7c98da776d58c0 (git rev-parse HEAD at capture), and every measured value is re-read from the tree at that head through git show. Service readings from `apps/angular-ai-devtools/src/app/extension-prompt.service.ts`: the languageModel function at :38 reads globalThis.LanguageModel at :39; the status signal at :44 (type PromptStatus, initial idle) and the availability signal at :45 (type string, initial unknown); the no LanguageModel answer at :59, the avail || 'unknown' empty answer at :65 and the available branch at :66; the four browser availability words available, downloadable, downloading and unavailable read from `apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts`; and the session path lm.create() at :107, session.prompt(...) at :108 and session?.destroy() at :118. Seven-surface readings: error-explainer calls at :69 and returns silently at :67-68; n3-di-doctor calls at :106 and returns silently at :104-105; n1-update-cause calls at :243 and :255 and renders Prompt API: {{ prompt.availability() }} at :55-58; n2-signal-provenance calls at :289 and renders the same availability word at :90-93; interop calls at interop.service.ts:372, renders unavailable: signal graph destroyed at interop.component.ts:21-24 and sets unavailable at interop.service.ts:367-371; stale-view calls at stale-view.service.ts:91, renders the same line at stale-view.component.ts:18-21 and sets unavailable at stale-view.service.ts:86-90; story-explain calls at :180 and states no-language-model at :174-178. Held-out pins: `tests/held-out/fixture-explainers-unchanged.test.mjs` sha256 5bc93663fff3e132f7b1ba7ecbc270a0e950755ca2b207862c7945d3b280ab0d, with PINS at :79-88 and the questions note at :589; n1-update-cause.component.ts sha256 a1d72dbb49a4281d8264a63c5603ef107f417c325df60044ede1550076d34523, n2-signal-provenance.component.ts sha256 6c38e53061b44d94cda818e1ebbe133c6aa16e1af0caf85a683c2a0729439c63, n3-di-doctor.component.ts sha256 45931e31102a2b2018300040995e588cacf13a1be0517c8bb7bb6847afc94ca5 and error-explainer.component.ts sha256 ee616093b6fd0ca6d748f91a57069822869fcf3ab02432f228689ea99b7bc18f, each matching its pinned hash. Measured counts and constants: 40 PANEL_SURFACES names, 40 LOADERS keys, 10 written route literals, 50 ordered paths, 204 digest rows, 31 copy-record surfaces and 213 copy-record sentences compared, matching the M061 counts block 40/40/50/204/31/213; EXPECTED_INITIAL_BUDGET 520kb and 1mb, PRE_MILESTONE_INITIAL_KB 535.44 and MILESTONE_BUDGET_MOVE M077 at 68.41 kB to the 603.85 kB ceiling; test chain 5 stages and 6 globs with the panel test target include **/*.spec.ts and exclude **/*.node.test.ts; and 38 recordings rows beside this record's own row. Sources captured at capture.head: Chrome https://developer.chrome.com/docs/ai/prompt-api (status 200, last updated 2026-11-23, captured 2026-12-16, 2 statements) and Edge https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api (status 200, last updated 2026-11-23, captured 2026-12-16, 5 statements). The shared pure readers are in `scripts/capability-guidance-readers.mjs` (six readers, no file reads of their own, deep-equal on a second call, refusing empty or comment-only search spaces by name and masking quotations in string literals and comments); the manifest row for `research/raw/m079-capability-guidance-inputs.json` naming `scripts/capability-guidance-inputs.test.mjs` and M079_CAPTURE=1 is landed in `scripts/recordings.json` beside the existing rows with none dropped, and the suite's SUITE_DIFF_REASONS row is appended after the last block in `scripts/gate-integrity.test.mjs` moving no cited line. The unarmed suite runs 21 tests (22 with the arm armed), the manifest and consistency suites run 39 tests together with it, all green, and prettier passes on all five touched files.
- Landed paths: `scripts/capability-guidance-readers.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `research/raw/m079-capability-guidance-inputs.json`, `scripts/recordings.json`, `scripts/gate-integrity.test.mjs`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `scripts/answer-record-shape.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/answer-block.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `scripts/extension-playwright-assertions.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/tutor-answer.test.mjs`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs` — each is read from this tree, ready.
