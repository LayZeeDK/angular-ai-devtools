---
id: T009
title: Update the fixture readings and re-derive the three measurement input records
wave: 9
status: pending
deps: [T008]
agent: null
base: null
worktree: null
task_branch: null
files:
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - research/raw/m076-story-gap-inputs.json
  - research/raw/m077-story-explain-inputs.json
  - research/raw/m078-ds-story-inputs.json
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/recordings-manifest.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/m081-verdict-claims.test.mjs
---

# T009 — Update the fixture readings and re-derive the three measurement input records

## Context

Three measurement suites pin fixed readings this milestone moved, and their records are re-derived by
their own armed writers. `scripts/story-gap-inputs.test.mjs` measures the panel surfaces, loader
keys, ordered paths, digest rows, bundle constants, story-file count, recordings rows and the
story-gap grep reading at `research/raw/m076-story-gap-inputs.json`; the new panel surface moves
those counts from 40 surfaces, 40 loader keys and 50 ordered paths to 41, 41 and 51, the M081 budget
move replaces the M079 move, the three new manifest rows move the recordings rows and the new suites
and records move the grep reading. `scripts/story-explain-inputs.test.mjs` measures the same panel
and budget readings beside the story-explain grep reading at `research/raw/m077-story-explain-inputs.json`,
and `scripts/ds-story-inputs.test.mjs` measures the panel surface count, the budget constants, the
recordings rows and the story-file/test-chain pins at `research/raw/m078-ds-story-inputs.json`; both
move the same way. `scripts/showcase-stories-inputs.test.mjs` carries a fixed reading of the manifest
rows added after its record's `capture.head` — its own row and M080's census row — which this
milestone's three new rows move; its record itself stays at its `capture.head` and is not re-derived.

The records' own `capture.head` fields are held to themselves rather than HEAD, and T010-T012
re-derive the shape records whose bytes move the greps once more; this task makes the three suites
and their records green at this head with the manifest T008 completed. No product source, fixture or
configuration is touched, nothing is installed and no project-directory literal is added.

## Approach

- Update `scripts/story-gap-inputs.test.mjs`'s fixed readings honestly where this head moved them —
  the panel surfaces, loader keys and ordered paths 41/41/51, the bundle milestone M081 with its
  measured move and ceiling, the recordings row count beside this record's own row, the story-file
  count and the exact story-gap grep match count this head prints — with every other assertion,
  mutant and exclusion list unchanged and no exclusion changed.
- Update `scripts/story-explain-inputs.test.mjs`'s fixed readings honestly — panel surfaces, loader
  keys, ordered paths 41/41/51, the bundle milestone and move, the recordings row count and the exact
  story-explain grep match count this head prints — with no other assertion weakened and no exclusion
  changed.
- Update `scripts/ds-story-inputs.test.mjs`'s fixed readings honestly — the panel surface count 41,
  the M081 budget milestone and move with its ceiling, and the recordings row count beside this
  record's own row — with the pre-milestone provenance blocks left frozen at their `capture.head` and
  no other assertion weakened.
- Update `scripts/showcase-stories-inputs.test.mjs`'s fixed manifest reading honestly to this head:
  the rows added after its record's `capture.head` are its own row, M080's census row and this
  milestone's three new rows, and the beside-own count equals the rows at `capture.head` plus the
  four rows landed after it; do not re-derive or edit its record.
- Re-derive `research/raw/m078-ds-story-inputs.json` through
  `M078_CAPTURE=1 node --experimental-strip-types --test scripts/ds-story-inputs.test.mjs`,
  `research/raw/m076-story-gap-inputs.json` through
  `M076_CAPTURE=1 node --experimental-strip-types --test scripts/story-gap-inputs.test.mjs`, and
  `research/raw/m077-story-explain-inputs.json` through
  `M077_CAPTURE=1 node --experimental-strip-types --test scripts/story-explain-inputs.test.mjs`: each
  armed run writes only on a moved value, refuses a candidate that is not the fixed point of its own
  default derivation, and a second armed run moves no byte.
- Re-run the readers of all three records — `scripts/story-gap.test.mjs`, `scripts/story-gap-mutants.test.mjs`,
  `scripts/story-explain.test.mjs`, `scripts/story-explain-mutants.test.mjs`, the verdict-claims
  suites that cite them and `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` — so a moved value
  reddens here rather than in the project verify.
- Touch no product source, fixture, manifest, configuration, other record or project file; no record
  is hand-edited and no suite, pin or tolerance is weakened to reach the green.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/story-gap-inputs.test.mjs` carries the readings this head measures — 41 surfaces, 41
   loader keys and 51 ordered paths, the M081 budget milestone with its move and ceiling, the
   recordings row count beside this record's own row, the story-file count and the exact story-gap
   grep match count — with every other assertion, mutant and exclusion unchanged.
2. `scripts/story-explain-inputs.test.mjs` carries the readings this head measures — 41 surfaces, 41
   loader keys and 51 ordered paths, the M081 budget milestone and move, the recordings row count and
   the exact story-explain grep match count — with no other assertion or exclusion weakened.
3. `scripts/ds-story-inputs.test.mjs` carries the readings this head measures — 41 panel surfaces,
   the M081 budget milestone and move with its ceiling and the recordings row count beside its own
   row — with its pre-milestone provenance block still frozen at its `capture.head` and no other
   assertion weakened.
4. `scripts/showcase-stories-inputs.test.mjs` admits exactly its own row, M080's census row and this
   milestone's three new manifest rows after its `capture.head`, with the beside-own count equation
   moved honestly and its record's bytes unchanged; no other assertion is weakened.
5. `research/raw/m076-story-gap-inputs.json`, `research/raw/m077-story-explain-inputs.json` and
   `research/raw/m078-ds-story-inputs.json` are each re-derived at this head through their own armed
   writers under `M076_CAPTURE=1`, `M077_CAPTURE=1` and `M078_CAPTURE=1`; a second armed run moves no
   byte for each, the unarmed runs are green and each `capture.head` is held to `capture.head` rather
   than HEAD.
6. Neither record is hand-edited and no product source, fixture, manifest, configuration or other
   record is touched; no suite, pin or tolerance is weakened; the readers of the three records are
   re-run green at this head.
7. The Verify runs the three armed captures, `npm run check` and ends with `npx prettier --check` on
   every touched file; the Log records each record's bytes and sha256 before and after, the head each
   was captured at, the moved readings, the grep match counts and that the second armed runs moved no
   byte, and the placeholder Log line names no path.

## Verify

```bash
M078_CAPTURE=1 node --experimental-strip-types --test scripts/ds-story-inputs.test.mjs && M076_CAPTURE=1 node --experimental-strip-types --test scripts/story-gap-inputs.test.mjs && M077_CAPTURE=1 node --experimental-strip-types --test scripts/story-explain-inputs.test.mjs && npm run check && npx prettier --check scripts/story-gap-inputs.test.mjs scripts/story-explain-inputs.test.mjs scripts/ds-story-inputs.test.mjs scripts/showcase-stories-inputs.test.mjs research/raw/m076-story-gap-inputs.json research/raw/m077-story-explain-inputs.json research/raw/m078-ds-story-inputs.json
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records each fixture record's bytes and sha256 before and after, the head it was captured at, the moved panel, budget, recordings-row and grep readings, the second armed run's idempotence and that no other assertion was weakened.
- 2026-12-17: task reset to pending — plan-files named research/raw/m059-record-shapes.json and research/raw/m055-record-shapes.json undeclared by T009 (written by declared suites scripts/teardown-leak-shapes.test.mjs and scripts/tutor-record-shapes.test.mjs and read by scripts/defer-payload-unchanged.test.mjs), and both are head-pinned records whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-unchanged.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m080-verdict-claims.json and research/raw/m081-verdict-claims.json undeclared by T009 (written by declared suites scripts/m080-verdict-claims.test.mjs and scripts/m081-verdict-claims.test.mjs and read by scripts/defer-payload-cost-inputs.test.mjs), and both are head-pinned records whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-cost-inputs.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m081-defer-payload-cost-inputs.json undeclared by T009 (written by scripts/defer-payload-cost-inputs.test.mjs and read by scripts/defer-payload-record-shape.test.mjs), and it is a head-pinned record whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-record-shape.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m081-defer-payload-cost-inputs.json read by scripts/m081-verdict-claims.test.mjs, a suite undeclared by T009 that reads the head-pinned record written by scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1, and its capture.head is not the landing head, so this task declares that reader suite scripts/m081-verdict-claims.test.mjs instead of re-deriving the record and exempts the record in this Log, touching no record
