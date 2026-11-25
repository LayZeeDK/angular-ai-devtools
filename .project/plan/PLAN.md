# PLAN — M070 ds-explainer-shell

Milestone: M070 — ds-explainer-shell · Branch: gsd-path/M070 · Baseline: `main` at binding

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

## Waves

## Wave 1 — T001: take the record of what the six surfaces render today

Goal: Prove the recording harness exists (a vitest spec reading `fixture.nativeElement.innerHTML` and writing one file),
then record every answer block the six surfaces render, armed by `M070_CAPTURE=1` and read back by every default run.
Review depth: full

## Wave 2 — T002: one shared answer block, harvested from the four shapes

Goal: One TS constant that each of the nine answer sites interpolates, keeping the `class` and `data-testid` each site
carries today, with a suite proving it has one definition and no second copy.
Review depth: full

## Wave 3 — T003: move the six surfaces onto it

Goal: Every one of the nine answer sites renders through the shared constant, with the record from T001 byte-identical
after the move and no surface's other markup touched.
Review depth: full

## Wave 4 — T004: re-baseline the four held-out pins

Goal: The four SHA-256 pins moved to the post-move digests, printed old and new, with every behavioural case untouched
and a mutant proving they still redden.
Review depth: full

## Wave 5 — T005: re-derive the recordings the move changed, then the project verify

Goal: The census row for the new suites, the gate-shape and stability records re-derived in their enforced order, then
the project verify from a landing that changes nothing the recordings count.
Review depth: full

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T003 | AC1 |
| SC2 | T001 | AC1 |
| SC2 | T002 | AC1 |
| SC2 | T003 | AC2 |
| SC3 | T002 | AC2 |
| SC4 | T002 | AC3 |
| SC4 | T003 | AC3 |
| SC4 | T004 | AC1 |
| SC4 | T005 | AC1 |

## Surface contract

### design system — T001, T002, T003

Entry: `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts`, `n2-signal-provenance.component.ts`,
`n3-di-doctor.component.ts`, `error-explainer.component.ts`, `interop.component.ts`, `stale-view.component.ts` — the six
components the panel's route table reaches, each rendering its own answer block today.

States: an answer that is null renders nothing at all; an answer that is non-empty renders the paragraph that surface
carries today, with its own `class` and `data-testid`. `n1` renders two of each, and both stay.

Criteria: SC1, SC2, SC3, SC4

Walkthrough:

1. Open each of the panel's six explainer routes and ask one question. The answer appears where it appeared before the
   milestone, in the same element, with the same class and testid — and `n1` shows both of its answers, in both of its
   blocks.
2. Ask nothing. No surface renders an empty paragraph, and the record T001 took states that as an absence rather than as
   a missing measurement.

## Held-out checks

Nothing is held out: every edge the intent declares is proved by the suite of the task that owns it, and that task's
Verify runs that suite. The held-out suite this milestone **re-baselines** is not a check it adds — it is
`tests/held-out/fixture-explainers-unchanged.test.mjs`, whose four pins T004 moves deliberately, and whose behavioural
cases stay untouched and are shown alive by T004's own mutant.
