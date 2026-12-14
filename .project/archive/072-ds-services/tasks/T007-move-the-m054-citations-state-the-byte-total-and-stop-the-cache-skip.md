---
id: T007
title: Move the m054 citations, state the measurement's byte total and stop the budget message instructing a cache skip
wave: 5
status: done
deps: []
agent: build_T007
base: 44313ca274524ddb52e19ef11ae62b9c7003e5ec
worktree: null
task_branch: null
files:
  - research/raw/m054-style-read.json
  - research/raw/m072-ds-services-measurement.json
  - scripts/panel-bundle-budget.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts
  - apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/image-budget.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/nx-config-policy.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-services-guard.test.mjs
  - scripts/panel-styles.test.mjs
  - scripts/recording-consistency.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/visual-qa-style-read.test.mjs
  - scripts/visual-qa-style.test.mjs
---

# T007 — Move the m054 citations, state the measurement's byte total and stop the budget message instructing a cache skip

## Context

This task is the first of the wave's two repair tasks and lands before T006, which is blocked on an
owner ruling about the copy pin's own file-shape assertion: this task corrects the two records whose
prose and citations drifted and the one suite whose rebuild message tells a reader to do something the
build policy forbids. It owns no criterion and changes no number: two citations move, one sentence is
added, one instruction is reworded. `scripts/copy-check.test.mjs` is declared here because it names
`research/raw/m054-style-read.json` and is one of that record's readers, and it is not run by this
task's Verify — its coverage pin is T006's to satisfy.

`research/raw/m054-style-read.json` cites `apps/angular-ai-devtools/project.json` line 75 twice, in
`claims[13].citations[1]` and `claims[15].citations[7]`, quoting
`"apps/angular-ai-devtools/src/styles.css"`. T002 prepended the CDK sheet to that target's `styles`
list, so line 75 now reads `"node_modules/@angular/cdk/overlay-prebuilt.css",` and the quoted line is
76. `scripts/visual-qa-style-read.test.mjs` re-reads every citation the record makes and names both
(`L3` and `L5`) with the text each line now holds, which is a citation that slid and not a claim
about the stylesheet.

`research/raw/m072-ds-services-measurement.json` records `bundle.outputIndexHtmlBytes` = 3304 and
states no byte count in its prose. `scripts/recording-consistency.test.mjs` refuses such a silence by
name: "records 1 byte total(s) and states none in prose: the scan examined nothing in it, so its
silence proves nothing". The rule is that a recording which measures bytes states the total it
measured, so the prose gains the figure the field already carries.

`scripts/nx-config-policy.test.mjs:80` refuses a live source that asks a reader to skip the Nx cache
or disable the daemon, over `scripts/panel-bundle-budget.test.mjs`, and it is red at this head: that
file carries the flag in three places — the doc comment above the budget at
`scripts/panel-bundle-budget.test.mjs:34`, the milestone's own declared move inside
`MILESTONE_BUDGET_MOVE.reason` at `scripts/panel-bundle-budget.test.mjs:115`, and the freshness rule's
doc comment at `scripts/panel-bundle-budget.test.mjs:343`. The instruction is not only refused but
false: `build-extension` sets `"cache": false` in `apps/angular-ai-devtools/project.json`, which
`scripts/nx-config-policy.test.mjs:35` pins, so a plain re-run of that target always builds.

`MILESTONE_BUDGET_MOVE.reason` is a declared move and not prose to shorten: its own assertions at
`scripts/panel-bundle-budget.test.mjs:479` require the milestone id, a positive cost, a reason over
forty characters and a measured byte figure inside it, and `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB
with `EXPECTED_INITIAL_BUDGET` at `520kb` and `1mb`.

Neither record carries an armed capture command: `m054-style-read`'s `capture` block has a head and a
how but no command or check, so a later task re-reads its citations the way T003 did before it, and
the measurement carries no `capture` block at all. No assertion in `scripts/nx-config-policy.test.mjs`
is edited — the suite is the proof of this task, and widening it would delete the proof.

## Approach

1. Move the two `apps/angular-ai-devtools/project.json` citations in
   `research/raw/m054-style-read.json` from line 75 to line 76, keeping the quoted text exactly as it
   is, and record the re-read in that record's `capture.how` — the way that block already records
   T003's re-read of `extension/panel/index.html` — naming T002's CDK entry as what moved the line.
2. State the byte total in `research/raw/m072-ds-services-measurement.json`'s `bundle.measurementNote`,
   the sentence that already describes where the initial total was read: the `index.html` the build
   emitted is 3304 bytes, the same number `bundle.outputIndexHtmlBytes` records.
3. Rewrite the three passages in `scripts/panel-bundle-budget.test.mjs` so each names the plain
   command `npx nx run angular-ai-devtools:build-extension` and states why the cache cannot interfere
   — the target is uncacheable, which is the policy the same suite pins — instead of instructing a
   skip. The refusal message the freshness rule builds at
   `scripts/panel-bundle-budget.test.mjs:365` already names that plain command, so the prose is
   brought to what the message says rather than the message to the prose.
4. Keep `MILESTONE_BUDGET_MOVE`'s milestone, its 68.28 kB, every byte figure its reason states and
   the two-decimal ceiling derivation byte-identical apart from the command wording.
5. Deliberately not done here: `PRE_MILESTONE_INITIAL_KB`, `MILESTONE_INITIAL_KB`,
   `EXPECTED_INITIAL_BUDGET`, `assertBuildIsCurrent`, the measurement itself, the census records T005
   re-derives, and `scripts/nx-config-policy.test.mjs`, which is read and never written.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m054-style-read.json`'s two `apps/angular-ai-devtools/project.json` citations name
   line 76 and quote the line that holds `"apps/angular-ai-devtools/src/styles.css"`;
   `scripts/visual-qa-style-read.test.mjs` and `scripts/visual-qa-style.test.mjs` are green, and the
   mutant is leaving either citation at 75, which reddens the read suite naming `L3` or `L5`.
2. `research/raw/m072-ds-services-measurement.json`'s prose states the 3304 bytes its
   `bundle.outputIndexHtmlBytes` records, so `scripts/recording-consistency.test.mjs` examines a
   mention in that file and finds it equal to the recorded total; the mutant is deleting the
   sentence, which reddens there with "examined nothing".
3. `scripts/panel-bundle-budget.test.mjs` carries no `--skip-nx-cache` and no `NX_DAEMON`, and
   `scripts/nx-config-policy.test.mjs`'s live-source assertion passes; the mutant is restoring the
   flag in any one of the three passages, which reddens that assertion naming the file.
4. `MILESTONE_BUDGET_MOVE` still names M072, still declares 68.28 kB and its reason still states the
   measured byte figures, so `scripts/panel-bundle-budget.test.mjs`'s own declaration assertions pass
   unchanged, and its budget reading against the built panel still passes.
5. `PRE_MILESTONE_INITIAL_KB`, `MILESTONE_INITIAL_KB` and `EXPECTED_INITIAL_BUDGET` are unchanged in
   this landing's diff, so no ceiling, tolerance or budget moved to make a message green.
6. The three failures this task closes are closed at this head together —
   `scripts/recording-consistency.test.mjs`'s byte-total scan, `scripts/visual-qa-style-read.test.mjs`
   with its three mutants, and `scripts/nx-config-policy.test.mjs`'s live-source assertion — beside
   `scripts/visual-qa-style.test.mjs` and `scripts/panel-bundle-budget.test.mjs`, so five of the
   milestone's seven collateral failures are closed by this landing and not by the verify.

## Verify

```bash
node --experimental-strip-types --test scripts/nx-config-policy.test.mjs scripts/panel-bundle-budget.test.mjs scripts/recording-consistency.test.mjs scripts/visual-qa-style-read.test.mjs scripts/visual-qa-style.test.mjs
```

## Log

- pending — added in the M072 build repair, wave 5, to land before T005
- Landed paths: `research/raw/m054-style-read.json`, `research/raw/m072-ds-services-measurement.json`, `scripts/panel-bundle-budget.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts`, `apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/image-budget.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/nx-config-policy.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-services-guard.test.mjs`, `scripts/panel-styles.test.mjs`, `scripts/recording-consistency.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/visual-qa-style-read.test.mjs`, `scripts/visual-qa-style.test.mjs` — each is read from this tree, ready.
