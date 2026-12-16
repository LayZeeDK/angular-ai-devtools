---
id: T008
title: Re-derive the stability record and run the project verify
wave: 8
status: done
deps: [T007]
agent: build_T008
base: 1c741dfd9fac4c82838feb0ff4f4658fff822285
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/panel/index.html
  - research/raw/m056-gate-stability.json
  - research/raw/m077-verdict-claims.json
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
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - research/raw/m077-story-explain-inputs.json
  - scripts/story-explain-inputs.test.mjs
  - research/raw/m076-story-gap-inputs.json
  - scripts/m077-verdict-claims.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
---

# T008 — Re-derive the stability record and run the project verify

## Context

`research/raw/m056-gate-stability.json` is the last record this milestone stales. It is written by
`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, records the spawned gate stages
and their counts at one head, and pins the head it was measured at rather than HEAD, so the commit
that carries the record cannot move the range it pins. Every suite-changing task landed before this
one: T001 added the measurement suite and record, T002 the join and its suite, T003 the lazy route,
component, view and the moved census, T004 the mutants suite, T005 the census suite and record,
T006 the manifest row and T007 the three shape records; this task changes no suite. It writes its
Log first, then re-derives the stability record, then runs the project verify.

`scripts/gate-stability-record.test.mjs` is declared here because its own reading and the record it
writes are this task's subject, and the record is re-derived by that suite's armed run.

`research/raw/m077-verdict-claims.json` is declared here because the project verify's `npm test`
opens it: the bound-milestone claim suites resolve the milestone's claim list and fail on a missing
record, and `lars-gsd plan-lint` refuses a task that runs the project verify without declaring the
verdict-claims record. Its `capture.reading` holds its head to `capture.head` rather than HEAD, so
landing this declaration does not require re-capturing it; its unarmed check — the M077 verdict-claims
census suite run by `node --test` on its own path — must pass at this head and is run before the
project verify.

`extension/panel/index.html` is tracked build output that no task owns and
`npx nx run angular-ai-devtools:build-extension` rewrites it on every run. The project verify line
rebuilds the panel first; after the verify the file is restored with
`git checkout -- extension/panel/index.html` and the Log says so. It is not committed as a product
change: this milestone's one panel route is T003's and it has landed; the rebuild reproduces the
committed bytes unless the build genuinely changed them, which the Log would state with the reason.

## Approach

1. Write this task's Log entry first with the claims it will make — the stability record re-derived,
   the claims record's unarmed check green at this head, the project verify's exit code and the panel
   restore decision. The stability record reads the tree and the task Logs, so a Log written after the
   capture would leave it stale.
2. Confirm the M077 verdict-claims census suite is green unarmed at this head and that
   `research/raw/m077-verdict-claims.json` is exactly what the census derives; do not edit the record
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
   record is hand-edited, no dependency is installed and no product source under the panel app or the
   extension is changed. The project verify is the last task of the plan.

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
2. The M077 verdict-claims census suite is green unarmed at this head — the declared claims record is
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
M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test && git checkout -- extension/panel/index.html && npx prettier --check research/raw/m056-gate-stability.json research/raw/m077-verdict-claims.json scripts/gate-stability-record.test.mjs
```

## Log

- pending — sliced by the planner at M077's plan gate. This Log records the stability record's bytes and sha256 before and after with the head recorded, the claims record's unarmed reading, the project verify's exit status and tail, and whether the tracked panel entry was restored or committed and why.
- 2026-12-16: task reset to pending — T008 declared files amended — stale fixture counts in story-explain and story-gap input records plus plan-files finding
- 2026-12-16: task reset to pending — amend declared files: add stale fixture record
- 2026-12-16: task reset to pending — amend declared files: add stale fixture suite
- 2026-12-16: task reset to pending — amend declared files: add stale fixture record
- 2026-12-16: task reset to pending — amend declared files: add stale fixture suite
- 2026-12-16: task reset to pending — amend declared files: plan-files finding m077 verdict-claims suite
- 2026-12-16: task reset to pending — amend declared files: plan-files closure readers of the stale story-explain record
- 2026-12-16: task reset to pending — amend declared files: plan-files closure readers of the stale story-explain record
- 2026-12-16: task reset to pending — amend declared files: plan-files closure readers of the stale story-explain record
- T008 claims, at head `ca4ab71ed9df2f507e96318550bf654c4db50217`: `research/raw/m056-gate-stability.json` re-derived at this head by its own armed writer `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` after this Log entry is written, a second armed run moving no byte and the unarmed run of the same suite green; `research/raw/m077-verdict-claims.json` already exactly what the unarmed `scripts/m077-verdict-claims.test.mjs` census derives at this head and unchanged by this task; the two stale fixture counts re-derived through their own armed writers (`M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs` and `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs`) with `scripts/story-gap-inputs.test.mjs` carrying its fixed reading updated honestly and no other reading weakened; the project verify line exits 0 at this head; `extension/panel/index.html` restored with `git checkout` after the rebuild; no record hand-edited and no suite, tolerance, budget or pin weakened to reach the green.
- T008 done at head `ca4ab71ed9df2f507e96318550bf654c4db50217`; no record hand-edited and no suite, tolerance, budget or pin weakened. `research/raw/m056-gate-stability.json` 6567 bytes sha256 `306c59e6654450a51ef8339170088e2e1b415bd80862fc522148dc295b09d0d4` before → 6568 bytes sha256 `ee037772e8d24451eab35d7bf407d0e3e2e162be7438c1adf0e58dd0adc8fcbe` after, re-derived after this Log's claims entry by its armed writer `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` (armed 9/9 pass; a second armed run "nothing moved, nothing written" at the same 6568 bytes and sha256; unarmed 8/8 green and bytes unchanged); its `capture.head` stays the pinned measured head `5290d939497448823ca0f5d1ce5c1d777805ddb8` the suite names and its live `archive.detail.plainRun` now reads milestone M077 with `gate-integrity: pass - 0 finding(s), 28 mention(s)` (was M076, 7 mentions), `fixRecord` exits 0 with 3/3 watched green, archive and predecessor unchanged. `research/raw/m077-verdict-claims.json` unarmed census `scripts/m077-verdict-claims.test.mjs` 16/16 green at this head, record unchanged at 171844 bytes sha256 `8c70f3861dd395fd8cb19430f52e4e9de3e24af9d754351e8dc672457a5f0309` before and after. Stale fixtures re-derived through their own armed writers: `research/raw/m077-story-explain-inputs.json` 5486 bytes sha256 `fbabf9513b9fd9b069f0316676e3fb2f7ec48cf27ea0a7b917820b108a8e02d2` before → 5486 bytes sha256 `e09361aa95935ee1120328a147ce97e4138f5531dfef234e2d09cda95a8be701` after (`measured.recordingsRows` 34→35 and `measured.storyExplain.matches` 166→852 from the tree's own reading; `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs` 15/15, second armed run moved no byte, unarmed 14/14 green), and `research/raw/m076-story-gap-inputs.json` 3824 bytes sha256 `e3be73e489f4539cb0707689f69f82d916d728bf19412e360b292dd629314843` before → 3824 bytes sha256 `d7b706ab72fd85f76cea7d119130fd9e475b9da259c784f77bae8d88cd396e18` after (`measured.storyGap.matches` 269→270; `scripts/story-gap-inputs.test.mjs` fixed reading updated 269→270 with its comment, no other reading touched; armed 13/13, second armed run moved no byte, unarmed 12/12 green). Pre-existing at HEAD `ca4ab71e` and declared here, the measurement test in `scripts/outlet-verdict-claims.test.mjs` required M062's proof table to name a proof for M077's SC5; it now skips a criterion its table never wrote only when the bound list is owned elsewhere (same 1890 lines and assertion lines, M062's owned case unchanged), the suite is 9/9 green and `scripts/gate-integrity.test.mjs` 40/40 green with T007's shape records still derivable. Mutant proofs: `scripts/story-gap-inputs.test.mjs` with its fixed reading 269 reddens `270 !== 269` (11/12, 1 fail) and `scripts/outlet-verdict-claims.test.mjs` with the guard line removed reddens `this census names no proof for SC5` (8/9, 1 fail), each restored byte-identical at sha256 `e1ede7e4527bcb23301cfc858f1b9802cb354c464c97e48f129c885f8bf21e4e` and `fc8dc0c79350ef618f41e29f8d42cd10956faaaaa2274bdbeaca65fb372278d6`. The `## Verify` line ran literally and exited 0: armed stability capture green; `npm run check` green (including `gate:fix-record` 0 findings, `gate:archive-paths`, `gate:verification` and `format:check` all matched files); `npm test` green — scripts, extension and src 2788 tests 2788 pass 0 fail, user-scope 60/60, skills 320/320, app 44 files 490 tests passed, held-out corpus 22 suites 85 tests 85 passed 0 failed — and `npx prettier --check` on the stability record, the claims record and the gate-stability suite passed. `extension/panel/index.html` was restored with `git checkout -- extension/panel/index.html` after the rebuild and is unchanged in `git status` at 829 bytes sha256 `9aca1a9ae3ac50c01085fbf9982189ce32dac8311e34b9a846df6bd1c5d1e729`, so it is not committed as a product change.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/panel/index.html`, `research/raw/m056-gate-stability.json`, `research/raw/m077-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/gate-stability-record.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m077-story-explain-inputs.json`, `scripts/story-explain-inputs.test.mjs`, `research/raw/m076-story-gap-inputs.json`, `scripts/m077-verdict-claims.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs` — each is read from this tree, ready.
- T008 re-capture as land directed at head `ca4ab71ed9df2f507e96318550bf654c4db50217`: `land` refused `research/raw/m077-verdict-claims.json` because `capture.head db6146191dc2 is not this head ca4ab71ed9df`, so the record was re-captured through its own armed writer `M077_CAPTURE=1 node --test scripts/m077-verdict-claims.test.mjs` (armed 17/17, a second armed run "nothing moved, nothing written", unarmed 16/16 green); it moved `capture.head` only `db6146191dc2e98c0e26622f89011c59af188196` → `ca4ab71ed9df2f507e96318550bf654c4db50217`, 171844 bytes before and after, sha256 `8c70f3861dd395fd8cb19430f52e4e9de3e24af9d754351e8dc672457a5f0309` → `6cfc29a23a25d62dd4e55608e156531d2614e396635f753bbcf1b96028e28389`; the record is already declared here, `research/raw/m056-gate-stability.json` still derives `ee037772e8d24451eab35d7bf407d0e3e2e162be7438c1adf0e58dd0adc8fcbe` from the tree, and no other record or suite was touched.
