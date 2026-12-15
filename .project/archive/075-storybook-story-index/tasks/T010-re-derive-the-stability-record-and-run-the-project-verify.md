---
id: T010
title: Re-derive the stability record and run the project verify
wave: 8
status: done
deps: [T009]
agent: build_T010
base: de8ccc9b1cb4d6a5043e009d15fd3cec185119eb
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/panel/index.html
  - research/raw/m056-gate-stability.json
  - research/raw/m074-extension-probe.json
  - research/raw/m075-verdict-claims.json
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
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - scripts/m075-verdict-claims.test.mjs
---

# T010 — Re-derive the stability record and run the project verify

## Context

`research/raw/m056-gate-stability.json` is the last record this milestone stales. It is written by
`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, records the spawned gate stages
and their counts at one head, and pins the head it was measured at rather than HEAD, so the commit
that carries the record cannot move the range it pins. Every suite-changing task landed before this
one: T007 added the census suite and moved the claim-list counts, T008 landed the manifest row, T009
re-derived `research/raw/m044-gate-shapes.json` and `research/raw/m059-record-shapes.json`; this task
changes no suite. It writes its Log first, then re-derives the stability record, then runs the project
verify.

`scripts/gate-stability-record.test.mjs` is declared here because its own reading and the record it
writes are this task's subject, and the record is re-derived by that suite's armed run.

`research/raw/m075-verdict-claims.json` is declared here because the project verify's `npm test`
opens it: `scripts/overlay-verdict-claims.test.mjs` and `scripts/guard-verdict-claims.test.mjs`
resolve the bound milestone's claim list and fail on a missing record, and `lars-gsd plan-lint`
refuses a task that runs the project verify without declaring the verdict-claims record. Its
`capture.reading` holds its head to `capture.head` rather than HEAD, so landing this declaration does
not require re-capturing it; its unarmed check — the M075 verdict-claims census suite run by
`node --test` on its own path — must pass at this head and is run before the project verify.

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
2. Confirm the M075 verdict-claims census suite is green unarmed at this head and that
   `research/raw/m075-verdict-claims.json` is exactly what the census derives; do not edit the record
   here.
3. `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, twice: the first armed run
   re-derives `research/raw/m056-gate-stability.json` at this head, the second must move no byte, and
   the unarmed run of the same suite must be green. Its `capture.head` is this landing's head and its
   stage summaries are the ones this head prints. Neither shape record is re-declared here — T009
   re-derived both at its own head, before this one.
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

- Every suite the pinned-file closure names on a file this task changes is declared here and
  re-run where its assertion moves, so a landing cannot red a suite it did not declare; no earlier
  assertion is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m056-gate-stability.json` is re-derived at this head by
   `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` after this task's Log is
   written; a second armed run moves no byte; an unarmed run is green; its stage runs and counts are
   the ones this head produces and its recorded head is this landing's head.
2. The M075 verdict-claims census suite is green unarmed at this head — the declared claims record is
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
M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test && git checkout -- extension/panel/index.html && npx prettier --check research/raw/m056-gate-stability.json research/raw/m075-verdict-claims.json scripts/gate-stability-record.test.mjs
```

## Log

- pending — sliced by the planner at M075's plan gate. This Log records the stability record's bytes and sha256 before and after with the head recorded, the claims record's unarmed reading, the project verify's exit status and tail, and whether `extension/panel/index.html` was restored or committed and why.
- 2026-12-15: task reset to pending — it reads extension/panel/index.html, the panel entry this task builds and restores
- 2026-12-15: task reset to pending — it reads research/raw/m075-verdict-claims.json, the claims record this task declares because npm test reads it
- 2026-12-15 — build — T010 enters at base head 3ea5918486e5299234758ff4a51f00ddcd28776b. This entry is written before any capture because research/raw/m056-gate-stability.json reads the tree and the task Logs. The M075 verdict-claims census suite scripts/m075-verdict-claims.test.mjs is run unarmed at this head before the project verify and is expected green, with research/raw/m075-verdict-claims.json deriving as its own bytes and moving no byte in this task. research/raw/m056-gate-stability.json is re-derived through its own armed writer (before: 6568 bytes, sha256 698f005acb92b4d6638fef3c1421c9b9d3557ab108202a8da81f7638156b545e), a second armed run moves no byte, and the unarmed run is green. The project verify line the task states runs literally and is expected to exit 0 with no suite, tolerance, budget or pin widened and no dependency installed. extension/panel/index.html is restored with git checkout -- extension/panel/index.html after the rebuild because this milestone changes no panel source and the build is expected to reproduce the committed bytes, and it is not committed. After values, counts, the recorded head, the project verify exit code and output tail are recorded below once measured.
- 2026-12-15 — build — The project verify was run literally at base head 3ea5918486e5299234758ff4a51f00ddcd28776b and exited 1 inside npm test; the task is not landed. The armed stability capture passed 9 tests 9 pass 0 fail; ensure-sidecar-deps and build-extension succeeded with the build printing Initial total 603.73 kB; npm run check exited 0 with gate-integrity archive-paths pass 0 finding(s), gate-integrity fix-record pass 0 finding(s) 30 mention(s), and format:check reporting All matched files use Prettier code style; npm test ran the scripts, extension and src suites and reported tests 2623, pass 2612, fail 11. The 11 failures are in files this task does not declare and no budget, tolerance or suite was widened: scripts/panel-bundle-budget.test.mjs (the measured initial total does not exceed the 535.44 kB baseline) and scripts/image-budget.test.mjs (image-budget: the initial total stays inside the declared ceiling) both fail because extension/panel initial total 603.73 kB exceeds the pre-milestone baseline of 603.72 kB by 0.01 kB, eager files including main.js 160708 B (up 14 B from 160694 B); scripts/outlet-verdict-claims.test.mjs fails reddens naming the edge a mapping row was deleted for, and reads the committed plan (a plan whose ## Held-out checks lost one mapping row passed on the mutant, so the mutation is not caught); scripts/visual-qa-style-read.test.mjs fails every citation in the recording still names the line it quotes and mutants D1, D2 and D3 because research/raw/m054-style-read.json cites extension/background.js, extension/relay.js and extension/manifest.json lines that M075's storybook additions shifted (24 stale citations listed, including extension/manifest.json:39 which now reads ],); scripts/webmcp-api.test.mjs fails the recording answers the three exposure questions and names the canary, every cited path and line is the one the record read, and a doctored citation reddens naming the claim it breaks because research/raw/m052-webmcp-api.json cites extension/manifest.json:39 as "world": "MAIN" while that line now reads ],. The stability record re-derived above is left in the working tree at 6568 bytes sha256 1ad18bdf1980a5ae6cc45da0e39306dc1a3e1c2c140e3a07f9db9510d9da5659, the M075 verdict-claims record did not move at 93710 bytes sha256 d438a30cbb31cc766f21b586da2d196c81dc8de59f378543bacd3fc98bdab5f1, and extension/panel/index.html was restored with git checkout -- extension/panel/index.html after the build because the build rewrote it and it is not committed.
- 2026-12-15: task reset to pending — T010 did not land: project verify red; build blocked for repair
- 2026-12-15 — build — T010 re-derived \`research/raw/m056-gate-stability.json\` through its own armed writer at base head 87367f3c80dd5ba9004174672a31125d27124ce5 after this Log was written, ran the project verify literally, and both exited 0. Stability record: before 6568 bytes sha256 698f005acb92b4d6638fef3c1421c9b9d3557ab108202a8da81f7638156b545e; after 6568 bytes sha256 ee02bb8f85d7a88ca2c2e5fc1b9758bfe54892dfead189f744f2a12d12f2fa96; a second armed run moved no byte and the unarmed suite reports tests 9, pass 9, fail 0; its capture.head remains the fixed measured head 5290d939497448823ca0f5d1ce5c1d777805ddb8 held by design rather than HEAD-compared, and its plainRun stage prints 0 finding(s), 31 mention(s). \`research/raw/m075-verdict-claims.json\` did not move at 93710 characters sha256 d438a30cbb31cc766f21b586da2d196c81dc8de59f378543bacd3fc98bdab5f1, and \`scripts/m075-verdict-claims.test.mjs\` is green unarmed at this head. The project verify exited 0: the build printed Initial total 603.73 kB; npm run check exited 0 with gate-integrity archive-paths pass 0 finding(s), gate-integrity fix-record pass 0 finding(s) 31 mention(s) and format:check All matched files use Prettier code style; npm test reported scripts/extension/src tests 2623, pass 2623, fail 0 (duration 319978 ms), user-scope 60 pass 0 fail, test:skills 320 pass 0 fail, test:app 473 pass across 43 files, and test:held-out 22 suites 22 passed 0 failed, 85 tests 85 passed; the trailing prettier check on \`research/raw/m056-gate-stability.json\`, \`research/raw/m075-verdict-claims.json\` and \`scripts/gate-stability-record.test.mjs\` passed. \`extension/panel/index.html\` was restored with git checkout -- extension/panel/index.html after the rebuild because the build rewrites it and it is not committed. No suite, tolerance, timeout, budget or pin was widened, no dependency was installed and no product source was edited.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/panel/index.html`, `research/raw/m056-gate-stability.json`, `research/raw/m074-extension-probe.json`, `research/raw/m075-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/gate-stability-record.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `scripts/m075-verdict-claims.test.mjs` — each is read from this tree, ready.
- 2026-12-15 — build — correction before landing: the land settlement gate refused the unchanged \`research/raw/m075-verdict-claims.json\` because its capture.head 96cbed67c8f7 is not the activation head 87367f3c80dd, so the record was re-captured at this head through its own armed writer M075_CAPTURE=1 node --test scripts/m075-verdict-claims.test.mjs; only capture.head moved (no claim, citation, count or other byte), from 93710 characters sha256 d438a30cbb31cc766f21b586da2d196c81dc8de59f378543bacd3fc98bdab5f1 to 93710 characters sha256 8616f4374695746f13884f929e0094558c3857c06c4f427f64da51fb53ae7185, and the census suite reported tests 17, pass 17, fail 0.
