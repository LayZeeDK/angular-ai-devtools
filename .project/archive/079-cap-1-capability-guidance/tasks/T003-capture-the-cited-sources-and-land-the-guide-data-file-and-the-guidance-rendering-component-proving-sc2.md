---
id: T003
title: Capture the cited sources and land the guide data file and the guidance rendering component, proving SC2
wave: 3
status: done
deps: [T001, T002]
agent: build_T003
base: 1231e6e18e8cb395964497d4e5c30e3e59228fd5
worktree: null
task_branch: null
files:
  - src/panel/prompt-capability-guide.ts
  - apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts
  - apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts
  - scripts/prompt-capability-guide.test.mjs
  - scripts/capability-guidance-readers.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - src/panel/prompt-capability.ts
  - apps/angular-ai-devtools/src/app/extension-prompt.service.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts
  - apps/angular-ai-devtools/src/app/jobs/clone-measurement.spec.ts
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - research/raw/m079-capability-guidance-inputs.json
---

# T003 — Capture the cited sources and land the guide data file and the guidance rendering component, proving SC2

## Context

INTENT SC2 requires the guidance to name the capability and only what enables it, from one cited
guide data file: for each guidance state (every state but `ready`) the guide carries rows naming what
is missing and what enables it, each row carrying its browser label (`Chrome`, `Edge`, or a
browser-free label), its step text, the source URL that states the step and the date that source was
captured (INTENT C7). The cited sources are Chrome's Prompt API page
`https://developer.chrome.com/docs/ai/prompt-api` and Microsoft Edge's page
`https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api` (status 200, last
updated 2026-11-23), which state the four availability answers, `edge://flags` searching `Prompt
API` and selecting `Enabled` then restarting, `edge://on-device-internals`, `On-device AI` under
Settings, and the model downloading on the first use. Nothing is written from memory: a capture that
fails leaves that row unwritten rather than guessed (INTENT C7, C8).

No browser detection selects a row (INTENT C4): the CDK platform module is not imported, no
`navigator.userAgent` is read and no user agent is parsed; the guide carries its rows under their own
browser label and renders them together for a state. No remedy outside the browser-local Prompt API
is named (INTENT N1): no page edit, no application-code change, no dependency install, no schematic
and no file to create. The guide data file and the rendering component live outside the
`panel-*.ts` copy-surface glob (the `src/panel/story-explain-view.ts` precedent, INTENT C6), so no
route, surface, loader key or digest row is added.

T002 landed the pure capability-state module with the closed seven state words and
`readPromptCapability`; the guide keys are every state but `ready`, read from
`PROMPT_CAPABILITY_STATES`.

## Approach

- Capture the two cited pages at build time and record the capture in the guide data file: for each
  source URL record the URL, the capture date, the observed status and the exact statements the rows
  rest on, in `GUIDE_SOURCES`. Every flag name, internal page (`chrome://flags`, `edge://flags`,
  `edge://on-device-internals`) and download step a row prints must appear in a captured statement
  of that row's source; a statement the capture does not hold is not written and a source that
  cannot be captured leaves its rows unwritten with the absence recorded.
- Land `src/panel/prompt-capability-guide.ts` exporting `GUIDE_STATES`, `PROMPT_CAPABILITY_GUIDE` and
  `GUIDE_SOURCES` as the shared interface contract describes: each guidance state carries a
  `missing` statement of what is missing and a non-empty `rows` list in the guide's own order, each
  row carrying its browser label, its browser-local step text, its source URL and its capture date;
  `ready` carries no guidance and is stated as the one state with zero rows. The file imports only
  the pure capability module's state tuple, reads no DOM, global, navigator or URL and names no page
  edit, application-code change, dependency install, schematic or file to create.
- Land `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts` named outside the
  `panel-*.ts` glob: selector `app-prompt-capability-guidance`, one input `state: PromptCapabilityState`,
  rendering the state's `missing` line and each row's label, step, source URL and capture date
  verbatim in the guide's own order under the seven test ids, rendering nothing for `ready`, and
  performing no browser detection, DOM query or URL read. Keep its code free of the four shapes the
  M072 panel-services guard counts (a toast signal, a tooltip directive selector, a clipboard write
  and a confirm dialog open) and free of native `title` attributes and page protocol calls.
- Write `scripts/prompt-capability-guide.test.mjs` as a `node:test` suite reading the committed guide
  text through `scripts/capability-guidance-readers.mjs` and executing the guide module under node
  type stripping. It holds SC2: every guidance state has a `missing` statement and non-empty rows
  (E8 zero-row refusal, with `ready` stated as the one zero-row state); every row carries its label,
  step, source URL and capture date and the URL and date resolve to a `GUIDE_SOURCES` entry whose
  statements state the printed flag name, internal page or download step (E6); no row names a page
  edit, an application-code change, a dependency or package install, a schematic or a file to create
  (E7, N1); no browser detection exists — no `navigator.userAgent`, no `Platform`, no other
  user-agent read — and the state's rows render in the guide's own order each under its label,
  never sorted, merged or deduplicated (E9); flags, internal pages and step text are rendered as
  exact code points with no HTML escaping, trimming, case folding or link rewriting (E10).
- Write `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts` mounting the
  component with TestBed: it proves every guidance state renders its missing line and every row's
  label, step, source and captured date verbatim in the guide's order, `ready` renders no guidance
  element at all, the internal pages and flag names keep their code points, and the component source
  scans free of browser detection and outside the `panel-*.ts` glob; a mutant rendering the guidance
  for `ready` or dropping a row's label or source reddens naming what it rendered.
- Prove every mutant the intent names for SC2 against in-memory copies: a row naming a page edit, an
  application-code change, a package to install or a file to change; an invented flag or step the
  capture does not state; rows reordered, merged or deduplicated; a row's label, source URL or
  capture date dropped; a guidance state's rows emptied; a guide file with zero rows; and a mutated
  word trimmed, case-folded or HTML-interpreted. Each reddens naming the row, string or state it
  changed.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves.
- Touch no surface, no service, no route, no manifest, no dependency and no record; nothing is
  installed and no Storybook story is added (M080 owns showcase stories).

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

- `src/panel/prompt-capability.ts` exports `PROMPT_CAPABILITY_STATES` — the closed seven words `no-prompt-api`, `prompt-api-unavailable`, `model-downloadable`, `model-downloading`, `advertised-but-failing`, `ready`, `capability-unreported` in that order — the type `PromptCapabilityState`, and `readPromptCapability(observation)` answering one of those seven from the handed-in object `{ globalPresent, availability, createRejected }` without reading DOM, page globals, navigator, URLs, clocks, network or a second record, writing nothing into its input and answering deep-equal on a second call: absent or non-callable global (`globalPresent: false`) answers `no-prompt-api`; `unavailable` answers `prompt-api-unavailable`; `downloadable` answers `model-downloadable`; `downloading` answers `model-downloading`; `available` with `createRejected: true` answers `advertised-but-failing`; `available` with no observed failure answers `ready`; any other, empty, non-string or missing availability, a throw, or a missing or null observation answers `capability-unreported`; the availability word is compared as exact code points with no trim, case fold, Unicode normalisation or coercion.
- `src/panel/prompt-capability-guide.ts` exports `GUIDE_STATES` — every capability state but `ready` in the same order — and `PROMPT_CAPABILITY_GUIDE`, mapping each guidance state to `{ missing, rows }` where `missing` names what is missing and `rows` is the state's non-empty list in the guide's own order of `{ label, step, source, captured }` rows: `label` is the browser label (`Chrome`, `Edge` or a browser-free label), `step` is the browser-local step text, `source` is the URL that states the step and `captured` is the date that source was captured; the same file exports `GUIDE_SOURCES`, each entry `{ url, captured, statements }` holding the captured statements the rows rest on, and no flag name, internal page or download step appears anywhere the capture does not state.
- `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts` declares `PromptCapabilityGuidanceComponent`, selector `app-prompt-capability-guidance`, with one input `state: PromptCapabilityState`; it renders the state's `missing` line and every row of `PROMPT_CAPABILITY_GUIDE[state].rows` verbatim in guide order under its browser label, step, source URL and capture date as exact code points with no HTML interpretation, trim or case fold, renders nothing at all for `ready`, reads no DOM, global, navigator or URL and sniffs no browser; its test ids are `capability-guidance`, `capability-guidance-missing`, `capability-guidance-row`, `capability-guidance-label`, `capability-guidance-step`, `capability-guidance-source` and `capability-guidance-captured`.
- `apps/angular-ai-devtools/src/app/extension-prompt.service.ts` adds `readonly capability: Signal<PromptCapabilityState>` and `async readCapability(): Promise<PromptCapabilityState>` which observes the panel-local `globalThis.LanguageModel` afresh on every call through `readPromptCapability` and sets `capability`; `ready` is true only while `capability()` is `ready`, and `checkAvailability()` sets the same signal, so the capability is never latched at startup, construction or module load.
- Each of the seven surfaces — `error-explainer`, `interop` through `interop.service.ts`, `n1-update-cause`, `n2-signal-provenance`, `n3-di-doctor`, `stale-view` through `stale-view.service.ts` and `story-explain` — renders `app-prompt-capability-guidance` with `prompt.capability()` in place of its request affordance while the state is not `ready`, offers no usable request and makes no model call then, renders the existing `data-testid="explain"` affordance and no guidance while the state is `ready`, reads `readCapability()` at the moment of every request, and sends the same question each sends today; `story-explain` keeps its `no-language-model` state word verbatim with the guidance beside it.

## Intent coverage

- SC2

## Acceptance criteria

1. `src/panel/prompt-capability-guide.ts` is the one cited guide file: every guidance state but
   `ready` carries a `missing` statement and a non-empty list of rows in the guide's own order, each
   row carrying its browser label, step text, source URL and capture date, and `GUIDE_SOURCES` holds
   the captured statements each row rests on; `ready` carries zero rows and is stated as the one
   such state; a row without its URL or date, a URL without its capture, an empty state's rows or a
   zero-row guide reddens naming the row or state.
2. SC2 is held by `scripts/prompt-capability-guide.test.mjs` including E6, E7, E8, E9 and E10: every
   flag name, internal page (`chrome://flags`, `edge://flags`, `edge://on-device-internals`) and
   download step printed is one the captured statements state with its URL and capture date; no row
   names a page edit, an application-code change, a dependency or package to install, a schematic or
   a file to create; a state with zero rows or a zero-row guide reddens naming the emptiness; no
   browser detection exists — no `navigator.userAgent`, no `Platform`, no user-agent read — and a
   state's rows render in the guide's own order each under its label, never sorted, merged or
   deduplicated; internal pages, flag names and step text keep their exact code points.
3. `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts` renders every guidance
   state's missing line and rows verbatim in guide order under its labels and test ids, renders
   nothing for `ready`, reads no DOM, global, navigator or URL, sniffs no browser and sits outside
   the `panel-*.ts` glob;
   `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts` proves each state
   rendered verbatim, the absent `ready` rendering and the code-point preservation on the internal
   pages and flag names, with a mutant rendering guidance for `ready` or dropping a label or source
   reddening naming what it rendered.
4. The mutants the intent names for SC2 redden by name against in-memory copies of the guide and
   component texts — a page-edit, package-install or application-code-change remedy; an invented
   flag or step the capture does not state; reordered, merged or deduplicated rows; a dropped label,
   URL or capture date; an emptied state's rows; a zero-row guide file; and a trimmed, case-folded
   or HTML-interpreted word — each naming the row, string or state it changed.
5. `scripts/capability-guidance-readers.mjs` exposes the pure guide and render readers every suite
   shares: they read no file of their own, write nothing into their inputs, answer deep-equal on a
   second call, mask string and template literal contents and comments when scanning for a second
   declaration so a quotation is a citation, and refuse an empty or comment-only search space by
   name; the suite proves every real file it read byte-identical by sha256 at the end.
6. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/prompt-capability-guide.test.mjs` appended after its last block in this same task, moving
   no cited line above it; no surface, service, route, manifest, dependency or record is changed and
   no Storybook story is added.
7. The Verify runs the node suite, the component spec, `npm run check` and `npx prettier --check` on
   every touched file; the Log records the captured sources with their URLs, status, dates and
   statement counts, the guidance states and row counts, the browser labels, the code-point readings
   and every mutant that reddened naming what it moved.

## Verify

```bash
node --test scripts/prompt-capability-guide.test.mjs && npx nx run angular-ai-devtools:test --include=apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts && npm run check && npx prettier --check src/panel/prompt-capability-guide.ts apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts scripts/prompt-capability-guide.test.mjs scripts/capability-guidance-readers.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records the captured sources with their URLs, status, dates and statement counts, the guidance states and row counts, the browser labels, the code-point readings and every mutant that reddened naming what it moved.
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-panel-unchanged.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/head-record.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m078-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m077-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m068-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/recordings-manifest.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m074-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m076-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/storybook-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/panel-demo.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/token-baseline.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-answer.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-signals-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m059-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-story-gap-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-story-explain-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m078-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — interface contract closure: declare src/panel/prompt-capability.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/extension-prompt.service.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/jobs/clone-measurement.spec.ts
- 2026-12-16: task reset to pending — interface contract closure: declare scripts/answer-block.test.mjs
- 2026-12-16: task reset to pending — interface contract closure: declare scripts/answer-record-shape.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: T003 landed SC2. `src/panel/prompt-capability-guide.ts` is the one cited guide data file: it imports only the capability state type from `src/panel/prompt-capability.ts`, exports `GUIDE_STATES` (every capability state but `ready`, in capability order: no-prompt-api, prompt-api-unavailable, model-downloadable, model-downloading, advertised-but-failing, capability-unreported), `PROMPT_CAPABILITY_GUIDE` with a missing line and non-empty rows for every guidance state, and `GUIDE_SOURCES`; `ready` is stated as the one capability state carrying zero rows and no guide entry. Captured sources (held to the T001 capture in `research/raw/m079-capability-guidance-inputs.json`): Chrome https://developer.chrome.com/docs/ai/prompt-api — status 200, last updated 2026-11-23, captured 2026-12-16, 2 statements (`states the same four answers for \`LanguageModel.availability()\``; `the model is downloaded separately the first time an origin uses the API`); Edge https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api — status 200, last updated 2026-11-23, captured 2026-12-16, 5 statements (the four `LanguageModel.availability()` answers; the enable steps `edge://flags`, search `Prompt API`, select `Enabled`, restart Edge; the internal page `edge://on-device-internals` with the device performance class; the `On-device AI` option under `Settings > Copilot and AI`; that the model downloads on the first call). Guidance states and row counts: no-prompt-api 3 rows (Edge, Edge, Edge), prompt-api-unavailable 3 rows (Edge, Edge, Edge), model-downloadable 2 rows (Edge, Chrome), model-downloading 2 rows (Chrome, Edge), advertised-but-failing 3 rows (Edge, Edge, Chrome), capability-unreported 2 rows (Edge, Edge) — 15 rows total, browser labels Chrome and Edge, both Chrome and Edge rows rendered in the guide's own order; no chrome://flags row is printed because no captured statement states it. Code-point readings: `edge://flags`, `edge://on-device-internals`, `Prompt API`, `Enabled`, `On-device AI`, `Settings > Copilot and AI`, with no HTML escaping, trimming, case folding or link rewriting. `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts` declares `PromptCapabilityGuidanceComponent`, selector `app-prompt-capability-guidance`, one `state: PromptCapabilityState` input, renders the missing line and each row's label, step, source and capture date verbatim in guide order under the seven test ids `capability-guidance`, `capability-guidance-missing`, `capability-guidance-row`, `capability-guidance-label`, `capability-guidance-step`, `capability-guidance-source`, `capability-guidance-captured`, renders nothing at all for `ready`, sits outside the panel-*.ts copy-surface glob and names no browser detection, DOM/host read, address read, HTML interpretation, trimming, case folding, guarded behaviour, native title attribute or page protocol call. `scripts/prompt-capability-guide.test.mjs` (18 tests, 4 suites) holds E6-E10 through `scripts/capability-guidance-readers.mjs` (readGuide, readGuidanceRender) and node type stripping; `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts` (14 tests) proves each guidance state rendered verbatim in guide order, `ready` rendering nothing and the exact code points. Mutants each reddened naming the row, string or state moved: a row naming a page edit (`Edit the inspected page`), an application-code change (`Change the application code`), a package install (`npm install`), a schematic (`ng generate`) and a file to create (`Create a file`); an invented internal page `edge://prompt-internals`, an invented flag name `Prompt API Preview` and the unstated `chrome://flags`; rows reordered, merged and deduplicated; a dropped label, source URL and capture date; an uncaptured row URL and a changed captured statement; a trimmed, case-folded and HTML-escaped word; browser detection tokens navigator/userAgent, Platform, document and URL added to the guide and to the component, with a quotation in a comment or literal staying a citation; and the component mutants rendering guidance for `ready`, dropping a row label, dropping a row source and folding a step. External mutant runs reddened naming what moved and were restored byte-identical: guide sha256 ca74e6561a06de22a27156b413ee165c7208c8076697da3d65cf71aa98687d3c, component sha256 18f40a3c69a282f44a03fe6cb11d68b29aaa89eae01a79da6dee6659d549b185. `scripts/gate-integrity.test.mjs` carries the suite's SUITE_DIFF_REASONS row appended after its last block moving no cited line above. Verify: `node --test scripts/prompt-capability-guide.test.mjs` pass 18/18, `npx nx run angular-ai-devtools:test --include=apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts` pass 14/14, `npm run check` pass, `npx prettier --check` on the touched files pass. No surface, service, route, manifest, dependency, Storybook story or record is changed and no earlier assertion is weakened.
- Landed paths: `src/panel/prompt-capability-guide.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts`, `scripts/prompt-capability-guide.test.mjs`, `scripts/capability-guidance-readers.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `src/panel/prompt-capability.ts`, `apps/angular-ai-devtools/src/app/extension-prompt.service.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts`, `apps/angular-ai-devtools/src/app/jobs/clone-measurement.spec.ts`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `research/raw/m079-capability-guidance-inputs.json` — each is read from this tree, ready.
