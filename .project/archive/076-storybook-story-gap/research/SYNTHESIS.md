# Decision synthesis — M076 storybook-story-gap

Written at the ship head `ca73069dcdd0c467454d206f5daa48839597e902` from evidence
in the tree. This milestone ran no separate research phase: INTENT.md's
`## Open questions` states "none for research" and answers the six questions
its own measurement raised in `## Corrections` (C1-C6), so the questions this
synthesis answers are the ones those corrections and the landed tasks' measured
verifies raised. Each is answered here from the records T001 wrote and T003/T008
re-derived (`research/raw/m076-story-gap-inputs.json`), the census T005 wrote
and T008 re-captured (`research/raw/m076-verdict-claims.json`), the modules and
suites the tasks landed, the shape records T007 re-derived, the stability record
T008 re-derived and the project verify ledger entry at this head. Every reading
below names the record, suite, log or command that produced it; nothing here is
recalled from memory.

## Settled

Six questions were open when the intent was written, and all six are settled by
measurement, not by argument:

1. Does a real Storybook application exist to read at this boundary, and what
   are the two inputs of the join? Answer: the premise that a Storybook
   application yields its story index is falsified by measurement (INTENT C2).
   `grep -ic storybook package.json package-lock.json` prints `0` and `0`
   (`git grep -n -i storybook -- package.json package-lock.json` exits 1 with no
   output), `ls node_modules | grep -i storybook` prints nothing, no
   `.storybook` path and no `*.stories.*` file is tracked (`git ls-files` names
   none), and `.project/ROADMAP.md:2659` places the repository's Storybook
   application in M078 `ds-story-variants` ("The Storybook application that hosts
   them") after this milestone (M078 begins at `:2646`). So the story side is
   the recorded M075 fixture index (`research/raw/m075-storybook-preview.json`,
   `fixture.storyIndex`: three entries — `storybook-fixture--default` and
   `storybook-fixture--labeled` sharing the title `Storybook Fixture — café
   <b>bold</b>`, and `example--default` titled `storybook-fixture--labeled`) and
   the component side is a recorded component record in the shape
   `extension/component-search.js:11-28` reads, built from the two names
   `research/raw/m047-names-and-absences.json` measured (`app-counter` from
   `per-check-host-tag`, `app` from `per-check-class-name`) with
   `instanceCount: null` and `source: { state: 'read' }`. The pair is published
   as `research/raw/m076-story-gap-inputs.json` (3823 bytes, sha256
   `c2b74133799bcac888fb9779b73f0f9e34c5a5c8ddac4eeef3f3b5bf1ee978e4`, schema
   `m076-story-gap-inputs/v1`, `capture.head`
   `f76befa78cf3ef1e8f2d6ac48defc4975e1723f3`, `capture.command`
   `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs`). The milestone
   reads no live Storybook page, waits for no M078 application and adds no page
   reading of its own.
2. What is the join key, and what is the roadmap's "selector"? Answer: the key
   is derived and asserted, never assumed (INTENT C4, `.project/ROADMAP.md:2612`):
   a story's derived component name is the leading segment of its `id` before
   the first `--` (the whole `id` where it carries none), compared code-point for
   code-point with a component's `name`, with no trimming, case-folding, Unicode
   normalisation, substring matching or title matching; the human `title` is
   never the key. The recorded ids derive `storybook-fixture`,
   `storybook-fixture` and `example`; paired with the record's `app-counter` and
   `app` the join yields uncovered `["app-counter","app"]` in the record's own
   order and unknown `["storybook-fixture--default","storybook-fixture--labeled","example--default"]`
   in the index's own order (`derived` in `research/raw/m076-story-gap-inputs.json`).
   No component record in this repository carries a selector field at this head
   (INTENT C3: `extension/component-search.js:11-28` defines `{ components,
   source }`, `:48-54` the closed reason set, `:70-76` `source` readable exactly
   at `{ state: 'read' }`, `:91-102` each entry's `name` usable when its trimmed
   form is non-empty; `extension/agent-main.js:1294-1311` implements
   `pickComponentName`; `git grep -n 'selector'` over the component modules and
   `panel-story-index.ts` finds only `panel-story-index.ts:22`'s "no selector"),
   so the roadmap's "selector" is the component record's own `name` (INTENT
   SC1, C3).
3. What does the pure join answer? Answer: `extension/story-gap.js` (14974
   bytes, sha256 `4e550c7a0485ff65989b1ccfe0402761e35dee54b15ad34c6ed8496ccb27c9a9`,
   402 lines) publishes one pure synchronous `storyGap(storyIndexAnswer,
   componentRecord)` (`:359`) returning exactly the five keys
   `{ state, uncovered, unknown, reason, observed }`; `derivedComponentName` is
   `:322` and `sameName` is `:334`, and the join is published on
   `globalThis.angularAiStoryGap` and `globalThis.storyGap` (`:400-401`). Its
   states are `gap`, `covered`, `storybook-absent`, `index-unreadable` and
   `record-unreadable`; its closed reason set is `no-storybook-preview-global`,
   `story-index-unreadable`, `reading-not-taken`, `agent-not-installed`,
   `no-profiler`, `enumerate-without-getter`, `unreadable-source` and
   `unreadable-record`, with the story index absence answered first where both
   inputs are unreadable, `uncovered`/`unknown` `null` in every absence state,
   one row per distinct component name at its first occurrence and one row per
   index entry, and a whitespace-only or non-string `name` making the record
   `unreadable-record` rather than being dropped. The join reads only the two
   inputs it is handed — no DOM, no page global, no URL, no network, no third
   record. `scripts/story-gap.test.mjs` declares 42 tests in 5 suites (85909
   bytes, sha256 `e14f03f0198a59d955f8a587ec31bb18e46ec4e3b8d1f40a4a19d0ba0954300d`),
   including the held-out E2 and E8 exact-code-point tests.
4. What does the panel surface carry, and what does it cost? Answer: the panel
   surface `story-gap` is declared in `PANEL_SURFACES` at
   `apps/angular-ai-devtools/src/app/app.routes.ts:79`, installed by the shared
   loader key at `apps/angular-ai-devtools/src/app/panel-demo.ts:78`, and its
   sample fact is `FACTS['story-gap']` at `panel-demo.ts:1487`, re-derived
   node-side by `panel-demo.spec.ts` from the shipped join's own committed text
   over `research/raw/m076-story-gap-inputs.json` (61 tests in the 43-file,
   478-test app run). The display module
   `apps/angular-ai-devtools/src/app/panel-story-gap.ts` (11009 bytes, sha256
   `be9b43c0e4427b1fedc7ecc6b2e7ebe4a24a27b21b110ce45c29e7cf165363af`, 223 lines)
   imports nothing at runtime, declares `STATES` (`:74`), `FIELDS` (`:92`),
   `LABELS` (`:101`) and `REASONS` (`:112`), renders through `storyGapPanel`
   (`:185`, aliased `panelStoryGap` `:221`, `storyGapSurface` `:222`) and writes
   only labels and answer values. The surface census
   `research/raw/m061-surface.json` (64036 bytes, sha256
   `e5d47301792e8008156b899ec8e32aa7769a6490b452922f99d46ae538a4cd9b`, re-derived
   by `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs` from 61055 bytes
   sha256 `5e6c80ab…`) now reads 40 panel surfaces (was 39), 40 loader keys (was
   39) and 49 ordered paths (was 48), with 204 digest rows, 0 pane sentences and
   the copy record's 31 surfaces and 213 sentences unchanged. The bundle move is
   declared, not widened: `scripts/panel-bundle-budget.test.mjs:110-134` names
   `MILESTONE_BUDGET_MOVE.milestone` `M076` with `costKb: 68.3` — the cumulative
   68.30 kB (M075's 0.01 kB share plus M076's 0.01 kB share) over the 535.44 kB
   `PRE_MILESTONE_INITIAL_KB`, giving the 603.74 kB ceiling that holds the
   measured 603,739 B (603.74 kB) with 1 B of slack, `main.js` 160,708 B →
   160,720 B (+12 B) — while `EXPECTED_INITIAL_BUDGET` stays 520kb/1mb.
5. What does the verdict-claims census rule, and where does the plan disagree
   with itself? Answer: `scripts/m076-verdict-claims.test.mjs` (16 tests unarmed,
   17 armed) rules 4 criterion claims (SC1 1971 characters, SC2 951, SC3 564,
   SC4 1878) quoting each criterion character for character and 21 edge claims
   (E1-E21, the dismissed E20 carried verbatim) over 3 pinned suites —
   `scripts/story-gap.test.mjs` 42 tests in 5 groups,
   `scripts/story-gap-mutants.test.mjs` 21 tests in 7 groups, and
   `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` 61 tests in 16 groups —
   with every citation re-opened and read back at capture. The record is
   `research/raw/m076-verdict-claims.json` (121637 bytes, sha256
   `16d1c086f5303fda7de6496b7e3aa84999d683f48ffba797d75d7c49dee35f76`, schema
   `m076-verdict-claims/v1`, `capture.head`
   `a8b76edb050c7c84656a0a478fb7162328022a18`, `capture.capturedAt`
   `2026-12-15T19:55:12.416Z`); its ruling is `required: 0`, `notRequired: 4`,
   and `evidence.plan.disagreements` records one cross-table disagreement,
   `{"edge": "E5", "criterion": "SC1", "heldBy": "T003", "assignedByCoverage":
   ["T002"]}` — E5 is held out at T003's `panel-demo.spec.ts` while the plan's
   `## Intent coverage` assigns SC1 to T002 (both suites pass).
6. Did the mutants prove each criterion's check bites, and were the staled
   records re-derived rather than hand-edited? Answer: `scripts/story-gap-mutants.test.mjs`
   (76074 bytes, sha256
   `922aef153c981b855107987b0357af7d4d90f464343fd27b873e47f8c4e5674a` at this
   head after T008's AC6 presence-pin repair) declares 21 `it()` blocks and runs
   32 tests in 7 suites; it evaluates the committed join in a bare `node:vm`
   context and the committed pane under node's type stripping, runs the
   untouched files (including `scripts/story-gap.test.mjs`, 42 tests) first,
   uses 17 throwaway copies under the OS temp directory removed in `finally`,
   and holds every real file byte-identical by sha256. Its SC1 mutants
   (uncovered component dropped, matched by a story title, by substring and by
   case-fold) redden naming `app-counter` and `app`; its SC2 mutants (unknown
   story dropped, matched by title, covered by a title-as-key join) redden
   naming `orphan--default` and `other--default`; its SC3 mutants add `remedy`,
   `suggestedStory` and `generatedFile` fields to an in-memory copy of the join
   answer and a remedy sentence, suggested story and generated file to an
   in-memory copy of the pane, each reddening naming the key or string and the
   surface; its absence mutants redden naming `no-storybook-preview-global`,
   `story-index-unreadable`, `reading-not-taken` and each of the five closed
   component-record reason words; its purity scanner (comments stripped)
   refuses the join any DOM access, page global, URL pattern or network call and
   the pane any page, record or global read, naming the file and token. The
   external red proof mutated `extension/story-gap.js` to `c1684eba…` and the
   suite reddened (32 tests, 20 pass, 12 fail) before byte-identical restore.
   `scripts/recordings.json` carries 34 rows (5095 bytes, sha256
   `f411e01a9b8f47a386a61210fbb8a51f70d61fe267efb8db90f261dc75a04cd8`), with
   M076's two rows last: `research/raw/m076-story-gap-inputs.json` →
   `scripts/story-gap-inputs.test.mjs` / `M076_CAPTURE=1` and
   `research/raw/m076-verdict-claims.json` → `scripts/m076-verdict-claims.test.mjs`
   / `M076_CAPTURE=1`. T007 re-derived the three shape records at head
   `a800d58fd625d99e061d85b5815124963a0afef4` in dependency order, each
   byte-stable on a second armed run: `research/raw/m044-gate-shapes.json`
   306250 bytes sha256 `9a3bf02cfd7390c318680ee8f7a49b5df1d603bee2c12b8524d06ddd652fc2c4`
   (was 295392 bytes sha256 `b447a2dd…`; `archiveReferences.suitesExamined` 236
   over 441 files, `suiteDiff.examined` 266 over 616 files, `wholeTree.examined`
   266 = scripts 176, extension 11, apps 49, src 2, skills 28; unarmed 40 tests),
   `research/raw/m059-record-shapes.json` 59302 bytes sha256
   `7d9c6e47e155c05767954700a12ea33df699b17d7c6463dafe525788c3123b93` (was
   59302 bytes sha256 `72ddaa54…`; extension files 52 → 53, scripts 188 → 192,
   records 182 → 184; unarmed 13 tests) and `research/raw/m055-record-shapes.json`
   309690 bytes sha256
   `2a383e33776a510e692f6b0382f1bfacd030603e2df530a96a3e0058ac1acfac` (was
   309690 bytes sha256 `a85880c7…`; the map holds 38 verdict-claims and 9 surface
   records of 70; unarmed 19 tests). T008 re-derived
   `research/raw/m056-gate-stability.json` at head `a8b76edb`: 6568 bytes sha256
   `ee02bb8f85d7a88ca2c2e5fc1b9758bfe54892dfead189f744f2a12d12f2fa96` before,
   6567 bytes sha256
   `306c59e6654450a51ef8339170088e2e1b415bd80862fc522148dc295b09d0d4` after, a
   second armed run moving no byte, its recorded stage head
   `5290d939497448823ca0f5d1ce5c1d777805ddb8`, its plain run carrying milestone
   M076 with 7 mentions, and the unarmed run 8 tests, 8 pass, 0 fail. The
   project verify at this head (`ca73069d`, ledger entry 11, recorded
   `2026-12-15T22:15:04+00:00`, command `node scripts/ensure-sidecar-deps.mjs &&
   npx nx run angular-ai-devtools:build-extension && npm run check && npm test`)
   records `result: pass`, `exit_code: 0`: the build printed `Initial total
   603.74 kB`; `npm run check` passed every stage including `gate:fix-record`
   (0 findings, 7 mentions) and `format:check`; `npm test` reported node `--test`
   2712 tests, 2712 pass, 0 fail, 0 skipped, 0 todo; `run-user-scope-tests` 60
   tests, 60 pass; `test:skills` 320 tests, 320 pass; `test:app` 43 test files,
   478 tests passed; `test:held-out` 22 suites, 22 passed, 0 failed, 85 tests,
   85 passed in 16m 3s. `extension/panel/index.html` was restored with
   `git checkout -- extension/panel/index.html` after the rebuild because the
   rebuild rewrote tracked output and reproduced the committed bytes.

## Decisions

### The join is a pure two-input function with five closed fields and a derived key, and the panel renders only what it answers

- **Decision**: `extension/story-gap.js:322-401` publishes
  `storyGap(storyIndexAnswer, componentRecord)` returning exactly
  `{ state, uncovered, unknown, reason, observed }`: states `gap`, `covered`,
  `storybook-absent`, `index-unreadable`, `record-unreadable`; `uncovered` a
  list of distinct component `name` strings in the record's own order (one row
  per distinct name at its first occurrence, `null` in every absence state);
  `unknown` one story `id` per index entry in the index's own order (never
  merged or dropped, `null` in every absence state); `reason` `null` in `gap`
  and `covered` and one of the closed reason words otherwise; `observed` a
  bounded quote of the two inputs; the join key derived by `derivedComponentName`
  (`:322`) and compared by `sameName` (`:334`). The pane
  `apps/angular-ai-devtools/src/app/panel-story-gap.ts` writes only its `LABELS`
  and the values the answer carries, and the panel surface `story-gap` renders
  the five states and both gap rows verbatim.
- **Runner-up**: match stories by their human `title`, or by a substring or
  case-fold, or let the pane decide coverage, or fold an unreadable input into
  an empty gap list or every component uncovered.
- **Evidence**: `scripts/story-gap.test.mjs` (42 tests, 42 pass) holds the five
  fields, the derived-key boundaries (`plain` → `plain`, `scope:a--variants--v2`
  → `scope:a`, `--orphan` → the empty string), the title-never-key cases, ordering
  and adjacency, the zero and covered cases, every absence and precedence, and
  the held-out E2/E8 exact code points; `scripts/story-gap-mutants.test.mjs`
  (32 tests, 32 pass, 21 declarations) reddens on each stated mutant naming
  `app-counter`, `app`, `orphan--default`, `other--default` and the replaced
  absence word; `panel-demo.spec.ts` re-derives the demo fact from the shipped
  join's own committed text over `research/raw/m076-story-gap-inputs.json`
  (FINAL.md SC1/SC2/SC4).
- **Confidence**: high

### The panel surface pays its pins and census counts explicitly, and the budget move is declared on a measurement

- **Decision**: `story-gap` enters `PANEL_SURFACES`
  (`apps/angular-ai-devtools/src/app/app.routes.ts:79`) beside `story-index`
  and `LOADERS` (`apps/angular-ai-devtools/src/app/panel-demo.ts:78`) with its
  sample fact at `panel-demo.ts:1487`, paying for its lines out of surrounding
  notes so every cited line keeps its number; `research/raw/m061-surface.json`
  moves to 40 surfaces, 40 loader keys and 49 ordered paths with the 204 digest
  rows and 0 pane sentences unchanged (the copy record stays 31 surfaces and
  213 sentences); `MILESTONE_BUDGET_MOVE` in
  `scripts/panel-bundle-budget.test.mjs:110-134` declares M076's 0.01 kB share
  at a cumulative 68.30 kB over the 535.44 kB baseline, a 603.74 kB ceiling,
  the measured 603,739 B (603.74 kB) and `main.js` 160,708 B → 160,720 B, with
  the 520kb/1mb budget and 535.44 kB baseline kept.
- **Runner-up**: widen the budget ceiling without a declared milestone move,
  raise `EXPECTED_INITIAL_BUDGET`, or hand-edit `m061-surface.json`.
- **Evidence**: `research/raw/m061-surface.json` re-derived through
  `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs` (61055 bytes sha256
  `5e6c80ab…` → 64036 bytes sha256 `e5d47301…`, second armed run byte-stable);
  `scripts/panel-routes.test.mjs`, `scripts/panel-copy.test.mjs`,
  `scripts/panel-bundle-budget.test.mjs`, `scripts/image-budget.test.mjs` and
  `scripts/component-search.test.mjs` pass (87 tests in the review-final
  sidecar); T003's Log records the budget reading after the rebuild and the
  `git checkout -- extension/panel/index.html` restore; FINAL.md SC4 Surface
  panel.
- **Confidence**: high

### The mutants prove each criterion's check bites in throwaway or in-memory copies, and the purity scanner refuses an empty search space

- **Decision**: `scripts/story-gap-mutants.test.mjs` (32 tests, 21 declarations,
  7 suites) loads the committed join from its own text and the committed pane
  under node's type stripping, runs the untouched join, pane and
  `scripts/story-gap.test.mjs` first so a pin that was never green reddens
  there, applies every mutation to an in-memory or throwaway copy (17 throwaway
  copies removed in `finally`), proves every real file byte-identical by sha256,
  and refuses an empty, missing or comment-only search space by name rather
  than passing over nothing. The purity scanner strips comments from the join's
  text and the pane's text and rejects any DOM access, page global, URL pattern
  or network call in the join and any page, record or global read in the pane.
- **Runner-up**: duplicate the mutants already in the join suite, or skip a
  mutant when its fixture is absent, or let an empty scan pass vacuously.
- **Evidence**: T004's Log records every mutant and the file it reddened
  against, the external red proof (mutated join `c1684eba…` → 32 tests, 20 pass,
  12 fail → byte-identical restore to `4e550c7a…`), and the scanner's tokens
  (`document`, `iframe.html`, `fetch(`, `https://` in the join copies;
  `globalThis.__STORYBOOK_PREVIEW__` and the record path in the pane copies);
  `.project/review/wave-4.cycle1.md` records the suite 32/32 at the review head;
  the suite's byte-identity pins hold at this head.
- **Confidence**: high

### A record is written only by its own armed writer, and the repairs re-derived the records rather than hand-editing them

- **Decision**: `research/raw/m076-story-gap-inputs.json` is written only under
  `M076_CAPTURE=1` by `scripts/story-gap-inputs.test.mjs` (the unarmed run
  re-derives every field from the two recorded inputs and the tree and writes
  nothing, holding its head to `capture.head`); `research/raw/m076-verdict-claims.json`
  is written only under `M076_CAPTURE=1` by `scripts/m076-verdict-claims.test.mjs`
  and is declared in `scripts/recordings.json`; the three shape records and the
  stability record are re-derived only by their own armed writers in dependency
  order. Where a declared-files list or an assertion had to change, the task was
  reset and amended through the sanctioned verb and the record re-derived
  through its writer, never hand-edited.
- **Runner-up**: hand-edit a record or a count because its suite was not part of
  this milestone's diff, or leave a phantom declared path in place.
- **Evidence**: T003's declared-files list at plan approval carried 54 paths
  (`4478d2cd`); amendment `642de3e8` added `scripts/story-gap-inputs.test.mjs`
  and `research/raw/m076-story-gap-inputs.json` (56) and re-derived the fixture
  record 3822 bytes sha256 `7a5c98b3…` → 3823 bytes sha256 `d71a6938…`
  (`storyGap.exitCode` 0, 112 matches at the historical `capture.head`),
  amendment `6903ca43` dropped the phantom
  `ps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts` path that
  exists nowhere at base (55) after land refused the declaration, and T003
  landed at `53fb676e`. T004's closure amendment `b0ac1c08` added
  `scripts/story-gap-inputs.test.mjs` and `scripts/story-gap.test.mjs` (33
  declared paths at head); T006's closure amendments `962f53d3` (adding
  `research/raw/m075-storybook-preview.json`,
  `scripts/story-gap-inputs.test.mjs`, `research/raw/m076-story-gap-inputs.json`,
  `scripts/story-gap.test.mjs`) and `a98f64e8` (adding
  `scripts/story-gap-mutants.test.mjs`) left 44 declared paths. T008's amendment
  at `a8b76edb` added `research/raw/m076-story-gap-inputs.json`,
  `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs` and
  `scripts/story-gap.test.mjs`; re-derived the stale fixture count 135 → 268
  (`measured.storyGap.matches`) through the armed writer to 3823 bytes sha256
  `c2b74133…`, updated the suite's one fixed reading 135 → 268, replaced the
  mutants suite's last-block assertion with an exactly-once presence check of
  the same well-formed `SUITE_DIFF_REASONS` row (T005 legitimately appended its
  own block after T004's row; the missing-row mutant still reddens naming the
  suite), re-derived the stability record and then re-captured the census at
  `a8b76edb` moving only `capture.head` from `a98f64e8…` to `a8b76edb…`
  (121637 bytes, sha256 `dc84f6d4…` → `16d1c086…`).
- **Confidence**: high

### The ship gate is proved at the reviewed head, and the evidence receipts stay uncommitted until the ship commit

- **Decision**: the final review is proved at the exact reviewed head
  `ca73069dcdd0c467454d206f5daa48839597e902` and the evidence files
  (`.project/review/FINAL.md`, `.project/review/final-gap-1.md`,
  `.project/build/verify-ledger.jsonl`) remain uncommitted until the single ship
  commit, so the commit that carries them is the ship commit and no commit after
  the reviewed head invalidates `prepare`. `check_handoffs final` exits 0 and
  `review-check` validates every review artifact at this head. The ROADMAP entry
  is moved to `Status: active` before `record-shipment`, which requires
  `active` or `shipped`.
- **Runner-up**: commit evidence before archiving (which makes `prepare` refuse
  a reviewed head that no longer equals `HEAD`), or seed `record-shipment` with
  a `pending` roadmap row (which it refuses).
- **Evidence**: FINAL.md 19035 bytes sha256
  `fbcde6391cf005661dcd154d263d0d5552c6b737be5b225ccf6f3c3d3ad2d3b0`, Reviewed
  HEAD `ca73069d…`, Overall verdict `pass`, SC1-SC4 `met`, SC4 `Surface: panel`;
  `final-gap-1.md` 620 bytes sha256 `8e3e27e1…`, Gap verdict `pass` over waves
  1-8; waves 1-8 all `pass` at review head `0fa18250`
  (`.project/review/wave-1.cycle1.md` … `wave-8.cycle1.md`); the ledger entry at
  `ca73069d…` records `result: pass`, `exit_code: 0`.
- **Confidence**: high

## For the planner

- **No real Storybook application to build against yet**: M078
  `ds-story-variants` adds the repository's Storybook application
  (`.project/ROADMAP.md:2659`). Until then the story side of any Storybook join
  is a recorded fixture index and the component side a recorded component
  record.
- **Walking skeleton**: T001 measured the two recorded inputs and published
  `research/raw/m076-story-gap-inputs.json`; T002 landed the pure join
  `extension/story-gap.js` and its 42-test suite; T003 landed
  `panel-story-gap.ts`, the `story-gap` route, loader key, demo fact, the
  40/40/49 census move and the declared budget move; T004 landed the 32-test
  mutant suite and purity scanner; T005 wrote the verdict-claims census
  (`scripts/m076-verdict-claims.test.mjs`) and its 121637-byte record; T006
  landed the census record's row in `scripts/recordings.json` (34 rows) and
  proved the manifest; T007 re-derived the three shape records; T008 re-derived
  the stability record and ran the project verify.
- **Pitfalls → tasks**: the ROADMAP's "selector" is the component record's own
  `name` because no record carries a selector (INTENT C3) — a later milestone
  that meets a selector must not assume this join reads one. The E5
  cross-table disagreement (held out at T003's `panel-demo.spec.ts` while SC1's
  coverage row assigns T002) is recorded and pinned in the census record rather
  than papered over. `scripts/story-gap-inputs.test.mjs` pins
  `measured.storyGap.matches` (268), so any suite addition that matches the
  `story-gap` grep moves that count and requires the record's armed writer;
  T008's repair shows the 135 → 268 path. `scripts/story-gap-mutants.test.mjs`
  counts 21 declarations but runs 32 tests; a later census that counts
  declarations and runtime tests must keep the two apart. The fixture record's
  `capture.head` is the head it was captured at, not `HEAD`, and the census
  record's `capture.head` moved at T008's re-capture; do not hand-edit either.
  `extension/panel/index.html` is tracked build output no task owns; every task
  whose Verify rebuilds the panel restores it with
  `git checkout -- extension/panel/index.html`.
- **Ship gate**: `check_handoffs final` exits 0 and `review-check` validates all
  review artifacts at `ca73069d`; FINAL.md records Reviewed HEAD
  `ca73069dcdd0c467454d206f5daa48839597e902`, Overall verdict `pass`, SC1-SC4
  `met`, and `final-gap-1.md` records the project Verify gap `pass`.

## User rulings

- No milestone-specific user ruling is recorded in INTENT.md or STATE.md for
  this milestone. STATE.md records the pre-approval
  `{"kinds": ["intent", "plan"]}` at inspection, and the owner's standing grant
  in the project AGENTS.md ("A fresh session should be able to run … to complete
  the next milestone end-to-end without a human-in-the-loop, with full milestone
  decision authority") is the authority under which the ship gate proceeds. The
  build-repair resets (T003, T004, T006, T008 declared-files amendments) were
  routed by land and project-verify refusals back through the plan rather than
  by an owner decision.

## Still unknown

- The DevTools panel side is a stated limit, not a hidden gap.
  `chrome.devtools` is undefined outside DevTools and a `devtools://` target is
  not a page Playwright surfaces
  (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`), and the
  panel has no page-request transport
  (`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`); no criterion,
  assertion or test claims the DevTools panel was driven. No
  `control-ai-browsers` instance, no Angular dev server and no real Storybook
  application were used — all scope-out or absent at this boundary (INTENT
  C2/C5). The census ruling `required: 0`, `notRequired: 4` leaves the portal
  clause answered by the suites' own claims rather than by a page driver
  reading. Everything this milestone measured is settled: the fixture record is
  3823 bytes sha256 `c2b74133…` at this head, the verdict-claims record is
  121637 bytes sha256 `16d1c086…` with 4 criteria, 21 edges, 3 suites and the
  E5 disagreement recorded, the join, mutants, panel-demo and census suites pass
  (42 + 32 + 61 + 16 tests), the surface census is 40/40/49 with the declared
  0.01 kB budget move and a 603.74 kB ceiling, the three shape records and the
  stability record are re-derived and byte-stable on second armed runs, and the
  project verify at `ca73069dcdd0c467454d206f5daa48839597e902` passed in the
  verify sidecar (2712 node tests, 320 skill tests, 60 user-scope tests, 478 app
  tests in 43 files, held-out 22 suites / 85 tests, exit 0).
