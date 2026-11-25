# Evidence — pitfalls

Dimension: pitfalls
Questions assigned: What in this tree would block editing the six component files at all?

## Finding: four of the six component files are byte-pinned by a held-out guard

- **Claim**: `n1-update-cause`, `n2-signal-provenance`, `n3-di-doctor` and `error-explainer` are SHA-256 pinned, and any edit to any of them fails the suite.
- **Source**: `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` (`PINS`) and `:90-103` (`checkPins`).
- **Confidence**: high
- **Why it matters here**: this milestone's whole subject is those four files, so the pin must be re-baselined deliberately or the milestone cannot land at all.

## Finding: the pin's stated purpose is narrower than "these files never change"

- **Claim**: the suite's own header says the pins "prove nobody edited an explainer's source to suit the fixture" and that they "prove nothing about an answer", with the behavioural cases beside them reaching each explainer through the route table and asserting its answer.
- **Source**: `tests/held-out/fixture-explainers-unchanged.test.mjs:1-13`.
- **Confidence**: high
- **Why it matters here**: re-baselining defeats one named failure mode rather than the suite's purpose, and the behavioural half stays untouched — which is what makes the re-baseline defensible instead of a widened tolerance.

## Finding: no candidate mechanism avoids editing the pinned files

- **Claim**: a shared component, a shared directive and a shared TS constant each edit the same four files, and a fourth option does not exist because the milestone's subject is those files.
- **Source**: `research/evidence-shell-pattern.md`; `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88`.
- **Confidence**: high
- **Why it matters here**: the plan must not pretend a path exists that leaves the pins alone; it must declare the re-baseline and pay for it with a record.

## Finding: every answer block is behind a conditional

- **Claim**: each answer paragraph is inside an `@if`, so a freshly mounted component renders no answer node and a recording of a pristine fixture would capture absences.
- **Source**: `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:53-66`; `error-explainer.component.ts:35-37`.
- **Confidence**: high
- **Why it matters here**: the recording task drives `explain()` before reading markup, and a suite that reads a pristine fixture would pass while recording nothing.

## Assigned questions — answers

- What in this tree would block editing the six component files at all? → A held-out SHA-256 pin over four of the six sources, which fails on any byte change and therefore has to be re-baselined deliberately, with a record proving the rendered output did not move.
