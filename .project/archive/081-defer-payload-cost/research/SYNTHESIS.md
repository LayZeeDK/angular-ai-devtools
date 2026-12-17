# Decision synthesis — M081 defer-payload-cost

Written at the ship head `e46fb4804a39e92e83431d64287315a80458e438` on `gsd-path/M081` from
evidence in the tree. This milestone's define phase dispatched five research files —
`.project/research/def-s1-byte-cost.md`, `.project/research/def-s2-trigger-evidence.md`,
`.project/research/def-s3-nesting.md`, `.project/research/def-s4-error-state.md` and
`.project/research/def-s5-layout-shift.md` (dated 2026-12-17, recorded at HEAD `058c7568`) — and
went straight to plan without waiting for a decide-phase artifact; this synthesis records what
those five dispatches, INTENT.md's `## Corrections` (C1-C8), the plan and the landed measurements
settled, and each reading below names the record, suite, log or command reading that produced it.
Everything cited below was read from this tree at the ship head: the baseline record
`research/raw/m081-defer-payload-cost-inputs.json` (30,982 bytes, sha256 `5f0bdde1…`), the
defer-payload record `research/raw/m081-defer-payload-record.json` (3,542 bytes, sha256
`86a985bd…`), the verdict-claims census `research/raw/m081-verdict-claims.json` (162,707 bytes,
sha256 `aad10caa…`), the committed observations it rests on (`research/raw/ssr-defer.json`,
`research/raw/ssr-transfer.json`), the landed suites, the project verify ledger entry at this head
(`.project/build/verify-ledger.jsonl:14`) and the review artifacts collected at this head. Nothing
here is recalled from memory.

## Settled

1. What does the roadmap premise say, and does it hold as written? Answer: the premise is
   falsified by measurement (INTENT C1; `def-s1-byte-cost.md` `## Commands and output`). At HEAD
   `058c7568` on `gsd-path/M081` (`git rev-parse --abbrev-ref HEAD` prints `gsd-path/M081`, `git
   rev-parse --short HEAD` prints `058c7568`, `git status --short` prints nothing), each of the
   nine tokens `deferBlock`, `getControlFlowBlocks`, `getDeferBlocks`, `templateDefer`,
   `resourceTiming`, `PerformanceResourceTiming`, `transferSize`, `encodedBodySize` and
   `initiatorType` matches **0** files under `apps`, `extension` and `scripts`; `git grep -il
   'defer' -- apps extension scripts` prints 8 unrelated files (`panel-demo.ts:929` names the
   `stale-view-deferred` fixture route, `extension/error-digest.json` and
   `scripts/generate-error-digest.mjs` carry the NG0750/NG0751 message text, and
   `scripts/after-render-fixture.test.mjs`, `scripts/docs-correction.test.mjs`,
   `scripts/held-out-corpus.mjs`, `scripts/held-out-corpus.test.mjs` and
   `scripts/stability-measure.test.mjs` use "defer" as a verb). The tool has no defer-block
   reading and no byte-cost code at this head, so the milestone writes that record itself, as M064
   wrote its own import-failure record (C1, C8).

2. What does Angular's defer block record expose? Answer: nine fields and no byte cost, chunk
   identity, URL or timing (INTENT C2; `def-s1-byte-cost.md`, `def-s2-trigger-evidence.md`,
   `def-s3-nesting.md`, `def-s4-error-state.md`). The panel workspace installs `@angular/core`
   22.1.8 (`node -p "require('./node_modules/@angular/core/package.json').version"` prints
   `22.1.8`); `DeferBlockData` (`node_modules/@angular/core/types/core.d.ts:8694-8720`) declares
   exactly `type`, `state` (`placeholder`/`loading`/`complete`/`error`/`initial`),
   `incrementalHydrationState` (`not-configured`/`hydrated`/`dehydrated`), `hasErrorBlock`,
   `loadingBlock {exists, minimumTime, afterTime}`, `placeholderBlock {exists, minimumTime}`,
   `triggers: string[]` and the base `hostNode`/`rootNodes`;
   `ɵgetControlFlowBlocks(node: Node): ControlFlowBlock[]` sits at `core.d.ts:8785` and the runtime
   (`node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:11739-11808`) returns exactly
   those nine keys, with `state: stringifyState(lDetails[DEFER_BLOCK_STATE])`,
   `hasErrorBlock: tDetails.errorTmplIndex !== null` and
   `triggers: tDetails.debug?.triggers ? Array.from(tDetails.debug.triggers).sort() : []`. The
   internal `TDeferBlockDetails` (`types/_debug_node-chunk.d.ts:3002-3064`) holds
   `dependencyResolverFn`, `loadingState`, `loadingPromise`, `providers`, `hydrateTriggers`,
   `flags` and `debug.triggers`, but `getControlFlowBlocks` returns none of them, and loading
   (`_debug_node-chunk.mjs:13257-13277`) invokes the compiler-generated `dependenciesFn()` and
   stores only `loadingState`/`loadingPromise`, keeping no resource URL or byte count. The
   configured trigger strings are the only trigger evidence (`trackTriggerForDebugging` at
   `_debug_node-chunk.mjs:11095-11100`; returned sorted at `:11805`): the record carries no fired
   trigger, no per-trigger state and no timestamp (`def-s2-trigger-evidence.md` `## What this
   settles`). The record carries no nesting identifier — no parent/child field, depth or sibling
   list — only `hostNode` and `rootNodes` DOM containment (`def-s3-nesting.md`; `DeferBlockData`
   keys at `_debug_node-chunk.mjs:11791-11808` include no parent id and the same block is returned
   under both `app-root` and `app-page`). `state` `error` and `hasErrorBlock` are readable
   (`stringifyState` maps `DeferBlockState.Error` to `"error"`, `_debug_node-chunk.mjs:11882-11897`;
   `hasErrorBlock: tDetails.errorTmplIndex !== null`, `:11795`), while no error message, error
   object or failure reason is in the record (`def-s4-error-state.md`). No layout-shift evidence
   and no load timing are in the record either: `layout-shift`, `layoutshift`, `PerformanceObserver`
   and `getEntriesByType` each match 0 files under `apps extension scripts`, no raw recording
   mentions a shift, and `research/spikes/sourcemap-future-scope.md:242,431` marks layout-shift as
   missing "a measured shift" (`def-s5-layout-shift.md`, verdict `unresolved`).

3. What byte cost does the page expose, and is there a recorded join to a defer block? Answer:
   Resource Timing per loaded resource, with `transferSize` as the one byte field the committed
   observations carry, and no recorded join (INTENT C3; `def-s1-byte-cost.md` `## What this
   settles`). The committed observation `research/raw/ssr-transfer.json` (sha256 `d27e9864…`, read
   by the baseline record `observations.transfer`) records entries as `{ "name":
   "http://localhost:4223/api/items", "initiatorType": "fetch", "startTime": 51, "duration": 5,
   "transferSize": 372, "responseStatus": 200 }` on `/?transfer=0` and the same URL at `startTime`
   49, `duration` 7, `transferSize` 300, `responseStatus` 200 on `/client`, with
   `resourceTimingApi: []` on `/` (cache hit). S13 measured `performance.getEntriesByType('resource')`
   at attach on the portal handing over the whole page-load history with `start`, `duration`,
   `initiatorType` and `transferSize`, the buffer capped at 250 entries with oldest kept and newest
   dropped and `resource-buffer-full` the named absence when an entry was dropped
   (`research/spikes/s13-answer.md:111,182-192`). The browser API also defines `encodedBodySize`
   and `decodedBodySize`, but no committed recording in this repository carries them, so
   `transferSize` is the byte field the record reads. Neither side carries the other's identity and
   no product source reads either side today (0 files, item 1); `research/16-ssr-runtime.md:175`
   records "No timings: the block reports configured `minimumTime` and `afterTime`, not when it
   loaded or hydrated"; the baseline record's `observations.paired` reads `pairedResourceEntry:
   null`, `pairedEntryCount: 0`, `absent: true`.

4. What did the SSR fixture's committed observation show? Answer: the block before and after
   hydration with the nine keys and no resource entry for it. `research/raw/ssr-defer.json` (sha256
   `5bd31833…`, measured against Angular 22.2.2 per `research/16-ssr-runtime.md:8-10,160-176`, read
   by the baseline record `observations.defer`) carries `state` `initial` to `complete`,
   `incrementalHydrationState` `dehydrated` to `hydrated`, `triggers` `["hydrate on interaction",
   "on idle"]` unchanged before and after, `hasErrorBlock: false`, `loadingBlock.exists: false`,
   `placeholderBlock.exists: true`, the `ngh=d0` comment as `hostNode` and the `app-deferred`
   element as `rootNodes`, and no URL, chunk name, byte value or timestamp. The fixture source
   (`spikes/ng222-ssr/src/app/page.ts:15-19`) declares one `@defer (hydrate on interaction)` block
   with an `@placeholder` and no `@error` block; `spikes/ng222-ssr/node_modules` is absent and no
   `dist` build exists, so the fixture cannot be built or served without installing dependencies,
   which this milestone does not do (C3, C4, C8). The roadmap's own scope-out forbids changing the
   fixture or build to make a payload appear (`.project/ROADMAP.md:2753`).

5. What did the five research dispatches settle, and how did they re-scope the entry? Answer: four
   `answered` and one `unresolved` (INTENT C4). `.project/research/def-s1-byte-cost.md` verdict
   `answered` (no byte cost, chunk identity or timing in the defer record; Resource Timing exposes
   per-resource `transferSize` with no defer identity; no recorded join; the SSR block has no
   matched entry), `def-s2-trigger-evidence.md` verdict `answered` (configured trigger strings
   only), `def-s3-nesting.md` verdict `answered` (only `hostNode`/`rootNodes` DOM containment, no
   load order), `def-s4-error-state.md` verdict `answered` (`state: "error"` and `hasErrorBlock`
   readable, no error cause) and `def-s5-layout-shift.md` verdict `unresolved` (re-scopes M085 to
   cannot-tell-only until a windowed observation exists and gates nothing in M081).
   `lars-gsd.bat spikes --repo` (given the repo root) lists only `M037 signal-forms-doctor: S9
   answered` because the family gate is carried as `DEF-S1` in Risks and Open questions, not as a
   bare `Gate:` line of the S-number form
   (`plans/angular-ai-devtools-program-backlog.md:58-62`, `.project/ROADMAP.md:2762,2766`), and
   `lars-gsd.bat spike-record DEF-S1 --question ...` prints the usage line because its regex
   accepts only the S-plus-number form, so the five files are written directly at the loop
   prompt's path `.project/research/`. What the dispatches changed (C4): delegated under the owner's standing
   instruction (`AGENTS.md:67-77`), SC1 is narrowed to the record's paired resource entry — the SSR
   fixture's committed block reports cannot-tell there, with the positive case proven node-side
   over the record's labelled paired sample and a mutant that hardcodes the cost; SC2 keeps the two
   existing reads as the only source the join reads; SC3 is strengthened with shared-entry and
   missing-`transferSize` cannot-tell; the roadmap entry's `[RESEARCH] DEF-S1` open question is
   discharged by `def-s1-byte-cost.md`; M082 (fired trigger), M083 (nesting/load order), M084
   (error cause) and M085 (layout shift) receive the slice-A family answers without gating M081.

6. What record does M081 write, and what does its pure join answer? Answer: one record derived from
   the two committed observations and one pure join over it. `research/raw/m081-defer-payload-record.json`
   (3,542 bytes, sha256 `86a985bd4298e5705e734c5a0790a6b3d6be4cc5694844369ae42b42fd10164b`, schema
   `m081-defer-payload-record/v1`, task T002, `capture.command` `M081_CAPTURE=1 node --test
   scripts/defer-payload-cost.test.mjs`, `capture.head`
   `03aa231042bcf878efb7754db5842ffd41857e64`, `capture.armedBy` `M081_CAPTURE=1`) carries the
   observation window `{startTime: 51, endTime: 56}` at `:14-19`, two blocks —
   `ssr-fixture-b0` (unpaired) and the labelled paired sample `labelled-sample-b0` — three
   resources and one pair at `:102-107`, plus `labelledSample.statement` `"This labelled paired
   sample is a recorded sample derived from the two committed observations; no live capture was
   taken."` (`:112`). The shipped join `extension/defer-payload-cost.js` (514 lines, 18,799 bytes)
   publishes `DEFER_FIELDS` 9, `RESOURCE_FIELDS` 6 and `PAIRING_FIELDS` 5 (`:56-81`), the states
   `answered` and `cannot-tell`, the single limit word
   `observation-window-pairing-no-recorded-chunk-identity` and exactly five closed reason words
   (`no-paired-entry`, `block-not-loaded`, `missing-or-non-numeric-size`, `shared-entry-or-block`,
   `record-unreadable`; `:26-34,48-54`). Over the committed record it answered `state: 'answered'`,
   `limit: 'observation-window-pairing-no-recorded-chunk-identity'`; `ssr-fixture-b0`
   `outcome: 'cannot-tell'`, `reason: 'no-paired-entry'`, `name: null`, `transferSize: null`,
   `field: null`; and `labelled-sample-b0` `outcome: 'cost'`, `state: 'complete'`,
   `incrementalHydrationState: 'hydrated'`, `triggers: ['hydrate on interaction','on idle']`,
   `name: 'http://localhost:4223/api/items'`, `transferSize: 372`, `field: 'transferSize'`,
   `reason: null` (read by the review-final sidecar and recorded in `FINAL.md` SC1). The join is a
   pure function of the record it is handed: its committed text was scanned clean over 49
   forbidden identifiers plus `import(` and URL/path literals, and held-out E8 ran it twice
   deep-equal with the frozen record unchanged and 24 throw-on-touch host members armed and none
   reached (`FINAL.md` SC2; `scripts/defer-payload-record-shape.test.mjs`).

7. What does one new panel surface owe, and did every enumerating pin move in the same landing?
   Answer: one surface `defer-payload-cost` rendering only the join's answer, with every pin moved
   (INTENT C5, SC4; `FINAL.md` SC4). At the baseline the baseline record measured
   `panelSurfaces` 40, `loaderKeys` 40, `writtenRouteLiterals` 10, `orderedPaths` 50, `digestRows`
   204, `copyRecord` 31 surfaces / 179 declared + 34 inline = 213 compared sentences / 582
   citations, `m061` counts 40/40/50/204/31/213 with 18 surface rows, `FACTS` 24 keys at
   `panel-demo.ts:81` (`observations` and `panelPins` of
   `research/raw/m081-defer-payload-cost-inputs.json`). After T005 landed
   `apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts` (282 lines, 13,703 bytes) the
   tree measures `PANEL_SURFACES` 41 with `'defer-payload-cost'` at `app.routes.ts:79`, `LOADERS`
   41 with the one key at `panel-demo.ts:79`, written route literals 10 (`app.routes.ts:114-140`),
   `orderedPaths` 51, `digestRows` 204, copy-record 31 surfaces and 213 compared sentences, and
   `research/raw/m061-surface.json` (68,976 bytes, sha256
   `46f651a8b06657b897c8575587d09ae15635975381cc8a25eb7ba94192835f7e`, re-derived by
   `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`) counts `panelSurfaces: 41` (before
   40), `loaderKeys: 41` (before 40), `orderedPaths: 51` (before 50), `digestRows: 204` and 19
   surface rows; `research/raw/m048-surface-copy.json` (279,376 bytes, sha256
   `41f462bfdfd602df38f02a2d08f0a547ae305fed9643f6133f72ed37f3e9b047`) keeps 31 surfaces, 179
   declared and 34 inline sentences (213 compared). The sample fact `FACTS['defer-payload-cost']`
   sits at `panel-demo.ts:1555-1588` and is the shipped join's own answer over
   `research/raw/m081-defer-payload-record.json` field for field (state `answered`, two block rows,
   the limit word, `observed` `{"blockCount":2,"resourceCount":3,"window":{"startTime":51,"endTime":56}}`),
   re-derived by `panel-demo.spec.ts`. The pane declares no sentence, adds no digest row, writes no
   cause, remedy, schematic or suggestion, and renders the state word, block facts, URL and
   `transferSize` only where the join answered them and the closed reason word otherwise
   (`FINAL.md` SC4; `scripts/defer-payload-pane.test.mjs`, 15 tests).

8. What did the budget boundary measure? Answer: a 20-byte eager share declared as 0.02 kB, not a
   raised ceiling (INTENT C5, E19; `FINAL.md` SC5). `EXPECTED_INITIAL_BUDGET` stays
   `{"maximumWarning":"520kb","maximumError":"1mb"}` and `PRE_MILESTONE_INITIAL_KB` stays 535.44
   (`scripts/panel-bundle-budget.test.mjs:81-83,103`); `MILESTONE_BUDGET_MOVE` now reads
   `{"milestone":"M081","costKb":75.97,"ceilingKb":611.41}` over the M079 move
   `{"milestone":"M079","costKb":75.95,"ceilingKb":611.39}`, M081's share 0.02 kB, measured
   611,406 B (611.41 kB) over 11 eager files against the 611,410 B (611.41 kB) ceiling with 4 B of
   slack, eager `main.js` grown 20 B (162,334 B to 162,354 B) for the one new route name in the
   eager table (`scripts/defer-payload-unchanged.test.mjs` E19; `verify-T013.log`). The project
   verify's build printed `Initial total 611.41 kB` with the 520.00 kB budget warning 91.41 kB
   over (`verify-ledger.jsonl:14`, `execution.stdout`).

9. What do the three M081 records, the manifest and the census hold? Answer: three armed records
   and a 45-row manifest. `research/raw/m081-defer-payload-cost-inputs.json` (30,982 bytes, sha256
   `5f0bdde1fc13149c670cb646ce8ecbeef601e194604acdeee1be12783a5fcb7f`, schema
   `m081-defer-payload-cost-inputs/v1`, task T001, `capture.command` `M081_CAPTURE=1 node --test
   scripts/defer-payload-cost-inputs.test.mjs`, `capture.head`
   `425fb5d27b887eca6555d4cab4dab485221882fa`) publishes the two observations, the nine and six
   field names verbatim, the panel pins, the budget constants, the 42 manifest rows at its head,
   `SUITE_DIFF_REASONS` line 3594, the held-out pins and the dependency snapshot;
   `research/raw/m081-verdict-claims.json` (162,707 bytes, sha256
   `aad10caa80c270f8f1df1e7fa684fbb36930445d038e96a820523deab8caa310`, schema
   `m081-verdict-claims/v1`, `capture.command` `M081_CAPTURE=1 node --test
   scripts/m081-verdict-claims.test.mjs`, `capture.head`
   `b334115bb2094b0797307cd6dac5faca87f1a6ec`, `capture.capturedAt`
   `2026-12-17T05:43:04.489Z`) carries 5 criterion claims SC1-SC5 with criterion characters 1,329,
   1,525,1,380, 1,914 and 1,950 each ruled `not-required` and 23 edge claims E1-E23 with E8 and E22
   held-out and the dismissed concurrency edge E23 carried with its disposition cell as written,
   `evidence.plan.disagreements` `[]`, `evidence.plan.edgeSuites` resolving every edge to its
   suite, `evidence.suites` pinning the five owning suites to 27, 12, 13, 15 and 19 test
   declarations and the `ruling` object reading `required: 0`, `notRequired: 5`. `scripts/recordings.json`
   now carries 45 rows: the 42 baseline rows from `425fb5d2` unchanged in order plus the three
   M081 rows last — `m081-defer-payload-cost-inputs.json` by
   `scripts/defer-payload-cost-inputs.test.mjs` under `M081_CAPTURE=1`,
   `m081-defer-payload-record.json` by `scripts/defer-payload-cost.test.mjs` under
   `M081_CAPTURE=1`, and `m081-verdict-claims.json` by `scripts/m081-verdict-claims.test.mjs`
   under `M081_CAPTURE=1` (`scripts/recordings.json`; `FINAL.md` SC5). Every suite this milestone
   added or changed carries its `SUITE_DIFF_REASONS` row after the 148 baseline rows — 155 rows in
   all at `scripts/gate-integrity.test.mjs:3594` (`FINAL.md` SC5).

10. What did T009-T013 re-derive, and what did the project verify measure at this head? Answer:
    each staled record was re-derived only by its own armed writer, in dependency order, never
    hand-edited. T009 updated the fixed readings in the story fixture suites and re-derived
    `research/raw/m076-story-gap-inputs.json` (3,825 bytes, sha256 `ddf0cb9b…`, `capture.head`
    `f76befa7`), `research/raw/m077-story-explain-inputs.json` (5,488 bytes, sha256 `a0b0540a…`,
    `capture.head` `07e55c23`) and `research/raw/m078-ds-story-inputs.json` (6,786 bytes, sha256
    `b2d744a9…`, `capture.head` `839fc320`) through `M076_CAPTURE=1`, `M077_CAPTURE=1` and
    `M078_CAPTURE=1`. T010 re-derived `research/raw/m044-gate-shapes.json` (428,649 bytes, sha256
    `1196e16fff19b8b63c7a212437129ff727aa94ff780c244502ce5a86d3ad8ddf`, read by
    `M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs`) and
    then `research/raw/m059-record-shapes.json` (59,302 bytes, sha256
    `0cd87cf64ba011f90d886e93a85ec2cb4cb24c3746a5e3e7410f4c5d428ee63c`, `capture.head`
    `df0afc4c`). T011 re-derived `research/raw/m055-record-shapes.json` (309,690 bytes, sha256
    `19be1609521c00d4afe9852d27ece11277aa4baf5fec07e63dd91b5248e1f960`, `capture.head`
    `eb65455d`) with `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`. T012
    re-derived `m077-story-explain-inputs.json` and `m076-story-gap-inputs.json` once more after
    the shape records. T013 re-derived `research/raw/m056-gate-stability.json` (6,747 bytes, sha256
    `669004b0ac262e605bce9a44e8cb244a613439948f442c0b9b56e2f3d3613d`, `capture.head`
    `765bd935f7a197d6c657ca4a6d2c6c7d0345fc6f`) with `M056_CAPTURE=1 node --test
    scripts/gate-stability-record.test.mjs`, re-captured `research/raw/m081-verdict-claims.json`
    at landing head `b334115b`, and ran the project verify. The project verify at
    `e46fb4804a39e92e83431d64287315a80458e438` (`.project/build/verify-ledger.jsonl:14`, recorded
    `2026-12-17T09:15:21+00:00`, command `node scripts/ensure-sidecar-deps.mjs && npx nx run
    angular-ai-devtools:build-extension && npm run check && npm test`) records `result: pass`,
    `exit_code: 0`: the build printed `Initial total 611.41 kB` with the 520.00 kB budget warning
    91.41 kB over; `npm run check` ran every stage including `gate:verification`,
    `gate:archive-paths`, `gate:fix-record` and `format:check` (Prettier clean); `npm test`
    reported node `--test` 3164 tests in 469 suites, 3164 pass, 0 fail; `run-user-scope-tests` 60
    tests in 9 suites, 60 pass; `test:skills` 320 tests, 320 pass; `test:app` 47 test files, 531
    tests passed; `test:held-out` 22 suites, 22 passed, 0 failed, 85 tests, 85 passed. All 14
    ledger entries — T001-T013 and the project verify — record `result: pass` (ledger lines 1-14,
    commits `425fb5d2`, `03aa2310`, `380ee56d`, `cec11117`, `6f94cf84`, `20387a67`, `3fa06409`,
    `b6e79698`, `0d52854c`, `df0afc4c`, `eb65455d`, `710ed80d`, `b334115b`, `e46fb480`).

11. What did the reviews and the landed artifacts record at this head? Answer: pass across all
    thirteen waves and the final review. `.project/review/FINAL.md` (39,331 bytes) records
    Reviewed HEAD `e46fb4804a39e92e83431d64287315a80458e438`, Overall verdict `pass`, SC1-SC5
    `met`, SC4 `Surface: panel`, and each sidecar suite green (`defer-payload-cost` 26/26,
    `defer-payload-record-shape` 12/12, `defer-payload-cannot-tell` 13/13, `defer-payload-pane`
    15/15, `defer-payload-unchanged` 19/19); `.project/review/final-gap-1.md` records `Gap
    verdict: pass`, `Risk: project Verify`, waves 1-13; the thirteen files
    `.project/review/wave-1.cycle1.md` through `.project/review/wave-13.cycle1.md` each record
    `Wave verdict: pass` at Reviewed HEAD `5481b45f097bbc42261572d10473037fe2932e35`, and the two
    commits between `5481b45f` and `e46fb480` (`21fcdf69 review: thirteen wave reviews with
    checkable evidence`, `e46fb480 build: complete milestone`) change only `.project/` paths. The
    thirteen task files `.project/tasks/T001-*.md` through `T013-*.md` each carry `status: done`.
    STATE.md's log lines 1647-1658 record generation 5 opened, the roadmap re-slice, intent
    approved, plan approved, build complete, final review pending, final gate passed and shipping
    approval pending.

## Decisions

### The milestone writes its own defer-block-and-resources record from the two existing page reads, pairs a block with one completed Resource Timing entry only by its own recorded observation window, and reads the byte cost from that entry's `transferSize` alone

- **Decision**: the record `research/raw/m081-defer-payload-record.json` is derived from the page's two existing reads — the defer block fields from `ng.ɵgetControlFlowBlocks(node)` (`DeferBlockData`: `type`, `state`, `incrementalHydrationState`, `hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`, `hostNode`, `rootNodes`) and the loaded resource entries from Resource Timing (`name`, `initiatorType`, `startTime`, `duration`, `transferSize`, `responseStatus`) — with a block paired to a completed entry only when the record's own observation window holds the entry's `startTime` and one pair names them; the shipped pure join `extension/defer-payload-cost.js` answers one cost row naming the block facts, the entry's `name` verbatim, its `transferSize` value verbatim with the field word `transferSize` and the stated limit `observation-window-pairing-no-recorded-chunk-identity`, reads no DOM, page global, `chrome.*`, clock, URL, network or second record, and never claims Angular recorded which chunk a block loaded.
- **Runner-up**: read the byte cost from a defer block record the roadmap assumed existed (falsified by C1: the record carries no chunk name, URL, size or timestamp); take the cost from `encodedBodySize`, `decodedBodySize` or `duration`, hardcode it, infer it from another entry, add arithmetic or unit conversion; add a page-side tap, monkey-patch or second network read; or change the fixture/build to make a payload appear (a roadmap scope-out at `.project/ROADMAP.md:2753`).
- **Evidence**: `def-s1-byte-cost.md` `## What this settles`; INTENT C1-C4; `research/raw/m081-defer-payload-cost-inputs.json` `observations` and `fields`; `research/raw/m081-defer-payload-record.json:6-113`; `scripts/defer-payload-cost.test.mjs` (26/26 in the review sidecar) and `scripts/defer-payload-record-shape.test.mjs` (12/12); FINAL.md SC1 and SC2.
- **Confidence**: high

### Every absent or unusable size answers `cannot-tell` with one closed reason word and never zero bytes, and shared entries or blocks answer `cannot-tell` naming the sharing

- **Decision**: the join answers `cannot-tell` with exactly one closed reason word (`no-paired-entry`, `block-not-loaded`, `missing-or-non-numeric-size`, `shared-entry-or-block`, `record-unreadable`) for a block not `complete` or not `hydrated`, a block with no paired entry, an empty resource list, an absent/null/NaN/string/negative/infinite `transferSize`, a shared entry or block, or an unreadable record; a `transferSize` of `0` the entry states is reported as `0` with the field named; a block paired with more than one entry or one entry paired with several blocks reports `cannot-tell` naming the shared entries or blocks rather than picking one or borrowing a size; an ordinary pair states the observation-window pairing limit and carries no cause and no remedy.
- **Runner-up**: report zero bytes for an absent entry, coerce a missing or non-numeric size to `0`, reject a measured `0`, borrow a size from an unpaired entry, pick one of several shared entries, drop the stated attribution limit, claim a recorded chunk identity, or write a cause or remedy beside the absence or the cost.
- **Evidence**: `def-s1-byte-cost.md` `## Verdict`; INTENT C2-C4 and SC3 (E11-E14, N5-N7); `scripts/defer-payload-cannot-tell.test.mjs` (13/13, publishing the five closed reason words and six lifecycle cases); the committed record's `ssr-fixture-b0` row answering `cannot-tell`/`no-paired-entry` with no cost; FINAL.md SC3.
- **Confidence**: high

### One pure join and one lazy panel surface render only the join's answer, and the one new surface moves every enumerating pin in the same landing without declaring a sentence

- **Decision**: `apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts` renders the join's state word, the block facts, the resource URL plus `transferSize` only where the join answered them, the stated limit and the closed reason word otherwise, from a short label table with no cause, remedy, schematic, suggestion, sentence or identity the answer did not carry; the surface moves `PANEL_SURFACES` 40 to 41, `LOADERS` 40 to 41, written route literals stay 10, `orderedPaths` 50 to 51, `research/raw/m061-surface.json` to 41/41/51 with its 19th surface row, the copy record keeps 31 surfaces and 213 sentences, digest rows stay 204, `FACTS['defer-payload-cost']` at `panel-demo.ts:1555-1588` is the join's answer over the committed record re-derived by `panel-demo.spec.ts`, and the route-table and citation-line pins (`app.spec.ts`, `chat-entry.component.spec.ts`, `page-picker.component.spec.ts`, `panel-demo.spec.ts`, `scripts/panel-routes.test.mjs`) move in the same landing.
- **Runner-up**: render prose sentences, a digest row, a cause, remedy or suggestion in the pane; add a second surface, route or loader key; format, round, trim, case-fold or HTML-escape the URL or number; let the join read the DOM or a page global; or leave the M061 surface record, copy-record row or ordered-path pins at their old counts.
- **Evidence**: INTENT C5 and SC4 (E15-E18, E23, N8-N9); `def-s1-byte-cost.md`; `scripts/defer-payload-pane.test.mjs` (15/15, printing 41 surfaces, 41 loader keys, 10 written routes, 51 ordered paths, 204 digest rows, 31 copy-record surfaces and 213 sentences, 19 M061 surface rows); `research/raw/m061-surface.json` counts and 19 surface rows; `research/raw/m048-surface-copy.json`; FINAL.md SC4 (`Surface: panel`).
- **Confidence**: high

### The initial-bundle ceiling is not widened: M081's measured 20-byte eager share is declared as 0.02 kB over the M079 move and proved against the derived 611.41 kB ceiling

- **Decision**: `EXPECTED_INITIAL_BUDGET` stays `{"maximumWarning":"520kb","maximumError":"1mb"}` and `PRE_MILESTONE_INITIAL_KB` stays 535.44; `MILESTONE_BUDGET_MOVE` declares `{"milestone":"M081","costKb":75.97,"ceilingKb":611.41}` over the M079 move `{"milestone":"M079","costKb":75.95,"ceilingKb":611.39}` with its reason and byte evidence — the eager `main.js` growing 20 B (162,334 B to 162,354 B) for the new route name, a plain build measuring 611,406 B (611.41 kB) over 11 eager files against the 611,410 B ceiling with 4 B of slack — and a total one byte past the ceiling fails naming the byte and the ceiling.
- **Runner-up**: raise `EXPECTED_INITIAL_BUDGET` or `PRE_MILESTONE_INITIAL_KB` without a measured share, widen the tolerance, hide the route name behind a written route outside the shared `loadPanelDemo` loader, or move the surface out of the eager `FACTS` table so the share is not measured.
- **Evidence**: INTENT C5 and SC5 (E19, N11); `scripts/panel-bundle-budget.test.mjs:81-139`; `scripts/defer-payload-unchanged.test.mjs` E19 (measured 611,406 B, ceiling 611,410 B, slack 4 B, main.js 162,334 B to 162,354 B, one-byte-past-ceiling mutant red); `.project/build/verify-ledger.jsonl:14` build output (`Initial total 611.41 kB`, 91.41 kB over the 520.00 kB warning); FINAL.md SC5.
- **Confidence**: high

### Every record is written by its own armed writer, declared in the 45-row manifest and re-derived in dependency order, with head-pinned records declared through their reader suites

- **Decision**: the three M081 records are written only by their armed writers under `M081_CAPTURE=1` and declared last in `scripts/recordings.json` (42 rows at the baseline head to 45 rows), every suite added or changed carries its `SUITE_DIFF_REASONS` row at `scripts/gate-integrity.test.mjs:3594`, each staled record (the M048/M061 surface records, M044/M059/M055 shape records, M056 stability record and M076/M077/M078 story fixture records) is re-derived only by its own armed writer in dependency order (T009 before T010, T010 before T011 and T012, T011 before T012, T012 before T013) and is byte-stable on a second armed run, a task whose declared file would name a head-pinned recording declares the reader suite instead of editing the record, and the evidence artifacts (FINAL.md, final-gap-1.md, the verify ledger, this SYNTHESIS.md) stay uncommitted until the single ship commit.
- **Runner-up**: hand-edit a record or its `capture.head`, re-derive a shape or fixture record before the landing that stales it, drop or reorder a baseline manifest row, add a suite without its `SUITE_DIFF_REASONS` row, declare a head-pinned record directly in a task whose landing head differs from `capture.head`, or commit evidence before archiving (which makes `archive_milestone.py prepare` refuse because the reviewed HEAD would differ from HEAD).
- **Evidence**: INTENT C5 and SC5 (E20, E22, N11); `scripts/recordings.json` (45 rows); `scripts/defer-payload-unchanged.test.mjs` E20 (`SUITE_DIFF_REASONS` 155 rows, seven milestone suites appended after the 148 baseline rows) and E22 (re-running each armed writer twice and unarmed left every record byte-identical by sha256 with `wrote [false,false,false]`); the re-derived record sha256 values in `FINAL.md` SC5 and `## Settled` item 10; `.project/build/verify-ledger.jsonl` lines 1-14 each `result: pass`.
- **Confidence**: high

## For the planner

- **Wave-1 blockers**: the riskiest assumptions were burned down before any product code landed. First, the roadmap premise was falsified by measurement (INTENT C1-C4; `def-s1-byte-cost.md`): the defer block record carries no chunk name, URL, byte size or timestamp, Resource Timing carries no block identity, no recorded join exists, and the SSR fixture has no installed `node_modules` and no `dist` build, so the milestone writes its own record from the two existing reads and cannot claim a live capture. Second, the single published field list had to be fixed before the join — nine `DeferBlockData` fields, six Resource Timing fields, five pairing fields (`observation`, `pairs`, `blockId`, `entryId`, `completed` at `extension/defer-payload-cost.js:56-81`) — with the record and join lists asserted in one place. Third, the panel pin census at the baseline head (40 surfaces, 40 loader keys, 10 written routes, 50 ordered paths, 204 digest rows, 31 copy-record surfaces, 213 compared sentences, 18 M061 surface rows, budget move M079 75.95 kB at the 611.39 kB ceiling with 611,386 B measured and 4 B slack) fixed what one new surface would move and what it must not.
- **Walking skeleton**: T001 measured the baseline, landed the shared pure readers `scripts/defer-payload-readers.mjs` and published `research/raw/m081-defer-payload-cost-inputs.json` (30,982 bytes, sha256 `5f0bdde1…`, `capture.head` `425fb5d2`) with its manifest row; T002 landed the pure join `extension/defer-payload-cost.js` and the one record `research/raw/m081-defer-payload-record.json` (3,542 bytes, sha256 `86a985bd…`) and `scripts/defer-payload-cost.test.mjs` (SC1); T003 landed `scripts/defer-payload-record-shape.test.mjs` (12 tests, SC2, held-out E8); T004 landed `scripts/defer-payload-cannot-tell.test.mjs` (13 tests, SC3); T005 landed the one surface `apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts`, moved the enumerating pins and the M061 record and declared the budget move, with `scripts/defer-payload-pane.test.mjs` (15 tests, SC4); T006 landed `scripts/defer-payload-unchanged.test.mjs` (19 tests, SC5, held-out E22); T007 wrote the census suite and `research/raw/m081-verdict-claims.json` (162,707 bytes, sha256 `aad10caa…`, 5 criteria, 23 edges); T008 landed the census manifest row and proved the manifest; T009-T012 re-derived the staled fixture, story and shape records; T013 re-derived the stability record, re-captured the census at landing head `b334115b` and ran the project verify green at `e46fb4804a39e92e83431d64287315a80458e438` (ledger line 14, `result: pass`, exit 0), whose head is the reviewed head.
- **Pitfalls → tasks**: the measured premise falsification (C4) means no task may cite a defer block record field that does not exist — the next milestones M082-M085 inherit only the DEF-S2 fired-trigger cannot-tell, the DEF-S3 DOM-containment nesting with load-order cannot-tell, the DEF-S4 error-state-without-cause answer and the DEF-S5 cannot-tell-only re-slice. Every record this branch writes or stales moves counts others pin: `research/raw/m081-defer-payload-cost-inputs.json` pins the baseline 40/40/10/50/204/31/213 counts, the budget constants, the 42 manifest rows, `SUITE_DIFF_REASONS` line 3594 and the dependency snapshot at its `capture.head`; `research/raw/m081-verdict-claims.json` pins the five owning suites' declaration counts (27, 12, 13, 15, 19); `research/raw/m044-gate-shapes.json` enumerates every suite's declarations and cited lines; and M081's three manifest rows move the recordings-row readings the M076/M077/M078 records carry — so each staled record needs its own armed writer in dependency order (T009 before T010; T010 before T011 and T012; T011 before T012; T012 before T013) rather than a hand edit. A task whose declared files would name a head-pinned recording whose `capture.head` is not the landing head declares the reader suite instead (`scripts/defer-payload-cost-inputs.test.mjs` for T013) and exempts the record in its Log; T013 declares `research/raw/m081-verdict-claims.json` beside the verify because the verify's first leg opens it. The budget moves only by a declared measured share (0.02 kB, 20 B in `main.js`, ceiling 611.41 kB / 611,410 B with 4 B slack) and never by a raised ceiling; `extension/panel/index.html` is tracked build output the extension rebuild rewrites and every task whose Verify rebuilds the extension restores it with `git checkout -- extension/panel/index.html`; the M061 and M048 surface records are re-derived by `scripts/copy-check.test.mjs` under `M061_CAPTURE=1` and `M048_CAPTURE=1`, the gate-shape and record-shape records by `scripts/gate-integrity.test.mjs` (`M044_CAPTURE=1`), `scripts/teardown-leak-shapes.test.mjs` (`M059_CAPTURE=1`) and `scripts/tutor-record-shapes.test.mjs` (`M055_CAPTURE=1`), and the stability record by `scripts/gate-stability-record.test.mjs` (`M056_CAPTURE=1`).

## User rulings

- No milestone-specific user ruling is recorded in INTENT.md or STATE.md for this milestone. The
  governing authority is the owner's standing autonomous grant quoted in `AGENTS.md:67-77`: "A
  fresh session should be able to run `/gsd-path @
  ~/.commandcode/prompts/deepseek-v4_1-flash-gsd-path-orchestrator.prompt.md` to complete the next
  milestone end-to-end without a human-in-the-loop, with full milestone decision authority." It
  applies to every milestone in this program, and STATE.md's log lines 1647-1658 record the
  generation 5 roadmap approval and this milestone's intent approval, plan approval and ship gate
  without any separate ruling line.
- The pre-approval probe for this milestone is recorded in INTENT C6: `lars-gsd.bat preapprove
  --repo D:\projects\sandbox\angular-ai-devtools --grant intent,plan --dry-run` refuses with
  `pre-approval is recorded only before milestone intent approval (milestone: defer-payload-cost);
  use plan-approve for the plan gate` because the milestone was already named by the Generation 5
  roadmap approval, and `workflow_run.py preauthorize --kind intent` exits 1 with `{"next": "ask
  the owner at this gate", "reason": "pre-approval covers only the quick lane", "status":
  "blocked", ...}` — recorded as expected for the standard lane. STATE.md's last `pre-approval:
  {"kinds": ["intent", "plan"]}` line (line 1635, 2026-12-16, before M080's ship) is the record
  `lars-gsd.ts`'s `grantRecorded` reads after the last router-bind log line. The delegated
  narrowing in C4 (SC1 narrowed to the record's paired entry; SC2 keeping the two existing reads;
  SC3 strengthened with shared-entry and missing-`transferSize` cannot-tell; M085 re-scoped) is
  recorded under that standing grant and the brief's delegation, not under a milestone-specific
  ruling.

## Still unknown

- No live browser panel drive and no live defer-chunk capture are claimed. `chrome.devtools` is
  undefined outside DevTools and a `devtools://` target is not a page Playwright surfaces
  (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`, `DEVTOOLS_PANEL_LIMIT`), so
  every proof is node-side reading of committed text and records with in-memory mutants. N12 (the
  judgment prohibition) holds: `scripts/defer-payload-unchanged.test.mjs:3093` scanned 122 test
  titles over the 7 milestone suites against 5 claim patterns and 35 joined claim needles with
  none claiming a panel drive, a browser profile, a served fixture or a live capture, and the
  record's own `labelledSample.statement` says "no live capture was taken".
- The SSR fixture's actual deferred chunk byte size was never measured: `spikes/ng222-ssr/node_modules`
  is absent and no `dist` build exists, so the fixture was not installed, built or served, and
  whether a live observation window captures exactly one resource entry for the defer block (and
  whether its `transferSize` is non-zero under the dev server or cache) is unmeasured
  (`def-s1-byte-cost.md` `## What this does not settle`).
- The SSR fixture's committed block `ssr-fixture-b0` has no paired resource entry and is the
  cannot-tell case; the positive case is proven node-side over the labelled paired sample
  (`labelled-sample-b0` paired with `labelled-sample-e0`) derived from the two committed
  observations, not from a live page (`research/raw/m081-defer-payload-record.json:109-113`).
- The pairing is an observation-window pairing, not a chunk identity: neither the defer block
  record nor Resource Timing carries the other's identity, so a block paired with a completed
  entry inside the record's window may not in fact be the resource that block loaded. That limit
  is stated in the answer (`observation-window-pairing-no-recorded-chunk-identity`) and in the
  roadmap entry's own risk (`.project/ROADMAP.md:2763`); a shared entry or block answers
  cannot-tell rather than a per-block cost.
- `encodedBodySize` and `decodedBodySize` values and cross-origin Resource Timing exposure without
  `Timing-Allow-Origin` are not measured in this repository; the Resource Timing buffer is capped
  at 250 entries with oldest kept and newest dropped, and `resource-buffer-full` is the named
  absence when an entry was dropped (`research/spikes/s13-answer.md:111,182-192`).
- The deferred sibling slices remain shaped by their research answers and not proven here: M082
  cannot name the trigger that fired because the defer record carries only the configured trigger
  strings (`def-s2-trigger-evidence.md`); M083 can only infer nesting from `hostNode`/`rootNodes`
  DOM containment and must report load order as cannot-tell (`def-s3-nesting.md`); M084 can read
  `state: "error"` and `hasErrorBlock` but no error cause or message (`def-s4-error-state.md`);
  and M085 is re-scoped to cannot-tell-only because `def-s5-layout-shift.md` is `unresolved` — no
  layout-shift measurement or product reader exists in this repository and the fixture was not
  driven.
- Whether `tDetails.debug.triggers` is populated in every production build is unmeasured: the
  committed defer observation is a dev-mode page (`research/16-ssr-runtime.md:6`), and the SSR
  fixture's committed observation measures one block with the two triggers `hydrate on
  interaction` and `on idle`; custom `when` triggers and other Angular trigger spellings were not
  measured (`def-s2-trigger-evidence.md` `## What this does not settle`).
