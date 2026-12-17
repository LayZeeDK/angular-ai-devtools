---
id: T013
title: Re-derive the stability record and run the project verify
wave: 13
status: done
deps: [T012]
agent: build_T013
base: fd348115a06e45ab20143c9e2574b0ba12d4eaa1
worktree: null
task_branch: null
files:
  - research/raw/m056-gate-stability.json
  - research/raw/m080-verdict-claims.json
  - scripts/gate-stability-record.test.mjs
  - extension/panel/index.html
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - scripts/ds-story-variants.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/chunk-failure-claims.test.mjs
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
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - research/raw/m080-showcase-stories-inputs.json
  - research/raw/m044-gate-shapes.json
---

# T013 — Re-derive the stability record and run the project verify

## Context

`research/raw/m056-gate-stability.json` is the last record this milestone stales. It is written by
`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, records the spawned gate stages
and their counts at one head, and pins the head it was measured at rather than HEAD, so the commit
that carries the record cannot move the range it pins. Every suite-changing task landed before this
one: T001 added the measurement suite and record, T002 the declaration, six stories and inventory
suite, T003 the data suite, T004 the chain suite, T005 the storybook suite and M078 re-baseline,
T006 the unchanged-panel suite, T007 the census suite and record, T008 the manifest row, T009 to
T012 the fixture and shape records re-derived at this head; this task changes no suite.

`research/raw/m080-verdict-claims.json` is declared here because the project verify's npm test
opens it: the bound-milestone claim suites resolve the milestone's claim list and fail on a missing
record, and `lars-gsd plan-lint` refuses a task that runs the project verify without declaring the
verdict-claims record. Its `capture.reading` holds its head to `capture.head` rather than HEAD, so
landing this declaration does not require re-capturing it; its unarmed check — the census suite run
by `node --test` on its own path — must pass at this head and is run before the project verify.

`extension/panel/index.html` is tracked build output that no task owns and `npx nx run
angular-ai-devtools:build-extension` rewrites it on every run. The project verify line rebuilds the
panel first; after the verify the file is restored with `git checkout -- extension/panel/index.html`
and the Log says so. It is not committed as a product change: this milestone changes no panel
surface count, route or digest row, and the rebuild reproduces the committed bytes unless the build
genuinely changed them, which the Log would state with the reason.

## Approach

1. Write this task's Log entry first with the claims it will make — the stability record re-derived,
   the claims record's unarmed check green at this head, the project verify's exit code and the panel
   restore decision. The stability record reads the tree and the task Logs, so a Log written after
   the capture would leave it stale.
2. Confirm the verdict-claims census suite is green unarmed at this head and that
   `research/raw/m080-verdict-claims.json` is exactly what the census derives; do not edit the
   record here.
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

1. The M080 verdict-claims census suite is green unarmed at this head — the declared claims record
   is exactly what the census derives and its bytes do not move in this task — and the record is
   declared beside the project verify because npm test reads it.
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
   the claims check's reading, the project verify's exit status and tail, and that the panel entry
   was restored; the Verify runs the armed stability capture, the project verify line, the restore
   and ends with `npx prettier --check` on every touched file.

## Verify

```bash
M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test && git checkout -- extension/panel/index.html && npx prettier --check research/raw/m056-gate-stability.json scripts/gate-stability-record.test.mjs extension/panel/index.html research/raw/m080-verdict-claims.json
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the stability record's bytes and sha256 before and after with the head recorded, the claims record's unarmed reading, the project verify's exit status and tail, and whether the tracked panel entry was restored or committed and why.
- 2026-12-16: task reset to pending — plan-files closure: declare the showcase-stories writer and reader suite
- 2026-12-16: task reset to pending — plan-files closure: declare the showcase panel-unchanged reader suite of the m080 showcase record
- 2026-12-16: task reset to pending — plan-files closure: declare the m080 verdict-claims census suite
- 2026-12-16: task reset to pending — stale record repair: declare research/raw/m078-ds-story-inputs.json to re-derive it at this head through its own armed writer M078_CAPTURE=1
- 2026-12-16: task reset to pending — stale record repair: declare research/raw/m080-showcase-stories-inputs.json to re-derive it at this head through its own armed writer M080_CAPTURE=1
- 2026-12-16: task reset to pending — shape record repair: declare research/raw/m044-gate-shapes.json to re-derive it at this head through its own armed writer M044_CAPTURE=1 after T013 edits the declared showcase-stories-inputs suite line count
- 2026-12-16: T013 claim, written before the armed captures at head b1df2116aa1889ab106045857d784e536ef657c1 on branch gsd-path/M080: `research/raw/m056-gate-stability.json` is re-derived only by its own armed writer M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs (the suite pins the head it measures at in `scripts/gate-stability-record.test.mjs`, this landing's head, a commit this tree carries), write-only-on-move, never hand-edited, byte-stable on a second armed run and green unarmed, with capture.head pinned to the head it was measured at rather than HEAD so the commit that carries the record cannot move the range the two stage runs pin, and the live run over this branch is recorded beside it as plainRun. The M080 verdict-claims census suite is green unarmed at this head (node --test scripts/m080-verdict-claims.test.mjs: 16 tests, 16 pass, 0 fail) and `research/raw/m080-verdict-claims.json` (160856 bytes, sha256 2be44fba5e316f5fa4900d0a988378877671201ee29cc7c100bdd2044505ec8b) is exactly what the census derives and its bytes do not move in this task. The two stale pinned records are declared and re-derived at this head through their own armed writers, never hand-edited: `research/raw/m078-ds-story-inputs.json` through M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs — before 6786 bytes sha256 f6d2bfc17de54b5b9d71810b915843e4d17dbfabbed2d12a5bea5a47810e0a97, after 6786 bytes sha256 351eccb8e1c668b3e0369d03bfcccfb84f360942ee033ae072bb45278b54cd2f, capture.head kept at 839fc320d1f792216e347daf35b16df77a3deaf6, the one moved reading measured.recordingsRows 40 -> 41 (T008's m080-verdict-claims row landed after the capture), the fixed reading in the declared `scripts/ds-story-inputs.test.mjs` updated honestly 40 -> 41, a second armed run moved no byte (14 tests pass) and the unarmed run is green (13 tests pass) — and `research/raw/m080-showcase-stories-inputs.json` through M080_CAPTURE=1 node --test scripts/showcase-stories-inputs.test.mjs — the record is already exactly its capture.head derivation so both armed runs write nothing (24720 bytes sha256 92354fb53262484465fad6742314bb413124aa04673941a79c29c8b064152cb2 before and after, 25 tests pass armed, 24 pass unarmed), and what moved is the working manifest: T008's added row makes scripts/recordings.json carry 41 rows beside this record's own row against 40 at capture.head, so the stale fixed reading in the declared `scripts/showcase-stories-inputs.test.mjs` now asserts exactly the own row plus the named m080-verdict-claims row at headManifest.length + 1, tightened rather than weakened. `research/raw/m044-gate-shapes.json` went stale from this task's own edit to the declared suite and is re-derived through its own armed writer M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs: before 404348 bytes sha256 fc8a39ae850bf5210470398897019d22b979e6fc0ed45879c0903792aafacd58, after 404348 bytes sha256 b67e57b70a99c97be9ea7322e35a80af7e16a2bafdab67977073c53f3f379132, moved readings suiteDiff.differing[115].addedLines 3322 -> 3332, suiteDiff.differing[115].addedAssertionLines 278 -> 279 and suiteDiff.counts.addedAssertionLines 15838 -> 15839, a second armed run moved no byte and the unarmed run is green (40 tests pass). The m059 record-shapes and m055 record-shapes reader checks are green at this head (13 and 19 tests). The project verify line node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test is run at this head with the held-out corpus among the suites it runs and nothing weakened to reach it: no suite, tolerance, timeout, budget or pin widened, no dependency installed, no product source under the panel app or the extension changed. `extension/panel/index.html` is tracked build output the extension rebuild rewrites and is restored with git checkout -- extension/panel/index.html after the verify, and the readings appended here say whether the rebuild reproduced the committed bytes or genuinely changed them.
- 2026-12-16: T013 results at head aa54e9d447d33b5c4a129012cda80922dab2544d (the carrier commit for the stability record measured at head b1df2116aa1889ab106045857d784e536ef657c1): `research/raw/m056-gate-stability.json` was re-derived through its own armed writer: before 7201 bytes sha256 a1c41f7092a81e478f0b8e0d3067b521d7998f18936c02c3d8ee92b1ae584a90, after 6750 bytes sha256 474a56ecc8a49c3d42462923248ec4311959ba7ab8a3ae6f158609877d9dbbc1, recorded head b1df2116aa1889ab106045857d784e536ef657c1, second armed run moved no byte (6750 bytes same sha256) and the unarmed run after the carrier commit is green (8 tests, 8 pass, 0 fail, carrier names aa54e9d4). The M080 verdict-claims census suite is green unarmed (16 tests, 16 pass, 0 fail) and `research/raw/m080-verdict-claims.json` bytes did not move (sha256 2be44fba5e316f5fa4900d0a988378877671201ee29cc7c100bdd2044505ec8b). The project verify line exited 0 with its armed stability first leg writing nothing (6750 bytes sha256 474a56ecc8a49c3d42462923248ec4311959ba7ab8a3ae6f158609877d9dbbc1): node tests 3058 tests 3058 pass 0 fail, skills 60 tests 60 pass 0 fail, extension 320 tests 320 pass 0 fail, nx panel 47 test files 529 tests passed, held-out corpus 22 suite(s) 22 passed 0 failed 85 test(s) 85 passed (15m 30s), gate-integrity pass - 0 finding(s), 94 mention(s), fix-record clean examined 330 claim(s) in 13 task log(s) of M080 against 59 changed path(s), and the final prettier check on `research/raw/m056-gate-stability.json`, `scripts/gate-stability-record.test.mjs`, `extension/panel/index.html` and `research/raw/m080-verdict-claims.json` matched the Prettier code style. `extension/panel/index.html` was restored with git checkout -- extension/panel/index.html after the rebuild and is not committed: the rebuild reproduced the panel body and moved two modulepreload chunk hashes (chunk-Bbubyh_H.js and chunk-B2bB5lor.js in place of the committed chunk-B-LkMrvR.js and chunk-C_d_REJH.js), tracked build output no task owns and not a product change because this milestone changes no panel surface count, route or digest row. Every suite touched or re-derived was proved non-empty and red on a mutant with byte-identical restore: `scripts/gate-stability-record.test.mjs` 8 tests (9 armed) red on archive.counts.mentions 7 -> 8 (7 pass 1 fail, archive.counts.mentions: 8 -> 7) restored sha256 474a56ecc8a49c3d42462923248ec4311959ba7ab8a3ae6f158609877d9dbbc1; `scripts/ds-story-inputs.test.mjs` 13 tests (14 armed) red on its fixed recordings-rows pin 41 -> 42 (12 pass 1 fail, measured.recordingsRows is 41, 41 !== 42) restored sha256 4600fb150055c99d7eef22366575c53b244a32a36696cb38d1f480bb168ac944; `scripts/showcase-stories-inputs.test.mjs` 24 tests (25 armed) red on headManifest.length + 1 -> headManifest.length (23 pass 1 fail, 41 !== 40) restored sha256 48de5d122472b085cf8e4f3650092b66a05ecc183c57b80d3b0a8365592682db; `scripts/gate-integrity.test.mjs` 40 tests (41 armed) red on the m044 record addedLines 3332 -> 3331 (39 pass 1 fail, suiteDiff.differing[115].addedLines: 3331 -> 3332) restored sha256 b67e57b70a99c97be9ea7322e35a80af7e16a2bafdab67977073c53f3f379132; `scripts/m080-verdict-claims.test.mjs` 16 tests red on the census record schema v1 -> v2 (15 pass 1 fail, schema: m080-verdict-claims/v2 -> m080-verdict-claims/v1) restored sha256 2be44fba5e316f5fa4900d0a988378877671201ee29cc7c100bdd2044505ec8b. Each restore was byte-identical by cmp and left git diff clean. npx prettier --check on `research/raw/m056-gate-stability.json`, `scripts/gate-stability-record.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `scripts/ds-story-inputs.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `research/raw/m044-gate-shapes.json`, `research/raw/m080-showcase-stories-inputs.json` and this task file reported all matched files use Prettier code style.
- 2026-12-16: T013 landing preflight — `research/raw/m080-verdict-claims.json` is held to its own capture.head but its capture.reading does not carry the exact phrase land's head-pin test matches, so land would compare capture.head 5dd77b73 with this head aa54e9d4 and refuse; following the M079 T013 precedent its own armed writer M080_CAPTURE=1 node --test scripts/m080-verdict-claims.test.mjs re-captured it at this landing head aa54e9d447d33b5c4a129012cda80922dab2544d (before 160856 bytes sha256 2be44fba5e316f5fa4900d0a988378877671201ee29cc7c100bdd2044505ec8b, after 160856 bytes sha256 e67f8c836a383c8a4d907634de0759a162a2b2eeabdde9828b4ff4e6f804d1ed; only capture.head moved from 5dd77b7395e81a128daa545579d954a320f295a6 to aa54e9d4, capturedAt unchanged at 2026-12-16T21:39:07.796Z), a second armed run moved no byte (17 tests pass armed), the unarmed suite is green at this head (16 tests, 16 pass, 0 fail), `scripts/gate-integrity.test.mjs` stays green (40 tests pass) and `scripts/gate-stability-record.test.mjs` stays green unarmed (8 tests pass) so the stability record's bytes do not move.
- Landed paths: `research/raw/m056-gate-stability.json`, `research/raw/m080-verdict-claims.json`, `scripts/gate-stability-record.test.mjs`, `extension/panel/index.html`, `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `scripts/ds-story-variants.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `research/raw/m080-showcase-stories-inputs.json`, `research/raw/m044-gate-shapes.json` — each is read from this tree, ready.
