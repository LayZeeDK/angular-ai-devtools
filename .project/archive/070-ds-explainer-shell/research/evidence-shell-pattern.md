# Evidence — shell-pattern

Dimension: shell-pattern
Questions assigned: Which Angular construct can carry one answer block without changing the rendered DOM?

The full measurement, including every required command's output, is `research/detail-shell-pattern.md`.

## Finding: the repository is on Angular 22.1.8 and has never used projection or a directive

- **Claim**: `@angular/core` is `~22.1.0` and the CLI `~22.1.0`, resolving to 22.1.8 installed; the app holds zero `<ng-content`, zero `@Directive`, zero `ngTemplateOutlet`, and the only `<app-…>` element in any template is `<app-root>` in `index.html`.
- **Source**: `package.json:54` and `:31`; the empty greps are recorded in `detail-shell-pattern.md`; `apps/angular-ai-devtools/src/index.html:11`.
- **Confidence**: high
- **Why it matters here**: any shell mechanism is new to this tree, so the plan cannot point at a precedent and must prove the mechanism itself.

## Finding: a shared TS constant interpolated at each site is the only option that changes zero rendered bytes

- **Claim**: `error-explainer.component.ts` already interpolates an imported TS constant into an element that keeps its literal `class` and `data-testid`, which is exactly the shape a shared answer block needs; a standalone component would add a host element at all nine sites and break the `.ai-answer` rules that live in the parents' `styles:`.
- **Source**: `apps/angular-ai-devtools/src/app/error-explainer.component.ts:21` and `:26-28`; `n1-update-cause.component.ts:152-160`; `n2-signal-provenance.component.ts:220-229`.
- **Confidence**: high
- **Why it matters here**: SC2 requires the rendered output to be identical, so the mechanism has to be chosen for that property rather than for idiom.

## Finding: the four pinned explainer sources are byte-frozen by a held-out guard

- **Claim**: four of the six component files are SHA-256 pinned, and every candidate mechanism edits all four.
- **Source**: `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` (`PINS`) and `:90-103` (`checkPins`).
- **Confidence**: high
- **Why it matters here**: this is the milestone's blocking constraint; `evidence-pitfalls.md` carries it as its own dimension.

## Finding: the components are standalone and mount with no providers

- **Claim**: `TestBed.configureTestingModule({ imports: [N1UpdateCauseComponent] })` mounts the component and its spec passes, proving standalone metadata and a root-provided service graph.
- **Source**: `apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts:6-16`.
- **Confidence**: high
- **Why it matters here**: the shell can be a plain imported constant with no module wiring, which keeps the diff small enough to review surface by surface.

## Assigned questions — answers

- Which Angular construct can carry one answer block without changing the rendered DOM? → A shared TS constant or template function interpolated at each of the nine sites, because it is the only mechanism that keeps every `class` and `data-testid` byte-identical and the tree already does exactly this in `error-explainer.component.ts:21`.
