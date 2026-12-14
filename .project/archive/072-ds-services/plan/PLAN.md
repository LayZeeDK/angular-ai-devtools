# PLAN — M072 ds-services

Milestone: M072 - ds-services · Branch: gsd-path/M072 · Baseline: `main` at the binding commit 91aa29e6

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

Measured at this head before a task was sliced, and cited by the task that acts on it:

- The three services do not exist. `window.confirm`, `window.alert` and a bare `confirm(`
  appear zero times under `apps/` and `extension/` outside specs; no toast and no tooltip
  definition exists anywhere in the tree; and `extension/copy-to-agent.js:28-30` states in the
  module itself that it is not a clipboard writer and has no `document`, no
  `navigator.clipboard` and no `execCommand`. So every definition this milestone ships is the
  first one, and the "exactly one definition" criterion is prevention rather than
  consolidation — there is nothing to unify (INTENT C1, C2).
- `@angular/cdk` is absent from `package.json`, whose `dependencies` carry
  `@angular/core ~22.1.0` and no material and no CDK package. The CDK dialog this milestone's
  gate is specified to use is therefore not installable without adding the dependency, and the
  addition is pinned to the Angular minor already installed (INTENT C3).
- The budget that addition is measured against is a pin, not a wish.
  `scripts/panel-bundle-budget.test.mjs` holds `PRE_MILESTONE_INITIAL_KB` at 535.44 kB and
  `MILESTONE_BUDGET_MOVE` at M070's 3.66 kB, so the ceiling this head carries is 539.10 kB, and
  `build-extension` must keep its `520kb` warning and `1mb` error exactly. A dependency that
  costs bytes moves the declared move; it never moves the budget's own numbers.
- The panel's bootstrap stylesheet list lives in `apps/angular-ai-devtools/project.json` — one
  entry, `apps/angular-ai-devtools/src/styles.css` — and it is that list, not the token sheet,
  that carries an external stylesheet into the panel. `apps/angular-ai-devtools/src/styles.css`
  is the file `research/raw/m069-token-baseline.json` records, so the CDK sheet joins the build
  list and the token sheet is not edited.
- The route table is enumerated three times — by `scripts/panel-routes.test.mjs`, by
  `apps/angular-ai-devtools/src/app/app.spec.ts` and by
  `scripts/after-render-fixture.test.mjs` — and the cited lines of
  `apps/angular-ai-devtools/src/app/app.routes.ts` and
  `apps/angular-ai-devtools/src/app/panel-demo.ts` are pinned to their numbers by the `m047` to
  `m055` records. No route is added, because INTENT's verification target reuses `/lint`,
  `/router` and `/fields`, and no line of either file moves: the shell mounts from
  `apps/angular-ai-devtools/src/app/app.html`, which no record cites.
- `npm test` is red at this head for one reason and it is this milestone's:
  `scripts/overlay-verdict-claims.test.mjs` cannot read `research/raw/m072-verdict-claims.json`
  (`ENOENT`; "the check fails rather than skipping"). Every milestone owes its own claims
  census, so the census is a task here and not an afterthought.
- `npm run check` is red at this head too, at `gate:fix-record`: "examined 0 claim(s) in 0 task
  log(s) of .project/tasks ... nothing-examined". That stage reads this milestone's task logs
  and refuses to pass over none, so this plan's task files are the fix and no product change is
  owed for it.
- `research/raw/m067-field-binder.json` embeds the dependency count in four field rows —
  "package.json declares N packages of which M is @angular/material or @angular/cdk" — so
  adding the CDK moves a record about a form binder in the Insurance Portal. It is re-derived in
  the task that adds the dependency.
- `scripts/recordings.json` carries 23 rows and `scripts/recordings-manifest.test.mjs` asserts
  the reverse direction over the records on disk, so the record this milestone creates needs its
  row in the landing that creates it.
- The measurement T001 takes is a record under `research/raw/`, not a document under
  `.project/research/`: this plan's approval gate refuses a task whose `files:` names a path
  under `.project/`, and a task's write scope must name its own artifact. `research/raw/` is where
  this repository keeps a measured reading, and it is the home the docs audit does not inventory —
  a new `.md` under `research/` reddens `scripts/docs-audit-disposition.test.mjs`, which is the
  section M071 had to add to the audit outside any task.

## Waves

## Wave 1 — T001: Measure the three services' absence, the bundle headroom and a driven page confirm

Goal: The measurement the three later waves are declared against — what the panel renders today for toast, tooltip and clipboard (nothing, with the count and the command that read it), where the panel's initial total stands against the 539.10 kB ceiling the budget suite pins, and a driven page confirm at a panel route recorded with the reading it got and the three reasons it is rejected — with no product file and no dependency touched.
Review depth: full

## Wave 2 — T002: Add the CDK, the awaitable confirm gate and the shell that reaches it

Goal: `confirm(request)` resolves true on accept and false on dismiss, driven in both directions by a spec, with a constant mutant that reddens naming the branch it collapsed; `@angular/cdk` at the installed minor carries the dialog, its stylesheet is carried by the panel's build list and its bytes are declared in the budget pin; and the field-binder record the dependency moved is re-derived by its own armed writer at this head.
Review depth: full

## Wave 3 — T003: Give the panel one toast, one tooltip and one clipboard, and guard the page protocol

Goal: Toast, tooltip and clipboard each have exactly one definition, reachable from the shell every existing panel route renders through; `navigator.clipboard`'s absence reports `cannot-tell` with its reason rather than a success or a throw; and two guards redden by name — one when a second definition is copied, naming both definitions, and one when a page protocol call is added anywhere under `apps/` or `extension/`, naming the file and the line that added it.
Review depth: full

## Wave 4 — T004: Write this milestone's verdict-claims census and its record

Goal: `scripts/m072-verdict-claims.test.mjs` rules one claim per criterion this intent declares, quotes each criterion character for character, derives each claim's edges from the intent's own five-column table and from this plan's held-out mapping, re-resolves every citation on every run, and writes `research/raw/m072-verdict-claims.json` only when a value moved — the record `npm test` is red for at this head, and the row the recordings manifest owes.
Review depth: full

## Wave 5 — T005: Re-derive the census and the stability record, then run the project verify

Goal: The census carries a suite-diff row for every suite this milestone added, `research/raw/m044-gate-shapes.json` is re-derived after that last edit and `research/raw/m056-gate-stability.json` after it, each byte-stable on a second armed run — and the project verify exits 0 at the head where every record it reads is current, with `research/raw/m072-verdict-claims.json` declared beside it because the verify's first leg opens that path.
Review depth: full

## Surface contract

### panel — T002

Criteria: SC1

Entry: the panel route a person opens. `apps/angular-ai-devtools/src/app/app.html` mounts the shell beside the router outlet, so the confirm control renders on every existing panel route — `/lint`, `/router` and `/fields` among them, which are the three the intent names as the routes a new control reuses rather than adds.

States: idle, with no gate open and the panel rendering exactly what it rendered at this head plus one control; open, with the dialog showing the request's own title and explanation over the panel and the two answers as its only exits; accepted, with the surface printing the answer word `accepted` and the gate resolved true; dismissed, with the surface printing `dismissed` and the gate resolved false — an Escape, a backdrop click and the dialog's close control all reaching that state, so a dismissal is an answer and never a hang; and cannot-tell, with the reason word for a gate that could not be opened at all, which no state may report as one of the two answers.

Walkthrough:

1. Build the extension, open the panel, and navigate to `/lint`. The shell's confirm control is on the page beside the surface the route already rendered.
2. Click it. The dialog opens over the panel with the request's own text, and the panel behind it is still the surface it was — no browser modal, no page dialog, and nothing the browser's own chrome draws.
3. Click the dialog's accept answer. The surface prints `accepted` and the panel stays on `/lint`; this is the true branch of SC1.
4. Open it again and press Escape. The surface prints `dismissed` and the panel stays on `/lint`; this is the false branch of SC1, and the promise settled rather than waiting.
5. Run `npx nx run angular-ai-devtools:test` and read `panel-confirm.service.spec.ts`'s two driven tests and its constant mutant: the mutant resolves one answer for both branches and the assertion reddens naming the branch it collapsed.

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T002 | AC4 |
| SC2 | T003 | AC4 |
| SC3 | T003 | AC5 |

Each criterion has one owner and no other task claims it. T002 owns SC1 because it lands the gate and drives both answers; T003 owns SC2 and SC3 because it lands the three services and the two guards that prove their uniqueness and the absence of a page protocol. T001 measures without owning, T004 records this milestone's claims, and T005 re-derives the records the milestone staled and runs the project verify — none of the three changes a criterion's truth, so none of them is an owner.

## Held-out checks

Nothing is held out, and the intent says so in its own words: every edge it declares is ruled `criterion SC1`, `criterion SC2` or `criterion SC3`, so each is proved by the suite of the task that owns the criterion and no edge needs a row of its own. `plan-lint` refuses a held-out row for an edge a task already proves, which is why this section carries the mapping below rather than a table. The five rows are the form `scripts/guard-verdict-claims.test.mjs` reads a plan's held-out mapping in, and each names the task that owns the edge's criterion and the suite its Verify runs.

- E1 -> T002 -> `apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts`
- E2 -> T002 -> `apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts`
- E3 -> T003 -> `scripts/panel-services-guard.test.mjs`
- E4 -> T003 -> `apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts`
- E5 -> T003 -> `scripts/panel-services-guard.test.mjs`

The titles the five rows stand for, so the mapping is a test and not a path:

1. E1 (precision, accept against dismiss): `confirm(request) resolves true when the dialog is accepted and false when it is dismissed`, the first two tests of `panel-confirm.service.spec.ts`.
2. E2 (boundary, dismissal resolves rather than hangs): `dismissal arrives as an answer: Escape settles the gate false and nothing is left pending`, beside them in the same spec.
3. E3 (boundary, absence proved by a guard that can redden): `a page protocol call added to any file under apps/ or extension/ reddens naming the file and the line`, in `scripts/panel-services-guard.test.mjs`.
4. E4 (empty, clipboard absent outside a secure context): `a page with no navigator.clipboard reports cannot-tell with its reason and never success`, in `panel-clipboard.service.spec.ts`.
5. E5 (boundary, two definitions names both): `a copied definition reddens naming both definitions`, in `scripts/panel-services-guard.test.mjs`.

## Dependency notes

- T001 before T002: the measurement states the panel's current initial total and the headroom left under the 539.10 kB ceiling, and T002's declared budget move is that headroom's number. A reviewer sees it as T001's recorded total and T002's `MILESTONE_BUDGET_MOVE` whose reason quotes the same figures and the measured cost of the CDK sheet.
- T002 before T003: `apps/angular-ai-devtools/src/app/panel-shell.component.ts` is created by T002 with the confirm control and is the one component T003 adds the toast, tooltip and clipboard controls to. A reviewer sees the file in T002's diff with one control and in T003's diff with four.
- T003 before T004: the census cites the tests that prove each criterion, and the tests SC3 rests on do not exist before T003.
- T004 before T005: `research/raw/m072-verdict-claims.json` is created by T004 and is the path T005's project verify opens, so T005 declares it and does not change it.
- T005 last: it re-derives `research/raw/m044-gate-shapes.json` after the last suite this milestone adds and the last row the census gains, then `research/raw/m056-gate-stability.json` after it, because the stability record reads the census. Run in the other order the stability record would pin a census that no longer exists.

## Log

- pending
