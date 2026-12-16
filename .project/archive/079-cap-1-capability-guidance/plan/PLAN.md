# PLAN — M079 cap-1-capability-guidance

Milestone: M079 — cap-1-capability-guidance · Branch: gsd-path/M079 · Baseline: `main` at the binding commit

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

## Measured at this head before a task was sliced

- Capability detection exists in one service and nowhere else (INTENT C1):
  `apps/angular-ai-devtools/src/app/extension-prompt.service.ts:38-40` reads `globalThis.LanguageModel`,
  `:44-45` declares the `status` and `availability` signals, `checkAvailability()` at `:54-77` sets
  `availability` to `no LanguageModel` at `:59` when the global is absent and to the browser's own
  answer verbatim at `:64-65` (`'unknown'` when empty), and `:89-120` runs the session. Seven panel
  surfaces can call it — `error-explainer.component.ts:69`, `interop.service.ts:372`,
  `n1-update-cause.component.ts:243` and `:255`, `n2-signal-provenance.component.ts:289`,
  `n3-di-doctor.component.ts:106`, `stale-view.service.ts:91` and `story-explain.component.ts:180` —
  and their absent-capability behaviour is four inconsistent things and no guidance (INTENT C2): two
  return silently (`error-explainer.component.ts:67-68`, `n3-di-doctor.component.ts:104-105`), two
  print `Prompt API: {{ prompt.availability() }}` (`n1-update-cause.component.ts:55-58`,
  `n2-signal-provenance.component.ts:90-93`), two render `unavailable: signal graph destroyed`
  (`interop.component.ts:21-24`, `stale-view.component.ts:18-21`, whose only setter is the prompt
  branch at `interop.service.ts:369` and `stale-view.service.ts:88`), and `story-explain` states the
  closed word `no-language-model` with no remedy (`story-explain.component.ts:174-178`, pinned at
  `scripts/panel-copy.test.mjs:1338`).
- No guidance of any kind exists at this head: `chrome://` and `edge://` match nothing under `apps`,
  `extension` or `scripts`, no panel file reads a user agent, and no `@angular/cdk/platform` import
  exists (INTENT C1, C4, C7). The closed state set is the seven observations C3 measured:
  `no-prompt-api`, `prompt-api-unavailable`, `model-downloadable`, `model-downloading`,
  `advertised-but-failing`, `ready` and `capability-unreported`; `older generation` is not a
  detectable state because `LanguageModel.availability()` reports no generation.
- The cited sources exist and were read at this boundary (INTENT C7): Chrome's Prompt API page
  `https://developer.chrome.com/docs/ai/prompt-api` and Microsoft Edge's page
  `https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api` (status 200, last
  updated 2026-11-23) state the four availability answers and the enable steps — `edge://flags`
  searching `Prompt API` and selecting `Enabled` then restarting, `edge://on-device-internals`,
  `On-device AI` under Settings, and the model downloading on the first use — and every flag name,
  internal page and download step the guide prints is captured with its URL and capture date in one
  cited data file.
- The panel pins SC5 holds (INTENT C6, SC5): `apps/angular-ai-devtools/src/app/app.routes.ts:18`
  declares `PANEL_SURFACES` with 40 names and 10 written `path: '` literals; `panel-demo.ts` carries
  40 `LOADERS` keys; `research/raw/m061-surface.json` counts read `panelSurfaces: 40`,
  `loaderKeys: 40`, `orderedPaths: 50`, `digestRows: 204`, `copyRecordSurfaces: 31` and
  `copyRecordSentencesCompared: 213`; `scripts/panel-copy.test.mjs:1305-1366` holds the
  `src/panel/story-explain-view.ts` precedent — a file outside the `panel-*.ts` copy-surface glob
  adds no route, surface, loader key or digest row. The guidance's pure module, guide data and
  rendering component are written outside that glob.
- The initial-bundle budget is not widened: `EXPECTED_INITIAL_BUDGET` is `520kb`/`1mb` and
  `PRE_MILESTONE_INITIAL_KB` is `535.44` (`scripts/panel-bundle-budget.test.mjs:81-83`, `:103`), and
  `MILESTONE_BUDGET_MOVE` declares M077's cumulative 68.41 kB move to a 603.85 kB ceiling that held
  the measured 603,843 B with 7 B of slack. The five eager route components mount the guidance, so
  the task that owns SC5 rebuilds the panel, reads the initial total the build prints, declares this
  milestone's share in `MILESTONE_BUDGET_MOVE` and holds the ceiling.
- `scripts/recordings.json` carries 38 rows; `scripts/gate-integrity.test.mjs` holds
  `SUITE_DIFF_REASONS`, whose new rows are appended after the last block so no cited line above
  moves. The records this milestone's suites and records stale are
  `research/raw/m044-gate-shapes.json` (`M044_CAPTURE=1`, re-derived by
  `scripts/gate-integrity.test.mjs`), `research/raw/m059-record-shapes.json` (`M059_CAPTURE=1`),
  `research/raw/m055-record-shapes.json` (`M055_CAPTURE=1`), `research/raw/m056-gate-stability.json`
  (`M056_CAPTURE=1`), and the three story fixture records
  `research/raw/m077-story-explain-inputs.json` (`M077_CAPTURE=1`),
  `research/raw/m078-ds-story-inputs.json` (`M078_CAPTURE=1`) and
  `research/raw/m076-story-gap-inputs.json` (`M076_CAPTURE=1`). None is hand-edited.
- The four held-out pins that hash the explainer sources are
  `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` (`n1-update-cause.component.ts`,
  `n2-signal-provenance.component.ts`, `n3-di-doctor.component.ts`, `error-explainer.component.ts`),
  with the four questions pinned whole at `:589` and the pin's own mutants at `:107-129`; they are
  re-baselined in the same landing that edits those four sources, with the questions unchanged.
- The DevTools panel is not driven and nothing here claims it (INTENT C5, N9, N10):
  `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit; every proof
  is node-side text reading, in-runner component specs over substituted capability observations, and
  in-memory mutants. No Storybook story is added (M080 owns showcase stories).

## Waves

## Wave 1 — T001: Measure the panel prompt capability, the seven surfaces and the pins this milestone touches

Goal: One armed node suite reads the panel's prompt capability service, the seven measured surfaces and their absent-capability behaviour, the panel and copy counts, the budget constants, the test chain, the recordings rows, the held-out pins and the sources the guide may cite, and publishes the baseline at `research/raw/m079-capability-guidance-inputs.json` through its own armed writer `M079_CAPTURE=1` — with no product source touched, shared pure readers in `scripts/capability-guidance-readers.mjs`, its own `scripts/recordings.json` row landed and its own `SUITE_DIFF_REASONS` row appended after the last block.
Review depth: full

## Wave 2 — T002: Land the pure prompt-capability state module and prove SC1

Goal: `src/panel/prompt-capability.ts` is the one pure capability-state module answering the closed seven state words from the handed-in observation `{ globalPresent, availability, createRejected }` at exact code points with no DOM, global, navigator, URL, clock, network or second-record read, and `scripts/prompt-capability.test.mjs` proves SC1 including held-out E5 — one test per state, the boundary, empty and encoding cases, a throw-on-touch host context, idempotency and the named mutants.
Review depth: full

## Wave 3 — T003: Capture the cited sources and land the guide data file and the guidance rendering component, proving SC2

Goal: `src/panel/prompt-capability-guide.ts` is one cited data file carrying a `missing` statement and non-empty rows for every guidance state (every state but `ready`), each row naming its browser label, step text, source URL and capture date beside the captured statements it rests on, with no remedy outside the browser-local Prompt API and no browser detection; `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts` renders those rows verbatim under their labels and nothing for `ready`; `scripts/prompt-capability-guide.test.mjs` and `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts` hold SC2 with E6-E10 and the named mutants.
Review depth: full

## Wave 4 — T004: Read the capability through the panel service and render guidance in place of the call on all seven surfaces, proving SC3

Goal: `ExtensionPromptService` observes the panel-local `LanguageModel` afresh through the pure module on every `readCapability()` and exposes the capability signal; each of the seven measured surfaces renders the guidance state in place of the call while the state is not `ready`, offers no usable request, makes no `explainFacts`, `explainVersion`, `explain`, `create` or session call, renders no answer, names no other cause and no longer returns silently, while `story-explain` keeps `no-language-model` verbatim with the guidance beside it; the four held-out source pins are re-baselined in this same landing with the pinned questions unchanged; `scripts/prompt-capability-absent.test.mjs` and `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts` hold SC3 with E11-E15 and the named mutants.
Review depth: full

## Wave 5 — T005: Prove the ready state, the explicit-click-only path, the unchanged questions and the live capability read on all seven surfaces

Goal: With the capability `ready` none of the seven surfaces renders guidance and each renders exactly its existing `data-testid="explain"` affordance and request path, sends the same question it sends today, makes no call on load, render or route entry, and reads the capability at the moment of the call so a `model-downloadable` then `ready` observation moves the surface from guidance to its affordance and the reverse moves back; `scripts/prompt-capability-ready.test.mjs` and `apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts` hold SC4 including held-out E17 and the named mutants.
Review depth: full

## Wave 6 — T006: Measure and declare the milestone's bundle share and prove the panel counts, the budget and the untouched extension reading

Goal: The panel is rebuilt, the initial total it prints is declared as M079's share in `MILESTONE_BUDGET_MOVE` at the cumulative ceiling with `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` and `PRE_MILESTONE_INITIAL_KB` 535.44 kB unchanged, the M078 suites that asserted the old move honestly track the new declared move and their verdict-claims record is re-derived at this head; `scripts/prompt-capability-unchanged.test.mjs` holds SC5 with E19-E21 — the counts 40/40/10/50/204/31/213, the guidance files outside the `panel-*.ts` glob, the budget and the untouched M075-M078 extension reading — with the named mutants.
Review depth: full

## Wave 7 — T007: Write this milestone's verdict-claims census and its record

Goal: `scripts/m079-verdict-claims.test.mjs` rules one claim per criterion SC1-SC5 quoting each criterion character for character with its character count, carries one edge claim per edge E1-E21 from the intent's own five-column table with the detail cell verbatim (the dismissed concurrency edge E15 included), resolves every edge to the suite this plan's `## Held-out checks` assigns (the two-row table E5 and E17 and nineteen bullets), re-opens every citation on every run, pins each cited suite's declaration count, updates the claim-list enumerators and writes `research/raw/m079-verdict-claims.json` only under `M079_CAPTURE=1`.
Review depth: full

## Wave 8 — T008: Land this milestone's verdict-claims recordings-manifest row and prove the manifest

Goal: `scripts/recordings.json` carries the row for the milestone's verdict-claims record beside T001's row for the measurement record, naming the census suite and `M079_CAPTURE=1`; `scripts/recordings-manifest.test.mjs` is green on all four sides with the census row's deleted and re-armed mutants, the suites that pin the manifest are re-run green with no earlier row dropped and no expected count loosened, and no record is re-derived in this task.
Review depth: full

## Wave 9 — T009: Update the story fixture readings and re-derive the two story input records

Goal: The two measurement suites whose fixed readings this milestone moved — `scripts/ds-story-inputs.test.mjs` (`MILESTONE_BUDGET_MOVE` milestone, `costKb` and ceiling, `recordingsRows`) and `scripts/story-explain-inputs.test.mjs` (its grep reading re-measured honestly) — carry the new readings with no other assertion weakened, and their records `research/raw/m078-ds-story-inputs.json` and `research/raw/m077-story-explain-inputs.json` are re-derived through their own armed writers under `M078_CAPTURE=1` and `M077_CAPTURE=1`, each byte-stable on a second armed run.
Review depth: full

## Wave 10 — T010: Re-derive the gate-shape and record-shape records this milestone's suites stale

Goal: The two shape records this milestone's suites stale are re-derived at this head by their own armed commands in dependency order — `research/raw/m044-gate-shapes.json` first, then `research/raw/m059-record-shapes.json` because it cites lines of the M044 record — each byte-stable on a second armed run, with the new suites and records counted, every new suite's `SUITE_DIFF_REASONS` row present, and no record hand-edited.
Review depth: full

## Wave 11 — T011: Re-derive the tutor shape record and the story-gap fixture record

Goal: After the M044 and M059 shape records, `research/raw/m055-record-shapes.json` is re-derived at this head by its own armed command `M055_CAPTURE=1` with its map carrying the new records and every citation and artefact path resolving, and `research/raw/m076-story-gap-inputs.json` is re-derived by its own armed command `M076_CAPTURE=1` with the budget move and its measured readings current, each byte-stable on a second armed run and no record hand-edited.
Review depth: full

## Wave 12 — T012: Re-derive the two story fixture records after the shape records

Goal: After T010 and T011 re-derive the shape records whose bytes move the story greps, `research/raw/m077-story-explain-inputs.json` and `research/raw/m078-ds-story-inputs.json` are re-derived once more at this head through their own armed writers under `M077_CAPTURE=1` and `M078_CAPTURE=1`, each byte-stable on a second armed run, each unarmed run green and each `capture.head` held to itself, with any moved fixed reading stated honestly and no other assertion weakened.
Review depth: full

## Wave 13 — T013: Re-derive the stability record and run the project verify

Goal: After this task's Log is written, `research/raw/m056-gate-stability.json` is re-derived at this head by `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` with a second armed run moving no byte, and the project verify exits 0 at the head where every record it reads is current — with `research/raw/m079-verdict-claims.json` declared beside it because the verify's first leg opens that path, and with the tracked panel entry restored after the rebuild.
Review depth: full

## Surface contract

### panel — T006

Criteria: SC5

Entry: the panel a person opens as it ships today — `apps/angular-ai-devtools/src/main.ts` booting `app.ts`, `apps/angular-ai-devtools/src/app/app.html:1` mounting `<app-panel-shell></app-panel-shell>`, and the ten written lazy routes of `apps/angular-ai-devtools/src/app/app.routes.ts` over the 40 `PANEL_SURFACES` names, each of the seven prompt-calling surfaces rendering the shipped guidance component inside its own existing view. This milestone adds no route, no surface, no loader key, no digest row and no `panel-*.ts` file, and the panel is not driven; no step here claims it.

States: unchanged-surfaces — `PANEL_SURFACES` carries the same 40 names in the same order read from its own declaration and `LOADERS` the same 40 keys, the written route literals stay 10, `orderedPaths` stays 50, the digest rows stay 204 and the copy record's 31 surfaces and 213 sentences stay; a mutant adding a surface, a loader key, a written route or a digest row reddens naming the count that moved. unchanged-guidance-glob — the guidance's pure module, guide data and rendering component sit outside the `panel-*.ts` copy-surface glob, so the copy record gains no surface and no sentence; a mutant renaming a guidance file into the glob reddens naming the file and the count it moved. unchanged-budget — `EXPECTED_INITIAL_BUDGET` stays 520kb warning and 1mb error, `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB and `MILESTONE_BUDGET_MOVE` declares the measured M079 share at the cumulative ceiling the rebuild prints; a mutant growing the initial total one byte past the declared ceiling or widening the budget reddens naming the byte. unchanged-extension — M075-M078's extension reading is untouched: no page read, page global, content script, manifest entry or message type is added, and their suites pass unmodified; a mutant editing an extension file to carry a step reddens naming the file. every state is proved node-side from committed text; no browser, Storybook server or DevTools-panel drive exists here.

Walkthrough:
1. Read `scripts/prompt-capability-unchanged.test.mjs` beside `research/raw/m079-capability-guidance-inputs.json`: the suite derives the 40 surfaces and 10 written routes from `app.routes.ts`, the 40 loader keys from `panel-demo.ts`, the digest rows from `extension/copy-digest.json`, the copy-record counts from `research/raw/m048-surface-copy.json` and `research/raw/m061-surface.json`, and the budget constants from `scripts/panel-bundle-budget.test.mjs`.
2. Run `node --test scripts/prompt-capability-unchanged.test.mjs`: the untouched tree passes first, with the surface count 40, the written-route count 10, the digest rows 204, the copy-record counts 31 and 213, and the declared M079 ceiling and measured total printed.
3. In an in-memory copy of `app.routes.ts`, add one surface name to `PANEL_SURFACES` and one `path: '` literal, and in an in-memory copy of `panel-demo.ts` add one `import(` loader key: the suite reddens naming each count it read.
4. In an in-memory copy of `scripts/panel-bundle-budget.test.mjs`, grow the measured total one byte past the declared ceiling and widen `maximumWarning`: each reddens naming the byte or the budget it moved.
5. In an in-memory copy of the guide data or guidance component, name one of them `panel-guided-capability.ts`: the suite reddens naming the file and the copy-record count it would move.
6. In an in-memory copy of an extension file under `extension/`, add a step string: the suite reddens naming the file and the token it added.

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T002 | AC2 |
| SC2 | T003 | AC2 |
| SC3 | T004 | AC2 |
| SC4 | T005 | AC2 |
| SC5 | T006 | AC2 |

Each criterion has one owner and no other task claims it. T002 owns SC1 because it lands the one
pure capability-state module and the suite that proves the closed seven states, their boundaries,
the exact-code-point comparison and held-out E5. T003 owns SC2 because it lands the one cited guide
data file with its capture, the one guidance rendering component and the suites that prove every
row carries its label, step, URL and capture date, no remedy outside the browser-local Prompt API,
the guide's own order and verbatim code points (E6-E10). T004 owns SC3 because it lands the
capability read in `ExtensionPromptService`, replaces the absent-capability behaviour on all seven
surfaces, re-baselines the four held-out source pins with the questions unchanged, and proves the
rendered guidance and the absent call path (E11-E15). T005 owns SC4 because it proves the ready
surface renders no guidance, the explicit click is the only call site, the questions are unchanged,
no call lands on load, render or route entry, and the capability is read at the moment of the call
and never latched (E16-E18, held-out E17). T006 owns SC5 because it measures and declares the
milestone's bundle share and proves the counts, the outside-glob placement and the untouched
extension reading (E19-E21). T001 measures without owning; T007 lands the census; T008 lands the
manifest row; T009, T010, T011, T012 and T013 re-derive the fixture, shape and stability records
and run the project verify without moving any criterion's truth.

## Held-out checks

| Edge | Task | Test |
| --- | --- | --- |
| E5 | T002 | scripts/prompt-capability.test.mjs |
| E17 | T005 | apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts |

The nineteen edges the intent does not hold out are proved by the suite of the task that owns their
criterion, and each is stated in that task's acceptance criteria. The bullet form below is the
mapping `scripts/verdict-claims-intent.mjs` reads for those nineteen, one row per edge, naming the
task that owns its criterion and the suite its Verify runs:

- E1 → T002 → `scripts/prompt-capability.test.mjs`
- E2 → T002 → `scripts/prompt-capability.test.mjs`
- E3 → T002 → `scripts/prompt-capability.test.mjs`
- E4 → T002 → `scripts/prompt-capability.test.mjs`
- E6 → T003 → `scripts/prompt-capability-guide.test.mjs`
- E7 → T003 → `scripts/prompt-capability-guide.test.mjs`
- E8 → T003 → `scripts/prompt-capability-guide.test.mjs`
- E9 → T003 → `scripts/prompt-capability-guide.test.mjs`
- E10 → T003 → `scripts/prompt-capability-guide.test.mjs`
- E11 → T004 → `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`
- E12 → T004 → `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`
- E13 → T004 → `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`
- E14 → T004 → `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`
- E15 → T004 → `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`
- E16 → T005 → `apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts`
- E18 → T005 → `apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts`
- E19 → T006 → `scripts/prompt-capability-unchanged.test.mjs`
- E20 → T006 → `scripts/prompt-capability-unchanged.test.mjs`
- E21 → T006 → `scripts/prompt-capability-unchanged.test.mjs`

The titles the two held-out rows stand for, so the mapping is a test and not a path:

1. E5 (idempotency, a repeated evaluation of the pure module): calling `readPromptCapability` twice
   over the same observation answers deep-equal state words, the module writes nothing into the
   observation object it is handed, and its committed text is scanned for DOM, page-global,
   `navigator`, URL, clock, network and second-record reads with a throw-on-touch host context
   proving none is made; a module that reads a global or a second record reddens naming the token it
   added, and a mutant that keeps a first answer reddens naming the state it repeated.
2. E17 (boundary, the read is taken at the moment of the call and never latched): with a substituted
   capability observation answering `model-downloadable` and then `ready` a surface moves from the
   rendered guidance to its `data-testid="explain"` affordance on the next read, and `ready` then
   `prompt-api-unavailable` moves it back, with no reload and no restart; a mutant that reads once
   at startup, construction or module load and keeps that answer reddens naming the latched word it
   kept and the state it answered.

## Dependency notes

- T001 before T002, T003, T004, T005 and T006: the measurement publishes
  `research/raw/m079-capability-guidance-inputs.json` with the baseline pins — the panel counts and
  budget, the seven surfaces' call sites and absent behaviours, the four held-out source pins, the
  recordings row count and the sources the guide may cite — and lands the shared pure readers of
  `scripts/capability-guidance-readers.mjs` every later suite imports.
- T002 before T003, T004, T005 and T006: T002 lands `src/panel/prompt-capability.ts`, the one
  closed seven-state module the guide, the component, the service and every proof read.
- T003 before T004, T005 and T006: T003 lands the cited guide data file and
  `PromptCapabilityGuidanceComponent` the seven surfaces mount; none of the surfaces can render
  guidance before it exists.
- T004 before T005: T004 lands the capability read in `ExtensionPromptService` and the absent
  behaviour on the seven surfaces, so T005's ready and mid-session proofs have the shipped
  implementation to drive.
- T005 before T006: T006 measures the bundle the landed guidance and surfaces produce, after the
  last product change in this milestone.
- T006 before T007: the census cites the suites T002-T006 landed and pins their declaration counts;
  a census written earlier would cite lines the SC5 task moves.
- T007 before T008: T008 lands the census record's row in `scripts/recordings.json` and proves the
  manifest, which it can only do once the record exists.
- T008 before T009: the recordings row moves the row count the fixture records measure, and the
  census row must be in place before any record that counts rows is re-derived.
- T009 before T010: T009 edits the two fixture suites and re-derives their records; the M044
  gate-shape record enumerates every suite's declaration counts and cited lines, so re-deriving it
  before those edits would pin stale numbers.
- T010 before T011 and T012: T011's tutor map resolves citations into the M044 record and T012's
  story fixture records measure the bytes of the re-derived shape records, so the M044 and M059
  records must be current first.
- T011 before T012: T011 re-derives the M055 map and the M076 record before the story fixture
  records are measured at this head.
- T012 before T013: `research/raw/m056-gate-stability.json` records the gate stages that read the
  shape and fixture records and the tree at this head; T013 re-derives the stability record after
  T012's fixture re-derivation and runs the project verify last.

## Log

- pending — sliced by the planner at M079's plan gate
