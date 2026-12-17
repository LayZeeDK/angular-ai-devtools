---
id: T009
title: Update the fixture readings and re-derive the three measurement input records
wave: 9
status: done
deps: [T008]
agent: build_T009
base: c7bbbb89b427bdf3986562f27225500903afc182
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
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/copy-check.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-cost.test.mjs
  - scripts/defer-payload-pane.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m081-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/trigger-payoff-inputs.test.mjs
  - scripts/trigger-payoff-unchanged.test.mjs
  - scripts/trigger-payoff-record-shape.test.mjs
---

# T009 — Update the fixture readings and re-derive the three measurement input records

## Context

Three measurement suites pin fixed readings this milestone moved, and their records are re-derived by
their own armed writers. `scripts/story-gap-inputs.test.mjs` measures the panel surfaces, loader
keys, ordered paths, digest rows, bundle constants, story-file count, recordings rows and the
story-gap grep reading at `research/raw/m076-story-gap-inputs.json`; the new panel surface moves
those counts from 41 surfaces, 41 loader keys and 51 ordered paths to 42, 42 and 52, the M082 budget
move replaces the M081 move, the three new manifest rows move the recordings rows and the new suites
and records move the grep reading. `scripts/story-explain-inputs.test.mjs` measures the same panel
and budget readings beside the story-explain grep reading at
`research/raw/m077-story-explain-inputs.json`, and `scripts/ds-story-inputs.test.mjs` measures the
panel surface count, the budget constants, the recordings rows and the story-file/test-chain pins at
`research/raw/m078-ds-story-inputs.json`; both move the same way.
`scripts/showcase-stories-inputs.test.mjs` carries a fixed reading of the manifest rows added after
its record's `capture.head` — its own row, M081's census row and this milestone's three new rows —
which this milestone's three new rows move; its record itself stays at its `capture.head` and is not
re-derived.

The records' own `capture.head` fields are held to themselves rather than HEAD, and T010-T012
re-derive the shape records whose bytes move the greps once more; this task makes the three suites
and their records green at this head with the manifest T008 completed. No product source, fixture or
configuration is touched, nothing is installed and no project-directory literal is added.

## Approach

- Update `scripts/story-gap-inputs.test.mjs`'s fixed readings honestly where this head moved them —
  the panel surfaces, loader keys and ordered paths 42/42/52, the bundle milestone M082 with its
  measured move and ceiling, the recordings row count beside this record's own row, the story-file
  count and the exact story-gap grep match count this head prints — with every other assertion,
  mutant and exclusion list unchanged and no exclusion changed.
- Update `scripts/story-explain-inputs.test.mjs`'s fixed readings honestly — panel surfaces, loader
  keys, ordered paths 42/42/52, the bundle milestone and move, the recordings row count and the exact
  story-explain grep match count this head prints — with no other assertion weakened and no exclusion
  changed.
- Update `scripts/ds-story-inputs.test.mjs`'s fixed readings honestly — the panel surface count 42,
  the M082 budget milestone and move with its ceiling, and the recordings row count beside this
  record's own row — with the pre-milestone provenance blocks left frozen at their `capture.head` and
  no other assertion weakened.
- Update `scripts/showcase-stories-inputs.test.mjs`'s fixed manifest reading honestly to this head:
  the rows added after its record's `capture.head` carry this milestone's three new rows beside the
  rows already admitted, and the beside-own count equation moves honestly to the rows at
  `capture.head` plus the rows landed after it; do not re-derive or edit its record.
- Re-derive `research/raw/m078-ds-story-inputs.json` through
  `M078_CAPTURE=1 node --experimental-strip-types --test scripts/ds-story-inputs.test.mjs`,
  `research/raw/m076-story-gap-inputs.json` through
  `M076_CAPTURE=1 node --experimental-strip-types --test scripts/story-gap-inputs.test.mjs`, and
  `research/raw/m077-story-explain-inputs.json` through
  `M077_CAPTURE=1 node --experimental-strip-types --test scripts/story-explain-inputs.test.mjs`: each
  armed run writes only on a moved value, refuses a candidate that is not the fixed point of its own
  default derivation, and a second armed run moves no byte.
- Re-run the readers of all three records — `scripts/story-gap.test.mjs`,
  `scripts/story-gap-mutants.test.mjs`, `scripts/story-explain.test.mjs`,
  `scripts/story-explain-mutants.test.mjs`, the verdict-claims suites that cite them and
  `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` — so a moved value reddens here rather than
  in the project verify.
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

1. `scripts/story-gap-inputs.test.mjs` carries the readings this head measures — 42 surfaces, 42
   loader keys and 52 ordered paths, the M082 budget milestone with its move and ceiling, the
   recordings row count beside this record's own row, the story-file count and the exact story-gap
   grep match count — with every other assertion, mutant and exclusion unchanged.
2. `scripts/story-explain-inputs.test.mjs` carries the readings this head measures — 42 surfaces, 42
   loader keys and 52 ordered paths, the M082 budget milestone and move, the recordings row count and
   the exact story-explain grep match count — with no other assertion or exclusion weakened.
3. `scripts/ds-story-inputs.test.mjs` carries the readings this head measures — 42 panel surfaces,
   the M082 budget milestone and move with its ceiling and the recordings row count beside its own
   row — with its pre-milestone provenance block still frozen at its `capture.head` and no other
   assertion weakened.
4. `scripts/showcase-stories-inputs.test.mjs` admits this milestone's three new manifest rows after
   its `capture.head` beside the rows already admitted, with the beside-own count equation moved
   honestly and its record's bytes unchanged; no other assertion is weakened.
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

- pending — sliced by the planner at M082's plan gate. This Log records each fixture record's bytes and sha256 before and after, the head it was captured at, the moved panel, budget, recordings-row and grep readings, the second armed run's idempotence and that no other assertion was weakened.
- 2026-12-17: task reset to pending — plan-files names the head-pinned record research/raw/m081-verdict-claims.json whose capture.head is not this landing head; declare its reader suite scripts/trigger-payoff-inputs.test.mjs instead of the record
- 2026-12-17: task reset to pending — plan-files names the head-pinned records research/raw/m059-record-shapes.json and research/raw/m055-record-shapes.json whose capture.head is not this landing head; declare their reader suite scripts/trigger-payoff-unchanged.test.mjs instead of the records
- 2026-12-17: task reset to pending — plan-files names the head-pinned record research/raw/m082-trigger-payoff-inputs.json whose capture.head is not this landing head; declare its reader suite scripts/trigger-payoff-record-shape.test.mjs instead of the record
- 2026-12-17: M082 T009 updated the fixture readings honestly and re-derived the three measurement input records through their own armed writers at tree 9b38c30c (the pinned base of this landing), nothing hand-edited. plan-files named four head-pinned records undeclared by T009 (research/raw/m081-verdict-claims.json, research/raw/m059-record-shapes.json, research/raw/m055-record-shapes.json and research/raw/m082-trigger-payoff-inputs.json, whose capture.head is not this landing head), so this task declared their reader suites `scripts/trigger-payoff-inputs.test.mjs`, `scripts/trigger-payoff-unchanged.test.mjs` and `scripts/trigger-payoff-record-shape.test.mjs` instead and exempts the records in this Log, touching no record other than the three named below. Records before -> after, bytes and sha256, each holding its own capture.head rather than HEAD: `research/raw/m078-ds-story-inputs.json` 6786 bytes, sha256 b2d744a97ec666ee609b83acc3cd24bb6c49eae290813fcf15b9637798a87e54 -> 6786 bytes, sha256 5cdb1ec5722c59d8c91bd040327ce9cb40ba15f2f9d7999b6f0962120584273c at capture.head 839fc320d1f792216e347daf35b16df77a3deaf6 (M078_CAPTURE=1 node --experimental-strip-types --test scripts/ds-story-inputs.test.mjs), moved readings panelSurfaces 41 -> 42, bundle milestone M081 75.97 kB / 611.41 kB ceiling -> M082 75.99 kB / 611.43 kB ceiling, recordingsRows 44 -> 47, pinSuites[7] scripts/panel-copy.test.mjs sha256 c9bab50712e0c7e9c7b2eecc36a8ee081265f5f28892bc8808a89be4d065a892 -> 2f782aceb31c9182e6cbbe51d680713dccb2543b5743a76ff2add2ee00b3b921, with writtenRouteLiterals 10, digestRows 204 and the pre-milestone provenance block still frozen at capture.head; a second armed run reported "nothing moved, nothing written" and the idempotence line read 6786 bytes, sha256 5cdb1ec5722c59d8c91bd040327ce9cb40ba15f2f9d7999b6f0962120584273c before and after, and the unarmed run is green (13 tests). `research/raw/m076-story-gap-inputs.json` 3825 bytes, sha256 ddf0cb9bb261e05d337551964ee98d88e8e84892ec03510798964a335fad679d -> 3825 bytes, sha256 e671bcdc179d6fe583e4fb75f3a32df17573b627eb5618681b0d41dd4d957fc1 at capture.head f76befa78cf3ef1e8f2d6ac48defc4975e1723f3 (M076_CAPTURE=1 node --experimental-strip-types --test scripts/story-gap-inputs.test.mjs), moved readings panelSurfaces 41 -> 42, loaderKeys 41 -> 42, orderedPaths 51 -> 52, bundle M081 75.97 kB / 611.41 kB -> M082 75.99 kB / 611.43 kB, story-gap grep matches 278 -> 280 at exit 0 with storyFiles 11, digestRows 204 and the other readings unchanged; a second armed run reported "nothing moved, nothing written" and the idempotence line read 3825 bytes, sha256 e671bcdc179d6fe583e4fb75f3a32df17573b627eb5618681b0d41dd4d957fc1 before and after, and the unarmed run is green (12 tests). `research/raw/m077-story-explain-inputs.json` 5488 bytes, sha256 a0b0540a282ebdc17eb8455ad2c192568f2cbbc781977ecfd2cdb84b60f97e5a -> 5488 bytes, sha256 a14bf558694ba06c1433d3161ca96c0a1d3b3aa6a7b1be23c36744f068e986b3 at capture.head 07e55c233c9d5c9ce69589a8a521271bd4e9150e (M077_CAPTURE=1 node --experimental-strip-types --test scripts/story-explain-inputs.test.mjs), moved readings panelSurfaces 41 -> 42, loaderKeys 41 -> 42, orderedPaths 51 -> 52, bundle M081 75.97 kB / 611.41 kB -> M082 75.99 kB / 611.43 kB, recordingsRows 44 -> 47, story-explain grep matches 1029 -> 1038 at exit 0 with storyFiles 11, writtenRouteLiterals 10, digestRows 204 and the other readings unchanged; a second armed run reported "nothing moved, nothing written" and the idempotence line read 5488 bytes, sha256 a14bf558694ba06c1433d3161ca96c0a1d3b3aa6a7b1be23c36744f068e986b3 before and after, and the unarmed run is green (14 tests). The showcase-stories record's bytes stayed unchanged at 24720 bytes, sha256 92354fb53262484465fad6742314bb413124aa04673941a79c29c8b064152cb2, and `scripts/showcase-stories-inputs.test.mjs` admits this milestone's three new manifest rows beside the row already admitted with the beside-own equation at headManifest.length + 7, green at 24 tests. The fixed readings moved honestly in `scripts/story-gap-inputs.test.mjs` (grep matches 278 -> 280), `scripts/ds-story-inputs.test.mjs` (42 surfaces, M082 75.99 kB / 611.43 kB, recordingsRows 47), `scripts/ds-story-mutants.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs` (42/42/52 counts, M082 75.99 kB, 611.43 kB ceiling = 611,430 B, measured 611,424 B, 0.02 kB share over M081 75.97 kB, M061 counts 42/42/52), `scripts/showcase-panel-unchanged.test.mjs` (both declared M081 and M082 panel moves applied to the frozen record's panelPins, M082 75.99 kB at the 611.43 kB ceiling, record bytes unchanged), `scripts/defer-payload-pane.test.mjs` (42/42/52 counts, M082 75.99 kB, 611.43 kB ceiling, 20 M061 surface rows) and `scripts/defer-payload-unchanged.test.mjs` (M082 move, 611,424 B, 611,430 B ceiling, 6 B slack, 18 B eager main.js growth, both milestone joins allowed), with no other assertion, pin, mutant or exclusion weakened, no tolerance or budget widened, no product source, fixture, manifest, configuration or other record touched, nothing installed, and no panel rebuild run. Test counts at this head: `scripts/story-gap-inputs.test.mjs` 12, `scripts/story-explain-inputs.test.mjs` 14, `scripts/ds-story-inputs.test.mjs` 13, `scripts/showcase-stories-inputs.test.mjs` 24, `scripts/story-gap.test.mjs` 42, `scripts/story-gap-mutants.test.mjs` 32, `scripts/story-explain.test.mjs` 32, `scripts/story-explain-mutants.test.mjs` 27, `scripts/ds-story-mutants.test.mjs` 22, `scripts/ds-panel-unchanged.test.mjs` 10, `scripts/prompt-capability-unchanged.test.mjs` 15, `scripts/showcase-panel-unchanged.test.mjs` 14, `scripts/defer-payload-pane.test.mjs` 15, `scripts/defer-payload-unchanged.test.mjs` 19, and the panel app target ran 47 files / 532 tests with `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` 64 tests and `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` passing. Real mutants reddened each touched suite and restored byte-identically: `scripts/story-gap-inputs.test.mjs` 280 -> 279 red 12 tests / 1 fail restored sha256 62ff43d60d7751caad6d449d21972fe560ebe0462fbea62a53f9102c08f6c25a before and after; `scripts/story-explain-inputs.test.mjs` 11 -> 10 red 14/1 restored 0cee5d2d34a3ff052cc34c061c931d2325134fc0f399558ad75e4d06fd574d3c before and after; `scripts/ds-story-inputs.test.mjs` 42 -> 41 red 13/1 restored 2100168f8a9085c2ea1a86a4acc22430e53588355e8f733a23d412243282598a before and after; `scripts/showcase-stories-inputs.test.mjs` + 7 -> + 4 red 24/1 restored a46d7bf7e0a1784a8927ec2adbc14085118761221c3dcfb8cd72c5ba312fffc2 before and after; `scripts/ds-story-mutants.test.mjs` 42 -> 41 red 22/6 restored b32bb9263d831182d406f658fa9f74607eddb2813fb9ee81f92f9873c32f98eb before and after; `scripts/ds-panel-unchanged.test.mjs` 42 -> 41 red 10/4 restored 701fa72048221be944126f9b622461f8f099acdb8e43a347a8cb797815ab2647 before and after; `scripts/prompt-capability-unchanged.test.mjs` 42 -> 41 red 15/2 restored 8597beb41bb5843d56791651fa8988ceb6ff21b0717325a0284f8650a97da379 before and after; `scripts/showcase-panel-unchanged.test.mjs` trigger-payoff -> mutant red 14/13 restored 34564544770f1f9eb1b52bde5ab292c6b9101e73ba6bee024c695f639a6da5ba before and after; `scripts/defer-payload-pane.test.mjs` 52 -> 51 red 15/2 restored e9043f3589a55df4d7fa07171c0ded77396fa34649a4e0a622a928fce2af17a9 before and after; `scripts/defer-payload-unchanged.test.mjs` M082 -> M081 red 19/17 restored a1097436a63e4d04c9dad18c52459660039f4db7c73e431d8ea38db4442e5c71 before and after. The literal Verify ran M078_CAPTURE=1 `scripts/ds-story-inputs.test.mjs` (14 tests), M076_CAPTURE=1 `scripts/story-gap-inputs.test.mjs` (13 tests), M077_CAPTURE=1 `scripts/story-explain-inputs.test.mjs` (15 tests), `npm run check` (exit 0) and npx prettier --check on every touched suite and the three re-derived records, which printed "All matched files use Prettier code style!".
- Landed paths: `scripts/story-gap-inputs.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `research/raw/m076-story-gap-inputs.json`, `research/raw/m077-story-explain-inputs.json`, `research/raw/m078-ds-story-inputs.json`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/recordings-manifest.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/copy-check.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/defer-payload-pane.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m081-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/trigger-payoff-inputs.test.mjs`, `scripts/trigger-payoff-unchanged.test.mjs`, `scripts/trigger-payoff-record-shape.test.mjs` — each is read from this tree, ready.
