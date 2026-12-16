# PLAN — M077 storybook-story-explain

Milestone: M077 — storybook-story-explain · Branch: gsd-path/M077 · Baseline: `main` at the binding commit

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

## Measured at this head before a task was sliced

- M075 and M076 are shipped and the story index answer carries each story as only `{ id, title }`,
  with no args, no argTypes and no variants anywhere (INTENT C1, C2).
  `extension/storybook-index.js:147-169` reduces every index entry to those two fields and `:198-207`
  builds the six-field answer; `extension/story-gap.js` is M076's pure join. The recorded fixture
  index is `research/raw/m075-storybook-preview.json`, `fixture.storyIndex`, and it holds three
  entries: `storybook-fixture--default` and `storybook-fixture--labeled` sharing the title
  `Storybook Fixture — café <b>bold</b>`, and `example--default` titled `storybook-fixture--labeled`.
  The derived component names by M076's key rule are `storybook-fixture` and `example`; the text
  after the first `--` is `default`, `labeled` and `default`. No Storybook application, package,
  configuration or `.stories.*` file exists: `grep -ic storybook package.json package-lock.json`
  prints `package.json:0` and `package-lock.json:0`, `research/raw/m076-story-gap-inputs.json`
  `measured.storyFiles` is 0, and M078 `ds-story-variants` adds the repository's Storybook
  (`.project/ROADMAP.md:2646-2659`). Nothing is installed and no `.stories.*` file, addon or
  Storybook dependency is added (N8).
- The panel-local Prompt API is the panel's own `ExtensionPromptService` and `globalThis.LanguageModel`
  (INTENT C4). `apps/angular-ai-devtools/src/app/extension-prompt.service.ts:38-44` reads
  `globalThis.LanguageModel`, `:54-77` checks availability, `:89-119` creates a session, prompts and
  destroys it, and `:122-176` expose `explainVersion`, `explainFacts` and `explain`. Each explainer
  calls it only on an explicit click — `apps/angular-ai-devtools/src/app/error-explainer.component.ts:34`
  (`data-testid="explain"`) and `:60-70`, and `apps/angular-ai-devtools/src/app/interop.component.ts`
  (`data-testid="explain"`) and its `explain`. The panel's explainer specs substitute
  `ExtensionPromptService` the way `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:247-253`
  does. The pure view module sits outside the `src/app/panel-*.ts` copy-surface glob, the precedent
  being `src/panel/error-explainer-view.ts`, which `apps/angular-ai-devtools/src/app/error-explainer.component.ts:8`
  imports.
- One new lazy panel route `story-explain` with its own component (the pattern of the lazy `interop`
  route) pays what a route pays (INTENT C6). `apps/angular-ai-devtools/src/app/app.routes.ts:18-112`
  declares the 40 `PANEL_SURFACES` names and `:144-148` spreads them into `appRoutes` through the one
  shared `loadPanelDemo` loader; `apps/angular-ai-devtools/src/app/panel-demo.ts` declares the 40
  `LOADERS` keys. The table writes out nine non-surface route literals, so `orderedPaths` is 49
  (`scripts/panel-copy.test.mjs:987-988` pins `written` 9); `research/raw/m061-surface.json` `counts`
  read `panelSurfaces: 40`, `loaderKeys: 40`, `orderedPaths: 49`, `digestRows: 204`,
  `paneSentences: 0`, `copyRecordSurfaces: 31` and `copyRecordSentencesCompared: 213`, written by
  `scripts/copy-check.test.mjs` under `M061_CAPTURE=1`. `scripts/panel-routes.test.mjs:17-58` pins
  the 40 surface names in order; `apps/angular-ai-devtools/src/app/app.spec.ts:76-124`,
  `apps/angular-ai-devtools/src/app/page-picker.component.spec.ts:420-560` and
  `apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts:687-850` each enumerate the route
  table. Earlier surface records cite `apps/angular-ai-devtools/src/app/app.routes.ts` lines 14-15,
  113, 146 and 147, so the new written route is placed between `image-budget` and the spread and its
  lines are paid for out of the picker note and the spread note, so every cited line keeps its number.
  The route and component land with a pure view module outside the `panel-*.ts` glob, so
  `PANEL_SURFACES` and `LOADERS` stay 40, the written routes move 9 to 10 and `orderedPaths` moves
  49 to 50; `scripts/component-search.test.mjs` pins the `appRoutes` declaration line (113) and the
  `m047..m061` surface records keep their citations.
- The initial-bundle budget is a declared move, not a widened ceiling (INTENT Constraints).
  `apps/angular-ai-devtools/project.json:89-100` sets `build-extension` at 520kb warning and 1mb
  error; `scripts/panel-bundle-budget.test.mjs:110-134` holds `PRE_MILESTONE_INITIAL_KB` 535.44 kB,
  `EXPECTED_INITIAL_BUDGET` 520kb/1mb and `MILESTONE_BUDGET_MOVE` naming M076 with a cumulative
  68.30 kB move and a 603.74 kB ceiling over 535.44 kB; `scripts/image-budget.test.mjs` imports the
  same constant. The new lazy route name sits in the eager route table, so T003 measures the fresh
  build and declares M077's share in the same `MILESTONE_BUDGET_MOVE`.
- The DevTools panel is not drivable and no criterion claims it (INTENT C5, N6).
  `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit and
  `scripts/extension-playwright-limit.test.mjs` enforces it; `apps/angular-ai-devtools/src/app/page-reads.ts:91-92`
  states the panel has no page-request transport; content scripts run in the top frame only with
  `all_frames` pinned absent (`extension/manifest.test.mjs:204-223`, AR-5); the one Storybook global
  is a MAIN-world page property (`research/raw/m075-storybook-preview.json`, `worldSplit`). M077 adds
  no page reading, no content-script change, no manifest entry, no new message type and no second
  Storybook global.
- `npm test` is red at this head for one reason and it is this milestone's: the suites that resolve
  the bound milestone's claim list fail on the missing `research/raw/m077-verdict-claims.json`, so
  T005 writes that census and its record. `npm run check` is red at this head at `gate:fix-record`,
  which reads the task Logs this plan's task files carry. `scripts/recordings.json` carries 34 rows
  at this head.
- The shape records this milestone stales: `research/raw/m044-gate-shapes.json` is written by
  `scripts/gate-integrity.test.mjs` under `M044_CAPTURE=1`; `research/raw/m059-record-shapes.json` is
  written by `scripts/teardown-leak-shapes.test.mjs` under `M059_CAPTURE=1`;
  `research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
  `M055_CAPTURE=1`; and `research/raw/m056-gate-stability.json` is written by
  `scripts/gate-stability-record.test.mjs` under `M056_CAPTURE=1`. All four are re-derived by their
  own armed writers in dependency order in T007 and T008 and never hand-edited.

## Waves

## Wave 1 — T001: Measure the recorded story index and the pins a new lazy route touches

Goal: One armed node suite reads the recorded M075 story index (`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`), derives each of the three entries' component name (the leading segment before the first `--`, the whole `id` where none), variant name (the remainder after the first `--` or `no-variant-in-id`) and variant rows and count per derived component (2, 2 and 1), records the named absence of declared args `no-declared-args`, re-measures the current panel surface, loader, written-route, ordered-path, digest-row, copy-record and budget counts and that no story-explain code exists at this head, and publishes the measured facts in `research/raw/m077-story-explain-inputs.json` through its own armed writer — with no product source touched and its own row landed in `scripts/recordings.json`.
Review depth: full

## Wave 2 — T002: Publish the pure story-explain join that answers one story's fields or a named absence

Goal: `extension/story-explain.js` publishes one pure join over the two inputs it is handed — M075's story index answer and one story id — answering exactly the seven fields `state`, `story`, `variants`, `variantCount`, `argsAbsence`, `reason` and `observed`: in `explained` the matched entry's `id` and `title` verbatim, the derived component and variant names, the variants the index's own entries carry for that derived component in the index's own order with their count, and the named args absence `no-declared-args`; and each input absence with its own word and null fields; `scripts/story-explain.test.mjs` holds it over the recorded fixture index and the zero, one and multiple variant cases, including the exact-code-point held-out edge E2.
Review depth: full

## Wave 3 — T003: Render the explanation on one lazy panel route, move every pin and declare the budget move

Goal: One lazy panel route `story-explain` with its own component (the pattern of the lazy `interop` route) and a pure view module outside the `panel-*.ts` copy-surface glob renders the join's answer verbatim — the state word, the story's id, title, derived component and derived variant name or `no-variant-in-id`, every variant row in the index's own order, the variant count and `no-declared-args` — with each input absence as its own word and no story field, no variant row, no count and no remedy, suggested story, scaffolded file, template, cause or command; its sample explanation is the shipped join's own answer over the recorded M075 fixture index re-derived node-side by its own spec; on one explicit `data-testid="explain"` request it hands the panel-local `ExtensionPromptService` exactly the short fact list shaped from the answer's own fields, makes no call on load, and with no panel `LanguageModel` states the capability absence and invents no answer; the route enumerations gain `story-explain`, `research/raw/m061-surface.json` moves to 40 surfaces, 40 loader keys and 50 ordered paths, and `MILESTONE_BUDGET_MOVE` declares M077's measured share.
Review depth: full

## Wave 4 — T004: Add the mutants that prove each criterion's check bites

Goal: `scripts/story-explain-mutants.test.mjs` proves each criterion's stated mutant reddens by name against in-memory copies of the join, the view and the recorded inputs — a dropped field or row or a coerced, normalised or invented value; an empty list, empty object, zero count or invented arg in place of `no-declared-args`; a hardcoded variant count including the index total 3 for every story; a remedy, suggested story, generated file, template, cause or command added to a line, an absence rendered as an empty explanation or count 0; and a prompt call made without an explicit request, a value outside the fact list, a page or record value, or a rendered answer when no call was made — and scans the join's and view's committed text for DOM, page-global, URL, clock, network and record reads, refusing an empty search space and reddening on a mutant that adds one.
Review depth: full

## Wave 5 — T005: Write this milestone's verdict-claims census and its record

Goal: `scripts/m077-verdict-claims.test.mjs` rules one claim per criterion this intent declares (SC1-SC5), quotes each criterion character for character with its character count, carries one edge claim per edge E1-E20 from the intent's own five-column table with the detail cell verbatim (the dismissed concurrency edge E16 included), resolves each edge to the suite this plan's `## Held-out checks` assigns, re-opens every citation on every run, pins each cited suite's declaration count, and writes `research/raw/m077-verdict-claims.json` only under `M077_CAPTURE=1` — the record the bound-milestone claim suites are red for at this head.
Review depth: full

## Wave 6 — T006: Land this milestone's recordings-manifest row and prove the manifest

Goal: `scripts/recordings.json` carries the row for the milestone's verdict-claims record beside T001's row, naming the census suite and the arm that record's own `capture.command` states, `scripts/recordings-manifest.test.mjs` is green on all four sides, and the suites that pin that file are re-run green with no earlier row dropped, no expected count loosened and no record re-derived in this task.
Review depth: full

## Wave 7 — T007: Re-derive the shape records this milestone's suites and records stale

Goal: The three records this milestone moved are re-derived at this head by their own armed commands in dependency order — `research/raw/m044-gate-shapes.json` first, then `research/raw/m059-record-shapes.json` because it cites lines of the M044 record, and `research/raw/m055-record-shapes.json` because it maps every record on disk — each byte-stable on a second armed run, with the new suites and records counted and no record hand-edited.
Review depth: full

## Wave 8 — T008: Re-derive the stability record and run the project verify

Goal: After this task's Log is written, `research/raw/m056-gate-stability.json` is re-derived at this head by `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` with a second armed run moving no byte, and the project verify exits 0 at the head where every record it reads is current — with `research/raw/m077-verdict-claims.json` declared beside it because the verify's first leg opens that path, and with the tracked panel entry restored after the rebuild.
Review depth: full

## Surface contract

### panel — T003

Criteria: SC4, SC5

Entry: the panel route a person opens at `#/story-explain` — the tenth written lazy route in `apps/angular-ai-devtools/src/app/app.routes.ts` (the pattern of the lazy `interop` route), installing its own component `apps/angular-ai-devtools/src/app/story-explain.component.ts` through its own `loadComponent` and rendering the pure view module `src/panel/story-explain-view.ts` over the shipped join's own answer `extension/story-explain.js`; `PANEL_SURFACES` and `LOADERS` stay 40 and the ordered-path count moves 49 to 50. The DevTools panel is not driven and no step here claims it.

States: explained — the answer's state word, the story's own `id` and `title` verbatim, the derived component name, the derived variant name or `no-variant-in-id`, every variant row in the index's own order, the variant count and the named args absence `no-declared-args`, each line one label from the surface's own label table joined to a value the answer carries and no remedy, suggested story, scaffolded or generated file, template, cause or command; story-not-in-index — a readable index with no entry whose id equals the requested id exactly (including zero stories, a missing or non-string id, an id equal only to a title or differing only in case) prints the state word and reason `story-not-in-index` with no story field, no variant row and no count, never an empty explanation; storybook-absent — a M075 `storybook-absent` answer prints that state word and `no-storybook-preview-global` with null fields; index-unreadable — a M075 `index-unreadable` answer or no readable M075 answer prints `index-unreadable` with `story-index-unreadable` or `reading-not-taken` and never the other absence's word; on-request — one explicit `data-testid="explain"` affordance hands the panel's own `ExtensionPromptService` exactly the short fact list shaped from the answer's own fields, with no page data, no record and no user data beyond it, and renders the answer when one arrives; no-language-model — with no `LanguageModel` in the panel no call is made, the capability absence is stated and no answer is invented, and an absence-state answer offers no request and makes no call.

Walkthrough:
1. Build the extension and run `npx nx run angular-ai-devtools:test`. Read the `story-explain` route in `apps/angular-ai-devtools/src/app/app.spec.ts` and the route table in `apps/angular-ai-devtools/src/app/app.routes.ts`: the route is lazy through its own component, sits between `image-budget` and the spread, and is not an entry of `PANEL_SURFACES`.
2. Read the component and the pure view module beside `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`: the sample explanation is the shipped join's own answer over `research/raw/m075-storybook-preview.json`'s `fixture.storyIndex`, re-derived node-side on every run, carrying `storybook-fixture--default` with variant count 2, the two variant rows in the index's own order and `no-declared-args`.
3. Delete one variant row from the index in an in-memory copy of the recorded fixture: the component spec reddens naming the variant or the count it dropped.
4. Replace `no-declared-args` with an empty variant list or a count 0 in an in-memory copy of the answer: the surface suite reddens naming the absence it replaced.
5. Drive the component with `ExtensionPromptService` substituted: no call lands on render, one click on `data-testid="explain"` calls `explainFacts` with exactly the shaped fact list, and with the substituted service unavailable no call is made and no answer is rendered.
6. Read `scripts/panel-copy.test.mjs` and `scripts/copy-check.test.mjs`: the surface census `research/raw/m061-surface.json` reads 40 panel surfaces, 40 loader keys and 50 ordered paths, with the 204 digest rows and the copy-record counts unchanged.

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T002 | AC2 |
| SC2 | T002 | AC3 |
| SC3 | T002 | AC4 |
| SC4 | T003 | AC2 |
| SC5 | T003 | AC5 |

Each criterion has one owner and no other task claims it. T002 owns SC1, SC2 and SC3 because it lands the pure join that answers every field the index carries and every value derived from its text, names the args absence `no-declared-args` and reads the variants and their count from the index's own entries; its own acceptance states the panel surface's part held by T003's specs. T003 owns SC4 and SC5 because it lands the lazy panel route with its own component and pure view module, the absence states and the explicit panel-local Prompt API request over the shaped fact list. T001 measures without owning, T004 lands the mutants that prove each criterion's check bites, and T005, T006, T007 and T008 change no criterion's truth.

## Held-out checks

| Edge | Task | Test |
| --- | --- | --- |
| E2 | T002 | scripts/story-explain.test.mjs |
| E15 | T003 | apps/angular-ai-devtools/src/app/story-explain.component.spec.ts |
| E17 | T003 | apps/angular-ai-devtools/src/app/story-explain.component.spec.ts |

The seventeen edges the intent does not hold out are proved by the suite of the task that owns their criterion, and each is stated in that task's acceptance criteria. The bullet form below is the mapping `scripts/verdict-claims-intent.mjs` reads for those seventeen, one row per edge, naming the task that owns its criterion and the suite its Verify runs:

- E1 → T002 → `scripts/story-explain.test.mjs`
- E3 → T002 → `scripts/story-explain.test.mjs`
- E4 → T002 → `scripts/story-explain.test.mjs`
- E5 → T002 → `scripts/story-explain.test.mjs`
- E6 → T002 → `scripts/story-explain.test.mjs`
- E7 → T002 → `scripts/story-explain.test.mjs`
- E8 → T002 → `scripts/story-explain.test.mjs`
- E9 → T002 → `scripts/story-explain.test.mjs`
- E10 → T002 → `scripts/story-explain.test.mjs`
- E11 → T003 → `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`
- E12 → T003 → `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`
- E13 → T003 → `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`
- E14 → T003 → `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`
- E16 → T003 → `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`
- E18 → T003 → `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`
- E19 → T003 → `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`
- E20 → T003 → `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`

The titles the three held-out rows stand for, so the mapping is a test and not a path:

1. E2 (encoding, exact code points of ids, titles, derived names and variant rows): the join carries and the surface renders every id, title, derived component name, derived variant name and variant row as the exact code points the index carries — the fixture's two shared markup-bearing titles, the odd title equal to another entry's id, non-ASCII characters and a combining code point stay verbatim, with no trimming, case-folding, Unicode normalisation, HTML interpretation or numeric coercion.
2. E15 (idempotency): running the join twice over the same story index answer and story id answers deep-equal values — the same state, the same story fields, the same variant rows in the same order, the same variant count, the same args absence word and the same reason — and the join writes nothing into either input, so a second run over unchanged inputs is deep-equal to the first.
3. E17 (boundary, the join and the view against every source they must not read): the join reads only the two inputs it is handed — no DOM access, no page global, no URL pattern, no clock, no network call and no third record — and the view module and the surface read no page, record or global; a mutant adding a DOM, URL, network or global read reddens naming the token it added.

## Dependency notes

- T001 before T002, T003 and T004: the measurement publishes `research/raw/m077-story-explain-inputs.json`, which carries the recorded story index entries verbatim beside their derived component and variant names and the measured pins. T002's join suite, T003's component spec and T004's mutants each read that record, and a reviewer sees the same record named literally in all four diffs.
- T002 before T003: the component and the pure view module render the answer T002's join defines and the sample explanation is that join's own answer, evaluated from its committed text by the component spec. A reviewer sees T003's spec name `extension/story-explain.js` and run it.
- T002 and T003 before T004: the mutants edit in-memory copies of the join, the view, the component and the recorded inputs, and the purity scanner holds the join and the view to reading only their own inputs. None of those files exists before its task.
- T003 and T004 before T005: the census cites the suites and their test titles that prove each criterion and each edge, and pins each cited suite's declaration count; a census written earlier would cite test lines that T004 moves.
- T005 before T006: T006 lands the census record's row in `scripts/recordings.json` and proves the manifest, which it can only do once the record exists — a row for a record no suite writes would redden the manifest naming the row.
- T006 before T007: `research/raw/m044-gate-shapes.json` enumerates the suites, `research/raw/m059-record-shapes.json` counts the records and the extension modules, and `research/raw/m055-record-shapes.json` maps every record on disk; all three move again when T006 adds a row, so re-deriving them before the manifest row lands would pin stale numbers. T007 re-derives the M044 record first, the M059 record after it because it cites lines of the M044 record, and the M055 map after both, each byte-stable on a second armed run.
- T007 before T008: `research/raw/m056-gate-stability.json` records the gate stages that read the three shape records; re-deriving it before they are current would pin stale counts. T008 writes its Log first, re-derives the stability record after every suite-changing task, and runs the project verify last.

## Log

- pending — sliced by the planner at M077's plan gate
