# PLAN — M078 ds-story-variants

Milestone: M078 — ds-story-variants · Branch: gsd-path/M078 · Baseline: `main` at the binding commit

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

## Measured at this head before a task was sliced

- The design system at this head is five shipped declarations and one stylesheet (INTENT C2), and no
  other: `PanelShellComponent` (`app-panel-shell`, `apps/angular-ai-devtools/src/app/panel-shell.component.ts:18`,
  `:46`), `AnswerBlockComponent` (`app-answer`, `answer-block.component.ts:49`, `:55`),
  `PanelToastOutletComponent` (`app-panel-toast`, `panel-toast.service.ts:74`, `:98`),
  `PanelConfirmDialogComponent` (`app-panel-confirm-dialog`, `panel-confirm-dialog.component.ts:6`,
  `:46`) and `PanelTooltipDirective` (`[appPanelTooltip]`, `panel-tooltip.ts:37`, `:46`). The token
  layer is `apps/angular-ai-devtools/src/styles.css` (301 lines, M069), read as text by
  `scripts/ds-tokens.test.mjs` and rendered by `scripts/token-baseline.test.mjs`. The panel's own
  surfaces, `panel-demo.ts`, `page-picker.component.ts`, `chat-entry.component.ts` and any
  `@angular/material` or `@angular/aria` component are outside the design system (INTENT C2, N1).
- No Storybook of any kind exists at this head (INTENT C1): `grep -ic storybook package.json
  package-lock.json` prints `package.json:0` and `package-lock.json:0`; `node_modules/@storybook`
  is absent; no `.storybook` directory exists at the root, under `apps/` or under `spikes/`; and
  `git ls-files '*.stories.*'` is empty. The recorded M075 fixture index
  (`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`) carries three rows of only `id`
  and `title` (INTENT C1, C4) and stays M075's; M075-M077's reading is untouched.
- What a file added under the panel app owes (INTENT C6): `apps/angular-ai-devtools/tsconfig.check.json`
  includes `src/**/*.ts` over the panel app, so `npm run check:panel` type-checks any `.stories.ts`
  file placed under `apps/angular-ai-devtools/src/`; `apps/angular-ai-devtools/tsconfig.app.json`
  includes `src/**/*.ts` and excludes only `src/**/*.spec.ts` and `src/**/*.test.ts`, so the
  extension build also compiles them and they import only packages this workspace installs (no
  `@storybook/*` import in any story file). `apps/angular-ai-devtools/project.json:127-138` sets
  the `test` target include `**/*.spec.ts` and exclude `**/*.node.test.ts`; neither it nor any glob
  of `package.json`'s `scripts.test` chain — `scripts/**/*.test.mjs`, `extension/**/*.test.mjs`,
  `src/**/*.test.ts`, `src/**/*.spec.ts`, `.commandcode/skills/**/*.test.mjs` and the held-out
  corpus's `tests/held-out/**/*.test.mjs` — matches a `.stories.ts` file. A story file must not be
  named `panel-*.ts`, or the copy-record walk reads it as a copy surface; the five stories live in
  `apps/angular-ai-devtools/src/ds/` and the one declaration in `apps/angular-ai-devtools/src/ds/ds-components.ts`.
- The panel pins SC5 holds (INTENT C6, SC5): `apps/angular-ai-devtools/src/app/app.routes.ts:18`
  declares `PANEL_SURFACES` with 40 names and `grep -c "path: '"` over the same file prints 10
  written routes (`scripts/panel-copy.test.mjs:987-988` pins `written` 10);
  `apps/angular-ai-devtools/project.json:89-100` sets the `build-extension` initial budget at 520kb
  warning and 1mb error; `scripts/panel-bundle-budget.test.mjs:81`, `:103` and `:110-134` hold
  `EXPECTED_INITIAL_BUDGET` 520kb/1mb, `PRE_MILESTONE_INITIAL_KB` 535.44 kB and
  `MILESTONE_BUDGET_MOVE` naming M077 with a cumulative 68.41 kB move and a 603.85 kB ceiling. M078
  moves none of them; `apps/angular-ai-devtools/src/main.ts` boots `app.ts` and
  `apps/angular-ai-devtools/src/app/app.html:1` mounts `<app-panel-shell></app-panel-shell>`.
- The dependency pin is one pair and `panel-confirm-gate.test.mjs` pins the exact `dependencies`
  set, so the Storybook package entry goes in `devDependencies`, not `dependencies` (INTENT C3,
  SC4): `@storybook/angular` at `11.0.6` is the registry answer C3 measured and its peer ranges
  admit the workspace's `@angular/core ~22.1.0` and `typescript 6.0.3`. Nothing is installed by
  this define or this milestone's tasks: `package.json` and `package-lock.json` are text-edited
  together with the identical version pin (the M072 precedent of `e52a35e0`, which added
  `@angular/cdk` to both manifests in one landing), and no fabricated `resolved` or `integrity`
  hash is written for a package no install fetched. `package-lock.json` is `lockfileVersion` 3 and
  carries the root manifest under `packages[""]`.
- A package count is recorded by `scripts/field-binder-record.test.mjs`: it derives
  `package.json`'s declared package count (31 at this head, 9 runtime plus 22 dev) into
  `research/raw/m067-field-binder.json`, so the devDependency T003 adds moves that record to 32 and
  T003 re-derives it under `M067_CAPTURE=1`.
- Two M075-M077 measurement suites pin the pre-Storybook absence and go stale when the stories and
  the pin land: `scripts/story-explain-inputs.test.mjs` asserts `storyFiles` 0 and
  `storybookPackage` 0 for `package.json` and `package-lock.json`, and
  `scripts/story-gap-inputs.test.mjs` asserts `storyFiles` 0 and `storyGap.matches` 270. Both read
  their records under `research/raw/` (`m077-story-explain-inputs.json`, `m076-story-gap-inputs.json`),
  written by their own armed writers under `M077_CAPTURE=1` and `M076_CAPTURE=1`. T008 updates the
  fixed readings honestly and re-derives both records; T010 re-derives them again after T009 moves
  the shape records, the way M077's last task did.
- The shape records this milestone stales: `research/raw/m044-gate-shapes.json` is written by
  `scripts/gate-integrity.test.mjs` under `M044_CAPTURE=1`; `research/raw/m059-record-shapes.json`
  is written by `scripts/teardown-leak-shapes.test.mjs` under `M059_CAPTURE=1`;
  `research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
  `M055_CAPTURE=1`; and `research/raw/m056-gate-stability.json` is written by
  `scripts/gate-stability-record.test.mjs` under `M056_CAPTURE=1`. All four are re-derived by their
  own armed writers in dependency order in T009 and T010 and never hand-edited.
- `scripts/recordings.json` carries 36 rows at this head, and `scripts/gate-integrity.test.mjs`
  holds `SUITE_DIFF_REASONS` whose last block closes at line 6303; every new suite's row is
  appended after the last block so no cited line above it moves. The verdict-claims census this
  milestone owes is `research/raw/m078-verdict-claims.json`, written by its own armed writer, and
  the claim-list enumerators that name it by literal are `scripts/tutor-answer.test.mjs` (the
  self-held list) and `scripts/tutor-signals-shapes.test.mjs` (`LANDED_SINCE`).
- The DevTools panel is not driven and nothing here claims it (INTENT C5, N9):
  `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit, no Storybook
  server is started and no story is rendered in a browser; every check is node-side text reading
  plus in-memory mutants.

## Waves

## Wave 1 — T001: Measure the five design-system declarations and the pins a Storybook application touches

Goal: One armed node suite reads the five design-system declarations, the token stylesheet, the panel
surface and route counts, the budget constants, the test chain's globs and the Storybook absence at
this head, records the sha256 of the five declarations and the eight pin suites M078 must leave
untouched, and publishes the measured baseline in `research/raw/m078-ds-story-inputs.json` through
its own armed writer `M078_CAPTURE=1` — with no product source touched, its own `scripts/recordings.json`
row landed and its own `SUITE_DIFF_REASONS` row appended after the last block.
Review depth: full

## Wave 2 — T002: Declare the design-system inventory and land one story per component with its variants

Goal: `apps/angular-ai-devtools/src/ds/ds-components.ts` is the one `DS_COMPONENTS` declaration of the
five rows with the exported class name, the selector, the source path and the story path of each
(never a sixth row); one hand-authored CSF `.stories.ts` file per row exists under
`apps/angular-ai-devtools/src/ds/`, imports the shipped component from its row's source path verbatim,
declares non-empty `args` in its own default export and carries at least one named story export in its
own declaration order; `scripts/ds-story-readers.mjs` publishes the pure text readers every later suite
shares; and `scripts/ds-story-variants.test.mjs` reads the declaration and story texts node-side,
holding SC1 with held-out E5 and SC2 with held-out E10 and proving the inventory, args, variants and
exact code points.
Review depth: full

## Wave 3 — T003: Author the Storybook application configuration and its single dependency pin

Goal: The Storybook application is one declared configuration plus one pinned devDependency — `.storybook/main.ts`
carries exactly one story glob list that resolves under the shipped tree to exactly the five DS story
files, `.storybook/preview.ts` names `apps/angular-ai-devtools/src/styles.css` as the one stylesheet
the Storybook loads, and `@storybook/angular` at `11.0.6` appears identically in `package.json` and
`package-lock.json` (both or neither, in `devDependencies`); the Storybook project is reachable from
neither the extension build nor `npm test`, and `scripts/ds-storybook-app.test.mjs` holds SC3 (no
Storybook test stage in the chain, no story file matched by a chain glob) and SC4 (config globs,
stylesheet, pin pair, outside the build and test chain).
Review depth: full

## Wave 4 — T004: Prove the panel is unchanged: forty surfaces, ten written routes, the same budget

Goal: `scripts/ds-panel-unchanged.test.mjs` holds SC5 node-side over the committed text — `PANEL_SURFACES`
stays 40 and the written route literals stay 10 in `app.routes.ts`, the initial-bundle budget is
unmoved (`EXPECTED_INITIAL_BUDGET` 520kb/1mb, `PRE_MILESTONE_INITIAL_KB` 535.44 kB, the M077
`MILESTONE_BUDGET_MOVE` 68.41 kB cumulative move), the five design-system declarations and the eight
pin suites still hash to the baseline T001 recorded, and the panel entry imports no story file —
with E17 and E18 held and the named SC5 mutants bisected against in-memory copies.
Review depth: full

## Wave 5 — T005: Add the mutants that prove each criterion's check bites

Goal: `scripts/ds-story-mutants.test.mjs` proves every mutant the intent names for SC1-SC5 reddens by
name through the same pure readers T002-T004 use, applied to in-memory copies of the declaration, the
story texts, the Storybook configuration, the two package manifests, the route table, the budget
constants and the panel entry — a removed story, emptied args or a copy/neighbour import; a dropped
variant, an invented variant or a hardcoded count; a wired Storybook test stage or a story file a chain
glob matches; an empty or second story glob, an unknown stylesheet or a one-file pin edit; a changed
rendered value, an added route or surface, a grown bundle or a story imported from the panel entry —
each reddening naming the component, selector, file, stage, glob, path, pair, value, count, byte or
import it moved.
Review depth: full

## Wave 6 — T006: Write this milestone's verdict-claims census and its record

Goal: `scripts/m078-verdict-claims.test.mjs` rules one claim per criterion SC1-SC5 quoting each
criterion character for character with its character count, carries one edge claim per edge E1-E18
from the intent's own five-column table with the detail cell verbatim (the dismissed concurrency edge
E16 included), resolves every edge to the suite this plan's `## Held-out checks` assigns (the two-row
table E5 and E10 and sixteen bullets), re-opens every citation on every run, pins each cited suite's
declaration count, updates the two claim-list enumerators and writes `research/raw/m078-verdict-claims.json`
only under `M078_CAPTURE=1`.
Review depth: full

## Wave 7 — T007: Land this milestone's recordings-manifest row and prove the manifest

Goal: `scripts/recordings.json` carries the row for the milestone's verdict-claims record beside T001's
row for the measurement record, naming the census suite and `M078_CAPTURE=1`; `scripts/recordings-manifest.test.mjs`
is green on all four sides with the census row's deleted and re-armed mutants, the suites that pin the
manifest are re-run green with no earlier row dropped and no expected count loosened, and no record is
re-derived in this task.
Review depth: full

## Wave 8 — T008: Update the story fixture readings and re-derive the two fixture records

Goal: The two M075-M077 measurement suites whose fixed readings the stories and the pin moved —
`scripts/story-explain-inputs.test.mjs` (`storyFiles`, `storybookPackage`) and
`scripts/story-gap-inputs.test.mjs` (`storyFiles`, `storyGap.matches`) — carry the new readings
honestly, with no other assertion weakened, and their records `research/raw/m077-story-explain-inputs.json`
and `research/raw/m076-story-gap-inputs.json` are re-derived through their own armed writers under
`M077_CAPTURE=1` and `M076_CAPTURE=1`, each byte-stable on a second armed run.
Review depth: full

## Wave 9 — T009: Re-derive the shape records this milestone's suites and records stale

Goal: The three shape records this milestone moved are re-derived at this head by their own armed
commands in dependency order — `research/raw/m044-gate-shapes.json` first, then
`research/raw/m059-record-shapes.json` because it cites lines of the M044 record, and
`research/raw/m055-record-shapes.json` because it maps every record on disk — each byte-stable on a
second armed run, with the new suites and records counted and no record hand-edited.
Review depth: full

## Wave 10 — T010: Re-derive the two story fixture records after the shape records

Goal: After T009's shape records change the grep counts the two story fixture records measure,
`research/raw/m077-story-explain-inputs.json` and `research/raw/m076-story-gap-inputs.json` are
re-derived once more at this head through their own armed writers under `M077_CAPTURE=1` and
`M076_CAPTURE=1`, each byte-stable on a second armed run, each unarmed run green and each
`capture.head` held to itself, with any moved fixed grep reading stated honestly and no other
assertion weakened.
Review depth: full

## Wave 11 — T011: Re-derive the stability record and run the project verify

Goal: After this task's Log is written, `research/raw/m056-gate-stability.json` is re-derived at this
head by `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` with a second armed run
moving no byte, and the project verify exits 0 at the head where every record it reads is current —
with `research/raw/m078-verdict-claims.json` declared beside it because the verify's first leg opens
that path, and with the tracked panel entry restored after the rebuild.
Review depth: full

## Surface contract

### panel — T004

Criteria: SC5

Entry: the panel a person opens as it ships today — `apps/angular-ai-devtools/src/main.ts` booting `app.ts`, `apps/angular-ai-devtools/src/app/app.html:1` mounting `<app-panel-shell></app-panel-shell>`, and the ten written lazy routes of `apps/angular-ai-devtools/src/app/app.routes.ts` over the 40 `PANEL_SURFACES` names. This milestone adds no route, no surface, no `panel-*.ts` file and no import of a story file anywhere in the panel entry; the panel is not driven and no step here claims it.

States: unchanged-surfaces — `PANEL_SURFACES` carries the same 40 names in the same order read from its own declaration, and the route table writes out the same 10 non-surface `path: '` literals; a mutant adding a surface or a written route reddens naming the count that moved. unchanged-budget — `EXPECTED_INITIAL_BUDGET` stays 520kb warning and 1mb error, `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB and `MILESTONE_BUDGET_MOVE` still names M077 with its 68.41 kB cumulative move (ceiling 603.85 kB), read from the budget suite's own constants rather than typed here; a mutant growing the declared move or widening the budget reddens naming the byte. unchanged-components — the five design-system declarations and the eight pin suites named in `research/raw/m078-ds-story-inputs.json` still hash to the sha256 the baseline recorded, so what the shell, answer block, confirm dialog, toast, tooltip, harness, token layer and copy surface render is byte-for-byte what shipped; a mutant changing a rendered value or editing one of those suites to pass reddens naming the file, the value and the sha256. no-story-import — `main.ts`, `app.ts` and `app.html` name no `.stories` import and mount the shipped shell; a mutant importing a story file from the panel entry reddens naming the import. every state is proved node-side from committed text; no browser, Storybook server or DevTools-panel drive exists here.

Walkthrough:
1. Read `scripts/ds-panel-unchanged.test.mjs` beside `research/raw/m078-ds-story-inputs.json`: the suite derives the 40 surfaces and the 10 written routes from `app.routes.ts`, the 520kb/1mb, 535.44 kB and 68.41 kB constants from `scripts/panel-bundle-budget.test.mjs`, and the sha256 of the five declarations and eight pin suites from the tree against the baseline record.
2. Run `node --test scripts/ds-panel-unchanged.test.mjs`: the untouched tree passes first, with the surface count 40, the written-route count 10 and the ceiling 603.85 kB printed.
3. In an in-memory copy of `app.routes.ts`, add one surface name to `PANEL_SURFACES` and one `path: '` literal: the suite reddens naming the count it read against 40 and 10.
4. In an in-memory copy of `scripts/panel-bundle-budget.test.mjs`, move `costKb` by 0.01 and widen `maximumWarning`: each reddens naming the byte or the budget it moved.
5. In an in-memory copy of one design-system declaration, change a rendered value, and in an in-memory copy of one pin suite, edit one assertion line: each reddens naming the file, its sha256 and the baseline it no longer matches.
6. In an in-memory copy of `apps/angular-ai-devtools/src/main.ts`, add an import of a story file: the suite reddens naming the file and the import it added.

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T002 | AC2 |
| SC2 | T002 | AC3 |
| SC3 | T003 | AC2 |
| SC4 | T003 | AC3 |
| SC5 | T004 | AC2 |

Each criterion has one owner and no other task claims it. T002 owns SC1 and SC2 because it lands the
one design-system inventory declaration, the five hand-authored story files that import the shipped
components and declare non-empty args, and the pure readers and suite that answer every component,
story, args object and variant row from the committed text, including the held-out edge E5 (the one
declaration spells no second copy) and E10 (a repeated reading answers deep-equal and writes nothing
into its inputs). T003 owns SC3 and SC4 because it lands the Storybook configuration, the single
pinned devDependency in both manifests, and the suite that proves no Storybook test stage joins the
`test` chain and the story globs resolve to exactly the five DS story files. T004 owns SC5 because it
lands the panel-unchanged proof over the surface count, the written routes, the budget constants, the
component and suite hashes and the entry's imports. T001 measures without owning, T005 lands the
mutants that prove each criterion's check bites, and T006, T007, T008, T009 and T010 change no
criterion's truth.

## Held-out checks

| Edge | Task | Test |
| --- | --- | --- |
| E5 | T002 | scripts/ds-story-variants.test.mjs |
| E10 | T002 | scripts/ds-story-variants.test.mjs |

The sixteen edges the intent does not hold out are proved by the suite of the task that owns their
criterion, and each is stated in that task's acceptance criteria. The bullet form below is the mapping
`scripts/verdict-claims-intent.mjs` reads for those sixteen, one row per edge, naming the task that
owns its criterion and the suite its Verify runs:

- E1 → T002 → `scripts/ds-story-variants.test.mjs`
- E2 → T002 → `scripts/ds-story-variants.test.mjs`
- E3 → T002 → `scripts/ds-story-variants.test.mjs`
- E4 → T002 → `scripts/ds-story-variants.test.mjs`
- E6 → T002 → `scripts/ds-story-variants.test.mjs`
- E7 → T002 → `scripts/ds-story-variants.test.mjs`
- E8 → T002 → `scripts/ds-story-variants.test.mjs`
- E9 → T002 → `scripts/ds-story-variants.test.mjs`
- E11 → T003 → `scripts/ds-storybook-app.test.mjs`
- E12 → T003 → `scripts/ds-storybook-app.test.mjs`
- E13 → T003 → `scripts/ds-storybook-app.test.mjs`
- E14 → T003 → `scripts/ds-storybook-app.test.mjs`
- E15 → T003 → `scripts/ds-storybook-app.test.mjs`
- E16 → T003 → `scripts/ds-storybook-app.test.mjs`
- E17 → T004 → `scripts/ds-panel-unchanged.test.mjs`
- E18 → T004 → `scripts/ds-panel-unchanged.test.mjs`

The titles the two held-out rows stand for, so the mapping is a test and not a path:

1. E5 (precision, the one declaration and no second copy): the suite answers the five rows, their
   class names, selectors, source paths and story paths from the one `DS_COMPONENTS` declaration and
   spells none of them itself; a second copy of the row list in another file under `apps/` or
   `scripts/` reddens naming both files, and a declaration carrying zero rows reddens naming the
   emptiness rather than agreeing with it.
2. E10 (idempotency, a repeated reading of the same text): calling `readDsInventory` twice over the
   same declaration text and `readStory` twice over the same story text answers deep-equal values —
   the same rows in the same order, the same args, the same variant rows in the same order — and the
   reading writes nothing into the declaration object, the story object or the file texts it is
   handed, so a second run over unchanged inputs is deep-equal to the first.

## Dependency notes

- T001 before T002, T003, T004 and T005: the measurement publishes `research/raw/m078-ds-story-inputs.json`, which carries the measured baseline pins — the five declarations' selectors and source paths, the sha256 of the five declarations and the eight pin suites, the surface and written-route counts, the budget constants and the pre-milestone Storybook absence. T004 reads the sha256 baseline from that record, and T005 reads it to build mutants.
- T002 before T003, T004 and T005: T002 lands `scripts/ds-story-readers.mjs` (the pure text readers over the declaration, story, config, chain, pin and panel texts) beside the declaration and the five story files. T003's config/pin suite, T004's panel-unchanged suite and T005's mutants suite all import those readers, so none of them can be sliced before the module exists.
- T002, T003 and T004 before T005: the mutants act on in-memory copies of the declaration, the story files, the Storybook configuration, the two manifests, the route table, the budget constants and the panel entry, and every mutant is read through the same pure readers the owner suites use. None of those files exists in its final shape before its task.
- T003 before T004 and T005: T003 lands the manifests' pin pair and the Storybook configuration the SC4 mutants edit, and the `devDependencies` count the fixture record re-derives.
- T004 and T005 before T006: the census cites the suites and test titles that prove each criterion and each edge and pins each cited suite's declaration count; a census written earlier would cite lines the mutants task moves.
- T006 before T007: T007 lands the census record's row in `scripts/recordings.json` and proves the manifest, which it can only do once the record exists — a row for a record no suite writes would redden the manifest naming the row.
- T007 before T008, T009, T010 and T011: the recordings row moves the row count the fixture and shape records measure, and the census record's row must be in place before any record that counts rows is re-derived.
- T008 before T009: T008 edits the two fixture suites and re-derives their records; the M044 gate-shape record enumerates every suite's declaration counts and cited lines, so re-deriving it before those edits would pin stale numbers.
- T009 before T010 and T011: T009's shape records change how many lines of `research/raw/` match the two story greps, so the two fixture records T008 re-derived go stale again; T010 re-derives them at this head before the stability record is measured.
- T010 before T011: `research/raw/m056-gate-stability.json` records the gate stages that read the three shape records and the tree at this head; T011 re-derives the stability record after T010's fixture re-derivation and runs the project verify last.

## Log

- pending — sliced by the planner at M078's plan gate
