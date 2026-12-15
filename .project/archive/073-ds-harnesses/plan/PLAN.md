# PLAN — M073 ds-harnesses

Milestone: M073 — ds-harnesses · Branch: gsd-path/M073 · Baseline: `main` at the binding commit c25567f

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

Measured at this head before a task was sliced, and cited by the task that acts on it:

- The four identifiers exist as prose only. `HAR-1`…`HAR-4` appear 126 times in this tree and zero
  times in any `.ts`, `.js` or `.mjs` product file — none in `apps/`, `src/`, `extension/` or
  `scripts/` — and `tests/held-out/fixture-harness-predicate.test.mjs:4` says the position plainly:
  "The harness itself does not exist yet". So the declaration T002 writes is the first declaration of
  which harnesses exist and what each claims, and SC2 is a bound on it rather than a description of
  it (INTENT C1).
- The harness family is present at this head with nothing installed. `@angular/cdk@22.1.8` is the
  installed version of the `~22.1.0` range `package.json` carries, its exports map carries `./testing`
  (`ComponentHarness`, `HarnessPredicate`, `HarnessEnvironment`, `TestbedHarnessEnvironment`) and
  `./testing/testbed`, and both entry points import in plain Node (INTENT C7). What the filesystem
  and the Node import do not prove is that the loader resolves inside the app's own vitest run, which
  is T001's first assertion — the hinge every later task is declared on.
- The two subjects are named, not inferred. The shell is
  `apps/angular-ai-devtools/src/app/panel-shell.component.ts` (selector `app-panel-shell`, its own
  `<section class="panel-shell">` carrying the confirm, toast and copy controls plus the one toast
  outlet) mounted at `apps/angular-ai-devtools/src/app/app.html:1` above `<router-outlet>`; the answer
  block is `apps/angular-ai-devtools/src/app/answer-block.component.ts` (selector `app-answer`,
  rendering one `<p data-testid="ai-answer">` and no paragraph at all for an empty value) mounted by
  six explainer templates. Both are already driven by `panel-shell.component.spec.ts` and
  `answer-block.component.spec.ts` through `TestBed`, and neither loads a harness: `grep -rn
  'cdk/testing' apps/ src/ extension/` returns no match at this head (INTENT C2, C3).
- The single-declaration shape this milestone follows is shipped.
  `apps/angular-ai-devtools/src/app/app.routes.ts:20` declares `PANEL_SURFACES` once, maps one object
  literal over it, and `scripts/panel-routes.test.mjs:69-125` re-reads that declaration and refuses a
  surface that is not exactly once in it — the shape SC3 asks for (INTENT C6).
- `CHARTER.md:332-333` (ruling A8) charters the "`@angular/cdk` component harnesses … for the testing
  feature suite", so the artefact this milestone ships is chartered rather than invented (INTENT C5).
- `npm test` is red at this head for one reason and it is this milestone's.
  `scripts/guard-verdict-claims.test.mjs` (and the overlay census beside it) resolve the bound
  milestone's claim list and refuse a missing one in their own words — "`research/raw/m073-verdict-claims.json`
  is missing - the list has never been captured" — so every milestone owes its own census and this one
  is T004's. That is also why this plan carries a fifth task rather than the four the ds-harnesses
  entry names: a census is a suite, a record, a `scripts/recordings.json` row and a
  `SUITE_DIFF_REASONS` row, and the gate records it moves are re-derived by the last task (T005).
  `lars-gsd verify-weight` refuses a task that authors more than four artefacts, so the census and the
  two re-derivations cannot share one task.
- `npm run check` is red at this head too, at `gate:fix-record`: it examined 0 claim(s) in 0 task
  log(s) of `.project/tasks`, and that stage reads this milestone's task logs. This plan's task files
  are the fix, and no product change is owed for it.
- The bundle ceiling is a pin, not a wish. `scripts/panel-bundle-budget.test.mjs` holds
  `PRE_MILESTONE_INITIAL_KB` at 535.44 kB and `MILESTONE_BUDGET_MOVE` at M072's 68.28 kB, so the
  ceiling is 603.72 kB, and `build-extension` must keep its `520kb` warning and `1mb` error exactly. A
  harness lives in test code that no build target imports, so the initial total should not move at
  all; T005 measures it after its own rebuild and states the reading either way, and
  `MILESTONE_BUDGET_MOVE` moves only if the bytes did.
- `extension/panel/index.html` is tracked build output no task owns, and `build-extension` rewrites it
  on every run. T005's Verify runs that build, so T005's Log states whether the file was restored with
  `git checkout -- extension/panel/index.html` or committed, and its `files:` does not declare it.

## Waves

## Wave 1 — T001: Measure the harness loader inside the app test run, and the two surfaces' mounts

Goal: The hinge every later task is declared on, proved rather than assumed — `TestbedHarnessEnvironment.loader(fixture)`
resolves inside this application's own vitest/nx run with one assertion, what it returns is recorded,
and the two surfaces' mount facts (the shell's `app.html:1` mount and its own `.panel-shell` section
with the routed surface outside it; the answer block's `app-answer` mount and the one `<p
data-testid="ai-answer">` it renders, and none for an empty value) are written to one record under
`research/raw/` by an armed writer that writes nothing unarmed — with no product file, no dependency
and no harness written.
Review depth: full

## Wave 2 — T002: Declare the two harnesses and land the shell harness that drives its rendered output

Goal: One source constant names each harness, the component it drives, the element the tree ships as
its mount and the HAR claim it carries — following the `PANEL_SURFACES` form — and the shell harness
loads through `TestbedHarnessEnvironment` against its own `section.panel-shell` root, clicks the
confirm, toast and copy controls and reads the toast message and the confirm answer the DOM rendered,
with its own text stating that no browser instance and no Insurance Portal page are in scope; a guard
reads the declaration and refuses a declaration with no row in it or a second copy of it.
Review depth: full

## Wave 3 — T003: Land the answer-block harness, bound the two claims, and add the wrong-surface mutant

Goal: The answer-block harness writes an answer into a mounted `app-answer` and reads the paragraph it
renders, reporting the empty answer as a named absence rather than an empty match; a guard reads the
one declaration together with every import of the CDK harness entry point under `apps/` and refuses a
HAR-3 or HAR-4 claim and a harness no row declares — each refusal naming the claim and the file it
came from, and each proven to bite by a mutant applied in memory; and a harness pointed at the other
surface reddens naming the harness, the surface it was pointed at and the surface it claims.
Review depth: full

## Wave 4 — T004: Add the declaration mutants and write this milestone's claims census

Goal: A second copy of the declaration reddens naming both copies; an emptied declaration reddens
naming the emptiness; and `scripts/m073-verdict-claims.test.mjs` rules one claim per criterion with the
intent's own text quoted character for character, names every suite the plan's held-out mapping
resolves each criterion's edges to, re-resolves every citation on every run, and writes
`research/raw/m073-verdict-claims.json` only under `M073_CAPTURE=1` — the record `npm test` is red for
at this head.
Review depth: full

## Wave 5 — T005: Re-derive the two gate records, then run the project verify

Goal: `research/raw/m044-gate-shapes.json` is re-derived after the last suite this milestone adds and
`research/raw/m056-gate-stability.json` after it, each byte-stable on a second armed run, and the
project verify exits 0 at the head where every record it reads is current — with the panel's initial
total measured after that rebuild and stated against the 603.72 kB ceiling whether it moved or not.
Review depth: full

## Surface contract

### panel — T002

Criteria: SC1

Entry: the panel's own rendered tree, as the application's own test project mounts it: `npm run
test:app` (`npx nx run angular-ai-devtools:test`, `package.json:17`) over
`apps/angular-ai-devtools/project.json:126-138`, which includes every `**/*.spec.ts` and excludes the
node-only ones. `apps/angular-ai-devtools/src/app/app.html:1` mounts `app-panel-shell` above
`<router-outlet>`, so the shell harness's subject is the surface every panel route renders — and the
routed surface beside it is outside that subject, which is what makes the boundary a reading rather
than a selector.

States: idle, with the three controls rendered and no toast drawn; confirm-answered, with the shell
printing the answer word the gate resolved; toast-drawn, with the one outlet drawing the message the
control raised; copied, with the toast reporting the clipboard writer's own `copied` answer; and
cannot-tell, with the toast reporting the writer's reason word — never a `copied` claim the service
did not make. A harness that reads the whole fixture passes on a panel whose toast outlet drew
nothing, so each state is read from inside `section.panel-shell` and from nowhere else.

Walkthrough:

1. Run `npx nx run angular-ai-devtools:test` and read the shell harness's own tests. The harness is
   obtained through `TestbedHarnessEnvironment.loader(fixture)` over a fixture mounting
   `PanelShellComponent`, and the first test asserts the loader resolved rather than asserting a
   class exists.
2. Click the toast control through the harness and read the message the outlet drew. The message is
   the shell's own sentence, and the harness reads it from the rendered DOM inside its root.
3. Click the copy control through the harness and read the toast after the awaited answer lands. This
   is the ordering the shipped spec proves at `panel-shell.component.spec.ts:123` and `:137`: a
   harness that reads synchronously reads the pre-click state.
4. Run `npx nx run angular-ai-devtools:test` again with the harness pointed at `app-answer`: the
   failure names the harness, the surface it was pointed at and the surface it claims. That mutant is
   T004's, and it is why the two subjects are two.

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T002 | AC4 |
| SC1 | T003 | AC3 |
| SC1 | T003 | AC8 |
| SC2 | T003 | AC5 |
| SC3 | T002 | AC5 |
| SC3 | T004 | AC1 |
| SC3 | T004 | AC2 |

SC1 has two owners because the criterion has three parts and each is proved in the place it can fail:
T002 lands the shell harness and drives the confirm, toast and copy controls through it, and T003 lands
the answer-block harness that drives a written answer into a mounted `app-answer` and the mutant that
points each harness at the other's surface — a mutant that cannot exist before both harnesses do. SC2 is
T003's: it lands the guard whose bound is the declaration plus every `apps/` import of the CDK harness
entry point, and the two mutants that add a HAR-3 claim and an undeclared harness. SC3 is T002's for the
one declaration and the guard that reads it, and T004's for the two mutants that prove the guard bites
on a duplicate and on an empty list. T001 measures without owning, and T005 re-derives the records the
milestone staled and runs the project verify — neither changes a criterion's truth, so neither is an
owner.

## Held-out checks

Nothing is held out: every edge the intent declares has the disposition `criterion SC1`, `criterion
SC2` or `criterion SC3`, so each is proved by the suite of the task that owns the criterion and states
the edge in its acceptance criteria. The rows below are the plan's own mapping from each edge to the
task that holds it and the suite that carries it, so the census T004 writes reads the suite an edge is
held by rather than guessing one:

- E1 → T003 → `apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts`
- E2 → T002 → `apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts`
- E3 → T003 → `apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts`
- E4 → T002 → `apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts`
- E5 → T003 → `scripts/panel-harness-claims.test.mjs`
- E6 → T003 → `scripts/panel-harness-claims.test.mjs`
- E7 → T004 → `scripts/panel-harness-declaration.test.mjs`
- E8 → T004 → `scripts/panel-harness-declaration.test.mjs`

The rulings the eight rows stand for, so the mapping is a test and not a path:

1. E1 (precision, wrong surface): the shell harness pointed at `app-answer` and the answer-block
   harness pointed at `section.panel-shell` each redden naming the harness, the surface it was pointed
   at and the surface it claims.
2. E2 (boundary, the routed surface sits beside the shell): content inside `section.panel-shell` is
   read and the routed surface's text beside it is not, so a harness that read the whole fixture
   would pass on a panel whose toast outlet drew nothing.
3. E3 (empty, no paragraph for an empty answer): the answer-block harness reports the empty value as a
   named absence — no paragraph, not an empty one — rather than as an empty match.
4. E4 (ordering, the answer lands a turn after the click): the copy control's toast is read after the
   awaited answer lands, so a synchronous read of the pre-click state reddens.
5. E5 (boundary, absence proved by a bound): a HAR-3 claim added to the declaration reddens naming the
   claim and the harness that made it, and a harness added under `apps/` that no row declares reddens
   naming the file.
6. E6 (adjacency, HAR-2 and HAR-3 are one attribute apart): relabelling the ambiguity case as the
   declaration's no-match claim reddens naming the claim rather than a count.
7. E7 (precision, one declaration means one copy): the constant copied verbatim into a second file
   reddens naming both paths.
8. E8 (empty, an empty declaration is an error): the list emptied reddens naming the emptiness instead
   of walking a list of nothing.

## Dependency notes

- T001 before T002: the loader's resolution inside the app's vitest run is the hinge the shell harness
  is written against, and T001's record states what the loader returned. A reviewer sees it as T001's
  recorded reading and T002's harness obtained through `TestbedHarnessEnvironment.loader(fixture)` —
  the same call, in the same project.
- T002 before T003: `apps/angular-ai-devtools/src/app/panel-harnesses.ts` is created by T002 and is
  the one declaration T003's guard reads and T003's row is added to by the same task that reads it. A
  reviewer sees the file in T002's diff with both rows and in T003's diff unchanged.
- T003 before T004: the wrong-surface mutant loads *both* harnesses, so it cannot be written before
  the answer-block harness exists, and the census T004 writes counts the declarations of the suites
  T002 and T003 landed — a census written earlier would pin counts its own mutant additions move.
- T004 before T005: `research/raw/m073-verdict-claims.json` is created by T004, and
  `research/raw/m056-gate-stability.json` reads the census record's pin. Re-deriving the stability
  record before the census is current would pin a census that no longer exists.
- T005 last: it re-derives `research/raw/m044-gate-shapes.json` after the last suite this milestone
  adds, then the stability record after it, then runs the project verify — in that order, because the
  stability record reads what the shape record records and the verify reads both.

## Log

- pending — sliced by the planner at M073's plan gate
