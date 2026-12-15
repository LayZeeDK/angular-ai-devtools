---
id: T008
title: Re-derive the stability record and run the project verify
wave: 8
status: done
deps: [T007]
agent: build_T008
base: 5f6551857846e0d1272c63be8b07fbaea45dad1a
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/panel/index.html
  - research/raw/m056-gate-stability.json
  - research/raw/m076-verdict-claims.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/gate-stability-record.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - research/raw/m076-story-gap-inputs.json
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
---

# T008 — Re-derive the stability record and run the project verify

## Context

`research/raw/m056-gate-stability.json` is the last record this milestone stales. It is written by
`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, records the spawned gate stages
and their counts at one head, and pins the head it was measured at rather than HEAD, so the commit
that carries the record cannot move the range it pins. Every suite-changing task landed before this
one: T001 added the fixture-pair suite and record, T002 the join and its suite, T003 the panel surface
and the moved census, T004 the mutants suite, T005 the census suite and record, T006 the manifest row
and T007 the three shape records; this task changes no suite. It writes its Log first, then re-derives
the stability record, then runs the project verify.

`scripts/gate-stability-record.test.mjs` is declared here because its own reading and the record it
writes are this task's subject, and the record is re-derived by that suite's armed run.

`research/raw/m076-verdict-claims.json` is declared here because the project verify's `npm test` opens
it: the bound-milestone claim suites resolve the milestone's claim list and fail on a missing record,
and `lars-gsd plan-lint` refuses a task that runs the project verify without declaring the
verdict-claims record. Its `capture.reading` holds its head to `capture.head` rather than HEAD, so
landing this declaration does not require re-capturing it; its unarmed check — the M076
verdict-claims census suite run by `node --test` on its own path — must pass at this head and is run
before the project verify.

`extension/panel/index.html` is tracked build output that no task owns and
`npx nx run angular-ai-devtools:build-extension` rewrites it on every run. The project verify line
rebuilds the panel first; after the verify the file is restored with
`git checkout -- extension/panel/index.html` and the Log says so. It is not committed as a product
change: this milestone's one panel surface is T003's and it has landed; the rebuild reproduces the
committed bytes unless the build genuinely changed them, which the Log would state with the reason.

## Approach

1. Write this task's Log entry first with the claims it will make — the stability record re-derived,
   the claims record's unarmed check green at this head, the project verify's exit code and the panel
   restore decision. The stability record reads the tree and the task Logs, so a Log written after the
   capture would leave it stale.
2. Confirm the M076 verdict-claims census suite is green unarmed at this head and that
   `research/raw/m076-verdict-claims.json` is exactly what the census derives; do not edit the record
   here.
3. `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, twice: the first armed run
   re-derives `research/raw/m056-gate-stability.json` at this head, the second must move no byte, and
   the unarmed run of the same suite must be green. Its `capture.head` is this landing's head and its
   stage summaries are the ones this head prints. Neither shape record is re-declared here — T007
   re-derived all three at its own head, before this one.
4. Run the project verify exactly as the plan's `Project verify:` line states it:
   `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`.
   It bridges dependencies first, builds the extension before anything measures it, then runs
   `npm run check` and `npm test`, which includes the held-out corpus among the suites it runs.
5. Restore `extension/panel/index.html` with `git checkout -- extension/panel/index.html` after the
   project verify and say so in the Log; commit it only if the build genuinely changed it, which the
   Log would state with the reason and the diff.
6. Nothing is weakened to reach the green: no suite, tolerance, timeout, budget or pin is widened, no
   record is hand-edited, no dependency is installed and no product source under
   `apps/angular-ai-devtools/src` or `extension/` is changed. The project verify is the last task of
   the plan (N7).

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m056-gate-stability.json` is re-derived at this head by
   `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` after this task's Log is
   written; a second armed run moves no byte; an unarmed run is green; its stage runs and counts are
   the ones this head produces and its recorded head is this landing's head.
2. The M076 verdict-claims census suite is green unarmed at this head — the declared claims record is
   exactly what the census derives and its bytes do not move in this task — and the record is
   declared beside the project verify because `npm test` reads it.
3. The project verify
   `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`
   exits 0 at this head, with the held-out corpus among the suites it runs and no suite, tolerance,
   budget or pin weakened to get there.
4. `extension/panel/index.html` is restored with `git checkout -- extension/panel/index.html` after
   the rebuild, or the rebuild's genuine change is stated with the reason in the Log; the Log states
   which.
5. The Log records the stability record's before and after bytes and sha256 with the head recorded,
   the claims check's reading, the project verify's exit status and tail, and that the panel entry was
   restored; the Verify runs the armed stability capture, the project verify line, the restore and
   `npx prettier --check` on every touched file.

## Verify

```bash
M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test && git checkout -- extension/panel/index.html && npx prettier --check research/raw/m056-gate-stability.json research/raw/m076-verdict-claims.json scripts/gate-stability-record.test.mjs scripts/m076-verdict-claims.test.mjs
```

## Log

- pending — sliced by the planner at M076's plan gate. This Log records the stability record's bytes and sha256 before and after with the head recorded, the claims record's unarmed reading, the project verify's exit status and tail, and whether the tracked panel entry was restored or committed and why.
- 2026-12-15 — build — M076 T008 enters at base head fd5de460ae1c485459d70b7350738414d438337f. This entry is written before any capture because `research/raw/m056-gate-stability.json` reads the tree and the task Logs. The M076 verdict-claims census suite `scripts/m076-verdict-claims.test.mjs` is run unarmed at this head before the project verify and is expected green, with `research/raw/m076-verdict-claims.json` exactly what the census derives and moving no byte in this task. `research/raw/m056-gate-stability.json` is re-derived through its own armed writer (before: 6568 bytes, sha256 ee02bb8f85d7a88ca2c2e5fc1b9758bfe54892dfead189f744f2a12d12f2fa96), a second armed run moves no byte, and the unarmed run of `scripts/gate-stability-record.test.mjs` is green. The project verify line the task states runs literally and is expected to exit 0 with no suite, tolerance, budget, pin or timeout widened, no record hand-edited and no dependency installed. `extension/panel/index.html` is restored with git checkout after the rebuild because the build rewrites tracked output and this milestone changes no panel source, and it is not committed. After values, counts, the recorded head, the project verify exit code and output tail are recorded below once measured.
- 2026-12-15: task reset to pending — T008 did not land: project verify exited 1 on a stale story-gap-inputs record (measured.storyGap.matches recorded 135, derived 268) in undeclared files, and on the story-gap-mutants AC6 last-block assertion broken by M076 T005 appending a SUITE_DIFF_REASONS block after the mutants row; build blocked for plan repair
- 2026-12-15: task reset to pending — fix the stale fixture count and the AC6 ordering pin
- 2026-12-15: task reset to pending — fix the stale fixture count and the AC6 ordering pin
- 2026-12-15: task reset to pending — fix the stale fixture count and the AC6 ordering pin
- 2026-12-15: task reset to pending — declare the suite that reads the story-gap inputs record, as plan-files names it
- 2026-12-15 — build — M076 T008 declared files amended and re-activated at head a8b76edb050c7c84656a0a478fb7162328022a18 after the first attempt reset on two pre-existing failures it could not declare: the stale story-gap-inputs record (measured.storyGap.matches recorded 135, derived 268, moved because M076 T005 added its census suite after T001 recorded the count) and the story-gap-mutants AC6 assertion that this suite's SUITE_DIFF_REASONS row in `scripts/gate-integrity.test.mjs` is the last block, broken because the later task T005 legitimately appended its own SUITE_DIFF_REASONS block after T004's row — the ordering clause no longer holds, and the row itself is intact and unchanged. The repair declares `research/raw/m076-story-gap-inputs.json`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs` and the suite `scripts/story-gap.test.mjs` that plan-files named as reading the record, and changes nothing else: the record is re-derived only through its own armed writer M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs (3823 bytes, sha256 c2b74133799bcac888fb9779b73f0f9e34c5a5c8ddac4eeef3f3b5bf1ee978e4, measured.storyGap.matches 268), `scripts/story-gap-inputs.test.mjs` updates its one fixed reading 135 -> 268, and `scripts/story-gap-mutants.test.mjs` replaces the last-block assertion with an exactly-once presence check of the same well-formed row while keeping the missing-row mutant that reddens naming the suite; both suite edits keep their line counts, assertion-line counts, test declarations and earlier cited lines in shape so the M044 shape record and the M076 verdict-claims record stay exact. `scripts/gate-integrity.test.mjs` is not reordered. After re-activation the stability record `research/raw/m056-gate-stability.json` is re-derived by its own armed writer M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs at head a8b76edb: before 6568 bytes sha256 ee02bb8f85d7a88ca2c2e5fc1b9758bfe54892dfead189f744f2a12d12f2fa96, after 6567 bytes sha256 306c59e6654450a51ef8339170088e2e1b415bd80862fc522148dc295b09d0d4, a second armed run moves no byte and reports nothing moved, and the unarmed run is 8 tests, 8 pass, 0 fail with bytes unchanged; its recorded stage head stays 5290d939497448823ca0f5d1ce5c1d777805ddb8 and its plainRun carries milestone M076 with 7 mentions. The M076 verdict-claims census suite `scripts/m076-verdict-claims.test.mjs` is green unarmed at this head: 16 tests, 16 pass, 0 fail, and `research/raw/m076-verdict-claims.json` is exactly what this head derives, 121637 bytes sha256 dc84f6d495de32eaf8349af047e3ad0048a5d1c929623411fcfa387d415c86cf, moving no byte. The full project verify line follows and its exit code, tails and the panel restore are recorded in the next bullet once measured.
- 2026-12-15 — build — M076 T008 ran the full project verify line literally (node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test): it exited 0 with every leg green. The rebuild succeeded (bundle 603.74 kB, the existing declared ceiling, unchanged) and the tracked `extension/panel/index.html` was restored with git checkout -- extension/panel/index.html afterward; the rebuild reproduced the committed bytes so it showed no diff and was not committed and no panel source changed. npm run check passed every stage including gate:fix-record (0 findings, 7 mentions) and format:check. npm test totals: the node --test stage 2712 tests, 2712 pass, 0 fail, 0 skipped, 0 todo (the five previously red tests are green and no test left the roster); run-user-scope-tests 60 tests, 60 pass, 0 fail; test:skills 320 tests, 320 pass, 0 fail; test:app 43 test files passed, 478 tests passed; test:held-out 22 suites, 22 passed, 0 failed, 85 tests, 85 passed in 12m 26s, whose final line is the tail. The fixes were re-proven before the verify: `scripts/story-gap-inputs.test.mjs` unarmed 12 tests, 12 pass, 0 fail with `research/raw/m076-story-gap-inputs.json` at 3823 bytes sha256 c2b74133799bcac888fb9779b73f0f9e34c5a5c8ddac4eeef3f3b5bf1ee978e4 and measured.storyGap.matches 268; `scripts/story-gap-mutants.test.mjs` 32 tests, 32 pass, 0 fail, declaration count 21, with the AC6 missing-row mutant red as scripts/gate-integrity.test.mjs carries no SUITE_DIFF_REASONS row for 'scripts/story-gap-mutants.test.mjs', so the suite reddens gate-integrity with no reason read for it (AC6); `scripts/m076-verdict-claims.test.mjs` 16 tests, 16 pass, 0 fail with `research/raw/m076-verdict-claims.json` unchanged at 121637 bytes sha256 dc84f6d495de32eaf8349af047e3ad0048a5d1c929623411fcfa387d415c86cf; and `scripts/gate-integrity.test.mjs` 40 tests, 40 pass, 0 fail with the M044 gate-shapes record still exact. `research/raw/m056-gate-stability.json` stays 6567 bytes sha256 306c59e6654450a51ef8339170088e2e1b415bd80862fc522148dc295b09d0d4 after this Log write, re-derived only by its own armed writer at head a8b76edb and proven idempotent on a second armed run with its unarmed run 8 tests, 8 pass, 0 fail. npx prettier --check passed on every touched file. No suite, assertion, tolerance, timeout, budget or pin was widened, no dependency was installed, no record was hand-edited, and no product source was changed.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/panel/index.html`, `research/raw/m056-gate-stability.json`, `research/raw/m076-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/gate-stability-record.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m076-story-gap-inputs.json`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs` — each is read from this tree, ready.
- 2026-12-15 — build — M076 T008 re-captured `research/raw/m076-verdict-claims.json` at head a8b76edb050c7c84656a0a478fb7162328022a18 through its own armed writer `M076_CAPTURE=1 node --test scripts/m076-verdict-claims.test.mjs` because `lars-gsd land` refused the recording: "research/raw/m076-verdict-claims.json: capture.head a98f64e810bc is not this head a8b76edb050c; the recording claims the tree it was captured at, and this Verify would judge a different one." The land compares the record's capture.head with the head its Verify judges, and the record still carried the head of the earlier capture. The armed writer moved only capture.head, from a98f64e810bc9ad5d9b2a3c16c8527b9811d733b to a8b76edb050c7c84656a0a478fb7162328022a18, keeping capture.capturedAt 2026-12-15T19:55:12.416Z: before 121637 bytes sha256 dc84f6d495de32eaf8349af047e3ad0048a5d1c929623411fcfa387d415c86cf, after 121637 bytes sha256 16d1c086f5303fda7de6496b7e3aa84999d683f48ffba797d75d7c49dee35f76, a second armed run moved no byte, and the unarmed run is 16 tests, 16 pass, 0 fail. AC2's clause that the record's bytes do not move in this task cannot hold once the land requires the record at its own head: the bytes moved in capture.head alone, so the earlier reading recorded above (121637 bytes sha256 dc84f6d495de32eaf8349af047e3ad0048a5d1c929623411fcfa387d415c86cf) is superseded by the after bytes stated here; no other byte of the record moved, no assertion, pin or budget was weakened, and no record was hand-edited.
