# Decision synthesis — M075 storybook-story-index

Written at the ship head `683206e5166d97567df0485c42b3abb68df5da6a` from evidence
in the tree. This milestone ran no separate research phase: INTENT.md's
`## Open questions` states "none for research" and answers the five questions
its own measurement raised in `## Corrections` (C1-C5), so the questions this
synthesis answers are the ones those corrections and the landed tasks' measured
verifies raised. Each is answered here from the record T001 wrote and T006
re-derived (`research/raw/m075-storybook-preview.json`), the census T007 wrote
(`research/raw/m075-verdict-claims.json`), the modules and suites the tasks
landed, the shape records T009/T010/T012 re-derived, and the task and project
verify logs. Every reading below names the record, suite, log or command that
produced it; nothing here is recalled from memory.

## Settled

Five questions were open when the intent was written, and all five are settled
by measurement, not by argument:

1. Does a real Storybook application exist to read at this boundary, and what
   is "a Storybook page" here? Answer: no Storybook application, package or
   configuration exists in this repository at this boundary, so the premise
   that a real Storybook page yields its story index is falsified by
   measurement (INTENT C1). `git grep -n '__STORYBOOK_PREVIEW__' --
   ':!.project'` prints 10 lines in 4 files, all documents
   (`docs/feature-proposals.md` 4, `plans/angular-ai-devtools-program-backlog.md`
   1, `research/04-ecosystem.md` 4,
   `research/spikes/sourcemap-future-scope.md` 1) and zero in `apps/`,
   `extension/`, `scripts/` or `spikes/`; `git grep -n
   '__STORYBOOK_CLIENT_API__'` and `git grep -n 'stories\.json'` each exit 1
   with no output; `git grep -in 'storybook' -- apps extension scripts spikes`
   exits 1 with no output; `grep -ic storybook package.json package-lock.json`
   prints `package.json:0` and `package-lock.json:0`;
   `ls node_modules | grep -i storybook` prints nothing; and
   `.storybook`, `apps/angular-ai-devtools/.storybook` and
   `spikes/ng222-app/.storybook` are all absent. The repository's Storybook
   application is M078 `ds-story-variants` (`.project/ROADMAP.md:2659`), after
   this milestone. The measured source is `research/04-ecosystem.md:107`: the
   preview frame carries `window.__STORYBOOK_PREVIEW__` (assigned in
   `PreviewWeb.tsx:19`), `__STORYBOOK_STORY_STORE__` is a proxy over
   `__STORYBOOK_PREVIEW__.storyStore`, and `currentSelection` sits at `:108`.
   So the Storybook page is a fixture page the milestone's own Playwright spec
   serves over `http://127.0.0.1` (`apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`),
   never `spikes/ng222-app` — the counter fixture is untouched — and its four
   fixture pages are recorded verbatim in
   `research/raw/m075-storybook-preview.json` (8538 bytes, sha256
   `084a27e52cff3b6702249481eabcc3029dabbd885d4369f3de3580b95c3969cd`,
   schema `m075-storybook-preview/v1`, `capture.head`
   `7ee46a2749db7a8fed9473fb6e47dfac78330bc3`): the storybook page at
   `http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--default` (200,
   3 stories: `storybook-fixture--default` and `storybook-fixture--labeled`
   sharing the title `Storybook Fixture — café <b>bold</b>`, and
   `example--default` titled `storybook-fixture--labeled`), the plain page at
   `/plain` (200), the iframe-url page at
   `/iframe.html?id=example--default` (200) and the unreadable page at
   `/iframe.html?id=storybook-fixture--unreadable` (200).
2. Which world carries the global and where do content scripts run? Answer:
   the global lives in the page's MAIN world and the content scripts run in
   the top frame only (INTENT C2). The record's `worldSplit` measured through
   `chrome.scripting.executeScript` with `typeof
   globalThis.__STORYBOOK_PREVIEW__`: on the storybook tab the MAIN world
   answered `object` while the ISOLATED world answered `undefined`; on the
   plain tab both worlds answered `undefined`. `extension/manifest.json`
   declares 3 content-script declarations, `allFramesAbsent: true`, each with
   `allFramesPresent: false`; the existing `world: "MAIN"` declaration now
   carries `outlet-state.js`, `agent-main.js`, `guard-phase.js`,
   `storybook-index.js` and `storybook-preview.js`. `extension/manifest.test.mjs:204-218`
   pins `all_frames` and `match_about_blank` absent ("no declaration may set
   all_frames (AR-5: one frame)") and passes unweakened (E13). The isolated
   relay (`extension/relay.js`) reads no page JS property: it forwards the
   window `CustomEvent` named `angular-ai:storybook-index`, and the background
   (`extension/background.js`) carries that type seventh of seven in
   `RELAYED_TYPES` beside the six shipped types and re-broadcasts it with the
   sender's tab id.
3. Where is the Storybook reading observable, and what does the panel surface
   carry? Answer: the DevTools panel has no page-request transport and is not
   drivable by Playwright (`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`,
   `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`), so the
   reading is proved at the extension surface in an ordinary tab with the
   built extension loaded, while the panel surface `story-index` is delivered
   as a lazy route in `PANEL_SURFACES` and rendered by
   `apps/angular-ai-devtools/src/app/panel-story-index.ts` (INTENT C3/C5).
   The record's `published` section shows the extension's live answer for the
   fixture tab: `angular-ai:storybook-index` with state `index`, source
   `window.__STORYBOOK_PREVIEW__`, count 3 and the three rows in the index's
   own order; the plain page and the `iframe.html?id=example--default` page
   each answer state `storybook-absent`, reason `no-storybook-preview-global`,
   `source`/`count`/`stories` null; the unreadable page answers state
   `index-unreadable`, reason `story-index-unreadable`, `observed` `{ carried:
   true, storyStore: {} }`. The panel module renders the join's answer as one
   label table (`state`, `source`, `count`, `story`, `reason`) with no runtime
   imports, no DOM access and no sixth label; the `story-index` route is
   `apps/angular-ai-devtools/src/app/app.routes.ts:79`, its `LOADERS` key is
   `apps/angular-ai-devtools/src/app/panel-demo.ts:77`, and its demo fact is
   `panel-demo.ts:1437-1469`, re-derived from the shipped join over the
   recorded fixture on every `panel-demo.spec.ts` run.
4. What does the verdict-claims census rule, and does every citation resolve?
   Answer: the census `scripts/m075-verdict-claims.test.mjs` rules one claim
   per criterion for the 3 criteria (`SC1`, `SC2`, `SC3`) and one edge claim
   per row of the intent's five-column table for the 13 edges (`E1`-`E13`),
   quoting each criterion character for character and each edge row verbatim,
   over 5 pinned suites — `storybook-preview.spec.ts` 7 tests,
   `panel-demo.spec.ts` 56 tests, `storybook-reader.test.mjs` 18 tests,
   `storybook-mutants.test.mjs` 23 declarations (24 runtime tests, because the
   two SC2 absence mutants are one declaration looping over both absence
   words), and `panel-routes.test.mjs` 4 tests — with every cited line
   re-opened and read back at capture. The record is
   `research/raw/m075-verdict-claims.json` (93710 bytes, sha256
   `8616f4374695746f13884f929e0094558c3857c06c4f427f64da51fb53ae7185`,
   schema `m075-verdict-claims/v1`, `capture.head`
   `87367f3c80dd5ba9004174672a31125d27124ce5`) and its ruling is
   `required: 0`, `notRequired: 3` — no driver row, because every fact the
   three criteria are written about is a fact about this milestone's storybook
   reading, its join, its panel surface or its one-global scanner, none of
   which a `control-ai-browsers` page driver's four readings (`toolElements`,
   `drawnRect`, `descriptor`, `noDevContext`) can produce.
5. Did the milestone move the bundle or weaken a check to reach green? Answer:
   no check, tolerance or pin was widened and no dependency was installed; the
   one budget move is declared with its own measurement. T011 moved the
   cumulative budget declaration in `scripts/panel-bundle-budget.test.mjs:110-134`
   to M075's measured share of 0.01 kB — cumulative `68.29 kB` (M072 68.28 kB
   + M075 0.01 kB) over the `535.44 kB` pre-milestone measurement, holding the
   measured `603,727 B` (`603.73 kB`) extension/panel initial total over 10
   eager files, with `main.js` 160,708 B (up 14 B from 160,694 B) and 3 B of
   slack rather than a widened tolerance. The project verify at the reviewed
   head `683206e5166d97567df0485c42b3abb68df5da6a` ran
   `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`
   in the verify sidecar `gsd-path-verify/project-verify` and recorded
   `result: pass`, `exit_code: 0` at `2026-12-15T16:29:41+00:00`
   (`.project/build/verify-ledger.jsonl` last entry): the build printed
   `Initial total 603.73 kB`; `npm run check` exited 0 with gate-integrity
   pass (0 findings) and Prettier clean; `npm test` reported scripts/
   extension/src tests 2623, pass 2623, fail 0, skills tests 320, pass 320,
   fail 0, app `Tests 473 passed (473)`, and held-out corpus 22 suites, 22
   passed, 0 failed — 85 tests, 85 passed. `extension/panel/index.html` was
   restored with `git checkout -- extension/panel/index.html` after each
   rebuild because the build rewrites it and it is not committed
   (`.project/review/final-gap-1.md` Gap verdict pass).

## Decisions

### The join is a pure one-argument function with six closed fields, and the panel renders only what it answers

- **Decision**: `extension/storybook-index.js:214-260` publishes
  `storybookIndex(reading)` returning exactly
  `{ state, source, count, stories, reason, observed }` — states `index`,
  `storybook-absent`, `index-unreadable`; reason words
  `no-storybook-preview-global`, `story-index-unreadable`,
  `reading-not-taken`; `count` read from the index's own length; `stories`
  copied as `{ id, title }` with nothing trimmed, case-folded, normalised,
  merged or interpreted; `observed` a bounded copy of the reading. The module
  is published under `globalThis.angularAiStorybookIndex` and
  `globalThis.storybookIndex` (`:264-265`). The panel module
  `apps/angular-ai-devtools/src/app/panel-story-index.ts:187-227` renders only
  the join's answer — no remedy, no cause, no suggestion, no count line where
  the answer carries none, no row outside `index`, and `count: 0` with no row
  for a zero-story index.
- **Runner-up**: let the pane decide detection or sniff the page itself, or
  fold an absence into an empty list/count 0.
- **Evidence**: `scripts/storybook-index.test.mjs` (26 tests, 26 pass) and
  `scripts/storybook-reader.test.mjs` (18 tests, 18 pass) hold the six fields
  and the two absences; `panel-demo.spec.ts` re-derives the demo fact from
  the committed join and the recorded index, and the SC2 absence mutant
  proves an empty list or count 0 where an absence belongs reddens naming the
  absence (`scripts/storybook-mutants.test.mjs`, `.project/build/verify-ledger.jsonl`
  T002/T003/T005 entries, `FINAL.md` SC1/SC2).
- **Confidence**: high

### The main-frame read is a MAIN-world content script bridged by one window event, never a page-side instrument

- **Decision**: `extension/storybook-preview.js` reads only
  `globalThis.__STORYBOOK_PREVIEW__` in the page's MAIN world, builds the raw
  reading `{ carried, storyStore?, index? }`, hands it to the join and
  dispatches one `CustomEvent` named `angular-ai:storybook-index`; it
  observes a late-assigned global through window events (`DOMContentLoaded`,
  `load`, `readystatechange`, `pageshow`) and a bounded re-read under a
  1500 ms deadline (50 ms recheck), never a fixed sleep, and announces the
  named absence at the deadline. `extension/relay.js` forwards the event by
  name and payload without reading any page property; `extension/background.js`
  holds `angular-ai:storybook-index` in `RELAYED_TYPES` (seven entries) and
  re-broadcasts it with the sender's tab id. `extension/manifest.json` places
  both new files in the existing `world: "MAIN"` declaration and adds no
  `all_frames` or `match_about_blank`.
- **Runner-up**: read the global from the isolated content script, sniff the
  URL or fetch the index, or add `all_frames` to reach a manager page's child
  preview iframe.
- **Evidence**: the record's `worldSplit` measured MAIN `object` /
  ISOLATED `undefined` on the fixture tab and `undefined`/`undefined` on the
  plain tab; the armed Playwright spec re-derived the 8538-byte record and
  the unarmed run passed 7/7 with the record unchanged (`FINAL.md` SC1
  Observed); `extension/manifest.test.mjs` passes unweakened and
  `scripts/storybook-mutants.test.mjs` proves the URL-check, index-fetch and
  `__STORYBOOK_STORY_STORE__` mutants redden naming
  `window.__STORYBOOK_PREVIEW__` and the file (`FINAL.md` SC3).
- **Confidence**: high

### The detection boundary is enforced by one scanner over exactly four files, proved by mutants in throwaway copies

- **Decision**: `scripts/storybook-mutants.test.mjs` scans the four
  detection-path files — `extension/storybook-index.js`,
  `extension/storybook-preview.js`, `extension/relay.js`,
  `extension/background.js` — for every URL-shaped signal (`iframe.html`,
  `index.json`, `stories.json`, `/mcp`), every network call (`fetch(`,
  `XMLHttpRequest`, `sendBeacon`), `__STORYBOOK_CLIENT_API__` at any
  occurrence, and any Storybook global other than
  `window.__STORYBOOK_PREVIEW__` or its own `.storyStore` property; an empty
  or missing search space is an error naming the file, never a pass. The
  suite runs 24 tests in 8 describe groups (23 source declarations, the two
  SC2 absence mutants looping over both reason words), applies every mutation
  to an in-memory copy or a throwaway copy under the OS temp directory removed
  in `finally`, and proves all 11 real files byte-identical after the run.
- **Runner-up**: duplicate the mutants already in the join, reader and panel
  suites, or skip the mutant when the fixture is absent.
- **Evidence**: `.project/tasks/T005-...md:187` records 24 tests, 24 pass,
  0 fail and 127 tests across the six related suites; `.project/review/wave-4.cycle1.md`
  records tests 24, pass 24, fail 0 at `be14ffea`; the suite's own `AC5` test
  asserts `THROWAWAY_ROOTS` removed and every real file's SHA-256 unchanged.
- **Confidence**: high

### A record is written only by its own armed writer, and the repairs re-derived the records rather than hand-editing them

- **Decision**: `research/raw/m075-storybook-preview.json` is written only
  under `M075_CAPTURE=1` by `storybook-preview.spec.ts` and read back by the
  unarmed run, which re-measures the same four fixture pages and the loaded
  extension and writes nothing. `research/raw/m075-verdict-claims.json` is
  written only under `M075_CAPTURE=1` by
  `scripts/m075-verdict-claims.test.mjs` and rows in `scripts/recordings.json`.
  T011 repaired the budget declaration, the outlet held-out row mutant and
  the two stale citation records; T012 re-derived the three shape records
  through their own armed writers in dependency order; T010 re-derived
  `research/raw/m056-gate-stability.json` and ran the project verify.
- **Runner-up**: hand-edit a record or leave a stale citation/record in place
  because its suite was not part of this milestone's diff.
- **Evidence**: T011's Log records `research/raw/m054-style-read.json`
  128058 → 128438 bytes, sha256 `e8b50908…` → `94909125…`, and
  `research/raw/m052-webmcp-api.json` 25023 bytes, sha256 `19462dc9…` →
  `481cf35e…`; the outlet mutant now anchors on the real `## Held-out checks`
  heading and prints `edge-mapping mutant: E13 deleted from a scratch plan ->
  the plan M075 binds maps ["E13"] to no suite`; T012's Log records
  `research/raw/m044-gate-shapes.json` 295392 bytes sha256 `b447a2dd…`,
  `research/raw/m059-record-shapes.json` 59302 bytes sha256 `72ddaa54…`,
  `research/raw/m055-record-shapes.json` 309690 bytes sha256 `a85880c7…`,
  each byte-stable on a second armed run and green unarmed; T010's Log
  records `research/raw/m056-gate-stability.json` 6568 bytes sha256
  `ee02bb8f…`, 9 tests, 9 pass, 0 fail, and the project verify exit 0 with
  2623/2623 node tests, 473 app tests, 320 skill tests and held-out 22
  suites / 85 tests. The last ledger entry at
  `683206e5166d97567df0485c42b3abb68df5da6a` records the same pass
  (`exit_code: 0`).
- **Confidence**: high

### The panel surface pays its line and census costs explicitly, and the budget move is declared on a measurement

- **Decision**: `story-index` enters `PANEL_SURFACES`
  (`apps/angular-ai-devtools/src/app/app.routes.ts:79`) and `LOADERS`
  (`apps/angular-ai-devtools/src/app/panel-demo.ts:77`) and pays for its
  lines out of surrounding notes so cited lines keep their numbers; the
  surface census `research/raw/m061-surface.json` moves to 39 surfaces, 39
  loader keys and 48 ordered paths, with no sentence added to the copy
  digest. The budget declaration in `scripts/panel-bundle-budget.test.mjs:110-134`
  records M075's 0.01 kB move (cumulative 68.29 kB, measured 603,727 B)
  rather than silently raising a ceiling.
- **Runner-up**: widen the budget ceiling without a declared milestone move,
  or hand-edit `m061-surface.json`.
- **Evidence**: `research/raw/m061-surface.json:18-23` states the counts
  39/39/48 and that the four copy counts do not move;
  `scripts/panel-routes.test.mjs` and `panel-demo.spec.ts` passed 49/49 at
  `d004a1ab`; T011's Log records the red was 603.73 kB against the 603.72 kB
  ceiling by 0.01 kB and the measured 603,727 B with 3 B slack; the
  `panel-bundle-budget.test.mjs`, `image-budget.test.mjs` and
  `outlet-verdict-claims.test.mjs` run reported tests 31, pass 31, fail 0.
- **Confidence**: high

## For the planner

- **No real Storybook application to build against yet**: M078
  `ds-story-variants` adds the repository's Storybook application
  (`.project/ROADMAP.md:2659`). Until then every Storybook page in this
  repository is a fixture page the milestone's own spec serves, and the
  documented global is the measured one in `research/04-ecosystem.md:107`.
- **Walking skeleton**: T001 measured the loaded extension and the four
  fixture pages and published `research/raw/m075-storybook-preview.json`;
  T002 landed the pure join `extension/storybook-index.js` and its 26-test
  suite; T003 landed `panel-story-index.ts`, the `story-index` route, loader
  key, demo fact and the 39/39/48 census move; T004 landed the MAIN-world
  reader `extension/storybook-preview.js`, the relay/background bridge and
  the manifest addition; T005 landed the 24-test mutant suite and one-global
  scanner; T006 proved the extension reading in the loaded browser and
  re-derived the probe record; T007/T008 wrote the census and its
  `scripts/recordings.json` row; T009/T010 re-derived the shape records and
  ran the project verify; T011/T012 repaired the budget move, the outlet
  held-out mutant and the stale citations, then re-derived the three shape
  records.
- **Pitfalls → tasks**: the project verify was red at the head before the
  repairs for three measured reasons — the 603.73 kB panel total exceeded the
  603.72 kB ceiling by 0.01 kB, `research/raw/m054-style-read.json` and
  `research/raw/m052-webmcp-api.json` cited lines shifted by T004, and the
  outlet verdict-claims held-out row mutant passed because
  `planWithHeldOutRows` found the edge mention in Wave 5 prose rather than at
  the `## Held-out checks` heading — and the plan sent all three to T011
  rather than widening or hand-editing; T012 then re-derived every shape
  record T011's suite edits moved. `extension/panel/index.html` is tracked
  build output no task owns; every task whose Verify rebuilds the panel
  restores it with `git checkout -- extension/panel/index.html`.
  `scripts/storybook-mutants.test.mjs` counts 23 source declarations but runs
  24 tests; a later census that counts declarations and runtime tests must
  keep the two apart.
- **Ship gate**: `check_handoffs final` exits 0 and `review-check` validates
  all 10 wave artifacts at `683206e5`; FINAL.md records Reviewed HEAD
  `683206e5166d97567df0485c42b3abb68df5da6a`, Overall verdict `pass`, SC1-SC3
  `met`, and `final-gap-1.md` records the project Verify gap `pass`.

## User rulings

- No milestone-specific user ruling is recorded in INTENT.md or STATE.md for
  this milestone. STATE.md records the pre-approval
  `{"kinds": ["intent", "plan", "rulings", "ship"]}` at inspection, and the
  owner's standing grant in the project AGENTS.md ("A fresh session should be
  able to run … to complete the next milestone end-to-end without a
  human-in-the-loop, with full milestone decision authority") is the authority
  under which the ship gate proceeds. The build-repair cycles (T011/T012)
  were routed by measured project-verify failures back through the plan
  rather than by an owner decision.

## Still unknown

- The DevTools panel side is a stated limit, not a hidden gap.
  `chrome.devtools` is undefined outside DevTools and a `devtools://` target
  is not a page Playwright surfaces
  (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`), and
  the panel has no page-request transport
  (`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`); no criterion,
  assertion or test claims the DevTools panel was driven. No
  `control-ai-browsers` instance, no Angular dev server and no real Storybook
  application were used — all scope-out or absent at this boundary (INTENT
  C1/C3). The census rulings `required: 0`, `notRequired: 3` leave the
  portal clause answered by the suites' own claims rather than by a page
  driver reading. Everything this milestone measured is settled: the probe
  record is 8538 bytes sha256 `084a27e5…` at this head and re-derives
  byte-identically by its armed writer, the join/reader/mutant suites pass
  (26 + 18 + 24 tests, 24 of them in the mutant suite), the census rules all
  3 criteria and 13 edge claims over 5 pinned suites, the panel census is
  39/39/48 with a declared 0.01 kB budget move, and the project verify at
  `683206e5166d97567df0485c42b3abb68df5da6a` passed in the verify sidecar
  (2623 node tests, 320 skill tests, 473 app tests, held-out 22 suites / 85
  tests, exit 0).
