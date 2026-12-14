# Evidence — duplication-inventory

Dimension: duplication-inventory
Questions assigned: What do the six surfaces repeat, in exact markup?

The full per-file measurement, with 127 path:line citations and 100 quoted blocks, is `research/detail-duplication-inventory.md`.
Each finding below is one claim that file proves, restated in this phase's grammar.

## Finding: the six carry four distinct answer blocks, not one

- **Claim**: the answer paragraph appears in four shapes once its guard is counted — a cached-then-prompt classed block, a second prompt-only classed block inside `n1`, a local-signal unclassed block, and a service-signal unclassed block.
- **Source**: `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:58-66` and `:92-94`; `n2-signal-provenance.component.ts:93-101`; `n3-di-doctor.component.ts:59-61`; `error-explainer.component.ts:35-37`; `interop.component.ts:44-46`; `stale-view.component.ts:40-42`.
- **Confidence**: high
- **Why it matters here**: SC1's "one shell" is a decision about which of four shapes survives, and N3 requires the `class` each carries today to be preserved, so the shell cannot simply standardise them.

## Finding: n1 renders two answer blocks and two explain affordances

- **Claim**: `n1-update-cause` is the only surface with two of each — an `explain`-testid button beside an `ai-explain`-testid button, and one answer paragraph inside the recorded components block beside another in a separate `.ai` block.
- **Source**: `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:45-49` (`data-testid="explain"`), `:84-88` (`data-testid="ai-explain"`), `:58-66` and `:92-94` (the two answer paragraphs).
- **Confidence**: high
- **Why it matters here**: a shell that renders one answer per surface would silently drop `n1`'s second one, and the record has to capture both or the loss is invisible.

## Finding: three surfaces have a picker and three do not; none has a picker without a chain

- **Claim**: `n1`, `n2` and `n3` each carry `<select data-testid="component-picker" class="picker">`; `error-explainer`, `interop` and `stale-view` carry no picker and no chain markup at all.
- **Source**: `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:14-21`; `n1-update-cause.component.ts:34` and `n2-signal-provenance.component.ts:40` (the `chain` hooks).
- **Confidence**: high
- **Why it matters here**: SC4 and N5 depend on this split — a shell owning a picker would force three surfaces to grow one.

## Finding: nothing rendering-related is shared between any two of the six today

- **Claim**: the app holds ten `@Component`s and zero `@Directive`, zero `@Pipe`, zero `<ng-content` and zero `ngTemplateOutlet`; the only imports reaching two or more of the six are services, and the only shared rendering substrate is CSS convention duplicated per file with measured drift.
- **Source**: `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:149` (`#90caf9`) against `n2-signal-provenance.component.ts:217` (`#90caf1`).
- **Confidence**: high
- **Why it matters here**: whichever mechanism is chosen, this milestone introduces it — the tree has no precedent to copy, which is why the shell-pattern dimension exists.

## Finding: the six components mount under TestBed with no provider list

- **Claim**: the components are standalone and their injected services are `providedIn: 'root'`, so `imports: [N1UpdateCauseComponent]` is enough and the existing spec passes on exactly that.
- **Source**: `apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts:6-16`; `extension-message.service.ts:118`; `extension-prompt.service.ts:42`.
- **Confidence**: high
- **Why it matters here**: the recording suite can mount all six without a fixture graph, which is what makes SC2 provable at all.

## Assigned questions — answers

- What do the six surfaces repeat, in exact markup? → Four distinct answer blocks across nine sites, six explain affordances of two testids, three pickers, three chains, six duplicated `styles:` blocks, and no shared rendering import of any kind.
