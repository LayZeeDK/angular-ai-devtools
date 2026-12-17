# PLAN — M082 trigger-payoff

Milestone: M082 — trigger-payoff · Branch: gsd-path/M082 · Baseline: `main` at the binding commit

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

## Measured at this head before a task was sliced

- The roadmap entry's premise does not hold as written (INTENT C1-C4): `DEF-S2`
  (`.project/archive/081-defer-payload-cost/research/def-s2-trigger-evidence.md`, verdict
  `answered`) measured that `ng.ɵgetControlFlowBlocks(node)` returns a defer block record carrying the
  block's **configured trigger strings only**, as a sorted string array
  (`node_modules/@angular/core/types/core.d.ts:8718-8719` `triggers: string[]`,
  `_debug_node-chunk.mjs:11095-11100` `trackTriggerForDebugging` and `:11805`
  `Array.from(tDetails.debug.triggers).sort()`), and no field naming which trigger fired, no
  per-trigger state and no timestamp. The committed SSR-fixture observation
  `research/raw/ssr-defer.json` (`measuredAt` `2026-10-12T09:50:57.440Z`, `base`
  `http://localhost:4223`) carries the `app-root` type-0 block with the nine keys in committed order
  (`type`, `state`, `incrementalHydrationState`, `hasErrorBlock`, `loadingBlock`, `placeholderBlock`,
  `triggers`, `hostNode`, `rootNodes`) whose `before` reading is `state: initial`,
  `incrementalHydrationState: dehydrated` and whose `after` reading is `state: complete`,
  `incrementalHydrationState: hydrated`, while `triggers` is `["hydrate on interaction", "on idle"]`
  on both sides. M081 already put the `triggers` array on its defer-payload row
  (`extension/defer-payload-cost.js`, `apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts`)
  and wrote `research/raw/m081-defer-payload-record.json`; that record is the current text this
  milestone extends beside and does not edit.
- What this milestone therefore writes is its own record of a block's before and after observations:
  the nine defer-block fields read from the existing `ng.ɵgetControlFlowBlocks(node)` read at each
  side, paired by the record's own `beforeId`/`afterId` observation fields, and the join answers a
  finding naming the block, its configured trigger strings verbatim and the state the block moved
  between, or `cannot-tell` with one closed reason word whenever the trigger movement cannot be read
  — never naming a fired trigger the record does not carry (INTENT Goal, SC1-SC3, C4).
- One new panel surface owes every enumerating pin in the same landing (INTENT C3, SC4): at HEAD
  `4b4a9863` `PANEL_SURFACES` carries 41 entries
  (`apps/angular-ai-devtools/src/app/app.routes.ts:18`, read by node), `LOADERS` carries 41 keys
  (`apps/angular-ai-devtools/src/app/panel-demo.ts:35`), `FACTS` carries 24 keys at line 82, the
  route table writes 10 route literals and maps `...PANEL_SURFACES.map(...)`, so `orderedPaths` is
  51; `extension/copy-digest.json` carries 204 rows; `research/raw/m048-surface-copy.json` carries
  31 surfaces, 179 declared and 34 inline sentences (213 compared) and 582 citations;
  `research/raw/m061-surface.json` carries `counts` 41/41/51/204/31/213 with 19 `surfaces` rows.
  Every `panel-*.ts` file under `apps/angular-ai-devtools/src/app/` is named by one of the two copy
  records (`scripts/copy-check.test.mjs`). This milestone adds one `panel-*.ts` surface, so the three
  list counts move 41/41/51 to 42/42/52, the copy record keeps 31 surfaces and 213 sentences and the
  digest stays at 204 rows because the new pane declares no sentence, and the M061 record gains one
  `surfaces` row (19 to 20) beside its three moved counts.
- The enumerating pins a new surface moves are the ones M081 measured: the surface list and lazy
  path pins in `apps/angular-ai-devtools/src/app/app.spec.ts`,
  `chat-entry.component.spec.ts`, `page-picker.component.spec.ts` and `panel-demo.spec.ts`, the
  surface list and loader pins in `scripts/panel-routes.test.mjs`, the `appRoutes` declaration pin in
  `scripts/component-search.test.mjs`, the copy and sentence pins in `scripts/panel-copy.test.mjs`,
  and the citation-line pins of every record that reads the moved `app.routes.ts` or `panel-demo.ts`
  lines. The precedent paying for an added surface entry is M075-M081: the new `PANEL_SURFACES`
  entry and its `LOADERS`/`FACTS` lines are paid for out of the notes above them so every line
  earlier records cite keeps its number.
- The budget boundary (INTENT C3, SC5): `scripts/panel-bundle-budget.test.mjs:81-83,103,110,138`
  pins `EXPECTED_INITIAL_BUDGET` `{ maximumWarning: '520kb', maximumError: '1mb' }`,
  `PRE_MILESTONE_INITIAL_KB` 535.44, `MILESTONE_BUDGET_MOVE` `{ milestone: 'M081', costKb: 75.97 }`
  and the derived `MILESTONE_INITIAL_KB` at the 611.41 kB ceiling (611,410 B), imported by
  `scripts/image-budget.test.mjs`; the new eager route name moves the initial total and the share is
  measured with a plain `npx nx run angular-ai-devtools:build-extension` and declared in
  `MILESTONE_BUDGET_MOVE` in the same landing that adds the surface, never by raising a ceiling.
- The record discipline (INTENT C3, SC5): `scripts/recordings.json` carries 45 rows at this head;
  `SUITE_DIFF_REASONS` sits at `scripts/gate-integrity.test.mjs:3594` with 155 rows (24 literal and
  131 assigned) and every suite added or changed carries a row appended after the last block so no
  cited line above moves. This milestone adds three records
  (`research/raw/m082-trigger-payoff-inputs.json`, `research/raw/m082-trigger-payoff-record.json`,
  `research/raw/m082-verdict-claims.json`), taking the manifest to 48 rows, and re-derives the
  records its landings stale: `research/raw/m061-surface.json` (`M061_CAPTURE=1`),
  `research/raw/m076-story-gap-inputs.json` (`M076_CAPTURE=1`),
  `research/raw/m077-story-explain-inputs.json` (`M077_CAPTURE=1`),
  `research/raw/m078-ds-story-inputs.json` (`M078_CAPTURE=1`),
  `research/raw/m044-gate-shapes.json` (`M044_CAPTURE=1`),
  `research/raw/m059-record-shapes.json` (`M059_CAPTURE=1`),
  `research/raw/m055-record-shapes.json` (`M055_CAPTURE=1`) and
  `research/raw/m056-gate-stability.json` (`M056_CAPTURE=1`). `research/raw/m079-*` and
  `research/raw/m080-*` and `research/raw/m081-*` derive from the tree at their own `capture.head`
  through `git show`, so they do not stale; `scripts/showcase-stories-inputs.test.mjs` carries a
  fixed reading of the rows added after its `capture.head` that T009 moves honestly.
- The four held-out pins live in `tests/held-out/fixture-explainers-unchanged.test.mjs` (`PINS` at
  lines 79-88, the questions note at line 589) and hash only the four explainer component sources,
  which this milestone does not edit.
- Nothing here installs a package, opens a browser, serves or drives the SSR fixture, drives the
  DevTools panel or claims a live trigger capture (INTENT C6, E19, N12):
  `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the panel limit,
  `spikes/ng222-ssr/node_modules` is absent with no `dist` build, and every proof is node-side
  reading of committed text and records with in-memory mutants. The four pinned explainer sources are
  not edited, no fixture under `spikes/ng222-ssr` or `spikes/ng222-app` is modified, and no
  `chrome.*` mock, manifest entry or message type is added.

## Waves

## Wave 1 — T001: Measure the trigger-payoff baseline, land the shared pure readers and publish the baseline record

Goal: One armed node suite reads the committed observation `research/raw/ssr-defer.json` at the head
it captures, derives the nine defer-block field names and the before/after values verbatim, measures
the panel counts 41/41/10/51/204/31/213, the 24 `FACTS` keys, the M061 counts 41/41/51/204/31/213
with 19 surface rows, the four budget constants, the 45 recordings rows, the pinned explainer and
fixture hashes and the package-manifest dependency snapshot at that head through the shared pure
readers `scripts/trigger-payoff-readers.mjs`, publishes them at
`research/raw/m082-trigger-payoff-inputs.json` through its own armed writer `M082_CAPTURE=1`, lands
`scripts/recordings.json`'s row for it and appends its own `SUITE_DIFF_REASONS` row — with no product
source, fixture or configuration touched.
Review depth: full

## Wave 2 — T002: Land the pure trigger-payoff join and its armed record writer, proving SC1

Goal: `extension/trigger-payoff.js` publishes the pure join over the before/after observation record
— a block whose recorded `after` observation moved from its `before` observation (`state` `initial`
to `complete` and `incrementalHydrationState` `dehydrated` to `hydrated` in the committed SSR-fixture
pair) answers a `moved` row naming the block, its configured trigger strings verbatim in the
record's own order and the before and after states it moved between, with the stated
observation-window pairing limit and never a fired-trigger claim — and `scripts/trigger-payoff.test.mjs`
writes `research/raw/m082-trigger-payoff-record.json` under `M082_CAPTURE=1` from the committed
observation, proves SC1 with the named mutants, lands its manifest row and appends its
`SUITE_DIFF_REASONS` row.
Review depth: full

## Wave 3 — T003: Prove the record and join input list, the join's purity and no new page-side instrumentation, owning SC2

Goal: `scripts/trigger-payoff-record-shape.test.mjs` proves the record's field list and the join's
input list are the same single published list (the nine defer fields plus the record's own
before/after observation pairing fields), scans the join's committed text for every DOM, page-global,
`chrome.*`, clock, URL, network, `process`, `require` or second-record read and the record writer
for any new instrumentation tap, monkey-patch, injected script, DOM node, manifest entry or message
type, holds held-out E4 with a throw-on-touch host context and in-memory mutants, refuses empty cases
by name, appends its `SUITE_DIFF_REASONS` row and touches no record.
Review depth: full

## Wave 4 — T004: Prove the cannot-tell answers, the observation-window limit and the closed reason words, owning SC3

Goal: `scripts/trigger-payoff-cannot-tell.test.mjs` proves over the shipped join and in-memory
mutants that a block with no observed state move, a block with no paired before or after
observation, a block with zero configured trigger strings, a shared or unreadable observation and a
record that cannot be read all answer `cannot-tell` with one closed reason word and never name a
fired trigger, a state move the record does not carry, a cause or a remedy; that an ordinary moved
pair states the observation-window pairing limit and never claims Angular recorded which trigger
fired; appends its `SUITE_DIFF_REASONS` row and touches no record.
Review depth: full

## Wave 5 — T005: Land the one trigger-payoff panel surface, move every enumerating pin and declare the budget move, owning SC4

Goal: `apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts` renders the join's answer from a
short fact list with no sentence, no cause, no remedy, no schematic and no identity the answer did
not carry; `PANEL_SURFACES` and `LOADERS` move 41 to 42 with written routes at 10 and `orderedPaths`
at 52, the M061 surface record is re-derived by `M061_CAPTURE=1` with 42/42/52 and its 20th surface
row, the copy record keeps 31 surfaces and 213 sentences and the digest 204 rows, the sample fact is
the join's own answer over `research/raw/m082-trigger-payoff-record.json` re-derived by
`panel-demo.spec.ts`, `MILESTONE_BUDGET_MOVE` declares M082's measured eager share, and
`scripts/trigger-payoff-pane.test.mjs` proves SC4 with its mutants and appends its
`SUITE_DIFF_REASONS` row.
Review depth: full

## Wave 6 — T006: Prove the budget boundary, the record discipline, the vetoes and armed-writer idempotence, owning SC5

Goal: `scripts/trigger-payoff-unchanged.test.mjs` proves `EXPECTED_INITIAL_BUDGET` 520kb/1mb and
`PRE_MILESTONE_INITIAL_KB` 535.44 unchanged with `MILESTONE_BUDGET_MOVE` naming M082's measured share
and byte evidence at its declared ceiling, every m082 record and every suite this milestone adds
declared in `scripts/recordings.json` and `SUITE_DIFF_REASONS`, no dependency, fixture edit,
`chrome.*` mock, manifest entry, message type or pinned-explainer edit, and held-out E18 by
re-running each armed writer the manifest names for this milestone and the copy-check armed surface
records twice and unarmed asserting no byte moves; appends its `SUITE_DIFF_REASONS` row and touches
no record.
Review depth: full

## Wave 7 — T007: Write this milestone's verdict-claims census and its record

Goal: `scripts/m082-verdict-claims.test.mjs` rules one claim per criterion SC1-SC5 quoting each
criterion character for character with its character count and one edge claim per edge E1-E20 from
the intent's five-column table with the detail cell verbatim (the held-out E4 and E18 and the
dismissed E19 included), resolves every edge through `scripts/verdict-claims-intent.mjs` to the suite
this plan's `## Held-out checks` assigns (two table rows and eighteen bullets), re-opens every
citation on every run, pins each cited suite's declaration count, updates the claim-list enumerators,
appends its `SUITE_DIFF_REASONS` row and writes `research/raw/m082-verdict-claims.json` only under
`M082_CAPTURE=1`.
Review depth: full

## Wave 8 — T008: Land this milestone's verdict-claims recordings-manifest row and prove the manifest

Goal: `scripts/recordings.json` carries the row for `research/raw/m082-verdict-claims.json` naming
`scripts/m082-verdict-claims.test.mjs` and `M082_CAPTURE=1` beside the rows T001 and T002 landed,
`scripts/recordings-manifest.test.mjs` is green on all four sides with the census row's deleted and
re-armed mutants, the suites that pin the manifest are re-run green with no earlier row dropped and
no expected count loosened, and no record is re-derived in this task.
Review depth: full

## Wave 9 — T009: Update the fixture readings and re-derive the three measurement input records

Goal: The measurement suites whose fixed readings this milestone moved —
`scripts/story-gap-inputs.test.mjs` (panel counts, budget milestone and move, recordings rows, grep
count), `scripts/story-explain-inputs.test.mjs` (panel counts, budget, recordings rows, grep count),
`scripts/ds-story-inputs.test.mjs` (panel counts, budget move, recordings rows) and the recordings
rows `scripts/showcase-stories-inputs.test.mjs` admits after its `capture.head` (this milestone's
three new rows) — carry the readings this head measures with no other assertion weakened, and
`research/raw/m076-story-gap-inputs.json`, `research/raw/m077-story-explain-inputs.json` and
`research/raw/m078-ds-story-inputs.json` are re-derived through their own armed writers under
`M076_CAPTURE=1`, `M077_CAPTURE=1` and `M078_CAPTURE=1`, each byte-stable on a second armed run.
Review depth: full

## Wave 10 — T010: Re-derive the gate-shape and record-shape records this milestone's suites stale

Goal: The two shape records this milestone's suites stale are re-derived at this head by their own
armed commands in dependency order — `research/raw/m044-gate-shapes.json` first by
`M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`, then
`research/raw/m059-record-shapes.json` by
`M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` because
it cites lines of the M044 record — each byte-stable on a second armed run, with the new suites and
records counted, every new suite's `SUITE_DIFF_REASONS` row present, and no record hand-edited.
Review depth: full

## Wave 11 — T011: Re-derive the tutor shape record after the gate and record shape records

Goal: After the M044 and M059 shape records, `research/raw/m055-record-shapes.json` is re-derived at
this head by its own armed command `M055_CAPTURE=1 node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs`
with its map carrying the new records and every citation and artefact path resolving, byte-stable on
a second armed run and no record hand-edited.
Review depth: full

## Wave 12 — T012: Re-derive the two story fixture records after the shape records

Goal: After T010 and T011 re-derive the shape records whose bytes move the story greps,
`research/raw/m077-story-explain-inputs.json` and `research/raw/m076-story-gap-inputs.json` are
re-derived once more at this head through their own armed writers under `M077_CAPTURE=1` and
`M076_CAPTURE=1`, each byte-stable on a second armed run, each unarmed run green and each
`capture.head` held to itself, with any moved fixed reading stated honestly and no other assertion
weakened.
Review depth: full

## Wave 13 — T013: Re-derive the stability record and run the project verify

Goal: After this task's Log is written, `research/raw/m056-gate-stability.json` is re-derived at this
head by `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` with a second armed run
moving no byte, `research/raw/m082-verdict-claims.json` is re-captured through its own armed writer
at this landing's head so its head pin holds, and the project verify exits 0 at the head where every
record it reads is current — with `research/raw/m082-verdict-claims.json` declared beside it because
the verify's first leg opens that path, and with the tracked panel entry restored after the rebuild.
Review depth: full

## Surface contract

### panel — T005

Criteria: SC4

Entry: the panel a person opens as it ships today — `apps/angular-ai-devtools/src/main.ts` booting
`app.ts`, `apps/angular-ai-devtools/src/app/app.html:1` mounting `<app-panel-shell></app-panel-shell>`,
and the ten written lazy routes of `apps/angular-ai-devtools/src/app/app.routes.ts` over the 41
`PANEL_SURFACES` names, moved to 42 names in this milestone with the one new lazy surface
`trigger-payoff` whose pane is `apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts`, reached
through the existing shared `loadPanelDemo` loader and the one new `LOADERS` key and `FACTS` entry in
`apps/angular-ai-devtools/src/app/panel-demo.ts`, with the written route literals staying 10 and
`orderedPaths` moving 51 to 52; the DevTools panel is not driven and no step here claims it is.

States: moved-finding — the join's answer carries a `moved` row for a block whose recorded before and
after observations differ: the pane renders the join's state word, the block's identity, its
configured trigger strings verbatim each on its own line, the before and after `state` words and the
before and after `incrementalHydrationState` words, and the stated observation-window pairing limit,
with no formatting, rounding, trimming, case folding, locale grouping, HTML interpretation, fired
trigger claim or invented identity; a mutant that formats, trims or normalises a rendered value
reddens naming the line and the value it changed. cannot-tell — a block with no observed state move,
no paired before or after observation, zero configured trigger strings, a shared or unreadable
observation, or a record that cannot be read: the pane renders the join's state word and the closed
reason word verbatim with no trigger string, no state move and no cause or remedy beside it; a mutant
adding a trigger, a state move, a cause or a remedy reddens naming the pane and the line.
no-sentence — the pane declares no sentence: its whole copy is a label table,
`extension/copy-digest.json` stays at 204 rows, the copy record keeps 31 surfaces and 213 compared
sentences, and the M061 surface record gains one `surfaces` row while its counts move to 42 surfaces,
42 loader keys and 52 ordered paths; a mutant adding a sentence, a digest row, a second surface or a
second copy-record row reddens naming the surface and the count or row it moved. budget-declared —
the initial total after a plain build stays within `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` over the
unchanged `PRE_MILESTONE_INITIAL_KB` 535.44 with `MILESTONE_BUDGET_MOVE` naming M082's measured eager
share and byte evidence at its declared ceiling; a mutant growing the total one byte past the ceiling
or widening the budget reddens naming the byte or the budget it moved. Every state is proved
node-side from committed text and in-memory mutants; no browser, DevTools panel drive or live capture
is claimed.

Walkthrough:
1. Read `scripts/trigger-payoff-pane.test.mjs` beside `research/raw/m061-surface.json`: the suite
   derives the 42 `PANEL_SURFACES` names and 10 written route literals from `app.routes.ts`, the 42
   `LOADERS` keys from `panel-demo.ts`, the digest rows from `extension/copy-digest.json`, the copy
   and surface counts from `research/raw/m048-surface-copy.json` and `research/raw/m061-surface.json`,
   the budget constants from `scripts/panel-bundle-budget.test.mjs`, and the pane text and sample
   fact from the shipped files.
2. Run `node --test scripts/trigger-payoff-pane.test.mjs`: the landed tree passes first, with 42
   surfaces, 42 loader keys, 10 written routes, 52 ordered paths, 204 digest rows and the copy
   record's 31 surfaces and 213 sentences.
3. Execute the pane over the join's answer and over a crafted answer: every line is a label and a
   value the answer carries, the `moved` row prints its trigger strings verbatim and its before and
   after states, the `cannot-tell` row prints its closed reason word with no trigger and no state
   move, and an extra field renders no line.
4. In an in-memory copy of `app.routes.ts`, drop the `trigger-payoff` name, add a second surface name
   or add a `path: '` literal: the suite reddens naming the count it moved.
5. In an in-memory copy of the pane, add a sentence, a remedy, a cause or a formatting call: the copy
   and render pins redden naming the pane and the line.
6. In an in-memory copy of `scripts/panel-bundle-budget.test.mjs`, grow the measured total one byte
   past the declared ceiling or widen the budget: the suite reddens naming the byte or the budget it
   moved.

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T002 | AC2 |
| SC2 | T003 | AC2 |
| SC3 | T004 | AC2 |
| SC4 | T005 | AC2 |
| SC5 | T006 | AC2 |

Each criterion has one owner and no other task claims it. T002 owns SC1 because it lands the pure
join, the armed record writer and the record, and the suite that proves the moved-trigger finding,
the exact code points and its mutants (E1-E3, E20). T003 owns SC2 because it lands the suite that
proves the record and join input list is one published list, the join reads nothing but the record
it is handed, no new page-side instrumentation was added, and held-out E4 (E4-E8). T004 owns SC3
because it lands the suite proving every cannot-tell cause, the observation-window limit and the
closed reason words (E9-E12). T005 owns SC4 because it lands the one panel surface, moves every
enumerating pin, the M061 surface record and the budget declaration in the same landing, and proves
the pane renders only the join's answer (E13, E14, E19). T006 owns SC5 because it lands the suite
proving the budget boundary, the record discipline, the vetoes and held-out E18 (E15-E18). T001
measures without owning; T007 lands the census; T008 lands the census manifest row; T009-T012
re-derive the fixture and shape records; T013 re-derives the stability record and runs the project
verify without moving any criterion's truth.

## Held-out checks

| Edge | Task | Test |
| --- | --- | --- |
| E4 | T003 | scripts/trigger-payoff-record-shape.test.mjs |
| E18 | T006 | scripts/trigger-payoff-unchanged.test.mjs |

The eighteen edges the intent does not hold out are proved by the suite of the task that owns their
criterion, and each is stated in that task's acceptance criteria. The bullet form below is the mapping
`scripts/verdict-claims-intent.mjs` reads for those eighteen, one row per edge, naming the task that
owns its criterion and the suite its Verify runs:

- E1 → T002 → `scripts/trigger-payoff.test.mjs`
- E2 → T002 → `scripts/trigger-payoff.test.mjs`
- E3 → T002 → `scripts/trigger-payoff.test.mjs`
- E5 → T003 → `scripts/trigger-payoff-record-shape.test.mjs`
- E6 → T003 → `scripts/trigger-payoff-record-shape.test.mjs`
- E7 → T003 → `scripts/trigger-payoff-record-shape.test.mjs`
- E8 → T003 → `scripts/trigger-payoff-record-shape.test.mjs`
- E9 → T004 → `scripts/trigger-payoff-cannot-tell.test.mjs`
- E10 → T004 → `scripts/trigger-payoff-cannot-tell.test.mjs`
- E11 → T004 → `scripts/trigger-payoff-cannot-tell.test.mjs`
- E12 → T004 → `scripts/trigger-payoff-cannot-tell.test.mjs`
- E13 → T005 → `scripts/trigger-payoff-pane.test.mjs`
- E14 → T005 → `scripts/trigger-payoff-pane.test.mjs`
- E15 → T006 → `scripts/trigger-payoff-unchanged.test.mjs`
- E16 → T006 → `scripts/trigger-payoff-unchanged.test.mjs`
- E17 → T006 → `scripts/trigger-payoff-unchanged.test.mjs`
- E19 → T005 → `scripts/trigger-payoff-pane.test.mjs`
- E20 → T002 → `scripts/trigger-payoff.test.mjs`

The titles the two held-out rows stand for, so the mapping is a test and not a path:

1. E4 (idempotency, the join answers deep-equal twice and reads nothing on touch): evaluating the
   pure join twice over the same record answers deep-equal results in the same block order, writes
   nothing into the record object it is handed and leaves no mutation after a call; the join's
   committed text carries no clock, page-global, DOM or network read, proved with a throw-on-touch
   host context where every forbidden host member throws when touched; a mutant reader that mutates
   its input, re-orders rows or touches a forbidden host member reddens naming the field, the second
   reading or the host member.
2. E18 (idempotency, re-deriving the armed records twice changes no byte): re-running each armed
   writer the recordings manifest names for this milestone — the baseline input writer, the
   trigger-payoff record writer and, once its row lands, the verdict-claims census writer — beside
   the armed copy-check surface-record writer, twice and then unarmed, leaves every record
   byte-identical by sha256 with no write on the second armed run and no write on the default run; a
   mutant writer that writes on a second armed run or on a default run reddens naming the record and
   the run.

## Dependency notes

- T001 before T002, T003, T004, T005 and T006: the measurement publishes the head-pinned baseline at
  `research/raw/m082-trigger-payoff-inputs.json` (field names, panel counts, budget constants,
  manifest rows, fixture and explainer hashes, dependency snapshot) and lands the shared pure readers
  at `scripts/trigger-payoff-readers.mjs` every later suite imports.
- T002 before T003, T004, T005 and T006: T002 lands the pure join `extension/trigger-payoff.js` and
  writes the one record `research/raw/m082-trigger-payoff-record.json` every later proof reads; no
  other task may invent its shape.
- T003 and T004 before T005: the input-list and purity proof fixes the join contract the pane
  renders, and the cannot-tell proof fixes the closed reason words and the attribution limit the pane
  prints.
- T005 before T006: T006 proves the budget constants, the manifest and the gate rows after the last
  landing that moves the eager surface, the served counts and the M061 surface record.
- T002, T003, T004, T005 and T006 before T007: the census cites the suites those tasks landed and
  pins their declaration counts, so it is written after the last one whose lines it quotes.
- T007 before T008: T008 lands the census record's row in `scripts/recordings.json` and proves the
  manifest, which it can only do once the record exists.
- T008 before T009: the census row moves the recordings-row readings the three measurement input
  records carry, so it must be in place before any record that counts rows is re-derived.
- T009 before T010: T009 edits the three fixture suites and re-derives their records; the M044
  gate-shape record enumerates every suite's declaration counts and cited lines, so re-deriving it
  before those edits would pin stale numbers.
- T010 before T011 and T012: T011's tutor map resolves citations into the M044 and M059 records and
  T012's story fixture greps count bytes of the re-derived shape records, so the M044 and M059
  records must be current first.
- T011 before T012: T011 re-derives the M055 map before the story fixture records are measured at
  this head, so the story-explain and story-gap greps count the re-derived tutor shape record too.
- T012 before T013: `research/raw/m056-gate-stability.json` records the gate stages that read the
  shape and fixture records and the tree at this head; T013 re-derives the stability record after
  T012's fixture re-derivation, re-captures the claims record at its landing head and runs the
  project verify last.

## Log

- pending — sliced by the planner at M082's plan gate
