# Decision synthesis — M072 ds-services

Written at the ship head `c1d90b39de9fc3132c919a42104f4d706ccdbdcc` from evidence
in the tree. This milestone ran no separate research phase: INTENT.md's
`## Open questions` states "none for research", so the questions the synthesis
answers are the three the measurement could have raised, and each is answered
here from the record T001 wrote (`research/raw/m072-ds-services-measurement.json`)
and the suites the nine landed tasks shipped. Every reading below names the
record, suite or command that produced it; nothing here is recalled from memory.

## Settled

Three questions were open when the plan was written, and all three are settled
by measurement, not by argument:

1. What does the panel render today for toast, tooltip, clipboard and a page
   protocol confirm? Answer: nothing. The measurement's `rendered` group holds
   zero toast matches, one tooltip token that is an ARIA role name and not a UI
   (`apps/angular-ai-devtools/src/app/tool-registry/role-name.ts`), a clipboard
   field where the only match is `extension/copy-to-agent.js` lines 28-30
   stating its own absence, and zero `window.confirm`/`window.alert`/bare
   `confirm(` hits under both `apps/` and `extension/` outside specs — each with
   the re-runnable command beside its count in the record's `commands` group.
2. What does the CDK addition cost against the pinned ceiling? Answer: the
   build printed an initial total of 603.71 kB against the 535.44 kB baseline
   the budget suite pins, so the milestone declares the move 68.28 kB rather
   than widening any ceiling (`scripts/panel-bundle-budget.test.mjs:110-126`,
   re-read by `scripts/panel-bundle-budget.test.mjs` in T007's verify at
   `.project/build/verify-T007.log:9`).
3. Why is a driven page `window.confirm` rejected as the confirmation surface?
   Answer: T001 drove one (`node -e` Playwright probe at
   `/after-render`, record group `pageConfirm`) and observed a browser-native
   modal the panel document cannot observe, style or test — three named reasons
   in the record, each measured rather than asserted.

## Decisions

### The confirm gate is the CDK dialog, added as the only new dependency

- **Decision**: the confirm gate, an awaitable call that resolves a boolean promise, is rendered by a CDK
  dialog opened by a root-provided panel service, with `@angular/cdk` pinned at
  the installed Angular minor (`~22.1.0`) as the milestone's only added
  dependency and the CDK overlay stylesheet carried by the panel's
  `build-extension` styles list.
- **Runner-up**: keep using a page-protocol `window.confirm`, or hand-roll the
  dialog overlay in the panel.
- **Evidence**: the driven page-protocol confirm is rejected with three
  measured reasons in `research/raw/m072-ds-services-measurement.json` group
  `pageConfirm` (unstyled, unmeasurable by panel tests, invisible to the bundle
  budget); `scripts/panel-confirm-gate.test.mjs` (landed by T002) pins the
  dependency, its range in both manifests, the sheet ahead of the token sheet,
  and a mutant that reddens a second control library (verify at
  `.project/build/verify-T002.log:38-47`).
- **Confidence**: high

### Absence is proved by a guard that reddens, never by today's zero

- **Decision**: SC2 and SC3 are not assertions about this head's tree; they are
  guards in `scripts/panel-services-guard.test.mjs` that apply in-memory
  mutants — a page-protocol call added to a source file, an exemption added to
  the guard's own empty list, a definition copied into a second file — and each
  reddens naming the file, the line and both definitions.
- **Runner-up**: keep the plan's original criterion, an assertion that no
  surface calls a page protocol (vacuously true against an empty grep, as
  INTENT correction C1 states).
- **Evidence**: INTENT.md `## Corrections` C1 and C2 record the measurement
  that made the original criterion vacuous; T003's verify log runs the guard at
  `.project/build/verify-T003.log:2-25` — 8 tests, 0 fail, including "a page
  protocol call added to a source file reddens naming the file and the line"
  and "an exemption added to the guard reddens, so the guard cannot be widened".
- **Confidence**: high

### The three services mount from the shell, not from the route table

- **Decision**: one `app-panel-shell` component is mounted once from
  `apps/angular-ai-devtools/src/app/app.html` beside the router outlet, and all
  four controls (confirm, toast, tooltip, clipboard) live on it, so no route is
  added and no pinned route line moves.
- **Runner-up**: add a route, or hang the controls on the demo component.
- **Evidence**: the measurement's `mountConstraint` field states that the route
  table's and demo component's cited lines are pinned to their numbers by
  `scripts/panel-routes.test.mjs`, `apps/angular-ai-devtools/src/app/app.spec.ts`
  and `scripts/after-render-fixture.test.mjs`; T002's verify log shows
  `panel-confirm-gate` proving app.html mounts the shell component once, app.ts
  imports it once` with the route suites green without an edit
  (`.project/build/verify-T002.log:40-45`).
- **Confidence**: high

### The bundle cost is a declared move, not a widened ceiling

- **Decision**: the milestone's byte cost is declared inside
  `MILESTONE_BUDGET_MOVE` (milestone M072, costKb 68.28, reason naming the
  measured totals) while `PRE_MILESTONE_INITIAL_KB` stays 535.44 and
  `EXPECTED_INITIAL_BUDGET` stays at the 520kb warning and 1mb error.
- **Runner-up**: raise `EXPECTED_INITIAL_BUDGET` or rewrite the baseline to fit
  the new total.
- **Evidence**: `scripts/panel-bundle-budget.test.mjs:110-126` carries the
  declaration with its derivation (603,713 B against 535.44 kB, the smallest
  two-decimal figure that contains the measurement); T007's verify re-reads the
  declaration line and the suite's budget assertion passes
  (`.project/build/verify-T007.log:9,13`), and the T005 project verify builds
  the panel at the 603.71 kB initial total inside the declared ceiling
  (`.project/build/verify-T005.log:255-266`).
- **Confidence**: high

### A clipboard write the surface cannot observe answers cannot-tell

- **Decision**: `PanelClipboardService.copy(text)` writes through
  `navigator.clipboard` only, resolves `copied` only after the platform write
  resolved, and answers `cannot-tell` with its reason word when the API is
  absent or the write rejected — never a success nobody observed and never an
  `execCommand` fallback.
- **Runner-up**: fall back to `execCommand` when `navigator.clipboard` is
  unavailable, or throw.
- **Evidence**: T003's spec suite drives the three answers — `copied` only
  after `writeText` resolved, `cannot-tell` with `clipboard-unavailable` on a
  document with no API, `cannot-tell` with `write-rejected` when the write
  rejects — with mutants for a success nobody observed and a second write path
  (suite diff row for `panel-clipboard.service.spec.ts` in
  `.project/build/verify-T005.log:92`; the suite passes in the T003 verify at
  `.project/build/verify-T003.log:62`).
- **Confidence**: high

## For the planner

- **Wave-1 blockers**: none remain. The one potential blocker the plan
  anticipated — a dependency the tree did not carry — was measured first
  (T001's record states `@angular/core ~22.1.0` with no `@angular/cdk`) and
  resolved inside wave 2 by adding exactly that dependency.
- **Walking skeleton**: measure first with no product change (T001 writes one
  record under `research/raw/` and touches nothing else), then land the CDK and
  the gate behind it (T002), the three services and their guards (T003), the
  milestone's claim census (T004), and re-derive the records the tree staled
  before the project verify (T005-T009).
- **Pitfalls → tasks**: the project verify turned up seven collateral failures
  whose causes sat outside the wave's declared files, and they became the
  wave-5 repair tasks T006-T009 rather than hand edits: the copy pin's
  file-name filter refused five of six new panel files (T006, closed by an
  owner ruling recorded beside the pattern), the m054 citations, the
  measurement's prose byte total and the budget message's cache-skip
  instruction (T007), the census's unexplained suite rows (T008), and the two
  record-shape records that cite line numbers inside the census (T009).

## User rulings

- The copy pin's shape assertion refused every copy record naming the five
  dotted panel files T002 and T003 shipped (`panel-shell.component.ts`,
  `panel-clipboard.service.ts`, `panel-confirm.service.ts`,
  `panel-confirm-dialog.component.ts`, `panel-toast.service.ts`) because the
  filter admitted only `panel-` names without a kind suffix. The owner ruled that the regex is a
  name filter and not the pin's invariant, so the filter was widened to admit
  a `panel-` name with an optional dot-kind suffix for a lowercase kind other than `spec` and `test`
  (T006's Log, 2026-12-14; the ruling is recorded in the source comment beside
  the pattern in `scripts/copy-check.test.mjs`). No file was renamed.

## Still unknown

- Nothing measured remains open. The three questions the intent's research
  could have raised are answered by the T001 measurement; the bundle headroom
  after the CDK import was measured at the same head; and the only owner
  ambiguity the build hit — the panel file-name filter — was ruled and closed
  inside the milestone, with the ruling recorded in T006's Log and beside the
  pattern in the suite. No question is carried forward from this milestone.
