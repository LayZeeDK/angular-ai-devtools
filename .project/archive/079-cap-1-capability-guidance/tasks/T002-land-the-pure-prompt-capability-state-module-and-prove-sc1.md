---
id: T002
title: Land the pure prompt-capability state module and prove SC1
wave: 2
status: done
deps: [T001]
agent: build_T002
base: 0c95631fa1fa84dc4255957935fa859f71652962
worktree: null
task_branch: null
files:
  - src/panel/prompt-capability.ts
  - scripts/prompt-capability.test.mjs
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
  - apps/angular-ai-devtools/src/app/extension-prompt.service.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts
  - apps/angular-ai-devtools/src/app/jobs/clone-measurement.spec.ts
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
  - research/raw/m078-ds-story-inputs.json
---

# T002 — Land the pure prompt-capability state module and prove SC1

## Context

INTENT SC1 requires the panel-local Prompt API's capability to be read into one closed state word by
one pure module that takes a capability observation and nothing else, from the seven states the
measured observation space supports (INTENT C3): `no-prompt-api` where `globalThis.LanguageModel` is
absent or carries no callable `availability` and `create`; `prompt-api-unavailable` where
`availability()` answered `unavailable`; `model-downloadable` where it answered `downloadable`;
`model-downloading` where it answered `downloading`; `advertised-but-failing` where it answered
`available` and `create()` rejected; `ready` where it answered `available` and no failure was
observed; and `capability-unreported` where `availability()` answered any string outside those four
words, was empty, or threw. `older generation` is not a state because `LanguageModel.availability()`
reports no generation (INTENT C3).

The module follows the `src/panel/story-explain-view.ts` precedent INTENT C6 names: it lives under
`src/panel/`, outside the `panel-*.ts` copy-surface glob, has no runtime imports, reads no DOM, no
page global, no `navigator`, no URL, no clock, no network and no second record, and loads under
node's type stripping so a `node:test` suite can execute it from its committed text. The panel's
capability detection today lives in
`apps/angular-ai-devtools/src/app/extension-prompt.service.ts:38-40` and `:54-77`, and this task
narrows it to the pure module without editing that service.

## Approach

- Land `src/panel/prompt-capability.ts` exporting `PROMPT_CAPABILITY_STATES` — the closed seven words
  in the order C3 lists them — the type `PromptCapabilityState` and the pure
  `readPromptCapability(observation)`. The observation is the handed-in object
  `{ globalPresent, availability, createRejected }`. A non-object, null or undefined observation
  answers `capability-unreported`; `globalPresent: false` answers `no-prompt-api`; a `globalPresent`
  that is not `true` answers `capability-unreported`; then the availability string is compared as
  exact code points — no trim, case fold, Unicode normalisation or coercion — so `unavailable`
  answers `prompt-api-unavailable`, `downloadable` `model-downloadable`, `downloading`
  `model-downloading`, `available` with `createRejected: true` `advertised-but-failing`, `available`
  with no observed failure `ready`, and any other, empty, non-string or missing availability answers
  `capability-unreported`; `capability-unreported` is never `ready`. The module writes nothing into
  its input, catches nothing it hides and reads no global, DOM, `navigator`, URL, clock, network or
  second record.
- Write `scripts/prompt-capability.test.mjs` as a `node:test` suite that executes the module from
  its committed text under node's type stripping and reads its source text as the purity scan's
  subject. It carries one test per state, a boundary test for every observation (E1), the empty and
  failing observations (`availability: ''`, `unknown`, a thrown availability, a rejecting `create()`
  with an Error and with a string, a missing or null observation) (E2), an encoding test proving
  `Available`, ` available`, `available ` and `AVAILABLE` are `capability-unreported` (E3), and a
  precision test proving one state word from the closed seven and no eighth (E4).
- The held-out edge E5 is a named test: `readPromptCapability` called twice over the same
  observation answers deep-equal values, the module writes nothing into the observation object it is
  handed (frozen object accepted), the committed text is scanned for DOM, page-global, `navigator`,
  URL, clock, network and second-record reads, and the module is evaluated in a throw-on-touch host
  context that proves none of those reads is made.
- Prove every mutant the intent names redden by name against in-memory copies and throw-on-touch
  observations: a mutant mapping one state to another, one treating an unreported or empty answer
  as `ready`, one trimming or case-folding the word, one reading a global or a second record — each
  reddening naming the observation and the state or token it changed.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves.
- Touch no service, no surface, no guide, no component and no record; the pure module is the whole
  deliverable and nothing imports it yet.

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

- SC1

## Acceptance criteria

1. `src/panel/prompt-capability.ts` exports `PROMPT_CAPABILITY_STATES`, `PromptCapabilityState` and
   `readPromptCapability(observation)`, answers only the closed seven state words, compares the
   availability word as exact code points and reads no DOM, global, `navigator`, URL, clock, network
   or second record; a mutant that maps a state to another, treats an unreported or empty answer as
   `ready`, trims or folds the word, or reads a global reddens naming the observation and the state
   or token it changed.
2. SC1 is held by `scripts/prompt-capability.test.mjs` including the held-out edge E5: one test per
   state (E1-E4), the empty and failing observations (E2), the exact-code-point cases `Available`,
   ` available`, `available ` and `AVAILABLE` (E3), the one state word and no eighth (E4), and the
   named E5 test proving a second call answers deep-equal, the observation object is untouched and a
   throw-on-touch host context sees no global, DOM, `navigator`, URL, clock, network or
   second-record read.
3. `scripts/prompt-capability.test.mjs` executes the module from its committed text under node's
   type stripping and scans that text for forbidden reads with comments and string literals handled
   so a quotation is not a read; a module with an added global, URL, clock or network token reddens
   naming the token it added, and an empty or comment-only search space is refused by name.
4. The mutants the intent names redden by name against in-memory copies and throw-on-touch
   observations — a state mapped to another, an unreported or empty answer treated as `ready`, a
   trimmed or folded availability word and an added global read — each naming the observation and
   the state or token it moved.
5. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/prompt-capability.test.mjs` appended after its last block in this same task, moving no
   cited line above it; no service, surface, guide, component or record is changed.
6. The Verify runs the suite, `npm run check` and `npx prettier --check` on every touched file; the
   Log records one reading per state, the boundary observations, the encoding readings, the purity
   scan tokens, the throw-on-touch context and every mutant that reddened naming what it moved.

## Verify

```bash
node --test scripts/prompt-capability.test.mjs && npm run check && npx prettier --check src/panel/prompt-capability.ts scripts/prompt-capability.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records one reading per state, the boundary and encoding observations, the purity-scan tokens, the throw-on-touch context and every mutant that reddened naming what it moved.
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
- 2026-12-16: task reset to pending — interface contract closure: declare src/panel/prompt-capability-guide.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/extension-prompt.service.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts
- 2026-12-16: task reset to pending — interface contract closure: declare apps/angular-ai-devtools/src/app/jobs/clone-measurement.spec.ts
- 2026-12-16: task reset to pending — interface contract closure: declare scripts/answer-block.test.mjs
- 2026-12-16: task reset to pending — interface contract closure: declare scripts/answer-record-shape.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m078-ds-story-inputs.json
- $(cat C:/Users/LARSGY~1/AppData/Local/Temp/commandcode/D--projects-sandbox-angular-ai-devtools/12825768-988f-4c77-96e1-51cb983cf448/scratchpad/log-line.txt)
- Landed paths: `src/panel/prompt-capability.ts`, `scripts/prompt-capability.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `src/panel/prompt-capability-guide.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts`, `apps/angular-ai-devtools/src/app/extension-prompt.service.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts`, `apps/angular-ai-devtools/src/app/jobs/clone-measurement.spec.ts`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `research/raw/m078-ds-story-inputs.json` — each is read from this tree, ready.
- 2026-12-16: task reset to pending — land allow-list closure: drop the phantom interface-contract path src/panel/prompt-capability-guide.ts that T003 creates and T002 does not
- 2026-12-16: task reset to pending — land allow-list closure: drop the phantom interface-contract path apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts that T003 creates and T002 does not
