# PLAN — M076 storybook-story-gap

Milestone: M076 — storybook-story-gap · Branch: gsd-path/M076 · Baseline: `main` at the binding commit

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

Measured at this head before a task was sliced, and cited by the task that acts on it:

- M075 is shipped and its story index answer carries only each story's `id` and `title` (INTENT C1).
  `extension/storybook-index.js:147-169` reduces every index entry to `{ id, title }` and `:198-207`
  answers the six-field object; `research/raw/m075-storybook-preview.json` holds `fixture.storyIndex`
  as three entries — `storybook-fixture--default` and `storybook-fixture--labeled` sharing the title
  `Storybook Fixture — café <b>bold</b>`, and `example--default` titled `storybook-fixture--labeled` —
  and no Storybook application, package or configuration exists in this repository: M078
  `ds-story-variants` adds it (`.project/ROADMAP.md:2659`). Nothing is installed and no `.stories.*`
  file, addon or Storybook dependency is added (N7).
- The component side is the record shape `extension/component-search.js:11-28` already reads:
  `{ components: [{ name, instanceCount }], source }`, with the closed reason set at `:48-54`
  (`agent-not-installed`, `no-profiler`, `enumerate-without-getter`, `unreadable-source`,
  `unreadable-record`), `source` readable exactly at `{ state: 'read' }` (`:70-76`), and each entry's
  `name` a string whose trimmed form is non-empty (`:91-102`). The names the record carries in this
  repository are the ones `research/raw/m047-names-and-absences.json` measured — `app-counter` for the
  fixture's counter component and `app` for its App class — and `extension/agent-main.js:1294-1311`
  implements `pickComponentName`. No selector, source file path or template coverage exists anywhere
  (INTENT C3), so the join key's component side is the `name` verbatim.
- The join key is derived, never assumed (INTENT C4, `.project/ROADMAP.md:2612`): a story's derived
  component name is the leading segment of its `id` before the first `--`, the whole `id` where it
  carries no `--`, compared code-point for code-point with a component's `name`; the title is never
  the key. The recorded index's derived names are `storybook-fixture` (from the first two entries) and
  `example` (from the third), so pairing it with the recorded `app-counter`/`app` record yields two
  uncovered components and three unknown-component stories. No story-gap code, route, pane, message or
  record exists at this head: `git grep -n -i 'story-gap\|story gap' -- extension apps scripts` exits 1.
- One new panel surface, `story-gap`, pays what every surface pays (INTENT C5, C6).
  `apps/angular-ai-devtools/src/app/app.routes.ts:18-112` declares the 39 `PANEL_SURFACES` names and
  `:144-148` installs them through the one shared `loadPanelDemo` loader; `panel-demo.ts:35-77` carries
  the 39 `LOADERS` keys and `:80` the `FACTS` map with M075's fact at `:1437`; `scripts/panel-routes.test.mjs:17-56`
  pins the list and `:706` the loader export pins; `panel-demo.spec.ts:3109`, `app.spec.ts:108`,
  `page-picker.component.spec.ts:541` and `chat-entry.component.spec.ts:720` each enumerate the
  surface list; `research/raw/m061-surface.json` counts 39 surfaces, 39 loader keys, 48 ordered paths,
  204 digest rows and 0 pane sentences, written by `scripts/copy-check.test.mjs` under
  `M061_CAPTURE=1`. A pane that declares no sentence moves the three list counts to 40, 40 and 49 and
  leaves the digest rows and sentence counts unchanged.
- The panel bundle budget is a declared move, not a widened ceiling (INTENT Constraints).
  `scripts/panel-bundle-budget.test.mjs:110-134` records `MILESTONE_BUDGET_MOVE` naming M075 with the
  cumulative 68.29 kB over the 535.44 kB baseline and a 603.73 kB ceiling (603,727 B measured after
  M075's 14-byte `story-index` route name); `scripts/image-budget.test.mjs` imports the same constant.
  A second route name in the eager table adds bytes, so the surface task records M076's share in the
  same declaration with its measured byte cost and keeps `PRE_MILESTONE_INITIAL_KB` at 535.44 kB and
  `EXPECTED_INITIAL_BUDGET` at 520kb/1mb.
- The DevTools panel is not drivable and no criterion claims it (INTENT C5, N6).
  `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit and
  `scripts/extension-playwright-limit.test.mjs` enforces it; `apps/angular-ai-devtools/src/app/page-reads.ts:91-92`
  states the panel has no page-request transport; content scripts run in the top frame only with
  `all_frames` pinned absent (`extension/manifest.test.mjs:204-218`, AR-5); the one page global M075
  reads is a MAIN-world property (`research/raw/m075-storybook-preview.json`, `worldSplit`). M076 adds
  no page reading, no listener, no manifest entry and no background or relay message.
- `npm test` is red at this head for one reason and it is this milestone's: the suites that resolve the
  bound milestone's claim list fail on the missing `research/raw/m076-verdict-claims.json`, so T005
  writes that census and its record. `npm run check` is red at this head too, at `gate:fix-record`,
  which reads the task Logs this plan's task files carry.
- The shape records this milestone stales: `research/raw/m044-gate-shapes.json` is written by
  `scripts/gate-integrity.test.mjs` under `M044_CAPTURE=1` and enumerates every suite on disk;
  `research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
  `M059_CAPTURE=1` and counts the suites, the extension modules and the `research/raw/` records;
  `research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
  `M055_CAPTURE=1` and maps every record on disk; and `research/raw/m056-gate-stability.json` is
  written by `scripts/gate-stability-record.test.mjs` under `M056_CAPTURE=1`. All four are re-derived
  by their own armed writers in T007 and T008, in that order, and never hand-edited.
  `scripts/recordings.json` carries 32 rows at this head.

## Waves

## Wave 1 — T001: Measure the recorded story index and component names and publish the fixture pair

Goal: One armed node suite reads the recorded M075 story index (`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`) and the measured component names `research/raw/m047-names-and-absences.json` records, derives each story's component name by the leading segment of its `id` before the first `--`, asserts the recorded fixture pair carries two uncovered components and three unknown-component stories, measures the current panel surface, loader, ordered-path, digest-row and budget counts and that no story-gap code exists at this head, and publishes the recorded component record beside the recorded index in `research/raw/m076-story-gap-inputs.json` through its own armed writer — with no product source touched and its own row landed in `scripts/recordings.json`.
Review depth: full

## Wave 2 — T002: Publish the pure story-gap join that answers the two gap kinds or a named absence

Goal: `extension/story-gap.js` publishes one pure join over the two inputs it is handed — M075's six-field story index answer and the component record `{ components, source }` — deriving each story's component name as the leading segment of its `id` before the first `--` (the whole `id` where it carries none) and comparing it code-point for code-point with a component's `name`, answering uncovered components in the record's own order and unknown-component stories in the index's own order, or the named absence of either input with its own closed reason word; `scripts/story-gap.test.mjs` holds it over the recorded fixture pair and the zero, one and multiple story and component cases, including the exact-code-point held-out edges.
Review depth: full

## Wave 3 — T003: Render the story gap on one panel surface, move every pin and declare the budget move

Goal: One lazy panel surface `story-gap` renders the join's answer — both gap kinds separately and verbatim, the covered state, and each named absence as its own reason word with no row, no remedy, no suggested story and no generated file — through a display module with no runtime imports and no sentence of its own; its route, loader key, sample fact, ordered-path pin and surface census move in the same landing, its sample fact is the shipped join's own answer over the recorded fixture pair re-derived node-side by `panel-demo.spec.ts`, and `MILESTONE_BUDGET_MOVE` declares M076's measured share of the eager route-table bytes.
Review depth: full

## Wave 4 — T004: Add the mutants that prove each criterion's check bites

Goal: `scripts/story-gap-mutants.test.mjs` proves each criterion's stated mutant reddens by name against in-memory copies of the join, the pane and the recorded inputs — an uncovered component reported as covered, an unknown story dropped or matched by its title, a remedy or suggested story or generated file added to the answer or the pane, and an empty list or count 0 standing where an absence belongs — and scans the join's and the pane's committed text for DOM, page-global, URL and network access, refusing an empty search space and reddening on a mutant that adds one.
Review depth: full

## Wave 5 — T005: Write this milestone's verdict-claims census and its record

Goal: `scripts/m076-verdict-claims.test.mjs` rules one claim per criterion this intent declares, quotes each criterion character for character with its character count, carries one edge claim per edge E1-E21 from the intent's own five-column table with the detail cell verbatim, resolves each edge to the suite this plan's `## Held-out checks` assigns, re-opens every citation on every run, and writes `research/raw/m076-verdict-claims.json` only under `M076_CAPTURE=1` — the record the bound-milestone claim suites are red for at this head.
Review depth: full

## Wave 6 — T006: Land this milestone's recordings-manifest row and prove the manifest

Goal: `scripts/recordings.json` carries the row for the milestone's verdict-claims record, naming the census suite and the arm that record's own `capture.command` states, `scripts/recordings-manifest.test.mjs` is green on all four sides, and the suites that pin that file are re-run green with no earlier row dropped, no expected count loosened and no record re-derived in this task.
Review depth: full

## Wave 7 — T007: Re-derive the shape records this milestone's suites and records stale

Goal: The three records this milestone moved are re-derived at this head by their own armed commands in dependency order — `research/raw/m044-gate-shapes.json` first, then `research/raw/m059-record-shapes.json` because it cites lines of the M044 record, and `research/raw/m055-record-shapes.json` because it maps every record on disk — each byte-stable on a second armed run, with the four new suites and the two new records counted and no record hand-edited.
Review depth: full

## Wave 8 — T008: Re-derive the stability record and run the project verify

Goal: After this task's Log is written, `research/raw/m056-gate-stability.json` is re-derived at this head by `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` with a second armed run moving no byte, and the project verify exits 0 at the head where every record it reads is current — with `research/raw/m076-verdict-claims.json` declared beside it because the verify's first leg opens that path, and with the tracked panel entry restored after the rebuild.
Review depth: full

## Surface contract

### panel — T003

Criteria: SC4

Entry: the panel route a person opens at `#/story-gap` — a route `PANEL_SURFACES` declares in `apps/angular-ai-devtools/src/app/app.routes.ts` and the shared loader in `apps/angular-ai-devtools/src/app/panel-demo.ts` installs, rendering `apps/angular-ai-devtools/src/app/panel-story-gap.ts`. The answer that feeds it is the shipped join's own over the recorded fixture pair; the DevTools panel is not driven and no step here claims it.

States: gap — a readable story index answer and a readable component record answer the two gap kinds apart: each uncovered component printed under its own label with the record's own `name` verbatim once per distinct name in the record's own order, and each unknown-component story printed under its own label with its own `id` verbatim one per index entry in the index's own order, with no remedy, no suggested story and no generated file beside either; covered — a readable pair whose two lists are empty prints the covered state with no component row and no story row and never an absence; storybook-absent — a story index answer in M075's `storybook-absent` state prints that state word and `no-storybook-preview-global` verbatim with no component row, no story row and no remedy; index-unreadable — a story index answer in M075's `index-unreadable` state, or no readable story index answer at all, prints its own reason word (`story-index-unreadable` or `reading-not-taken`) and never `no-storybook-preview-global` and never an empty list; record-unreadable — an unreadable component record prints its own closed reason word (`agent-not-installed`, `no-profiler`, `enumerate-without-getter`, `unreadable-source` or `unreadable-record`) with no row of either kind.

Walkthrough:
1. Build the extension and run `npx nx run angular-ai-devtools:test`. Read the `story-gap` route in `apps/angular-ai-devtools/src/app/app.spec.ts` and the surface's row in `scripts/panel-routes.test.mjs`: the route is lazy through the shared loader and its `data.surface` is `story-gap`.
2. Read the demo fact in `apps/angular-ai-devtools/src/app/panel-demo.ts` beside `panel-demo.spec.ts`: the fact is the shipped join's own answer over `research/raw/m076-story-gap-inputs.json`'s recorded pair, re-derived on every run, carrying at least one component with no story and at least one story naming an unknown component.
3. Delete one story id from the index in an in-memory copy of the recorded fixture: `panel-demo.spec.ts` reddens naming the story the fact dropped.
4. Replace the absence word with an empty gap answer in an in-memory copy of the pane's answer: the surface suite reddens naming the absence it replaced.
5. Read `scripts/panel-copy.test.mjs` and `scripts/copy-check.test.mjs`: the surface census `research/raw/m061-surface.json` names the new pane and its counts are 40 surfaces, 40 loader keys and 49 ordered paths, with no sentence added to the copy digest.

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T002 | AC2 |
| SC2 | T002 | AC3 |
| SC3 | T004 | AC2 |
| SC4 | T003 | AC2 |

Each criterion has one owner and no other task claims it. T002 owns SC1 and SC2 because it lands the pure join that derives the key from each story's `id`, names the uncovered components and the unknown-component stories, and carries the two held-out exact-code-point edges; its acceptance states the panel surface's part held by T003's specs. T004 owns SC3 because it lands the mutants that add a remedy, a suggested story and a generated file to the answer and the pane and prove each reddens naming it. T003 owns SC4 because it lands the panel surface `story-gap` with each named absence, the covered and zero cases and the sample fact re-derived over the recorded fixture pair. T001 measures without owning, T005, T006, T007 and T008 change no criterion's truth.

## Held-out checks

| Edge | Task | Test |
| --- | --- | --- |
| E2 | T002 | scripts/story-gap.test.mjs |
| E8 | T002 | scripts/story-gap.test.mjs |
| E19 | T003 | apps/angular-ai-devtools/src/app/panel-demo.spec.ts |
| E21 | T003 | apps/angular-ai-devtools/src/app/panel-demo.spec.ts |

The seventeen edges the intent does not hold out are proved by the suite of the task that owns their criterion, and each is stated in that task's acceptance criteria. The bullet form below is the mapping `scripts/verdict-claims-intent.mjs` reads for those seventeen, one row per edge, naming the task that owns its criterion and the suite its Verify runs:

- E1 → T002 → `scripts/story-gap.test.mjs`
- E3 → T002 → `scripts/story-gap.test.mjs`
- E4 → T002 → `scripts/story-gap.test.mjs`
- E5 → T003 → `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
- E6 → T002 → `scripts/story-gap.test.mjs`
- E7 → T002 → `scripts/story-gap.test.mjs`
- E9 → T002 → `scripts/story-gap.test.mjs`
- E10 → T002 → `scripts/story-gap.test.mjs`
- E11 → T002 → `scripts/story-gap.test.mjs`
- E12 → T004 → `scripts/story-gap-mutants.test.mjs`
- E13 → T004 → `scripts/story-gap-mutants.test.mjs`
- E14 → T003 → `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
- E15 → T003 → `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
- E16 → T003 → `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
- E17 → T003 → `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
- E18 → T003 → `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
- E20 → T003 → `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`

The titles the four held-out rows stand for, so the mapping is a test and not a path:

1. E2 (encoding, exact code points of component names): the join carries and the panel renders a component's `name` as the exact code points the record holds — a name carrying leading or trailing whitespace, non-ASCII characters or markup stays verbatim, a whitespace-only name makes the record `unreadable-record` rather than being dropped, and no trim, case-fold, Unicode normalisation or HTML interpretation matches it.
2. E8 (encoding, exact code points of story ids): the join carries and the panel renders a story's `id` as the exact code points the index answer holds — `example--default`, an id carrying non-ASCII or markup characters and an id differing from a component's `name` only in case stay verbatim and are named as unknown-component stories because the comparison is verbatim.
3. E19 (idempotency): running the join twice over the same recorded pair answers deep-equal values — the same state, the same rows in the same order, the same absence word — and the join writes nothing into either input, so the second run over unchanged inputs is deep-equal to the first.
4. E21 (boundary, the join against every source it must not read): the join's committed text contains no DOM access, no page global, no URL pattern, no network call and no third record, the pane reads no page, record or global, and a mutant adding a DOM, URL or network read reddens naming it.

## Dependency notes

- T001 before T002, T003 and T004: the measurement publishes `research/raw/m076-story-gap-inputs.json`, which carries the recorded story index beside the recorded component record and the derived names of both sides. T002's join suite, T003's demo fact and T004's mutants each read that record, and a reviewer sees the same record named literally in all four diffs.
- T002 before T003: the panel's display module renders the answer T002's join defines and the demo fact is that join's own answer, evaluated from its committed text by `panel-demo.spec.ts`. A reviewer sees T003's spec name `extension/story-gap.js` and run it.
- T002 and T003 before T004: the mutants edit in-memory copies of the join, the pane and the recorded inputs, and the scanner holds the join and the pane to reading only their own inputs. None of those files exists before its task.
- T003 and T004 before T005: the census cites the suites and their test titles that prove each criterion and each edge, and pins each cited suite's declaration count; a census written earlier would cite test lines that T004 moves.
- T005 before T006: T006 lands the census record's row in `scripts/recordings.json` and proves the manifest, which it can only do once the record exists — a row for a record no suite writes would redden the manifest naming the row.
- T006 before T007: `research/raw/m044-gate-shapes.json` enumerates the suites, `research/raw/m059-record-shapes.json` counts the records and the extension modules, and `research/raw/m055-record-shapes.json` maps every record on disk; all three move again when T006 adds a row, so re-deriving them before the manifest row lands would pin stale numbers. T007 re-derives the M044 record first, the M059 record after it because it cites lines of the M044 record, and the M055 map after both, each byte-stable on a second armed run.
- T007 before T008: `research/raw/m056-gate-stability.json` records the gate stages that read the three shape records; re-deriving it before they are current would pin stale counts. T008 writes its Log first, re-derives the stability record after every suite-changing task, and runs the project verify last.

## Log

- pending — sliced by the planner at M076's plan gate
