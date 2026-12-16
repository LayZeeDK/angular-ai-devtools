# Archive — 079-cap-1-capability-guidance

Milestone: cap-1-capability-guidance
Shipped: 2026-12-16
Final verdict: all criteria met; project verify passed
Waves: 13  Tasks: 13 done / 13 total  Review cycles used: 1/1/1/1/1/1/1/1/1/1/1/1/1
Carried forward: 47 DOCS-AUDIT ruling(s)

## Success criteria at ship

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| The panel-local Prompt API's capability is read into one closed state word by one pure module that takes a capability observation and nothing else, and the closed set is the seven states a feature test can truthfully report (C3): `no-prompt-api` where `globalThis.LanguageModel` is absent or carries no callable `availability` and `create`; `prompt-api-unavailable` where `availability()` answered `unavailable`; `model-downloadable` where it answered `downloadable`; `model-downloading` where it answered `downloading`; `advertised-but-failing` where it answered `available` and `create()` rejected; `ready` where it answered `available` and no failure was observed; and `capability-unreported` where `availability()` answered any string outside those four words (an empty string, `unknown`, any other text) or threw. The observation is the handed-in object `{ globalPresent, availability, createRejected }` and the module reads no DOM, no page global, no `navigator`, no URL, no clock, no network and no second record; it writes nothing into its input and answers deep-equal on a second run over the same observation; `ready` is answered for the one observation that earns it and `capability-unreported` is never `ready`; the availability word is compared as the exact code points the browser answered — no trimming, case folding or normalisation, so `Available` and ` available` are unreported answers, not `available`. One test per state, and a mutant that maps any state to another, treats an unreported or empty answer as ready, trims or folds the word, or reads a global reddens naming the observation and the state or token it changed. | met | src/panel/prompt-capability.ts:32-40,:51-55,:63-98`; `scripts/prompt-capability.test.mjs`; `research/raw/m079-verdict-claims.json |
| The guidance names the capability and only what enables it, from one cited guide data file: for each guidance state (every state but `ready`) the guide carries rows naming what is missing and what enables it, each row carrying its browser label (`Chrome`, `Edge`, or a browser-free label), its step text, the source URL that states the step and the date that source was captured (C7), and the guidance renders those rows verbatim under their labels; no row names a page edit, an app-code change, a dependency install, a schematic or any remedy outside the browser-local Prompt API — a mutant that adds such a row (a string naming an edit to the inspected application's code, a package to install or a file to change) reddens naming the string it added. Every flag name, internal page (`chrome://flags`, `edge://flags`, `edge://on-device-internals`) and download step the guidance prints is one the cited file carries with its URL and capture date; a row without its URL, a URL without its capture date, or a step no citation states reddens naming the row. No browser detection selects a row: no `navigator.userAgent`, no `Platform` and no other user-agent read exists in the guidance (C4), and a state's rows render in the guide's own order each under its browser label, never sorted, merged or deduplicated. A guidance state with zero rows, or a guide file with zero rows, reddens naming the emptiness rather than passing vacuously. A mutant that names a page edit, invents a flag or step the cited file does not carry, reorders the rows, drops a row's label or URL, or empties a state's rows reddens naming the row, string or state it changed. | met | src/panel/prompt-capability-guide.ts:45-215`; `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts:23-56`; `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts`; `scripts/prompt-capability-guide.test.mjs`; `research/raw/m079-verdict-claims.json |
| On every panel surface that can call the panel-local Prompt API — the seven measured in C1 and C2: `error-explainer`, `interop` (through `interop.service.ts`), `n1-update-cause`, `n2-signal-provenance`, `n3-di-doctor`, `stale-view` (through `stale-view.service.ts`) and `story-explain` — with the capability absent (any state but `ready`) the surface renders the guidance state for that capability in place of the call and attempts no call: no `explainFacts`, `explainVersion`, `explain`, `create` or session reaches the panel's `LanguageModel`, the request affordance is not offered as usable, and nothing answers as if the model had run; a mutant that calls the model anyway, or that renders an answer when no call was made, reddens naming the call or the answer. The four behaviours C2 measured are replaced on all seven: `error-explainer.component.ts:67-68` and `n3-di-doctor.component.ts:104-105` no longer return silently; `interop.component.ts:21-24` and `stale-view.component.ts:18-21` no longer render `signal graph destroyed` for a prompt absence; `n1-update-cause.component.ts:55-58` and `n2-signal-provenance.component.ts:90-93` no longer print a bare `Prompt API: <word>` without the guidance; and `story-explain`'s `no-language-model` state word stays verbatim (M077's pinned states hold, `scripts/panel-copy.test.mjs:1338`) with the guidance rendered beside it. Nothing is started to enable the capability — no session is created to trigger a download, no download flow exists, and no page or record is read to decide the capability — and a mutant that reads the inspected page's `LanguageModel`, a page global, a record or a URL reddens naming the token it added. A surface in its own absence state (no selected path, no slice, no finding, no explained story) offers no request, renders no invention and makes no call. Each surface's proof substitutes the capability observation or `ExtensionPromptService` the way the panel's specs already do, and no criterion claims the DevTools panel was driven. | met | apps/angular-ai-devtools/src/app/extension-prompt.service.ts:42-112,:157-166`; `apps/angular-ai-devtools/src/app/error-explainer.component.ts`; `interop.component.ts`; `interop.service.ts`; `n1-update-cause.component.ts`; `n2-signal-provenance.component.ts`; `n3-di-doctor.component.ts`; `stale-view.component.ts`; `stale-view.service.ts`; `story-explain.component.ts`; `scripts/prompt-capability-absent.test.mjs`; `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`; `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88,:593-732`; `research/raw/m079-verdict-claims.json |
| With the capability present (`ready`) the guidance does not render on any of the seven surfaces: each renders exactly its existing affordance and request path — the explicit `data-testid="explain"` click is the only call site, the question each surface sends is the one it sends today (the four held-out pinned questions unchanged, `tests/held-out/fixture-explainers-unchanged.test.mjs:589`), and no call happens on load, render or route entry — and a mutant that renders the guidance and the affordance together, that changes a surface's question, or that calls without the explicit click reddens naming what it rendered, changed or called. The capability is read at the moment of the call and never latched at startup, construction or module load (the roadmap's own risk, `.project/ROADMAP.md:2699-2700`): a surface whose observation answers `model-downloadable` and then `ready` moves from the guidance state to its affordance on the next read, and the reverse moves back, so a model that finishes downloading mid-session is seen without a reload; a mutant that reads the capability once and keeps that answer reddens naming the latched word it kept and the state it answered. With the capability present and no answer yet, the surface renders neither guidance nor invented text. | met | apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts:1004-1216`; `scripts/prompt-capability-ready.test.mjs:749-1044`; `apps/angular-ai-devtools/src/app/extension-prompt.service.ts:53-56,:71-112`; the seven prompt-calling components; `tests/held-out/fixture-explainers-unchanged.test.mjs:79-129,:593-732`; `research/raw/m079-verdict-claims.json |
| What the panel ships is unchanged in every count that pins it: `PANEL_SURFACES` stays 40 and `LOADERS` 40 (`apps/angular-ai-devtools/src/app/app.routes.ts:18`, `panel-demo.ts`), the written routes stay 10 (`scripts/panel-copy.test.mjs:987-988`), `orderedPaths` stays 50, the digest rows stay 204 and the copy record's 31 surfaces and 213 sentences stay (`research/raw/m061-surface.json`, C6) — no route, surface, loader key or digest row is added to carry the guidance, and the guidance's pure module, guide data and rendering component sit outside the `panel-*.ts` copy-surface glob; the initial-bundle budget keeps `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` and `PRE_MILESTONE_INITIAL_KB` 535.44 kB (`scripts/panel-bundle-budget.test.mjs:81-83`, `:103`), with the milestone's own measured share declared in `MILESTONE_BUDGET_MOVE` at the cumulative ceiling the rebuild prints and the ceiling never widened without that measurement (M077 declared 68.41 kB over the baseline, 603.85 kB ceiling, 603,843 B measured, 7 B of slack). The four held-out pins that hash the explainer sources (`tests/held-out/fixture-explainers-unchanged.test.mjs:79-88`) are re-baselined in the same landing that changes those four sources (the precedent of `8c761d1e`, C5) with the pinned questions unchanged (`:589`), the pin's own mutants still redden (`:107-129`), and `test:held-out` passes. M075-M078's extension reading is untouched — no page read, page global, content script, manifest entry or message type is added and their suites pass unmodified — and no criterion, assertion or test title claims the DevTools panel was driven or a real model answered (`DEVTOOLS_PANEL_LIMIT`, `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`). A mutant that adds a route, a surface, a loader key or a digest row, that grows the initial total past the declared ceiling, that changes one of the four pinned questions, or that edits an extension file to carry a step reddens naming the count, byte, question or file. | met | scripts/prompt-capability-unchanged.test.mjs`; `scripts/panel-bundle-budget.test.mjs:81-141,:394`; `apps/angular-ai-devtools/src/app/app.routes.ts:18,:114-141`; `apps/angular-ai-devtools/src/app/panel-demo.ts:35`; `apps/angular-ai-devtools/src/app/app.html:1`; `apps/angular-ai-devtools/src/main.ts`; `research/raw/m079-capability-guidance-inputs.json`; `research/raw/m061-surface.json`; `research/raw/m048-surface-copy.json`; `extension/manifest.json`; `extension/background.js`; `extension/relay.js`; `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88,:593-732`; `research/raw/m079-verdict-claims.json`; `.project/plan/PLAN.md` `## Surface contract` panel — T006 |

## Contents

- build/evidence.json
- build/verify-T001.log
- build/verify-T002.log
- build/verify-T003.log
- build/verify-T004.log
- build/verify-T005.log
- build/verify-T006.log
- build/verify-T007.log
- build/verify-T008.log
- build/verify-T009.log
- build/verify-T010.log
- build/verify-T011.log
- build/verify-T012.log
- build/verify-T013.log
- build/verify-ledger.jsonl
- intent/INTENT.md
- plan/PLAN.md
- research/DOCS-AUDIT.md
- research/INSPECT-DELTA.md
- research/SYNTHESIS.md
- review/FINAL.md
- review/final-gap-1.md
- review/wave-1.cycle1.md
- review/wave-10.cycle1.md
- review/wave-11.cycle1.md
- review/wave-12.cycle1.md
- review/wave-13.cycle1.md
- review/wave-2.cycle1.md
- review/wave-3.cycle1.md
- review/wave-4.cycle1.md
- review/wave-5.cycle1.md
- review/wave-6.cycle1.md
- review/wave-7.cycle1.md
- review/wave-8.cycle1.md
- review/wave-9.cycle1.md
- tasks/T001-measure-the-panel-prompt-capability-the-seven-surfaces-and-the-pins-this-milestone-touches.md
- tasks/T002-land-the-pure-prompt-capability-state-module-and-prove-sc1.md
- tasks/T003-capture-the-cited-sources-and-land-the-guide-data-file-and-the-guidance-rendering-component-proving-sc2.md
- tasks/T004-read-the-capability-through-the-panel-service-and-render-guidance-in-place-of-the-call-on-all-seven-surfaces-proving-sc3.md
- tasks/T005-prove-the-ready-state-the-explicit-click-only-path-the-unchanged-questions-and-the-live-capability-read-on-all-seven-surfaces.md
- tasks/T006-measure-and-declare-the-milestone-s-bundle-share-and-prove-the-panel-counts-the-budget-and-the-untouched-extension-reading.md
- tasks/T007-write-this-milestone-s-verdict-claims-census-and-its-record.md
- tasks/T008-land-this-milestone-s-verdict-claims-recordings-manifest-row-and-prove-the-manifest.md
- tasks/T009-update-the-story-fixture-readings-and-re-derive-the-two-story-input-records.md
- tasks/T010-re-derive-the-gate-shape-and-record-shape-records-this-milestone-s-suites-stale.md
- tasks/T011-re-derive-the-tutor-shape-record-and-the-story-gap-fixture-record.md
- tasks/T012-re-derive-the-two-story-fixture-records-after-the-shape-records.md
- tasks/T013-re-derive-the-stability-record-and-run-the-project-verify.md

## Notes

- none
