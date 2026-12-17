# Decision synthesis — M080 show-1-showcase-stories

Written at the ship head `415c68e182ff766ca15bc9ee0ecffeb322b652ea` from evidence in the
tree. This milestone ran no separate research phase: INTENT.md's `## Open questions` answers
"none for research or decide" and states the eight measurements its own define raised in
`## Corrections` (C1-C8), so the questions this synthesis answers are the ones those
corrections and the landed tasks' measured verifies raised. Each is answered here from the
record T001 wrote and T005-T013 re-derived (`research/raw/m080-showcase-stories-inputs.json`,
`research/raw/m080-verdict-claims.json` and the fixture, shape and stability records they
cite), the declaration, stories, suites and readers the tasks landed, the review artifacts
collected at this head and the project verify ledger entry at this head. Every reading below
names the record, suite, log or command that produced it; nothing here is recalled from
memory.

## Settled

1. Is the Storybook installed, and did any showcase story exist before this milestone? Answer:
   the premise is falsified by measurement (INTENT C1, C3). `@storybook/angular` is declared and
   not installed: `grep -n -i storybook package.json` prints only `42:    "@storybook/angular":
   "11.0.6",` and no npm script mentions Storybook — `scripts/showcase-test-chain.test.mjs`
   reads `19 npm script(s) over 5 test chain stage(s) scanned: no test-storybook, storybook test,
   @storybook/addon-vitest, @storybook/test-runner or test:stories name`; `grep -c -i storybook
   package-lock.json` prints `2` (the root devDependencies entry at `:34` and the locked
   `node_modules/@storybook/angular` entry at `:8904-8907`, `"version": "11.0.6"`); `ls
   node_modules/@storybook` prints `No such file or directory`, and the record holds
   `pin.installed.present: false`. `.storybook` holds exactly two files: `main.ts` (6 lines, 355
   bytes at the record's capture head `2d852260e668eeb03cd142c7ef754e020985315b`, sha256
   `1bf96299…`, one `stories` list, no `framework`, no addons) and `preview.ts` (5 lines, 249
   bytes, sha256 `0888a697…`, naming only `../apps/angular-ai-devtools/src/styles.css`). At that
   baseline head the one glob was `../apps/angular-ai-devtools/src/ds/*.stories.ts` and
   `git ls-files '*.stories.*'` printed the five design-system story files M078 landed
   (`answer-block`, `confirm-dialog`, `shell`, `toast`, `tooltip`); no showcase story, file, route
   or story kind existed — the only `showcase` matches in the tree are M078's own refusal mutants
   (`scripts/ds-storybook-app.test.mjs:1309-1343`, `scripts/ds-story-mutants.test.mjs:2926-2948`).
   The six "panel surfaces" are the six explainer surfaces M070 recorded —
   `n1-update-cause`, `n2-signal-provenance`, `n3-di-doctor`, `error-explainer`, `interop` and
   `stale-view` (`apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:185-225`,
   `research/raw/m070-answer-blocks.json` 17,488 bytes, sha256 `6b91da7b…`, schema
   `m070-answer-blocks/v1`) — and the recorded facts are the fixtures that one suite drives them
   with: the answer `The answer the record was taken with.` at `:166`, the `AppCounter` cycle
   `cycle()` at `:360-382` (template node `1` `AppCounter template`, signal node `2` `count`, edge
   consumer `1` producer `2`, `changedNodeIds: ['2']`, `changeDetection: 0`), `diPath()` at
   `:393-410` (`CartComponent`, `ElementInjector` with a `CartService` provider and
   `EnvironmentInjector`, `available: true`), the captured error `{code: 'NG0100', message:
   'expression changed after it was checked', component: 'CartComponent', timestamp: 1}` at
   `:472-485`, the graph `{nodes: [{id: 'node-1', label: 'toSignal.source'}], edges: []}` at
   `:488-496` and the finding `{nodeLabel: 'cart', field: 'total', component: 'CartComponent',
   pattern: 'direct write in subscribe callback'}` at `:500-510`. `panel-demo.ts:81`'s `FACTS`
   carries 24 keys and names 0 of the six (`recordedFacts.facts` `count: 24`, `namedSurfaces: []`,
   `namedCount: 0`) — the intent's C5 said 37; the measurement says 24, and both the record and the
   suites state the measured 24. The whole proof is node-side text reading and in-memory mutants:
   no Storybook server, manager page, preview iframe, served page or browser tab is started,
   opened or driven by any criterion, assertion or test title (C1, C7; `DEVTOOLS_PANEL_LIMIT`,
   `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`).
2. What is the one showcase inventory declaration, and what do the six stories carry? Answer:
   `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` (3,472 bytes) publishes
   `SHOWCASE_SURFACES` at `:33` with exactly six rows in the order the answer-record suite stands
   them — `n1-update-cause` (`N1UpdateCauseComponent`, `app-n1-update-cause`) at `:35`,
   `n2-signal-provenance` (`N2SignalProvenanceComponent`, `app-n2-signal-provenance`) at `:42`,
   `n3-di-doctor` (`N3DiDoctorComponent`, `app-n3-di-doctor`) at `:51`, `error-explainer`
   (`ErrorExplainerComponent`, `app-error-explainer`) at `:58`, `interop` (`InteropComponent`,
   `app-interop`) at `:65` and `stale-view` (`StaleViewComponent`, `app-stale-view`) at `:72` —
   five fields each in order (`surface`, `component`, `selector`, `source`, `story`), no seventh
   row and no second copy (`396 file(s) under apps/ and scripts/ examined, 396 carrying code, 0
   second copies`). The six showcase story files under
   `apps/angular-ai-devtools/src/showcase/` are 1,165 B (`error-explainer`), 1,028 B (`interop`),
   1,980 B (`n1-update-cause`), 2,012 B (`n2-signal-provenance`), 1,777 B (`n3-di-doctor`) and
   1,162 B (`stale-view`); each carries one verbatim relative import from its row's own source
   path at line 7 (`../app/n1-update-cause.component` and its five neighbours), the `title`
   `'Panel Showcase/<surface>'` at line 10, `component` as the default export's `component` at
   line 11, the recorded answer and fact as args, and three named variants each — `Default`,
   `AnswerShown` and `CycleRecorded` for n1 and n2, `DiPathAvailable` for n3, `ErrorCaptured` for
   error-explainer, `GraphProcessed` for interop and `FindingReported` for stale-view.
   `scripts/showcase-inventory.test.mjs` (57,885 bytes) passes 16 tests covering E1-E5 (held-out
   E5) and N1-N2, including the neighbouring-component, in-story-copy, absent-story,
   trim/case-fold/normalise/coerce, second-row-list, seventh-row (`story-explain`,
   `panel-demo`, `material-aria`) and removed-row mutants; 162 panel source files were examined
   and none imports `showcase-surfaces.ts`.
3. Does the one Storybook configuration now host the showcase stories beside the design system's,
   and what did the pin and the M078 suites owe? Answer: yes, measured as text. `.storybook/main.ts`
   is 513 bytes at this head and declares at `:7` the one story glob list with the single glob
   `../apps/angular-ai-devtools/src/**/*.stories.ts` over the one `.storybook` directory, with no
   `framework` and no addons; it resolves to exactly 11 files — the five DS story files plus the six
   showcase story files — and no other file (`EXPECTED_STORIES = 11` at
   `scripts/ds-storybook-app.test.mjs:72`, `EXPECTED_STORY_GLOB` at `:69`; `DS_COMPONENTS` rows 5,
   `SHOWCASE_SURFACES` rows 6). `.storybook/preview.ts` is unchanged at 249 bytes and still names
   only `../apps/angular-ai-devtools/src/styles.css` at `:3`. `@storybook/angular` stays `11.0.6`
   identically at `package.json:42`, `package-lock.json:34` and the locked entry `:8904-8907`, and
   `node_modules/@storybook` stays absent — nothing was installed. The M078 pins moved by the glob's
   new resolution were re-baselined in the same landing: `EXPECTED_STORY_GLOB` and
   `EXPECTED_STORIES` in `scripts/ds-storybook-app.test.mjs` with its mutants,
   `scripts/ds-story-mutants.test.mjs`, `scripts/m078-verdict-claims.test.mjs` and the armed
   re-derivation of `research/raw/m078-ds-story-inputs.json` and
   `research/raw/m078-verdict-claims.json`, while `DS_COMPONENTS` keeps exactly five rows
   (`apps/angular-ai-devtools/src/ds/ds-components.ts:29,35,41,47,54`, `EXPECTED_ROWS = 5` at
   `scripts/ds-story-variants.test.mjs:52`). `scripts/showcase-storybook.test.mjs` (42,214 bytes)
   passes 6 tests covering E15-E17, with `ds-storybook-app` 13/13, `ds-story-mutants` 22/22 and
   `ds-story-variants` 14/14; N5, N6 and N10 hold.
4. Do any showcase stories run in `npm test`? Answer: no, proved by reading the chain as text.
   `scripts/showcase-test-chain.test.mjs` (64,962 bytes) passes 14 tests covering E11-E14 (E14
   dismissed as concurrency) and N4, and prints `5 stage(s), 8 glob(s) (6 chain globs, 1 panel
   include, 1 panel exclude) and 6 showcase story file(s): 48 application(s), 0 match(es)` — the
   five `scripts.test` stages (`node --experimental-strip-types --test "scripts/**/*.test.mjs"
   "extension/**/*.test.mjs" "src/**/*.test.ts" "src/**/*.spec.ts"`, `node
   scripts/run-user-scope-tests.mjs`, `npm run test:skills`, `npm run test:app`, `npm run
   test:held-out`), the panel test target in `apps/angular-ai-devtools/project.json`
   (`@angular/build:unit-test`, include `**/*.spec.ts`, exclude `**/*.node.test.ts`) and the
   held-out corpus glob, each applied to the six showcase stories with zero matches. No Storybook
   runner, `@storybook/addon-vitest`, `@storybook/test-runner` or `test:stories` script exists; the
   six stories and the declaration carry no `play` function, no interaction test and no
   `@storybook/*` import. The wired-stage, `test:stories`, runner-option, stories-include,
   `*.spec.ts` story, empty-chain and play/interaction mutants all redden naming the stage or glob
   they added.
5. What are the readers, and what does each suite read? Answer: `scripts/showcase-stories-readers.mjs`
   (63,568 bytes) publishes eight pure readers, each handed only its texts —
   `maskStringLiterals` (`:867`), `readStorybookConfig` (`:885`), `readDsInventory` (`:944`),
   `readStory` (`:1006`), `readTestChain` (`:1163`), `readPanelPins` (`:1384`),
   `readSurfaceSpec` (`:1568`) and `readRecordedFacts` (`:1796`). Six suites over them:
   `scripts/showcase-inventory.test.mjs` 16 tests, `scripts/showcase-data.test.mjs` (78,914 bytes)
   11 tests covering E6-E10 (held-out E10) and N3, N9, `scripts/showcase-test-chain.test.mjs` 14
   tests, `scripts/showcase-storybook.test.mjs` 6 tests, `scripts/showcase-panel-unchanged.test.mjs`
   (102,294 bytes) 14 tests covering E18-E20 and N7, N8, N11, and
   `scripts/showcase-stories-inputs.test.mjs` (122,444 bytes) 24 tests in 3 `describe` blocks — the
   measurement suite, whose unarmed run at this head prints `tests 24 / suites 3 / pass 24 / fail 0`.
   All seven milestone suites carry their `SUITE_DIFF_REASONS` rows
   (`scripts/gate-integrity.test.mjs:3594`) and `103 test title(s) over 7 suite(s)` this milestone
   adds claim no drive.
6. What did the panel, the bundle, the type-check scope and the extension reading show? Answer:
   unchanged in every pinned count. `scripts/showcase-panel-unchanged.test.mjs` prints `40
   PANEL_SURFACES names, 10 written route literals, 40 LOADERS keys, 50 ordered paths, 204 digest
   rows, 31 copy-record surfaces and 213 compared sentences`, agreeing with
   `research/raw/m061-surface.json` (`{"panelSurfaces":40,"loaderKeys":40,"orderedPaths":50,
   "digestRows":204,"copyRecordSurfaces":31,"copyRecordSentencesCompared":213}`). The budget keeps
   `EXPECTED_INITIAL_BUDGET {"maximumWarning":"520kb","maximumError":"1mb"}`,
   `PRE_MILESTONE_INITIAL_KB 535.44` and `MILESTONE_BUDGET_MOVE {"milestone":"M079","costKb":75.95,
   "ceilingKb":611.39}` — a 611,390 B ceiling holding the measured 611,386 B with 4 B of slack and
   no new share, `scripts/panel-bundle-budget.test.mjs:81-83,103,110-112`. Every showcase story is
   a `.stories.ts` file, never `panel-*.ts`, imported by no panel entry (`main.ts` boots `app.ts`),
   and imports no `@storybook/angular`, so `npm run check:panel` (`tsc -p
   apps/angular-ai-devtools/tsconfig.check.json`, include `src/**/*.ts`, `src/**/*.d.ts`)
   type-checks all six. The extension reading is untouched: `3 content_scripts declarations, 10
   manifest entries, 7 RELAYED_TYPES and 12 message types over 56 extension runtime file(s)`, the
   fixture tree has `53 tracked spikes/ng222-app file(s)`, the six surface sources and the three
   M079 prompt-capability files hash to the measurement record at its capture head, `349 real files
   were byte-identical by sha256 at the end`, and the record discipline reads `42 recordings
   manifest row(s), 9 declared record(s)`, `storyFiles: 11` on both
   `research/raw/m076-story-gap-inputs.json` and `research/raw/m077-story-explain-inputs.json`.
7. What do the two M080 records carry, and what does the recordings manifest hold? Answer:
   `research/raw/m080-showcase-stories-inputs.json` is 24,720 bytes, sha256
   `92354fb53262484465fad6742314bb413124aa04673941a79c29c8b064152cb2`, schema
   `m080-showcase-stories-inputs/v1`, `capture.command` `M080_CAPTURE=1 node --test
   scripts/showcase-stories-inputs.test.mjs`, `capture.head`
   `2d852260e668eeb03cd142c7ef754e020985315b`, carrying `storybook`, `pin`, `designSystem` (five
   rows and the five DS story readings), `surfaces` (six rows with source sha256), `recordedFacts`,
   `panelPins`, `m078Pins` and `recordings`; its unarmed run re-derives every invariant field from
   the tree at `capture.head` and asserts the record is exactly that derivation. Its armed writer
   is byte-stable on a second run. `research/raw/m080-verdict-claims.json` is 160,856 bytes, sha256
   `e67f8c836a383c8a4d907634de0759a162a2b2eeabdde9828b4ff4e6f804d1ed`, schema
   `m080-verdict-claims/v1`, `capture.command` `M080_CAPTURE=1 node --test
   scripts/m080-verdict-claims.test.mjs`, `capture.capturedAt` `2026-12-16T21:39:07.796Z`,
   `capture.head` `aa54e9d447d33b5c4a129012cda80922dab2544d`: 5 criteria claims SC1-SC5 (criterion
   characters 1,597, 1,784, 1,349, 1,484 and 2,162, each ruled `not-required`) and 20 edge claims
   E1-E20 with E5 and E10 held-out and the dismissed concurrency edge E14 carried with its
   disposition cell as written, `evidence.plan.disagreements` `[]`, and the five cited suites
   pinned to 16, 11, 14, 6 and 14 test declarations. It was first written by T007 at 160,856 bytes
   sha256 `2be44fba…` and re-captured in T013 at `aa54e9d4`, only `capture.head` moving; the census
   suite passes 16/16 at this head. `scripts/recordings.json` (6,315 bytes, sha256 `649b8ff5…`)
   carries 42 rows, M080's two rows last: the measurement record from T001 and the verdict-claims
   record added by T008 (41 → 42 rows), with the deleted-row and re-armed-row mutants reddening by
   name.
8. What did T009-T013 re-derive, and what did the project verify measure at this head? Answer:
   each staled record was re-derived only by its own armed writer, byte-stable on a second armed
   run and never hand-edited. T009 updated the story fixture readings and re-derived
   `research/raw/m076-story-gap-inputs.json` (3,825 bytes, sha256 `132148bb…`, `storyFiles` 11,
   `storyGap.matches` 271) and `research/raw/m077-story-explain-inputs.json` (5,488 bytes, sha256
   `fa16f6f4…`, `storyFiles` 11, `recordingsRows` 41). T010 re-derived
   `research/raw/m044-gate-shapes.json` (404,348 bytes, sha256 `b67e57b7…`, reading 254 archive
   references over 264 suites of 488 listed files across 79 archives) and
   `research/raw/m059-record-shapes.json` (59,302 bytes, sha256 `1f9d67e1…`, `capture.head`
   `b556aca7`). T011 re-derived `research/raw/m055-record-shapes.json` (309,690 bytes, sha256
   `020e0754…`, `capture.head` `5865081e`, 38 verdict-claims records and 9 surface records) and
   `research/raw/m076-story-gap-inputs.json` again. T012 re-read
   `research/raw/m077-story-explain-inputs.json` once more (`matches` 1019 → 1020) and
   `research/raw/m078-ds-story-inputs.json` (6,786 bytes, sha256 `351eccb8…`, `recordingsRows` 41,
   `measured.testChain.storyGlobMatches` 0). T013 re-derived `research/raw/m056-gate-stability.json`
   (6,750 bytes, sha256 `474a56ec…`, `capture.head`
   `b1df2116aa1889ab106045857d784e536ef657c1`, with the archive stage printing `0 finding(s), 7
   mention(s)` and fix-record 3 of 3 green) from the carrier commit `aa54e9d4`, re-derived
   `research/raw/m044-gate-shapes.json` and `research/raw/m078-ds-story-inputs.json` after its
   declared-suite edits, and ran the project verify. The project verify at
   `415c68e182ff766ca15bc9ee0ecffeb322b652ea` (`.project/build/verify-ledger.jsonl` line 14, schema
   `gsd-path/verify-ledger/v2`, recorded `2026-12-17T00:51:09+00:00`, command `node
   scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run
   check && npm test`) records `result: pass`, `exit_code: 0`: the build printed `Initial total
   611.38 kB` with the 520.00 kB budget warning (91.39 kB over, inside the declared 611.39 kB
   ceiling); `npm run check` passed every stage including `gate:verification`,
   `gate:archive-paths`, `gate:fix-record` and `format:check`; `npm test` reported node `--test`
   3058 tests in 439 suites, 3058 pass, 0 fail; `run-user-scope-tests` 60 tests in 9 suites, 60
   pass; `test:skills` 320 tests, 320 pass; `test:app` 47 test files, 529 tests passed;
   `test:held-out` 22 suites, 22 passed, 0 failed, 85 tests, 85 passed in 13m 54s. All 14 ledger
   entries — T001-T013 and the project verify — record `result: pass`.
9. Which gaps waited for later tasks, and how were the task closures amended? Answer: two gaps
   waited and landed in the tasks planned for them rather than by editing an active contract in
   place. First, the plan's pinned-file closure named head-pinned recordings written by armed
   writers (`research/raw/m070-answer-blocks.json`, `m078-ds-story-inputs.json`,
   `m078-verdict-claims.json`, `m077-story-explain-inputs.json`, `m076-story-gap-inputs.json`,
   `m059-record-shapes.json`, `m055-record-shapes.json`,
   `research/raw/m080-showcase-stories-inputs.json`); `land` refuses a declared recording whose
   `capture.head` is not the landing head, so each task instead declares and re-runs the reader
   suite that reads the record — `scripts/showcase-stories-inputs.test.mjs` (T002, T003, T004, T005,
   T006, T007, T008, T009, T010, T011, T012, T013) and
   `scripts/showcase-panel-unchanged.test.mjs` (T007-T013), with `scripts/showcase-data.test.mjs`
   declared by T008 for the M070 record — and exempts the record in its Log, touching no record;
   every amendment is a `state:` commit in first-parent history (T002 2, T003 1, T004 1, T005 2,
   T006 1, T007 2, T008 4, T009 2, T010 2, T011 2, T012 2, T013 6 — 26 task-amendment commits
   beside four branch-binding `state:` commits), and no active contract was edited in place.
   Second, T007's census landing had to keep every earlier pinned count: `scripts/tutor-answer.test.mjs`
   adds M080 to the self-held claim-list list and `scripts/tutor-signals-shapes.test.mjs` adds M080
   to `LANDED_SINCE` and names `research/raw/m080-showcase-stories-inputs.json` in
   `GRAPH_RECORDS_SINCE` (the constant at `:530`, iterated at `:569`), so the measurement record's
   two graph-bearing objects and one consumer/producer edge pair are counted beside the M057
   recording rather than folded into it; both suites stand in every task's declared files, and
   T013 declares `scripts/m080-verdict-claims.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`,
   `scripts/showcase-panel-unchanged.test.mjs`, `research/raw/m080-showcase-stories-inputs.json`,
   `research/raw/m078-ds-story-inputs.json` and `research/raw/m044-gate-shapes.json` before its
   own re-derivations. The landed task heads in the ledger are `2d852260`, `a0026d59`, `a8c517e6`,
   `d8e2caa1`, `aed340f1`, `ffb76976`, `5dd77b73`, `1257b617`, `f0828760`, `b556aca7`, `5865081e`,
   `f5230e16` and `aa54e9d4` (ledger lines 1-13, each `result: pass`), T013's carrier commit for the
   stability record is `aa54e9d4` and its final landing is `e1f63bce`; the thirteen wave reviews
   each record `Wave verdict: pass` at `e1f63bce`, and the two commits between that head and
   `415c68e1` (`cbd2d4cb review: M080 wave reviews`, `415c68e1 build: complete milestone`) change
   only `.project/` paths.

## Decisions

### One declaration enumerates the six measured explainer surfaces, and six showcase stories import the shipped components verbatim over their own recorded facts

- **Decision**: `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` publishes
  `SHOWCASE_SURFACES` — six rows and no seventh, one per measured explainer surface, holding the
  surface name, the exported component class, the selector verbatim, the source path and the story
  path — and every suite answers its rows from that one declaration; the six
  `apps/angular-ai-devtools/src/showcase/*.stories.ts` files exist as `.stories.ts` files, each with
  one verbatim relative import from its row's source path, `component` as the default export's
  `component`, three named variants, and the recorded answer and fact as args; no second row list
  exists and no story renders a copy.
- **Runner-up**: declare the rows inside each suite, add a seventh row for `story-explain` or a
  `panel-demo` surface, give the story its own component or template copy, point a story at a
  neighbouring component, or make a showcase story a `DS_COMPONENTS` row.
- **Evidence**: `scripts/showcase-inventory.test.mjs` (16 tests, all pass) holds E1-E5 (held-out
  E5) and N1-N2, including the neighbouring-component, in-story-copy, absent-story,
  exact-code-point, second-row-list, seventh-row and removed-row mutants; FINAL.md SC1.
- **Confidence**: high

### Each showcase story's declared data is its own surface's recorded fact, compared as exact code points, and never the panel demo's FACTS

- **Decision**: each story's declared data equals the fixture the one six-surface suite drives that
  surface with — the `AppCounter` cycle for `n1-update-cause` and `n2-signal-provenance`, the
  `CartComponent` `diPath` for `n3-di-doctor`, the `NG0100` error for `error-explainer`, the
  `node-1`/`toSignal.source` graph for `interop`, the `cart`/`total` finding for `stale-view` and
  the answer `The answer the record was taken with.` for every surface — derived from
  `explainer-answer-record.spec.ts` as committed text and compared value for value as exact code
  points, with no trimming, case folding, Unicode normalisation, HTML interpretation or coercion;
  `panel-demo.ts:81`'s `FACTS` carries 24 keys naming 0 of the six and is not a source.
- **Runner-up**: inline different data, borrow a neighbour's fact or a `FACTS` key, invent or default
  a fact, normalise before comparing, or claim a story's data was captured live or answered by a
  real model.
- **Evidence**: `scripts/showcase-data.test.mjs` (11 tests, all pass) holds E6-E10 (held-out E10)
  and N3, N9, printing `answer "The answer the record was taken with."; cycle AppCounter x2; diPath
  CartComponent; error NG0100; graph node-1/toSignal.source; finding cart/total; FACTS 24 key(s)
  naming 0 of the six surfaces`; `research/raw/m080-showcase-stories-inputs.json` `recordedFacts`;
  FINAL.md SC2.
- **Confidence**: high

### No showcase story runs in `npm test`, proved by reading the chain as text with a named reading rather than a vacuous pass

- **Decision**: the chain is read from `package.json` `scripts.test`, its five stages, the panel
  test target's include and exclude and the held-out corpus glob — 5 stages and 8 globs applied to
  the six showcase story files, 48 applications and 0 matches — and the reading states every stage
  and glob it examined; no Storybook runner, addon, `test:stories` script, `play` function or
  interaction test exists, and no showcase story carries a `@storybook/*` import.
- **Runner-up**: wire a Storybook test stage into `scripts.test` or the panel test target, add a
  `test:stories` script, name a showcase story so a chain glob matches it, give a story a `play`
  function, or pass on an empty chain.
- **Evidence**: `scripts/showcase-test-chain.test.mjs` (14 tests, all pass) holds E11-E14 (E14
  dismissed) and N4 and prints `5 stage(s), 8 glob(s) (6 chain globs, 1 panel include, 1 panel
  exclude) and 6 showcase story file(s): 48 application(s), 0 match(es)`; FINAL.md SC3.
- **Confidence**: high

### One Storybook configuration and one glob host eleven story files, the pin stays a declaration pair, and the M078 pins are re-baselined in the same landing

- **Decision**: `.storybook/main.ts` keeps one story glob list over the one `.storybook` directory
  with the single glob `../apps/angular-ai-devtools/src/**/*.stories.ts` resolving to the five DS
  story files plus the six showcase story files and no other file; `.storybook/preview.ts` is
  unchanged at 249 bytes naming only `../apps/angular-ai-devtools/src/styles.css`;
  `@storybook/angular` stays `11.0.6` in both `package.json` and `package-lock.json` and
  `node_modules/@storybook` stays absent; `EXPECTED_STORY_GLOB` and `EXPECTED_STORIES = 11` in
  `scripts/ds-storybook-app.test.mjs`, its mutants, `scripts/ds-story-mutants.test.mjs`,
  `scripts/m078-verdict-claims.test.mjs` and the two M078 records are re-baselined in the same
  landing, while `DS_COMPONENTS` keeps exactly five rows.
- **Runner-up**: add a second glob or a second `.storybook` directory, install Storybook packages or
  add Storybook to `build-extension`, edit one pin manifest without the other, point the preview at
  an unshipped stylesheet, or leave a moved M078 pin un-re-baselined.
- **Evidence**: `scripts/showcase-storybook.test.mjs` (6 tests, all pass) holds E15-E17 and N5, N6,
  N10 with `ds-storybook-app` 13/13, `ds-story-mutants` 22/22 and `ds-story-variants` 14/14;
  `research/raw/m080-showcase-stories-inputs.json` `storybook`, `pin`, `m078Pins`; FINAL.md SC4.
- **Confidence**: high

### The panel ships unchanged, every staled record is re-derived by its own armed writer, and the milestone's evidence stays uncommitted until the single ship commit

- **Decision**: `PANEL_SURFACES` 40, `LOADERS` 40, written routes 10, `orderedPaths` 50, digest rows
  204, copy-record surfaces 31 and sentences 213 all hold; the showcase stories sit outside the
  `panel-*.ts` copy-surface glob, are imported by no panel entry and import no `@storybook/angular`,
  so `npm run check:panel` type-checks them and the 611.39 kB ceiling (611,390 B) keeps holding the
  measured 611,386 B with 4 B of slack and no new share; the extension reading, the six surface
  sources, the M079 prompt-capability files and `spikes/ng222-app` are untouched; every record
  M080 writes or stales is re-derived only by its own armed writer in dependency order and is
  byte-stable on a second armed run; and `.project/review/FINAL.md`,
  `.project/review/final-gap-1.md`, `.project/build/verify-ledger.jsonl`, this `SYNTHESIS.md` and
  STATE.md stay uncommitted until the single ship commit, so the commit after the reviewed head is
  the ship commit and `archive_milestone.py prepare` does not refuse.
- **Runner-up**: add a route, surface, loader key or digest row, grow the initial bundle past the
  declared ceiling, rename a story `panel-*.ts` or import it from a panel entry, add a `chrome.*`
  mock or a page read, hand-edit a record, edit an active task contract in place, commit evidence
  before archiving (which makes `prepare` refuse because the reviewed HEAD would differ from HEAD),
  or leave the roadmap entry `pending` (which `record-shipment` refuses).
- **Evidence**: `scripts/showcase-panel-unchanged.test.mjs` (14 tests, all pass) holds E18-E20 and
  N7, N8, N11 with the counts 40/40/10/50/204/31/213 and the 611,390 B ceiling printed; the
  re-derivation bytes and sha256 values in `FINAL.md` notes; the ledger's fourteen entries, each
  `result: pass`; FINAL.md SC5 (`Surface: panel`).
- **Confidence**: high

## For the planner

- **M081 meets a real showcase corpus and a real one-glob Storybook configuration**: M080 added
  `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` (six rows),
  `apps/angular-ai-devtools/src/showcase/{n1-update-cause,n2-signal-provenance,n3-di-doctor,error-explainer,interop,stale-view}.stories.ts`
  (three named variants each), six node suites plus `scripts/showcase-stories-readers.mjs` (eight
  pure readers), and moved `.storybook/main.ts`'s one glob to
  `../apps/angular-ai-devtools/src/**/*.stories.ts` resolving to eleven story files. M080 added no
  capability-profile control arg, no per-state story, no fixture module shared with the panel demo
  and no Storybook test stage — the backlog's A13, A14(f) and A15 remain unimplemented and
  `node_modules/@storybook` is still absent.
- **Walking skeleton**: T001 measured the Storybook configuration pair, the pin, the five DS rows and
  stories, the six explainer surfaces and their recorded facts, the `FACTS` map (24 keys, 0 named),
  the panel counts, budget constants, tsconfig and test-chain readings, the M078 pins and the
  records this milestone stales, and published `research/raw/m080-showcase-stories-inputs.json`
  (24,720 bytes, sha256 `92354fb5…`) with the shared readers `scripts/showcase-stories-readers.mjs`;
  T002 landed the declaration and the six stories with `scripts/showcase-inventory.test.mjs` (16
  tests); T003 landed `scripts/showcase-data.test.mjs` (11 tests); T004 landed
  `scripts/showcase-test-chain.test.mjs` (14 tests); T005 moved the glob, re-baselined the M078 pins
  and landed `scripts/showcase-storybook.test.mjs` (6 tests); T006 landed
  `scripts/showcase-panel-unchanged.test.mjs` (14 tests); T007 wrote the census suite and the
  160,856-byte verdict-claims record and amended the two claim-list suites; T008 landed the
  manifest row (41 → 42 rows) and proved the manifest; T009-T012 re-derived the fixture and shape
  records; T013 re-derived the stability record at carrier `aa54e9d4` and ran the project verify
  green at `e1f63bce`, whose head `415c68e1` is the reviewed head.
- **Pitfalls → tasks**: any suite or record added on this branch moves counts those pinned records
  hold — `research/raw/m080-showcase-stories-inputs.json` pins the baseline 40/40/10/50/204/31/213,
  the budget constants and the DS and showcase story readings, `research/raw/m080-verdict-claims.json`
  pins the five M080 suites' declaration counts (16, 11, 14, 6, 14),
  `research/raw/m044-gate-shapes.json` enumerates every suite's declarations and cited lines, and
  `scripts/tutor-signals-shapes.test.mjs`'s `GRAPH_RECORDS_SINCE` and `LANDED_SINCE` count the
  measurement record's graph-bearing objects — so each needs its own armed writer rather than a
  hand edit. The story glob's expected resolution (`EXPECTED_STORY_GLOB`, `EXPECTED_STORIES = 11`)
  moves whenever a `.stories.ts` file is added or removed anywhere under
  `apps/angular-ai-devtools/src/`, and `DS_COMPONENTS` is held at five rows. A task's declared files
  must not name a head-pinned recording whose `capture.head` is not the landing head: declare the
  reader suite instead, as the `state:` amendments on this branch do. `extension/panel/index.html`
  is tracked build output that the extension rebuild rewrites; every task whose Verify rebuilds the
  extension restores it with `git checkout -- extension/panel/index.html`.
- **Ship gate**: `check_handoffs final` exits 0 and `review-check` validates all review artifacts at
  `415c68e1`; FINAL.md (34,041 bytes, sha256 `9c310f75…`) records Reviewed HEAD
  `415c68e182ff766ca15bc9ee0ecffeb322b652ea`, Overall verdict `pass`, SC1-SC5 `met`, SC5
  `Surface: panel`, and `final-gap-1.md` records the project Verify gap `pass`.

## User rulings

- No milestone-specific user ruling is recorded in INTENT.md or STATE.md for this milestone. STATE.md
  records the pre-approval `{"kinds": ["intent", "plan"]}` at inspection, and the owner's grant
  pre-approving this milestone's ship gate is the authority under which the ship gate proceeds. The
  task-reset closures (the reader-suite-instead-of-head-pinned-record amendments and the claim-list
  suite deltas) were routed by `land` refusals and project-verify readings back through the plan
  rather than by an owner decision.

## Still unknown

- The DevTools panel and the Storybook are both stated limits, not hidden gaps. `chrome.devtools` is
  undefined outside DevTools and a `devtools://` target is not a page Playwright surfaces
  (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`), and `node_modules/@storybook`
  is absent, so no Storybook server, manager page or preview iframe was started and no story was
  rendered; every story is static CSF text. No criterion, assertion or test title claims a panel
  drive, a Storybook server, a browser render, or a live capture or real Prompt API answer — the
  proof is node-side text reading and in-memory mutants. Whether these six stories would render
  green once a Storybook package is installed cannot be decided from this tree: `@storybook/angular`
  is a declaration with no framework configured, and `apps/angular-ai-devtools/tsconfig.check.json`
  includes `src/**/*.ts` so the stories deliberately import no `@storybook/*` package. Everything
  this milestone measured is settled: the measurement record is 24,720 bytes sha256 `92354fb5…` at
  `capture.head` `2d852260`, the verdict-claims record is 160,856 bytes sha256 `e67f8c83…` at
  `capture.head` `aa54e9d4` with 5 criteria, 20 edges (E14 dismissed) and no plan disagreement, the
  six M080 suites pass (16 + 11 + 14 + 6 + 14 + 24 node tests), the census suite passes 16/16, the
  one glob resolves to eleven story files, the panel counts are 40/40/10/50/204/31/213 inside the
  declared 611.39 kB ceiling (611,386 B measured, 4 B of slack), and the project verify at
  `415c68e182ff766ca15bc9ee0ecffeb322b652ea` passed in the verify sidecar (3058 node tests in 439
  suites, 60 user-scope tests in 9 suites, 320 skill tests, 529 app tests in 47 files, held-out 22
  suites / 85 tests, exit 0).
