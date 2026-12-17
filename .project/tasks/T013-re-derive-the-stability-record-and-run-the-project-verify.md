---
id: T013
title: Re-derive the stability record and run the project verify
wave: 13
status: done
deps: [T012]
agent: build_T013
base: f44e5b60272f5bae1fdff96487f8c7e2fdbbe5b7
worktree: null
task_branch: null
files:
  - research/raw/m056-gate-stability.json
  - research/raw/m081-verdict-claims.json
  - scripts/gate-stability-record.test.mjs
  - extension/panel/index.html
  - scripts/m081-verdict-claims.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - scripts/ds-story-variants.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/tutor-answer.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - scripts/recordings-manifest.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/story-explain.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
---

# T013 — Re-derive the stability record and run the project verify

## Context

`research/raw/m056-gate-stability.json` is the last record this milestone stales. It is written by
`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, records the spawned gate stages
and their counts at one head, and pins the head it was measured at rather than HEAD, so the commit
that carries the record cannot move the range it pins. Every suite-changing task landed before this
one: T001-T006 landed the milestone's suites and the two m081 records, T007 the census suite and
record, T008 the census manifest row, T009 to T012 the fixture and shape records re-derived at this
head; this task changes no suite logic.

The census record `research/raw/m081-verdict-claims.json` is declared here because the project
verify's `npm test` opens it: the bound-milestone claim suites resolve the milestone's claim list and
fail on a missing record, and `lars-gsd plan-lint` refuses a task that runs the project verify
without declaring the verdict-claims record. Its `capture.head` is held to its own pinned reading, so
landing this declaration does not require re-capturing it unless its landing head refuses it; its
unarmed check — `node --test scripts/m081-verdict-claims.test.mjs` — must pass at this head and is
run before the project verify.

`extension/panel/index.html` is tracked build output that no task owns and
`npx nx run angular-ai-devtools:build-extension` rewrites it on every run. The project verify line
rebuilds the panel first; after the verify the file is restored with
`git checkout -- extension/panel/index.html` and the Log says so. It is not committed as a product
change: this milestone's panel surface change is carried by T005, and the rebuild reproduces the
committed bytes unless the build genuinely changed them, which the Log would state with the reason.

## Approach

1. Write this task's Log entry first with the claims it will make — the stability record re-derived,
   the census record's unarmed check green at this head, the census record re-captured at this
   landing's head if its head pin requires it, the project verify's exit code and the panel restore
   decision. The stability record reads the tree and the task Logs, so a Log written after the
   capture would leave it stale.
2. Confirm the verdict-claims census suite is green unarmed at this head and that
   `research/raw/m081-verdict-claims.json` is exactly what the census derives; where landing's head
   pin compares the census `capture.head` with this landing's head, re-capture it through its own
   armed writer `M081_CAPTURE=1 node --test scripts/m081-verdict-claims.test.mjs` (write-only-on-move,
   second armed run moving no byte) and record only the moved `capture.head` in the Log.
3. `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, twice: the first armed run
   re-derives `research/raw/m056-gate-stability.json` at this head, the second must move no byte, and
   the unarmed run of the same suite must be green. Its `capture.head` is this landing's head and its
   stage summaries are the ones this head prints.
4. Run the project verify exactly as the plan's `Project verify:` line states it:
   `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`.
   It bridges dependencies first, builds the extension before anything measures it, then runs
   `npm run check` and `npm test`, which includes the held-out corpus among the suites it runs.
5. Restore `extension/panel/index.html` with `git checkout -- extension/panel/index.html` after the
   project verify and say so in the Log; commit it only if the build genuinely changed it, which the
   Log would state with the reason and the diff.
6. Nothing is weakened to reach the green: no suite, tolerance, timeout, budget or pin is widened, no
   record is hand-edited, no dependency is installed and no product source under the panel app or
   the extension is changed. The project verify is the last task of the plan.
7. Every suite the pinned-file closure names on a file this task changes is declared here and re-run
   where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
   is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. The M081 verdict-claims census suite is green unarmed at this head — the declared claims record is
   exactly what the census derives — and the record is re-captured through its own armed writer at
   this landing's head only when its head pin would otherwise refuse the landing, with its bytes or
   its moved `capture.head` recorded in the Log and never hand-edited.
2. `research/raw/m056-gate-stability.json` is re-derived at this head by
   `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` after this task's Log is
   written; a second armed run moves no byte; an unarmed run is green; its stage runs and counts are
   the ones this head produces and its recorded head is this landing's head.
3. The project verify
   `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`
   exits 0 at this head, with the held-out corpus among the suites it runs and no suite, tolerance,
   budget or pin weakened to get there.
4. `extension/panel/index.html` is restored with `git checkout -- extension/panel/index.html` after
   the rebuild, or the rebuild's genuine change is stated with the reason in the Log; the Log states
   which.
5. The Log records the stability record's before and after bytes and sha256 with the head recorded,
   the census check's reading and re-capture if any, the project verify's exit status and tail, and
   that the panel entry was restored; no record is hand-edited and the placeholder Log line names no
   path.
6. The Verify runs the armed stability capture, the census unarmed check, the project verify line,
   the panel restore and ends with `npx prettier --check` on every touched file.

## Verify

```bash
M056_CAPTURE=1 node --experimental-strip-types --test scripts/gate-stability-record.test.mjs && node --experimental-strip-types --test scripts/m081-verdict-claims.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test && git checkout -- extension/panel/index.html && npx prettier --check research/raw/m056-gate-stability.json research/raw/m081-verdict-claims.json scripts/gate-stability-record.test.mjs extension/panel/index.html
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records the stability record's bytes and sha256 before and after with the head recorded, the claims record's unarmed reading and any head re-capture, the project verify's exit status and tail, and whether the tracked panel entry was restored or committed and why.
- 2026-12-17: task reset to pending — plan-files named the head-pinned records research/raw/m078-ds-story-inputs.json (written by declared suite scripts/ds-story-inputs.test.mjs), research/raw/m077-story-explain-inputs.json (written by declared suite scripts/story-explain-inputs.test.mjs), research/raw/m076-story-gap-inputs.json (written by declared suite scripts/story-gap-inputs.test.mjs), research/raw/m059-record-shapes.json (written by declared suite scripts/teardown-leak-shapes.test.mjs) and research/raw/m055-record-shapes.json (written by declared suite scripts/tutor-record-shapes.test.mjs), all read by scripts/defer-payload-unchanged.test.mjs, undeclared by T013; their capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-unchanged.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m080-verdict-claims.json (written by declared suite scripts/m080-verdict-claims.test.mjs and read by scripts/defer-payload-cost-inputs.test.mjs) undeclared by T013, whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-cost-inputs.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m081-defer-payload-cost-inputs.json (written by declared suite scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1 and read by scripts/defer-payload-record-shape.test.mjs) undeclared by T013, whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-record-shape.test.mjs instead and exempts the record in this Log, touching no record
- T013 claim, written before the armed captures at head 765bd935f7a197d6c657ca4a6d2c6c7d0345fc6f on branch gsd-path/M081: `research/raw/m056-gate-stability.json` is re-derived only by its own armed writer M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs, whose suite `scripts/gate-stability-record.test.mjs` pins the head it measures at in MEASURED_AT, this landing's head, a commit this tree carries; the record is write-only-on-move, never hand-edited, byte-stable on a second armed run and green unarmed, with capture.head pinned to the head it was measured at rather than HEAD so the commit that carries the record cannot move the range the two stage runs pin, and the live run over this branch is recorded beside it as plainRun. The M081 verdict-claims census suite is green unarmed at this head (node --experimental-strip-types --test scripts/m081-verdict-claims.test.mjs: 16 tests, 16 pass, 0 fail) and `research/raw/m081-verdict-claims.json` (162707 bytes, sha256 a977b1580c667461d9c100d6e9486238b4daf341ab1168414400c4e96360ad09) is exactly what the census derives; where land's head pin compares its capture.head with this landing's head it is re-captured at this head through its own armed writer M081_CAPTURE=1 node --test scripts/m081-verdict-claims.test.mjs, write-only-on-move, a second armed run moving no byte, only capture.head moved and recorded here, never hand-edited. The project verify line node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test is run at this head with the held-out corpus among the suites it runs and nothing weakened to reach it: no suite, tolerance, timeout, budget or pin widened, no dependency installed, no product source under the panel app or the extension changed. `extension/panel/index.html` is tracked build output the extension rebuild rewrites and is restored with git checkout -- extension/panel/index.html after the verify, and the readings appended here say whether the rebuild reproduced the committed bytes or genuinely changed them.
- 2026-12-17: T013 results at head b334115bb2094b0797307cd6dac5faca87f1a6ec (the carrier commit for the stability record measured at head 765bd935f7a197d6c657ca4a6d2c6c7d0345fc6f): `research/raw/m056-gate-stability.json` was re-derived at head 765bd935f7a197d6c657ca4a6d2c6c7d0345fc6f through its own armed writer M056_CAPTURE=1 node --experimental-strip-types --test `scripts/gate-stability-record.test.mjs` after this Log claim was written, with MEASURED_AT set to that head and never hand-edited: before 6750 bytes sha256 474a56ecc8a49c3d42462923248ec4311959ba7ab8a3ae6f158609877d9dbbc1, after 6747 bytes sha256 669004b0ac262e605bce9a44eef8cb244a613439948f442c0b9b56e2f3d3613d, recorded head 765bd935f7a197d6c657ca4a6d2c6c7d0345fc6f; the second armed run moved no byte (armed idempotence 6747 bytes sha256 669004b0ac262e605bce9a44eef8cb244a613439948f442c0b9b56e2f3d3613d before and after), the armed run is 9 tests 9 pass 0 fail, and its sections record archive exit 0 with 0 finding(s) and 7 mention(s), claimsExamined 4 in 5 M044 task logs against 1955 changed paths, fixRecord 3 watched green of 3 (0 red) with fail 0, predecessor exit 0 with 4 mentions, and plainRun milestone M081 pass - 0 finding(s), 75 mention(s); the unarmed run at the carrier commit is 8 tests 8 pass 0 fail and its carrier list names 1 commit, newest b334115b. The M081 verdict-claims census suite was green unarmed at this head before the project verify (16 tests, 16 pass, 0 fail), and because land's head pin compares `research/raw/m081-verdict-claims.json` capture.head with the landing head the record was re-captured at this head through its own armed writer M081_CAPTURE=1 node --test `scripts/m081-verdict-claims.test.mjs`: only capture.head moved from 3fa06409e7ceec29b44b2fd6882778fd6dd5e1c8 to b334115bb2094b0797307cd6dac5faca87f1a6ec, before 162707 bytes sha256 a977b1580c667461d9c100d6e9486238b4daf341ab1168414400c4e96360ad09, after 162707 bytes sha256 aad10caa80c270f8f1df1e7fa684fbb36930445d038e96a820523deab8caa310, capturedAt unchanged at 2026-12-17T05:43:04.489Z, a second armed run moved no byte (17 armed tests pass), and the unarmed census run is 16 tests 16 pass 0 fail; the record was never hand-edited. Every suite re-run is non-empty and reddens on a mutant with byte-identical restore: `scripts/gate-stability-record.test.mjs` 8 tests red on archive.counts.mentions 7 -> 8 (7 pass 1 fail, Error: the recording disagrees with this run's derivation at 1 value(s) (re-capture with M056_CAPTURE=1 after naming what moved): archive.counts.mentions: 8 -> 7) restored sha256 669004b0ac262e605bce9a44eef8cb244a613439948f442c0b9b56e2f3d3613d; `scripts/m081-verdict-claims.test.mjs` 16 tests red on its schema v1 -> v2 (15 pass 1 fail, AssertionError: research/raw/m081-verdict-claims.json is not what this head derives: schema: "m081-verdict-claims/v2" -> "m081-verdict-claims/v1" - re-capture with M081_CAPTURE=1 node --test scripts/m081-verdict-claims.test.mjs) restored sha256 aad10caa80c270f8f1df1e7fa684fbb36930445d038e96a820523deab8caa310; `scripts/defer-payload-unchanged.test.mjs` 19 tests red on the census capture.command naming a suite the manifest does not declare (Error: research/raw/m081-verdict-claims.json: capture.command names no scripts/m081-verdict-claims.test.mjs, where scripts/recordings.json declares that writer suite — the record was hand-edited or its writer moved) restored byte-identical sha256 aad10caa80c270f8f1df1e7fa684fbb36930445d038e96a820523deab8caa310. The declared reader suites re-run green at this head: `scripts/defer-payload-unchanged.test.mjs` 19 tests 19 pass 0 fail, `scripts/defer-payload-cost-inputs.test.mjs` 18 tests 18 pass 0 fail, `scripts/defer-payload-record-shape.test.mjs` 12 tests 12 pass 0 fail. `extension/panel/index.html` is tracked build output no task owns: npx nx run angular-ai-devtools:build-extension rewrote it from the committed 829 bytes sha256 9aca1a9ae3ac50c01085fbf9982189ce32dac8311e34b9a846df6bd1c5d1e729 to 880 bytes sha256 f648e11aa0d89516197b7a2150de3f3f54249ab2c05fae87ee4814e5842fb78d, moving the modulepreload chunk hashes chunk-C_d_REJH.js to chunk-Bbubyh_H.js and chunk-B2bB5lor.js and reordering the chunk-7XOsC4vL.js, chunk-Cr4qBomr.js and chunk-B-LkMrvR.js links, which is tracked build output this milestone's panel surface change does not carry (T005 carries it), so it was restored with git checkout -- extension/panel/index.html and is not committed, its committed bytes staying 829 bytes sha256 9aca1a9ae3ac50c01085fbf9982189ce32dac8311e34b9a846df6bd1c5d1e729. npx prettier --check on `research/raw/m056-gate-stability.json`, `research/raw/m081-verdict-claims.json`, `scripts/gate-stability-record.test.mjs` and the task file reported All matched files use Prettier code style!
- 2026-12-17: T013 Verify ran literally and exited 0: M056_CAPTURE=1 node --experimental-strip-types --test `scripts/gate-stability-record.test.mjs` wrote nothing (6747 bytes sha256 669004b0ac262e605bce9a44eef8cb244a613439948f442c0b9b56e2f3d3613d, 9 tests 9 pass 0 fail), node --experimental-strip-types --test `scripts/m081-verdict-claims.test.mjs` reported 16 tests 16 pass 0 fail, node scripts/ensure-sidecar-deps.mjs exited 0, npx nx run angular-ai-devtools:build-extension exited 0, npm run check exited 0 (gate-integrity pass - 0 finding(s); fix-record clean examined 428 claim(s) in 13 task log(s) of M081 against 70 changed path(s) of 39d769c4d197c74483fe6c85552e61d1456dec28..b334115bb2094b0797307cd6dac5faca87f1a6ec; 368 declared path(s) byte-identical; gate-integrity: pass - 0 finding(s), 75 mention(s); format:check All matched files use Prettier code style), npm test exited 0 (node stage 3164 tests 3164 pass 0 fail; user-scope 60 tests 60 pass 0 fail; skills 320 tests 320 pass 0 fail; app 47 test files 531 tests passed; held-out corpus 22 suite(s) 22 passed 0 failed, 85 test(s) 85 passed in 12m 33s), then git checkout -- `extension/panel/index.html` restored the tracked panel entry to its committed 829 bytes sha256 9aca1a9ae3ac50c01085fbf9982189ce32dac8311e34b9a846df6bd1c5d1e729 and npx prettier --check on `research/raw/m056-gate-stability.json`, `research/raw/m081-verdict-claims.json`, `scripts/gate-stability-record.test.mjs` and `extension/panel/index.html` printed All matched files use Prettier code style! The Verify's extension rebuild again moved the modulepreload chunk hashes and the final git checkout restored the committed bytes, so the panel entry carries no commit. An earlier literal run of the same Verify failed only on one pre-existing timing-dependent capture assertion in scripts/sanitizer-bypass.test.mjs (the capture must hold at least one warning with no covering record — the agent’s subscription lands after the first render); that suite passed 10 tests 10 pass 0 fail standalone and in the re-run and no file of this task touches it; nothing was weakened.
- Landed paths: `research/raw/m056-gate-stability.json`, `research/raw/m081-verdict-claims.json`, `scripts/gate-stability-record.test.mjs`, `extension/panel/index.html`, `scripts/m081-verdict-claims.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `scripts/ds-story-variants.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/tutor-answer.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `scripts/recordings-manifest.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/story-explain.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-record-shape.test.mjs` — each is read from this tree, ready.
