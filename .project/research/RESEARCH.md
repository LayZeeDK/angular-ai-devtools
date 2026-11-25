# Research Handoff

<!-- Written by the research orchestrator and consumed by decide. -->

Phase: research
Status: complete
Intent: `.project/intent/INTENT.md`

## Dispatch

- `duplication-inventory` — dispatched → `.project/research/evidence-duplication-inventory.md` — what the six explainer surfaces actually repeat: their answer blocks, explain affordances, state preambles and styles, each with a path:line citation. 48,273 bytes, 127 citations.
- `shell-pattern` — dispatched → `.project/research/evidence-shell-pattern.md` — which mechanism this repository's Angular 22.1.8 tree already supports for one shared answer block while each surface keeps its own picker and chain, and which of three candidate mechanisms changes zero rendered bytes. 35,192 bytes.
- `recording-harness` — dispatched → `.project/research/evidence-recording-harness.md` — whether a recording of the six surfaces' rendered markup can be taken in this repository, by which runner, and where such a suite belongs. 28,072 bytes.
- `domain` — skipped → none — the milestone's subject is this repository's own six components; no external domain question exists that a web read would answer better than the tree.
- `stack` — skipped → none — the stack question is narrow (which Angular construct the tree supports) and the `shell-pattern` dimension answers it from the tree rather than from documentation.
- `pitfalls` — dispatched → `.project/research/evidence-shell-pattern.md`  — the pitfall this milestone actually has: four of the six component files are SHA-256 pinned by a held-out guard, which the shell-pattern dimension found and the manifest records below.
- `similar` — skipped → none — prior art (Angular DevTools component inspection) is already recorded in `plans/` from generation 1 and says nothing about a shared answer block.

## Question assignments

- `` [RESEARCH] What do the six surfaces repeat, in exact markup? `` → `duplication-inventory` — answered with four distinct answer blocks and three distinct answer sources.
- `` [RESEARCH] Which Angular construct can carry one answer block without changing the rendered DOM? `` → `shell-pattern` — answered: a shared TS constant/template function, which is the only option that changes zero bytes.
- `` [RESEARCH] Can a recording of the six surfaces' rendered markup be taken here, and where? `` → `recording-harness` — answered: yes, in the app's own vitest project via `test:app`, armed by an `M###_CAPTURE` variable.

## Settled evidence, quoted

- **Four distinct answer blocks, not one.** `duplication-inventory` measures four shapes where the intent's C2 said three: the cached-then-prompt classed block (`n1:58-66`, `n2:93-101`), a second prompt-only classed block inside `n1` (`n1:92-94`), the local-signal unclassed block (`n3:59-61`, `error-explainer:35-37`), and the service-signal unclassed block (`interop:44-46`, `stale-view:40-42`).
- **`n1` renders two answer blocks and two explain affordances.** Verified at this head by reading: `n1:58-66` and `n1:92-94` are two separate answer paragraphs, and `n1:45-49` carries `data-testid="explain"` while `n1:84-88` carries `data-testid="ai-explain"`. Five surfaces carry exactly one `data-testid="explain"`; `n1` carries both.
- **Three surfaces have a picker and three do not**; three also have a chain once `n3`'s injector path (`n3:27-37`) counts as one. No surface has a picker without a chain.
- **Nothing shared is imported by two or more of the six today.** Zero `@Directive`, zero `@Pipe`, zero `<ng-content`, zero `ngTemplateOutlet` in the app; the only imports reaching two or more surfaces are the two services and `n1-update-cause.service`.
- **The recording is takeable, and not where I assumed.** `package.json:15` globs only `scripts/`, `extension/` and `src/`, so no `apps/**/*.spec.ts` runs in the node:test runner; `package.json:17` routes the app's specs through `npx nx run angular-ai-devtools:test`, whose target includes `**/*.spec.ts` (`project.json:131-133`) under `@angular/build:unit-test` on jsdom. `npm test` does reach it: `package.json:15` ends `&& npm run test:app && npm run test:held-out`, and `scripts/npm-test-guard.test.mjs:10-18` pins both.
- **The six components are standalone and mount under `TestBed` with no providers.** The `providedIn: 'root'` graph means `imports: [N1UpdateCauseComponent]` is enough; the existing `n1-update-cause.component.spec.ts` passes on that.
- **A pristine fixture renders no answer block at all**, because every block sits behind `@if`. A recording has to drive `explain()` with `ExtensionPromptService` substituted, and `n3` and `error-explainer` need that drive before any markup exists to record.

## The constraint this research found, which the intent did not name

`tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` pins **four of the six** component files by SHA-256:
`n1-update-cause.component.ts`, `n2-signal-provenance.component.ts`, `n3-di-doctor.component.ts` and
`error-explainer.component.ts`. Its own header states the pin's purpose (`:1-5`): "prove nobody edited an explainer's
source **to suit the fixture**", and that it "proves nothing about an answer".

Every candidate mechanism edits those four files, so this milestone cannot land without re-baselining those pins. That is
a declared change with a reviewed diff, not a widened tolerance — and the record this milestone takes is what replaces the
anti-tamper property for the window the pins are re-based.

## Left unverified by the dispatched evidence, to be proved by the milestone's own first task

- Reading `fixture.nativeElement.innerHTML` anywhere in this repository: both ingredients exist separately
  (`page-picker.component.spec.ts:114`, `role-name.spec.ts:517`) but no spec performs that exact read.
- Writing a file from inside a vitest spec: every record writer in this repository today is a node:test suite.

Neither is assumed. The recording task proves both with a one-file write before any record is claimed.
