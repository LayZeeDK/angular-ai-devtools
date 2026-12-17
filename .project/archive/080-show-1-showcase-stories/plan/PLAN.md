# PLAN — M080 show-1-showcase-stories

Milestone: M080 — show-1-showcase-stories · Branch: gsd-path/M080 · Baseline: `main` at the binding commit

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

## Measured at this head before a task was sliced

- The Storybook is declared and not installed (INTENT C1): `.storybook/main.ts` is 6 lines and 355
  bytes and its default export carries one story glob,
  `['../apps/angular-ai-devtools/src/ds/*.stories.ts']`, with no `framework` and no addons;
  `.storybook/preview.ts` is 5 lines and names only `apps/angular-ai-devtools/src/styles.css`;
  `@storybook/angular` `11.0.6` is pinned in `package.json:42` and in `package-lock.json:34` and the
  locked entry at `:8904-8907`; `node_modules/@storybook` is absent and `grep -rn -i showcase apps
  .storybook` matches nothing. `git ls-files '*.stories.*'` prints the five design-system story
  files M078 landed under `apps/angular-ai-devtools/src/ds/` (`answer-block.stories.ts`,
  `confirm-dialog.stories.ts`, `shell.stories.ts`, `toast.stories.ts`, `tooltip.stories.ts`).
- The six measured panel surfaces are the six explainer surfaces of INTENT C2 and no seventh:
  `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:185-225` declares the one
  `SURFACES` table of six rows — `n1-update-cause` (`app-n1-update-cause`, route `''`),
  `n2-signal-provenance` (`app-n2-signal-provenance`, route `signal-provenance`), `n3-di-doctor`
  (`app-n3-di-doctor`, route `di-doctor`), `error-explainer` (`app-error-explainer`, route
  `error-explainer`), `interop` (`app-interop`, route `interop`) and `stale-view` (`app-stale-view`,
  route `stale-view`); `research/raw/m070-answer-blocks.json` mirrors the six row for row and
  `scripts/answer-record-shape.test.mjs:45-52` names them; their six routes stand at
  `apps/angular-ai-devtools/src/app/app.routes.ts:114-124`; the panel carries 40 `PANEL_SURFACES`
  names at `app.routes.ts:18`, 40 `LOADERS` keys in `panel-demo.ts`, and 10 written route literals
  (`scripts/panel-copy.test.mjs:987-988`).
- The recorded facts SC2 compares against are the fixtures the one six-surface suite drives each
  surface with (INTENT C5): `explainer-answer-record.spec.ts:166` holds the answer
  `'The answer the record was taken with.'`; `:360-382` holds `cycle()` (check `AppCounter`,
  `changeDetection: 0`, nodes `[{ id: 1, kind: 'template', label: 'AppCounter template' }, { id: 2,
  kind: 'signal', label: 'count' }]`, edge `{ consumer: 1, producer: 2 }`, `changedNodeIds: ['2']`);
  `:393-410` holds `diPath()` (`CartComponent`, `ElementInjector` carrying the `CartService`
  provider and `EnvironmentInjector`, `available: true`); `:472-485` holds the captured error
  `{ code: 'NG0100', message: 'expression changed after it was checked', component:
  'CartComponent', timestamp: 1 }`; `:488-496` holds the interop graph `{ nodes: [{ id: 'node-1',
  label: 'toSignal.source' }], edges: [] }`; and `:500-510` holds the stale-view finding
  `{ nodeLabel: 'cart', field: 'total', component: 'CartComponent', pattern: 'direct write in
  subscribe callback' }`. `apps/angular-ai-devtools/src/app/panel-demo.ts:81` exports `FACTS`
  carrying 37 keys and naming none of the six.
- The design system's one declaration is `apps/angular-ai-devtools/src/ds/ds-components.ts:27-59`,
  carrying `DS_COMPONENTS` with exactly five rows; `scripts/ds-story-variants.test.mjs:254,694`
  holds it at five rows and its second-copy scanner refuses a second DS row list under `apps/` and
  `scripts/`, and `scripts/ds-storybook-app.test.mjs:58-59` pins `EXPECTED_STORY_GLOB` and
  `EXPECTED_STORIES = 5`.
- The panel pins SC5 holds are the counts 40/40/10/50/204/31/213 measured from `app.routes.ts`,
  `panel-demo.ts`, `extension/copy-digest.json`, `research/raw/m048-surface-copy.json` and
  `research/raw/m061-surface.json`; the `panel-*.ts` copy-surface glob at
  `scripts/panel-copy.test.mjs:1305-1366`; and the budget constants at
  `scripts/panel-bundle-budget.test.mjs:81-83,103,110-112` — `EXPECTED_INITIAL_BUDGET`
  `520kb`/`1mb`, `PRE_MILESTONE_INITIAL_KB` 535.44 kB and `MILESTONE_BUDGET_MOVE`
  `{ milestone: 'M079', costKb: 75.95 }` at its 611.39 kB ceiling. The showcase stories move no
  panel byte, so `MILESTONE_BUDGET_MOVE` is not widened and no share is added.
- The test chain is `package.json`'s five-stage `scripts.test` and the panel test target at
  `apps/angular-ai-devtools/project.json` (include `**/*.spec.ts`, exclude `**/*.node.test.ts`); no
  chain glob matches `.stories.ts` (`research/raw/m078-ds-story-inputs.json`
  `measured.testChain.storyGlobMatches` 0) and `apps/angular-ai-devtools/tsconfig.check.json`
  includes `src/**/*.ts`, so every story under the panel app is type-checked by
  `npm run check:panel`. `scripts/recordings.json` carries 40 rows; `SUITE_DIFF_REASONS` sits at
  `scripts/gate-integrity.test.mjs:3594`, and each new row is appended after the last block so no
  cited line above moves.
- The records this milestone stales are re-derived in dependency order by their own armed writers
  and never hand-edited: `research/raw/m078-ds-story-inputs.json` (`M078_CAPTURE=1`),
  `research/raw/m078-verdict-claims.json` (`M078_CAPTURE=1`), `research/raw/m076-story-gap-inputs.json`
  (`M076_CAPTURE=1`), `research/raw/m077-story-explain-inputs.json` (`M077_CAPTURE=1`),
  `research/raw/m044-gate-shapes.json` (`M044_CAPTURE=1`), `research/raw/m059-record-shapes.json`
  (`M059_CAPTURE=1`), `research/raw/m055-record-shapes.json` (`M055_CAPTURE=1`) and
  `research/raw/m056-gate-stability.json` (`M056_CAPTURE=1`). No surface component source changes,
  so `research/raw/m073-harness-measurement.json` and `research/raw/m046-pane-and-copy.json` do not
  stale. Every record this milestone adds or re-derives is declared in `scripts/recordings.json`.
- Nothing here installs a package, starts a Storybook server, opens a manager page or preview
  iframe, drives the DevTools panel or claims a story rendered: `node_modules/@storybook` is absent
  and `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the panel limit.
  Every proof is node-side reading of committed text with in-memory mutants, and `Review panel:`
  stays `off` (`.project/CHARTER.md:8`, `:138`).

## Waves

## Wave 1 — T001: Measure the Storybook configuration, the six explainer surfaces, the recorded facts and the pins this milestone touches

Goal: One armed node suite reads the committed text of the Storybook configuration pair, the package pin, the five design-system story files and `DS_COMPONENTS`, the six-surface `SURFACES` table and its recorded facts, the panel and copy counts, the budget constants, the test chain, the recordings rows and the M078 pins, publishes the baseline at `research/raw/m080-showcase-stories-inputs.json` through its own armed writer `M080_CAPTURE=1`, lands the shared pure readers at `scripts/showcase-stories-readers.mjs`, lands its own `scripts/recordings.json` row and appends its own `SUITE_DIFF_REASONS` row after the last block — with no product source, story, configuration or manifest touched.
Review depth: full

## Wave 2 — T002: Land the one showcase inventory declaration and the six showcase stories, proving SC1

Goal: `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` is the one declaration carrying `SHOWCASE_SURFACES` with exactly six rows — the surface name, component class, selector, source path and story path of each measured explainer surface, with no seventh row and no second copy — and each row's story file is a `.stories.ts` file under the shipped tree importing the shipped component from that row's source path verbatim, naming it as its default export's `component` and declaring its recorded data; `scripts/showcase-inventory.test.mjs` holds SC1 including held-out E5 with the named mutants, and `scripts/gate-integrity.test.mjs` carries its `SUITE_DIFF_REASONS` row appended after its last block.
Review depth: full

## Wave 3 — T003: Prove each showcase story's declared data is the recorded fact its own surface's suite uses, owning SC2

Goal: `scripts/showcase-data.test.mjs` reads the six story files and `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts` as committed text, reports each story's declared data verbatim as exact code points and requires it to equal the recorded fact the surface's own suite drives it with — the `AppCounter` cycle, the `CartComponent` DI path, the `NG0100` error, the `node-1` graph, the `cart`/`total` finding and the answer `'The answer the record was taken with.'` — holds SC2 with E6-E9 and held-out E10, refuses missing or empty data by name, and carries the named mutants with its own `SUITE_DIFF_REASONS` row appended after the last block.
Review depth: full

## Wave 4 — T004: Prove no showcase story runs in `npm test`, owning SC3

Goal: `scripts/showcase-test-chain.test.mjs` reads `package.json`'s `scripts.test`, every stage it calls and the panel test target, enumerates the stages and globs examined, applies every chain glob to the six showcase story files proving zero matches, refuses any Storybook runner, `@storybook/addon-vitest`, `@storybook/test-runner`, `test:stories` script, `play` function or interaction test by name, holds SC3 with E11-E13, the dismissed concurrency edge E14 and the named mutants, and carries its own `SUITE_DIFF_REASONS` row appended after the last block.
Review depth: full

## Wave 5 — T005: Prove the one Storybook configuration hosts eleven story files and re-baseline the M078 pins, owning SC4

Goal: `.storybook/main.ts` keeps one story glob list with one glob over the one `.storybook` directory and that glob resolves from `.storybook` to exactly the five design-system story files plus the six showcase story files — eleven files and no other file — while `.storybook/preview.ts` names only the token stylesheet, `@storybook/angular` stays pinned at 11.0.6 in both manifests with nothing installed and `DS_COMPONENTS` keeps five rows; `scripts/showcase-storybook.test.mjs` holds SC4 with E15-E17 and the named mutants; and the same landing re-baselines `scripts/ds-storybook-app.test.mjs`, `scripts/ds-story-mutants.test.mjs` and `scripts/ds-story-variants.test.mjs`, and re-derives `research/raw/m078-verdict-claims.json` and `research/raw/m078-ds-story-inputs.json` through their own armed writers under `M078_CAPTURE=1`.
Review depth: full

## Wave 6 — T006: Prove the panel counts, budget, type-check scope and extension reading are unchanged, owning SC5 and the panel surface contract

Goal: `scripts/showcase-panel-unchanged.test.mjs` reads the committed text and proves `PANEL_SURFACES` 40, `LOADERS` 40, 10 written routes, `orderedPaths` 50, 204 digest rows, 31 copy-record surfaces and 213 compared sentences, the showcase stories named `.stories.ts` and never `panel-*.ts`, imported by no panel entry, importing only the shipped component and workspace modules and never `@storybook/angular`, the budget constants with no new share, no `chrome.*` mock, page global, content script, manifest entry or message type in any story, the six surface sources, the M079 prompt-capability files, M075-M079's extension reading and `spikes/ng222-app` untouched, every added suite in `SUITE_DIFF_REASONS` and every record declared in `scripts/recordings.json`; holds SC5 with E18-E20 and the named mutants, and carries its own `SUITE_DIFF_REASONS` row appended after the last block.
Review depth: full

## Wave 7 — T007: Write this milestone's verdict-claims census and its record

Goal: `scripts/m080-verdict-claims.test.mjs` rules one claim per criterion SC1-SC5 quoting each criterion character for character with its character count, rules one edge claim per edge E1-E20 from the intent's five-column table with the detail cell verbatim (the dismissed concurrency edge E14 and the held-out edges E5 and E10 included), resolves every edge through `scripts/verdict-claims-intent.mjs` to the suite the plan's `## Held-out checks` assigns (two table rows and eighteen bullets), re-opens every citation on every run, pins each cited suite's declaration count, updates the claim-list enumerators, appends its own `SUITE_DIFF_REASONS` row and writes `research/raw/m080-verdict-claims.json` only under `M080_CAPTURE=1`.
Review depth: full

## Wave 8 — T008: Land this milestone's verdict-claims recordings-manifest row and prove the manifest

Goal: `scripts/recordings.json` carries the row for `research/raw/m080-verdict-claims.json` naming `scripts/m080-verdict-claims.test.mjs` and `M080_CAPTURE=1` beside the row T001 landed for the measurement record, `scripts/recordings-manifest.test.mjs` is green on all four sides with the census row's deleted and re-armed mutants, the suites that pin the manifest are re-run green with no earlier row dropped and no expected count loosened, and no record is re-derived in this task.
Review depth: full

## Wave 9 — T009: Update the story fixture readings and re-derive the two story input records

Goal: The two measurement suites whose fixed readings this milestone moved — `scripts/story-gap-inputs.test.mjs` (the `storyFiles` count, the recordings rows and the story-gap grep reading) and `scripts/story-explain-inputs.test.mjs` (its story-file, recordings-row and grep readings) — carry the readings this head measures with no other assertion weakened, and `research/raw/m076-story-gap-inputs.json` and `research/raw/m077-story-explain-inputs.json` are re-derived through their own armed writers under `M076_CAPTURE=1` and `M077_CAPTURE=1`, each byte-stable on a second armed run.
Review depth: full

## Wave 10 — T010: Re-derive the gate-shape and record-shape records this milestone's suites stale

Goal: The two shape records this milestone's suites stale are re-derived at this head by their own armed commands in dependency order — `research/raw/m044-gate-shapes.json` first by `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`, then `research/raw/m059-record-shapes.json` by `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` because it cites lines of the M044 record — each byte-stable on a second armed run, with the new suites and records counted, every new suite's `SUITE_DIFF_REASONS` row present, and no record hand-edited.
Review depth: full

## Wave 11 — T011: Re-derive the tutor shape record after the gate and record shape records

Goal: After the M044 and M059 shape records, `research/raw/m055-record-shapes.json` is re-derived at this head by its own armed command `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` with its map carrying the new records and every citation and artefact path resolving, byte-stable on a second armed run and no record hand-edited.
Review depth: full

## Wave 12 — T012: Re-derive the two story fixture records after the shape records

Goal: After T010 and T011 re-derive the shape records whose bytes move the story greps, `research/raw/m077-story-explain-inputs.json` and `research/raw/m076-story-gap-inputs.json` are re-derived once more at this head through their own armed writers under `M077_CAPTURE=1` and `M076_CAPTURE=1`, each byte-stable on a second armed run, each unarmed run green and each `capture.head` held to itself, with any moved fixed reading stated honestly and no other assertion weakened.
Review depth: full

## Wave 13 — T013: Re-derive the stability record and run the project verify

Goal: After this task's Log is written, `research/raw/m056-gate-stability.json` is re-derived at this head by `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` with a second armed run moving no byte, and the project verify exits 0 at the head where every record it reads is current — with `research/raw/m080-verdict-claims.json` declared beside it because the verify's first leg opens that path, and with the tracked panel entry restored after the rebuild.
Review depth: full

## Surface contract

### panel — T006

Criteria: SC5

Entry: the panel a person opens as it ships today — `apps/angular-ai-devtools/src/main.ts` booting `app.ts`, `apps/angular-ai-devtools/src/app/app.html:1` mounting `<app-panel-shell></app-panel-shell>`, and the ten written lazy routes of `apps/angular-ai-devtools/src/app/app.routes.ts` over the 40 `PANEL_SURFACES` names, unchanged by this milestone; the showcase stories are review-only `.stories.ts` files under `apps/angular-ai-devtools/src/showcase/`, imported by no panel entry, outside the `panel-*.ts` copy-surface glob and outside every chain glob. This milestone adds no route, no surface, no loader key, no digest row and no `panel-*.ts` file, widens no budget and installs nothing; the DevTools panel is not driven and no step here claims it is.

States: unchanged-surfaces — `PANEL_SURFACES` carries the same 40 names in the same order read from its own declaration and `LOADERS` the same 40 keys, the written route literals stay 10, `orderedPaths` stays 50, the digest rows stay 204 and the copy record's 31 surfaces and 213 sentences stay; a mutant adding a surface, a loader key, a written route or a digest row reddens naming the count that moved. unchanged-story-placement — every showcase story is a `.stories.ts` file, never `panel-*.ts`, imported by no panel entry, importing only its shipped component and workspace modules and never `@storybook/angular`, and `npm run check:panel` type-checks every one because `tsconfig.check.json` includes `src/**/*.ts`; a mutant naming a story `panel-*.ts`, importing a story from the panel entry or adding a `@storybook/angular` import reddens naming the file, import or entry. unchanged-budget — `EXPECTED_INITIAL_BUDGET` stays 520kb warning and 1mb error, `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB and `MILESTONE_BUDGET_MOVE` stays the declared M079 move `{ milestone: 'M079', costKb: 75.95 }` at its 611.39 kB ceiling with no new share; a mutant growing the initial total one byte past the declared ceiling or widening the budget reddens naming the byte. unchanged-extension — the six surface sources, the M079 prompt-capability files, M075-M079's extension reading and `spikes/ng222-app` are untouched, no `chrome.*` mock, page global, content script, manifest entry or message type appears in any story, every added suite is declared in `SUITE_DIFF_REASONS` and every record this milestone writes or re-derives is written by its own armed writer and declared in `scripts/recordings.json`; a mutant adding a `chrome.` member to a story, changing a surface source or adding a suite without its `SUITE_DIFF_REASONS` row reddens naming the token, file or record. every state is proved node-side from committed text with in-memory mutants; no browser, Storybook server, manager page, preview iframe or DevTools-panel drive exists here.

Walkthrough:
1. Read `scripts/showcase-panel-unchanged.test.mjs` beside `research/raw/m080-showcase-stories-inputs.json`: the suite derives the 40 surfaces and 10 written routes from `app.routes.ts`, the 40 loader keys from `panel-demo.ts`, the digest rows from `extension/copy-digest.json`, the copy-record counts from `research/raw/m048-surface-copy.json` and `research/raw/m061-surface.json`, the budget constants from `scripts/panel-bundle-budget.test.mjs`, the six surface hashes and the extension reading from the tree, and the stories' imports from the six story files.
2. Run `node --test scripts/showcase-panel-unchanged.test.mjs`: the untouched tree passes first, with the surface count 40, the written-route count 10, the digest rows 204, the copy-record counts 31 and 213 and the declared M079 ceiling printed.
3. In an in-memory copy of `app.routes.ts`, add one surface name to `PANEL_SURFACES` and one `path: '` literal, and in an in-memory copy of `panel-demo.ts` add one `import(` loader key: the suite reddens naming each count it read.
4. In an in-memory copy of `scripts/panel-bundle-budget.test.mjs`, grow the measured total one byte past the declared ceiling and widen `maximumWarning`: each reddens naming the byte or the budget it moved.
5. In an in-memory copy of one showcase story, import `@storybook/angular`, add a `chrome.` member, or rename the file `panel-showcase.ts`: the suite reddens naming the file, the import or the token it added.
6. In an in-memory copy of an extension file under `extension/` and of one of the six surface sources, change one token: the suite reddens naming the file and the token it moved.

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T002 | AC2 |
| SC2 | T003 | AC2 |
| SC3 | T004 | AC2 |
| SC4 | T005 | AC2 |
| SC5 | T006 | AC2 |

Each criterion has one owner and no other task claims it. T002 owns SC1 because it lands the one
showcase declaration, the six showcase story files and the suite that proves the six-row boundary,
the verbatim component import, the exact code points and held-out E5. T003 owns SC2 because it lands
the suite that reports each story's declared data from the story file's own declaration and requires
it to equal the recorded fact the surface's own suite drives it with, value for value, with E6-E9
and held-out E10. T004 owns SC3 because it lands the suite that enumerates the chain stages and
globs, applies every glob to the six story files proving zero matches, refuses any Storybook runner,
addon, `test:stories` script or `play` function, and states the stages and globs it examined
(E11-E13, dismissed E14). T005 owns SC4 because it lands the one-glob configuration, the SC4 suite
and the same-landing re-baseline of the M078 pins and records — `.storybook/main.ts` resolving to
eleven files, the preview stylesheet, the unchanged pin and `DS_COMPONENTS` at five rows (E15-E17).
T006 owns SC5 and the panel surface contract because it lands the unchanged-panel suite over the
counts, the placement and type-check scope, the budget and the untouched extension reading
(E18-E20). T001 measures without owning; T007 lands the census; T008 lands the manifest row; T009,
T010, T011, T012 and T013 re-derive the fixture, shape and stability records and run the project
verify without moving any criterion's truth.

## Held-out checks

| Edge | Task | Test |
| --- | --- | --- |
| E5 | T002 | scripts/showcase-inventory.test.mjs |
| E10 | T003 | scripts/showcase-data.test.mjs |

The eighteen edges the intent does not hold out are proved by the suite of the task that owns their
criterion, and each is stated in that task's acceptance criteria. The bullet form below is the
mapping `scripts/verdict-claims-intent.mjs` reads for those eighteen, one row per edge, naming the
task that owns its criterion and the suite its Verify runs:

- E1 → T002 → `scripts/showcase-inventory.test.mjs`
- E2 → T002 → `scripts/showcase-inventory.test.mjs`
- E3 → T002 → `scripts/showcase-inventory.test.mjs`
- E4 → T002 → `scripts/showcase-inventory.test.mjs`
- E6 → T003 → `scripts/showcase-data.test.mjs`
- E7 → T003 → `scripts/showcase-data.test.mjs`
- E8 → T003 → `scripts/showcase-data.test.mjs`
- E9 → T003 → `scripts/showcase-data.test.mjs`
- E11 → T004 → `scripts/showcase-test-chain.test.mjs`
- E12 → T004 → `scripts/showcase-test-chain.test.mjs`
- E13 → T004 → `scripts/showcase-test-chain.test.mjs`
- E14 → T004 → `scripts/showcase-test-chain.test.mjs`
- E15 → T005 → `scripts/showcase-storybook.test.mjs`
- E16 → T005 → `scripts/showcase-storybook.test.mjs`
- E17 → T005 → `scripts/showcase-storybook.test.mjs`
- E18 → T006 → `scripts/showcase-panel-unchanged.test.mjs`
- E19 → T006 → `scripts/showcase-panel-unchanged.test.mjs`
- E20 → T006 → `scripts/showcase-panel-unchanged.test.mjs`

The titles the two held-out rows stand for, so the mapping is a test and not a path:

1. E5 (precision, the six-row declaration is the one place the rows live): the suite answers every
   row from the one declaration and spells none of them itself, a second copy of the row list under
   `apps/` or `scripts/` reddens naming both files, and a declaration carrying zero rows reddens
   naming the emptiness instead of agreeing with it; a mutant that plants a second row list or
   empties the declaration reddens naming both files or the emptiness.
2. E10 (idempotency, the reading writes nothing into what it is handed): reading the declaration,
   the six showcase story texts and the surface's own suite text twice answers deep-equal rows and
   facts in the same order, and the reading writes nothing into the declaration, the story texts,
   the surface suite text or the row objects it is handed; a mutant reader that mutates its input or
   answers in a different order reddens naming the field and the second reading.

## Dependency notes

- T001 before T002, T003, T004, T005 and T006: the measurement publishes
  `research/raw/m080-showcase-stories-inputs.json` with the baseline pins — the six surfaces and
  their recorded facts, the Storybook configuration and pin, the panel counts and budget, the test
  chain and the M078 pins — and lands the shared pure readers at
  `scripts/showcase-stories-readers.mjs` every later suite imports.
- T002 before T003, T004, T005 and T006: T002 lands the one showcase declaration and the six
  showcase story files every later proof reads; no other task may invent them.
- T003 before T005 and T006: T003 fixes what each story's recorded data means, which the SC4 and
  SC5 proofs read beside the same story text.
- T004 before T006: T004 proves the chain globs match no story, which the SC5 placement and
  type-check proof builds on.
- T005 before T006: T006 proves the panel unchanged after the last Storybook configuration and M078
  pin change in this milestone, so its hashes and counts are measured at their final values.
- T003, T004 and T006 before T007: the census cites the suites T002-T006 landed and pins their
  declaration counts, so it depends on every proof task it cites and is written after the last one
  whose lines it quotes.
- T007 before T008: T008 lands the census record's row in `scripts/recordings.json` and proves the
  manifest, which it can only do once the record exists.
- T008 before T009: the recordings row moves the row count the fixture records measure, and the
  census row must be in place before any record that counts rows is re-derived.
- T009 before T010: T009 edits the two fixture suites and re-derives their records; the M044
  gate-shape record enumerates every suite's declaration counts and cited lines, so re-deriving it
  before those edits would pin stale numbers.
- T010 before T011 and T012: T011's tutor map resolves citations into the M044 and M059 records and
  T012's story fixture greps count bytes of the re-derived shape records, so the M044 and M059
  records must be current first.
- T011 before T012: T011 re-derives the M055 map before the story fixture records are measured at
  this head.
- T012 before T013: `research/raw/m056-gate-stability.json` records the gate stages that read the
  shape and fixture records and the tree at this head; T013 re-derives the stability record after
  T012's fixture re-derivation and runs the project verify last.

## Log

- pending — sliced by the planner at M080's plan gate
