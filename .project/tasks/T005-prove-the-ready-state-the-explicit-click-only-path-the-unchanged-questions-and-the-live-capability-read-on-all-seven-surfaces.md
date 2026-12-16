---
id: T005
title: Prove the ready state, the explicit-click-only path, the unchanged questions and the live capability read on all seven surfaces
wave: 5
status: pending
deps: [T003, T004]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts
  - scripts/prompt-capability-ready.test.mjs
  - scripts/gate-integrity.test.mjs
  - apps/angular-ai-devtools/src/app/extension-prompt.service.ts
  - apps/angular-ai-devtools/src/app/error-explainer.component.ts
  - apps/angular-ai-devtools/src/app/interop.component.ts
  - apps/angular-ai-devtools/src/app/interop.service.ts
  - apps/angular-ai-devtools/src/app/n1-update-cause.component.ts
  - apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts
  - apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts
  - apps/angular-ai-devtools/src/app/stale-view.component.ts
  - apps/angular-ai-devtools/src/app/stale-view.service.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.ts
  - apps/angular-ai-devtools/src/app/app.spec.ts
  - apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts
  - apps/angular-ai-devtools/src/app/interop-attribution.node.test.ts
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/interop-slice.node.test.ts
  - apps/angular-ai-devtools/src/app/jobs/clone-measurement.spec.ts
  - apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts
  - apps/angular-ai-devtools/src/app/n3-di-doctor.component.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/chunk-failure-claims.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-confirm-gate.test.mjs
  - scripts/stale-view-panel-drive.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - tests/held-out/fixture-explainers-unchanged.test.mjs
  - src/panel/prompt-capability.ts
  - src/panel/prompt-capability-guide.ts
  - apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts
  - research/raw/m078-ds-story-inputs.json
  - research/raw/m079-capability-guidance-inputs.json
---

# T005 — Prove the ready state, the explicit-click-only path, the unchanged questions and the live capability read on all seven surfaces

## Context

INTENT SC4 requires that with the capability present (`ready`) the guidance does not render on any of
the seven surfaces and each renders exactly its existing affordance and request path — the explicit
`data-testid="explain"` click is the only call site, the question each surface sends is the one it
sends today (the four held-out pinned questions at
`tests/held-out/fixture-explainers-unchanged.test.mjs:589`), and no call happens on load, render or
route entry. With the capability present and no answer yet, the surface renders neither guidance nor
invented text.

The capability is read at the moment of the call and never latched at startup, construction or
module load (the roadmap's own risk, `.project/ROADMAP.md:2699-2700`): a surface whose observation
answers `model-downloadable` and then `ready` moves from the guidance state to its affordance on the
next read, and the reverse moves back, so a model that finishes downloading mid-session is seen
without a reload. T004 landed the service's capability read and the seven surfaces' guidance
rendering, and the four held-out source pins were re-baselined there with the questions unchanged.
This task lands the proof and the mutants for SC4, including held-out E17, without changing what a
question asks.

## Approach

- Write `scripts/prompt-capability-ready.test.mjs` as a `node:test` suite reading the committed texts
  of the seven surfaces, the two services and the service through
  `scripts/capability-guidance-readers.mjs`: it proves each surface renders its guidance only when
  the state is not `ready`, renders the `data-testid="explain"` affordance and no guidance text,
  label, row or URL when `ready` (E16), calls no `explainFacts`, `explainVersion`, `explain`,
  `create` or session on load, render or route entry and only from the explicit click (E18), and
  reads the capability through the model-local observation at the moment of the call with no latch
  at startup, construction or module load (E17); its mutants render the guidance and the affordance
  together, call without the click, change a surface's question and read the capability once and
  keep that answer, each reddening naming what it rendered, changed, called or latched.
- Write `apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts` mounting all seven
  surfaces with `ExtensionPromptService` substituted by a signal-backed stand-in whose capability
  signal the test moves between states. It proves E16 (with `ready` none of the seven renders any
  guidance test id, word, label, row or URL and each renders its existing affordance), E18 (no model
  call lands on mount or render, the explicit `data-testid="explain"` click is the one call site,
  each surface sends the same fact list and question it sends today, and with `ready` and no answer
  yet neither guidance nor invented text renders) and the named held-out E17 test: a surface whose
  observation answers `model-downloadable` and then `ready` moves from the rendered guidance to its
  affordance on the next read, and `ready` then `prompt-api-unavailable` moves it back, with no
  reload and no restart; a mutant latching the first answer reddens naming the latched word and the
  state it answered, and a mutant rendering guidance beside the affordance reddens naming both.
- Where a surface's proof shows the implementation latches the read or renders the guidance beside
  the affordance, fix the surface to read the capability live through `prompt.capability()` and
  `readCapability()` with no other behaviour changed; no question, fact list or envelope changes.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves.
- Do not edit the four pinned questions, the held-out pin suite, the guide, the component, any
  route, surface name, loader key, digest row, manifest, dependency or record; no Storybook story is
  added and no DevTools-panel drive is claimed.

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

- SC4

## Acceptance criteria

1. `scripts/prompt-capability-ready.test.mjs` reads the committed texts of the seven surfaces, the two
   services and the service through `scripts/capability-guidance-readers.mjs`, proves each surface
   renders no guidance when `ready`, offers its existing `data-testid="explain"` affordance as the
   explicit click that is the only call site, makes no call on load, render or route entry, reads
   the capability at the moment of the call with no latch, and changes no surface's question; a
   mutant rendering guidance and the affordance together, calling without the click, changing a
   question or keeping a first answer reddens naming what it rendered, changed, called or latched.
2. SC4 is held by `scripts/prompt-capability-ready.test.mjs` and
   `apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts` including E16, E18 and the
   held-out edge E17: with `ready` none of the seven surfaces renders a guidance word, label, row or
   URL (E16); no model call lands on mount or render, the explicit click is the only call site, each
   surface sends the same fact list and question it sends today, and with `ready` and no answer yet
   neither guidance nor invented text renders (E18); a surface whose observation answers
   `model-downloadable` then `ready` moves from guidance to its affordance on the next read and
   `ready` then `prompt-api-unavailable` moves it back with no reload and no restart (E17).
3. The named held-out E17 test in
   `apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts` drives the substituted
   observation across a mid-session change both ways and a mutant latching the first answer reddens
   naming the latched word it kept and the state it answered.
4. The mutants the intent names for SC4 redden by name — guidance rendered beside the affordance, a
   call without the explicit click, a changed question and a latched capability read — each naming
   what it rendered, changed, called or latched.
5. No question, fact list or envelope of the four held-out pinned explainers moves; the held-out pin
   suite's questions and mutants are untouched, and no route, surface name, loader key, digest row,
   manifest, dependency or record is changed.
6. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/prompt-capability-ready.test.mjs` appended after its last block in this same task,
   moving no cited line above it; no assertion or test title claims the DevTools panel was driven or
   a real model answered.
7. The Verify runs the node suite, the component spec, `npm run check` and `npx prettier --check` on
   every touched file; the Log records each surface's ready rendering, its explicit-click call count,
   the unchanged questions, both directions of the mid-session transition and every mutant that
   reddened naming what it moved.

## Verify

```bash
node --test scripts/prompt-capability-ready.test.mjs && npx nx run angular-ai-devtools:test --include=apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts && npm run check && npx prettier --check apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts scripts/prompt-capability-ready.test.mjs scripts/gate-integrity.test.mjs apps/angular-ai-devtools/src/app/extension-prompt.service.ts apps/angular-ai-devtools/src/app/error-explainer.component.ts apps/angular-ai-devtools/src/app/interop.component.ts apps/angular-ai-devtools/src/app/interop.service.ts apps/angular-ai-devtools/src/app/n1-update-cause.component.ts apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts apps/angular-ai-devtools/src/app/stale-view.component.ts apps/angular-ai-devtools/src/app/stale-view.service.ts apps/angular-ai-devtools/src/app/story-explain.component.ts
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records each surface's ready rendering, its explicit-click call count, the unchanged questions, both directions of the mid-session transition and every mutant that reddened naming what it moved.
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/app.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/interop-attribution.node.test.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m070-answer-blocks.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/answer-block.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/answer-record-shape.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/interop-slice.node.test.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/jobs/clone-measurement.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/n3-di-doctor.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-panel-unchanged.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/head-record.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m068-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m074-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m076-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m077-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m078-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/recordings-manifest.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/panel-confirm-gate.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/stale-view-panel-drive.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/storybook-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/token-baseline.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-answer.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/panel-demo.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-signals-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare tests/held-out/fixture-explainers-unchanged.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m059-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m070-answer-blocks.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-story-gap-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-story-explain-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m078-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — interface contract closure: declare src/panel/prompt-capability.ts
- 2026-12-16: task reset to pending — interface contract closure: declare src/panel/prompt-capability-guide.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m079-capability-guidance-inputs.json
