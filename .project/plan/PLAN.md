# PLAN — M075 storybook-story-index

Milestone: M075 — storybook-story-index · Branch: gsd-path/M075 · Baseline: `main` at the binding commit `79d522c6`

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

Measured at this head before a task was sliced, and cited by the task that acts on it:

- No Storybook application, package or configuration exists in this repository, so "a Storybook page"
  is a fixture page this milestone serves itself (INTENT C1). `grep -ic storybook package.json
  package-lock.json` prints `package.json:0` and `package-lock.json:0`, `ls node_modules | grep -i
  storybook` prints nothing, and `git grep -in storybook -- apps extension scripts spikes` exits 1.
  `research/04-ecosystem.md:107-108` is the one documented source: the preview frame carries
  `window.__STORYBOOK_PREVIEW__` (assigned in `PreviewWeb.tsx:19`), `__STORYBOOK_STORY_STORE__` is a
  proxy over `__STORYBOOK_PREVIEW__.storyStore`, and `currentSelection` sits at `:108`. Nothing is
  installed and no addon, decorator or page-side export is added (N5).
- The global is a MAIN-world page property and the content scripts run in the top frame only, so the
  read is a MAIN-world content script bridged by a window event into the isolated relay
  (INTENT C2). `extension/manifest.json:18-52` declares three content scripts: the ISOLATED
  `observer-filter.js`, `relay.js` at `document_idle`; the MAIN `outlet-state.js`, `agent-main.js`,
  `guard-phase.js` at `document_idle`; and the ISOLATED `observer-filter.js`, `overlay-geometry.js`,
  `overlay.js` at `document_start` — no declaration carries `all_frames` and
  `extension/manifest.test.mjs:204-218` pins it absent ("no declaration may set all_frames (AR-5:
  one frame)"). `extension/agent-main.js:49-51` reads its page global through `globalThis` in the
  MAIN world; `extension/relay.js:35-40` latches a window `CustomEvent` payload and sends it by
  `chrome.runtime.sendMessage`; `extension/relay.js:66-85` answers the replay request from the latch;
  `extension/background.js:12-19` re-broadcasts the `RELAYED_TYPES` set with the sender's tab id and
  `extension/background.js:42-47` refuses `angular-ai:state-request` without a number.
- The panel surface is the shape every one of the 38 existing surfaces has (INTENT C5).
  `apps/angular-ai-devtools/src/app/app.routes.ts:20-112` declares the 38 `PANEL_SURFACES` names and
  `:144-148` spreads them into `appRoutes` through the one shared `loadPanelDemo` loader;
  `apps/angular-ai-devtools/src/app/panel-demo.ts:35-77` declares the 38 `LOADERS` keys and `:79`
  the `FACTS` map; `scripts/panel-routes.test.mjs:17-56` pins every surface name and its position;
  `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` re-derives a sample fact by running the
  shipped join over its recorded fixture; `apps/angular-ai-devtools/src/app/panel-head-state.ts`
  is the newest pane and states the no-runtime-imports rule at its own header (`:88-92`).
- Adding one surface moves five counts and four suites, and the last nine milestones each paid for
  it: `research/raw/m061-surface.json` is the surface census written by
  `scripts/copy-check.test.mjs` under `M061_CAPTURE=1` (`scripts/recordings.json:137-141`), and it
  pins 38 surfaces, 38 loader keys, 47 ordered paths and 204 digest rows (`:18`, `:751`, `:779`);
  `scripts/panel-copy.test.mjs:56` holds the same record; `scripts/copy-check.test.mjs:754` names it
  in `LATER_COPY_RECORDS`; `apps/angular-ai-devtools/src/app/app.spec.ts`, `page-picker.component.spec.ts`
  and `chat-entry.component.spec.ts` each enumerate the surface list and the lazy route paths; and
  `scripts/component-search.test.mjs` re-reads the `appRoutes` declaration line in
  `apps/angular-ai-devtools/src/app/app.routes.ts`. A new surface declares a label table and no
  sentence, so the copy digest and the sentence counts do not move — as M068's `head-state` paid for
  its lines out of the note above it and moved only the three list counts.
- The DevTools panel is not drivable and no criterion claims it (INTENT C3).
  `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit once, enforced
  by `scripts/extension-playwright-limit.test.mjs`, which scans every file of
  `apps/angular-ai-devtools-extension-e2e/` for `chrome.devtools` and `devtools://`;
  `apps/angular-ai-devtools/src/app/page-reads.ts:91-92` states that the panel has no page-request
  transport. The page reading is therefore proved at the extension surface in an ordinary
  `http://127.0.0.1` tab with the extension loaded, the way M074's `extension.spec.ts` proved the
  relay path.
- `npm test` is red at this head for one reason and it is this milestone's:
  `scripts/overlay-verdict-claims.test.mjs` and `scripts/guard-verdict-claims.test.mjs` resolve the
  bound milestone's claim list and fail on the missing `research/raw/m075-verdict-claims.json`, so
  T007 writes that census and its record. `npm run check` is red at this head too, at
  `gate:fix-record`, which examined 0 claim(s) in 0 task log(s) of `.project/tasks`; this plan's task
  files and their landing Log lines are the fix.
- The shape records this milestone stales: `research/raw/m044-gate-shapes.json` is written by
  `scripts/gate-integrity.test.mjs` under `M044_CAPTURE=1` and enumerates every suite on disk (168
  `scripts/*.test.mjs` measured at this head), `research/raw/m059-record-shapes.json` is written by
  `scripts/teardown-leak-shapes.test.mjs` under `M059_CAPTURE=1` and counts the suites and the
  `research/raw/` records (182 records measured at this head), and
  `research/raw/m056-gate-stability.json` is written by `scripts/gate-stability-record.test.mjs`
  under `M056_CAPTURE=1` and records the gate stages that read both. All three are re-derived by
  their own armed writers in T008 and T009, in that order, and never hand-edited (N3).
  `scripts/recordings.json` carries 30 rows at this head.
- The extension id is a function of the checkout path and is read from the service worker's URL on
  every run, never written as a literal; the profile is a throwaway directory under the ignored
  `tmp/` root owned by M074's helpers `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts`
  and `profile-guard.ts`. The new spec launches nothing itself: it calls the one guarded helper.

## Waves

## Wave 1 — T001: Measure what a page carrying the Storybook global and the loaded extension show at this head

Goal: One armed Playwright run serves a fixture page over `http://127.0.0.1` whose main frame carries `window.__STORYBOOK_PREVIEW__` and an index of the documented shape, measures through `chrome.scripting.executeScript` that the global is visible in the `MAIN` world and invisible in the `ISOLATED` world, records what the existing relay answers on that tab, records that no `angular-ai:storybook-index` message arrives at this head (a measured absence, waited on with a deadline), and publishes the fixture page's index verbatim in `research/raw/m075-storybook-preview.json` through its own armed writer — with no product source touched.
Review depth: full

## Wave 2 — T002: Publish the pure join that answers the story index or names the absence; T003: Render the story index on one panel surface and move every pin with it

Goal: `extension/storybook-index.js` answers one object with exactly six keys over a reading of the page's global — the index's own stories in the index's own order, the count the index itself states, the named source, or one of two named absences — with its `node:test` suite over the recorded fixture and the zero, one, two and three story indexes (T002); then one lazy panel surface `story-index` renders that answer, its route, loader key, sample fact, ordered path pin and the surface census move in the same landing, and the pane renders the absence's own reason word verbatim with no row, no count and no remedy (T003).
Review depth: full

## Wave 3 — T004: Read the documented global in the page's MAIN world and bridge the answer through the relay to the background

Goal: A MAIN-world content script reads `window.__STORYBOOK_PREVIEW__` from the page's own main frame with no page-side instrumentation, observing the global with a deadline rather than a fixed sleep, applies the join and announces the answer as one window `CustomEvent`; the isolated relay forwards that payload verbatim; the background re-broadcasts it with the sender's tab id; `extension/manifest.json` gains the two files in its existing `world: "MAIN"` declaration with no `all_frames`; and the suite proves the read is idempotent and writes nothing into the page, that a global assigned after the content script starts is still read, that a page which never assigns one answers the named absence at the deadline, and that ids and titles arrive as the exact code points the index carries.
Review depth: full

## Wave 4 — T005: Add the mutants that prove each criterion's check bites; T006: Prove the extension reading in the loaded browser and re-derive the probe record

Goal: The three mutants the intent names redden by name — a count fabricated against the index's own length, an empty list or count 0 standing where the named absence belongs, and a detection that sniffs the URL, fetches an index or reads a second global — with the scanner that holds the reader to the one documented global and to no URL pattern and no network call (T005); then the loaded-browser run observes the index answer on the fixture tab and the named absence on a page carrying no global and on an `iframe.html?id=` URL without one, and the probe record is re-derived at that head (T006).
Review depth: full

## Wave 5 — T007: Write this milestone's verdict-claims census and its record

Goal: `scripts/m075-verdict-claims.test.mjs` rules one claim per criterion this intent declares, quotes each criterion character for character with its character count, carries one edge claim per edge E1-E13 from the intent's own five-column table with the detail cell verbatim, resolves each edge to the suite this plan's `## Held-out checks` assigns, re-opens every citation on every run, and writes `research/raw/m075-verdict-claims.json` only under `M075_CAPTURE=1` — the record `npm test` is red for at this head.
Review depth: full

## Wave 6 — T008: Land this milestone's recordings-manifest row and prove the manifest

Goal: `scripts/recordings.json` carries the row for the milestone's verdict-claims record, naming the census suite and the arm that record's own `capture.command` states, `scripts/recordings-manifest.test.mjs` is green on all four sides, and the suites that pin that file are re-run green with no earlier row dropped, no expected count loosened and no record re-derived in this task.
Review depth: full

## Wave 7 — T009: Re-derive the two shape records this milestone's suites and files stale

Goal: The two records this milestone moved are re-derived at this head by their own armed commands in dependency order — `research/raw/m044-gate-shapes.json` first, then `research/raw/m059-record-shapes.json` because it cites lines of the M044 record — each byte-stable on a second armed run, with the four new suites and the two new records counted and neither record hand-edited.
Review depth: full

## Wave 8 — T010: Re-derive the stability record and run the project verify

Goal: After this task's Log is written, `research/raw/m056-gate-stability.json` is re-derived at this head by `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` with a second armed run moving no byte, and the project verify exits 0 at the head where every record it reads is current — with `research/raw/m075-verdict-claims.json` declared beside it because the verify's first leg opens that path, and with the tracked panel entry restored after the rebuild.
Review depth: full

## Wave 9 — T011: Repair the budget move, the held-out row mutant and the stale m054/m052 citations

Goal: The panel budget moves by a declared `MILESTONE_BUDGET_MOVE` for M075's 14-B `story-index` route name with its measured byte cost stated and no silent raise; the outlet verdict-claims row-delete mutant anchors on the real `## Held-out checks` heading so deleting a mapping row reddens naming the edge; and `research/raw/m054-style-read.json` and `research/raw/m052-webmcp-api.json` are re-derived through a deterministic writer at this head, with every citation reading the line it quotes and both record suites and their readers green.
Review depth: full

## Wave 10 — T012: Re-derive the shape records the repairs stale

Goal: `research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json` and `research/raw/m055-record-shapes.json` are re-derived at this head by their own armed writers in dependency order, each byte-stable on a second armed run, with an armed second run moving no byte and every reader green; no record is hand-edited.
Review depth: full

## Surface contract

### panel — T003

Criteria: SC2

Entry: the panel route a person opens at `#/story-index` — a route `PANEL_SURFACES` declares in `apps/angular-ai-devtools/src/app/app.routes.ts` and the shared loader in `apps/angular-ai-devtools/src/app/panel-demo.ts` installs, rendering `apps/angular-ai-devtools/src/app/panel-story-index.ts`. The page reading that feeds it is the extension's own answer; the DevTools panel is not driven and no step here claims it.

States: index — the answer carries the join's stories in the index's own order, each row printing the story's own id and title as the index carried them, with the named source `window.__STORYBOOK_PREVIEW__` and the count the index itself states, and no count, id or title the index did not carry; empty-index — an index carrying zero stories answers the index answer with count 0 and no story rows, never the non-Storybook absence; storybook-absent — a page whose main frame carries no `window.__STORYBOOK_PREVIEW__` answers one named reason word rendered verbatim with no story row, no count and no remedy; index-unreadable — a page whose global exists but carries no readable story index answers its own named reason word, never the non-Storybook word and never an empty list.

Walkthrough:
1. Build the extension and run `npx nx run angular-ai-devtools:test`. Read the `story-index` route in `apps/angular-ai-devtools/src/app/app.spec.ts` and the surface's row in `scripts/panel-routes.test.mjs`: the route is lazy through the shared loader and its `data.surface` is `story-index`.
2. Read the demo fact in `apps/angular-ai-devtools/src/app/panel-demo.ts` beside `panel-demo.spec.ts`: the fact is the shipped join's own answer over `research/raw/m075-storybook-preview.json`, re-derived on every run, and the count it renders is the index's own length.
3. Delete one id from the index in an in-memory copy of the recorded fixture: `panel-demo.spec.ts` reddens naming the count it reported against the index's own length.
4. Replace the absence word with an empty story list in an in-memory copy of the pane's answer: the surface suite reddens naming the absence it replaced.
5. Read `scripts/panel-copy.test.mjs` and `scripts/copy-check.test.mjs`: the surface census `research/raw/m061-surface.json` names the new pane and its counts are 39 surfaces, 39 loader keys and 48 ordered paths, with no sentence added to the copy digest.

### extension — T004

Criteria: SC1

Entry: `npx nx run angular-ai-devtools:build-extension` followed by `npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, which launches the built extension in a headed persistent context over bundled Chromium and serves the fixture page from a plain Node `http` server bound to `127.0.0.1` — the extension as a browser loads it, never the dev server at `http://localhost:4200`.

States: index — the fixture page whose main frame carries `window.__STORYBOOK_PREVIEW__` yields its story index through the extension: the MAIN-world content script reads the global with no page-side instrumentation, the isolated relay carries the answer to the background, and the background re-broadcasts it with the sender's tab id carrying the named source and the count the index itself states; absent — a page whose main frame carries no `window.__STORYBOOK_PREVIEW__`, including a fixture without it and an `iframe.html?id=` URL without it, answers one named reason word and never an empty story list; unreadable — a page whose global exists but carries no readable story index answers its own named reason word; top-frame — the content scripts carry no `all_frames` key, so a page whose main frame carries no global is not read from a child frame and no state claims a reading inside a Storybook manager page's preview iframe.

Walkthrough:
1. Run `npx nx run angular-ai-devtools:build-extension` and `node --test scripts/storybook-reader.test.mjs`. Observe the reader read the documented global, announce one `angular-ai:storybook-index` CustomEvent and answer the named absence for a page that never assigns the global.
2. Run the Playwright spec twice — armed and unarmed. Observe the index answer carrying the fixture's own stories in order, its own count and the named source, and `research/raw/m075-storybook-preview.json` unchanged on the unarmed run.
3. Serve a page with no global, and a page at `iframe.html?id=example--default` with no global: each answers the one named absence word on the extension reading, and neither answers an empty story list.
4. Serve a page whose `window.__STORYBOOK_PREVIEW__` carries no readable index: the reading names the index-unreadable absence rather than the non-Storybook word.
5. Read `extension/manifest.json`: the two new scripts sit in the existing `world: "MAIN"` declaration and no declaration carries `all_frames`; `node --test extension/manifest.test.mjs` is green with that pin unchanged.

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T004 | AC2 |
| SC2 | T003 | AC2 |
| SC3 | T005 | AC2 |

Each criterion has one owner and no other task claims it. T004 owns SC1 because it lands the MAIN-world read, the relay bridge and the background re-broadcast that make "a page whose main frame carries `window.__STORYBOOK_PREVIEW__` yields its story index through the extension" true, and its own acceptance states the panel surface's part held by `panel-demo.spec.ts`. T003 owns SC2 because it lands the one panel surface and the absence rendering the criterion names. T005 owns SC3 because the detection-key boundary is proved by the scanner and the three mutants it lands. T001 measures without owning, T002 lands the pure join that both owners' suites run, and T006, T007, T008 and T009 change no criterion's truth.

## Held-out checks

| Edge | Task | Test |
| --- | --- | --- |
| E5 | T004 | scripts/storybook-reader.test.mjs |
| E6 | T004 | scripts/storybook-reader.test.mjs |
| E7 | T004 | scripts/storybook-reader.test.mjs |
| E12 | T005 | scripts/storybook-mutants.test.mjs |

The nine edges the intent does not hold out are proved by the suite of the task that owns their criterion, and each is stated in that task's acceptance criteria. The bullet form below is the mapping `scripts/verdict-claims-intent.mjs` reads for those nine, one row per edge, naming the task that holds it and the suite its Verify runs:

- E1 → T004 → `scripts/storybook-reader.test.mjs`
- E2 → T004 → `scripts/storybook-reader.test.mjs`
- E3 → T004 → `scripts/storybook-reader.test.mjs`
- E4 → T004 → `scripts/storybook-reader.test.mjs`
- E8 → T003 → `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
- E9 → T003 → `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
- E10 → T003 → `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
- E11 → T005 → `scripts/storybook-mutants.test.mjs`
- E13 → T005 → `scripts/storybook-mutants.test.mjs`

The titles the four held-out rows stand for, so the mapping is a test and not a path:

1. E5 (encoding, exact code points): the reader carries and the join renders an id such as `example--default` and a title carrying non-ASCII and markup characters verbatim, with no trim, no case fold, no Unicode normalisation and no HTML interpretation.
2. E6 (idempotency): reading the same page twice answers a value deep-equal to the first — the same count, the same order, the same named source — and the reader writes nothing into the page.
3. E7 (concurrency): a page that assigns `window.__STORYBOOK_PREVIEW__` after the content script starts is still read, observed through a window observer under a deadline and never a fixed sleep, and a page that never assigns it answers the named absence at the deadline.
4. E12 (boundary, the global against every URL-shaped signal): no `iframe.html`, `index.json`, `stories.json` or `/mcp` match and no HTTP fetch anywhere in the join, the reader or the relay path, and a mutant that adds a URL check or an index fetch reddens naming the global it bypassed.

## Dependency notes

- T001 before T002, T003 and T004: the measurement publishes `research/raw/m075-storybook-preview.json`, which carries the fixture page's index verbatim and the measured MAIN-versus-ISOLATED visibility, the recorded absent message and the manifest's own declarations. T002's join suite, T003's demo fact and T004's reader suite each read that record, and T006 re-derives it. A reviewer sees the same record named literally in all four diffs.
- T002 before T003: the panel's display module renders the answer T002's join defines and the demo fact is that join's own answer, evaluated from its committed text by `panel-demo.spec.ts`. A reviewer sees T003's spec name `extension/storybook-index.js` and run it.
- T002 before T004: the MAIN-world reader applies the join T002 publishes; the reader's suite runs both files from their committed text. A reviewer sees T004's suite read `extension/storybook-index.js`.
- T003 and T004 before T005: the mutants edit in-memory copies of the join, the reader, the relay, the background and the pane, and the scanner holds the reader and the join to the one documented global. None of those files exists before their task.
- T004 before T006: the loaded-browser proof observes the message T004's reader dispatches and the relay forwards; before T004 the same observation is the measured absence T001 recorded.
- T005 and T006 before T007: the census cites the mutants and the proof tests that prove each criterion and each edge, and pins each cited suite's declaration count; a census written earlier would cite test lines that T005 and T006 move.
- T007 before T008: T008 lands the census record's row in `scripts/recordings.json` and proves the manifest, which it can only do once the record exists — a row for a record no suite writes would redden the manifest naming the row.
- T008 before T009: `research/raw/m044-gate-shapes.json` enumerates the suites and `research/raw/m059-record-shapes.json` counts the records, and both counts move again when T008 adds a row; re-deriving them before the manifest row lands would pin stale numbers. T009 re-derives the M044 record first and the M059 record after it, because the M059 record cites lines of the M044 record.
- T009 before T010: `research/raw/m056-gate-stability.json` records the gate stages that read both shape records; re-deriving it before they are current would pin stale counts. T010 writes its Log first, re-derives the stability record after every suite-changing task, and runs the project verify last (N7).
- T009 and T010 were repaired by T011 and T012 before T010 was re-run: T011's suite edits and the m054/m052 re-derivation move the suite-diff and record-shape counts T012 re-derives, so T012 depends on T011 and runs after it; T010's stability record reads both shape records and its project verify reads every fixed suite, so both T011 and T012 land before T010.

## Log

- pending — sliced by the planner at M075's plan gate
