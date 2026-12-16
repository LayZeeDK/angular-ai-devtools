---
id: T011
title: Re-derive the stability record and run the project verify
wave: 11
status: done
deps: [T010]
agent: build_T011
base: 8a527372aea629b62890b4980d6e65c6215dda80
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - extension/panel/index.html
  - research/raw/m056-gate-stability.json
  - research/raw/m078-verdict-claims.json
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
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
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
  - scripts/ds-story-variants.test.mjs
  - research/raw/m077-story-explain-inputs.json
  - scripts/ds-story-inputs.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-storybook-app.test.mjs
  - scripts/panel-services-guard.test.mjs
  - scripts/recording-consistency.test.mjs
  - research/raw/m044-gate-shapes.json
  - apps/angular-ai-devtools/src/app/panel-demo.ts
---

# T011 — Re-derive the stability record and run the project verify

## Context

`research/raw/m056-gate-stability.json` is the last record this milestone stales. It is written by
`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, records the spawned gate stages
and their counts at one head, and pins the head it was measured at rather than HEAD, so the commit
that carries the record cannot move the range it pins. Every suite-changing task landed before this
one: T001 added the measurement suite and record, T002 the declaration, five stories, readers and
variants suite, T003 the Storybook configuration, pin and application suite, T004 the panel-unchanged
suite, T005 the mutants suite, T006 the census suite and record, T007 the manifest row, T008 the
fixture-suite readings and their records, T009 the three shape records and T010 the two fixture
records re-derived after those shape records; this task changes no suite.

T010 re-derived the two story fixture records `research/raw/m077-story-explain-inputs.json` and
`research/raw/m076-story-gap-inputs.json` after T009's shape records, so every record this milestone
stales that is not the stability record is current at this task's head before the project verify
runs.

`research/raw/m078-verdict-claims.json` is declared here because the project verify's npm test
opens it: the bound-milestone claim suites resolve the milestone's claim list and fail on a missing
record, and `lars-gsd plan-lint` refuses a task that runs the project verify without declaring the
verdict-claims record. Its `capture.reading` holds its head to `capture.head` rather than HEAD, so
landing this declaration does not require re-capturing it; its unarmed check —
`scripts/m078-verdict-claims.test.mjs` run by `node --test` on its own path — must pass at this head
and is run before the project verify.

`extension/panel/index.html` is tracked build output that no task owns and
`npx nx run angular-ai-devtools:build-extension` rewrites it on every run. The project verify line
rebuilds the panel first; after the verify the file is restored with
`git checkout -- extension/panel/index.html` and the Log says so. It is not committed as a product
change: this milestone changes no panel surface, route or bundle, and the rebuild reproduces the
committed bytes unless the build genuinely changed them, which the Log would state with the reason.

## Approach

1. Write this task's Log entry first with the claims it will make — the stability record re-derived,
   the claims record's unarmed check green at this head, the project verify's exit code and the panel
   restore decision. The stability record reads the tree and the task Logs, so a Log written after
   the capture would leave it stale.
2. Confirm the M078 verdict-claims census suite is green unarmed at this head and that
   `research/raw/m078-verdict-claims.json` is exactly what the census derives; do not edit the record
   here.
3. `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, twice: the first armed run
   re-derives `research/raw/m056-gate-stability.json` at this head, the second must move no byte, and
   the unarmed run of the same suite must be green. Its `capture.head` is this landing's head and its
   stage summaries are the ones this head prints. No shape record or fixture record is re-declared or
   re-derived here — T009 re-derived the shape records and T010 the two story fixture records at
   their own heads, before this one.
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

1. The M078 verdict-claims census suite is green unarmed at this head — the declared claims record is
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
   and `npx prettier --check` on every touched file.

## Verify

```bash
M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test && git checkout -- extension/panel/index.html && npx prettier --check research/raw/m056-gate-stability.json scripts/gate-stability-record.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records the stability record's bytes and sha256 before and after with the head recorded, the claims record's unarmed reading, the project verify's exit status and tail, and whether the tracked panel entry was restored or committed and why.
- 2026-12-16: task reset to pending — plan-files names six undeclared T011 paths; declare them one per --amend-files call
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-variants.test.mjs declared by T011
- 2026-12-16: task reset to pending — plan-files requires research/raw/m077-story-explain-inputs.json declared by T011
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-inputs.test.mjs declared by T011
- 2026-12-16: task reset to pending — plan-files requires research/raw/m078-ds-story-inputs.json declared by T011
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-panel-unchanged.test.mjs declared by T011
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-mutants.test.mjs declared by T011
- T011 claim, written before the armed capture at base head bcabe9a5ec8c723a1be79d13e6a83220a69f7dd4 on branch gsd-path/M078: research/raw/m056-gate-stability.json is re-derived only by its own armed writer `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, write-only-on-move, never hand-edited, byte-stable on a second armed run and green unarmed; the suite pins the head it measures at (MEASURED_AT 5290d939497448823ca0f5d1ce5c1d777805ddb8, a commit this tree carries) as the record's capture.head rather than HEAD, so the commit carrying the record cannot move the range the two stage runs pin, and the live run over this branch is recorded beside it as plainRun. The M078 verdict-claims census suite is green unarmed at this head (node --test scripts/m078-verdict-claims.test.mjs: 16 tests, 16 pass, 0 fail) and research/raw/m078-verdict-claims.json is exactly what the census derives; it is declared here because npm test reads it and its bytes do not move in this task. The project verify line (node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test) is run at this head with the held-out corpus among the suites it runs, and nothing is weakened to reach it: no suite, tolerance, timeout, budget or pin widened, no dependency installed, no product source under the panel app or the extension changed. extension/panel/index.html is tracked build output the extension rebuild rewrites: it is restored with `git checkout -- extension/panel/index.html` after the verify and the readings appended here say whether the rebuild reproduced the committed bytes or genuinely changed them.
- 2026-12-16: task reset to pending — T011 must own the five pre-existing cross-suite failures the project verify found
- 2026-12-16: task reset to pending — T011 repairs the SC4 second-glob scan in scripts/ds-storybook-app.test.mjs
- 2026-12-16: task reset to pending — T011 repairs the SC3 definition scan in scripts/panel-services-guard.test.mjs
- 2026-12-16: task reset to pending — T011 repairs the M035 byte-prose check's fixture record through its armed writer
- 2026-12-16: T011 expanded to own the five pre-existing cross-suite failures the project verify found; the task body's 'no suite change' and 'no product source' wording is superseded for these repairs only, because T011 is the only remaining build task, and no product source or reference contract changed. Root causes fixed: (1) the E5 second-copy scan in scripts/ds-story-variants.test.mjs now masks string and template literal contents (object keys preserved, regex literals skipped), so the census suite's quoted copy of the declaration line and the mutants suite's quoted row are citations rather than second copies, while a genuine second DS_COMPONENTS declaration or an unnamed two-row list still reddens (mutant proved: a planted second declaration in the panel entry reddened the suite naming that file, restored byte-identical); (2) the SC4 second-story-glob scan in scripts/ds-storybook-app.test.mjs reads stories only where the key sits in code (same masking), so the verdict-claims record's quoted configuration evidence is a citation rather than a second glob list, while a second glob declared in code still reddens (mutant proved on the preview configuration, restored byte-identical); (3) the SC3 tooltip definition in scripts/panel-services-guard.test.mjs now matches a selector inside an @Directive decorator rather than a data row that spells the selector as a string value, so the design-system inventory row in the declaration file is not counted as a definition, while a copied or duplicated directive definition still reddens (mutant proved: a planted second directive reddened naming both sites, restored byte-identical); (4) the armed writer in scripts/ds-story-inputs.test.mjs now emits a byteStatement prose sentence stating the stylesheet byte total, following the M069 records' pattern, and research/raw/m078-ds-story-inputs.json was re-derived only by M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs (6328 B sha256 bdacc75f1b16761faf5876dbbb26734d9c33b1e4b64ddeb68ec18912eaa8a37a -> 6786 B sha256 23a6bba0567d2e7b6c55e5ee6070d0153a33b5d66723f2014127b40027457311; armed idempotence proven; a mutant stating one byte too many reddened scripts/recording-consistency.test.mjs naming 11,649 bytes against the recorded 11,648, then the writer was restored byte-identical and the record re-derived back to 23a6bba0... byte for byte). All five suites are green: scripts/ds-story-variants.test.mjs 14/14, scripts/ds-storybook-app.test.mjs 12/12, scripts/panel-services-guard.test.mjs 8/8, scripts/ds-story-inputs.test.mjs 14/14, scripts/recording-consistency.test.mjs 7/7; the M078 verdict-claims census record was not re-captured and its 185 cited lines still resolve.
- 2026-12-16: task reset to pending — T011 owns the M044 gate-shapes record its suite repairs stale and re-derives it with its armed writer
- 2026-12-16: task reset to pending — T011 repairs the stale field-binder fixture sentence in apps/angular-ai-devtools/src/app/panel-demo.ts that M078 T003's dependency pin made say 31 packages where the join answer and record state 32
- 2026-12-16: T011 repair continuation. This supersedes the earlier bullet's 'no product source' note for one fixture sentence only: the stale field-binder fixture sentence in `apps/angular-ai-devtools/src/app/panel-demo.ts` changed from 31 packages to 32 packages to match the join answer over the M067 field-binder record after M078 T003's dependency pin moved the declared package count; the app stage failure was in `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` ('expected { state: cannot-tell } ... package.json declares 31 packages ... received ... 32 packages') and the one-line correction made that spec pass 61/61 and the app target 490/490 in 44 files. The suite repairs edited suites relative to the M044 measured head, so `research/raw/m044-gate-shapes.json` was re-derived by its own armed writer M044_CAPTURE=1 node --experimental-strip-types --test `scripts/gate-integrity.test.mjs`: 345233 bytes sha256 5f19d2ca15440360696734404b8876e03feb45fdc16b0902569b2f3840a2e3a0 -> 345233 bytes sha256 eb2fbe682b4fdeac68cf57b5b35d125dd9c6dfdc061ed7ccb92830932ffc2f93 (moved archiveReferences.references[30].line 1180 -> 1181, suiteDiff addedLines for the four edited suites); second armed run wrote nothing and moved no byte, unarmed 40/40 tests pass. The stability record was re-derived at this head by M056_CAPTURE=1 node --test `scripts/gate-stability-record.test.mjs`: before at the task base 6568 bytes sha256 ee037772e8d24451eab35d7bf407d0e3e2e162be7438c1adf0e58dd0adc8fcbe -> after 6568 bytes sha256 7dfff6acad64ec18e8ee8d0317fa6cd1004ff47cc2e9321e5e6d40754980c9b1; second armed run wrote nothing (armed idempotence 6568 bytes sha256 7dfff6acad64ec18e8ee8d0317fa6cd1004ff47cc2e9321e5e6d40754980c9b1 before and after); an unarmed run is green 8/8. Its capture.head is the fixed MEASURED_AT 5290d939497448823ca0f5d1ce5c1d777805ddb8 and its sections record archive exit 0 with 7 mentions, fixRecord 3 watched green of 3 (0 red), predecessor exit 0 with 4 mentions. The M078 verdict-claims census suite run unarmed at this head: 16 tests, 16 pass, 0 fail; `research/raw/m078-verdict-claims.json` stayed unchanged at 185 cited lines (40 test-declaration citations).
- 2026-12-16: T011 result at base f6a0ff66d1f49ab976a8642b5ce47e4e44713d25 on branch gsd-path/M078. The project verify line was run in two parts because the held-out corpus alone takes about 13 minutes: (A) node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check exited 0, and (B) npm test exited 0 ALL GREEN — node stage 2861 passed of 2861 tests in 404 suites (0 fail), user-scope 60 of 60 in 9 suites (0 fail), skills 320 of 320 (0 fail), app 490 of 490 tests in 44 files, held-out corpus 22 suites 22 passed with 85 of 85 tests in 12m50s (e4-idempotent-checks 8m49s, e3-zero-skipped 3m49s). Build warning: initial bundle 603.84 kB against the 520 kB warning and 603.85 kB ceiling. The extension rebuild reproduced the committed `extension/panel/index.html` bytes (829 bytes sha256 9aca1a9ae3ac50c01085fbf9982189ce32dac8311e34b9a846df6bd1c5d1e729), so the file was restored with git checkout -- extension/panel/index.html and carries no change. Prettier --check passed on every touched file: `research/raw/m056-gate-stability.json`, `scripts/gate-stability-record.test.mjs`, `research/raw/m044-gate-shapes.json`, `research/raw/m078-ds-story-inputs.json`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-variants.test.mjs`, `scripts/ds-storybook-app.test.mjs`, `scripts/panel-services-guard.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.ts`, `scripts/recording-consistency.test.mjs`. The stability record was not hand-edited and its before/after bytes and sha256 are 6568 bytes ee037772e8d24451eab35d7bf407d0e3e2e162be7438c1adf0e58dd0adc8fcbe -> 6568 bytes 7dfff6acad64ec18e8ee8d0317fa6cd1004ff47cc2e9321e5e6d40754980c9b1; the M078 verdict-claims claims check reads 16 tests, 16 pass, 0 fail at this head.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `extension/panel/index.html`, `research/raw/m056-gate-stability.json`, `research/raw/m078-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/gate-stability-record.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/ds-story-variants.test.mjs`, `research/raw/m077-story-explain-inputs.json`, `scripts/ds-story-inputs.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-storybook-app.test.mjs`, `scripts/panel-services-guard.test.mjs`, `scripts/recording-consistency.test.mjs`, `research/raw/m044-gate-shapes.json`, `apps/angular-ai-devtools/src/app/panel-demo.ts` — each is read from this tree, ready.
- 2026-12-16: land refused the census capture-head check (capture.head 78f51e4111b0 is not this head f6a0ff66d1f4), so `research/raw/m078-verdict-claims.json` was re-captured at this head by its own armed writer M078_CAPTURE=1 node --test `scripts/m078-verdict-claims.test.mjs`: capture.head 78f51e4111b0cc59aea896aabf141c67648c5ab6 -> f6a0ff66d1f49ab976a8642b5ce47e4e44713d25, 160681 bytes sha256 2f23a2a2f70a88c5f10e373c836bb6b88e417d22d7b700102172ba0e6faa7a68 -> 6179c952bc1a27a7d98f162e85131a23141b2896c30214c86f74dcc98b20a831; a second armed run wrote nothing and moved no byte (armed idempotence 160681 bytes sha256 6179c952bc1a27a7d98f162e85131a23141b2896c30214c86f74dcc98b20a831 before and after), 17 armed tests pass, and the unarmed census run is 16 tests, 16 pass, 0 fail; no record was hand-edited.
