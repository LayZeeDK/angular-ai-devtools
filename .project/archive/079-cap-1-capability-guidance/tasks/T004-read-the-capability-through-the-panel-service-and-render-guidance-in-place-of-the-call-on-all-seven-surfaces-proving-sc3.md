---
id: T004
title: Read the capability through the panel service and render guidance in place of the call on all seven surfaces, proving SC3
wave: 4
status: done
deps: [T002, T003]
agent: build_T004
base: 152e8ffa23b9563860ae6a3fcf476d64bc00cfe7
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/extension-prompt.service.ts
  - apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts
  - apps/angular-ai-devtools/src/app/error-explainer.component.ts
  - apps/angular-ai-devtools/src/app/interop.component.ts
  - apps/angular-ai-devtools/src/app/interop.service.ts
  - apps/angular-ai-devtools/src/app/n1-update-cause.component.ts
  - apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts
  - apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts
  - apps/angular-ai-devtools/src/app/stale-view.component.ts
  - apps/angular-ai-devtools/src/app/stale-view.service.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.ts
  - apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts
  - scripts/prompt-capability-absent.test.mjs
  - tests/held-out/fixture-explainers-unchanged.test.mjs
  - scripts/gate-integrity.test.mjs
  - apps/angular-ai-devtools/src/app/app.spec.ts
  - apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/interop-attribution.node.test.ts
  - apps/angular-ai-devtools/src/app/interop-slice.node.test.ts
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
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
  - scripts/m075-verdict-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/recordings-manifest.test.mjs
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
  - src/panel/prompt-capability.ts
  - src/panel/prompt-capability-guide.ts
  - apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts
  - research/raw/m078-ds-story-inputs.json
  - research/raw/m079-capability-guidance-inputs.json
---

# T004 — Read the capability through the panel service and render guidance in place of the call on all seven surfaces, proving SC3

## Context

INTENT SC3 requires that on every panel surface that can call the panel-local Prompt API — the seven
measured in INTENT C2: `error-explainer`, `interop` through `interop.service.ts`,
`n1-update-cause`, `n2-signal-provenance`, `n3-di-doctor`, `stale-view` through
`stale-view.service.ts` and `story-explain` — with the capability absent (any state but `ready`) the
surface renders the guidance state for that capability in place of the call and attempts no call: no
`explainFacts`, `explainVersion`, `explain`, `create` or session reaches the panel's
`LanguageModel`, the request affordance is not offered as usable, and nothing answers as if the
model had run. The four behaviours C2 measured are replaced on all seven:
`apps/angular-ai-devtools/src/app/error-explainer.component.ts:67-68` and
`n3-di-doctor.component.ts:104-105` no longer return silently;
`interop.component.ts:21-24` and `stale-view.component.ts:18-21` no longer render
`signal graph destroyed` for a prompt absence; `n1-update-cause.component.ts:55-58` and
`n2-signal-provenance.component.ts:90-93` no longer print a bare `Prompt API: <word>`; and
`story-explain.component.ts:174-178` keeps its `no-language-model` state word verbatim (M077's pin,
`scripts/panel-copy.test.mjs:1338`) with the guidance rendered beside it.

The observation is the panel's own `globalThis.LanguageModel` only
(`apps/angular-ai-devtools/src/app/extension-prompt.service.ts:38-40`), never the inspected page's;
no `navigator.userAgent`, no CDK platform module and no page value decides the state (INTENT C4,
N7). Nothing is started to enable the capability: no session is created to trigger a download, no
download flow exists and no automatic model call is made (INTENT C5, N5). A surface in its own
absence state (no selected path, no slice, no finding, no explained story) offers no request,
renders no invention and makes no call (INTENT E14).

The four held-out source pins are `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` and
the four questions are pinned whole at `:589`, with the pin's own mutants at `:107-129`; INTENT C5
and SC5 require the four sources to be edited only with the pins re-baselined in the same landing
and the pinned questions unchanged. The DevTools panel is not driven and nothing here claims it.

## Approach

- Extend `apps/angular-ai-devtools/src/app/extension-prompt.service.ts` to import
  `readPromptCapability` from `src/panel/prompt-capability.ts`, add the `capability` signal and
  `async readCapability(): Promise<PromptCapabilityState>` observing the panel-local
  `globalThis.LanguageModel` afresh on every call — `globalPresent` from the current global,
  `availability` from `await lm.availability()` and the exact string it returns, and `createRejected`
  from the last observed explicit create failure while the current answer is `available` — and have
  `checkAvailability()` set the same signal so `ready` is true only while the state is `ready`;
  never read or cache the capability at construction or module load, and keep the existing status
  answers the service's spec asserts.
- Update the seven surfaces and the two services to render `app-prompt-capability-guidance` with
  `prompt.capability()` while the state is not `ready`, replace the four C2 behaviours, disable or
  withhold the request affordance when not `ready` and ensure no `explainFacts`, `explainVersion`,
  `explain`, `create` or session call is reached then; on each request path call
  `await this.prompt.readCapability()` first and return without a model call when the state is not
  `ready`. `interop.service.ts` and `stale-view.service.ts` no longer set `unavailable` for a prompt
  absence and their components no longer render `signal graph destroyed` for it; `n1` and `n2` no
  longer print the bare availability word; `story-explain` keeps `no-language-model` verbatim with
  the guidance beside it; `story-explain`'s `no-language-model` word stays in its pure view.
- Land `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts` mounting all seven
  surfaces with `ExtensionPromptService` substituted the way the panel's specs already substitute it
  (`apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, and the `LanguageModel` host
  object pattern of `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`), proving the
  absent boundary on each surface (E11), the three replaced behaviours and the kept
  `no-language-model` word (E12), the panel-local observation and no page, record, URL or user-agent
  read (E13), each surface's own absence state offers no request and renders no invention (E14), and
  the dismissed concurrency edge E15 is stated as the synchronous function of the capability signal
  with no timer, queue or new asynchronous path; mutants that call the model anyway, render an
  answer when no call was made, read a page global or name another cause redden naming the call,
  answer, token or word they added.
- Update the existing specs whose substituted prompt must carry the new capability members and whose
  absent assertions the new rendering moves — `extension-prompt.service.spec.ts`,
  `n1-update-cause.component.spec.ts`, `n3-di-doctor.component.spec.ts`,
  `story-explain.component.spec.ts`, `explainer-answer-record.spec.ts` and every other spec the
  pinned-file closure names — with no earlier assertion weakened.
- Re-baseline the four held-out source pins in `tests/held-out/fixture-explainers-unchanged.test.mjs`
  in this same landing, changing only the four sha256 values to the new bytes of
  `error-explainer.component.ts`, `n1-update-cause.component.ts`,
  `n2-signal-provenance.component.ts` and `n3-di-doctor.component.ts`, leaving the four questions
  pinned whole at `:589` and the pin's own mutants at `:107-129` intact, and keep the four sources
  compilable by the suite's in-process transpiler.
- Write `scripts/prompt-capability-absent.test.mjs` as a `node:test` suite reading the committed
  texts of the seven surfaces, the two services and the service through
  `scripts/capability-guidance-readers.mjs`: it proves each surface mounts the one guidance
  component while non-ready, names no bare availability word and no `signal graph destroyed` cause,
  reaches no page global, `navigator.userAgent`, CDP platform import or record, makes no automatic
  call, and states each surface's absence state; its mutants add a model call, a page global read, a
  reader token, a bare availability line or a `signal graph destroyed` word and redden naming the
  surface and token they added.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves.
- Add no route, no surface, no loader key, no digest row and no `panel-*.ts` file; install nothing;
  create no download flow and no session to trigger one; claim no DevTools-panel drive.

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

- SC3

## Acceptance criteria

1. `apps/angular-ai-devtools/src/app/extension-prompt.service.ts` observes the panel-local
   `globalThis.LanguageModel` afresh through `readPromptCapability` on every `readCapability()` call
   and sets the same capability signal `checkAvailability()` sets; `ready` is true only while the
   state is `ready` and the capability is never read or latched at startup, construction or module
   load; a mutant reading the capability once or reading the page's global reddens naming the
   latched word or token it added.
2. SC3 is held by `scripts/prompt-capability-absent.test.mjs` and
   `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts` including E11, E12, E13, E14
   and the dismissed concurrency edge E15: with any state but `ready` each of the seven surfaces
   renders the guidance state in place of the call, offers no usable request, reaches no
   `explainFacts`, `explainVersion`, `explain`, `create` or session, renders no answer and names no
   other cause; the silent returns, the two bare `Prompt API: <word>` lines and the two `signal graph
   destroyed` lines are gone while `story-explain` keeps `no-language-model` verbatim with the
   guidance beside it; the observation is the panel's own `LanguageModel` and no page global,
   `navigator.userAgent`, CDK platform import, record or URL decides it; each surface's own absence
   state offers no request and invents nothing; and the guidance is a synchronous function of the
   capability signal with no timer or new asynchronous path.
3. The mutants the intent names for SC3 redden by name — a surface calling the model anyway, a
   surface rendering an answer when no call was made, a page global, record, URL or user-agent read,
   and a surface naming `signal graph destroyed` or another cause the observation does not carry —
   each naming the call, answer, token, surface or word it changed.
4. The four held-out source pins in `tests/held-out/fixture-explainers-unchanged.test.mjs` are
   re-baselined in this same landing to the new bytes of the four edited sources, the four pinned
   questions at `:589` are unchanged, the pin's own mutants still redden and
   `node --test tests/held-out/fixture-explainers-unchanged.test.mjs` is green; no other assertion
   in that suite is weakened.
5. The existing specs the change reaches — `extension-prompt.service.spec.ts`,
   `n1-update-cause.component.spec.ts`, `n3-di-doctor.component.spec.ts`,
   `story-explain.component.spec.ts`, `explainer-answer-record.spec.ts` and every spec the
   pinned-file closure names — are updated for the new substituted-prompt members and the moved
   absent assertions with no earlier assertion weakened and no expected count loosened.
6. No route, surface, loader key, digest row or `panel-*.ts` file is added; nothing is installed; no
   session is created to start a download and no automatic model call exists; no assertion or test
   title claims the DevTools panel was driven or a real model answered.
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/prompt-capability-absent.test.mjs` appended after its last block in this same task,
   moving no cited line above it.
8. The Verify runs the node suite and the held-out suite together, the component spec, `npm run
   check` and `npx prettier --check` on every touched file; the Log records the capability read
   readings, the seven surfaces' absent renderings and no-call readings, the replaced behaviours and
   kept word, the re-baselined pin hashes, the held-out run and every mutant that reddened naming
   what it moved.

## Verify

```bash
node --test scripts/prompt-capability-absent.test.mjs tests/held-out/fixture-explainers-unchanged.test.mjs && npx nx run angular-ai-devtools:test --include=apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts && npm run check && npx prettier --check apps/angular-ai-devtools/src/app/extension-prompt.service.ts apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts apps/angular-ai-devtools/src/app/error-explainer.component.ts apps/angular-ai-devtools/src/app/interop.component.ts apps/angular-ai-devtools/src/app/interop.service.ts apps/angular-ai-devtools/src/app/n1-update-cause.component.ts apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts apps/angular-ai-devtools/src/app/n3-di-doctor.component.spec.ts apps/angular-ai-devtools/src/app/stale-view.component.ts apps/angular-ai-devtools/src/app/stale-view.service.ts apps/angular-ai-devtools/src/app/story-explain.component.ts apps/angular-ai-devtools/src/app/story-explain.component.spec.ts apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts scripts/prompt-capability-absent.test.mjs tests/held-out/fixture-explainers-unchanged.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records the capability read readings, the seven surfaces' absent renderings and no-call readings, the four replaced behaviours and the kept word, the re-baselined pin hashes, the held-out run and every mutant that reddened naming what it moved.
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/app.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/interop-attribution.node.test.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/interop-slice.node.test.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m070-answer-blocks.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/answer-block.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/answer-record-shape.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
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
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m076-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m077-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m078-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/recordings-manifest.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/panel-confirm-gate.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/stale-view-panel-drive.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-story-explain-inputs.json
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

- 2026-12-16: T004 at head 207825b0 — capability read through the panel service and guidance rendered in place of the call on all seven surfaces, proving SC3 (E11-E15). Capability readings: `apps/angular-ai-devtools/src/app/extension-prompt.service.ts` adds the capability signal initialised to capability-unreported, ready computed from capability() === 'ready', and readCapability() observing the panel-local globalThis.LanguageModel afresh through readPromptCapability with { globalPresent, availability, createRejected }; measured readCapability() answers no-prompt-api for an absent or non-callable global, prompt-api-unavailable, model-downloadable, model-downloading, ready, capability-unreported for 'Available' and advertised-but-failing for a rejected create, each read afresh with checkAvailability() setting the same signal (extension-prompt.service.spec.ts 14 tests green). Absent renderings and no-call readings: with each of the six non-ready guidance states `apps/angular-ai-devtools/src/app/error-explainer.component.ts`, `apps/angular-ai-devtools/src/app/interop.component.ts` through `apps/angular-ai-devtools/src/app/interop.service.ts`, `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts`, `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts`, `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts`, `apps/angular-ai-devtools/src/app/stale-view.component.ts` through `apps/angular-ai-devtools/src/app/stale-view.service.ts` and `apps/angular-ai-devtools/src/app/story-explain.component.ts` render app-prompt-capability-guidance with [state]="prompt.capability()" in the @else of the ready guard, offer no data-testid="explain" affordance, render no answer, call readCapability() once on a request and make zero explainFacts, explainVersion, explain or create calls; each surface's own absence state (empty-state, empty-reason, no components recorded yet, the selectedPath guard, no interop findings, no stale-view findings, canRequest) renders no guidance, no request and no answer. Replaced behaviours and kept word: the two silent returns, the two bare `Prompt API: {{ prompt.availability() }}` availability-reason lines and the two `unavailable: signal graph destroyed` renderings are gone; story-explain sets NO_LANGUAGE_MODEL so the pure view's no-language-model state word renders verbatim beside the guidance. Held-out pins re-baselined in `tests/held-out/fixture-explainers-unchanged.test.mjs` to `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts` caa3823db08959531520d39fe4618d836f0393dca495cd7ad1f6fec5bf3b9ce9, `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts` f1f79b9be62a18e9440514b6e5b347a270aadc49a5d95174dab0868e6b46f98a, `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts` 198d09f4278a30d1170baae0c33e6a183707a27cfc4d638abb4685383cd08ef1 and `apps/angular-ai-devtools/src/app/error-explainer.component.ts` 2d7dc542b76e01a75fb23f1b96cc767aa4106c195ee6e9244ad1a7c49eaf365c, with the four pinned questions whole; held-out run 10 tests pass. New suites: `scripts/prompt-capability-absent.test.mjs` 13 tests and `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts` 14 tests. Mutants redden naming what they moved, every real file restored byte-identical: `scripts/prompt-capability-absent.test.mjs` reddens on a model call planted before the readCapability() guard in error-explainer naming explainFacts; `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts` reddens on navigator.userAgent planted in error-explainer naming the token; `apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts` reddens on capability initialised to ready; `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` reddens when the guidance mount is removed from story-explain.component.ts; `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts` reddens on a moved error-explainer affordance byte; `scripts/story-explain-mutants.test.mjs` reddens when readCapability() is replaced in story-explain.component.ts; `tests/held-out/fixture-explainers-unchanged.test.mjs` reddens on a moved n1-update-cause.component.ts byte naming the file and both sha256 values. `scripts/gate-integrity.test.mjs` carries the SUITE_DIFF_REASONS row for `scripts/prompt-capability-absent.test.mjs` appended after its last block. Verify green: node suites 23 tests, component spec 14 tests, npm run check pass with gate-integrity archive-paths and fix-record 0 findings, prettier --check green on every touched file. Collateral outside T004's declared files: the app suite's harness-loader-measure.spec.ts reads `research/raw/m073-harness-measurement.json`, whose answerBlock line numbers for the six explainer templates moved when the guidance was added; that record is not declared here and was not re-captured.
- Landed paths: `apps/angular-ai-devtools/src/app/extension-prompt.service.ts`, `apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts`, `apps/angular-ai-devtools/src/app/error-explainer.component.ts`, `apps/angular-ai-devtools/src/app/interop.component.ts`, `apps/angular-ai-devtools/src/app/interop.service.ts`, `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts`, `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts`, `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts`, `apps/angular-ai-devtools/src/app/stale-view.component.ts`, `apps/angular-ai-devtools/src/app/stale-view.service.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`, `scripts/prompt-capability-absent.test.mjs`, `tests/held-out/fixture-explainers-unchanged.test.mjs`, `scripts/gate-integrity.test.mjs`, `apps/angular-ai-devtools/src/app/app.spec.ts`, `apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/interop-attribution.node.test.ts`, `apps/angular-ai-devtools/src/app/interop-slice.node.test.ts`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/jobs/clone-measurement.spec.ts`, `apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts`, `apps/angular-ai-devtools/src/app/n3-di-doctor.component.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-confirm-gate.test.mjs`, `scripts/stale-view-panel-drive.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `src/panel/prompt-capability.ts`, `src/panel/prompt-capability-guide.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts`, `research/raw/m078-ds-story-inputs.json`, `research/raw/m079-capability-guidance-inputs.json` — each is read from this tree, ready.
