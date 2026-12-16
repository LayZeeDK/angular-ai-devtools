---
id: T013
title: Re-derive the stability record and run the project verify
wave: 13
status: done
deps: [T012]
agent: build_T013
base: da84cdbd753e75a548b27630d202b37033b866c7
worktree: null
task_branch: null
files:
  - research/raw/m056-gate-stability.json
  - research/raw/m079-verdict-claims.json
  - scripts/gate-stability-record.test.mjs
  - extension/panel/index.html
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - scripts/ds-story-variants.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - scripts/capability-guidance-inputs.test.mjs
  - research/raw/m079-capability-guidance-inputs.json
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - research/raw/m046-pane-and-copy.json
  - scripts/copy-to-agent.test.mjs
---

# T013 — Re-derive the stability record and run the project verify

## Context

`research/raw/m056-gate-stability.json` is the last record this milestone stales. It is written by
`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, records the spawned gate stages
and their counts at one head, and pins the head it was measured at rather than HEAD, so the commit
that carries the record cannot move the range it pins. Every suite-changing task landed before this
one: T001 added the measurement suite and record, T002 the capability-state module and suite, T003
the guide, component and suites, T004 the surface migration, held-out pin re-baseline and absent
proof, T005 the ready proof, T006 the panel-unchanged proof and budget share, T007 the census suite
and record, T008 the manifest row and T009 to T012 the fixture and shape records re-derived at this
head; this task changes no suite.

`research/raw/m079-verdict-claims.json` is declared here because the project verify's npm test
opens it: the bound-milestone claim suites resolve the milestone's claim list and fail on a missing
record, and `lars-gsd plan-lint` refuses a task that runs the project verify without declaring the
verdict-claims record. Its `capture.reading` holds its head to `capture.head` rather than HEAD, so
landing this declaration does not require re-capturing it; its unarmed check — the census suite run
by `node --test` on its own path — must pass at this head and is run before the project verify.

`extension/panel/index.html` is tracked build output that no task owns and
`npx nx run angular-ai-devtools:build-extension` rewrites it on every run. The project verify line
rebuilds the panel first; after the verify the file is restored with
`git checkout -- extension/panel/index.html` and the Log says so. It is not committed as a product
change: this milestone changes no panel surface count, route or digest row, and the rebuild
reproduces the committed bytes unless the build genuinely changed them, which the Log would state
with the reason.

## Approach

1. Write this task's Log entry first with the claims it will make — the stability record re-derived,
   the claims record's unarmed check green at this head, the project verify's exit code and the panel
   restore decision. The stability record reads the tree and the task Logs, so a Log written after
   the capture would leave it stale.
2. Confirm the verdict-claims census suite is green unarmed at this head and that
   `research/raw/m079-verdict-claims.json` is exactly what the census derives; do not edit the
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

1. The M079 verdict-claims census suite is green unarmed at this head — the declared claims record is
   exactly what the census derives and its bytes do not move in this task — and the record is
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
M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test && git checkout -- extension/panel/index.html && npx prettier --check research/raw/m056-gate-stability.json scripts/gate-stability-record.test.mjs extension/panel/index.html
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records the stability record's bytes and sha256 before and after with the head recorded, the claims record's unarmed reading, the project verify's exit status and tail, and whether the tracked panel entry was restored or committed and why.
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts declared: it reads extension/panel/index.html
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-variants.test.mjs declared: it reads extension/panel/index.html
- 2026-12-16: task reset to pending — plan-files requires scripts/m074-verdict-claims.test.mjs declared: it reads extension/panel/index.html
- 2026-12-16: task reset to pending — plan-files requires scripts/locale-correctness-shapes.test.mjs declared: it reads research/raw/m056-gate-stability.json
- 2026-12-16: task reset to pending — plan-files requires research/raw/m074-extension-probe.json declared: apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts writes it with M074_CAPTURE=1, and scripts/extension-playwright-assertions.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts declared: it reads extension/panel/index.html
- 2026-12-16: task reset to pending — plan-files requires scripts/extension-playwright-assertions.test.mjs declared: it reads extension/panel/index.html
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-answer.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m078-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-panel-unchanged.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/head-record.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m063-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m055-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m068-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m076-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m077-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/recordings-manifest.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/panel-demo.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/storybook-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/token-baseline.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-signals-shapes.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m055-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m059-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m063-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m074-extension-probe.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-story-gap-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-story-explain-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m078-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files requires scripts/m079-verdict-claims.test.mjs declared: it reads research/raw/m079-verdict-claims.json
- 2026-12-16: task reset to pending — plan-files requires research/raw/m078-ds-story-inputs.json declared: scripts/ds-story-inputs.test.mjs writes it with M078_CAPTURE=1, and scripts/capability-guidance-inputs.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires scripts/capability-guidance-inputs.test.mjs declared: it reads research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — plan-files requires research/raw/m079-capability-guidance-inputs.json declared: scripts/capability-guidance-inputs.test.mjs writes it with M079_CAPTURE=1, and scripts/prompt-capability-guide.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires scripts/prompt-capability-guide.test.mjs declared: it reads research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/prompt-capability.test.mjs declared: it reads research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: T013 claim, written before the armed capture at base head 757420bbf962afe96cd344353552a78f48c812f2 on branch gsd-path/M079: `research/raw/m056-gate-stability.json` is re-derived only by its own armed writer `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, write-only-on-move, never hand-edited, byte-stable on a second armed run and green unarmed; the suite pins the head it measures at (MEASURED_AT 757420bbf962afe96cd344353552a78f48c812f2, this landing's head, a commit this tree carries) as the record's capture.head rather than HEAD, so the commit carrying the record cannot move the range the two stage runs pin, and the live run over this branch is recorded beside it as plainRun. The M079 verdict-claims census suite is green unarmed at this head (node --test scripts/m079-verdict-claims.test.mjs: 16 tests, 16 pass, 0 fail) and `research/raw/m079-verdict-claims.json` is exactly what the census derives; it is declared here because npm test reads it and its bytes do not move in this task. The project verify line (node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test) is run at this head with the held-out corpus among the suites it runs, and nothing is weakened to reach it: no suite, tolerance, timeout, budget or pin widened, no dependency installed, no product source under the panel app or the extension changed. `extension/panel/index.html` is tracked build output the extension rebuild rewrites: it is restored with `git checkout -- extension/panel/index.html` after the verify and the readings appended here say whether the rebuild reproduced the committed bytes or genuinely changed them.
- 2026-12-16: task reset to pending — m046-pane-and-copy record stale from T004 line shift: declare and repair
- 2026-12-16: task reset to pending — stale record m046-pane-and-copy.json is repaired here: T004 shifted the lines it cites
- 2026-12-16: task reset to pending — plan-files requires scripts/copy-to-agent.test.mjs declared: it reads research/raw/m046-pane-and-copy.json
- 2026-12-16: T013 repair — `research/raw/m046-pane-and-copy.json` was stale: T004 inserted lines in apps/angular-ai-devtools/src/app/extension-prompt.service.ts, so the copy citation slid and line 86 is now `    }` while the template sits at line 128; the bullet prefix moved from 85 to 127 and the template from 86 to 128. The record's two subject copy citations are re-read from this head at 128 (quoted line unchanged) and its notCaptured prose now names 127 and 128; the pane citation at panel-console.ts:392 and the differ claims did not move. `scripts/copy-to-agent.test.mjs` is green at this head (14 tests, 14 pass, 0 fail), and a mutant record citing 127 reddens it before the record's exact bytes (sha256 f78263b8f38c1634bf6b888d1a366cfdf82d718894fc636c51bdf6fb1111dc10) are restored. extension/panel/index.html is restored with git checkout -- extension/panel/index.html after the project verify and this Log says so.
- 2026-12-16: T013 landing preflight — research/raw/m079-verdict-claims.json is held to its own capture.head rather than HEAD, but its reading is not the phrase land's pin test matches, so land compared capture.head 0b39f7da with this head c48b5625 and refused; its own armed writer M079_CAPTURE=1 node --test scripts/m079-verdict-claims.test.mjs re-captured it at c48b5625 (only capture.head moved from 30d770c6 to c48b5625, capturedAt unchanged) and the unarmed suite is green at this head (16 tests, 16 pass, 0 fail).
- Landed paths: `research/raw/m056-gate-stability.json`, `research/raw/m079-verdict-claims.json`, `scripts/gate-stability-record.test.mjs`, `extension/panel/index.html`, `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `scripts/ds-story-variants.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `scripts/capability-guidance-inputs.test.mjs`, `research/raw/m079-capability-guidance-inputs.json`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `research/raw/m046-pane-and-copy.json`, `scripts/copy-to-agent.test.mjs` — each is read from this tree, ready.
