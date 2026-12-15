---
id: T004
title: Add the declaration mutants and write this milestone's claims census
wave: 4
deps:
  - T003
status: done
agent: build_T004
base: d415a7d01f677ba774cbba6517dc9a96d43b835c
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m073-verdict-claims.json
  - scripts/answer-record-shape.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/console-panel-record.test.mjs
  - scripts/console-panel-render.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/error-boundary-capture.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/navigation-capture.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/overlay-verdict-claims.test.mjs
  - scripts/panel-harness-declaration.test.mjs
  - scripts/performance-capture.test.mjs
  - scripts/recording-consistency.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
  - scripts/stability-capture.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/verdict-claims-intent.mjs
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
---

# T004 — Add the declaration mutants and write this milestone's claims census

## Context

Two of the three criteria this milestone owns are only proved by a mutant: SC3 is a claim about identity
and emptiness, so a second copy that agrees word for word is still a second copy, and a list of nothing
still walks even when every row of it is right. The guard those mutants bite on landed in T002; this
task supplies the mutants and the census. SC1's wrong-surface mutant is T003's, because it needs both
harnesses and T003 lands the second one.

`npm test` is red at this head for one reason and it is this task's: `scripts/guard-verdict-claims.test.mjs`
and `scripts/overlay-verdict-claims.test.mjs` resolve the bound milestone's claim list and refuse a
missing one in their own words — "`research/raw/m073-verdict-claims.json` is missing - the list has
never been captured". The claim list is per milestone and the milestone is derived from the branch the
state file binds, so this head derives `research/raw/m073-verdict-claims.json` and finds nothing.
`scripts/m072-verdict-claims.test.mjs` is the shape this census follows, and it stands down on another
milestone's branch rather than throwing at import, because a module that throws while importing takes
the whole run down with it.

The census is not a summary of the plan. It rules one claim per criterion the intent declares, quotes
each criterion character for character, derives each claim's edges from the intent's own five-column
table, resolves each criterion's edges to the suites the plan's `## Held-out checks` mapping names, and
re-opens every citation it makes on every run. Two readers hold a record they do not own to fields this
one must therefore carry: `scripts/guard-verdict-claims.test.mjs` requires `citations` and `edges` on
each row (M071's own census task was the last milestone to have to add them), and the recordings manifest requires
the record's own `capture.command` to name this suite and its arm.

## Approach

1. **E7 and E8, the declaration mutants.** In `scripts/panel-harness-declaration.test.mjs`, add the two
   mutants the guard names. E7 copies `PANEL_HARNESSES` verbatim into a second file of a temp directory
   that stands in for the tree the guard reads, and asserts the refusal names both paths; E8 empties the
   list and asserts the refusal names the emptiness rather than passing as agreement. Both are applied to
   copies, so neither leaves a byte in the tree.
2. **The census suite.** `scripts/m073-verdict-claims.test.mjs` follows
   `scripts/m072-verdict-claims.test.mjs`: it names `M073` as its own milestone and stands down (one
   skipped suite naming the branch) on a branch that binds another milestone, while its armed capture
   still refuses there. It rules one claim per criterion `INTENT.md` declares — three, quoted
   character for character with `criterionCharacters` stating the length quoted — derives each claim's
   edges from the intent's five-column table with the detail cell verbatim, resolves each criterion's
   edges through the plan's `## Held-out checks` mapping (SC1: the shell and answer-block harness
   specs; SC2: `scripts/panel-harness-claims.test.mjs`; SC3: `scripts/panel-harness-declaration.test.mjs`),
   pins the declaration count of every suite it cites so an emptied suite reddens instead of passing
   vacuously, and opens every citation it makes — file, line and the text that line carries — on every
   run. Each row carries `citations` and `edges`.
3. **The armed write.** `M073_CAPTURE=1 node --test scripts/m073-verdict-claims.test.mjs` re-derives,
   compares, and writes `research/raw/m073-verdict-claims.json` only when a value moved; a second
   armed run moves no byte. The default run reads the record, asserts it is exactly what this head
   derives and that its own bytes did not move, so the record cannot drift. The record carries
   `capture.command`, `capture.check` and `capture.head`, and it is a row of `scripts/recordings.json`
   whose suite and arm agree with it.
4. Add the census suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this task:
   N7 makes the row the adding task's own.
5. Run the three guards and `npm run check` at this head. `npm test` is not this task's Verify:
   `research/raw/m044-gate-shapes.json` is staled by the suites this task adds, and T005 re-derives it
   before the project verify runs, so a `npm test` here would be red by design rather than by defect.
   The census is also the last thing that may move the count it pins: T005 re-derives records and
   edits no suite, so the run this task lands stays current.

## Interface contract

- `apps/angular-ai-devtools/src/app/panel-harnesses.ts` exports `PANEL_HARNESSES`, one constant, one row per harness, each row `{ harness, component, mount, claim }`: `harness` is the exported harness class name, `component` the component it drives, `mount` the element the tree ships for it (`section.panel-shell` for the shell, `app-answer` for the answer block), and `claim` the HAR id it carries (`HAR-1`, `HAR-2`). T002 defines it, T003 and T004 read it, and no task adds a row; every suite that names a claim reads it here rather than spelling it.
- `apps/angular-ai-devtools/src/app/panel-shell.harness.ts` exports `PanelShellHarness`, a `ComponentHarness` subclass whose `hostSelector` is the shell row's `mount`, obtained through `TestbedHarnessEnvironment.loader(fixture).getHarness(PanelShellHarness)`: T002 defines it and T003 points it at `app-answer` in the wrong-surface mutant, so a harness that resolved from a selector of its own finding still names what it claimed.
- `AnswerBlockHarness` is the answer block's harness, a `ComponentHarness` subclass whose `hostSelector` is the answer-block row's `mount`, obtained through `TestbedHarnessEnvironment.loader(fixture).getHarness(AnswerBlockHarness)`: T003 defines it and points it at `section.panel-shell` in the same wrong-surface mutant.

## Intent coverage

- SC3

## Acceptance criteria

1. SC3, E7: a mutant that copies `PANEL_HARNESSES` verbatim into a second file reddens naming both paths, and the copy agrees with the original word for word before it does.
2. SC3, E8: a mutant that empties the declaration reddens naming the emptiness — the number of rows it found — rather than passing as agreement over an empty list.
3. `scripts/m073-verdict-claims.test.mjs` rules one claim per criterion `INTENT.md` declares, quotes each criterion character for character, derives each claim's edges from the intent's five-column table, resolves each criterion's edges to the suites the plan's `## Held-out checks` mapping names, pins each cited suite's declaration count, and re-opens every citation it makes on every run; each row carries `citations` and `edges`.
4. `M073_CAPTURE=1 node --test scripts/m073-verdict-claims.test.mjs` writes `research/raw/m073-verdict-claims.json` only when a value moved and a second armed run moves no byte, while the default run reads it, asserts it is exactly what this head derives, and writes nothing; the record carries `capture.command`, `capture.check`, `capture.head` and `armedBy: M073_CAPTURE=1`.
5. The record is a row of `scripts/recordings.json` whose `suite` and `arm` agree with its own capture, the manifest's reverse derivation finds it, and `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the census suite in this task.
6. `node --test scripts/panel-harness-declaration.test.mjs scripts/panel-harness-claims.test.mjs scripts/m073-verdict-claims.test.mjs`, `npx nx run angular-ai-devtools:test` and `npm run check` are all green at this head, with no earlier suite weakened to get there.

## Verify

```bash
M073_CAPTURE=1 node --test scripts/m073-verdict-claims.test.mjs && npx nx run angular-ai-devtools:test && npx prettier --check scripts/m073-verdict-claims.test.mjs scripts/panel-harness-declaration.test.mjs scripts/gate-integrity.test.mjs research/raw/m073-verdict-claims.json scripts/recordings.json
```

## Log

- pending — sliced by the planner at M073's plan gate
- 2026-12-14: task reset to pending — plan-files: it reads scripts/recordings.json, which T004 changes
- Landed paths: `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m073-verdict-claims.json`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/console-panel-record.test.mjs`, `scripts/console-panel-render.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/error-boundary-capture.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/navigation-capture.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/panel-harness-declaration.test.mjs`, `scripts/performance-capture.test.mjs`, `scripts/recording-consistency.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/stability-capture.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/verdict-claims-intent.mjs`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts` — each is read from this tree, ready.
