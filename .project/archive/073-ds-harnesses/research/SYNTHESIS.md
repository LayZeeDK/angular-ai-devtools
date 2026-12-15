# Decision synthesis — M073 ds-harnesses

Written at the ship head `971843d209c80072a1ecc06f4d7dc2a6e1fcba52` from evidence
in the tree. This milestone ran no separate research phase: INTENT.md's
`## Open questions` states "none for research", so the questions the synthesis
answers are the ones the intent's own measurements raised, and each is answered
here from the record T001 wrote (`research/raw/m073-harness-measurement.json`),
the suites the five landed tasks shipped, and the budget reading T005's verify
produced. Every reading below names the record, suite, log or command that
produced it; nothing here is recalled from memory.

## Settled

Four questions were open when the plan was written, and all four are settled by
measurement, not by argument:

1. Do HAR-1, HAR-2, HAR-3 and HAR-4 exist as anything other than prose at the
   milestone's base? Answer: no. The intent's C1 measurement found 126
   occurrences across 25 files and zero in any `.ts`, `.js` or `.mjs` product
   file under `apps/`, `src/`, `extension/` or `scripts/`, with
   `tests/held-out/fixture-harness-predicate.test.mjs:4` stating the position
   ("The harness itself does not exist yet (the A8 ruling defers it)"). T002's
   declaration `apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38` is
   therefore the first declaration of which harnesses exist — two rows,
   `PanelShellHarness` carrying HAR-1 and `AnswerBlockHarness` carrying HAR-2 —
   and T004's census
   (`research/raw/m073-verdict-claims.json`, ruled by
   `scripts/m073-verdict-claims.test.mjs`, 16 tests 0 fail in
   `.project/build/verify-T004.log:45-52`) binds all three criteria with
   `required: 0` driver rows, because every fact the criteria are written about
   is a fact about the panel's own files and rendered DOM, not a page reading.
2. Does `TestbedHarnessEnvironment.loader(fixture)` resolve inside the
   application's own nx/vitest run? Answer: yes, for both fixtures it was
   given. The record's `loader.hinge` group answers `call: resolved`,
   `answered: object`, `getHarness: function`, `getAllHarnesses: function` for
   a `PanelShellComponent` fixture and an `AnswerHostComponent` fixture, with
   `environmentKind: UnitTestElement` and `cdkVersion: 22.1.8`
   (`research/raw/m073-harness-measurement.json` groups `loader` and
   `loader.fixtures`); the same suite re-derives the record at every check run
   (`.project/build/verify-T001.log:18`: "2 loader reading(s), 3 shell
   control(s), 6 template(s) mounting the block, 0 paragraph(s) for an empty
   answer"), and T001's verify closed at 14 tests, 0 fail
   (`.project/build/verify-T001.log:31-35`).
3. Does the harness family need a dependency added? Answer: no. The record's
   `loader.packages` group names both entry points of the installed CDK
   (`@angular/cdk/testing` and `@angular/cdk/testing/testbed`, types and
   fesm2022 files), `cdkVersion` reads `22.1.8` inside the `~22.1.0` range
   `package.json` already carried, and the landed suites import from
   `@angular/cdk/testing` and `@angular/cdk/testing/testbed` with no manifest
   change (`apps/angular-ai-devtools/src/app/panel-shell.harness.ts:14-18`,
   `answer-block.harness.ts:17-21`); T002's and T003's verify runs passed with
   the same dependency set, and no task declares a manifest edit in its
   `files:`.
4. What did the harnesses cost the bundle? Answer: nothing measured.
   T005's project verify rebuilt the extension and the budget suite read the
   initial total at 603.71 kB — 603,713 B over 10 eager files — against the
   535.44 kB pre-milestone baseline, the same figure M072's declared
   `MILESTONE_BUDGET_MOVE` already carried, so the ceiling stays 603.72 kB and
   no move is declared (`.project/build/verify-T005.log:2525` and the build
   warning at `:5875`: "Budget 520.00 kB was not met by 83.71 kB with a total
   of 603.71 kB"). A harness lives in test code no build target imports, which
   is what the unchanged total states.

## Decisions

### The two harnesses are the panel shell and the answer block, declared in one constant

- **Decision**: the design system claims exactly two CDK component harnesses,
  declared once in `PANEL_HARNESSES`
  (`apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38`) — the shell
  harness rooted at `section.panel-shell`, the answer-block harness rooted at
  `app-answer` — and every reader, including both harness classes themselves,
  resolves its subject and claim from that constant rather than spelling its
  own (`panel-shell.harness.ts:19-29`, `answer-block.harness.ts:22-33`).
- **Runner-up**: let each harness hard-code its own host selector, or read
  M070's answer-block shell as the only subject (INTENT correction C2 shows
  the word "shell" answers to both components in this tree).
- **Evidence**: the plan's single-declaration shape is `PANEL_SURFACES`
  (`apps/angular-ai-devtools/src/app/app.routes.ts:20`, re-read by
  `scripts/panel-routes.test.mjs:69-125`); T002's declaration guard passes 8
  tests including the duplicate-copy and emptied-list mutants
  (`.project/build/verify-T002.log:104-120`), and T004's mutants redden a
  verbatim second copy and an emptied list naming both paths and the emptiness
  (`.project/build/verify-T004.log:36-41`).
- **Confidence**: high

### The two claims are bounded by a guard over a stated search space, never by today's zero

- **Decision**: SC2's absence is proved by
  `scripts/panel-harness-claims.test.mjs`, which reads both sides of the bound
  — the declaration's rows and every `@angular/cdk/testing` import under
  `apps/` — and refuses a HAR-3 or HAR-4 claim naming the claim and the row,
  and an undeclared harness file naming the file, each through in-memory
  mutants applied against the real checker.
- **Runner-up**: assert today's grep result (a vacuous pass, the defect
  INTENT.md E5 names), or leave the bound to M023's held-out suites.
- **Evidence**: the guard's own reading prints the search space it examined —
  declaration plus 144 files under `apps/`, 5 files importing the CDK harness
  family, 0 undeclared refusals — in T003's verify
  (`.project/build/verify-T003.log:105-117`, 9 tests 0 fail), and the held-out
  four fixture suites that own HAR-3 and HAR-4 for M023 stay green in the
  project verify (`.project/build/verify-T005.log:5859-5862`).
- **Confidence**: high

### A green harness suite is a jsdom proof and is stated as one

- **Decision**: both harness suites load through
  `TestbedHarnessEnvironment.loader(fixture)` inside the app's own
  nx/vitest/jsdom project (`package.json:17`) and state in their own header
  text that no browser instance and no Insurance Portal page is in scope —
  the claim is about what a harness can load and drive from the panel's own
  test project, never about what Chrome does with the extension.
- **Runner-up**: gate a criterion on a `control-ai-browsers` driver run.
- **Evidence**: the limit is written in both suites
  (`apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts:10-11`,
  `answer-block.harness.spec.ts:10-11`), the census rules `required: 0`
  driver rows with the reason naming why a page reading would be the wrong
  instrument (`research/raw/m073-verdict-claims.json` group `ruling.why`), and
  the wrong-surface mutant (E1) is proved against both harnesses in one
  combined fixture, in memory, in the same jsdom run
  (`answer-block.harness.spec.ts:165-247`).
- **Confidence**: high

### The bundle did not move, so the ceiling did not move

- **Decision**: `scripts/panel-bundle-budget.test.mjs` keeps
  `PRE_MILESTONE_INITIAL_KB` at 535.44 kB and `MILESTONE_BUDGET_MOVE` at
  M072's 68.28 kB, leaving the 603.72 kB ceiling unchanged; no M073 row is
  added because the measured total did not move.
- **Runner-up**: declare a fresh `MILESTONE_BUDGET_MOVE` row for M073.
- **Evidence**: T005's verify measured 603.71 kB / 603,713 B over 10 eager
  files against the 535.44 kB baseline and kept the 520kb warning and 1mb
  error (`.project/build/verify-T005.log:2520-2526`), and the two gate records
  the milestone staled were re-derived byte-stable before that verify —
  `m044-gate-shapes.json` sha256 `8672737…691c` at load and after the run, and
  `m056-gate-stability.json` sha256 `e0161c…8b42` likewise
  (`.project/build/verify-T005.log:3-5` and `:220-221`).
- **Confidence**: high

## For the planner

- **Wave-1 blockers**: none remain. The one risk the plan flagged — whether the
  CDK harness loader resolves inside the app's own vitest run rather than only
  in plain Node — was measured before anything was built on it: T001's armed
  spec proves the hinge and records it (`research/raw/m073-harness-measurement.json`,
  loader group), and every later task declares on that reading.
- **Walking skeleton**: measure first with no product change (T001 writes one
  record and its manifest row), then declare and land the shell harness
  (T002), the answer-block harness with the claim bound and the wrong-surface
  mutant (T003), the declaration mutants and the claims census (T004), and
  re-derive the two staled gate records before the project verify (T005).
- **Pitfalls → tasks**: `npm test` was red at the base head for one reason —
  the missing `research/raw/m073-verdict-claims.json` census — and the plan
  made that its own task (T004) rather than a hand edit; the census's
  re-capture moved the two gate records that cite suite counts, so T005
  re-derives both byte-stable before the verify; and `extension/panel/index.html`
  is tracked build output no task owns, which T005's Log states rather than
  declaring in its `files:`.

## User rulings

- None: no user ruling was asked for or given during this milestone. Every
  pinned-suite touch was declared in the task that made it, which is what
  `plan-lint`'s `pinned-file` check enforces (`AGENTS.md:294`), and the gate
  census's `SUITE_DIFF_REASONS` rows were added by the tasks that changed the
  suites (`scripts/gate-integrity.test.mjs:3594`).

## Still unknown

- Nothing measured remains open. The loader resolves in the app's own run, the
  two surfaces' mounts are recorded and re-checked on every test run, the
  claim bound and the one-declaration shape are guarded by suites that redden
  on mutants, the census rules all three criteria, and the budget reading is
  unchanged at 603,713 B against the 603.72 kB ceiling. The one limit this
  milestone states rather than resolves is the scope line both harness suites
  carry: the proofs are jsdom/TestBed proofs inside the panel's own test
  project, and no browser run was made — a browser-level reading of the two
  surfaces is `not investigated` by design, because no criterion asks for one.
